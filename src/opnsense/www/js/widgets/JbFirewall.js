import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Firewall',
    blocked: '{n} blockiert',
    passed: '{n} erlaubt',
    rate: '{n} / min',
    all: 'Alle',
    block: 'Block',
    pass: 'Pass',
    rules: 'Regeln',
    sources: 'Quellen',
    live: 'Live',
    waiting: 'Warte auf Firewall-Ereignisse…',
    none: 'Noch keine passenden Ereignisse.',
    hits: '{n} Treffer',
    openLog: 'Im Firewall-Log öffnen',
    span: 'letzte 5 min',
    events: 'Ereignisse',
    noLabel: '(ohne Beschreibung)'
};

const BUCKET = 10000;
const BUCKETS = 30;

export default class JbFirewall extends BaseWidget {
    constructor(config) {
        super(config);
        this.tickTimeout = 10;
        this.ifMap = {};
        this.rules = {};
        this.srcs = {};
        this.feed = [];
        this.buckets = {};
        this.cnt = { block: 0, pass: 0 };
        this.filter = 'all';
        this.tab = 'rules';
        this.dirty = false;
        this.timer = null;
        this.hot = null;
    }

    getGridOptions() {
        return { sizeToContent: 520 };
    }

    tr(key, vars = {}) {
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        let s = (de && DE[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    plain(v) {
        const s = String(v === undefined || v === null ? '' : v);
        if (s.indexOf('&') < 0) {
            return s;
        }
        return new DOMParser().parseFromString('<!doctype html><body>' + s, 'text/html').body.textContent || '';
    }

    relabel() {
        this.$root.find('[data-tr]').each((i, e) => { e.textContent = this.tr(e.getAttribute('data-tr')); });
    }

    kind(a) {
        a = String(a || '').toLowerCase();
        return a === 'block' || a === 'reject' ? 'block' : a === 'pass' ? 'pass' : 'other';
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=680493399">');
        }
        const pick = (k, on) => `<button type="button" class="jbw-chip jbw-pick${on ? ' on' : ''}" data-f="${k}" data-tr="${k}">${this.esc(this.tr(k))}</button>`;
        const tab = (k, on) => `<button type="button" class="jbw-tab${on ? ' on' : ''}" data-t="${k}" data-tr="${k}">${this.esc(this.tr(k))}</button>`;
        this.$root = $('<div class="jbw jbw-fw">' +
            '<div class="jbw-head jbw-fwhead"><span class="jbw-chip jbw-cb"><i class="jbw-dot bad"></i><b>0</b></span>' +
            '<span class="jbw-chip jbw-cp"><i class="jbw-dot ok"></i><b>0</b></span><span class="jbw-sum jbw-rate"></span></div>' +
            '<div class="jbw-fwact"><div class="jbw-abars"></div><div class="jbw-foot"><span data-tr="span">' + this.esc(this.tr('span')) + '</span>' +
            '<span class="jbw-legend"><span><i class="jbw-sw bad"></i><em data-tr="block">' + this.esc(this.tr('block')) + '</em></span>' +
            '<span><i class="jbw-sw ok"></i><em data-tr="pass">' + this.esc(this.tr('pass')) + '</em></span></span></div></div>' +
            '<div class="jbw-fwbar"><div class="jbw-tabs">' + tab('rules', true) + tab('sources') + tab('live') + '</div>' +
            '<div class="jbw-picks">' + pick('all', true) + pick('block') + pick('pass') + '</div></div>' +
            '<div class="jbw-list jbw-fwlist"><div class="jbw-empty">' + this.esc(this.tr('waiting')) + '</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('click.jbw', '[data-f]', e => {
                this.filter = $(e.currentTarget).attr('data-f');
                this.render();
            })
            .on('click.jbw', '[data-t]', e => {
                this.tab = $(e.currentTarget).attr('data-t');
                this.render();
            })
            .on('mouseenter.jbw', '.jbw-abar', e => {
                this.hot = parseInt($(e.currentTarget).attr('data-i'), 10);
                this.tip();
            })
            .on('mouseleave.jbw', '.jbw-abars', () => {
                this.hot = null;
                this.tip();
            });
        try {
            const d = await this.ajaxCall('/api/diagnostics/interface/get_interface_names');
            this.ifMap = d && typeof d === 'object' ? d : {};
        } catch (e) {
            this.ifMap = {};
        }
        if (this.closed) {
            return;
        }
        this.drawBars();
        super.openEventSource('/api/diagnostics/firewall/stream_log', ev => this.onEvent(ev));
        this.timer = setInterval(() => {
            if (this.dirty) {
                this.dirty = false;
                this.render();
                const high = this.$root[0].offsetHeight;
                if (Math.abs(high - (this.high || 0)) > 8 && this.config?.callbacks?.updateGrid) {
                    this.high = high;
                    this.config.callbacks.updateGrid();
                }
            }
        }, 1000);
    }

    onWidgetClose() {
        this.closed = true;
        clearInterval(this.timer);
        super.onWidgetClose();
    }

    onEvent(ev) {
        if (!ev) {
            super.closeEventSource();
            return;
        }
        let d = null;
        try {
            d = JSON.parse(ev.data);
        } catch (e) {
            return;
        }
        if (!d || !d.action) {
            return;
        }
        const k = this.kind(d.action);
        const now = Date.now();
        if (k in this.cnt) {
            this.cnt[k]++;
        }
        const b = Math.floor(now / BUCKET);
        const bk = this.buckets[b] || (this.buckets[b] = { block: 0, pass: 0, other: 0 });
        bk[k]++;
        const rid = d.rid || (d.action + '/' + d.interface);
        const r = this.rules[rid] || (this.rules[rid] = { rid: d.rid || '', label: this.plain(d.label), k: k, ifs: {}, n: 0, last: 0 });
        r.n++;
        r.last = now;
        r.ifs[d.interface] = true;
        if (d.src) {
            const key = k + '|' + d.src;
            const s = this.srcs[key] || (this.srcs[key] = { ip: d.src, k: k, n: 0, ports: {}, last: 0 });
            s.n++;
            s.last = now;
            if (d.dstport) {
                s.ports[d.dstport] = (s.ports[d.dstport] || 0) + 1;
            }
        }
        this.feed.unshift({ t: now, ts: d.__timestamp__, k: k, a: d.action, iface: d.interface, src: d.src, dst: d.dst,
            port: d.dstport, proto: d.protoname || d.proto || '', dir: d.dir, label: this.plain(d.label), rid: d.rid || '' });
        if (this.feed.length > 40) {
            this.feed.length = 40;
        }
        if (Object.keys(this.srcs).length > 600) {
            Object.values(this.srcs).sort((x, y) => x.last - y.last).slice(0, 200).forEach(s => { delete this.srcs[s.k + '|' + s.ip]; });
        }
        this.dirty = true;
    }

    ifName(i) {
        return this.ifMap[i] || i || '';
    }

    logLink(rid) {
        return rid ? '/ui/diagnostics/firewall/log#' + new URLSearchParams({ field: 'rid', operator: '=', value: rid }) : '/ui/diagnostics/firewall/log';
    }

    drawBars() {
        const now = Math.floor(Date.now() / BUCKET);
        const list = [];
        for (let i = BUCKETS - 1; i >= 0; i--) {
            list.push(Object.assign({ b: now - i }, this.buckets[now - i] || { block: 0, pass: 0, other: 0 }));
        }
        Object.keys(this.buckets).forEach(b => {
            if (+b < now - BUCKETS) {
                delete this.buckets[b];
            }
        });
        this.list = list;
        const max = Math.max(1, ...list.map(x => x.block + x.pass + x.other));
        this.$root.find('.jbw-abars').html('<div class="jbw-vtip"></div>' + list.map((x, i) => {
            const hb = x.block / max * 100;
            const hp = (x.pass + x.other) / max * 100;
            return `<div class="jbw-abar${this.hot === i ? ' hot' : ''}" data-i="${i}"><span class="jbw-stack">` +
                `<i class="p" style="height:${hp.toFixed(1)}%"></i><i class="b" style="height:${hb.toFixed(1)}%"></i></span></div>`;
        }).join(''));
        const last = list.slice(-6).reduce((a, x) => a + x.block + x.pass + x.other, 0);
        this.$root.find('.jbw-rate').text(this.tr('rate', { n: last }));
        this.tip();
    }

    tip() {
        const $t = this.$root.find('.jbw-abars .jbw-vtip');
        this.$root.find('.jbw-abar').removeClass('hot');
        if (this.hot === null || !this.list || !this.list[this.hot]) {
            $t.removeClass('on');
            return;
        }
        const x = this.list[this.hot];
        const $bar = this.$root.find(`.jbw-abar[data-i="${this.hot}"]`).addClass('hot');
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        const t = new Date(x.b * BUCKET).toLocaleTimeString(de ? 'de-DE' : undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        $t.html(`<b>${this.esc(t)}</b>` +
            `<span><i class="jbw-sw bad"></i>${this.esc(this.tr('block'))}<em>${x.block}</em></span>` +
            `<span><i class="jbw-sw ok"></i>${this.esc(this.tr('pass'))}<em>${x.pass + x.other}</em></span>`).addClass('on');
        const box = this.$root.find('.jbw-abars')[0].getBoundingClientRect();
        const bb = $bar[0].getBoundingClientRect();
        const w = $t.outerWidth() || 150;
        let left = bb.left - box.left + bb.width / 2;
        left = Math.max(w / 2 + 2, Math.min(box.width - w / 2 - 2, left));
        $t.css('left', left + 'px');
    }

    render() {
        this.$root.find('.jbw-cb b').text(this.tr('blocked', { n: this.cnt.block.toLocaleString() }));
        this.$root.find('.jbw-cp b').text(this.tr('passed', { n: this.cnt.pass.toLocaleString() }));
        this.$root.find('[data-f]').each((i, b) => $(b).toggleClass('on', $(b).attr('data-f') === this.filter));
        this.$root.find('[data-t]').each((i, b) => $(b).toggleClass('on', $(b).attr('data-t') === this.tab));
        this.drawBars();
        const ok = k => this.filter === 'all' || this.filter === k;
        const $box = this.$root.find('.jbw-fwlist');
        const empty = () => $box.html(`<div class="jbw-empty">${this.esc(this.tr(this.feed.length ? 'none' : 'waiting'))}</div>`);
        if (this.tab === 'rules') {
            const rows = Object.values(this.rules).filter(r => ok(r.k)).sort((a, b) => b.n - a.n).slice(0, 7);
            if (!rows.length) {
                return empty();
            }
            const max = rows[0].n;
            $box.html(rows.map(r => {
                const ifs = Object.keys(r.ifs).map(i => this.ifName(i)).join(', ');
                return `<a class="jbw-row jbw-frow" href="${this.esc(this.logLink(r.rid))}" target="_blank" rel="noopener" title="${this.esc(this.tr('openLog'))}">` +
                    `<i class="jbw-dot ${r.k === 'block' ? 'bad' : r.k === 'pass' ? 'ok' : 'warn'}"></i>` +
                    `<div class="jbw-main"><span class="jbw-name">${this.esc(r.label || this.tr('noLabel'))}</span>` +
                    `<span class="jbw-sub">${this.esc(ifs)}</span></div>` +
                    `<div class="jbw-side"><b>${r.n.toLocaleString()}</b></div>` +
                    `<span class="jbw-bar ${r.k}"><i style="width:${(r.n / max * 100).toFixed(1)}%"></i></span></a>`;
            }).join(''));
        } else if (this.tab === 'sources') {
            const rows = Object.values(this.srcs).filter(s => ok(s.k)).sort((a, b) => b.n - a.n).slice(0, 7);
            if (!rows.length) {
                return empty();
            }
            const max = rows[0].n;
            $box.html(rows.map(s => {
                const ports = Object.keys(s.ports).sort((a, b) => s.ports[b] - s.ports[a]).slice(0, 3);
                return `<div class="jbw-row">` +
                    `<i class="jbw-dot ${s.k === 'block' ? 'bad' : s.k === 'pass' ? 'ok' : 'warn'}"></i>` +
                    `<div class="jbw-main"><span class="jbw-name">${this.esc(s.ip)}</span>` +
                    `<span class="jbw-sub">${ports.length ? '→ ' + this.esc(ports.join(', ')) : '&nbsp;'}</span></div>` +
                    `<div class="jbw-side"><b>${s.n.toLocaleString()}</b><small>${this.esc(this.tr(s.k === 'block' ? 'block' : 'pass'))}</small></div>` +
                    `<span class="jbw-bar ${s.k}"><i style="width:${(s.n / max * 100).toFixed(1)}%"></i></span></div>`;
            }).join(''));
        } else {
            const rows = this.feed.filter(f => ok(f.k)).slice(0, 10);
            if (!rows.length) {
                return empty();
            }
            const de = window.jbLocale && window.jbLocale.getLang() === 'de';
            $box.html(rows.map(f => {
                const t = new Date(f.t).toLocaleTimeString(de ? 'de-DE' : undefined);
                const dst = (f.dst || '') + (f.port ? ':' + f.port : '');
                return `<a class="jbw-row jbw-live" href="${this.esc(this.logLink(f.rid))}" target="_blank" rel="noopener" title="${this.esc(f.label)}">` +
                    `<i class="jbw-dot ${f.k === 'block' ? 'bad' : f.k === 'pass' ? 'ok' : 'warn'}"></i>` +
                    `<div class="jbw-main"><span class="jbw-name">${this.esc(f.src || '')} <span class="jbw-arrow">→</span> ${this.esc(dst)}</span>` +
                    `<span class="jbw-sub">${this.esc([this.ifName(f.iface), f.dir === 'out' ? 'out' : 'in', String(f.proto).toUpperCase(), f.label].filter(Boolean).join(' · '))}</span></div>` +
                    `<div class="jbw-side">${this.esc(t)}<small class="jbw-k-${f.k}">${this.esc(f.a)}</small></div></a>`;
            }).join(''));
        }
    }

    async onWidgetTick() {
        if (this.$root) {
            this.relabel();
            this.drawBars();
        }
    }
}

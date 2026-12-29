import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Gateways',
    none: 'Keine Gateways konfiguriert.',
    error: 'Gateway-Status ist nicht verfügbar.',
    online: '{n} online',
    issues: '{n} mit Problemen',
    offline: '{n} offline',
    disabled: 'deaktiviert',
    loss: 'Verlust',
    active: 'Aktiv',
    activeTip: 'Aktuelles Standard-Gateway ({p})'
};

export default class JbGateways extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 10;
        this.hist = {};
        this.def = {};
        this.n = 0;
    }

    getGridOptions() {
        return { sizeToContent: 480 };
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

    num(v) {
        const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.'));
        return isFinite(n) ? n : null;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=680493399">');
        }
        this.$root = $('<div class="jbw jbw-gw"><div class="jbw-head"></div><div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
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
            .on('mousemove.jbw', '.jbw-gsp', e => {
                const name = e.currentTarget.getAttribute('data-gw');
                const n = (this.hist[name] || []).length;
                if (n < 2) {
                    return;
                }
                const r = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                this.gh = { name: name, i: Math.round(x * (n - 1)) - (n - 1) };
                this.ghover();
            })
            .on('mouseleave.jbw', '.jbw-gsp', () => {
                this.gh = null;
                this.ghover();
            });
    }

    ghover() {
        this.$root.find('.jbw-gsp .jbw-hov').removeClass('on').empty();
        if (!this.gh) {
            return;
        }
        const h = this.hist[this.gh.name] || [];
        const sc = (this.scale || {})[this.gh.name];
        const n = h.length;
        const $w = this.$root.find('.jbw-gsp').filter((i, e) => e.getAttribute('data-gw') === this.gh.name);
        if (n < 2 || !sc || !$w.length) {
            return;
        }
        const i = Math.max(0, Math.min(n - 1, n - 1 + this.gh.i));
        const p = h[i];
        const x = i / (n - 1) * 100;
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        const y = p.d === null ? null : (sc.H - 3 - (p.d - sc.min) / sc.rng * (sc.H - 8)) / sc.H * 100;
        $w.find('.jbw-hov').addClass('on').html(`<i class="jbw-hl" style="left:${x}%"></i>` +
            (y === null ? '' : `<i class="jbw-hp in" style="left:${x}%;top:${y}%"></i>`) +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x}%"><b>${this.esc(new Date(p.t).toLocaleTimeString(de ? 'de-DE' : undefined))}</b>` +
            `<span><i class="jbw-sw"></i>RTT<em>${p.d === null ? '–' : p.d.toFixed(1) + ' ms'}</em></span>` +
            `<span>${this.esc(this.tr('loss'))}<em>${p.l === null ? '–' : p.l.toFixed(1) + ' %'}</em></span></div>`);
    }

    spark(name, hist) {
        const vals = hist.map(p => p.d);
        const pts = vals.filter(v => v !== null);
        if (pts.length < 2) {
            return '';
        }
        const W = 200;
        const H = 40;
        const max = Math.max.apply(null, pts) || 1;
        const min = Math.min.apply(null, pts);
        const rng = max - min || max || 1;
        const step = W / (vals.length - 1);
        const xy = [];
        vals.forEach((v, i) => {
            if (v !== null) {
                xy.push([(i * step).toFixed(1), (H - 3 - (v - min) / rng * (H - 8)).toFixed(1)]);
            }
        });
        const line = xy.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
        const area = line + ` L${xy[xy.length - 1][0]} ${H} L${xy[0][0]} ${H} Z`;
        this.scale = this.scale || {};
        this.scale[name] = { min: min, rng: rng, H: H };
        return `<div class="jbw-gsp" data-gw="${this.esc(name)}"><svg class="jbw-tspark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">` +
            `<path class="a" d="${area}"/><path class="l" d="${line}"/></svg><div class="jbw-hov"></div></div>`;
    }

    async loadDefaults() {
        try {
            const r = await this.ajaxCall('/api/routing/settings/search_gateway');
            const def = {};
            (r && Array.isArray(r.rows) ? r.rows : []).forEach(g => {
                if (g && g.name && (g.defaultgw === true || g.defaultgw === '1' || g.defaultgw === 1)) {
                    def[g.name] = String(g.ipprotocol || '') === 'inet6' ? 'IPv6' : 'IPv4';
                }
            });
            this.def = def;
        } catch (e) {
            this.def = this.def || {};
        }
    }

    async onWidgetTick() {
        if (this.n++ % 3 === 0) {
            await this.loadDefaults();
        }
        let d = null;
        try {
            d = await this.ajaxCall('/api/routes/gateway/status');
        } catch (e) {
            d = null;
        }
        const $head = this.$root.find('.jbw-head');
        const $box = this.$root.find('.jbw-list');
        if (!d || !Array.isArray(d.items)) {
            $head.empty();
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        if (!d.items.length) {
            $head.empty();
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('none'))}</div>`);
            return;
        }
        const seen = {};
        const rows = d.items.filter(g => g && g.name).map(g => {
            const st = String(g.status || 'none').toLowerCase();
            const lvl = st === 'none' ? 'ok' : st === 'down' ? 'bad' : st === 'force_down' ? 'off' : 'warn';
            const delay = lvl === 'bad' || lvl === 'off' ? null : this.num(g.delay);
            const h = (this.hist[g.name] || []).concat([{ t: Date.now(), d: delay, l: this.num(g.loss) }]).slice(-30);
            this.hist[g.name] = h;
            seen[g.name] = true;
            return { g: g, lvl: lvl, delay: delay, loss: this.num(g.loss), h: h, act: this.def[g.name] || '' };
        });
        Object.keys(this.hist).forEach(k => {
            if (!seen[k]) {
                delete this.hist[k];
            }
        });
        const rank = { bad: 0, warn: 1, ok: 2, off: 3 };
        rows.sort((a, b) => (b.act ? 1 : 0) - (a.act ? 1 : 0) || rank[a.lvl] - rank[b.lvl] || String(a.g.name).localeCompare(String(b.g.name)));
        const cnt = { ok: 0, warn: 0, bad: 0 };
        rows.forEach(r => { if (r.lvl in cnt) cnt[r.lvl]++; });
        $head.html(
            `<span class="jbw-chip"><i class="jbw-dot ok"></i>${this.esc(this.tr('online', { n: cnt.ok }))}</span>` +
            (cnt.warn ? `<span class="jbw-chip"><i class="jbw-dot warn"></i>${this.esc(this.tr('issues', { n: cnt.warn }))}</span>` : '') +
            (cnt.bad ? `<span class="jbw-chip"><i class="jbw-dot bad"></i>${this.esc(this.tr('offline', { n: cnt.bad }))}</span>` : ''));
        $box.html('<div class="jbw-tiles">' + rows.map(r => {
            const g = r.g;
            const state = r.lvl === 'off' ? this.tr('disabled') : (g.status_translated || g.status || '');
            const sub = [g.address && g.address !== '~' ? g.address : '', g.monitor && g.monitor !== '~' && g.monitor !== g.address ? '⟶ ' + g.monitor : '']
                .filter(Boolean).join('  ');
            const sd = r.lvl === 'bad' || r.lvl === 'off' ? null : this.num(g.stddev);
            const m = (k, v) => `<div><small>${k}</small><b>${v}</b></div>`;
            return `<div class="jbw-tile jbw-t-${r.lvl}${r.act ? ' jbw-active' : ''}">` +
                `<div class="jbw-tile-top"><i class="jbw-dot ${r.lvl === 'off' ? '' : r.lvl}"></i>` +
                `<span class="jbw-name" title="${this.esc(g.name)}">${this.esc(g.name)}</span>` +
                (r.act ? `<span class="jbw-act-badge" title="${this.esc(this.tr('activeTip', { p: r.act }))}">${this.esc(this.tr('active'))} · ${this.esc(r.act)}</span>` : '') +
                `<span class="jbw-pill ${r.lvl}">${this.esc(state)}</span></div>` +
                `<span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span>` +
                '<div class="jbw-metrics">' +
                m('RTT', r.delay === null ? '–' : r.delay.toFixed(1) + ' ms') +
                m('RTTd', sd === null ? '–' : sd.toFixed(1) + ' ms') +
                m(this.esc(this.tr('loss')), r.loss === null ? '–' : r.loss.toFixed(1) + ' %') +
                '</div>' + this.spark(g.name, r.h) + '</div>';
        }).join('') + '</div>');
        this.ghover();
    }
}

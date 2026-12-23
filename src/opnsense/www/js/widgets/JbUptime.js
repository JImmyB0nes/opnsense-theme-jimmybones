import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Uptime Monitor',
    online: '{n} von {t} online',
    allOnline: 'Alle {t} online',
    checked: 'Geprüft {t}',
    error: 'Uptime-Daten sind nicht verfügbar.',
    none: 'Noch keine Ziele eingetragen.',
    noneHint: 'Trage Geräte, Ports oder Webseiten in den Einstellungen ein.',
    settings: 'Einstellungen',
    waiting: 'Erste Prüfung läuft …',
    offline: 'offline',
    since: 'seit {t}',
    day: '24 h',
    month: '30 T',
    avg: 'Ø {v}',
    noData: 'keine Daten',
    avail: 'Verfügbarkeit',
    ping: 'Ping',
    tcp: 'TCP',
    http: 'Web',
    last24: 'letzte 24 h',
    now: 'jetzt',
    fails: 'Fehler'
};

export default class JbUptime extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 25000;
        this.retryLimit = 0;
        this.tickTimeout = 30;
        this.data = null;
        this.busy = false;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
    }

    de() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    tr(key, vars = {}) {
        let s = (this.de() && DE[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    num(v, nd) {
        return Number(v).toLocaleString(this.de() ? 'de-DE' : 'en-US', { minimumFractionDigits: nd, maximumFractionDigits: nd });
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        this.$root = $('<div class="jbw jbw-upm"><div class="jbw-head"><span class="jbw-pill jbw-upsum"></span><span class="jbw-sum jbw-when"></span></div>' +
            '<div class="jbw-upbody"><div class="jbw-empty">…</div></div><div class="jbw-tip jbw-uptip"></div></div>');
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
            .on('mouseenter.jbw', '.jbw-upseg', e => this.tip(e.currentTarget))
            .on('mouseleave.jbw', '.jbw-upstrip', () => this.$root.find('.jbw-uptip').removeClass('on'));
        await this.load();
    }

    async onWidgetTick() {
        await this.load();
    }

    onWidgetClose() {
        this.closed = true;
        super.onWidgetClose();
    }

    async load() {
        if (this.busy) {
            return;
        }
        this.busy = true;
        let d = null;
        try {
            d = await this.ajaxCall('/api/jimmybones/widgets/uptime');
        } catch (e) {
            d = null;
        }
        this.busy = false;
        if (!this.$root || this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.targets)) {
            this.data = null;
            this.$root.find('.jbw-upsum').text('').attr('class', 'jbw-pill jbw-upsum');
            this.$root.find('.jbw-upbody').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        this.data = d;
        this.render();
    }

    ago(t) {
        const s = Math.max(0, (this.data.now || Date.now() / 1000) - t);
        const rtf = new Intl.RelativeTimeFormat(this.de() ? 'de' : 'en', { numeric: 'auto' });
        if (s < 60) {
            return rtf.format(-Math.round(s), 'second');
        }
        if (s < 3600) {
            return rtf.format(-Math.round(s / 60), 'minute');
        }
        if (s < 86400) {
            return rtf.format(-Math.round(s / 3600), 'hour');
        }
        return rtf.format(-Math.round(s / 86400), 'day');
    }

    dur(s) {
        s = Math.max(0, Math.round(s));
        const d = Math.floor(s / 86400);
        const h = Math.floor(s % 86400 / 3600);
        const m = Math.floor(s % 3600 / 60);
        const D = this.de() ? ' T' : ' d';
        const M = this.de() ? ' Min' : ' min';
        if (d) {
            return d + D + (h ? ' ' + h + ' h' : '');
        }
        if (h) {
            return h + ' h' + (m ? ' ' + m + M : '');
        }
        return m ? m + M : s + ' s';
    }

    ms(v) {
        if (typeof v !== 'number') {
            return '–';
        }
        return this.num(v, v < 10 ? 1 : 0) + ' ms';
    }

    pct(v) {
        if (typeof v !== 'number') {
            return '–';
        }
        return this.num(v, v >= 99.995 ? 0 : v >= 90 ? 2 : 1) + ' %';
    }

    clock(t) {
        return new Date(t * 1000).toLocaleTimeString(this.de() ? 'de-DE' : undefined, { hour: '2-digit', minute: '2-digit' });
    }

    buckets(t) {
        const now = Math.floor((this.data.now || Date.now() / 1000) / 60);
        const out = [];
        for (let i = 47; i >= 0; i--) {
            out.push({ from: now - (i + 1) * 30 + 1, to: now - i * 30, ok: 0, n: 0, sum: 0 });
        }
        (t.s || []).forEach(x => {
            const i = 47 - Math.floor((now - x[0]) / 30);
            if (i < 0 || i > 47) {
                return;
            }
            const b = out[i];
            b.n++;
            if (x[1] >= 0) {
                b.ok++;
                b.sum += x[1];
            }
        });
        return out;
    }

    render() {
        const d = this.data;
        const rows = d.targets;
        this.$root.find('.jbw-when').text(d.checked && rows.length ? this.tr('checked', { t: this.ago(d.checked) }) : '');
        if (!rows.length) {
            this.$root.find('.jbw-upsum').text('').attr('class', 'jbw-pill jbw-upsum');
            this.$root.find('.jbw-upbody').html('<div class="jbw-upnone"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>' +
                `<p>${this.esc(this.tr('none'))}</p><small>${this.esc(this.tr('noneHint'))}</small>` +
                `<a href="/ui/jimmybones">${this.esc(this.tr('settings'))} →</a></div>`);
            return;
        }
        const known = rows.filter(r => r.up !== null && r.up !== undefined);
        const up = known.filter(r => r.up).length;
        const all = up === rows.length;
        this.$root.find('.jbw-upsum').attr('class', 'jbw-pill jbw-upsum' + (!known.length ? ' off' : all ? '' : up ? ' warn' : ' bad'))
            .text(all ? this.tr('allOnline', { t: rows.length }) : this.tr('online', { n: up, t: rows.length }));
        this.rows = rows;
        const html = rows.map((r, idx) => {
            const state = r.up === null || r.up === undefined ? '' : r.up ? 'ok' : 'bad';
            const label = r.name || r.target;
            const side = r.up === false ?
                `<b class="bad">${this.esc(this.tr('offline'))}</b><small>${this.esc(r.since ? this.tr('since', { t: this.dur(d.now - r.since) }) : r.err)}</small>` :
                r.up ? `<b>${this.esc(this.ms(r.ms))}</b><small>${this.esc(this.tr('avg', { v: this.ms(r.avg) }))}</small>` :
                    `<small>${this.esc(this.tr('waiting'))}</small>`;
            const segs = this.buckets(r).map((b, i) => {
                const cls = !b.n ? '' : b.ok / b.n >= 0.9 ? 'ok' : b.ok / b.n >= 0.5 ? 'warn' : 'bad';
                return `<i class="jbw-upseg ${cls}" data-r="${idx}" data-b="${i}"></i>`;
            }).join('');
            return `<div class="jbw-uprow ${r.up === false ? 'down' : ''}">` +
                `<span class="jbw-dot ${state}"></span>` +
                `<div class="jbw-main"><span class="jbw-name">${this.esc(label)}<span class="jbw-upkind">${this.esc(this.tr(r.kind || 'ping'))}</span></span>` +
                `<span class="jbw-sub" title="${this.esc(r.target)}">${this.esc(r.name ? r.target : r.err || '')}</span></div>` +
                `<div class="jbw-side">${side}</div>` +
                `<div class="jbw-upav"><span>${this.esc(this.tr('day'))}</span><b class="${this.cls(r.day)}">${this.esc(this.pct(r.day))}</b>` +
                `<span>${this.esc(this.tr('month'))}</span><b class="${this.cls(r.month)}">${this.esc(this.pct(r.month))}</b></div>` +
                `<div class="jbw-upstrip">${segs}</div></div>`;
        }).join('');
        this.$root.find('.jbw-upbody').html(`<div class="jbw-uplist">${html}</div>` +
            `<div class="jbw-xax jbw-upax"><span>−24 h</span><span>−12 h</span><span>${this.esc(this.tr('now'))}</span></div>`);
    }

    cls(v) {
        if (typeof v !== 'number') {
            return '';
        }
        return v >= 99.9 ? 'ok' : v >= 98 ? 'warn' : 'bad';
    }

    tip(el) {
        const r = this.rows && this.rows[+el.dataset.r];
        if (!r) {
            return;
        }
        const b = this.buckets(r)[+el.dataset.b];
        const $tip = this.$root.find('.jbw-uptip');
        const box = this.$root[0].getBoundingClientRect();
        const seg = el.getBoundingClientRect();
        const x = seg.left + seg.width / 2 - box.left;
        const flip = x > box.width * 0.55;
        let body = `<b>${this.esc(r.name || r.target)}</b><span>${this.esc(this.clock(b.from * 60 - 60))} – ${this.esc(this.clock(b.to * 60))}</span>`;
        if (!b.n) {
            body += `<span>${this.esc(this.tr('noData'))}</span>`;
        } else {
            body += `<span>${this.esc(this.tr('avail'))}<em>${this.esc(this.pct(b.ok / b.n * 100))}</em></span>` +
                `<span>${this.esc(this.tr('avg', { v: '' }).trim())}<em>${this.esc(this.ms(b.ok ? b.sum / b.ok : null))}</em></span>` +
                (b.n - b.ok ? `<span>${this.esc(this.tr('fails'))}<em>${b.n - b.ok} / ${b.n}</em></span>` : '');
        }
        $tip.html(body).toggleClass('flip', flip).addClass('on')
            .css({ left: x + 'px', top: (seg.bottom - box.top + 6) + 'px' });
    }
}

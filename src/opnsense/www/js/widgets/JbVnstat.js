import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB vnStat-Traffic',
    missing: 'Keine vnStat-Daten. Ist das Plugin os-vnstat installiert und aktiv?',
    nodata: 'Für diesen Zeitraum liegen noch keine Daten vor.',
    hours: '24 Std.',
    days: '30 Tage',
    months: '12 Monate',
    today: 'Heute',
    month: 'Dieser Monat',
    total: 'Gesamt',
    rx: 'Empfangen',
    tx: 'Gesendet'
};

export default class JbVnstat extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 300;
        this.ifaces = [];
        this.names = {};
        this.data = {};
        this.sel = null;
        this.mode = 'days';
        try {
            this.sel = window.localStorage.getItem('jbw-vnstat-if');
            this.mode = window.localStorage.getItem('jbw-vnstat-mode') || 'days';
        } catch (e) { }
    }

    getGridOptions() {
        return { sizeToContent: 460 };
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

    bytes(b) {
        b = Number(b) || 0;
        const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
        let i = 0;
        while (b >= 1000 && i < u.length - 1) {
            b /= 1000;
            i++;
        }
        return (i === 0 ? Math.round(b) : b.toFixed(b < 10 ? 2 : b < 100 ? 1 : 0)) + ' ' + u[i];
    }

    locale() {
        return window.jbLocale && window.jbLocale.getLang() === 'de' ? 'de-DE' : undefined;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        this.$root = $('<div class="jbw jbw-vn"><div class="jbw-head jbw-ifs"></div><div class="jbw-tabs"></div>' +
            '<div class="jbw-stats"></div><div class="jbw-bars"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('click.jbw').on('click.jbw', '[data-if]', (e) => {
            this.sel = e.currentTarget.getAttribute('data-if');
            try {
                window.localStorage.setItem('jbw-vnstat-if', this.sel);
            } catch (err) { }
            this.render();
            if (!this.data[this.sel]) {
                this.load(this.sel).then(() => this.render());
            }
        }).on('mouseenter.jbw', '.jbw-col', (e) => {
            this.tip(e.currentTarget);
        }).on('mouseleave.jbw', '.jbw-cols', () => {
            this.$root.find('.jbw-vtip').removeClass('on');
            this.$root.find('.jbw-col.hot').removeClass('hot');
        }).on('click.jbw', '[data-mode]', (e) => {
            this.mode = e.currentTarget.getAttribute('data-mode');
            try {
                window.localStorage.setItem('jbw-vnstat-mode', this.mode);
            } catch (err) { }
            this.render();
        });
    }

    async get(url) {
        try {
            return await this.ajaxCall(url);
        } catch (e) {
            return null;
        }
    }

    async load(dev) {
        const d = await this.get('/api/vnstat/service/get_json_data?iface=' + encodeURIComponent(dev));
        const it = d && Array.isArray(d.interfaces) ? d.interfaces[0] : null;
        if (!it || !it.traffic) {
            this.data[dev] = null;
            return;
        }
        const k = String(d.jsonversion) === '1' ? 1024 : 1;
        const tr = it.traffic;
        const map = (list, kind) => (Array.isArray(list) ? list : []).map(x => {
            const dt = x.date || {};
            const tm = x.time || {};
            return {
                d: new Date(dt.year || 1970, (dt.month || 1) - 1, dt.day || 1, kind === 'h' ? (tm.hour || 0) : 0),
                rx: (Number(x.rx) || 0) * k,
                tx: (Number(x.tx) || 0) * k
            };
        }).sort((a, b) => a.d - b.d);
        this.data[dev] = {
            hours: map(tr.hour || tr.hours, 'h').slice(-24),
            days: map(tr.day || tr.days, 'd').slice(-30),
            months: map(tr.month || tr.months, 'm').slice(-12),
            total: tr.total ? { rx: (Number(tr.total.rx) || 0) * k, tx: (Number(tr.total.tx) || 0) * k } : null
        };
        if (!this.names[dev] && it.alias) {
            this.names[dev] = it.alias;
        }
    }

    async onWidgetTick() {
        const [list, info] = await Promise.all([
            this.get('/api/vnstat/service/interface_list'),
            this.get('/api/interfaces/overview/interfaces_info')
        ]);
        this.ifaces = list && Array.isArray(list.interfaces) ? list.interfaces.map(String) : [];
        ((info && info.rows) || []).forEach(r => {
            if (r.device) {
                this.names[r.device] = r.description || (r.identifier ? String(r.identifier).toUpperCase() : r.device);
            }
        });
        const dev = this.pick();
        if (dev) {
            await this.load(dev);
        }
        this.render();
    }

    pick() {
        if (this.sel && this.ifaces.indexOf(this.sel) !== -1) {
            return this.sel;
        }
        return this.ifaces.filter(d => /wan|internet|pppoe/i.test((this.names[d] || '') + ' ' + d))[0] || this.ifaces[0] || null;
    }

    label(p) {
        const loc = this.locale();
        if (this.mode === 'hours') {
            return p.d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
        }
        if (this.mode === 'months') {
            return p.d.toLocaleDateString(loc, { month: 'short', year: '2-digit' });
        }
        return p.d.toLocaleDateString(loc, { weekday: 'short', day: '2-digit', month: '2-digit' });
    }

    tick(p) {
        const loc = this.locale();
        if (this.mode === 'hours') {
            return String(p.d.getHours()).padStart(2, '0');
        }
        if (this.mode === 'months') {
            return p.d.toLocaleDateString(loc, { month: 'short' });
        }
        return String(p.d.getDate());
    }

    tip(col) {
        const p = (this.shown || [])[Number(col.getAttribute('data-i'))];
        const $t = this.$root.find('.jbw-vtip');
        if (!p || !$t.length) {
            return;
        }
        const box = col.parentNode.parentNode.getBoundingClientRect();
        const r = col.getBoundingClientRect();
        const x = r.left - box.left + r.width / 2;
        $t.html(`<b>${this.esc(this.label(p))}</b>` +
            `<span><i class="jbw-sw in"></i>${this.esc(this.tr('rx'))}<em>${this.bytes(p.rx)}</em></span>` +
            `<span><i class="jbw-sw out"></i>${this.esc(this.tr('tx'))}<em>${this.bytes(p.tx)}</em></span>` +
            `<span class="tot">${this.esc(this.tr('total'))}<em>${this.bytes(p.rx + p.tx)}</em></span>`)
            .addClass('on');
        const w = $t.outerWidth() || 0;
        $t.css('left', Math.min(Math.max(x, w / 2), Math.max(w / 2, box.width - w / 2)) + 'px');
        this.$root.find('.jbw-col.hot').removeClass('hot');
        col.classList.add('hot');
    }

    render() {
        if (!this.$root) {
            return;
        }
        const dev = this.pick();
        const $bars = this.$root.find('.jbw-bars');
        if (!dev) {
            this.$root.find('.jbw-ifs, .jbw-tabs, .jbw-stats').empty();
            $bars.html(`<div class="jbw-empty">${this.esc(this.tr('missing'))}</div>`);
            return;
        }
        this.$root.find('.jbw-ifs').html(this.ifaces.length > 1 ? this.ifaces.map(d =>
            `<button type="button" class="jbw-chip jbw-pick${d === dev ? ' on' : ''}" data-if="${this.esc(d)}">` +
            `${this.esc(this.names[d] || d)}</button>`).join('') : '');
        this.$root.find('.jbw-tabs').html(['hours', 'days', 'months'].map(m =>
            `<button type="button" class="jbw-tab${m === this.mode ? ' on' : ''}" data-mode="${m}">${this.esc(this.tr(m))}</button>`).join(''));
        const data = this.data[dev];
        if (!data) {
            this.$root.find('.jbw-stats').empty();
            $bars.html(`<div class="jbw-empty">${this.esc(data === null ? this.tr('missing') : '…')}</div>`);
            return;
        }
        const now = new Date();
        const today = data.days.filter(p => p.d.toDateString() === now.toDateString())[0];
        const month = data.months.filter(p => p.d.getFullYear() === now.getFullYear() && p.d.getMonth() === now.getMonth())[0];
        const stat = (lbl, p) => `<div class="jbw-big"><small>${this.esc(lbl)}</small><b>${p ? this.bytes(p.rx + p.tx) : '–'}</b>` +
            (p ? `<span><i class="jbw-down">▼ ${this.bytes(p.rx)}</i> <i class="jbw-up">▲ ${this.bytes(p.tx)}</i></span>` : '') + '</div>';
        this.$root.find('.jbw-stats').html(stat(this.tr('today'), today) + stat(this.tr('month'), month) +
            stat(this.tr('total'), data.total));
        const list = data[this.mode] || [];
        if (!list.length) {
            $bars.html(`<div class="jbw-empty">${this.esc(this.tr('nodata'))}</div>`);
            return;
        }
        const max = list.reduce((m, p) => Math.max(m, p.rx + p.tx), 0) || 1;
        const every = Math.ceil(list.length / 8);
        this.shown = list;
        $bars.html('<div class="jbw-vtip"></div><div class="jbw-cols">' + list.map((p, i) => {
            const hr = (p.rx / max * 100).toFixed(1);
            const ht = (p.tx / max * 100).toFixed(1);
            const tip = `${this.label(p)} · ${this.tr('rx')} ${this.bytes(p.rx)} · ${this.tr('tx')} ${this.bytes(p.tx)}`;
            return `<div class="jbw-col" data-i="${i}" aria-label="${this.esc(tip)}"><div class="jbw-stack">` +
                `<i class="jbw-tx" style="height:${ht}%"></i><i class="jbw-rx" style="height:${hr}%"></i></div>` +
                `<span>${(list.length - 1 - i) % every === 0 ? this.esc(this.tick(p)) : ''}</span></div>`;
        }).join('') + '</div>' +
            `<div class="jbw-legend"><span><i class="jbw-rx"></i>${this.esc(this.tr('rx'))}</span>` +
            `<span><i class="jbw-tx"></i>${this.esc(this.tr('tx'))}</span><span class="jbw-scale">${this.bytes(max)}</span></div>`);
    }
}

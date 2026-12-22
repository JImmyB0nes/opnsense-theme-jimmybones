const DE = {
    title: 'JB Gateways',
    none: 'Keine Gateways konfiguriert.',
    error: 'Gateway-Status ist nicht verfügbar.',
    online: '{n} online',
    issues: '{n} mit Problemen',
    offline: '{n} offline',
    disabled: 'deaktiviert',
    loss: 'Verlust'
};

export default class JbGateways extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 10;
        this.hist = {};
    }

    getGridOptions() {
        return { sizeToContent: 480 };
    }

    tr(key, vars = {}) {
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        let s = (de && DE[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html();
    }

    num(v) {
        const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.'));
        return isFinite(n) ? n : null;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css">');
        }
        this.$root = $('<div class="jbw jbw-gw"><div class="jbw-head"></div><div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
    }

    spark(vals, cls) {
        const pts = vals.filter(v => v !== null);
        if (pts.length < 2) {
            return '<span class="jbw-spark"></span>';
        }
        const W = 72;
        const H = 22;
        const max = Math.max.apply(null, pts) || 1;
        const min = Math.min.apply(null, pts);
        const rng = max - min || max || 1;
        const step = W / (vals.length - 1);
        let d = '';
        vals.forEach((v, i) => {
            if (v === null) {
                return;
            }
            const y = (H - 2 - (v - min) / rng * (H - 4)).toFixed(1);
            d += (d ? 'L' : 'M') + (i * step).toFixed(1) + ' ' + y + ' ';
        });
        return `<svg class="jbw-spark ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
    }

    async onWidgetTick() {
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
            const h = (this.hist[g.name] || []).concat([delay]).slice(-30);
            this.hist[g.name] = h;
            seen[g.name] = true;
            return { g: g, lvl: lvl, delay: delay, loss: this.num(g.loss), h: h };
        });
        Object.keys(this.hist).forEach(k => {
            if (!seen[k]) {
                delete this.hist[k];
            }
        });
        const rank = { bad: 0, warn: 1, ok: 2, off: 3 };
        rows.sort((a, b) => rank[a.lvl] - rank[b.lvl] || String(a.g.name).localeCompare(String(b.g.name)));
        const cnt = { ok: 0, warn: 0, bad: 0 };
        rows.forEach(r => { if (r.lvl in cnt) cnt[r.lvl]++; });
        $head.html(
            `<span class="jbw-chip"><i class="jbw-dot ok"></i>${this.esc(this.tr('online', { n: cnt.ok }))}</span>` +
            (cnt.warn ? `<span class="jbw-chip"><i class="jbw-dot warn"></i>${this.esc(this.tr('issues', { n: cnt.warn }))}</span>` : '') +
            (cnt.bad ? `<span class="jbw-chip"><i class="jbw-dot bad"></i>${this.esc(this.tr('offline', { n: cnt.bad }))}</span>` : ''));
        $box.html(rows.map(r => {
            const g = r.g;
            const state = r.lvl === 'off' ? this.tr('disabled') : (g.status_translated || g.status || '');
            const sub = [g.address && g.address !== '~' ? g.address : '', g.monitor && g.monitor !== g.address ? '⟶ ' + g.monitor : '', state]
                .filter(Boolean).join(' · ');
            return `<div class="jbw-row jbw-gwrow"><i class="jbw-dot ${r.lvl === 'off' ? '' : r.lvl}"></i>` +
                `<div class="jbw-main"><span class="jbw-name" title="${this.esc(g.name)}">${this.esc(g.name)}</span>` +
                `<span class="jbw-sub">${this.esc(sub)}</span></div>` +
                this.spark(r.h, r.lvl) +
                `<div class="jbw-side"><b>${r.delay === null ? '–' : r.delay.toFixed(1) + ' ms'}</b>` +
                `<small>${this.esc(this.tr('loss'))} ${r.loss === null ? '–' : Math.round(r.loss) + ' %'}</small></div></div>`;
        }).join(''));
    }
}

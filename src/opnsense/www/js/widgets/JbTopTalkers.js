const DE = {
    title: 'JB Top-Talker',
    idle: 'Gerade kein Verkehr.',
    error: 'Verkehrsdaten sind nicht verfügbar.',
    hosts: '{n} aktive Hosts'
};

export default class JbTopTalkers extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 15;
        this.limit = 8;
    }

    getGridOptions() {
        return { sizeToContent: 520 };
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

    rate(bits) {
        bits = Number(bits) || 0;
        const u = ['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s'];
        let i = 0;
        while (bits >= 1000 && i < u.length - 1) {
            bits /= 1000;
            i++;
        }
        return (i === 0 ? Math.round(bits) : bits.toFixed(bits < 10 ? 1 : 0)) + ' ' + u[i];
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=1097580833">');
        }
        this.$root = $('<div class="jbw jbw-top"><div class="jbw-head"><span class="jbw-sum"></span></div>' +
            '<div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        const id = 'jbw-' + this.id;
        const el = document.getElementById(id);
        if (el) {
            this.$root = $(el);
        }
    }

    async onWidgetTick() {
        const $box = this.$root.find('.jbw-list');
        let ifs = [];
        try {
            const d = await this.ajaxCall('/api/diagnostics/traffic/interface');
            ifs = Object.keys((d && d.interfaces) || {});
        } catch (e) {
            ifs = [];
        }
        if (!ifs.length) {
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        let data = {};
        try {
            data = await this.ajaxCall('/api/diagnostics/traffic/top/' + ifs.map(encodeURIComponent).join(','));
        } catch (e) {
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        const hosts = {};
        Object.keys(data || {}).forEach(intf => {
            ((data[intf] && data[intf].records) || []).forEach(r => {
                const cur = hosts[r.address];
                if (!cur || (r.rate_bits || 0) > (cur.rate_bits || 0)) {
                    hosts[r.address] = Object.assign({ intf: intf }, r);
                }
            });
        });
        const list = Object.values(hosts).filter(h => (h.rate_bits || 0) > 0)
            .sort((a, b) => (b.rate_bits || 0) - (a.rate_bits || 0));
        this.$root.find('.jbw-sum').text(this.tr('hosts', { n: list.length }));
        if (!list.length) {
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('idle'))}</div>`);
            return;
        }
        const max = list[0].rate_bits || 1;
        $box.html(list.slice(0, this.limit).map((h, i) => {
            const name = h.rname && h.rname !== h.address ? h.rname : h.address;
            const sub = (name !== h.address ? h.address + ' · ' : '') + String(h.intf).toUpperCase();
            const pct = Math.max(2, Math.round((h.rate_bits || 0) / max * 100));
            return `<div class="jbw-row jbw-rank${i < 3 ? ' top' : ''}"><span class="jbw-no">${i + 1}</span><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${this.esc(name)}</span>` +
                `<span class="jbw-sub">${this.esc(sub)}</span></div>` +
                `<div class="jbw-side"><span class="jbw-down">▼ ${this.rate(h.rate_bits_in)}</span>` +
                `<small class="jbw-up">▲ ${this.rate(h.rate_bits_out)}</small></div>` +
                `<div class="jbw-bar"><i style="width:${pct}%"></i></div></div>`;
        }).join(''));
    }
}

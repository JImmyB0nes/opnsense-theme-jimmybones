import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Netzwerkgeräte',
    search: 'Geräte filtern…',
    none: 'Keine Geräte gefunden.',
    unknown: 'Unbekanntes Gerät',
    devices: '{n} Geräte'
};

export default class JbDevices extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 30;
        this.devices = [];
        this.query = '';
    }

    getGridOptions() {
        return { sizeToContent: 600 };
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

    ipKey(ip) {
        if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) {
            return ip.split('.').map(n => n.padStart(3, '0')).join('.');
        }
        return 'z' + ip;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        this.$root = $('<div class="jbw jbw-dev"><div class="jbw-head"></div>' +
            '<input type="search" class="jbw-search" autocomplete="off">' +
            '<div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const id = 'jbw-' + this.id;
        const el = document.getElementById(id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.find('.jbw-search').attr('placeholder', this.tr('search')).off('input.jbw').on('input.jbw', (e) => {
            this.query = String(e.target.value || '').toLowerCase().trim();
            this.render();
        });
    }

    async safe(url, body = null) {
        try {
            return body === null ? await this.ajaxCall(url) : await this.ajaxCall(url, JSON.stringify(body), 'POST');
        } catch (e) {
            return null;
        }
    }

    async onWidgetTick() {
        const [arp, dnsmasq, kea] = await Promise.all([
            this.safe('/api/diagnostics/interface/get_arp'),
            this.safe('/api/dnsmasq/leases/search', { rowCount: 500 }),
            this.safe('/api/kea/leases4/search', { rowCount: 500 })
        ]);
        const names = {};
        [dnsmasq, kea].forEach(res => {
            ((res && res.rows) || []).forEach(l => {
                if (l.address && l.hostname && l.hostname !== '*') {
                    names[l.address] = l.hostname;
                }
            });
        });
        const rows = Array.isArray(arp) ? arp : ((arp && arp.rows) || []);
        const seen = {};
        this.devices = rows.filter(r => r && r.ip && !r.expired && r.mac !== '(incomplete)').filter(r => {
            const k = r.ip + '|' + r.mac;
            if (seen[k]) return false;
            seen[k] = true;
            return true;
        }).map(r => ({
            ip: r.ip,
            mac: r.mac || '',
            intf: r.intf_description || r.intf || '',
            vendor: r.manufacturer || '',
            name: names[r.ip] || (r.hostname && r.hostname !== '?' ? r.hostname : '')
        })).sort((a, b) => a.intf.localeCompare(b.intf) || this.ipKey(a.ip).localeCompare(this.ipKey(b.ip)));
        this.render();
    }

    render() {
        if (!this.$root) {
            return;
        }
        const counts = {};
        this.devices.forEach(d => { counts[d.intf] = (counts[d.intf] || 0) + 1; });
        this.$root.find('.jbw-head').html(Object.keys(counts).map(k =>
            `<span class="jbw-chip">${this.esc(k || '?')} <b>${counts[k]}</b></span>`).join('') +
            `<span class="jbw-sum">${this.esc(this.tr('devices', { n: this.devices.length }))}</span>`);
        const q = this.query;
        const list = q ? this.devices.filter(d =>
            [d.ip, d.mac, d.intf, d.vendor, d.name].join(' ').toLowerCase().indexOf(q) !== -1) : this.devices;
        const $box = this.$root.find('.jbw-list');
        if (!list.length) {
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('none'))}</div>`);
            return;
        }
        $box.html(list.slice(0, 200).map(d => {
            const title = d.name || d.vendor || this.tr('unknown');
            const ch = (String(title).match(/[A-Za-z0-9ÄÖÜäöü]/) || ['?'])[0].toUpperCase();
            let hue = 0;
            for (const c of String(d.mac || title)) hue = (hue * 31 + c.charCodeAt(0)) % 360;
            return `<div class="jbw-row jbw-devrow"><span class="jbw-av" style="--h:${hue}">${this.esc(ch)}</span>` +
                `<div class="jbw-main"><span class="jbw-name" title="${this.esc(title)}">${this.esc(title)}</span>` +
                `<span class="jbw-sub" title="${this.esc([d.mac, d.vendor].filter(Boolean).join(' · '))}">${this.esc([d.mac, d.name ? d.vendor : ''].filter(Boolean).join(' · '))}</span></div>` +
                `<div class="jbw-side">${this.esc(d.ip)}<small>${this.esc(d.intf)}</small></div></div>`;
        }).join(''));
    }
}

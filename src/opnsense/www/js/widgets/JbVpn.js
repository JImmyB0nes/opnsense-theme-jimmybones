const DE = {
    title: 'JB VPN-Übersicht',
    none: 'Es sind keine VPN-Tunnel eingerichtet.',
    online: 'online',
    offline: 'offline',
    handshake: 'Handshake vor {t}',
    never: 'noch kein Handshake'
};

export default class JbVpn extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 15;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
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

    ago(sec) {
        sec = Math.max(0, Math.round(sec));
        if (sec < 60) return sec + ' s';
        if (sec < 3600) return Math.round(sec / 60) + ' min';
        if (sec < 86400) return Math.round(sec / 3600) + ' h';
        return Math.round(sec / 86400) + ' d';
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css">');
        }
        this.$root = $('<div class="jbw jbw-vpn"><div class="jbw-head"></div><div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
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

    async safe(url, body = null) {
        try {
            return body === null ? await this.ajaxCall(url) : await this.ajaxCall(url, JSON.stringify(body), 'POST');
        } catch (e) {
            return null;
        }
    }

    async onWidgetTick() {
        const [wg, ovpn, ipsec] = await Promise.all([
            this.safe('/api/wireguard/service/show'),
            this.safe('/api/openvpn/service/search_sessions', {}),
            this.safe('/api/ipsec/sessions/search_phase1')
        ]);
        const now = Date.now() / 1000;
        const items = [];
        ((wg && wg.rows) || []).filter(r => r.type === 'peer').forEach(r => {
            const age = r['latest-handshake-age'];
            const raw = Number(r['latest-handshake']) || 0;
            const ago = age !== null && age !== undefined && age !== '' && isFinite(Number(age)) ? Number(age) : (raw > 0 ? now - raw : -1);
            items.push({
                type: 'WireGuard', name: r.name || r['public-key'] || '', on: r['peer-status'] === 'online',
                warn: r['peer-status'] === 'stale',
                sub: ((r.ifname || r.if) ? (r.ifname || r.if) + ' · ' : '') + (ago >= 0 ? this.tr('handshake', { t: this.ago(ago) }) : this.tr('never')),
                link: '/ui/wireguard/diagnostics'
            });
        });
        ((ovpn && ovpn.rows) || []).forEach(r => {
            const st = String(r.status || '');
            items.push({
                type: 'OpenVPN', name: r.description || r.common_name || r.id || '',
                on: st === 'connected' || st === 'ok', warn: st !== '' && st !== 'failed' && st !== 'connected' && st !== 'ok',
                sub: [r.common_name && r.common_name !== r.description ? r.common_name : '', r.real_address, r.virtual_address]
                    .filter(Boolean).join(' · '),
                link: '/ui/openvpn/status'
            });
        });
        ((ipsec && ipsec.rows) || []).forEach(r => {
            items.push({
                type: 'IPsec', name: r.phase1desc || r.name || '', on: !!r.connected, warn: false,
                sub: [r['local-addrs'], r['remote-addrs']].filter(Boolean).join(' ⇄ '),
                link: '/ui/ipsec/sessions'
            });
        });
        const $head = this.$root.find('.jbw-head');
        const $box = this.$root.find('.jbw-list');
        if (!items.length) {
            $head.empty();
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('none'))}</div>`);
            return;
        }
        const groups = {};
        items.forEach(i => {
            const g = groups[i.type] || (groups[i.type] = { on: 0, all: 0 });
            g.all++;
            if (i.on) g.on++;
        });
        $head.html(Object.keys(groups).map(k => {
            const g = groups[k];
            const cls = g.on === g.all ? 'ok' : (g.on ? 'warn' : 'bad');
            return `<span class="jbw-chip"><i class="jbw-dot ${cls}"></i>${this.esc(k)} <b>${g.on}/${g.all}</b></span>`;
        }).join(''));
        items.sort((a, b) => (b.on - a.on) || a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
        $box.html(items.slice(0, 30).map(i => {
            const cls = i.on ? 'ok' : (i.warn ? 'warn' : 'bad');
            return `<div class="jbw-row"><i class="jbw-dot ${cls}"></i><div class="jbw-main">` +
                `<a class="jbw-name" href="${i.link}" title="${this.esc(i.name)}">${this.esc(i.name)}<span class="jbw-tag">${i.type}</span></a>` +
                `<span class="jbw-sub">${this.esc(i.sub)}</span></div>` +
                `<div class="jbw-side">${this.esc(i.on ? this.tr('online') : this.tr('offline'))}</div></div>`;
        }).join(''));
    }
}

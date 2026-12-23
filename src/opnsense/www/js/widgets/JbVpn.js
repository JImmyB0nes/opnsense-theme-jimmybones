import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB VPN-Übersicht',
    none: 'Es sind keine VPN-Tunnel eingerichtet.',
    online: 'online',
    offline: 'offline',
    handshake: 'Handshake vor {t}',
    never: 'noch kein Handshake',
    down: 'Download',
    up: 'Upload',
    since: 'Verbunden',
    stale: 'veraltet',
    ago: 'vor {t}'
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
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    ago(sec) {
        sec = Math.max(0, Math.round(sec));
        if (sec < 60) return sec + ' s';
        if (sec < 3600) return Math.round(sec / 60) + ' min';
        if (sec < 86400) return Math.round(sec / 3600) + ' h';
        return Math.round(sec / 86400) + ' d';
    }

    bytes(b) {
        b = Number(b);
        if (!isFinite(b) || b <= 0) {
            return '–';
        }
        const u = ['B', 'KB', 'MB', 'GB', 'TB'];
        let i = 0;
        while (b >= 1000 && i < u.length - 1) {
            b /= 1000;
            i++;
        }
        return (i === 0 ? Math.round(b) : b.toFixed(b < 10 ? 2 : b < 100 ? 1 : 0)) + ' ' + u[i];
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        this.$root = $('<div class="jbw jbw-vpn"><div class="jbw-head"></div><div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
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
                type: 'WireGuard', name: r.name || String(r['public-key'] || '').slice(0, 12), on: r['peer-status'] === 'online',
                warn: r['peer-status'] === 'stale',
                sub: [r.ifname || r.if, r.endpoint && r.endpoint !== '(none)' ? r.endpoint : '', r['allowed-ips'] && r['allowed-ips'] !== '(none)' ? r['allowed-ips'] : '']
                    .filter(Boolean).join('  ·  '),
                rx: r['transfer-rx'], tx: r['transfer-tx'],
                extra: ['Handshake', ago >= 0 ? this.tr('ago', { t: this.ago(ago) }) : this.tr('never')],
                link: '/ui/wireguard/diagnostics'
            });
        });
        ((ovpn && ovpn.rows) || []).forEach(r => {
            const st = String(r.status || '');
            items.push({
                type: 'OpenVPN', name: r.description || r.common_name || r.id || '',
                on: st === 'connected' || st === 'ok', warn: st !== '' && st !== 'failed' && st !== 'connected' && st !== 'ok',
                sub: [r.common_name && r.common_name !== r.description ? r.common_name : '', r.real_address, r.virtual_address]
                    .filter(Boolean).join('  ·  '),
                rx: r.bytes_received, tx: r.bytes_sent,
                extra: [this.tr('since'), Number(r.timestamp) > 0 ? this.tr('ago', { t: this.ago(now - Number(r.timestamp)) }) : '–'],
                link: '/ui/openvpn/status'
            });
        });
        ((ipsec && ipsec.rows) || []).forEach(r => {
            const it = Number(r['install-time']);
            items.push({
                type: 'IPsec', name: r.phase1desc || r.name || '', on: !!r.connected, warn: false,
                sub: [r['local-addrs'], r['remote-addrs']].filter(Boolean).join(' ⇄ '),
                rx: r['bytes-in'], tx: r['bytes-out'],
                extra: [this.tr('since'), r.connected && isFinite(it) && it > 0 ? this.tr('ago', { t: this.ago(it) }) : '–'],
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
        let rxAll = 0;
        let txAll = 0;
        items.forEach(i => {
            const g = groups[i.type] || (groups[i.type] = { on: 0, all: 0 });
            g.all++;
            if (i.on) g.on++;
            rxAll += Number(i.rx) || 0;
            txAll += Number(i.tx) || 0;
        });
        $head.html(Object.keys(groups).map(k => {
            const g = groups[k];
            const cls = g.on === g.all ? 'ok' : (g.on ? 'warn' : 'bad');
            return `<span class="jbw-chip"><i class="jbw-dot ${cls}"></i>${this.esc(k)} <b>${g.on}/${g.all}</b></span>`;
        }).join('') + `<span class="jbw-sum"><i class="jbw-down">▼ ${this.bytes(rxAll)}</i> <i class="jbw-up">▲ ${this.bytes(txAll)}</i></span>`);
        items.sort((a, b) => (b.on - a.on) || (b.warn - a.warn) || a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
        $box.html('<div class="jbw-tiles">' + items.slice(0, 30).map(i => {
            const lvl = i.on ? 'ok' : (i.warn ? 'warn' : 'bad');
            const state = i.on ? this.tr('online') : (i.warn ? this.tr('stale') : this.tr('offline'));
            const m = (k, v, c) => `<div${c ? ` class="${c}"` : ''} title="${this.esc(k)}: ${this.esc(v)}"><small>${this.esc(k)}</small><b>${this.esc(v)}</b></div>`;
            return `<a class="jbw-tile jbw-t-${lvl}" href="${i.link}">` +
                `<div class="jbw-tile-top"><i class="jbw-dot ${lvl}"></i>` +
                `<span class="jbw-name" title="${this.esc(i.name)}">${this.esc(i.name)}</span>` +
                `<span class="jbw-tag">${i.type}</span><span class="jbw-pill ${lvl}">${this.esc(state)}</span></div>` +
                (i.sub ? `<span class="jbw-sub" title="${this.esc(i.sub)}">${this.esc(i.sub)}</span>` : '') +
                '<div class="jbw-metrics">' + m('▼ ' + this.tr('down'), this.bytes(i.rx), 'dn') + m('▲ ' + this.tr('up'), this.bytes(i.tx)) +
                m(i.extra[0], i.extra[1]) + '</div></a>';
        }).join('') + '</div>');
    }
}

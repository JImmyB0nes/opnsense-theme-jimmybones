import JbBase from './jb-base.js?v=2913995335';

const DE = {
    title: 'JB DHCP',
    fine: 'Genug freie Adressen',
    tight: 'Ein Bereich wird knapp',
    full: 'Ein Bereich ist fast voll',
    active: 'Aktive Leases',
    free: 'Frei',
    fixed: 'Reserviert',
    six: 'IPv6',
    used: '{u} von {n} vergeben',
    recent: 'Zuletzt vergeben',
    ending: 'Läuft bald ab',
    until: 'noch {t}',
    forever: 'unbegrenzt',
    reserved: 'reserviert',
    unknown: 'Unbekanntes Gerät',
    error: 'DHCP-Daten sind nicht verfügbar.',
    off: 'Auf dieser Firewall ist kein DHCP-Server eingeschaltet.',
    setup: 'DHCP einrichten',
    noPool: 'Es ist kein IPv4-Adressbereich eingerichtet.',
    noLease: 'Noch keine Leases.',
    renew: 'Geräte verlängern ihr Lease meist nach der halben Laufzeit von selbst.'
};

const TABS = ['recent', 'ending'];
const NAMES = { dnsmasq: 'Dnsmasq', kea: 'Kea', isc: 'ISC' };
const LINKS = { dnsmasq: '/ui/dnsmasq/leases', kea: '/ui/kea/dhcp/leases4', isc: '/ui/dhcpv4/leases' };

export default class JbDhcp extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 60;
        this.tab = this.recall('jb-dhcp-tab', TABS, 'recent');
    }

    getGridOptions() {
        return { sizeToContent: 620 };
    }

    getMarkup() {
        return this.frame('jbw-dhc', '<div class="jbw-head"><span class="jbw-pill jbw-dhcsum"></span><span class="jbw-sum"></span></div><div class="jbw-dhcbody"><div class="jbw-empty">…</div></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-tab', e => {
            this.tab = e.currentTarget.dataset.t;
            this.keep('jb-dhcp-tab', this.tab);
            this.render();
        });
    }

    async onWidgetTick() {
        const d = await this.fetchQuiet('/api/jimmybones/widgets/dhcp');
        if (this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.pools)) {
            if (!this.data) {
                this.note('.jbw-dhcbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    level(p) {
        const v = p.used / p.size;
        return v >= 0.95 ? 'bad' : v >= 0.8 ? 'warn' : 'ok';
    }

    span(sec) {
        const f = (n, unit) => new Intl.NumberFormat(this.de() ? 'de-DE' : 'en-US', { style: 'unit', unit, unitDisplay: 'short' }).format(n);
        return sec < 3600 ? f(Math.max(1, Math.round(sec / 60)), 'minute') : sec < 172800 ? f(Math.round(sec / 3600), 'hour') : f(Math.round(sec / 86400), 'day');
    }

    render() {
        const d = this.data;
        const $sum = this.$root.find('.jbw-dhcsum').text('');
        this.$root.find('.jbw-sum').text(d.servers.map(s => NAMES[s] || s).join(' + '));
        if (!d.servers.length) {
            this.note('.jbw-dhcbody', this.tr('off'), '/ui/dnsmasq/settings', this.tr('setup'));
            return;
        }
        const levels = d.pools.map(p => this.level(p));
        const worst = levels.includes('bad') ? 'bad' : levels.includes('warn') ? 'warn' : 'ok';
        if (d.pools.length) {
            $sum.attr('class', 'jbw-pill jbw-dhcsum ' + (worst === 'ok' ? '' : worst)).text(this.tr({ ok: 'fine', warn: 'tight', bad: 'full' }[worst]));
        }
        let html = `<div class="jbw-outkpi">${this.kpi('active', this.count(d.active))}${this.kpi('free', d.pools.length ? this.count(d.free) : '–', worst === 'ok' ? '' : worst)}${this.kpi('fixed', this.count(d.fixed))}${this.kpi('six', this.count(d.v6))}</div>`;
        html += d.pools.length ? '<div class="jbw-crtlist">' + d.pools.map((p, i) => `<a class="jbw-crtrow ${levels[i]}" href="${LINKS[p.server] || '#'}">` +
            `<div class="jbw-main"><span class="jbw-name">${this.esc(p.intf || NAMES[p.server])}</span><span class="jbw-sub">${this.esc(p.start)} – ${this.esc(p.end)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.pct(p.used / p.size * 100, 0))}</b><small>${this.t('used', { u: this.count(p.used), n: this.count(p.size) })}</small></div>` +
            `<div class="jbw-crtbar"><i style="width:${Math.min(100, p.used / p.size * 100).toFixed(1)}%"></i></div></a>`).join('') + '</div>' : `<div class="jbw-empty">${this.t('noPool')}</div>`;
        const rows = d[this.tab];
        html += `<div class="jbw-tabs jbw-dhctabs">${TABS.map(k => `<button type="button" class="jbw-tab${k === this.tab ? ' on' : ''}" data-t="${k}">${this.t(k)}</button>`).join('')}</div>`;
        html += rows.length ? '<div class="jbw-dnslist">' + rows.map(r => this.row(r)).join('') + '</div>' : `<div class="jbw-empty">${this.t('noLease')}</div>`;
        if (this.tab === 'ending' && rows.length) {
            html += `<div class="jbw-sphint">${this.t('renew')}</div>`;
        }
        this.$root.find('.jbw-dhcbody').html(html);
    }

    row(r) {
        const now = this.data.now;
        const name = r.name || r.vendor || this.tr('unknown');
        const left = r.expire ? this.tr('until', { t: this.span(r.expire - now) }) : this.tr('forever');
        const sub = [r.ip, r.intf, r.mac].filter(Boolean).join(' · ');
        return `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${this.deviceName(name, r.mac || r.ip)}${r.fixed ? `<span class="jbw-tag">${this.t('reserved')}</span>` : ''}</span>` +
            `<span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.tab === 'recent' ? this.ago(now - r.since) : left)}</b><small>${this.esc(this.tab === 'recent' ? left : r.since ? this.ago(now - r.since) : '')}</small></div></div>`;
    }
}

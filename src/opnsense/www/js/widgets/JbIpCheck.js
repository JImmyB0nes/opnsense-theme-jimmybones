import { prefs } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB IP Check',
    checked: 'Geprüft {t}',
    refresh: 'Neu prüfen',
    error: 'IP-Prüfung ist nicht verfügbar.',
    noV6: 'Keine IPv6-Verbindung',
    noV4: 'Keine IPv4-Verbindung',
    v6off: 'IPv6-Prüfung ist in den Einstellungen ausgeschaltet',
    note: 'proxycheck.io: {m}',
    risk: 'Risiko',
    provider: 'Provider',
    network: 'Netz',
    location: 'Standort',
    type: 'Typ',
    clean: 'Sauber',
    flagged: 'Auffällig',
    copied: 'Kopiert',
    copy: 'Klicken zum Kopieren',
    vpn: 'VPN',
    proxy: 'Proxy',
    tor: 'Tor',
    datacenter: 'Hosting',
    abuser: 'Angriffe',
    isp: 'Provider',
    asn: 'ASN',
    host: 'PTR',
    business: 'Business',
    hosting: 'Hosting',
    education: 'Bildung',
    government: 'Behörde',
    banking: 'Bank',
    mobile: 'Mobilfunk',
    residential: 'Privatanschluss',
    wireless: 'Mobilfunk',
    organisation: 'Org.',
    operator: 'VPN-Anbieter',
    attacks: 'Angriffe',
    low: 'Niedrig',
    high: 'Erhöht',
    dangerous: 'Gefährlich',
    source: 'Daten: {s}'
};

export default class JbIpCheck extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 60000;
        this.retryLimit = 0;
        this.tickTimeout = 600;
        this.data = null;
        this.busy = false;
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

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=4068994744">');
        }
        this.$root = $('<div class="jbw jbw-ipc"><div class="jbw-head"><span class="jbw-sum jbw-when"></span>' +
            '<button type="button" class="jbw-act jbw-reload"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>' +
            '<div class="jbw-ipgrid"><div class="jbw-empty">…</div></div><div class="jbw-foot"><span class="jbw-ipsrc"></span></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await prefs().then(p => {
            this.prefs = p;
            this.tickTimeout = Math.max(300, (p.ipInterval || 60) * 60);
        });
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('click.jbw', '.jbw-reload', () => this.load(true))
            .on('click.jbw', '.jbw-ip', e => {
                const ip = $(e.currentTarget).attr('data-ip');
                if (!ip || !navigator.clipboard) {
                    return;
                }
                navigator.clipboard.writeText(ip).then(() => {
                    const $b = $(e.currentTarget).addClass('done');
                    setTimeout(() => $b.removeClass('done'), 1200);
                }).catch(() => {});
            });
    }

    async onWidgetTick() {
        await this.load(false);
    }

    async load(refresh) {
        if (this.busy) {
            return;
        }
        this.busy = true;
        this.$root.find('.jbw-reload').attr('title', this.tr('refresh')).html('<i class="jbw-spin"></i>');
        let d = null;
        try {
            d = await this.ajaxCall('/api/jimmybones/widgets/ipcheck' + (refresh ? '?refresh=1' : ''));
        } catch (e) {
            d = null;
        }
        this.busy = false;
        this.$root.find('.jbw-reload').html('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>');
        if (d && (d.v4 || d.v6)) {
            this.data = d;
        } else if (!this.data) {
            this.$root.find('.jbw-ipgrid').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            this.$root.find('.jbw-when').text('');
            return;
        }
        this.render();
    }

    card(proto, r) {
        if (!r) {
            return `<div class="jbw-ipcard off"><div class="jbw-ipproto">${proto}</div>` +
                `<div class="jbw-ipnone">${this.esc(this.tr(proto === 'IPv6' ? (this.data && this.data.v6off ? 'v6off' : 'noV6') : 'noV4'))}</div></div>`;
        }
        const flags = ['proxy', 'vpn', 'tor', 'datacenter', 'abuser'];
        const hit = flags.filter(k => r[k]);
        let risk = typeof r.risk === 'number' ? r.risk : null;
        if (risk === null && typeof r.score === 'number') {
            risk = Math.round(r.score * 100);
        }
        const known = risk !== null || flags.some(k => typeof r[k] === 'boolean');
        const lvl = !known ? 'off' : (risk !== null && risk >= 67) || hit.some(k => ['proxy', 'vpn', 'tor', 'abuser'].includes(k)) ? 'bad'
            : (risk !== null && risk >= 34) || hit.length ? 'warn' : 'ok';
        const level = r.level || (risk === null ? '' : risk >= 67 ? 'dangerous' : risk >= 34 ? 'high' : 'low');
        const cc = r.cc || this.code(r.country);
        const city = [r.zip, r.city].filter(Boolean).join(' ');
        const place = [city, r.state, r.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
        const typ = String(r.type || '');
        const tt = typ ? this.tr(typ.toLowerCase()) : '';
        const typeLabel = !typ ? '' : tt === typ.toLowerCase() ? typ : tt;
        const row = (k, v, sub) => v ? `<div class="jbw-iprow"><small>${this.esc(this.tr(k))}</small><b title="${this.esc(v)}">${this.esc(v)}</b>${sub ? `<span>${this.esc(sub)}</span>` : ''}</div>` : '';
        const ring = risk === null ? '' :
            `<div class="jbw-riskring ${lvl}" title="${this.esc(this.tr('risk'))}: ${risk} / 100"><svg viewBox="0 0 44 44" aria-hidden="true">` +
            '<circle class="t" cx="22" cy="22" r="18" pathLength="100"/>' +
            `<circle class="v" cx="22" cy="22" r="18" pathLength="100" style="stroke-dasharray:${Math.max(risk, 1.5)} 100"/></svg>` +
            `<b>${risk}</b><small>${this.esc(level ? this.tr(level) : this.tr('risk'))}</small></div>`;
        const att = r.attacks && typeof r.attacks === 'object' ? Object.keys(r.attacks).map(k => [k, r.attacks[k]]) : [];
        const sameOrg = !r.company || !r.org || r.company === r.org;
        return `<div class="jbw-ipcard jbw-t-${lvl}">` +
            `<div class="jbw-ipproto">${proto}${typeLabel ? `<span class="jbw-iptype">${this.esc(typeLabel)}</span>` : ''}` +
            (known ? `<span class="jbw-pill ${lvl}">${this.esc(lvl === 'ok' ? this.tr('clean') : this.tr('flagged'))}</span>` : '') + '</div>' +
            `<div class="jbw-iptop"><div class="jbw-ipmain"><button type="button" class="jbw-ip" data-ip="${this.esc(r.ip)}" title="${this.esc(this.tr('copy'))}"><span>${this.esc(r.ip)}</span>` +
            `<em>${this.esc(this.tr('copied'))}</em></button>` +
            (place ? `<div class="jbw-place">${cc ? `<span class="jbw-cc">${this.esc(cc)}</span>` : ''}<span>${this.esc(place)}</span></div>` : '') +
            (r.tz ? `<div class="jbw-tz">${this.esc(r.tz.replace(/_/g, ' '))}</div>` : '') +
            `</div>${ring}</div>` +
            (known ? '<div class="jbw-flags">' + flags.filter(k => typeof r[k] === 'boolean').map(k => `<span class="jbw-flag ${r[k] ? 'on' : ''}"><i></i>${this.esc(this.tr(k))}</span>`).join('') + '</div>' : '') +
            row('provider', r.org || r.company, r.asn ? 'AS' + r.asn : '') +
            (sameOrg ? '' : row('organisation', r.company, '')) +
            row('operator', r.operator, '') +
            row('network', r.route, '') +
            row('host', r.host, '') +
            (att.length ? `<div class="jbw-attacks"><small>${this.esc(this.tr('attacks'))}</small>` +
                att.map(a => `<span>${this.esc(a[0])}<em>${this.esc(String(a[1]))}</em></span>`).join('') + '</div>' : '') +
            '</div>';
    }

    code(name) {
        if (!name) {
            return '';
        }
        if (!this.ccmap) {
            this.ccmap = {};
            try {
                const dn = new Intl.DisplayNames(['en'], { type: 'region' });
                const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
                for (const a of A) {
                    for (const b of A) {
                        const c = a + b;
                        const n = dn.of(c);
                        if (n && n !== c) {
                            this.ccmap[n.toLowerCase()] = c;
                        }
                    }
                }
            } catch (e) {
                this.ccmap = {};
            }
            Object.assign(this.ccmap, { 'united states': 'US', 'united kingdom': 'GB', 'russia': 'RU', 'south korea': 'KR', 'czech republic': 'CZ', 'the netherlands': 'NL', 'netherlands': 'NL' });
        }
        return this.ccmap[String(name).toLowerCase()] || '';
    }

    render() {
        const d = this.data;
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        const t = d.checked ? new Date(d.checked * 1000).toLocaleString(de ? 'de-DE' : undefined, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
        this.$root.find('.jbw-when').text(t ? this.tr('checked', { t: t }) : '');
        this.$root.find('.jbw-ipgrid').html(this.card('IPv4', d.v4) + this.card('IPv6', d.v6));
        this.$root.find('.jbw-ipsrc').text(d.source ? this.tr('source', { s: d.source }) : '').attr('title', d.note || '');
        this.$root.find('.jbw-ipnote').remove();
        if (d.note) {
            this.$root.find('.jbw-ipgrid').before($('<div class="jbw-ipnote"></div>').text(this.tr('note', { m: d.note })));
        }
    }
}

const DE = {
    title: 'JB IP Check',
    checked: 'Geprüft {t}',
    refresh: 'Neu prüfen',
    error: 'IP-Prüfung ist nicht verfügbar.',
    noV6: 'Keine IPv6-Verbindung',
    noV4: 'Keine IPv4-Verbindung',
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
    datacenter: 'Rechenzentrum',
    abuser: 'Missbrauch',
    isp: 'Provider',
    asn: 'ASN',
    host: 'Hostname',
    business: 'Business',
    hosting: 'Hosting',
    education: 'Bildung',
    government: 'Behörde',
    banking: 'Bank',
    mobile: 'Mobilfunk'
};

export default class JbIpCheck extends BaseWidget {
    constructor() {
        super();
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
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html();
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2948305263">');
        }
        this.$root = $('<div class="jbw jbw-ipc"><div class="jbw-head"><span class="jbw-sum jbw-when"></span>' +
            '<button type="button" class="jbw-act jbw-reload"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg></button></div>' +
            '<div class="jbw-ipgrid"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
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
                `<div class="jbw-ipnone">${this.esc(this.tr(proto === 'IPv6' ? 'noV6' : 'noV4'))}</div></div>`;
        }
        const flags = ['vpn', 'proxy', 'tor', 'datacenter', 'abuser'];
        const hit = flags.filter(k => r[k]);
        const risk = String(r.risk || '');
        const score = typeof r.score === 'number' ? r.score : null;
        const known = score !== null || risk !== '' || flags.some(k => typeof r[k] === 'boolean');
        const lvl = !known ? 'off' : hit.some(k => k !== 'datacenter') || /high/i.test(risk) ? 'bad' : /elevated|medium/i.test(risk) || hit.length ? 'warn' : 'ok';
        const cc = r.cc || this.code(r.country);
        const pct = score === null ? null : Math.max(0, Math.min(100, score * 100));
        const place = [r.city, r.state, r.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ');
        const typ = String(r.type || '').toLowerCase();
        const row = (k, v, sub) => v ? `<div class="jbw-iprow"><small>${this.esc(this.tr(k))}</small><b title="${this.esc(v)}">${this.esc(v)}</b>${sub ? `<span>${this.esc(sub)}</span>` : ''}</div>` : '';
        return `<div class="jbw-ipcard jbw-t-${lvl}">` +
            `<div class="jbw-ipproto">${proto}${known ? `<span class="jbw-pill ${lvl}">${this.esc(lvl === 'ok' ? this.tr('clean') : this.tr('flagged'))}</span>` : ''}</div>` +
            `<button type="button" class="jbw-ip" data-ip="${this.esc(r.ip)}" title="${this.esc(this.tr('copy'))}"><span>${this.esc(r.ip)}</span>` +
            `<em>${this.esc(this.tr('copied'))}</em></button>` +
            (place ? `<div class="jbw-place">${cc ? `<span class="jbw-cc">${this.esc(cc)}</span>` : ''}${this.esc(place)}</div>` : '') +
            (known ? `<div class="jbw-risk"><span>${this.esc(this.tr('risk'))}</span><b>${score === null ? '–' : (score * 100).toFixed(score < 0.01 ? 2 : 1) + ' %'}</b>` +
            `<em>${this.esc(risk)}</em><span class="jbw-riskbar ${lvl}"><i style="width:${pct === null ? 0 : Math.max(2, Math.sqrt(pct) * 10).toFixed(1)}%"></i></span></div>` +
            '<div class="jbw-flags">' + flags.filter(k => typeof r[k] === 'boolean').map(k => `<span class="jbw-flag ${r[k] ? 'on' : ''}"><i></i>${this.esc(this.tr(k))}</span>`).join('') + '</div>' : '') +
            row('provider', r.company || r.org, r.asn && !(r.org && r.company && r.org !== r.company) ? 'AS' + r.asn : '') +
            (r.org && r.company && r.org !== r.company ? row('asn', r.org, r.asn ? 'AS' + r.asn : '') : '') +
            row('network', r.route, '') +
            row('host', r.host, '') +
            row('type', typ ? this.tr(typ) : '', '') +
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
    }
}

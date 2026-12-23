import JbBase from './jb-base.js?v=2913995335';

const DE = {
    title: 'JB DNS',
    hour: '1 Std.',
    day: '24 Std.',
    week: '7 Tage',
    queries: 'Anfragen',
    blocked: 'Geblockt',
    cached: 'Aus Cache',
    clients: 'Geräte',
    allowed: 'Erlaubt',
    share: '{p} geblockt',
    denied: 'Geblockte Domains',
    top: 'Häufigste',
    who: 'Geräte',
    ms: 'Antwortzeit ohne Cache im Schnitt {n} ms',
    noList: 'Es ist keine Blockliste aktiv.',
    error: 'DNS-Daten sind nicht verfügbar.',
    off: 'Dafür muss Unbound DNS laufen und die Statistik eingeschaltet sein: Berichte → Unbound DNS, dort in den Einstellungen.',
    setup: 'Unbound DNS öffnen',
    empty: 'In diesem Zeitraum gab es keine DNS-Anfragen.',
    noneDenied: 'Nichts geblockt in diesem Zeitraum',
    firewall: 'Diese Firewall'
};

const RANGES = ['hour', 'day', 'week'];
const TABS = ['denied', 'top', 'who'];

export default class JbDns extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 60;
        this.range = this.recall('jb-dns-range', RANGES, 'day');
        this.tab = this.recall('jb-dns-tab', TABS, 'denied');
    }

    getGridOptions() {
        return { sizeToContent: 680 };
    }

    getMarkup() {
        return this.frame('jbw-dns', `<div class="jbw-head"><span class="jbw-pill jbw-dnssum"></span><span class="jbw-outpicks">${this.picks('r', RANGES)}</span></div>` +
            '<div class="jbw-dnsbody"><div class="jbw-empty">…</div></div><div class="jbw-tip jbw-xtip"></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-pick', async e => {
            this.range = e.currentTarget.dataset.r;
            this.keep('jb-dns-range', this.range);
            this.mark();
            await this.load();
        }).on('click.jbw', '.jbw-tab', e => {
            this.tab = e.currentTarget.dataset.t;
            this.keep('jb-dns-tab', this.tab);
            this.render();
        }).on('mouseenter.jbw', '.jbw-usgcol', e => this.tip(e.currentTarget))
            .on('mouseleave.jbw', '.jbw-usgcol', () => this.$root.find('.jbw-xtip').removeClass('on'));
        this.mark();
    }

    async onWidgetTick() {
        await this.load();
    }

    mark() {
        this.$root.find('.jbw-pick').each((i, b) => { $(b).toggleClass('on', b.dataset.r === this.range); });
    }

    async load() {
        const want = this.range;
        const d = await this.fetchQuiet('/api/jimmybones/widgets/dns?range=' + want);
        if (this.closed || want !== this.range) {
            return;
        }
        if (!d || typeof d.enabled !== 'boolean') {
            if (!this.data || this.data.range !== want) {
                this.data = null;
                this.$root.find('.jbw-dnssum').text('');
                this.note('.jbw-dnsbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    slot(i, long = false) {
        const d = this.data;
        const t = (d.start + d.step * i) * 1000;
        const h = { hour: '2-digit', minute: '2-digit' };
        if (long) {
            return this.date(t, this.range === 'week' ? undefined : h) + ' – ' + this.date(t + d.step * 1000, h);
        }
        return this.date(t, this.range === 'week' ? { day: '2-digit', month: '2-digit' } : h);
    }

    render() {
        const d = this.data;
        if (!d) {
            return;
        }
        const $sum = this.$root.find('.jbw-dnssum').text('');
        this.$root.find('.jbw-xtip').removeClass('on');
        if (!d.enabled) {
            this.note('.jbw-dnsbody', this.tr('off'), '/ui/unbound/overview', this.tr('setup'));
            return;
        }
        if (!d.total) {
            this.note('.jbw-dnsbody', this.tr('empty'));
            return;
        }
        $sum.text(this.tr('share', { p: this.pct(d.blocked / d.total * 100) }));
        const max = Math.max(1, ...d.slots.map(s => s[0] + s[1]));
        const every = this.range === 'week' ? 4 : this.range === 'day' ? 4 : 5;
        const cols = d.slots.map((s, i) => `<div class="jbw-col jbw-usgcol" data-i="${i}"><div class="jbw-stack"><i class="jbw-dno" style="height:${(s[1] / max * 100).toFixed(2)}%"></i>` +
            `<i class="jbw-dok" style="height:${(s[0] / max * 100).toFixed(2)}%"></i></div><span>${i % every === 0 ? this.esc(this.slot(i)) : ''}</span></div>`).join('');
        let html = `<div class="jbw-outkpi">${this.kpi('queries', this.count(d.total))}${this.kpi('blocked', this.count(d.blocked), d.blocked ? 'bad' : '')}` +
            `${this.kpi('cached', this.pct(d.cached / d.total * 100, 0))}${this.kpi('clients', this.count(d.count))}</div>` +
            `<div class="jbw-usgchart"><span class="jbw-usgmax">${this.esc(this.count(max))}</span><div class="jbw-cols">${cols}</div></div>` +
            `<div class="jbw-legend"><span><i class="jbw-dok"></i>${this.t('allowed')}</span><span><i class="jbw-dno"></i>${this.t('blocked')}</span></div>` +
            `<div class="jbw-tabs">${TABS.map(k => `<button type="button" class="jbw-tab${k === this.tab ? ' on' : ''}" data-t="${k}">${this.t(k)}</button>`).join('')}</div>` + this.list();
        if (d.ms !== null) {
            html += `<div class="jbw-sphint">${this.t('ms', { n: Number(d.ms).toLocaleString(this.de() ? 'de-DE' : 'en-US') })}${d.filter ? '' : ' · ' + this.t('noList')}</div>`;
        } else if (!d.filter) {
            html += `<div class="jbw-sphint">${this.t('noList')}</div>`;
        }
        this.$root.find('.jbw-dnsbody').html(html);
    }

    list() {
        const d = this.data;
        if (this.tab === 'who') {
            const max = Math.max(1, ...d.clients.map(c => c.n));
            return '<div class="jbw-dnslist">' + d.clients.map(c => {
                const name = c.self ? this.tr('firewall') : c.name || c.ip;
                const w = v => (v / max * 100).toFixed(1);
                return `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${c.self ? this.esc(name) : this.deviceName(name, c.mac || c.ip)}</span>` +
                    `<span class="jbw-sub">${this.esc([c.name || c.self ? c.ip : '', this.tr('share', { p: this.pct(c.blocked / c.n * 100) })].filter(Boolean).join(' · '))}</span></div>` +
                    `<div class="jbw-side"><b>${this.esc(this.count(c.n))}</b></div><div class="jbw-usgbar"><i class="jbw-dok" style="width:${w(c.n - c.blocked)}%"></i><i class="jbw-dno" style="width:${w(c.blocked)}%"></i></div></div>`;
            }).join('') + '</div>';
        }
        const rows = d[this.tab];
        if (!rows.length) {
            return `<div class="jbw-empty">${this.t(this.tab === 'denied' ? 'noneDenied' : 'empty')}</div>`;
        }
        const all = this.tab === 'denied' ? d.blocked : d.total - d.blocked;
        return '<div class="jbw-dnslist">' + rows.map(([name, n]) => `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${this.esc(name)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.count(n))}</b> <small>${this.esc(this.pct(n / all * 100))}</small></div>` +
            `<div class="jbw-usgbar"><i class="${this.tab === 'denied' ? 'jbw-dno' : 'jbw-dok'}" style="width:${(n / rows[0][1] * 100).toFixed(1)}%"></i></div></div>`).join('') + '</div>';
    }

    tip(el) {
        const i = +el.dataset.i;
        const s = this.data && this.data.slots && this.data.slots[i];
        if (!s) {
            return;
        }
        const all = s[0] + s[1];
        const $t = this.$root.find('.jbw-xtip');
        $t.html(`<b>${this.esc(this.slot(i, true))}</b><span><i class="jbw-sw jbw-dok"></i>${this.t('allowed')}<em>${this.esc(this.count(s[0]))}</em></span>` +
            `<span><i class="jbw-sw jbw-dno"></i>${this.t('blocked')}<em>${this.esc(this.count(s[1]))}${all ? ' (' + this.esc(this.pct(s[1] / all * 100, 0)) + ')' : ''}</em></span>` +
            `<span>${this.t('queries')}<em>${this.esc(this.count(all))}</em></span>`);
        this.place($t, el);
    }
}

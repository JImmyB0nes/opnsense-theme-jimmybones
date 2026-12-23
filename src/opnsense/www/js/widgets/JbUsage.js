import JbBase from './jb-base.js?v=2913995335';

const DE = {
    title: 'JB Datenverbrauch',
    today: 'Heute',
    week: '7 Tage',
    month: '30 Tage',
    down: 'Download',
    up: 'Upload',
    total: 'Gesamt',
    devices: 'Geräte',
    error: 'Verbrauchsdaten sind nicht verfügbar.',
    off: 'Für den Verbrauch pro Gerät muss NetFlow laufen: Wähle LAN und WAN unter „Listening interfaces“, das WAN zusätzlich unter „NAT interfaces“ und schalte „Capture local“ ein.',
    setup: 'NetFlow einrichten',
    empty: 'Noch keine Daten in diesem Zeitraum.',
    emptyHint: 'Nach dem Einschalten dauert es einige Minuten, bis die ersten Werte erscheinen.',
    others: '{n} weitere Geräte',
    otherOne: '1 weiteres Gerät',
    all: 'Alle Geräte',
    reset: 'Auswahl aufheben',
    details: 'Details',
    nat: 'Downloads fehlen? Trage das WAN bei NetFlow auch unter „NAT interfaces“ ein.'
};

const RANGES = ['today', 'week', 'month'];
const SHOWN = 8;

export default class JbUsage extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 300;
        this.range = this.recall('jb-usage-range', RANGES, 'today');
        this.sel = null;
    }

    getGridOptions() {
        return { sizeToContent: 680 };
    }

    getMarkup() {
        return this.frame('jbw-usg', `<div class="jbw-head"><span class="jbw-usgwho"></span><span class="jbw-outpicks">${this.picks('r', RANGES)}</span></div>` +
            '<div class="jbw-usgbody"><div class="jbw-empty">…</div></div><div class="jbw-tip jbw-xtip"></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-pick', async e => {
            this.range = e.currentTarget.dataset.r;
            this.keep('jb-usage-range', this.range);
            this.mark();
            await this.load();
        }).on('click.jbw', '.jbw-usgrow[data-k]', e => {
            const k = e.currentTarget.dataset.k;
            this.sel = this.sel === k ? null : k;
            this.render();
        }).on('keydown.jbw', '.jbw-usgrow[data-k]', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.currentTarget.click();
            }
        }).on('click.jbw', '.jbw-usgall', () => {
            this.sel = null;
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
        const d = await this.fetchQuiet('/api/jimmybones/widgets/usage?range=' + want);
        if (this.closed || want !== this.range) {
            return;
        }
        if (!d || !Array.isArray(d.hosts) || !Array.isArray(d.slots)) {
            if (!this.data || this.data.range !== want) {
                this.data = null;
                this.$root.find('.jbw-usgwho').empty();
                this.note('.jbw-usgbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    key(h) {
        return h.mac || h.ip;
    }

    label(h) {
        return h.name || h.ip;
    }

    slot(t, long = false) {
        if (this.data.step === 3600) {
            const o = { hour: '2-digit', minute: '2-digit' };
            return long ? this.date(t * 1000, o) + ' – ' + this.date((t + 3600) * 1000, o) : this.date(t * 1000, { hour: '2-digit' }).replace(/[^\d]*Uhr/, '');
        }
        return new Date(t * 1000).toLocaleDateString(this.locale(), Object.assign({ timeZone: 'UTC', day: '2-digit', month: '2-digit' }, long || this.range === 'week' ? { weekday: 'short' } : {}));
    }

    render() {
        if (!this.data) {
            return;
        }
        const d = this.data;
        const $who = this.$root.find('.jbw-usgwho');
        this.$root.find('.jbw-xtip').removeClass('on');
        if (!d.enabled) {
            $who.empty();
            this.note('.jbw-usgbody', this.tr('off'), '/ui/diagnostics/netflow', this.tr('setup'));
            return;
        }
        const sum = a => a.reduce((x, y) => x + y, 0);
        const rows = d.hosts.map(h => ({ h, down: sum(h.down), up: sum(h.up) }));
        const down = sum(d.down);
        const up = sum(d.up);
        if (!down && !up) {
            $who.empty();
            this.note('.jbw-usgbody', this.tr('empty') + ' ' + this.tr('emptyHint'));
            return;
        }
        const one = rows.find(r => this.key(r.h) === this.sel);
        if (!one) {
            this.sel = null;
        }
        $who.html(one ? `<button type="button" class="jbw-chip jbw-pick on jbw-usgall" title="${this.t('reset')}">${this.esc(this.label(one.h))} ✕</button>${this.deviceUrl(this.key(one.h)) ? ` <a class="jbw-devlink" href="${this.deviceUrl(this.key(one.h))}">${this.t('details')} →</a>` : ''}` : `<span class="jbw-chip">${this.t('all')}</span>`);
        const src = one ? one.h : d;
        const sd = one ? one.down : down;
        const su = one ? one.up : up;
        this.series = src;
        const max = Math.max(1, ...d.slots.map((t, i) => src.down[i] + src.up[i]));
        const n = d.slots.length;
        const every = n > 14 ? Math.ceil(n / 7) : n > 8 ? 2 : 1;
        const cols = d.slots.map((t, i) => {
            const p = v => (v / max * 100).toFixed(2);
            return `<div class="jbw-col jbw-usgcol" data-i="${i}"><div class="jbw-stack"><i class="jbw-tx" style="height:${p(src.up[i])}%"></i><i class="jbw-rx" style="height:${p(src.down[i])}%"></i></div>` +
                `<span>${i % every === 0 ? this.esc(this.slot(t)) : ''}</span></div>`;
        }).join('');
        let html = `<div class="jbw-outkpi">${this.kpi('down', this.bytes(sd), 'dn')}${this.kpi('up', this.bytes(su), 'up')}${this.kpi('total', this.bytes(sd + su))}${this.kpi('devices', this.count(d.count))}</div>` +
            `<div class="jbw-usgchart"><span class="jbw-usgmax">${this.esc(this.bytes(max))}</span><div class="jbw-cols">${cols}</div></div>` +
            `<div class="jbw-legend"><span><i class="jbw-rx"></i>${this.t('down')}</span><span><i class="jbw-tx"></i>${this.t('up')}</span></div>`;
        const top = rows.slice(0, SHOWN);
        const peak = Math.max(1, top[0].down + top[0].up);
        const line = (cls, key, no, name, sub, a, b) => `<div class="jbw-usgrow${cls}"${key ? ` data-k="${this.esc(key)}" role="button" tabindex="0"` : ''}><span class="jbw-no">${no}</span>` +
            `<div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${this.esc(name)}</span><span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.bytes(a + b))}</b><small>${this.esc(((a + b) / (down + up) * 100).toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }))} %</small></div>` +
            `<div class="jbw-usgbar"><i class="jbw-rx" style="width:${(a / peak * 100).toFixed(2)}%"></i><i class="jbw-tx" style="width:${(b / peak * 100).toFixed(2)}%"></i></div></div>`;
        html += '<div class="jbw-usglist">' + top.map((r, i) => {
            const sub = [`▼ ${this.bytes(r.down)}`, `▲ ${this.bytes(r.up)}`, r.h.name ? r.h.ip : r.h.vendor, r.h.intf].filter(Boolean).join(' · ');
            return line((i < 3 ? ' top' : '') + (this.sel === this.key(r.h) ? ' on' : ''), this.key(r.h), i + 1, this.label(r.h), sub, r.down, r.up);
        }).join('') + '</div>';
        const rest = d.count - top.length;
        if (rest > 0) {
            const a = Math.max(0, down - sum(top.map(r => r.down)));
            const b = Math.max(0, up - sum(top.map(r => r.up)));
            html += `<div class="jbw-foot"><span>${rest === 1 ? this.t('otherOne') : this.t('others', { n: this.count(rest) })}</span><span>${this.esc(this.bytes(a + b))}</span></div>`;
        }
        if (d.nat) {
            html += `<div class="jbw-sphint"><a href="/ui/diagnostics/netflow">${this.t('nat')}</a></div>`;
        }
        this.$root.find('.jbw-usgbody').html(html);
    }

    tip(el) {
        const i = +el.dataset.i;
        const s = this.series;
        if (!s || !this.data || this.data.slots[i] === undefined) {
            return;
        }
        const $t = this.$root.find('.jbw-xtip');
        $t.html(`<b>${this.esc(this.slot(this.data.slots[i], true))}</b>` +
            `<span><i class="jbw-sw"></i>${this.t('down')}<em>${this.esc(this.bytes(s.down[i]))}</em></span>` +
            `<span><i class="jbw-sw out"></i>${this.t('up')}<em>${this.esc(this.bytes(s.up[i]))}</em></span>` +
            `<span>${this.t('total')}<em>${this.esc(this.bytes(s.down[i] + s.up[i]))}</em></span>`);
        this.place($t, el);
    }
}

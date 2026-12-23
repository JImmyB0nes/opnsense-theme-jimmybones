import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Internet-Ausfälle',
    online: 'Online',
    down: 'Ausfall seit {t}',
    partial: '{g} ausgefallen',
    error: 'Ausfalldaten sind nicht verfügbar.',
    off: 'Die Aufzeichnung von Ausfällen ist ausgeschaltet.',
    noGw: 'Keine überwachten Gateways gefunden. Aktiviere die Überwachung unter System ▸ Gateways.',
    settings: 'Einstellungen',
    r24: '24 h',
    r7: '7 T',
    r30: '30 T',
    avail: 'Verfügbarkeit',
    count: 'Ausfälle',
    total: 'Ausfallzeit',
    longest: 'Längster',
    net: 'Internet-Ausfall',
    gw: 'Gateway {g} ausgefallen',
    gap: 'Keine Daten (Firewall aus oder Neustart)',
    ongoing: 'läuft',
    none: 'Keine Ausfälle in diesem Zeitraum',
    recording: 'Aufzeichnung seit {t}',
    now: 'jetzt',
    from: 'Beginn',
    to: 'Ende',
    duration: 'Dauer',
    legendNet: 'Internet',
    legendGw: 'Gateway',
    legendGap: 'keine Daten'
};

const RANGES = { r24: 86400, r7: 7 * 86400, r30: 30 * 86400 };

export default class JbOutages extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 25000;
        this.retryLimit = 0;
        this.tickTimeout = 60;
        this.data = null;
        this.busy = false;
        this.range = 'r7';
        try {
            const r = localStorage.getItem('jb-outages-range');
            if (RANGES[r]) {
                this.range = r;
            }
        } catch (e) { }
    }

    getGridOptions() {
        return { sizeToContent: 560 };
    }

    de() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    tr(key, vars = {}) {
        let s = (this.de() && DE[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    num(v, nd) {
        return Number(v).toLocaleString(this.de() ? 'de-DE' : 'en-US', { minimumFractionDigits: nd, maximumFractionDigits: nd });
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        const picks = Object.keys(RANGES).map(r => `<button type="button" class="jbw-chip jbw-pick" data-r="${r}"></button>`).join('');
        this.$root = $('<div class="jbw jbw-otg"><div class="jbw-head"><span class="jbw-pill jbw-outsum"></span>' +
            `<span class="jbw-outpicks">${picks}</span></div><div class="jbw-outbody"><div class="jbw-empty">…</div></div>` +
            '<div class="jbw-tip jbw-outtip"></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('click.jbw', '.jbw-pick', e => {
                this.range = e.currentTarget.dataset.r;
                try {
                    localStorage.setItem('jb-outages-range', this.range);
                } catch (err) { }
                if (this.data) {
                    this.render();
                }
            })
            .on('mouseenter.jbw', '.jbw-outev', e => this.tip(e.currentTarget))
            .on('mouseleave.jbw', '.jbw-outev', () => this.$root.find('.jbw-outtip').removeClass('on'));
        this.picks();
        await this.load();
    }

    async onWidgetTick() {
        await this.load();
    }

    onWidgetClose() {
        this.closed = true;
        super.onWidgetClose();
    }

    picks() {
        this.$root.find('.jbw-pick').each((i, b) => {
            $(b).text(this.tr(b.dataset.r)).toggleClass('on', b.dataset.r === this.range);
        });
    }

    async load() {
        if (this.busy) {
            return;
        }
        this.busy = true;
        let d = null;
        try {
            d = await this.ajaxCall('/api/jimmybones/widgets/outages');
        } catch (e) {
            d = null;
        }
        this.busy = false;
        if (!this.$root || this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.events)) {
            this.data = null;
            this.$root.find('.jbw-outsum').text('').attr('class', 'jbw-pill jbw-outsum');
            this.$root.find('.jbw-outbody').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        this.data = d;
        this.render();
    }

    dur(s) {
        s = Math.max(0, Math.round(s));
        const d = Math.floor(s / 86400);
        const h = Math.floor(s % 86400 / 3600);
        const m = Math.floor(s % 3600 / 60);
        const D = this.de() ? ' T' : ' d';
        const M = this.de() ? ' Min' : ' min';
        if (d) {
            return d + D + (h ? ' ' + h + ' h' : '');
        }
        if (h) {
            return h + ' h' + (m ? ' ' + m + M : '');
        }
        if (m) {
            return m + M;
        }
        return s + ' s';
    }

    stamp(t, withDay = true) {
        const o = withDay ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' };
        return new Date(t * 1000).toLocaleString(this.de() ? 'de-DE' : undefined, o);
    }

    label(e) {
        if (e.kind === 'net') {
            return this.tr('net');
        }
        if (e.kind === 'gap') {
            return this.tr('gap');
        }
        return this.tr('gw', { g: e.gw || '?' });
    }

    render() {
        const d = this.data;
        const now = d.now;
        const $sum = this.$root.find('.jbw-outsum');
        this.picks();
        if (!d.enabled) {
            $sum.text('').attr('class', 'jbw-pill jbw-outsum');
            this.$root.find('.jbw-outbody').html(`<div class="jbw-upnone"><p>${this.esc(this.tr('off'))}</p><a href="/ui/jimmybones">${this.esc(this.tr('settings'))} →</a></div>`);
            return;
        }
        const all = d.events.filter(e => e && typeof e.start === 'number').map(e => Object.assign({}, e, { end: typeof e.end === 'number' ? e.end : now }));
        const netEv = all.filter(e => e.kind === 'net');
        const ev = all.filter(e => e.kind !== 'gw' || !netEv.some(n => e.start >= n.start - 90 && e.end <= n.end + 90));
        const netOpen = d.events.find(e => e.kind === 'net' && e.end === null);
        if (netOpen) {
            $sum.attr('class', 'jbw-pill jbw-outsum bad').text(this.tr('down', { t: this.stamp(netOpen.start, now - netOpen.start > 72000) }));
        } else if (d.down && d.down.length) {
            $sum.attr('class', 'jbw-pill jbw-outsum warn').text(this.tr('partial', { g: d.down.join(', ') }));
        } else if (d.gateways && d.gateways.length) {
            $sum.attr('class', 'jbw-pill jbw-outsum').text(this.tr('online'));
        } else {
            $sum.text('').attr('class', 'jbw-pill jbw-outsum');
        }
        if (!d.gateways || !d.gateways.length) {
            this.$root.find('.jbw-outbody').html(`<div class="jbw-upnone"><p>${this.esc(this.tr('noGw'))}</p><a href="/ui/routing/configuration">System ▸ Gateways →</a></div>`);
            return;
        }
        const span = RANGES[this.range];
        const from = now - span;
        const begin = Math.max(from, d.start || from);
        const clip = e => ({ s: Math.max(e.start, from), e: Math.min(e.end, now) });
        const inRange = ev.filter(e => e.end > from);
        const nets = inRange.filter(e => e.kind === 'net');
        const gaps = inRange.filter(e => e.kind === 'gap');
        const sumOf = list => list.reduce((a, e) => { const c = clip(e); return a + Math.max(0, c.e - c.s); }, 0);
        const down = sumOf(nets);
        const unknown = sumOf(gaps);
        const base = Math.max(1, now - begin - unknown);
        const avail = Math.max(0, Math.min(100, (1 - down / base) * 100));
        const longest = nets.reduce((a, e) => Math.max(a, e.end - e.start), 0);
        const kpi = (k, v, cls = '') => `<div class="${cls}"><small>${this.esc(this.tr(k))}</small><b>${this.esc(v)}</b></div>`;
        const availCls = avail >= 99.9 ? 'ok' : avail >= 99 ? 'warn' : 'bad';
        let html = '<div class="jbw-outkpi">' +
            kpi('avail', this.num(avail, avail >= 99.995 ? 0 : avail >= 99 ? 2 : 1) + ' %', availCls) +
            kpi('count', String(nets.length)) +
            kpi('total', down ? this.dur(down) : '0') +
            kpi('longest', longest ? this.dur(longest) : '–') + '</div>';
        const pos = t => ((t - from) / span * 100).toFixed(3);
        const order = { gap: 0, gw: 1, net: 2 };
        const blocks = inRange.slice().sort((a, b) => order[a.kind] - order[b.kind]).map(e => {
            const c = clip(e);
            const w = Math.max(0.35, (c.e - c.s) / span * 100);
            return `<i class="jbw-outev ${e.kind}" data-i="${ev.indexOf(e)}" style="left:${pos(c.s)}%;width:${w.toFixed(3)}%"></i>`;
        }).join('');
        const pre = d.start && d.start > from ? `<i class="jbw-outpre" style="width:${pos(d.start)}%"></i>` : '';
        const mid = span === 86400 ? this.stamp(now - span / 2, false) : this.stamp(now - span / 2).split(',')[0];
        html += `<div class="jbw-outline">${pre}${blocks}</div>` +
            `<div class="jbw-xax"><span>${this.esc(span === 86400 ? '−24 h' : this.stamp(from).split(',')[0])}</span><span>${this.esc(mid)}</span><span>${this.esc(this.tr('now'))}</span></div>` +
            `<div class="jbw-outleg"><span class="net"><i></i>${this.esc(this.tr('legendNet'))}</span><span class="gw"><i></i>${this.esc(this.tr('legendGw'))}</span>` +
            `<span class="gap"><i></i>${this.esc(this.tr('legendGap'))}</span>` +
            (d.start && d.start > from ? `<em>${this.esc(this.tr('recording', { t: this.stamp(d.start) }))}</em>` : '') + '</div>';
        const list = inRange.slice().sort((a, b) => b.start - a.start).slice(0, 8);
        if (list.length) {
            html += '<div class="jbw-outlist">' + list.map(e => {
                const open = d.events.some(x => x.start === e.start && x.kind === e.kind && x.gw === e.gw && x.end === null);
                return `<div class="jbw-outrow ${e.kind}"><i class="jbw-outico"></i>` +
                    `<div class="jbw-main"><span class="jbw-name">${this.esc(this.label(e))}</span>` +
                    `<span class="jbw-sub">${this.esc(this.stamp(e.start))}${open ? '' : ' – ' + this.esc(this.stamp(e.end, e.end - e.start > 72000))}</span></div>` +
                    `<div class="jbw-side">${open ? `<span class="jbw-pill bad">${this.esc(this.tr('ongoing'))}</span>` : `<b>${this.esc(this.dur(e.end - e.start))}</b>`}</div></div>`;
            }).join('') + '</div>';
        } else {
            html += `<div class="jbw-ndok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1.2"/></svg>` +
                `<div><b>${this.esc(this.tr('none'))}</b><small>${this.esc(d.gateways.join(' · '))}</small></div></div>`;
        }
        this.ev = ev;
        this.$root.find('.jbw-outbody').html(html);
    }

    tip(el) {
        const e = this.ev && this.ev[+el.dataset.i];
        if (!e) {
            return;
        }
        const open = this.data.events.some(x => x.start === e.start && x.kind === e.kind && x.gw === e.gw && x.end === null);
        const box = this.$root[0].getBoundingClientRect();
        const r = el.getBoundingClientRect();
        const x = Math.min(box.width - 8, Math.max(8, r.left + r.width / 2 - box.left));
        this.$root.find('.jbw-outtip').html(`<b>${this.esc(this.label(e))}</b>` +
            `<span>${this.esc(this.tr('from'))}<em>${this.esc(this.stamp(e.start))}</em></span>` +
            `<span>${this.esc(this.tr('to'))}<em>${this.esc(open ? this.tr('ongoing') : this.stamp(e.end))}</em></span>` +
            `<span>${this.esc(this.tr('duration'))}<em>${this.esc(this.dur(e.end - e.start))}</em></span>`)
            .toggleClass('flip', x > box.width * 0.55).addClass('on')
            .css({ left: x + 'px', top: (r.bottom - box.top + 6) + 'px' });
    }
}

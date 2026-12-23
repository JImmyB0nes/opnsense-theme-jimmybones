import JbBase from './jb-base.js?v=2913995335';

const DE = {
    title: 'JB Angriffe',
    r24: '24 h',
    r7: '7 T',
    quiet: 'Ruhig',
    active: '{n} schwere Meldungen',
    activeOne: '1 schwere Meldung',
    watch: '{n} Meldungen',
    watchOne: '1 Meldung',
    events: 'Meldungen',
    blocked: 'Blockiert',
    sources: 'Quellen',
    bans: 'Aktive Sperren',
    severe: 'Schwer',
    high: 'Hoch',
    medium: 'Mittel',
    low: 'Niedrig',
    cs: 'CrowdSec',
    hosts: 'Angreifer',
    rules: 'Meldungen',
    recent: 'Neueste',
    error: 'Angriffsdaten sind nicht verfügbar.',
    none: 'Keine Quelle für Angriffe gefunden. Schalte die Angriffserkennung (Suricata) ein oder installiere das CrowdSec-Plugin.',
    setup: 'Angriffserkennung einrichten',
    stopped: 'Suricata ist eingeschaltet, läuft aber nicht.',
    csFail: 'CrowdSec antwortet nicht.',
    partial: 'Protokoll sehr groß: ausgewertet ab {t}',
    calm: 'Keine Angriffe in diesem Zeitraum',
    calmSub: 'Überwacht von {s}',
    now: 'jetzt',
    drop: 'blockiert',
    alert: 'gemeldet',
    outbound: 'ausgehend',
    lan: 'intern'
};

const RANGES = ['r24', 'r7'];
const TABS = ['hosts', 'rules', 'recent'];
const LEVELS = ['cs', 'high', 'medium', 'low'];
const ORDER = [3, 2, 0, 1];

export default class JbThreats extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 60;
        this.range = this.recall('jb-threats-range', RANGES, 'r24');
        this.tab = this.recall('jb-threats-tab', TABS, 'hosts');
    }

    getGridOptions() {
        return { sizeToContent: 640 };
    }

    getMarkup() {
        return this.frame('jbw-thr', `<div class="jbw-head"><span class="jbw-pill jbw-thrsum"></span><span class="jbw-outpicks">${this.picks('r', RANGES)}</span></div>` +
            '<div class="jbw-thrbody"><div class="jbw-empty">…</div></div><div class="jbw-tip jbw-xtip"></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-pick', e => {
            this.range = e.currentTarget.dataset.r;
            this.keep('jb-threats-range', this.range);
            this.render();
        }).on('click.jbw', '.jbw-tab', e => {
            this.tab = e.currentTarget.dataset.t;
            this.keep('jb-threats-tab', this.tab);
            this.render();
        }).on('mouseenter.jbw', '.jbw-thrcol', e => this.tip(e.currentTarget))
            .on('mouseleave.jbw', '.jbw-thrcol', () => this.$root.find('.jbw-xtip').removeClass('on'));
        this.mark();
    }

    async onWidgetTick() {
        const d = await this.fetchQuiet('/api/jimmybones/widgets/threats');
        if (this.closed) {
            return;
        }
        if (!d || !d.r24 || !d.r7) {
            if (!this.data) {
                this.note('.jbw-thrbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    mark() {
        this.$root.find('.jbw-pick').each((i, b) => { $(b).toggleClass('on', b.dataset.r === this.range); });
    }

    country(cc) {
        try {
            return new Intl.DisplayNames([this.de() ? 'de' : 'en'], { type: 'region' }).of(cc);
        } catch (e) {
            return cc;
        }
    }

    cc(code) {
        return code ? `<span class="jbw-cc" title="${this.esc(this.country(code))}">${this.esc(code)}</span>` : '';
    }

    render() {
        this.mark();
        const d = this.data;
        if (!d) {
            return;
        }
        const $sum = this.$root.find('.jbw-thrsum').text('').attr('class', 'jbw-pill jbw-thrsum');
        this.$root.find('.jbw-xtip').removeClass('on');
        if (!d.ids.enabled && !d.cs.installed) {
            this.note('.jbw-thrbody', this.tr('none'), '/ui/ids', this.tr('setup'));
            return;
        }
        const r = d[this.range];
        const n = r.total.reduce((a, b) => a + b, 0);
        const high = r.total[1];
        $sum.addClass(high ? 'bad' : n ? 'warn' : '').text(high === 1 ? this.tr('activeOne') : high ? this.tr('active', { n: this.count(high) }) :
            n === 1 ? this.tr('watchOne') : n ? this.tr('watch', { n: this.count(n) }) : this.tr('quiet'));
        let html = '';
        if (d.ids.enabled && !d.ids.running) {
            html += `<div class="jbw-thrwarn">${this.t('stopped')}</div>`;
        }
        if (d.cs.installed && !d.cs.ok) {
            html += `<div class="jbw-thrwarn">${this.t('csFail')}</div>`;
        }
        html += `<div class="jbw-outkpi">${this.kpi('events', this.count(n))}${this.kpi('blocked', this.count(r.blocked), r.blocked ? 'ok' : '')}${this.kpi('sources', this.count(r.sources))}` +
            (d.cs.installed ? this.kpi('bans', this.count(d.cs.bans)) : this.kpi('severe', this.count(high), high ? 'bad' : '')) + '</div>';
        if (n) {
            const max = Math.max(1, ...r.slots.map(s => s.reduce((a, b) => a + b, 0)));
            const cols = r.slots.map((s, i) => `<div class="jbw-thrcol" data-i="${i}">${ORDER.map(k => (s[k] ? `<i class="lv-${LEVELS[k]}" style="height:${(s[k] / max * 100).toFixed(2)}%"></i>` : '')).join('')}</div>`).join('');
            const o = this.range === 'r24' ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit' };
            const at = f => this.esc(this.date((r.start + r.step * r.slots.length * f) * 1000, o));
            html += `<div class="jbw-thrchart"><span class="jbw-usgmax">${this.esc(this.count(max))}</span>${cols}</div>` +
                `<div class="jbw-xax"><span>${at(0)}</span><span>${at(0.5)}</span><span>${this.t('now')}</span></div>` +
                `<div class="jbw-thrleg">${LEVELS.map((k, i) => (r.total[i] ? `<span><i class="lv-${k}"></i>${this.t(k)} <b>${this.esc(this.count(r.total[i]))}</b></span>` : '')).join('')}</div>` +
                `<div class="jbw-tabs">${TABS.map(k => `<button type="button" class="jbw-tab${k === this.tab ? ' on' : ''}" data-t="${k}">${this.t(k)}</button>`).join('')}</div>` + this.list(r);
        } else {
            const by = [d.ids.enabled ? 'Suricata' : '', d.cs.installed ? 'CrowdSec' : ''].filter(Boolean).join(' + ');
            html += '<div class="jbw-ndok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>' +
                `<div><b>${this.t('calm')}</b><small>${this.t('calmSub', { s: by })}</small></div></div>`;
        }
        if (d.ids.since) {
            html += `<div class="jbw-sphint">${this.t('partial', { t: this.date(d.ids.since * 1000) })}</div>`;
        }
        this.$root.find('.jbw-thrbody').html(html);
    }

    list(r) {
        const lv = e => LEVELS[e.src === 'cs' ? 0 : e.sev];
        if (this.tab === 'recent') {
            return '<div class="jbw-thrlist">' + this.data.recent.map(e => {
                const way = e.way === 'out' ? this.tr('outbound') : e.way === 'local' ? this.tr('lan') : '';
                const sub = [e.ip + (e.local ? ' → ' + e.local + (e.port ? ':' + e.port : '') : ''), way, e.proto || e.cat].filter(Boolean).join(' · ');
                return `<div class="jbw-thrrow"><i class="lv-${lv(e)}"></i><div class="jbw-main"><span class="jbw-name" title="${this.esc(e.text)}">${this.esc(e.text)}</span>` +
                    `<span class="jbw-sub" title="${this.esc(sub)}">${this.cc(e.cc)}${this.esc(sub)}</span></div>` +
                    `<div class="jbw-side"><b class="${e.blocked ? 'ok' : ''}">${this.t(e.blocked ? 'drop' : 'alert')}</b><small>${this.esc(this.ago(this.data.now - e.t))}</small></div></div>`;
            }).join('') + '</div>';
        }
        const rows = this.tab === 'rules' ? r.rules : r.hosts;
        const max = Math.max(1, ...rows.map(x => x.n));
        return '<div class="jbw-thrlist">' + rows.map(x => {
            const host = this.tab === 'hosts';
            const name = host ? x.ip : x.text;
            const sub = host ? [x.cc ? this.country(x.cc) : '', this.ago(this.data.now - x.last), x.blocked ? this.tr('blocked') + ': ' + this.count(x.blocked) : ''].filter(Boolean).join(' · ') :
                this.tr(LEVELS[x.sev]);
            const cls = LEVELS[x.sev] || 'low';
            return `<div class="jbw-thrrow"><i class="lv-${cls}"></i><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${host ? this.cc(x.cc) : ''}${this.esc(name)}</span>` +
                `<span class="jbw-sub">${this.esc(sub)}</span></div><div class="jbw-side"><b>${this.esc(this.count(x.n))}</b></div>` +
                `<div class="jbw-thrbar"><i class="lv-${cls}" style="width:${(x.n / max * 100).toFixed(1)}%"></i></div></div>`;
        }).join('') + '</div>';
    }

    tip(el) {
        const r = this.data && this.data[this.range];
        const s = r && r.slots[+el.dataset.i];
        if (!s) {
            return;
        }
        const t = r.start + r.step * el.dataset.i;
        const h = { hour: '2-digit', minute: '2-digit' };
        const $t = this.$root.find('.jbw-xtip');
        $t.html(`<b>${this.esc(this.date(t * 1000, this.range === 'r24' ? h : undefined))} – ${this.esc(this.date((t + r.step) * 1000, h))}</b>` +
            (LEVELS.map((k, i) => (s[i] ? `<span><i class="jbw-sw lv-${k}"></i>${this.t(k)}<em>${this.esc(this.count(s[i]))}</em></span>` : '')).join('') || `<span>${this.t('quiet')}</span>`));
        this.place($t, el);
    }
}

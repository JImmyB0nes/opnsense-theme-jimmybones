import JbBase from './jb-base.js?v=3185302058';

const DE = {
    title: 'JB Festplatten',
    healthy: 'Alles in Ordnung',
    watch: 'Bitte beobachten',
    broken: 'Festplatte austauschen',
    noSmart: 'Keine Zustandsdaten',
    left: 'Lebensdauer übrig',
    temp: 'Temperatur',
    hours: 'Laufzeit',
    written: 'Geschrieben',
    cycles: 'Starts',
    years: '{n} Jahre',
    days: '{n} Tage',
    ok: 'gesund',
    bad: 'defekt',
    warn: 'auffällig',
    silent: 'keine SMART-Daten (Ruhezustand oder nicht unterstützt)',
    media: '{n} Speicherfehler',
    spare: 'Reservespeicher nur noch {n} %',
    warning: 'Laufwerk meldet eine Warnung',
    realloc: '{n} ersetzte Sektoren',
    pending: '{n} unlesbare Sektoren',
    uncorrect: '{n} nicht korrigierbare Sektoren',
    failing: 'Ein Messwert liegt unter dem Grenzwert',
    worn: 'Fast abgenutzt',
    hot: 'Zu warm',
    volumes: 'Speicherplatz',
    used: '{u} von {n} belegt',
    pool: 'Pool-Status: {s}',
    error: 'Festplattendaten sind nicht verfügbar.',
    tool: 'Für Zustand, Temperatur und Abnutzung das Plugin „os-smart“ installieren.',
    plugins: 'Plugins öffnen'
};

const KINDS = { nvme: 'NVMe', ssd: 'SSD', hdd: 'HDD' };

export default class JbDisks extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 600;
        this.timeoutPeriod = 90000;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
    }

    getMarkup() {
        return this.frame('jbw-dsk', '<div class="jbw-head"><span class="jbw-pill jbw-dsksum"></span></div><div class="jbw-dskbody"><div class="jbw-empty">…</div></div>');
    }

    async onMarkupRendered() {
        await this.ready();
    }

    async onWidgetTick() {
        const d = await this.fetchQuiet('/api/jimmybones/widgets/disks');
        if (this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.disks) || !Array.isArray(d.volumes)) {
            if (!this.data) {
                this.note('.jbw-dskbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    hot(d) {
        const top = d.kind === 'nvme' ? [70, 80] : d.kind === 'hdd' ? [50, 60] : [60, 70];
        return d.temp === null ? '' : d.temp >= top[1] ? 'bad' : d.temp >= top[0] ? 'warn' : '';
    }

    level(d) {
        if (!d.smart) {
            return 'off';
        }
        const keys = d.issues.map(i => i[0]);
        if (d.ok === false || keys.includes('failing')) {
            return 'bad';
        }
        return keys.length || this.hot(d) || (d.wear !== null && d.wear >= 80) ? 'warn' : 'ok';
    }

    run(h) {
        const days = h / 24;
        const f = (v, n) => v.toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: n });
        return days >= 365 ? this.tr('years', { n: f(days / 365.25, 1) }) : this.tr('days', { n: f(days, 0) });
    }

    fact(key, value, cls = '') {
        return value === null || value === undefined ? '' : `<div class="${cls}"><small>${this.t(key)}</small><b>${this.esc(value)}</b></div>`;
    }

    card(d) {
        const lvl = this.level(d);
        const left = d.wear === null ? null : Math.max(0, 100 - d.wear);
        const sub = [KINDS[d.kind], d.size ? this.bytes(d.size) : '', d.model ? d.dev : '', d.serial].filter(Boolean).join(' · ');
        const notes = d.issues.map(([k, n]) => this.tr(k, { n: this.count(n) }));
        if (d.wear !== null && d.wear >= 80) {
            notes.push(this.tr('worn'));
        }
        if (this.hot(d)) {
            notes.push(this.tr('hot'));
        }
        return `<div class="jbw-dskcard ${lvl}"><div class="jbw-dsktop"><div class="jbw-main"><span class="jbw-name" title="${this.esc(d.model || d.dev)}">${this.esc(d.model || d.dev)}</span><span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span></div>` +
            (d.smart ? `<span class="jbw-pill ${lvl === 'ok' ? '' : lvl}">${this.t(lvl)}</span>` : '') + '</div>' +
            (d.smart ? '' : `<span class="jbw-sub" title="${this.t('silent')}">${this.t('silent')}</span>`) +
            (left === null ? '' : `<div class="jbw-dsklife"><span>${this.t('left')}</span><b>${this.esc(this.pct(left, 0))}</b><div class="jbw-crtbar"><i style="width:${left}%"></i></div></div>`) +
            (d.smart ? `<div class="jbw-dskfacts">${this.fact('temp', d.temp === null ? null : d.temp + ' °C', this.hot(d))}${this.fact('hours', d.hours === null ? null : this.run(d.hours))}` +
                `${this.fact('written', d.written ? this.bytes(d.written) : null)}${this.fact('cycles', d.cycles === null ? null : this.count(d.cycles))}</div>` : '') +
            (notes.length ? `<div class="jbw-dsknote">${this.esc(notes.join(' · '))}</div>` : '') + '</div>';
    }

    volume(v) {
        const share = v.used / v.size * 100;
        const down = v.state && v.state !== 'ONLINE';
        const lvl = down || share >= 95 ? 'bad' : share >= 80 ? 'warn' : 'ok';
        const sub = [this.tr('used', { u: this.bytes(v.used), n: this.bytes(v.size) }), v.state ? this.tr('pool', { s: v.state }) : ''].filter(Boolean).join(' · ');
        return `<div class="jbw-crtrow ${lvl}"><div class="jbw-main"><span class="jbw-name">${this.esc(v.name)}</span><span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.pct(share, 0))}</b></div><div class="jbw-crtbar"><i style="width:${Math.min(100, share).toFixed(1)}%"></i></div></div>`;
    }

    render() {
        const d = this.data;
        const levels = d.disks.map(x => this.level(x));
        const pool = d.volumes.some(v => v.state && v.state !== 'ONLINE') ? 'bad' : d.volumes.some(v => v.used / v.size >= 0.8) ? 'warn' : '';
        const worst = levels.includes('bad') ? 'bad' : levels.includes('warn') || pool ? 'warn' : levels.includes('ok') ? '' : 'off';
        this.$root.find('.jbw-dsksum').attr('class', 'jbw-pill jbw-dsksum ' + worst).text(this.tr({ bad: 'broken', warn: 'watch', off: 'noSmart' }[worst] || 'healthy'));
        let html = d.disks.length ? `<div class="jbw-dsklist">${d.disks.map(x => this.card(x)).join('')}</div>` : '';
        if (!d.tool) {
            html += `<div class="jbw-upnone"><p>${this.t('tool')}</p><a href="/ui/core/firmware#plugins">${this.t('plugins')} →</a></div>`;
        }
        if (d.volumes.length) {
            html += `<div class="jbw-ndcap">${this.t('volumes')}</div><div class="jbw-crtlist">${d.volumes.map(v => this.volume(v)).join('')}</div>`;
        }
        this.$root.find('.jbw-dskbody').html(html || `<div class="jbw-empty">${this.t('error')}</div>`);
    }
}

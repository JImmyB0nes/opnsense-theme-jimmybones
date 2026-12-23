import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Speedtest',
    start: 'Test starten',
    running: 'Läuft … {s} s',
    download: 'Download',
    upload: 'Upload',
    ping: 'Ping',
    jitter: 'Jitter',
    loss: 'Verlust',
    loaded: 'Last-Ping',
    last: 'Letzter Test {t}',
    avg: 'Ø {v}',
    vsAvg: '{d} ggü. Ø',
    history: 'Verlauf ({n} Tests)',
    result: 'Ergebnis',
    error: 'Speedtest ist nicht verfügbar.',
    failed: 'Test fehlgeschlagen: {e}',
    noCli: 'Die Ookla Speedtest CLI ist auf der Firewall nicht installiert.',
    install: 'Als root in der Shell installieren:',
    copy: 'Kopieren',
    copied: 'Kopiert',
    more: 'Weitere Builds',
    first: 'Starte den ersten Test, um Werte und Verlauf zu sehen.',
    autoOff: 'Automatische Tests: aus',
    autoOn: 'Automatische Tests: {s}',
    settings: 'Einstellungen',
    h1: 'stündlich',
    h3: 'alle 3 Stunden',
    h6: 'alle 6 Stunden',
    h12: 'alle 12 Stunden',
    h24: 'täglich',
    via: 'über {s}'
};

const INSTALL = 'pkg add "https://install.speedtest.net/app/cli/ookla-speedtest-1.2.0-freebsd13-x86_64.pkg"';

export default class JbSpeedtest extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 20000;
        this.retryLimit = 1;
        this.tickTimeout = 60;
        this.data = null;
        this.busy = false;
        this.poll = null;
        this.hoverI = null;
        this.lastT = 0;
    }

    getGridOptions() {
        return { sizeToContent: 520 };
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

    de() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=4068994744">');
        }
        this.$root = $('<div class="jbw jbw-spd"><div class="jbw-head"><span class="jbw-sum jbw-when"></span>' +
            '<button type="button" class="jbw-spgo" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span></span></button></div>' +
            '<div class="jbw-sperr"></div><div class="jbw-spbody"><div class="jbw-empty">…</div></div>' +
            '<div class="jbw-foot"><span class="jbw-spsrv"></span><a class="jbw-splink" target="_blank" rel="noopener noreferrer"></a></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this).then(() => {
            if (this.data) {
                this.render();
            }
        });
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('click.jbw', '.jbw-spgo', () => this.run())
            .on('click.jbw', '.jbw-spcopy', e => {
                if (!navigator.clipboard) {
                    return;
                }
                navigator.clipboard.writeText(INSTALL).then(() => {
                    const $b = $(e.currentTarget).text(this.tr('copied'));
                    setTimeout(() => $b.text(this.tr('copy')), 1400);
                }).catch(() => {});
            })
            .on('mousemove.jbw', '.jbw-spc', e => {
                const n = this.hist().length;
                if (n < 2) {
                    return;
                }
                const r = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                this.hoverI = Math.round(x * (n - 1));
                this.hover();
            })
            .on('mouseleave.jbw', '.jbw-spc', () => {
                this.hoverI = null;
                this.hover();
            });
        await this.load();
    }

    async onWidgetTick() {
        if (!this.poll) {
            await this.load();
        }
    }

    onWidgetClose() {
        this.closed = true;
        clearTimeout(this.poll);
        this.poll = null;
        super.onWidgetClose();
    }

    async api(run) {
        if (!run) {
            return this.ajaxCall('/api/jimmybones/widgets/speedtest');
        }
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                url: '/api/jimmybones/widgets/speedtest',
                dataType: 'json',
                contentType: 'application/json',
                data: JSON.stringify({ run: '1' }),
                timeout: 30000,
                success: resolve,
                error: (x, s, e) => reject(e || s)
            });
        });
    }

    async load(run = false) {
        if (this.busy) {
            return;
        }
        this.busy = true;
        let d = null;
        try {
            d = await this.api(run);
        } catch (e) {
            d = null;
        }
        this.busy = false;
        if (!this.$root || this.closed) {
            return;
        }
        if (!d || typeof d !== 'object') {
            this.data = null;
            this.$root.find('.jbw-spbody').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            this.$root.find('.jbw-spgo').prop('disabled', true);
            return;
        }
        const was = this.data && this.data.running;
        this.data = d;
        this.render();
        clearTimeout(this.poll);
        this.poll = null;
        if (d.running) {
            this.poll = setTimeout(() => { this.poll = null; this.load(); }, 2000);
        } else if (was) {
            this.$root.find('.jbw-sphero').addClass('fresh');
        }
    }

    async run() {
        if (!this.data || this.data.running || !this.data.installed) {
            return;
        }
        this.data.running = true;
        this.data.started = Math.floor(Date.now() / 1000);
        this.data.now = this.data.started;
        this.button();
        while (this.busy) {
            await this.sleep(100);
        }
        if (!this.closed) {
            await this.load(true);
        }
    }

    hist() {
        const h = this.data && Array.isArray(this.data.history) ? this.data.history : [];
        return h.filter(x => x && (typeof x.down === 'number' || typeof x.up === 'number')).slice(-48);
    }

    num(v, nd) {
        return Number(v).toLocaleString(this.de() ? 'de-DE' : 'en-US', { minimumFractionDigits: nd, maximumFractionDigits: nd });
    }

    bytes() {
        return !!(this.prefs && this.prefs.units === 'bytes');
    }

    speed(v) {
        const b = this.bytes();
        if (typeof v !== 'number') {
            return ['–', b ? 'MB/s' : 'Mbit/s'];
        }
        if (b) {
            v /= 8;
        }
        if (v >= 1000) {
            return [this.num(v / 1000, 2), b ? 'GB/s' : 'Gbit/s'];
        }
        return [this.num(v, v >= 100 ? 0 : 1), b ? 'MB/s' : 'Mbit/s'];
    }

    short(v) {
        const b = this.bytes();
        const x = b ? v / 8 : v;
        if (x >= 1000) {
            return this.num(x / 1000, x % 1000 ? 2 : 0) + (b ? ' GB/s' : ' Gbit/s');
        }
        return this.num(x, x % 1 ? 1 : 0) + (b ? ' MB/s' : ' Mbit/s');
    }

    when(t) {
        const s = Math.max(0, (this.data && this.data.now ? this.data.now : Date.now() / 1000) - t);
        const rtf = new Intl.RelativeTimeFormat(this.de() ? 'de' : 'en', { numeric: 'auto' });
        if (s < 60) {
            return rtf.format(0, 'second');
        }
        if (s < 3600) {
            return rtf.format(-Math.round(s / 60), 'minute');
        }
        if (s < 86400) {
            return rtf.format(-Math.round(s / 3600), 'hour');
        }
        return rtf.format(-Math.round(s / 86400), 'day');
    }

    stamp(t, full) {
        const o = full ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: '2-digit' };
        return new Date(t * 1000).toLocaleString(this.de() ? 'de-DE' : undefined, o);
    }

    nice(v) {
        const steps = [5, 10, 20, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 750, 1000, 1250, 1500, 2000, 2500, 5000, 10000, 25000];
        return steps.find(s => s >= v) || Math.ceil(v / 10000) * 10000;
    }

    button() {
        const d = this.data || {};
        const $b = this.$root.find('.jbw-spgo');
        $b.prop('disabled', !d.installed || !!d.running).toggleClass('run', !!d.running);
        if (d.running) {
            const s = Math.max(0, (d.now || 0) - (d.started || d.now || 0));
            $b.find('span').text(this.tr('running', { s: s }));
        } else {
            $b.find('span').text(this.tr('start'));
        }
    }

    gauge(kind, v, scale, avg) {
        const [val, unit] = this.speed(v);
        const pct = typeof v === 'number' ? Math.max(1.5, Math.min(100, v / scale * 100)) : 0;
        const ap = typeof avg === 'number' ? Math.min(100, avg / scale * 100) : null;
        const a = ap === null ? null : Math.PI * (1 - ap / 100);
        let delta = '';
        if (typeof v === 'number' && typeof avg === 'number' && avg > 0) {
            const d = Math.round((v - avg) / avg * 100);
            delta = `<span class="jbw-spdelta ${d >= 0 ? 'up' : 'dn'}">${this.esc(this.tr('vsAvg', { d: (d > 0 ? '+' : d < 0 ? '−' : '±') + Math.abs(d) + ' %' }))}</span>`;
        }
        const icon = kind === 'download' ? '<path d="M12 4v13M6 11l6 6 6-6M5 20h14"/>' : '<path d="M12 20V7M6 13l6-6 6 6M5 4h14"/>';
        return `<div class="jbw-spg jbw-sp-${kind}">` +
            `<div class="jbw-spgl"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span data-tr="${kind}">${this.esc(this.tr(kind))}</span></div>` +
            '<div class="jbw-sparc"><svg viewBox="0 0 120 66" aria-hidden="true">' +
            '<path class="t" d="M10 60 A50 50 0 0 1 110 60" pathLength="100"/>' +
            `<path class="v" d="M10 60 A50 50 0 0 1 110 60" pathLength="100" style="stroke-dasharray:${pct.toFixed(1)} 100"/>` +
            (a === null ? '' : `<line class="m" x1="${(60 + 41 * Math.cos(a)).toFixed(1)}" y1="${(60 - 41 * Math.sin(a)).toFixed(1)}" x2="${(60 + 57 * Math.cos(a)).toFixed(1)}" y2="${(60 - 57 * Math.sin(a)).toFixed(1)}"/>`) +
            '</svg>' +
            `<div class="jbw-spv"><b>${this.esc(val)}</b><small>${this.esc(unit)}</small></div></div>` +
            (this.hist().length ? `<div class="jbw-spscale"><span>0</span><span>${this.esc(this.short(scale))}</span></div>` : '') +
            `<div class="jbw-spsub">${delta}${typeof avg === 'number' ? `<span>${this.esc(this.tr('avg', { v: this.speed(avg).join(' ') }))}</span>` : ''}</div></div>`;
    }

    render() {
        const d = this.data;
        const h = this.hist();
        const last = h.length ? h[h.length - 1] : null;
        this.button();
        this.$root.find('.jbw-when').text(last && d.installed ? this.tr('last', { t: this.when(last.t) }) : '').attr('title', last ? this.stamp(last.t, true) : '');
        const err = !d.running && d.error && d.error !== 'not installed' && d.finished && (!last || d.finished >= last.t);
        this.$root.find('.jbw-sperr').html(err ? `<span class="jbw-pill bad">${this.esc(this.tr('failed', { e: d.error }))}</span>` : '');
        if (!d.installed) {
            this.$root.find('.jbw-spbody').html('<div class="jbw-spnone">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.4"/></svg>' +
                `<p>${this.esc(this.tr('noCli'))}</p><small>${this.esc(this.tr('install'))}</small>` +
                `<div class="jbw-spcmd"><code>${this.esc(INSTALL)}</code><button type="button" class="jbw-act jbw-spcopy">${this.esc(this.tr('copy'))}</button></div>` +
                `<a href="https://www.speedtest.net/apps/cli" target="_blank" rel="noopener noreferrer">${this.esc(this.tr('more'))} ↗</a></div>`);
            this.$root.find('.jbw-spsrv').text('');
            this.$root.find('.jbw-splink').text('').removeAttr('href');
            return;
        }
        const avg = k => {
            const v = h.slice(0, -1).map(x => x[k]).filter(x => typeof x === 'number');
            return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
        };
        const top = Math.max(1, ...h.map(x => Math.max(x.down || 0, x.up || 0)));
        const scale = this.nice(top * 1.02);
        const gs = k => this.nice(Math.max(1, ...h.map(x => x[k] || 0)) * 1.02);
        const shown = d.running ? null : last;
        const ms = (v, u) => typeof v === 'number' ? `${this.num(v, v < 10 ? 1 : 0)}<i>${u}</i>` : '–';
        const stats = [
            ['ping', ms(shown && shown.ping, ' ms')],
            ['jitter', ms(shown && shown.jitter, ' ms')],
            ['loss', shown && typeof shown.loss === 'number' ? `${this.num(shown.loss, shown.loss ? 1 : 0)}<i> %</i>` : '–'],
            ['loaded', ms(shown && shown.dlat, ' ms')]
        ].map(s => `<div class="jbw-spst"><small data-tr="${s[0]}">${this.esc(this.tr(s[0]))}</small><b>${s[1]}</b></div>`).join('');
        let body = `<div class="jbw-sphero${d.running ? ' run' : ''}">` +
            this.gauge('download', shown ? shown.down : null, gs('down'), d.running ? null : avg('down')) +
            this.gauge('upload', shown ? shown.up : null, gs('up'), d.running ? null : avg('up')) + '</div>' +
            `<div class="jbw-spstats">${stats}</div>`;
        if (h.length >= 2) {
            body += `<div class="jbw-spch"><div class="jbw-spcl"><span>${this.esc(this.tr('history', { n: h.length }))}</span>` +
                `<span class="jbw-sp-download"><i class="jbw-sw"></i>${this.esc(this.tr('download'))}</span>` +
                `<span class="jbw-sp-upload"><i class="jbw-sw"></i>${this.esc(this.tr('upload'))}</span></div>` +
                `<div class="jbw-spc">${this.chart(h, scale)}</div><div class="jbw-xax">` +
                [h[0], h[Math.floor((h.length - 1) / 2)], h[h.length - 1]].map(x => `<span>${this.esc(this.stamp(x.t, false))}</span>`).join('') + '</div></div>';
        } else if (!h.length) {
            body += `<div class="jbw-empty">${this.esc(this.tr('first'))}</div>`;
        }
        const sch = this.prefs && this.prefs.stSchedule;
        const auto = sch && sch !== 'off' ? this.tr('autoOn', { s: this.tr(sch) }) : this.tr('autoOff');
        body += `<div class="jbw-sphint">${this.esc(auto)} · <a href="/ui/jimmybones">${this.esc(this.tr('settings'))}</a></div>`;
        this.$root.find('.jbw-spbody').html(body);
        if (last) {
            const s = last.server || {};
            const where = [s.name, s.loc].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ');
            this.$root.find('.jbw-spsrv').text([where, last.isp ? this.tr('via', { s: last.isp }) : ''].filter(Boolean).join(' ')).attr('title', s.host || '');
            if (/^https:\/\/(www\.)?speedtest\.net\//.test(last.url || '')) {
                this.$root.find('.jbw-splink').attr('href', last.url).text(this.tr('result') + ' ↗');
            } else {
                this.$root.find('.jbw-splink').text('').removeAttr('href');
            }
        }
        this.hover();
    }

    chart(h, scale) {
        const W = 600;
        const H = 110;
        const n = h.length;
        const X = i => (i / (n - 1) * W).toFixed(1);
        const Y = v => (H - 2 - Math.min(scale, Math.max(0, v || 0)) / scale * (H - 6)).toFixed(1);
        const line = k => 'M' + h.map((x, i) => `${X(i)} ${Y(x[k])}`).join(' L');
        const area = `${line('down')} L${W} ${H} L0 ${H} Z`;
        const grid = [0.25, 0.5, 0.75].map(g => `<line x1="0" x2="${W}" y1="${Y(scale * g)}" y2="${Y(scale * g)}"/>`).join('');
        return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g class="jbw-grid">${grid}</g>` +
            `<path class="jbw-spa" d="${area}"/><path class="jbw-spl down" d="${line('down')}"/><path class="jbw-spl up" d="${line('up')}"/></svg>` +
            [0.5, 1].map(g => `<span class="jbw-yl" style="top:${((1 - g) * 100 * (H - 6) / H + 2 / H * 100).toFixed(1)}%">${this.esc(this.short(scale * g))}</span>`).join('') +
            '<div class="jbw-hov"></div>';
    }

    hover() {
        const $hov = this.$root.find('.jbw-spc .jbw-hov');
        const h = this.hist();
        const n = h.length;
        if (this.hoverI === null || n < 2 || !$hov.length) {
            $hov.removeClass('on').empty();
            return;
        }
        const i = Math.max(0, Math.min(n - 1, this.hoverI));
        const s = h[i];
        const top = Math.max(1, ...h.map(x => Math.max(x.down || 0, x.up || 0)));
        const scale = this.nice(top * 1.02);
        const x = i / (n - 1) * 100;
        const y = k => ((108 - Math.min(scale, s[k] || 0) / scale * 104) / 110 * 100).toFixed(1);
        const row = (k, v) => `<span class="jbw-sp-${k}"><i class="jbw-sw"></i>${this.esc(this.tr(k))}<em>${this.esc(this.speed(v).join(' '))}</em></span>`;
        $hov.addClass('on').html(`<i class="jbw-hl" style="left:${x}%"></i>` +
            `<i class="jbw-hp jbw-sp-download" style="left:${x}%;top:${y('down')}%"></i><i class="jbw-hp jbw-sp-upload" style="left:${x}%;top:${y('up')}%"></i>` +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x}%"><b>${this.esc(this.stamp(s.t, true))}</b>` +
            row('download', s.down) + row('upload', s.up) +
            (typeof s.ping === 'number' ? `<span>${this.esc(this.tr('ping'))}<em>${this.esc(this.num(s.ping, 1))} ms</em></span>` : '') +
            '</div>');
    }
}

import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB System Overview',
    cpu: 'CPU',
    memory: 'Arbeitsspeicher',
    disk: 'Speicher',
    states: 'States',
    uptime: 'Laufzeit',
    day1: 'Tag',
    daysn: 'Tage',
    load: 'Last',
    temp: 'Temperatur',
    swap: 'Swap',
    mbuf: 'Mbufs',
    config: 'Konfiguration',
    upToDate: 'Aktuell',
    updates: '{n} Updates',
    upgrade: 'Upgrade verfügbar',
    reboot: 'Neustart nötig',
    check: 'Nach Updates suchen',
    noSwap: 'keiner',
    live: 'live · {n} s',
    now: 'jetzt',
    boot: 'Start {d}',
    arc: 'ARC {v}',
    of: '{a} von {b}',
    error: 'Systemdaten sind nicht verfügbar.'
};

const RING = 'M 40 6 a 34 34 0 1 1 0 68 a 34 34 0 1 1 0 -68';

export default class JbSystem extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 5;
        this.ticks = 0;
        this.cpu = [];
        this.cpuT = [];
        this.threads = 0;
        this.hoverI = null;
    }

    getGridOptions() {
        return { sizeToContent: 920 };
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

    num(v) {
        const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.'));
        return isFinite(n) ? n : null;
    }

    bytes(b) {
        if (b === null || !isFinite(b)) {
            return '–';
        }
        const u = ['B', 'KB', 'MB', 'GB', 'TB'];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) {
            b /= 1024;
            i++;
        }
        return (b >= 100 || i === 0 ? b.toFixed(0) : b.toFixed(1)) + ' ' + u[i];
    }

    fmt(n) {
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        return Math.round(n).toLocaleString(de ? 'de-DE' : undefined);
    }

    size(v) {
        return String(v || '').replace(/^([\d.,]+)\s*([KMGTP])i?B?$/i, '$1 $2B');
    }

    relabel() {
        this.$root.find('[data-tr]').each((i, e) => { e.textContent = this.tr(e.getAttribute('data-tr')); });
    }

    level(p, warn, bad) {
        return p === null ? '' : p >= bad ? 'bad' : p >= warn ? 'warn' : 'ok';
    }

    gauge(key) {
        return `<div class="jbw-gauge" data-g="${key}">` +
            '<svg viewBox="0 0 80 80" aria-hidden="true">' +
            `<path class="t" d="${RING}"/><path class="v" d="${RING}" pathLength="100" stroke-dasharray="0 100"/></svg>` +
            '<b class="jbw-gv">–</b>' +
            `<span class="jbw-gl" data-tr="${key}">${this.esc(this.tr(key))}</span>` +
            '<span class="jbw-gs">&nbsp;</span></div>';
    }

    fact(key, icon) {
        return `<div class="jbw-fact" data-f="${key}"><span class="jbw-fi">${icon}</span>` +
            `<div><small data-tr="${key}">${this.esc(this.tr(key))}</small><b>–</b><span></span></div></div>`;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=680493399">');
        }
        const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
        this.$root = $('<div class="jbw jbw-sys">' +
            '<div class="jbw-hero"><div class="jbw-hero-id"><b class="jbw-host">…</b><span class="jbw-sub jbw-ver"></span></div>' +
            '<a class="jbw-pill off jbw-fwst" href="/ui/core/firmware#checkupdate"></a></div>' +
            '<div class="jbw-gauges">' + ['cpu', 'memory', 'disk', 'states'].map(k => this.gauge(k)).join('') + '</div>' +
            '<div class="jbw-cpubox"><div class="jbw-cpuhead"><span class="jbw-cputype"></span><span class="jbw-cpulive"></span></div>' +
            '<div class="jbw-cpuchart"><svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">' +
            '<g class="jbw-grid"><line x1="0" x2="300" y1="31" y2="31"/></g><path class="a" d=""/><path class="l" d=""/></svg>' +
            '<span class="jbw-yl" style="top:51.7%">50 %</span><span class="jbw-yl" style="top:6.7%">100 %</span>' +
            '<div class="jbw-hov"></div></div><div class="jbw-xax"></div></div>' +
            '<div class="jbw-facts">' +
            this.fact('uptime', ic('M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18')) +
            this.fact('load', ic('M4 19h16M7 16V11M12 16V6M17 16v-3')) +
            this.fact('temp', ic('M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0')) +
            this.fact('swap', ic('M7 7h11l-3-3M17 17H6l3 3')) +
            this.fact('mbuf', ic('M4 6h16v4H4zM4 14h16v4H4z')) +
            this.fact('config', ic('M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4')) +
            '</div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    onWidgetClose() {
        this.closed = true;
        super.onWidgetClose();
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('mousemove.jbw', '.jbw-cpuchart', e => {
                const r = e.currentTarget.getBoundingClientRect();
                const n = this.cpu.length;
                if (n < 2) {
                    return;
                }
                const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                this.hoverI = Math.round(x * (n - 1)) - (n - 1);
                this.hover();
            })
            .on('mouseleave.jbw', '.jbw-cpuchart', () => {
                this.hoverI = null;
                this.hover();
            });
        try {
            const t = await this.ajaxCall('/api/diagnostics/cpu_usage/getcputype');
            const cpu = Array.isArray(t) ? t[0] : t;
            const s = typeof cpu === 'string' ? cpu : '';
            const m = s.match(/(\d+)\D+(\d+)\D*\)\s*$/);
            this.threads = m ? parseInt(m[2], 10) : 0;
            this.$root.find('.jbw-cputype').text(s.replace(/\s+/g, ' ')).attr('title', s);
        } catch (e) {
            this.threads = 0;
        }
        if (this.closed) {
            return;
        }
        super.openEventSource('/api/diagnostics/cpu_usage/stream', ev => {
            if (!ev) {
                super.closeEventSource();
                return;
            }
            let d = null;
            try {
                d = JSON.parse(ev.data);
            } catch (e) {
                return;
            }
            const v = this.num(d && d.total);
            if (v === null) {
                return;
            }
            this.cpu.push(Math.max(0, Math.min(100, v)));
            this.cpuT.push(Date.now());
            if (this.cpu.length > 90) {
                this.cpu.shift();
                this.cpuT.shift();
            }
            this.drawCpu();
        });
    }

    setGauge(key, pct, text, sub, lvl) {
        const $g = this.$root.find(`[data-g="${key}"]`);
        const p = pct === null ? 0 : Math.max(0, Math.min(100, pct));
        $g.attr('class', 'jbw-gauge ' + (lvl || ''));
        $g.find('.v').attr('stroke-dasharray', `${p.toFixed(1)} 100`);
        $g.find('.jbw-gv').text(text);
        $g.find('.jbw-gs').text(sub || '\u00a0').attr('title', sub || '');
    }

    upText(raw) {
        const m = /^\s*(?:(\d+)\s*days?,?\s*)?(\d{1,2}:\d{2})/.exec(raw || '');
        if (!m) {
            return String(raw || '–');
        }
        return (m[1] ? m[1] + ' ' + this.tr(m[1] === '1' ? 'day1' : 'daysn') + ' · ' : '') + m[2] + ' h';
    }

    setFact(key, val, sub, lvl) {
        const $f = this.$root.find(`[data-f="${key}"]`);
        $f.attr('class', 'jbw-fact ' + (lvl || ''));
        $f.find('b').text(val).attr('title', val);
        $f.find('div > span').text(sub || '').attr('title', sub || '');
    }

    drawCpu() {
        const h = this.cpu;
        const n = h.length;
        if (!n) {
            return;
        }
        const last = h.slice(-3);
        const avg = last.reduce((a, b) => a + b, 0) / last.length;
        this.setGauge('cpu', avg, Math.round(avg) + ' %', this.threads ? this.threads + ' × ' + 'vCPU' : '', this.level(avg, 65, 85));
        this.$root.find('.jbw-cpulive').text(this.tr('live', { n: n }));
        if (n < 2) {
            return;
        }
        const W = 300;
        const H = 60;
        const xy = h.map((v, i) => [(i / (n - 1) * W).toFixed(1), (H - 2 - v / 100 * (H - 6)).toFixed(1)]);
        const line = xy.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
        const $svg = this.$root.find('.jbw-cpuchart svg');
        $svg.find('.l').attr('d', line);
        $svg.find('.a').attr('d', line + ` L${W} ${H} L0 ${H} Z`);
        this.$root.find('.jbw-cpuchart').attr('class', 'jbw-cpuchart ' + this.level(avg, 65, 85));
        this.$root.find('.jbw-cpubox .jbw-xax').html(this.xaxis(this.cpuT));
        this.hover();
    }

    hover() {
        const $hov = this.$root.find('.jbw-cpuchart .jbw-hov');
        const n = this.cpu.length;
        if (this.hoverI === null || n < 2) {
            $hov.removeClass('on').empty();
            return;
        }
        const i = Math.max(0, Math.min(n - 1, n - 1 + this.hoverI));
        const v = this.cpu[i];
        const x = i / (n - 1) * 100;
        const y = (58 - v / 100 * 54) / 60 * 100;
        $hov.addClass('on').html(`<i class="jbw-hl" style="left:${x}%"></i><i class="jbw-hp in" style="left:${x}%;top:${y}%"></i>` +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x}%"><b>${this.esc(new Date(this.cpuT[i] || Date.now()).toLocaleTimeString(window.jbLocale && window.jbLocale.getLang() === 'de' ? 'de-DE' : undefined))}</b>` +
            `<span><i class="jbw-sw"></i>${this.esc(this.tr('cpu'))}<em>${v.toFixed(0)} %</em></span></div>`);
    }

    ago(ms) {
        const s = Math.round(ms / 1000);
        if (s <= 0) {
            return this.tr('now');
        }
        return s < 120 ? '−' + s + ' s' : '−' + Math.round(s / 60) + ' min';
    }

    xaxis(ts) {
        const n = ts.length;
        if (n < 2) {
            return '';
        }
        const last = ts[n - 1];
        return [ts[0], ts[Math.floor((n - 1) / 2)], last].map(t => `<span>${this.esc(this.ago(last - t))}</span>`).join('');
    }

    async get(url) {
        try {
            return await this.ajaxCall(url);
        } catch (e) {
            return null;
        }
    }

    async onWidgetTick() {
        this.relabel();
        const slow = this.ticks % 12 === 0;
        const fw = this.ticks % 180 === 0;
        this.ticks++;
        const jobs = [
            this.get('/api/diagnostics/system/system_resources'),
            this.get('/api/diagnostics/system/system_time'),
            this.get('/api/diagnostics/firewall/pf_states'),
            slow ? this.get('/api/diagnostics/system/system_information') : null,
            slow ? this.get('/api/diagnostics/system/system_disk') : null,
            slow ? this.get('/api/diagnostics/system/system_temperature') : null,
            slow ? this.get('/api/diagnostics/system/system_swap') : null,
            slow ? this.get('/api/diagnostics/system/system_mbuf') : null,
            fw ? this.get('/api/core/firmware/status') : null
        ];
        const [res, time, pf, info, disk, temp, swap, mbuf, fwst] = await Promise.all(jobs);
        if (!res && !time && !pf && !info && this.ticks === 1) {
            this.$root.find('.jbw-host').text(this.tr('error'));
        }
        if (res && res.memory) {
            const tot = this.num(res.memory.total);
            const used = this.num(res.memory.used);
            const p = tot && used !== null ? used / tot * 100 : null;
            const arc = this.num(res.memory.arc);
            this.setGauge('memory', p, p === null ? '–' : Math.round(p) + ' %',
                p === null ? '' : this.bytes(used) + ' / ' + this.bytes(tot), this.level(p, 75, 90));
            this.$root.find('[data-g="memory"] .jbw-gs').attr('title', arc ? this.tr('arc', { v: this.bytes(arc) }) : '');
        }
        if (pf && pf.current !== undefined) {
            const c = this.num(pf.current);
            const l = this.num(pf.limit);
            const p = c !== null && l ? c / l * 100 : null;
            this.setGauge('states', p, c === null ? '–' : this.fmt(c),
                p !== null ? (p < 10 ? p.toFixed(1) : Math.round(p)) + ' % · ' + this.fmt(l) : '', this.level(p, 60, 80));
        }
        if (time) {
            this.setFact('uptime', this.upText(time.uptime), time.boottime ? this.tr('boot', { d: this.cfgDate(time.boottime) }) : '');
            const la = String(time.loadavg || '').split(/,\s*/).map(v => this.num(v));
            if (la.length === 3 && la[0] !== null) {
                const rel = this.threads ? la[0] / this.threads * 100 : null;
                this.setFact('load', la[0].toFixed(2), la.map(v => v === null ? '–' : v.toFixed(2)).join(' · '), this.level(rel, 70, 100));
            }
            this.setFact('config', this.cfgDate(time.config) || '–', '');
        }
        if (info) {
            this.$root.find('.jbw-host').text(info.name || '').attr('title', info.name || '');
            const v = Array.isArray(info.versions) ? info.versions : [];
            const os = String(v[1] || '').replace(/-RELEASE.*$/, '');
            this.$root.find('.jbw-ver').text([v[0], os].filter(Boolean).join(' · ')).attr('title', v.join('\n'));
        }
        if (disk && Array.isArray(disk.devices)) {
            const devs = disk.devices.filter(x => x && x.mountpoint && this.num(x.used_pct) !== null);
            const root = devs.filter(x => x.mountpoint === '/')[0] || devs[0];
            if (root) {
                const p = this.num(root.used_pct);
                this.setGauge('disk', p, Math.round(p) + ' %',
                    root.used && root.size ? this.size(root.used) + ' / ' + this.size(root.size) : root.mountpoint, this.level(p, 75, 90));
            }
        }
        if (Array.isArray(temp)) {
            const t = temp.map(x => ({ v: this.num(x.temperature), n: x.type_translated || x.device })).filter(x => x.v !== null);
            if (t.length) {
                const max = t.reduce((a, b) => (b.v > a.v ? b : a));
                const avg = t.reduce((a, b) => a + b.v, 0) / t.length;
                this.setFact('temp', max.v.toFixed(0) + ' °C', t.length > 1 ? 'Ø ' + avg.toFixed(0) + ' °C · ' + t.length + '×' : max.n, this.level(max.v, 70, 85));
            } else {
                this.$root.find('[data-f="temp"]').addClass('none');
            }
        }
        if (swap && Array.isArray(swap.swap)) {
            let tot = 0;
            let used = 0;
            swap.swap.forEach(s => { tot += this.num(s.total) || 0; used += this.num(s.used) || 0; });
            if (tot > 0) {
                const p = used / tot * 100;
                this.setFact('swap', Math.round(p) + ' %', this.tr('of', { a: this.bytes(used * 1024), b: this.bytes(tot * 1024) }), this.level(p, 50, 80));
            } else {
                this.setFact('swap', this.tr('noSwap'), '');
            }
        }
        if (mbuf && mbuf['mbuf-statistics']) {
            const c = this.num(mbuf['mbuf-statistics']['cluster-total']);
            const l = this.num(mbuf['mbuf-statistics']['cluster-max']);
            if (c !== null && l) {
                const p = c / l * 100;
                this.setFact('mbuf', (p < 1 ? p.toFixed(1) : Math.round(p)) + ' %', this.tr('of', { a: this.fmt(c), b: this.fmt(l) }), this.level(p, 60, 80));
            }
        }
        if (fw) {
            this.firmware(fwst);
        }
    }

    cfgDate(s) {
        const m = String(s || '').match(/^\w{3} (\w{3}) +(\d+) (\d+):(\d+):(\d+) \S+ (\d{4})$/);
        if (!m) {
            return s ? String(s) : '';
        }
        const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[1]);
        if (mon < 0) {
            return String(s);
        }
        const d = new Date(+m[6], mon, +m[2], +m[3], +m[4], +m[5]);
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        return d.toLocaleString(de ? 'de-DE' : undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    firmware(d) {
        const $a = this.$root.find('.jbw-fwst');
        let cls = 'off';
        let txt = this.tr('check');
        const st = d && d.status;
        if (st === 'update' || st === 'upgrade') {
            const pk = st === 'update' ? d.all_packages : d.all_sets;
            const n = pk && typeof pk === 'object' ? Object.keys(pk).length : 0;
            cls = 'warn';
            txt = st === 'upgrade' ? this.tr('upgrade') : this.tr('updates', { n: n || '' }).trim();
        } else if (st === 'none') {
            cls = 'ok';
            txt = this.tr('upToDate');
        }
        if (d && String(d.status_reboot) === '1') {
            txt += ' · ' + this.tr('reboot');
        }
        $a.attr('class', 'jbw-pill jbw-fwst ' + cls).text(txt).attr('title', d && d.status_msg ? d.status_msg : '');
    }
}

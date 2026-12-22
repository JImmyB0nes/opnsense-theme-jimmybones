const DE = {
    title: 'JB Traffic-Graph',
    error: 'Verkehrsdaten sind nicht verfügbar.',
    wait: 'Messung läuft…',
    down: 'Download',
    up: 'Upload',
    peak: 'Spitze {v}',
    span: 'letzte {n} min'
};

export default class JbTraffic extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 2;
        this.span = 300;
        this.hist = {};
        this.last = {};
        this.names = {};
        this.sel = null;
        try {
            this.sel = window.localStorage.getItem('jbw-traffic-if');
        } catch (e) {
            this.sel = null;
        }
    }

    getGridOptions() {
        return { sizeToContent: 420 };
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

    rate(bits) {
        bits = Number(bits) || 0;
        const u = ['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s'];
        let i = 0;
        while (bits >= 1000 && i < u.length - 1) {
            bits /= 1000;
            i++;
        }
        return (i === 0 ? Math.round(bits) : bits.toFixed(bits < 10 ? 1 : 0)) + ' ' + u[i];
    }

    nice(v) {
        if (v <= 0) {
            return 1000;
        }
        const p = Math.pow(10, Math.floor(Math.log10(v)));
        const m = v / p;
        return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=1097580833">');
        }
        this.$root = $('<div class="jbw jbw-traffic"><div class="jbw-head jbw-ifs"></div>' +
            '<div class="jbw-stats"></div><div class="jbw-chart"><div class="jbw-empty">…</div></div>' +
            '<div class="jbw-foot"></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw').on('mousemove.jbw', '.jbw-chart', (e) => {
            const r = e.currentTarget.getBoundingClientRect();
            this.hx = r.width ? Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) : null;
            this.hover();
        }).on('mouseleave.jbw', '.jbw-chart', () => {
            this.hx = null;
            this.hover();
        }).on('click.jbw', '[data-if]', (e) => {
            this.sel = e.currentTarget.getAttribute('data-if');
            try {
                window.localStorage.setItem('jbw-traffic-if', this.sel);
            } catch (err) { }
            this.render();
        });
    }

    async onWidgetTick() {
        let d = null;
        try {
            d = await this.ajaxCall('/api/diagnostics/traffic/interface');
        } catch (e) {
            d = null;
        }
        const ifs = d && d.interfaces;
        const now = d ? parseFloat(d.time) : NaN;
        if (!ifs || !isFinite(now)) {
            if (!Object.keys(this.hist).length) {
                this.$root.find('.jbw-chart').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            }
            return;
        }
        Object.keys(ifs).forEach(k => {
            const it = ifs[k] || {};
            const rx = parseFloat(it['bytes received']);
            const tx = parseFloat(it['bytes transmitted']);
            if (!isFinite(rx) || !isFinite(tx)) {
                return;
            }
            this.names[k] = it.name || k;
            const prev = this.last[k];
            const h = this.hist[k] || (this.hist[k] = []);
            if (prev && now > prev.t && now - prev.t < 60 && rx >= prev.rx && tx >= prev.tx) {
                const dt = now - prev.t;
                h.push([now, (rx - prev.rx) * 8 / dt, (tx - prev.tx) * 8 / dt]);
            } else if (prev && now - prev.t >= 60) {
                h.length = 0;
            }
            while (h.length && now - h[0][0] > this.span) {
                h.shift();
            }
            this.last[k] = { t: now, rx: rx, tx: tx };
        });
        Object.keys(this.hist).forEach(k => {
            if (!(k in ifs)) {
                delete this.hist[k];
                delete this.last[k];
            }
        });
        this.render();
    }

    hover() {
        const v = this.view;
        const $o = this.$root ? this.$root.find('.jbw-hov') : $();
        if (!v || this.hx === null || this.hx === undefined || !$o.length) {
            $o.removeClass('on').empty();
            return;
        }
        const t = v.t0 + this.hx * v.len;
        let p = v.h[0];
        v.h.forEach(q => { if (Math.abs(q[0] - t) < Math.abs(p[0] - t)) p = q; });
        const x = Math.min(100, Math.max(0, (p[0] - v.t0) / v.len * 100));
        const yi = parseFloat(v.Y(p[1])) / v.H * 100;
        const yo = parseFloat(v.Y(p[2])) / v.H * 100;
        const loc = window.jbLocale && window.jbLocale.getLang() === 'de' ? 'de-DE' : undefined;
        const time = new Date(p[0] * 1000).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        $o.addClass('on').html(`<i class="jbw-hl" style="left:${x.toFixed(2)}%"></i>` +
            `<i class="jbw-hp in" style="left:${x.toFixed(2)}%;top:${yi.toFixed(2)}%"></i>` +
            `<i class="jbw-hp out" style="left:${x.toFixed(2)}%;top:${yo.toFixed(2)}%"></i>` +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x.toFixed(2)}%"><b>${this.esc(time)}</b>` +
            `<span><i class="jbw-sw in"></i>${this.esc(this.tr('down'))}<em>${this.rate(p[1])}</em></span>` +
            `<span><i class="jbw-sw out"></i>${this.esc(this.tr('up'))}<em>${this.rate(p[2])}</em></span></div>`);
    }

    pick() {
        const keys = Object.keys(this.names);
        if (this.sel && keys.indexOf(this.sel) !== -1) {
            return this.sel;
        }
        return keys.filter(k => k === 'wan')[0] ||
            keys.filter(k => /wan|internet|uplink|pppoe/i.test(this.names[k] + ' ' + k))[0] || keys[0] || null;
    }

    render() {
        if (!this.$root) {
            return;
        }
        const key = this.pick();
        const keys = Object.keys(this.names).sort((a, b) => (a === key ? -1 : b === key ? 1 : 0) ||
            String(this.names[a]).localeCompare(String(this.names[b])));
        this.$root.find('.jbw-ifs').html(keys.slice(0, 8).map(k =>
            `<button type="button" class="jbw-chip jbw-pick${k === key ? ' on' : ''}" data-if="${this.esc(k)}">` +
            `${this.esc(this.names[k])}</button>`).join(''));
        const h = (key && this.hist[key]) || [];
        const $chart = this.$root.find('.jbw-chart');
        if (h.length < 2) {
            this.$root.find('.jbw-stats').empty();
            this.$root.find('.jbw-foot').empty();
            $chart.html(`<div class="jbw-empty">${this.esc(this.tr('wait'))}</div>`);
            return;
        }
        const cur = h[h.length - 1];
        const peak = h.reduce((m, x) => Math.max(m, x[1], x[2]), 0);
        this.$root.find('.jbw-stats').html(
            `<div class="jbw-big jbw-in"><small>▼ ${this.esc(this.tr('down'))}</small><b>${this.rate(cur[1])}</b></div>` +
            `<div class="jbw-big jbw-out"><small>▲ ${this.esc(this.tr('up'))}</small><b>${this.rate(cur[2])}</b></div>`);
        const W = 600;
        const H = 150;
        const top = this.nice(peak * 1.1);
        const t1 = cur[0];
        const t0 = Math.max(t1 - this.span, h[0][0]);
        const len = Math.max(t1 - t0, 1);
        const X = t => ((t - t0) / len * W).toFixed(1);
        const Y = v => (H - Math.min(v, top) / top * (H - 6)).toFixed(1);
        const line = i => h.map((p, n) => (n ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[i])).join(' ');
        const gid = 'jbwg-' + String(this.id).replace(/[^\w-]/g, '');
        const area = line(1) + ` L${X(h[h.length - 1][0])} ${H} L${X(h[0][0])} ${H} Z`;
        const grid = [0.25, 0.5, 0.75].map(f => `<line x1="0" x2="${W}" y1="${(H - f * (H - 6)).toFixed(1)}" ` +
            `y2="${(H - f * (H - 6)).toFixed(1)}" class="jbw-grid"/>`).join('');
        this.view = { h: h, t0: t0, len: len, H: H, Y: Y };
        $chart.html(`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${this.esc(this.names[key])}">` +
            `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">` +
            `<stop offset="0" class="jbw-g0"/><stop offset="1" class="jbw-g1"/></linearGradient></defs>` + grid +
            `<path d="${area}" fill="url(#${gid})"/><path d="${line(1)}" class="jbw-l-in"/>` +
            `<path d="${line(2)}" class="jbw-l-out"/></svg>` +
            [0.25, 0.5, 0.75, 1].map(f => `<span class="jbw-yl" style="top:${((H - f * (H - 6)) / H * 100).toFixed(1)}%">` +
                `${this.rate(top * f)}</span>`).join('') + '<div class="jbw-hov"></div>');
        this.hover();
        this.$root.find('.jbw-foot').html(`<span>${this.esc(this.tr('span', { n: Math.max(1, Math.round(len / 60)) }))}</span>` +
            `<span>${this.esc(this.tr('peak', { v: this.rate(peak) }))}</span>`);
    }
}

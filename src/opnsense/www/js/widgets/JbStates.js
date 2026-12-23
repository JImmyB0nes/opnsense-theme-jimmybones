import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Firewall States',
    of: 'von {n}',
    used: 'belegt',
    inserts: 'Neu / s',
    removals: 'Entfernt / s',
    now: 'jetzt',
    searches: 'Lookups / s',
    peak: 'Spitze',
    low: 'Minimum',
    trend: 'Trend',
    span: 'letzte {n}',
    error: 'State-Tabelle ist nicht verfügbar.',
    states: 'States',
    perMin: '{v} / min'
};

export default class JbStates extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 5;
        this.h = [];
        this.max = 120;
        this.prev = null;
        this.rate = {};
        this.hoverI = null;
        this.limit = 0;
    }

    getGridOptions() {
        return { sizeToContent: 400 };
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

    fmt(n) {
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        return Math.round(n).toLocaleString(de ? 'de-DE' : undefined);
    }

    relabel() {
        this.$root.find('[data-tr]').each((i, e) => { e.textContent = this.tr(e.getAttribute('data-tr')); });
    }

    rateTxt(v) {
        return v === undefined || v === null ? '–' : v >= 100 ? this.fmt(v) : v.toFixed(1);
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=4068994744">');
        }
        this.$root = $('<div class="jbw jbw-states">' +
            '<div class="jbw-st-top"><div class="jbw-st-big"><b>–</b><small></small></div>' +
            '<span class="jbw-pill off jbw-st-pct">–</span></div>' +
            '<div class="jbw-cap"><i></i><span class="m60"></span><span class="m80"></span></div>' +
            '<div class="jbw-chart jbw-stc"></div><div class="jbw-xax"></div>' +
            '<div class="jbw-foot"><span class="jbw-span"></span><span class="jbw-trend"></span></div>' +
            '<div class="jbw-metrics">' +
            ['inserts', 'removals', 'peak'].map(k => `<div data-m="${k}"><small data-tr="${k}">${this.esc(this.tr(k))}</small><b>–</b></div>`).join('') +
            '</div></div>');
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
            .on('mousemove.jbw', '.jbw-stc', e => {
                const n = this.h.length;
                if (n < 2) {
                    return;
                }
                const r = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                this.hoverI = Math.round(x * (n - 1));
                this.hover();
            })
            .on('mouseleave.jbw', '.jbw-stc', () => {
                this.hoverI = null;
                this.hover();
            });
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

    async onWidgetTick() {
        this.relabel();
        const get = async u => { try { return await this.ajaxCall(u); } catch (e) { return null; } };
        const [pf, info] = await Promise.all([
            get('/api/diagnostics/firewall/pf_states'),
            get('/api/diagnostics/firewall/pf_statistics/info')
        ]);
        const cur = this.num(pf && pf.current);
        const lim = this.num(pf && pf.limit);
        if (cur === null) {
            if (!this.h.length) {
                this.$root.find('.jbw-stc').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            }
            return;
        }
        const now = Date.now();
        this.limit = lim || 0;
        this.h.push({ t: now, v: cur });
        if (this.h.length > this.max) {
            this.h.shift();
        }
        const pfi = info && (info.info || info);
        const st = pfi && pfi['state-table'];
        if (st) {
            const tot = k => this.num(st[k] && st[k].total);
            const snap = { t: now, inserts: tot('inserts'), removals: tot('removals'), searches: tot('searches') };
            if (this.prev && now > this.prev.t) {
                const dt = (now - this.prev.t) / 1000;
                ['inserts', 'removals', 'searches'].forEach(k => {
                    if (snap[k] !== null && this.prev[k] !== null && snap[k] >= this.prev[k]) {
                        this.rate[k] = (snap[k] - this.prev[k]) / dt;
                    }
                });
            } else {
                ['inserts', 'removals', 'searches'].forEach(k => {
                    const r = this.num(st[k] && st[k].rate);
                    if (r !== null) {
                        this.rate[k] = r;
                    }
                });
            }
            this.prev = snap;
        }
        this.render();
    }

    render() {
        const h = this.h;
        const n = h.length;
        const cur = h[n - 1].v;
        const lim = this.limit;
        const p = lim ? cur / lim * 100 : null;
        const lvl = p === null ? 'off' : p >= 80 ? 'bad' : p >= 60 ? 'warn' : 'ok';
        this.$root.find('.jbw-st-big b').text(this.fmt(cur));
        this.$root.find('.jbw-st-big small').text(lim ? this.tr('of', { n: this.fmt(lim) }) : this.tr('states'));
        this.$root.find('.jbw-st-pct').attr('class', 'jbw-pill jbw-st-pct ' + lvl)
            .text(p === null ? '–' : (p < 10 ? p.toFixed(2) : p.toFixed(1)) + ' % ' + this.tr('used'));
        this.$root.find('.jbw-cap').attr('class', 'jbw-cap ' + lvl).find('i').css('width', Math.max(p || 0, 0.6).toFixed(2) + '%');
        const vals = h.map(x => x.v);
        const peak = Math.max.apply(null, vals);
        this.$root.find('[data-m="peak"] b').text(this.fmt(peak));
        this.$root.find('[data-m="inserts"] b').text(this.rateTxt(this.rate.inserts));
        this.$root.find('[data-m="removals"] b').text(this.rateTxt(this.rate.removals));
        const span = n > 1 ? Math.round((h[n - 1].t - h[0].t) / 1000) : 0;
        this.$root.find('.jbw-span').text(this.tr('span', { n: span >= 120 ? Math.round(span / 60) + ' min' : span + ' s' }));
        if (n > 1 && span > 0) {
            const d = (cur - h[0].v) / span * 60;
            this.$root.find('.jbw-trend').attr('class', 'jbw-trend ' + (d > 0.5 ? 'up' : d < -0.5 ? 'dn' : ''))
                .text(this.tr('trend') + ' ' + (d > 0 ? '+' : '') + this.tr('perMin', { v: this.fmt(d) }));
        }
        if (n < 2) {
            this.$root.find('.jbw-stc').empty();
            return;
        }
        const lo = Math.min.apply(null, vals);
        const top = peak + Math.max((peak - lo) * 0.25, peak * 0.05, 1);
        const bot = Math.max(0, lo - Math.max((peak - lo) * 0.4, peak * 0.05, 1));
        const W = 600;
        const H = 110;
        const X = i => (i / (n - 1) * W).toFixed(1);
        const Y = v => (H - 2 - (v - bot) / (top - bot) * (H - 6)).toFixed(1);
        this.view = { X: X, Y: Y, W: W, H: H };
        const line = 'M' + vals.map((v, i) => `${X(i)} ${Y(v)}`).join(' L');
        const ticks = [(top + bot) / 2, top].map(v => `<span class="jbw-yl" style="top:${(H - 2 - (v - bot) / (top - bot) * (H - 6)) / H * 100}%">${this.fmt(v)}</span>`).join('');
        this.$root.find('.jbw-stc').attr('class', 'jbw-chart jbw-stc ' + lvl).html(
            `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">` +
            `<defs><linearGradient id="jbst-${this.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/>` +
            `<stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>` +
            `<path d="${line} L${W} ${H} L0 ${H} Z" fill="url(#jbst-${this.id})"/><path class="jbw-tl" d="${line}"/></svg>` +
            ticks + '<div class="jbw-hov"></div>');
        this.$root.find('.jbw-xax').html(this.xaxis(h.map(x => x.t)));
        this.hover();
    }

    hover() {
        const $hov = this.$root.find('.jbw-stc .jbw-hov');
        const n = this.h.length;
        if (this.hoverI === null || n < 2 || !this.view) {
            $hov.removeClass('on').empty();
            return;
        }
        const i = Math.max(0, Math.min(n - 1, this.hoverI));
        const s = this.h[i];
        const x = i / (n - 1) * 100;
        const y = parseFloat(this.view.Y(s.v)) / this.view.H * 100;
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        const pct = this.limit ? ' · ' + (s.v / this.limit * 100).toFixed(2) + ' %' : '';
        $hov.addClass('on').html(`<i class="jbw-hl" style="left:${x}%"></i><i class="jbw-hp in" style="left:${x}%;top:${y}%"></i>` +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x}%"><b>${this.esc(new Date(s.t).toLocaleTimeString(de ? 'de-DE' : undefined))}</b>` +
            `<span><i class="jbw-sw"></i>${this.esc(this.tr('states'))}<em>${this.esc(this.fmt(s.v) + pct)}</em></span></div>`);
    }
}

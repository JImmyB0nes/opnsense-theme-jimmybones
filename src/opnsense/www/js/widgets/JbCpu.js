import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB CPU',
    total: 'Gesamt',
    user: 'Benutzer',
    sys: 'System',
    intr: 'Interrupts',
    nice: 'Nice',
    cores: '{c} Kerne · {t} Threads',
    load: 'Last',
    temp: 'Temperatur',
    peak: 'Spitze',
    avg: 'Ø',
    span: 'letzte {n} s',
    now: 'jetzt',
    waiting: 'Warte auf Daten…'
};

const KEYS = ['user', 'sys', 'intr', 'nice'];

export default class JbCpu extends BaseWidget {
    constructor(config) {
        super(config);
        this.tickTimeout = 10;
        this.h = [];
        this.max = 120;
        this.hoverI = null;
        this.threads = 0;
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

    num(v) {
        const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.'));
        return isFinite(n) ? n : null;
    }

    relabel() {
        this.$root.find('[data-tr]').each((i, e) => { e.textContent = this.tr(e.getAttribute('data-tr')); });
    }

    level(p, warn, bad) {
        return p === null ? '' : p >= bad ? 'bad' : p >= warn ? 'warn' : 'ok';
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=680493399">');
        }
        this.$root = $('<div class="jbw jbw-cpu">' +
            '<div class="jbw-cpu-top"><div class="jbw-cpu-big"><b>–</b><small data-tr="total">' + this.esc(this.tr('total')) + '</small></div>' +
            '<div class="jbw-cpu-id"><span class="jbw-name jbw-model">…</span><span class="jbw-sub jbw-cores"></span></div></div>' +
            '<div class="jbw-split"></div>' +
            '<div class="jbw-chart jbw-cpuc"><div class="jbw-empty">' + this.esc(this.tr('waiting')) + '</div></div><div class="jbw-xax"></div>' +
            '<div class="jbw-foot"><span class="jbw-span"></span><span class="jbw-pk"></span></div>' +
            '<div class="jbw-metrics jbw-cpum">' +
            `<div data-m="load"><small data-tr="load">${this.esc(this.tr('load'))}</small><b>–</b></div>` +
            `<div data-m="temp"><small data-tr="temp">${this.esc(this.tr('temp'))}</small><b>–</b></div>` +
            `<div data-m="avg"><small><span data-tr="avg">${this.esc(this.tr('avg'))}</span> <span data-tr="total">${this.esc(this.tr('total'))}</span></small><b>–</b></div>` +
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
            .on('mousemove.jbw', '.jbw-cpuc', e => {
                const n = this.h.length;
                if (n < 2) {
                    return;
                }
                const r = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                this.hoverI = Math.round(x * (n - 1)) - (n - 1);
                this.hover();
            })
            .on('mouseleave.jbw', '.jbw-cpuc', () => {
                this.hoverI = null;
                this.hover();
            });
        try {
            const t = await this.ajaxCall('/api/diagnostics/cpu_usage/getcputype');
            const cpu = Array.isArray(t) ? t[0] : t;
            const s = typeof cpu === 'string' ? cpu : '';
            const m = s.match(/^(.*?)\s*\((\d+)\D+(\d+)\D*\)\s*$/);
            this.threads = m ? parseInt(m[3], 10) : 0;
            this.$root.find('.jbw-model').text(m ? m[1] : s).attr('title', s);
            this.$root.find('.jbw-cores').text(m ? this.tr('cores', { c: m[2], t: m[3] }) : '');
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
            const tot = this.num(d && d.total);
            if (tot === null) {
                return;
            }
            const s = { t: Date.now(), total: Math.max(0, Math.min(100, tot)) };
            KEYS.forEach(k => { s[k] = Math.max(0, this.num(d[k]) || 0); });
            this.h.push(s);
            if (this.h.length > this.max) {
                this.h.shift();
            }
            this.draw();
            const high = this.$root[0].offsetHeight;
            if (Math.abs(high - (this.high || 0)) > 8 && this.config?.callbacks?.updateGrid) {
                this.high = high;
                this.config.callbacks.updateGrid();
            }
        });
    }

    draw() {
        const h = this.h;
        const n = h.length;
        const cur = h[n - 1];
        const last = h.slice(-3);
        const avg3 = last.reduce((a, b) => a + b.total, 0) / last.length;
        const lvl = this.level(avg3, 65, 85);
        this.$root.find('.jbw-cpu-big').attr('class', 'jbw-cpu-big ' + lvl).find('b').text(Math.round(avg3) + ' %');
        this.$root.find('.jbw-split').html(KEYS.filter(k => k !== 'nice' || cur.nice > 0).map(k =>
            `<div class="jbw-sp jbw-sp-${k}"><span><i class="jbw-sw"></i>${this.esc(this.tr(k))}</span><b>${cur[k].toFixed(0)} %</b>` +
            `<span class="jbw-spb"><i style="width:${Math.min(100, cur[k]).toFixed(1)}%"></i></span></div>`).join(''));
        const all = h.map(x => x.total);
        const peak = Math.max.apply(null, all);
        const mean = all.reduce((a, b) => a + b, 0) / n;
        this.$root.find('[data-m="avg"] b').text(mean.toFixed(0) + ' %');
        this.$root.find('.jbw-span').text(this.tr('span', { n: n }));
        this.$root.find('.jbw-pk').text(this.tr('peak') + ' ' + peak.toFixed(0) + ' %');
        if (n < 2) {
            return;
        }
        const W = 600;
        const H = 120;
        const X = i => (i / (n - 1) * W).toFixed(1);
        const Y = v => (H - 1 - Math.min(100, v) / 100 * (H - 4)).toFixed(1);
        const stack = [];
        let base = h.map(() => 0);
        ['intr', 'sys', 'user'].forEach(k => {
            const top = h.map((x, i) => base[i] + x[k]);
            const up = top.map((v, i) => `${X(i)} ${Y(v)}`);
            const down = base.map((v, i) => `${X(i)} ${Y(v)}`).reverse();
            stack.push(`<path class="jbw-cs-${k}" d="M${up.join(' L')} L${down.join(' L')} Z"/>`);
            base = top;
        });
        const line = 'M' + h.map((x, i) => `${X(i)} ${Y(x.total)}`).join(' L');
        const grid = [25, 50, 75].map(g => `<line x1="0" x2="${W}" y1="${Y(g)}" y2="${Y(g)}"/>`).join('');
        this.$root.find('.jbw-cpuc').html(
            `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><g class="jbw-grid">${grid}</g>` +
            stack.join('') + `<path class="jbw-tl" d="${line}"/></svg>` +
            [50, 100].map(g => `<span class="jbw-yl" style="top:${(100 - g) * 0.96}%">${g} %</span>`).join('') +
            '<div class="jbw-hov"></div>');
        this.$root.find('.jbw-xax').html(this.xaxis(h.map(x => x.t)));
        this.hover();
    }

    hover() {
        const $hov = this.$root.find('.jbw-cpuc .jbw-hov');
        const n = this.h.length;
        if (this.hoverI === null || n < 2) {
            $hov.removeClass('on').empty();
            return;
        }
        const i = Math.max(0, Math.min(n - 1, n - 1 + this.hoverI));
        const s = this.h[i];
        const x = i / (n - 1) * 100;
        const y = (119 - Math.min(100, s.total) / 100 * 116) / 120 * 100;
        const de = window.jbLocale && window.jbLocale.getLang() === 'de';
        const t = new Date(s.t).toLocaleTimeString(de ? 'de-DE' : undefined);
        $hov.addClass('on').html(`<i class="jbw-hl" style="left:${x}%"></i><i class="jbw-hp in" style="left:${x}%;top:${y}%"></i>` +
            `<div class="jbw-tip${x > 55 ? ' flip' : ''}" style="left:${x}%"><b>${this.esc(t)}</b>` +
            `<span>${this.esc(this.tr('total'))}<em>${s.total.toFixed(0)} %</em></span>` +
            ['user', 'sys', 'intr'].map(k => `<span class="jbw-sp-${k}"><i class="jbw-sw"></i>${this.esc(this.tr(k))}<em>${s[k].toFixed(0)} %</em></span>`).join('') +
            '</div>');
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
        if (!this.$root) {
            return;
        }
        this.relabel();
        const get = async u => { try { return await this.ajaxCall(u); } catch (e) { return null; } };
        const [time, temp] = await Promise.all([
            get('/api/diagnostics/system/system_time'),
            get('/api/diagnostics/system/system_temperature')
        ]);
        if (time) {
            const la = String(time.loadavg || '').split(/,\s*/).map(v => this.num(v));
            if (la.length === 3 && la[0] !== null) {
                const rel = this.threads ? la[0] / this.threads * 100 : null;
                this.$root.find('[data-m="load"]').attr('class', this.level(rel, 70, 100))
                    .find('b').text(la.map(v => v === null ? '–' : v.toFixed(2)).join(' · '));
            }
        }
        if (Array.isArray(temp)) {
            const all = temp.map(x => ({ v: this.num(x.temperature), cpu: x.type === 'cpu' || x.type === 'amd' })).filter(x => x.v !== null);
            const t = all.filter(x => x.cpu).length ? all.filter(x => x.cpu) : all;
            const $m = this.$root.find('[data-m="temp"]');
            if (t.length) {
                const max = Math.max.apply(null, t.map(x => x.v));
                $m.attr('class', this.level(max, 70, 85)).find('b').text(max.toFixed(0) + ' °C');
            } else {
                $m.attr('class', 'none');
            }
        }
    }
}

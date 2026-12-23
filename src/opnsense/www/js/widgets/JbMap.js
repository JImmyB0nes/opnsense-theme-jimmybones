import { W, H, C, P } from './jb-world.js?v=3065829730';
import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Firewall Map',
    live: 'Live',
    all: 'Alle',
    block: 'Blockiert',
    pass: 'Erlaubt',
    out: 'Ausgehend',
    in: 'Eingehend',
    both: 'Beide Richtungen',
    flagged: 'Auch blockiert',
    home: 'Dein Standort',
    countries: '{n} Länder',
    events: '{n} Ereignisse',
    flows: '{n} Verbindungen',
    hosts: '{n} Hosts',
    ports: 'Ports',
    top: 'Top-Länder',
    span: 'Letzte {n} Log-Einträge · {t}',
    liveFoot: '{n} aktive Verbindungen · {f} markiert · {t}',
    noGeo: 'Für die Karte braucht OPNsense GeoIP-Daten. Trage unter Firewall → Aliase → GeoIP-Einstellungen eine Quelle ein.',
    geoLink: 'GeoIP einrichten',
    empty: 'Noch keine öffentlichen Adressen im Firewall-Log.',
    noFlows: 'Gerade keine Verbindungen ins Internet.',
    error: 'Kartendaten sind nicht verfügbar.',
    unknown: '{n} ohne Land',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    reset: 'Ansicht zurücksetzen',
    wheel: 'Strg + Mausrad zum Zoomen'
};

const ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>'
};

export default class JbMap extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 120000;
        this.retryLimit = 0;
        this.tickTimeout = 30;
        this.data = null;
        this.filter = 'live';
        this.hot = null;
        this.names = null;
        this.view = { k: 1, x: 0, y: 0 };
    }

    getGridOptions() {
        return { sizeToContent: 640 };
    }

    lang() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    tr(key, vars = {}) {
        let s = (this.lang() && DE[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    fmt(n) {
        return Math.round(n).toLocaleString(this.lang() ? 'de-DE' : undefined);
    }

    size(b) {
        const u = ['B', 'KB', 'MB', 'GB', 'TB'];
        let i = 0;
        while (b >= 1024 && i < u.length - 1) {
            b /= 1024;
            i++;
        }
        return (i ? b.toLocaleString(this.lang() ? 'de-DE' : undefined, { maximumFractionDigits: b < 10 ? 1 : 0 }) : Math.round(b)) + ' ' + u[i];
    }

    name(cc) {
        const de = this.lang();
        try {
            if (!this.names || this.names.lang !== de) {
                this.names = { lang: de, dn: new Intl.DisplayNames([de ? 'de' : 'en'], { type: 'region' }) };
            }
            return this.names.dn.of(cc) || cc;
        } catch (e) {
            return cc;
        }
    }

    relabel() {
        this.$root.find('[data-tr]').each((i, e) => { e.textContent = this.tr(e.getAttribute('data-tr')); });
        this.$root.find('[data-tt]').each((i, e) => { e.setAttribute('title', this.tr(e.getAttribute('data-tt'))); });
    }

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=680493399">');
        }
        const pick = k => `<button type="button" class="jbw-chip jbw-pick${k === this.filter ? ' on' : ''}" data-f="${k}">${k === 'live' ? '<i class="jbw-livedot"></i>' : ''}<span data-tr="${k}">${this.esc(this.tr(k))}</span></button>`;
        const zb = (z, i) => `<button type="button" data-z="${z}" data-tt="${z === 'in' ? 'zoomIn' : z === 'out' ? 'zoomOut' : 'reset'}" title="">${ICON[i]}</button>`;
        const shapes = Object.keys(P).map(cc => `<path data-cc="${cc}" d="${P[cc]}"/>`).join('');
        this.$root = $('<div class="jbw jbw-map">' +
            '<div class="jbw-head"><span class="jbw-picks">' + pick('live') + pick('block') + pick('pass') + '</span><span class="jbw-sum jbw-msum"></span></div>' +
            `<div class="jbw-world"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="jbw-cam"><g class="jbw-land">${shapes}</g><g class="jbw-arcs"></g><g class="jbw-pins"></g></g></svg>` +
            '<div class="jbw-zoombar">' + zb('in', 'plus') + zb('out', 'minus') + zb('reset', 'reset') + '</div>' +
            '<div class="jbw-mlegend"></div><div class="jbw-vtip jbw-mtip"></div><div class="jbw-mnote"></div></div>' +
            '<div class="jbw-mtop"></div><div class="jbw-foot"><span class="jbw-mspan"></span><span class="jbw-munk"></span></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this).then(p => {
            if (!this.picked && ['live', 'block', 'pass'].includes(p.mapMode) && p.mapMode !== this.filter) {
                this.filter = p.mapMode;
                if (this.data) {
                    this.render();
                }
            }
        });
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw')
            .on('click.jbw', '[data-f]', e => {
                this.filter = $(e.currentTarget).attr('data-f');
                this.picked = true;
                this.render();
            })
            .on('click.jbw', '[data-z]', e => {
                const z = $(e.currentTarget).attr('data-z');
                if (z === 'reset') {
                    this.view = { k: 1, x: 0, y: 0 };
                } else {
                    const h = this.data && this.data.home && C[this.data.home];
                    if (z === 'in' && this.view.k === 1 && h) {
                        this.view = { k: 2, x: W / 2 - h[0] * 2, y: H / 2 - h[1] * 2 };
                    } else {
                        this.zoom(z === 'in' ? 1.6 : 1 / 1.6, W / 2, H / 2);
                    }
                }
                this.camera();
            })
            .on('mousedown.jbw touchstart.jbw', '.jbw-world > svg', e => {
                e.stopPropagation();
            })
            .on('wheel.jbw', '.jbw-world > svg', e => {
                const ev = e.originalEvent;
                if (this.view.k <= 1 && (ev.deltaY > 0 || !(ev.ctrlKey || ev.metaKey))) {
                    if (ev.deltaY < 0) {
                        this.wheelHint();
                    }
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                const p = this.point(ev, e.currentTarget);
                this.zoom(ev.deltaY < 0 ? 1.25 : 1 / 1.25, p[0], p[1]);
                this.camera();
            })
            .on('dblclick.jbw', '.jbw-world > svg', e => {
                e.preventDefault();
                const p = this.point(e.originalEvent, e.currentTarget);
                this.zoom(e.shiftKey ? 1 / 1.8 : 1.8, p[0], p[1]);
                this.camera();
            })
            .on('pointerdown.jbw', '.jbw-world > svg', e => {
                e.stopPropagation();
                if (e.button !== undefined && e.button !== 0) {
                    return;
                }
                e.preventDefault();
                if (this.view.k <= 1) {
                    return;
                }
                const box = e.currentTarget.getBoundingClientRect();
                this.drag = { x: e.clientX, y: e.clientY, vx: this.view.x, vy: this.view.y, s: W / box.width, moved: false };
                e.currentTarget.setPointerCapture(e.pointerId);
            })
            .on('pointermove.jbw', '.jbw-world > svg', e => {
                if (!this.drag) {
                    return;
                }
                const dx = (e.clientX - this.drag.x) * this.drag.s;
                const dy = (e.clientY - this.drag.y) * this.drag.s;
                this.drag.moved = this.drag.moved || Math.abs(dx) + Math.abs(dy) > 3;
                if (this.drag.moved) {
                    this.$root.find('.jbw-world').addClass('dragging');
                    this.tip(null);
                }
                this.view.x = this.drag.vx + dx;
                this.view.y = this.drag.vy + dy;
                this.camera();
            })
            .on('pointerup.jbw pointercancel.jbw', '.jbw-world > svg', () => {
                this.drag = null;
                this.$root.find('.jbw-world').removeClass('dragging');
            })
            .on('mousemove.jbw', '.jbw-land path, .jbw-mrow, .jbw-arc', e => {
                if (this.drag && this.drag.moved) {
                    return;
                }
                const cc = $(e.currentTarget).attr('data-cc');
                this.hot = cc;
                this.tip(cc, e);
            })
            .on('mouseleave.jbw', '.jbw-world, .jbw-mtop', () => {
                this.hot = null;
                this.tip(null);
            });
        this.camera();
    }

    wheelHint() {
        const $w = this.$root.find('.jbw-world');
        let $h = $w.find('.jbw-whint');
        if (!$h.length) {
            $h = $('<div class="jbw-whint"></div>').appendTo($w);
        }
        $h.text(this.tr('wheel').replace('Strg', /Mac/.test(navigator.platform) ? '⌘' : 'Strg').replace('Ctrl', /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl')).addClass('on');
        clearTimeout(this.hintT);
        this.hintT = setTimeout(() => $h.removeClass('on'), 1400);
    }

    point(ev, svg) {
        const r = svg.getBoundingClientRect();
        return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H];
    }

    zoom(f, cx, cy) {
        const k = Math.max(1, Math.min(6, this.view.k * f));
        const r = k / this.view.k;
        this.view.x = cx - (cx - this.view.x) * r;
        this.view.y = cy - (cy - this.view.y) * r;
        this.view.k = k;
    }

    camera() {
        const v = this.view;
        if (v.k <= 1) {
            v.k = 1;
            v.x = 0;
            v.y = 0;
        }
        v.x = Math.min(0, Math.max(W - W * v.k, v.x));
        v.y = Math.min(0, Math.max(H - H * v.k, v.y));
        this.$root.find('.jbw-cam').attr('transform', `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) scale(${v.k.toFixed(3)})`);
        this.$root.find('.jbw-world').toggleClass('zoomed', v.k > 1);
        this.pins();
    }

    pins() {
        const k = (1 / this.view.k).toFixed(3);
        this.$root.find('.jbw-pins > g[data-p]').each((i, g) => g.setAttribute('transform', `translate(${g.getAttribute('data-p')}) scale(${k})`));
    }

    async onWidgetTick() {
        this.relabel();
        let d = null;
        try {
            d = await this.ajaxCall('/api/jimmybones/widgets/geomap');
        } catch (e) {
            d = null;
        }
        if (d && typeof d === 'object' && d.countries) {
            this.data = d;
        } else if (!this.data) {
            this.$root.find('.jbw-mnote').html(`<div class="jbw-mnote-in"><span>${this.esc(this.tr('error'))}</span></div>`).addClass('on');
            return;
        }
        this.render();
    }

    rows() {
        const d = this.data;
        if (this.filter === 'live') {
            const f = d.flows || {};
            return Object.keys(f).map(cc => ({ cc: cc, c: f[cc], v: (f[cc].out || 0) + (f[cc].in || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v || b.c.bytes - a.c.bytes);
        }
        return Object.keys(d.countries).map(cc => ({ cc: cc, c: d.countries[cc], v: d.countries[cc][this.filter] || 0 })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    }

    way(c) {
        const o = c.out || 0;
        const i = c.in || 0;
        if (o && i && Math.min(o, i) / Math.max(o, i) > 0.35) {
            return 'both';
        }
        return i > o ? 'in' : 'out';
    }

    arc(a, b) {
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const dist = Math.sqrt(dx * dx + dy * dy);
        const mx = (a[0] + b[0]) / 2;
        const my = (a[1] + b[1]) / 2 - dist * 0.28;
        return `M${a[0]} ${a[1]}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0]} ${b[1]}`;
    }

    legend(live) {
        const item = (cls, key) => `<span><i class="jbw-lg ${cls}"></i>${this.esc(this.tr(key))}</span>`;
        if (live) {
            return item('out', 'out') + item('in', 'in') + item('both', 'both') + item('flag', 'flagged');
        }
        return `<span class="jbw-lgscale ${this.filter}"><em>1</em><i></i><em>${this.esc(this.fmt(this.max || 1))}</em></span>`;
    }

    render() {
        const d = this.data;
        const live = this.filter === 'live';
        this.$root.find('[data-f]').each((i, b) => $(b).toggleClass('on', $(b).attr('data-f') === this.filter));
        if (!d) {
            return;
        }
        const $note = this.$root.find('.jbw-mnote');
        const list = this.rows();
        this.max = list.length ? list[0].v : 1;
        if (!d.geoip) {
            $note.addClass('on').html(`<div class="jbw-mnote-in"><span>${this.esc(this.tr('noGeo'))}</span>` +
                `<a class="jbw-chip jbw-pick on" href="/ui/firewall/alias">${this.esc(this.tr('geoLink'))}</a></div>`);
        } else if (!list.length) {
            $note.addClass('on').html(`<div class="jbw-mnote-in"><span>${this.esc(this.tr(live ? 'noFlows' : 'empty'))}</span></div>`);
        } else {
            $note.removeClass('on').empty();
        }
        const tone = live ? 'live' : this.filter;
        this.$root.find('.jbw-world').removeClass('live block pass').addClass(tone);
        const lvl = {};
        list.forEach(x => { lvl[x.cc] = Math.max(0.12, Math.log(1 + x.v) / Math.log(1 + this.max)); });
        this.$root.find('.jbw-land path').each((i, p) => {
            const cc = p.getAttribute('data-cc');
            const cls = [];
            if (lvl[cc]) {
                cls.push('on');
                p.style.setProperty('--i', (live ? 0.1 + lvl[cc] * 0.25 : lvl[cc]).toFixed(3));
            } else {
                p.style.removeProperty('--i');
            }
            if (d.home === cc) {
                cls.push('home');
            }
            p.setAttribute('class', cls.join(' '));
        });
        const blocked = d.countries || {};
        const home = d.home && C[d.home] ? C[d.home] : null;
        let arcs = '';
        let pins = '';
        let flagged = 0;
        if (live) {
            list.slice(0, 30).forEach((x, i) => {
                const pt = C[x.cc];
                if (!pt) {
                    return;
                }
                const w = this.way(x.c);
                const flag = blocked[x.cc] && blocked[x.cc].block > 0;
                if (flag) {
                    flagged++;
                }
                const sw = (0.8 + 2.4 * lvl[x.cc]).toFixed(2);
                if (home && x.cc !== d.home) {
                    const path = w === 'in' ? this.arc(pt, home) : this.arc(home, pt);
                    arcs += `<g class="jbw-arc ${w}" data-cc="${x.cc}"><path class="b" d="${path}" style="stroke-width:${sw}"/>` +
                        `<path class="run" pathLength="100" d="${path}" style="animation-delay:-${(i * 0.37 % 3).toFixed(2)}s;animation-duration:${(3.6 - lvl[x.cc] * 1.6).toFixed(2)}s"/>` +
                        `<path class="hit" d="${path}"/></g>`;
                }
                pins += `<g class="jbw-pin ${w}${flag ? ' flag' : ''}" data-p="${pt[0]} ${pt[1]}">` +
                    (flag ? '<circle class="f" r="7"/>' : '') + `<circle class="c" r="${(2.2 + 1.8 * lvl[x.cc]).toFixed(1)}"/></g>`;
            });
        } else {
            pins = list.slice(0, 5).filter(x => C[x.cc]).map((x, i) =>
                `<g class="jbw-pin ${this.filter}" data-p="${C[x.cc][0]} ${C[x.cc][1]}"><circle class="r" r="${(7 + 5 * lvl[x.cc]).toFixed(1)}" style="animation-delay:${i * 0.4}s"/><circle class="c" r="3.2"/></g>`).join('');
        }
        if (home) {
            pins += `<g class="jbw-home" data-p="${home[0]} ${home[1]}"><circle class="h" r="9"/><path d="M-4.2 0.6 0-3.4 4.2 0.6M-2.9-0.6V3.6H2.9V-0.6"/></g>`;
        }
        this.$root.find('.jbw-arcs').html(arcs);
        this.$root.find('.jbw-pins').html(pins);
        this.pins();
        this.$root.find('.jbw-mlegend').html(this.legend(live));
        const total = list.reduce((a, x) => a + x.v, 0);
        this.$root.find('.jbw-msum').text(list.length ? this.tr('countries', { n: list.length }) + ' · ' + this.tr(live ? 'flows' : 'events', { n: this.fmt(total) }) : '');
        this.$root.find('.jbw-mtop').html(list.slice(0, 6).map((x, i) => {
            const w = live ? this.way(x.c) : this.filter;
            let sub;
            if (live) {
                sub = `↑ ${this.fmt(x.c.out || 0)} · ↓ ${this.fmt(x.c.in || 0)} · ${this.size(x.c.bytes || 0)}`;
            } else {
                sub = this.tr('hosts', { n: x.c.hosts || 0 }) + (x.c.ports && x.c.ports.length ? ' · ' + this.tr('ports') + ' ' + x.c.ports.join(', ') : '');
            }
            const flag = live && blocked[x.cc] && blocked[x.cc].block > 0;
            return `<div class="jbw-row jbw-mrow" data-cc="${x.cc}"><span class="jbw-no">${i + 1}</span>` +
                `<div class="jbw-main"><span class="jbw-name"><span class="jbw-cc">${this.esc(x.cc)}</span>${this.esc(this.name(x.cc))}` +
                (flag ? `<i class="jbw-flagdot" title="${this.esc(this.tr('flagged'))}"></i>` : '') + '</span>' +
                `<span class="jbw-sub">${this.esc(sub)}</span></div>` +
                `<div class="jbw-side"><b>${this.fmt(x.v)}</b></div>` +
                `<span class="jbw-bar ${w}"><i style="width:${(x.v / this.max * 100).toFixed(1)}%"></i></span></div>`;
        }).join(''));
        const st = d.stats || {};
        const when = d.time ? new Date(d.time * 1000).toLocaleTimeString(this.lang() ? 'de-DE' : undefined, { hour: '2-digit', minute: '2-digit' }) : '';
        if (live) {
            this.$root.find('.jbw-mspan').text(this.tr('liveFoot', { n: this.fmt(st.flows || 0), f: flagged, t: when }));
            this.$root.find('.jbw-munk').text('');
        } else {
            this.$root.find('.jbw-mspan').text(st.rows ? this.tr('span', { n: this.fmt(st.rows), t: when }) : '');
            this.$root.find('.jbw-munk').text(st.unknown ? this.tr('unknown', { n: this.fmt(st.unknown) }) : '');
        }
        if (this.hot) {
            this.tip(this.hot);
        }
    }

    tip(cc, e) {
        const $t = this.$root.find('.jbw-mtip');
        this.$root.find('.hot').removeClass('hot');
        if (!cc) {
            $t.removeClass('on');
            return;
        }
        this.$root.find(`.jbw-land path[data-cc="${cc}"], .jbw-mrow[data-cc="${cc}"], .jbw-arc[data-cc="${cc}"]`).addClass('hot');
        const d = this.data || {};
        const c = (d.countries || {})[cc];
        const f = (d.flows || {})[cc];
        const line = (cls, key, v) => `<span><i class="jbw-sw ${cls}"></i>${this.esc(this.tr(key))}<em>${v}</em></span>`;
        let html = `<b>${this.esc(this.name(cc))}${d.home === cc ? ' · ' + this.esc(this.tr('home')) : ''}</b>`;
        if (this.filter === 'live' && f) {
            html += line('out', 'out', this.fmt(f.out || 0)) + line('in', 'in', this.fmt(f.in || 0)) +
                (f.remotes || []).map(r => `<span class="ip">${r[3] === 'in' ? '↓' : '↑'} ${this.esc(r[0])}<em>${this.esc(this.size(r[2]))}</em></span>`).join('');
            if (c && c.block) {
                html += line('bad', 'block', this.fmt(c.block));
            }
        } else if (c) {
            html += line('bad', 'block', this.fmt(c.block)) + line('ok', 'pass', this.fmt(c.pass)) +
                (c.ips || []).map(ip => `<span class="ip">${this.esc(ip[0])}<em>${this.fmt(ip[1])}</em></span>`).join('');
        }
        $t.html(html).addClass('on');
        const box = this.$root.find('.jbw-world')[0].getBoundingClientRect();
        let x;
        let y;
        if (e && e.clientX && !$(e.currentTarget).is('.jbw-mrow')) {
            x = e.clientX - box.left;
            y = e.clientY - box.top;
        } else if (C[cc]) {
            const v = this.view;
            x = (C[cc][0] * v.k + v.x) / W * box.width;
            y = (C[cc][1] * v.k + v.y) / H * box.height;
        } else {
            x = box.width / 2;
            y = box.height / 2;
        }
        const w = $t.outerWidth() || 160;
        x = Math.max(w / 2 + 4, Math.min(box.width - w / 2 - 4, x));
        y = Math.max(4, Math.min(box.height - 4, y));
        $t.css({ left: x + 'px', top: Math.max(y - 10, 4) + 'px' }).toggleClass('below', y < 110);
    }
}

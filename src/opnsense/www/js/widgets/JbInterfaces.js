import JbBase from './jb-base.js?v=3185302058';
import { rate as jbRate } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Schnittstellen',
    ports: '{n} von {t} Ports verbunden',
    error: 'Schnittstellendaten sind nicht verfügbar.',
    noLink: 'kein Link',
    up: 'aktiv',
    off: 'deaktiviert',
    free: 'nicht zugewiesen',
    errors: 'Fehler',
    errorsNew: '{n} neue Fehler',
    noIp: 'keine IP-Adresse',
    speed: 'Geschwindigkeit',
    media: 'Medium',
    port: 'Port',
    used: 'Zuweisung',
    load: 'Auslastung',
    drops: 'Verworfen',
    collisions: 'Kollisionen',
    vlan: 'VLAN {n}',
    received: 'Empfangen',
    sent: 'Gesendet'
};

const VIRTUAL = /^(lo|enc|pflog|pfsync|gif|gre|stf|tun|tap|ovpnc|ovpns|wg|bridge|lagg|vlan|qinq|pppoe|ppp|l2tp|pptp|ng|ipsec|ipfw|vxlan|epair|zt|tailscale|carp|plip)\d|_(vlan|wlan|stf)|\./;
const HISTORY = 40;

export default class JbInterfaces extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 3;
        this.ifs = null;
        this.last = {};
        this.rates = {};
        this.hist = {};
        this.errs = {};
        this.next = 0;
    }

    getGridOptions() {
        return { sizeToContent: 640 };
    }

    getMarkup() {
        return this.frame('jbw-ifc', '<div class="jbw-head"><span class="jbw-pill jbw-ifsum"></span></div><div class="jbw-panel" hidden></div>' +
            '<div class="jbw-iflist"><div class="jbw-empty">…</div></div><div class="jbw-tip jbw-xtip"></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('mouseenter.jbw', '.jbw-port, .jbw-ifrow', e => this.tip(e.currentTarget))
            .on('mouseleave.jbw', '.jbw-port, .jbw-ifrow', () => {
                this.hot = null;
                this.$root.find('.jbw-xtip').removeClass('on');
                this.$root.find('.jbw-port.hot, .jbw-ifrow.hot').removeClass('hot');
            });
    }

    async onWidgetTick() {
        const now = Date.now();
        const jobs = [this.fetchQuiet('/api/diagnostics/traffic/interface')];
        if (now >= this.next) {
            jobs.push(this.fetchQuiet('/api/interfaces/overview/interfaces_info/1'));
        }
        const [traffic, info] = await Promise.all(jobs);
        if (this.closed) {
            return;
        }
        if (info && Array.isArray(info.rows)) {
            this.next = now + 30000;
            this.take(info.rows);
        }
        this.measure(traffic);
        if (!this.ifs) {
            this.note('.jbw-iflist', this.tr('error'));
            return;
        }
        this.render();
    }

    number(v) {
        const n = parseFloat(v);
        return isFinite(n) ? n : 0;
    }

    speed(row, stats) {
        const m = /(\d+(?:\.\d+)?)\s*(G|Gbase|base)/i.exec(row.media || '');
        if (m) {
            return parseFloat(m[1]) * (/^g/i.test(m[2]) ? 1e9 : 1e6);
        }
        return this.number(stats['line rate']);
    }

    take(rows) {
        this.ifs = rows.filter(r => r && r.device).map(r => {
            const st = r.statistics && typeof r.statistics === 'object' ? r.statistics : {};
            const physical = r.is_physical !== false && !r.vlan && !VIRTUAL.test(r.device);
            const errors = this.number(st['input errors']) + this.number(st['output errors']);
            const seen = this.errs[r.device];
            if (!seen || errors < seen.first) {
                this.errs[r.device] = { first: errors, now: errors };
            } else {
                seen.now = errors;
            }
            const link = r.status === 'up' || r.status === 'active' || r.status === 'running';
            const v6 = (Array.isArray(r.ipv6) ? r.ipv6 : []).map(a => a.ipaddr).filter(a => a && !/^fe[89ab]/i.test(a));
            const v4 = (Array.isArray(r.ipv4) ? r.ipv4 : []).map(a => a.ipaddr).filter(Boolean);
            return { dev: r.device, id: r.identifier || '', name: r.identifier ? r.description || r.identifier : '', physical, link,
                enabled: r.identifier ? r.enabled !== false : true, media: r.media || '', bps: link ? this.speed(r, st) : 0, vlan: r.vlan_tag || '',
                parent: r.vlan && r.vlan.parent ? r.vlan.parent : '', members: Object.keys(r.members || r.laggport || {}), v4: r.addr4 || v4[0] || '', v6: r.addr6 || v6[0] || '',
                errors, drops: this.number(st['input queue drops']) + this.number(st['send queue drops']), collisions: this.number(st.collisions),
                rx: this.number(st['bytes received']), tx: this.number(st['bytes transmitted']) };
        });
    }

    measure(d) {
        const ifs = d && d.interfaces;
        const now = d ? parseFloat(d.time) : NaN;
        if (!ifs || !isFinite(now)) {
            return;
        }
        Object.keys(ifs).forEach(k => {
            const it = ifs[k] || {};
            const rx = parseFloat(it['bytes received']);
            const tx = parseFloat(it['bytes transmitted']);
            if (!isFinite(rx) || !isFinite(tx)) {
                return;
            }
            const p = this.last[k];
            if (p && now > p.t && now - p.t < 120 && rx >= p.rx && tx >= p.tx) {
                const r = [(rx - p.rx) * 8 / (now - p.t), (tx - p.tx) * 8 / (now - p.t)];
                this.rates[k] = r;
                const h = this.hist[k] || (this.hist[k] = []);
                h.push(r);
                if (h.length > HISTORY) {
                    h.shift();
                }
            } else if (p) {
                delete this.rates[k];
                delete this.hist[k];
            }
            this.last[k] = { t: now, rx, tx };
        });
    }

    fast(bps) {
        if (!bps) {
            return '';
        }
        const f = (v, u) => v.toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }) + ' ' + u;
        return bps >= 1e9 ? f(bps / 1e9, 'Gbit/s') : f(bps / 1e6, 'Mbit/s');
    }

    tier(p) {
        return !p.link ? 'off' : p.bps >= 2.5e9 ? 'multi' : p.bps >= 1e9 ? 'giga' : p.bps ? 'slow' : 'giga';
    }

    spark(id) {
        const h = this.hist[id] || [];
        if (h.length < 2) {
            return '';
        }
        const max = Math.max(1, ...h.map(p => Math.max(p[0], p[1])));
        const line = i => h.map((p, n) => `${n ? 'L' : 'M'}${(100 - (h.length - 1 - n) * 100 / (HISTORY - 1)).toFixed(1)} ${(23 - p[i] / max * 21).toFixed(1)}`).join('');
        return `<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path class="i" d="${line(0)}"/><path class="o" d="${line(1)}"/></svg>`;
    }

    render() {
        const ports = this.ifs.filter(p => p.physical).sort((a, b) => a.dev.localeCompare(b.dev, 'en', { numeric: true }));
        const up = ports.filter(p => p.link).length;
        this.$root.find('.jbw-ifsum').attr('class', 'jbw-pill jbw-ifsum' + (up ? '' : ' off')).text(ports.length ? this.tr('ports', { n: up, t: ports.length }) : '');
        const assigned = this.ifs.filter(p => p.id && !/^lo\d/.test(p.dev));
        const uses = dev => assigned.filter(a => a.dev === dev || a.parent === dev || a.members.includes(dev)).map(a => a.name);
        this.uses = uses;
        const busy = p => assigned.some(a => (a.dev === p.dev || a.parent === p.dev) && (this.rates[a.id] || [0, 0]).some(v => v > 1000));
        this.$root.find('.jbw-panel').prop('hidden', !ports.length).html(ports.map(p => {
            const names = uses(p.dev);
            return `<div class="jbw-port ${this.tier(p)}${busy(p) ? ' busy' : ''}${this.hot === 'p:' + p.dev ? ' hot' : ''}" data-h="p:${this.esc(p.dev)}">` +
                '<svg viewBox="0 0 44 38" aria-hidden="true"><rect class="shell" x="1" y="1" width="42" height="36" rx="5"/><path class="jack" d="M8 31V14h6V9h16v5h6v17z"/>' +
                '<path class="pins" d="M14 31v-6M18 31v-6M22 31v-6M26 31v-6M30 31v-6"/><rect class="led a" x="5" y="4.5" width="6" height="3.5" rx="1"/><rect class="led b" x="33" y="4.5" width="6" height="3.5" rx="1"/></svg>' +
                `<b>${this.esc(names[0] || p.dev)}${names.length > 1 ? ` +${names.length - 1}` : ''}</b><small>${this.esc(p.link ? this.fast(p.bps) || this.tr('up') : this.tr('noLink'))}</small></div>`;
        }).join(''));
        this.$root.find('.jbw-iflist').html(assigned.map(p => {
            const r = this.rates[p.id];
            const e = this.errs[p.dev] || { first: 0, now: 0 };
            const fresh = e.now - e.first;
            const state = !p.enabled ? 'off' : !p.link ? 'bad' : fresh > 0 ? 'warn' : 'ok';
            const sub = [p.dev, p.vlan ? this.tr('vlan', { n: p.vlan }) : '', p.v4 || p.v6 || this.tr('noIp')].filter(Boolean).join(' · ');
            const flag = !p.enabled ? `<span class="jbw-pill off">${this.t('off')}</span>` : !p.link ? `<span class="jbw-pill bad">${this.t('noLink')}</span>` :
                fresh > 0 ? `<span class="jbw-pill warn">${this.t('errorsNew', { n: this.count(fresh) })}</span>` : '';
            return `<div class="jbw-ifrow${this.hot === 'i:' + p.id ? ' hot' : ''}" data-h="i:${this.esc(p.id)}"><span class="jbw-dot ${state === 'off' ? '' : state}"></span>` +
                `<div class="jbw-main"><span class="jbw-name">${this.esc(p.name)}</span><span class="jbw-sub">${this.esc(sub)}</span></div>` +
                (flag || `<div class="jbw-ifsp">${this.spark(p.id)}</div>`) +
                `<div class="jbw-side"><span class="jbw-down">▼ ${this.esc(r ? jbRate(r[0], this.prefs) : '–')}</span><span class="jbw-up">▲ ${this.esc(r ? jbRate(r[1], this.prefs) : '–')}</span></div></div>`;
        }).join('') || `<div class="jbw-empty">${this.t('error')}</div>`);
        if (this.hot) {
            const el = this.$root.find('[data-h]').get().find(x => x.dataset.h === this.hot);
            if (el) {
                this.tip(el);
            }
        }
    }

    tip(el) {
        const h = el.dataset.h;
        const port = h.startsWith('p:');
        const p = this.ifs.find(x => (port ? x.dev : x.id) === h.slice(2));
        if (!p) {
            return;
        }
        this.hot = h;
        $(el).addClass('hot');
        const line = (k, v) => (v ? `<span>${this.t(k)}<em>${this.esc(v)}</em></span>` : '');
        const names = this.uses(p.dev);
        const r = this.rates[p.id];
        const load = r && p.bps ? Math.max(r[0], r[1]) / p.bps * 100 : null;
        const $t = this.$root.find('.jbw-xtip');
        $t.html(`<b>${this.esc(port ? p.dev : p.name)}</b>` + (port ? line('used', names.join(', ') || this.tr('free')) : line('port', p.dev)) +
            line('speed', p.link ? this.fast(p.bps) : this.tr('noLink')) + (p.link ? line('media', p.media) : '') +
            (port ? '' : line('IPv4', p.v4) + line('IPv6', p.v6)) +
            (load === null ? '' : line('load', load.toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }) + ' %')) +
            line('received', this.bytes(p.rx)) + line('sent', this.bytes(p.tx)) + line('errors', this.count(p.errors)) +
            (p.drops ? line('drops', this.count(p.drops)) : '') + (p.collisions ? line('collisions', this.count(p.collisions)) : ''));
        this.place($t, el, true);
    }
}

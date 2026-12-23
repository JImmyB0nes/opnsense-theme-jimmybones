import JbBase from './jb-base.js?v=3185302058';

const EN = {
    search: 'Search name, IP, MAC or vendor',
    all: 'All',
    online: 'Online',
    offline: 'Offline',
    shown: '{n} devices',
    shownOne: '1 device',
    pick: 'Select a device to see its usage, connections, blocked access and DNS queries.',
    back: 'All devices',
    refresh: 'Refresh',
    unknown: 'Unknown device',
    none: 'No matching device.',
    listError: 'The device list is not available.',
    learn: 'No devices recorded yet. The list fills up as soon as devices use the network.',
    error: 'The data of this device is not available.',
    gone: 'This device is not known to the firewall.',
    loading: 'Loading …',
    rename: 'Rename',
    renameHint: 'Own name, for example Living room TV',
    save: 'Save',
    cancel: 'Cancel',
    saveError: 'The name could not be saved.',
    ips: 'Addresses',
    mac: 'MAC address',
    vendor: 'Vendor',
    intf: 'Network',
    first: 'First seen',
    last: 'Last seen',
    lease: 'DHCP lease',
    leaseUntil: 'until {t}',
    leaseFixed: 'reserved',
    leaseForever: 'unlimited',
    host: 'Reported name',
    usage: 'Data usage',
    today: 'Today',
    month: '30 days',
    down: 'Download',
    up: 'Upload',
    total: 'Total',
    usageOff: 'NetFlow is turned off, so there is no usage per device.',
    usageSetup: 'Set up NetFlow',
    usageNone: 'No traffic recorded in this period.',
    states: 'Connections now',
    statesSum: '{n} connections to {p} remote hosts',
    statesNone: 'No open connections.',
    inbound: 'incoming',
    outbound: 'outgoing',
    both: 'both ways',
    blocks: 'Blocked access',
    blocksSum: '{n} blocked since {t}',
    blocksNone: 'Nothing blocked in the firewall log since {t}.',
    blocksEmpty: 'The firewall log is empty.',
    toward: 'to {ip}',
    from: 'from {ip}',
    dns: 'DNS queries, 24 hours',
    dnsOff: 'The Unbound DNS statistics are turned off.',
    dnsSetup: 'Open Unbound DNS',
    dnsNone: 'No DNS queries in the last 24 hours.',
    queries: 'Queries',
    allowed: 'Allowed',
    blocked: 'Blocked',
    top: 'Most queried',
    denied: 'Blocked domains',
    failed: 'This part could not be loaded.'
};

const DE = {
    search: 'Name, IP, MAC oder Hersteller suchen',
    all: 'Alle',
    online: 'Online',
    offline: 'Offline',
    shown: '{n} Geräte',
    shownOne: '1 Gerät',
    pick: 'Wähle ein Gerät, um Verbrauch, Verbindungen, geblockte Zugriffe und DNS-Anfragen zu sehen.',
    back: 'Alle Geräte',
    refresh: 'Aktualisieren',
    unknown: 'Unbekanntes Gerät',
    none: 'Kein passendes Gerät.',
    listError: 'Die Geräteliste ist nicht verfügbar.',
    learn: 'Noch keine Geräte erfasst. Die Liste füllt sich, sobald Geräte das Netzwerk benutzen.',
    error: 'Die Daten dieses Geräts sind nicht verfügbar.',
    gone: 'Dieses Gerät ist der Firewall nicht bekannt.',
    loading: 'Lädt …',
    rename: 'Umbenennen',
    renameHint: 'Eigener Name, zum Beispiel Fernseher Wohnzimmer',
    save: 'Speichern',
    cancel: 'Abbrechen',
    saveError: 'Der Name konnte nicht gespeichert werden.',
    ips: 'Adressen',
    mac: 'MAC-Adresse',
    vendor: 'Hersteller',
    intf: 'Netzwerk',
    first: 'Zuerst gesehen',
    last: 'Zuletzt gesehen',
    lease: 'DHCP-Lease',
    leaseUntil: 'bis {t}',
    leaseFixed: 'reserviert',
    leaseForever: 'unbegrenzt',
    host: 'Gemeldeter Name',
    usage: 'Datenverbrauch',
    today: 'Heute',
    month: '30 Tage',
    down: 'Download',
    up: 'Upload',
    total: 'Gesamt',
    usageOff: 'NetFlow ist ausgeschaltet, deshalb gibt es keinen Verbrauch pro Gerät.',
    usageSetup: 'NetFlow einrichten',
    usageNone: 'Kein Datenverkehr in diesem Zeitraum aufgezeichnet.',
    states: 'Verbindungen jetzt',
    statesSum: '{n} Verbindungen zu {p} Gegenstellen',
    statesNone: 'Keine offenen Verbindungen.',
    inbound: 'eingehend',
    outbound: 'ausgehend',
    both: 'beide Richtungen',
    blocks: 'Geblockte Zugriffe',
    blocksSum: '{n} geblockt seit {t}',
    blocksNone: 'Seit {t} wurde laut Firewall-Protokoll nichts geblockt.',
    blocksEmpty: 'Das Firewall-Protokoll ist leer.',
    toward: 'zu {ip}',
    from: 'von {ip}',
    dns: 'DNS-Anfragen, 24 Stunden',
    dnsOff: 'Die Statistik von Unbound DNS ist ausgeschaltet.',
    dnsSetup: 'Unbound DNS öffnen',
    dnsNone: 'Keine DNS-Anfragen in den letzten 24 Stunden.',
    queries: 'Anfragen',
    allowed: 'Erlaubt',
    blocked: 'Geblockt',
    top: 'Am häufigsten angefragt',
    denied: 'Geblockte Domains',
    failed: 'Dieser Teil konnte nicht geladen werden.'
};

const FILTERS = ['all', 'online', 'offline'];
const PERIODS = ['today', 'month'];

export default class DevicePage extends JbBase {
    constructor() {
        super(DE);
        this.setTranslations(EN);
        this.setId('device');
        this.timeoutPeriod = 90000;
        this.list = null;
        this.filter = this.recall('jb-device-filter', FILTERS, 'all');
        this.period = this.recall('jb-device-period', PERIODS, 'month');
        this.key = '';
        this.editing = false;
    }

    async start(host) {
        $(host).append(this.frame('jbw-devpage', '<div class="jbw-devside"><input type="search" class="jbw-devfind" autocomplete="off" spellcheck="false">' +
            '<div class="jbw-devbar"><span class="jbw-devpicks"></span><span class="jbw-sum"></span></div><div class="jbw-devlist"></div></div>' +
            '<div class="jbw-devmain"></div><div class="jbw-tip jbw-xtip"></div>'));
        this.label();
        document.addEventListener('jb-locale', () => {
            this.label();
            this.renderList();
            if (this.data && !this.editing) {
                this.render();
            }
        });
        this.$root.on('input', '.jbw-devfind', () => this.renderList())
            .on('click', '.jbw-devpicks .jbw-pick', e => {
                this.filter = e.currentTarget.dataset.f;
                this.keep('jb-device-filter', this.filter);
                this.renderList();
            })
            .on('click', '.jbw-devperiod .jbw-pick', e => {
                this.period = e.currentTarget.dataset.p;
                this.keep('jb-device-period', this.period);
                this.$root.find('.jbw-devusage').html(this.usage());
            })
            .on('click', '.jbw-devre', () => {
                this.loadList();
                this.open();
            })
            .on('click', '.jbw-devedit', () => this.edit(true))
            .on('click', '.jbw-devno', () => this.edit(false))
            .on('submit', '.jbw-devform', e => {
                e.preventDefault();
                this.saveName();
            })
            .on('keydown', '.jbw-devform input', e => {
                if (e.key === 'Escape') {
                    this.edit(false);
                }
            })
            .on('mouseenter', '.jbw-usgcol', e => this.tip(e.currentTarget))
            .on('mouseleave', '.jbw-usgcol', () => this.$root.find('.jbw-xtip').removeClass('on'));
        $(window).on('hashchange', () => this.route());
        this.renderList();
        const listed = this.loadList();
        this.route();
        await listed;
    }

    label() {
        this.$root.find('.jbw-devfind').attr({ placeholder: this.tr('search'), 'aria-label': this.tr('search') });
        this.$root.find('.jbw-devpicks').html(this.picks('f', FILTERS));
    }

    route() {
        let key = '';
        try {
            key = decodeURIComponent(window.location.hash.replace(/^#/, '')).toLowerCase();
        } catch (e) {
            key = '';
        }
        this.key = /^[0-9a-f:.]{3,45}$/.test(key) ? key : '';
        this.data = null;
        this.editing = false;
        this.$root.toggleClass('has', !!this.key);
        this.renderList();
        this.open();
    }

    async loadList() {
        const d = await this.fetchQuiet('/api/jimmybones/device/list');
        this.list = d && Array.isArray(d.devices) ? d.devices : this.list || false;
        this.now = d && d.now ? d.now : Date.now() / 1000;
        this.renderList();
    }

    name(r) {
        return r.label || r.name || r.vendor || this.tr('unknown');
    }

    order(ip) {
        return /^\d+(\.\d+){3}$/.test(ip) ? ip.split('.').reduce((a, b) => a * 256 + +b, 0) : Infinity;
    }

    renderList() {
        this.$root.find('.jbw-devpicks .jbw-pick').each((i, b) => { $(b).toggleClass('on', b.dataset.f === this.filter); });
        const $list = this.$root.find('.jbw-devlist');
        const $sum = this.$root.find('.jbw-sum').text('');
        if (!this.list) {
            $list.html(`<div class="jbw-empty">${this.list === false ? this.t('listError') : this.t('loading')}</div>`);
            return;
        }
        const want = String(this.$root.find('.jbw-devfind').val() || '').trim().toLowerCase();
        const rows = this.list.filter(r => (this.filter === 'all' || r.online === (this.filter === 'online')) &&
            (!want || [r.label, r.name, r.vendor, r.ip, r.ip6, r.mac, r.intf].some(v => String(v || '').toLowerCase().includes(want))));
        rows.sort((a, b) => (b.online - a.online) || (this.order(a.ip) - this.order(b.ip)) || a.mac.localeCompare(b.mac));
        $sum.text(rows.length === 1 ? this.tr('shownOne') : this.tr('shown', { n: this.count(rows.length) }));
        const at = $list.scrollTop();
        $list.html(rows.map(r => `<a class="jbw-devitem${this.key && (this.key === r.mac || this.key === r.ip || this.key === String(r.ip6).toLowerCase()) ? ' on' : ''}" href="#${encodeURIComponent(r.mac)}">` +
            `<span class="jbw-dot ${r.online ? 'ok' : ''}" title="${this.t(r.online ? 'online' : 'offline')}"></span><span class="jbw-main"><span class="jbw-name">${this.esc(this.name(r))}</span>` +
            `<span class="jbw-sub">${this.esc([r.ip || r.ip6, r.intf].filter(Boolean).join(' · ') || r.mac)}</span></span></a>`).join('') || `<div class="jbw-empty">${this.t(this.list.length ? 'none' : 'learn')}</div>`);
        $list.scrollTop(at);
    }

    async open() {
        const $main = this.$root.find('.jbw-devmain');
        const key = this.key;
        if (!key) {
            $main.html(`<div class="jbw-devblank"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="13" height="10" rx="1.5"/><path d="M7 18h5M9.5 14v4"/><rect x="17" y="9" width="5" height="10" rx="1.2"/></svg><p>${this.t('pick')}</p></div>`);
            return;
        }
        if (this.data) {
            this.$root.find('.jbw-devre').prop('disabled', true);
        } else {
            $main.html(`<a class="jbw-devback" href="#">← ${this.t('back')}</a><div class="jbw-empty">${this.t('loading')}</div>`);
        }
        const d = await this.fetchQuiet('/api/jimmybones/device/info?id=' + encodeURIComponent(key));
        if (key !== this.key || this.editing) {
            return;
        }
        if (!d || !d.info) {
            $main.html(`<a class="jbw-devback" href="#">← ${this.t('back')}</a><div class="jbw-empty">${this.t(d && d.error === 'unknown device' ? 'gone' : 'error')}</div>`);
            return;
        }
        this.data = d;
        this.render();
    }

    edit(on) {
        this.editing = on;
        this.head();
        if (on) {
            this.$root.find('.jbw-devform input').trigger('focus').trigger('select');
        }
    }

    async saveName() {
        const i = this.data.info;
        const label = String(this.$root.find('.jbw-devform input').val() || '').trim();
        this.$root.find('.jbw-devform button').prop('disabled', true);
        const r = await this.post('/api/jimmybones/device/rename', { mac: i.mac, label });
        if (!this.data || this.data.info !== i) {
            return;
        }
        if (!r || r.status !== 'ok') {
            this.$root.find('.jbw-devform button').prop('disabled', false);
            this.$root.find('.jbw-deverr').text(this.tr('saveError'));
            return;
        }
        i.label = r.label;
        const row = (this.list || []).find(x => x.mac === i.mac);
        if (row) {
            row.label = r.label;
        }
        this.edit(false);
        this.renderList();
    }

    head() {
        const i = this.data.info;
        const mine = this.editing ? `<form class="jbw-devform"><input type="text" maxlength="64" value="${this.esc(i.label)}" placeholder="${this.t('renameHint')}" aria-label="${this.t('renameHint')}">` +
            `<button type="submit" class="jbw-act">${this.t('save')}</button><button type="button" class="jbw-act jbw-devno">${this.t('cancel')}</button><span class="jbw-deverr"></span></form>` :
            `<h2>${this.esc(i.mac || i.name || i.label ? this.name(i) : i.ip)}</h2>${i.online === null ? '' : `<span class="jbw-pill ${i.online ? '' : 'off'}">${this.t(i.online ? 'online' : 'offline')}</span>`}` +
            `<span class="jbw-devacts">${i.mac ? `<button type="button" class="jbw-act jbw-devedit">${this.t('rename')}</button>` : ''}<button type="button" class="jbw-act jbw-devre">${this.t('refresh')}</button></span>`;
        this.$root.find('.jbw-devhead').html(mine);
    }

    facts() {
        const d = this.data;
        const i = d.info;
        const day = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
        const lease = d.lease && !d.lease.failed ? [d.lease.fixed ? this.tr('leaseFixed') : '', d.lease.expire ? this.tr('leaseUntil', { t: this.date(d.lease.expire * 1000) }) : this.tr('leaseForever')].filter(Boolean).join(', ') : '';
        const rows = [['ips', d.addrs.join('\n')], ['mac', i.mac], ['vendor', i.vendor], ['intf', i.intf], ['host', i.label && i.name ? i.name : ''], ['lease', lease],
            ['first', i.first ? this.date(i.first * 1000, day) : ''], ['last', i.last ? (i.online ? this.tr('online') : this.ago(d.now - i.last)) : '']];
        return rows.filter(r => r[1]).map(r => `<div><small>${this.t(r[0])}</small><span>${this.esc(r[1]).replace(/\n/g, '<br>')}</span></div>`).join('');
    }

    usage() {
        const u = this.data.usage;
        const picks = `<span class="jbw-outpicks jbw-devperiod">${PERIODS.map(k => `<button type="button" class="jbw-chip jbw-pick${k === this.period ? ' on' : ''}" data-p="${k}">${this.t(k)}</button>`).join('')}</span>`;
        if (!u || u.failed) {
            return this.title('usage') + this.empty('failed');
        }
        if (!u.enabled) {
            return this.title('usage') + this.empty('usageOff', '/ui/diagnostics/netflow', 'usageSetup');
        }
        const s = u[this.period];
        const sum = a => a.reduce((x, y) => x + y, 0);
        const down = sum(s.down);
        const up = sum(s.up);
        if (!down && !up) {
            return this.title('usage', picks) + this.empty('usageNone');
        }
        const max = Math.max(1, ...s.slots.map((t, i) => s.down[i] + s.up[i]));
        const every = Math.ceil(s.slots.length / 8);
        const p = v => (v / max * 100).toFixed(2);
        return this.title('usage', picks) + `<div class="jbw-outkpi jbw-devkpi">${this.kpi('down', this.bytes(down), 'dn')}${this.kpi('up', this.bytes(up), 'up')}${this.kpi('total', this.bytes(down + up))}</div>` +
            `<div class="jbw-usgchart"><span class="jbw-usgmax">${this.esc(this.bytes(max))}</span><div class="jbw-cols">` + s.slots.map((t, i) => `<div class="jbw-col jbw-usgcol" data-c="usage" data-i="${i}"><div class="jbw-stack">` +
            `<i class="jbw-tx" style="height:${p(s.up[i])}%"></i><i class="jbw-rx" style="height:${p(s.down[i])}%"></i></div><span>${i % every === 0 ? this.esc(this.slot(s, i)) : ''}</span></div>`).join('') + '</div></div>' +
            `<div class="jbw-legend"><span><i class="jbw-rx"></i>${this.t('down')}</span><span><i class="jbw-tx"></i>${this.t('up')}</span></div>`;
    }

    slot(s, i, long = false) {
        const t = s.slots[i] * 1000;
        const h = { hour: '2-digit', minute: '2-digit' };
        if (s.step === 3600) {
            return long ? this.date(t, h) + ' – ' + this.date(t + 3600000, h) : this.date(t, h);
        }
        return new Date(t).toLocaleDateString(this.locale(), Object.assign({ timeZone: 'UTC', day: '2-digit', month: '2-digit' }, long ? { weekday: 'short' } : {}));
    }

    title(key, extra = '') {
        return `<div class="jbw-devcap"><h3>${this.t(key)}</h3>${extra}</div>`;
    }

    empty(key, href, label) {
        return `<div class="jbw-empty">${this.t(key)}${href ? ` <a class="jbw-devlink" href="${href}">${this.t(label)} →</a>` : ''}</div>`;
    }

    cc(code) {
        let name = code;
        try {
            name = new Intl.DisplayNames([this.de() ? 'de' : 'en'], { type: 'region' }).of(code);
        } catch (e) {
            name = code;
        }
        return code ? `<span class="jbw-cc" title="${this.esc(name)}">${this.esc(code)}</span>` : '';
    }

    states() {
        const s = this.data.states;
        if (!s || s.failed || !s.ok) {
            return this.title('states') + this.empty('failed');
        }
        if (!s.total) {
            return this.title('states') + this.empty('statesNone');
        }
        const max = Math.max(1, ...s.rows.map(r => r.bytes));
        return this.title('states', `<span class="jbw-sum">${this.t('statesSum', { n: this.count(s.total), p: this.count(s.peers) })}</span>`) + '<div class="jbw-dnslist">' + s.rows.map(r => {
            const known = (this.list || []).find(x => x.ip === r.ip || String(x.ip6).toLowerCase() === r.ip);
            const sub = [known ? r.ip : '', this.tr({ out: 'outbound', in: 'inbound', both: 'both' }[r.way]), r.ports.join(', ')].filter(Boolean).join(' · ');
            return `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name">${this.cc(r.cc)}${known ? `<a class="jbw-devlink" href="#${encodeURIComponent(known.mac)}">${this.esc(this.name(known))}</a>` : this.esc(r.ip)}</span><span class="jbw-sub" title="${this.esc(sub)}">${this.esc(sub)}</span></div>` +
                `<div class="jbw-side"><b>${this.esc(this.bytes(r.bytes))}</b><small>${this.esc(this.count(r.n))} ×</small></div><div class="jbw-usgbar"><i class="jbw-rx" style="width:${(r.bytes / max * 100).toFixed(1)}%"></i></div></div>`;
        }).join('') + '</div>';
    }

    blocks() {
        const b = this.data.blocks;
        if (!b || b.failed || !b.ok) {
            return this.title('blocks') + this.empty('failed');
        }
        const since = b.since ? this.date(b.since * 1000) : '';
        if (!b.total) {
            return this.title('blocks') + `<div class="jbw-empty">${since ? this.t('blocksNone', { t: since }) : this.t('blocksEmpty')}</div>`;
        }
        return this.title('blocks', `<span class="jbw-sum">${this.t('blocksSum', { n: this.count(b.total), t: since })}</span>`) + '<div class="jbw-dnslist">' + b.rows.map(r => {
            const port = [r.port, r.proto].filter(Boolean).join('/');
            return `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name">${this.t(r.out ? 'toward' : 'from', { ip: r.ip })}${port ? `<span class="jbw-tag">${this.esc(port)}</span>` : ''}</span><span class="jbw-sub" title="${this.esc(r.rule)}">${this.esc(r.rule)}</span></div>` +
                `<div class="jbw-side"><b>${this.esc(this.count(r.n))} ×</b><small>${r.last ? this.esc(this.ago(this.data.now - r.last)) : ''}</small></div></div>`;
        }).join('') + '</div>';
    }

    dns() {
        const d = this.data.dns;
        if (!d || d.failed) {
            return this.title('dns') + this.empty('failed');
        }
        if (!d.enabled) {
            return this.title('dns') + this.empty('dnsOff', '/ui/unbound/overview', 'dnsSetup');
        }
        if (!d.total) {
            return this.title('dns') + this.empty('dnsNone');
        }
        const max = Math.max(1, ...d.slots.map(s => s[0] + s[1]));
        const list = (key, rows, cls) => (rows.length ? `<div><div class="jbw-ndcap">${this.t(key)}</div><div class="jbw-dnslist">${rows.map(([name, n]) => `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(name)}">${this.esc(name)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.count(n))}</b></div><div class="jbw-usgbar"><i class="${cls}" style="width:${(n / rows[0][1] * 100).toFixed(1)}%"></i></div></div>`).join('')}</div></div>` : '');
        return this.title('dns') + `<div class="jbw-outkpi jbw-devkpi">${this.kpi('queries', this.count(d.total))}${this.kpi('blocked', this.count(d.blocked) + ' (' + this.pct(d.blocked / d.total * 100, 0) + ')', d.blocked ? 'bad' : '')}</div>` +
            `<div class="jbw-usgchart"><span class="jbw-usgmax">${this.esc(this.count(max))}</span><div class="jbw-cols">` + d.slots.map((s, i) => `<div class="jbw-col jbw-usgcol" data-c="dns" data-i="${i}"><div class="jbw-stack">` +
            `<i class="jbw-dno" style="height:${(s[1] / max * 100).toFixed(2)}%"></i><i class="jbw-dok" style="height:${(s[0] / max * 100).toFixed(2)}%"></i></div><span>${i % 4 === 0 ? this.esc(this.date((d.start + d.step * i) * 1000, { hour: '2-digit', minute: '2-digit' })) : ''}</span></div>`).join('') + '</div></div>' +
            `<div class="jbw-devtwo">${list('denied', d.denied, 'jbw-dno')}${list('top', d.top, 'jbw-dok')}</div>`;
    }

    render() {
        this.$root.find('.jbw-xtip').removeClass('on');
        this.$root.find('.jbw-devmain').html(`<a class="jbw-devback" href="#">← ${this.t('back')}</a><div class="jbw-devhead"></div><div class="jbw-devfacts">${this.facts()}</div>` +
            `<div class="jbw-devgrid"><div><section class="jbw-devusage">${this.usage()}</section><section>${this.states()}</section></div><div><section>${this.dns()}</section><section>${this.blocks()}</section></div></div>`);
        this.head();
    }

    tip(el) {
        const i = +el.dataset.i;
        const $t = this.$root.find('.jbw-xtip');
        const row = (cls, key, v) => `<span><i class="jbw-sw ${cls}"></i>${this.t(key)}<em>${this.esc(v)}</em></span>`;
        if (el.dataset.c === 'dns') {
            const d = this.data.dns;
            const h = { hour: '2-digit', minute: '2-digit' };
            const at = (d.start + d.step * i) * 1000;
            $t.html(`<b>${this.esc(this.date(at, h))} – ${this.esc(this.date(at + d.step * 1000, h))}</b>${row('jbw-dok', 'allowed', this.count(d.slots[i][0]))}${row('jbw-dno', 'blocked', this.count(d.slots[i][1]))}`);
        } else {
            const s = this.data.usage[this.period];
            $t.html(`<b>${this.esc(this.slot(s, i, true))}</b>${row('', 'down', this.bytes(s.down[i]))}${row('out', 'up', this.bytes(s.up[i]))}`);
        }
        this.place($t, el);
    }
}

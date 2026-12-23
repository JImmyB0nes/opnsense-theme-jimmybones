import JbBase from './jb-base.js?v=3185302058';

const EN = {
    title: 'Weekly report',
    loading: 'Collecting the data of the week …',
    error: 'The report could not be loaded.',
    refresh: 'Refresh',
    print: 'Print or save as PDF',
    send: 'Send by e-mail',
    sending: 'Sending …',
    setup: 'Set up e-mail',
    sentOk: 'The report has been sent.',
    sentSome: 'Sent, but these recipients were refused: {d}',
    fail: 'The e-mail could not be sent.',
    err_auth: 'The mail server did not accept the user name or password.',
    err_recipient: 'The mail server refused the recipient.',
    err_sender: 'The mail server refused the sender address.',
    err_support: 'The mail server does not support the chosen encryption or login.',
    err_cert: 'The certificate of the mail server is not valid.',
    err_tls: 'The encrypted connection failed. Port and encryption probably do not match.',
    err_connect: 'The mail server cannot be reached.',
    err_busy: 'Another e-mail is being sent right now.',
    err_setup: 'Recipient or mail server is missing in the settings.',
    next: 'Sent by e-mail every {d} at {h}',
    last: 'last sent {t}',
    lastError: 'Last attempt failed: {e}',
    sumOk: 'A quiet week without internet outages.',
    sumOut: 'The internet was down {n} for a total of {d}.',
    sumNone: 'What happened in your network in the last seven full days.',
    sumSince: 'Internet outages are only recorded since {t}.',
    once: 'once',
    times: '{n} times',
    usage: 'Data usage',
    avail: 'Internet availability',
    attacks: 'Attacks',
    newdev: 'New devices',
    dns: 'DNS blocked',
    speed: 'Speedtest',
    vs: '{p} vs. previous week',
    same: 'as in the previous week',
    noPrev: 'no comparison yet',
    offline: '{d} offline',
    noOut: 'no outage',
    nBlocked: '{n} blocked',
    ofQueries: '{n} of {t} queries',
    known: '{n} known in total',
    testsN: '{n} tests',
    off: 'Off',
    down: 'Download',
    up: 'Upload',
    total: 'Total',
    top: 'Top devices',
    noUsage: 'No traffic was recorded in this week.',
    usageOff: 'NetFlow is turned off, so there is no usage per device.',
    usageSetup: 'Set up NetFlow',
    outages: 'Internet outages',
    count: 'Outages',
    lost: 'Downtime',
    longest: 'Longest',
    outOff: 'Recording of outages is turned off.',
    openSettings: 'Open settings',
    outWait: 'Recording has just started. The first days will be in the next report.',
    none: 'No outage in this week.',
    net: 'Internet down',
    gap: 'No data (firewall off or restarting)',
    gwOnly: 'Single gateways',
    sources: 'Top attackers',
    rules: 'Top alerts',
    severe: 'High',
    medium: 'Medium',
    low: 'Low',
    cs: 'CrowdSec',
    thrOff: 'Neither intrusion detection nor CrowdSec is active.',
    thrSetup: 'Set up intrusion detection',
    thrNone: 'No attacks recorded in this week.',
    thrSince: 'The alert log only goes back to {t}.',
    thrPartial: 'CrowdSec did not answer, its alerts are missing.',
    blocked: 'Blocked',
    nSources: 'Sources',
    devOff: 'Watching for new devices is turned off.',
    devWait: 'The first devices were just recorded. New ones will be in the next report.',
    devNone: 'No new device in this week.',
    more: 'and {n} more',
    unknown: 'Unknown device',
    dnsTitle: 'DNS queries',
    dnsOff: 'The statistics of Unbound DNS are turned off.',
    dnsSetup: 'Open Unbound DNS',
    dnsNone: 'No DNS queries in this week.',
    dnsHint: 'OPNsense keeps these statistics for seven days, so the first day can be incomplete.',
    queries: 'Queries',
    allowed: 'Allowed',
    denied: 'Blocked domains',
    asked: 'Most queried',
    targets: 'Monitored targets',
    noData: 'no data',
    ping: 'Ping',
    lowest: 'Lowest',
    failed: 'This part could not be loaded.'
};

const DE = {
    title: 'Wochenbericht',
    loading: 'Die Daten der Woche werden gesammelt …',
    error: 'Der Bericht konnte nicht geladen werden.',
    refresh: 'Aktualisieren',
    print: 'Drucken oder als PDF sichern',
    send: 'Per E-Mail senden',
    sending: 'Wird gesendet …',
    setup: 'E-Mail einrichten',
    sentOk: 'Der Bericht wurde gesendet.',
    sentSome: 'Gesendet, aber diese Empfänger wurden abgelehnt: {d}',
    fail: 'Die E-Mail konnte nicht gesendet werden.',
    err_auth: 'Der Mailserver hat Benutzername oder Passwort nicht angenommen.',
    err_recipient: 'Der Mailserver hat den Empfänger abgelehnt.',
    err_sender: 'Der Mailserver hat die Absenderadresse abgelehnt.',
    err_support: 'Der Mailserver unterstützt die gewählte Verschlüsselung oder Anmeldung nicht.',
    err_cert: 'Das Zertifikat des Mailservers ist nicht gültig.',
    err_tls: 'Die verschlüsselte Verbindung ist fehlgeschlagen. Vermutlich passen Port und Verschlüsselung nicht zusammen.',
    err_connect: 'Der Mailserver ist nicht erreichbar.',
    err_busy: 'Es wird gerade schon eine E-Mail gesendet.',
    err_setup: 'In den Einstellungen fehlen Empfänger oder Mailserver.',
    next: 'Kommt jeden {d} um {h} per E-Mail',
    last: 'zuletzt gesendet {t}',
    lastError: 'Letzter Versuch fehlgeschlagen: {e}',
    sumOk: 'Eine ruhige Woche ohne Internet-Ausfälle.',
    sumOut: 'Das Internet war {n} ausgefallen, zusammen {d}.',
    sumNone: 'Das war in den letzten sieben vollen Tagen in deinem Netzwerk los.',
    sumSince: 'Internet-Ausfälle werden erst seit {t} aufgezeichnet.',
    once: 'einmal',
    times: '{n}-mal',
    usage: 'Datenverbrauch',
    avail: 'Internet-Verfügbarkeit',
    attacks: 'Angriffe',
    newdev: 'Neue Geräte',
    dns: 'DNS geblockt',
    vs: '{p} zur Vorwoche',
    same: 'wie in der Vorwoche',
    noPrev: 'noch kein Vergleich',
    offline: '{d} offline',
    noOut: 'kein Ausfall',
    nBlocked: '{n} geblockt',
    ofQueries: '{n} von {t} Anfragen',
    known: '{n} insgesamt bekannt',
    testsN: '{n} Tests',
    off: 'Aus',
    total: 'Gesamt',
    top: 'Geräte mit dem höchsten Verbrauch',
    noUsage: 'In dieser Woche wurde kein Datenverkehr aufgezeichnet.',
    usageOff: 'NetFlow ist ausgeschaltet, deshalb gibt es keinen Verbrauch pro Gerät.',
    usageSetup: 'NetFlow einrichten',
    outages: 'Internet-Ausfälle',
    count: 'Ausfälle',
    lost: 'Ausfallzeit',
    longest: 'Längster',
    outOff: 'Die Aufzeichnung der Ausfälle ist ausgeschaltet.',
    openSettings: 'Einstellungen öffnen',
    outWait: 'Die Aufzeichnung hat gerade erst begonnen. Die ersten Tage stehen im nächsten Bericht.',
    none: 'Kein Ausfall in dieser Woche.',
    net: 'Internet ausgefallen',
    gap: 'Keine Daten (Firewall aus oder Neustart)',
    gwOnly: 'Einzelne Gateways',
    sources: 'Häufigste Angreifer',
    rules: 'Häufigste Meldungen',
    severe: 'Hoch',
    medium: 'Mittel',
    low: 'Niedrig',
    thrOff: 'Weder die Einbruchserkennung noch CrowdSec ist aktiv.',
    thrSetup: 'Einbruchserkennung einrichten',
    thrNone: 'In dieser Woche wurden keine Angriffe aufgezeichnet.',
    thrSince: 'Das Meldungsprotokoll reicht nur bis {t} zurück.',
    thrPartial: 'CrowdSec hat nicht geantwortet, seine Meldungen fehlen.',
    blocked: 'Geblockt',
    nSources: 'Quellen',
    devOff: 'Die Überwachung neuer Geräte ist ausgeschaltet.',
    devWait: 'Die ersten Geräte wurden gerade erst erfasst. Neue stehen im nächsten Bericht.',
    devNone: 'Kein neues Gerät in dieser Woche.',
    more: 'und {n} weitere',
    unknown: 'Unbekanntes Gerät',
    dnsTitle: 'DNS-Anfragen',
    dnsOff: 'Die Statistik von Unbound DNS ist ausgeschaltet.',
    dnsSetup: 'Unbound DNS öffnen',
    dnsNone: 'Keine DNS-Anfragen in dieser Woche.',
    dnsHint: 'OPNsense bewahrt diese Statistik sieben Tage auf, der erste Tag kann deshalb unvollständig sein.',
    queries: 'Anfragen',
    allowed: 'Erlaubt',
    denied: 'Geblockte Domains',
    asked: 'Am häufigsten angefragt',
    targets: 'Überwachte Ziele',
    noData: 'keine Daten',
    lowest: 'Minimum',
    failed: 'Dieser Teil konnte nicht geladen werden.'
};

const LEVELS = [['cs', 'cs'], ['severe', 'high'], ['medium', 'medium'], ['low', 'low']];
const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SETTINGS = '/ui/jimmybones';

export default class ReportPage extends JbBase {
    constructor() {
        super(DE);
        this.setTranslations(EN);
        this.setId('report');
        this.timeoutPeriod = 120000;
        this.msg = null;
    }

    async start(host) {
        $(host).append(this.frame('jbw-report', '<div class="jbw-repbody"></div><div class="jbw-tip jbw-xtip"></div>'));
        this.$root.on('click', '.jbw-repre', () => this.load(true))
            .on('click', '.jbw-repprint', () => window.print())
            .on('click', '.jbw-repsend', () => this.send())
            .on('mouseenter', '.jbw-usgcol', e => this.tip(e.currentTarget))
            .on('mouseleave', '.jbw-usgcol', () => this.$root.find('.jbw-xtip').removeClass('on'));
        document.addEventListener('jb-locale', () => this.data && this.render());
        await this.load(false);
    }

    async load(fresh) {
        const $body = this.$root.find('.jbw-repbody');
        if (this.busy) {
            return;
        }
        this.busy = true;
        if (this.data) {
            this.$root.find('.jbw-repre').prop('disabled', true);
        } else {
            $body.html(`<div class="jbw-repcard"><div class="jbw-empty">${this.t('loading')}</div></div>`);
        }
        const d = await this.fetchQuiet('/api/jimmybones/report/show' + (fresh ? '?fresh=1' : ''));
        this.busy = false;
        if (d && Array.isArray(d.dates)) {
            this.data = d;
            this.render();
        } else if (this.data) {
            this.say('error', 'bad');
            this.$root.find('.jbw-repre').prop('disabled', false);
        } else {
            $body.html(`<div class="jbw-repcard"><div class="jbw-empty">${this.t('error')}</div><p class="jbw-repmid"><button type="button" class="jbw-act jbw-repre">${this.t('refresh')}</button></p></div>`);
        }
    }

    say(key, cls, vars, detail = '') {
        this.msg = { text: this.tr(key, vars), cls, detail };
        this.renderNote();
    }

    renderNote() {
        const n = this.msg;
        this.$root.find('.jbw-repnote').attr('class', 'jbw-repnote' + (n ? ' on ' + n.cls : '')).html(n ? this.esc(n.text) + (n.detail ? `<small>${this.esc(n.detail)}</small>` : '') : '');
    }

    async send() {
        const $b = this.$root.find('.jbw-repsend').prop('disabled', true).text(this.tr('sending'));
        const r = await this.post('/api/jimmybones/report/send', {});
        $b.prop('disabled', false).text(this.tr('send'));
        if (r && r.status === 'ok') {
            this.data.mail.last = Date.now() / 1000;
            this.data.mail.error = '';
            this.$root.find('.jbw-repmail').html(this.mail());
            this.say(r.code === 'some' ? 'sentSome' : 'sentOk', r.code === 'some' ? 'warn' : 'ok', { d: r.detail });
            return;
        }
        const key = 'err_' + (r && r.code);
        this.say(EN[key] ? key : 'fail', 'bad', {}, r && r.detail);
    }

    span(secs) {
        const d = this.de();
        if (secs < 60) {
            return Math.round(secs) + ' s';
        }
        const m = Math.round(secs / 60);
        if (m < 60) {
            return m + ' min';
        }
        if (m < 1440) {
            return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
        }
        return Math.floor(m / 1440) + (d ? ' T ' : ' d ') + Math.floor(m % 1440 / 60) + ' h';
    }

    day(i, opts) {
        const p = this.data.dates[i].split('-').map(Number);
        return new Date(Date.UTC(p[0], p[1] - 1, p[2])).toLocaleDateString(this.de() ? 'de-DE' : undefined, Object.assign({ timeZone: 'UTC' }, opts));
    }

    times(n) {
        return n === 1 ? this.tr('once') : this.tr('times', { n: this.count(n) });
    }

    availText(v) {
        const x = Math.floor(v * 100) / 100;
        return x.toLocaleString(this.de() ? 'de-DE' : 'en-US', { minimumFractionDigits: x >= 100 ? 0 : 2, maximumFractionDigits: 2 }) + ' %';
    }

    mbit(v) {
        return Number(v).toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: v < 100 ? 1 : 0 }) + ' Mbit/s';
    }

    delta(now, prev) {
        if (!prev) {
            return this.tr('noPrev');
        }
        const p = (now - prev) / prev * 100;
        if (Math.abs(p) < 0.5) {
            return this.tr('same');
        }
        return this.tr('vs', { p: (p > 0 ? '+' : '−') + this.pct(Math.abs(p), 0) });
    }

    tile(key, value, sub, cls = '') {
        return `<div class="${cls}"><small>${this.t(key)}</small><b>${this.esc(value)}</b><span>${this.esc(sub)}</span></div>`;
    }

    tiles() {
        const d = this.data;
        const sum = a => a.reduce((x, y) => x + y, 0);
        const out = [];
        const off = key => this.tile(key, '–', this.tr('off'), 'mute');
        const bad = key => this.tile(key, '–', this.tr('failed'), 'mute');
        const u = d.usage;
        if (u.failed || !u.enabled) {
            out.push(u.failed ? bad('usage') : off('usage'));
        } else {
            const all = sum(u.down) + sum(u.up);
            out.push(this.tile('usage', this.bytes(all), this.delta(all, u.prev)));
        }
        const o = d.outages;
        if (o.failed || !o.ready) {
            out.push(o.failed ? bad('avail') : o.enabled ? this.tile('avail', '–', this.tr('noData'), 'mute') : off('avail'));
        } else {
            out.push(this.tile('avail', this.availText(o.avail), o.secs ? this.tr('offline', { d: this.span(o.secs) }) : this.tr('noOut'), o.avail < 99 ? 'bad' : o.secs ? 'warn' : 'ok'));
        }
        const t = d.threats;
        out.push(t.failed ? bad('attacks') : !t.enabled ? off('attacks') : this.tile('attacks', this.count(t.n), this.tr('nBlocked', { n: this.count(t.blocked) })));
        const n = d.devices;
        out.push(n.failed ? bad('newdev') : !n.enabled ? off('newdev') : this.tile('newdev', n.ready ? this.count(n.n) : '–', this.tr('known', { n: this.count(n.known) }), n.n ? 'warn' : ''));
        const q = d.dns;
        out.push(q.failed ? bad('dns') : !q.enabled ? off('dns') : this.tile('dns', q.n ? this.pct(q.blocked / q.n * 100) : '–', this.tr('ofQueries', { n: this.count(q.blocked), t: this.count(q.n) })));
        const s = d.speed;
        if (!s.failed && s.n && s.down !== null) {
            out.push(this.tile('speed', this.mbit(s.down), s.prev ? this.delta(s.down, s.prev) : this.tr('testsN', { n: this.count(s.n) })));
        }
        return `<div class="jbw-reptiles">${out.join('')}</div>`;
    }

    mail() {
        const m = this.data.mail;
        if (!m || !m.on) {
            return '';
        }
        const day = this.weekday(m.day);
        const parts = [this.tr('next', { d: day, h: String(m.hour).padStart(2, '0') + ':00' })];
        if (m.last) {
            parts.push(this.tr('last', { t: this.date(m.last * 1000) }));
        }
        return this.esc(parts.join(' · ')) + (m.error ? `<b class="bad">${this.t('lastError', { e: m.error })}</b>` : '');
    }

    weekday(key) {
        const i = Math.max(0, WEEK.indexOf(key));
        return new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(this.de() ? 'de-DE' : 'en-US', { weekday: 'long', timeZone: 'UTC' });
    }

    headline() {
        const o = this.data.outages;
        if (o.failed || !o.ready) {
            return this.tr('sumNone');
        }
        return (o.n ? this.tr('sumOut', { n: this.times(o.n), d: this.span(o.secs) }) : this.tr('sumOk')) + (o.since ? ' ' + this.tr('sumSince', { t: this.date(o.since * 1000) }) : '');
    }

    title(key, extra = '') {
        return `<div class="jbw-devcap"><h3>${this.t(key)}</h3>${extra ? `<span class="jbw-sum">${extra}</span>` : ''}</div>`;
    }

    empty(key, href, label) {
        return `<div class="jbw-empty">${this.t(key)}${href ? ` <a class="jbw-devlink" href="${href}">${this.t(label)} →</a>` : ''}</div>`;
    }

    kpis(items) {
        return `<div class="jbw-outkpi jbw-devkpi">${items.join('')}</div>`;
    }

    chart(kind, cols, max, label) {
        return `<div class="jbw-usgchart"><span class="jbw-usgmax">${this.esc(label)}</span><div class="jbw-cols">` + cols.map((c, i) => `<div class="jbw-col jbw-usgcol" data-c="${kind}" data-i="${i}"><div class="jbw-stack">` +
            c.map(([cls, v]) => `<i class="${cls}" style="height:${(v / max * 100).toFixed(2)}%"></i>`).join('') + `</div><span>${this.esc(this.day(i, { weekday: 'short' }))}</span></div>`).join('') + '</div></div>';
    }

    legend(items) {
        return `<div class="jbw-legend">${items.map(([cls, key]) => `<span><i class="${cls}"></i>${this.t(key)}</span>`).join('')}</div>`;
    }

    rows(list) {
        return `<div class="jbw-dnslist">${list.map(r => `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(r.tip || '')}">${r.name}</span>${r.sub ? `<span class="jbw-sub" title="${this.esc(r.sub)}">${this.esc(r.sub)}</span>` : ''}</div>` +
            `<div class="jbw-side"><b class="${r.cls || ''}">${this.esc(r.value)}</b>${r.note ? `<small>${this.esc(r.note)}</small>` : ''}</div>${r.bar ? `<div class="jbw-usgbar">${r.bar.map(([cls, w]) => `<i class="${cls}" style="width:${w.toFixed(1)}%"></i>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
    }

    cap(key) {
        return `<div class="jbw-ndcap">${this.t(key)}</div>`;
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

    usage() {
        const u = this.data.usage;
        if (u.failed) {
            return this.title('usage') + this.empty('failed');
        }
        if (!u.enabled) {
            return this.title('usage') + this.empty('usageOff', '/ui/diagnostics/netflow', 'usageSetup');
        }
        const sum = a => a.reduce((x, y) => x + y, 0);
        const down = sum(u.down);
        const up = sum(u.up);
        if (!down && !up) {
            return this.title('usage') + this.empty('noUsage');
        }
        const max = Math.max(1, ...u.down.map((v, i) => v + u.up[i]));
        const best = Math.max(1, ...u.hosts.map(h => h.down + h.up));
        return this.title('usage', this.esc(this.delta(down + up, u.prev))) + this.kpis([this.kpi('down', this.bytes(down), 'dn'), this.kpi('up', this.bytes(up), 'up'), this.kpi('total', this.bytes(down + up))]) +
            this.chart('usage', u.down.map((v, i) => [['jbw-tx', u.up[i]], ['jbw-rx', v]]), max, this.bytes(max)) + this.legend([['jbw-rx', 'down'], ['jbw-tx', 'up']]) +
            (u.hosts.length ? this.cap('top') + this.rows(u.hosts.map(h => ({
                name: this.deviceName(h.name || h.vendor || h.ip, h.mac), tip: h.name || h.vendor || h.ip, sub: [h.ip, h.intf].filter(Boolean).join(' · '), value: this.bytes(h.down + h.up), note: h.prev ? this.delta(h.down + h.up, h.prev) : '',
                bar: [['jbw-rx', h.down / best * 100], ['jbw-tx', h.up / best * 100]]
            }))) : '');
    }

    outages() {
        const o = this.data.outages;
        if (o.failed) {
            return this.title('outages') + this.empty('failed');
        }
        if (!o.enabled) {
            return this.title('outages') + this.empty('outOff', SETTINGS, 'openSettings');
        }
        if (!o.ready) {
            return this.title('outages') + this.empty('outWait');
        }
        const cls = secs => (!secs ? 'ok' : secs < 900 ? 'warn' : 'bad');
        const days = `<div class="jbw-repdays">${o.days.map((secs, i) => `<div class="${cls(secs)}"><i></i><span>${this.esc(this.day(i, { weekday: 'short' }))}</span><small>${secs ? this.esc(this.span(secs)) : '✓'}</small></div>`).join('')}</div>`;
        const list = o.events.map(e => ({ name: this.t(e.kind), sub: this.date(e.start * 1000, { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), value: this.span(e.secs), cls: e.kind === 'net' ? 'bad' : '' }));
        return this.title('outages', o.prev && o.prev.avail !== null ? this.t('vs', { p: this.signed(o.n - o.prev.n) }) : '') + this.kpis([this.kpi('count', this.count(o.n), o.n ? 'warn' : 'ok'), this.kpi('lost', o.secs ? this.span(o.secs) : '0'), this.kpi('longest', o.longest ? this.span(o.longest) : '–')]) +
            days + (list.length ? this.rows(list) : this.empty('none')) +
            (o.gw.length ? this.cap('gwOnly') + this.rows(o.gw.map(g => ({ name: this.esc(g[0]), tip: g[0], value: this.span(g[2]), note: this.times(g[1]) }))) : '');
    }

    signed(n) {
        return n === 0 ? '±0' : (n > 0 ? '+' : '−') + this.count(Math.abs(n));
    }

    threats() {
        const t = this.data.threats;
        if (t.failed) {
            return this.title('attacks') + this.empty('failed');
        }
        if (!t.enabled) {
            return this.title('attacks') + this.empty('thrOff', '/ui/ids', 'thrSetup');
        }
        const warn = [t.partial ? this.t('thrPartial') : '', t.since ? this.t('thrSince', { t: this.date(t.since * 1000) }) : ''].filter(Boolean).map(x => `<div class="jbw-thrwarn">${x}</div>`).join('');
        if (!t.n) {
            return this.title('attacks') + warn + this.empty('thrNone');
        }
        const max = Math.max(1, ...t.days.map(d => d.reduce((a, b) => a + b, 0)));
        const used = LEVELS.map((l, i) => [l, i]).filter(([, i]) => t.total[i] || (i === 0 ? t.cs : t.ids));
        return this.title('attacks') + warn + this.kpis([this.kpi('attacks', this.count(t.n)), this.kpi('blocked', this.count(t.blocked)), this.kpi('nSources', this.count(t.sources))]) +
            this.chart('thr', t.days.map(d => LEVELS.map((l, i) => ['lv-' + l[1], d[i]])), max, this.count(max)) + this.legend(used.map(([l]) => ['lv-' + l[1], l[0]])) +
            (t.hosts.length ? this.cap('sources') + this.rows(t.hosts.map(h => ({ name: this.cc(h.cc) + this.esc(h.ip), tip: h.ip, value: this.count(h.n) + ' ×', bar: [['lv-' + (LEVELS[h.sev] || LEVELS[3])[1], h.n / t.hosts[0].n * 100]] }))) : '') +
            (t.rules.length ? this.cap('rules') + this.rows(t.rules.map(r => ({ name: this.esc(r.text), tip: r.text, value: this.count(r.n) + ' ×', bar: [['lv-' + (LEVELS[r.sev] || LEVELS[3])[1], r.n / t.rules[0].n * 100]] }))) : '');
    }

    devices() {
        const d = this.data.devices;
        if (d.failed) {
            return this.title('newdev') + this.empty('failed');
        }
        if (!d.enabled) {
            return this.title('newdev') + this.empty('devOff', SETTINGS, 'openSettings');
        }
        if (!d.ready) {
            return this.title('newdev') + this.empty('devWait');
        }
        const list = d.rows.map(r => {
            const name = r.name || r.vendor || this.tr('unknown');
            return { name: this.deviceName(name, r.mac), tip: name, sub: [r.ip, r.mac, r.name ? r.vendor : ''].filter(Boolean).join(' · '), value: this.date(r.first * 1000), note: r.intf };
        });
        return this.title('newdev', d.n ? this.esc(this.count(d.n)) : '') + (list.length ? this.rows(list) : this.empty('devNone')) +
            (d.n > list.length ? `<div class="jbw-repmore">${this.t('more', { n: this.count(d.n - list.length) })}</div>` : '');
    }

    dns() {
        const q = this.data.dns;
        if (q.failed) {
            return this.title('dnsTitle') + this.empty('failed');
        }
        if (!q.enabled) {
            return this.title('dnsTitle') + this.empty('dnsOff', '/ui/unbound/overview', 'dnsSetup');
        }
        if (!q.n) {
            return this.title('dnsTitle') + this.empty('dnsNone');
        }
        const max = Math.max(1, ...q.days.map(s => s[0] + s[1]));
        const list = (key, rows, cls) => (rows.length ? `<div>${this.cap(key)}${this.rows(rows.map(([name, n]) => ({ name: this.esc(name), tip: name, value: this.count(n), bar: [[cls, n / rows[0][1] * 100]] })))}</div>` : '');
        return this.title('dnsTitle') + this.kpis([this.kpi('queries', this.count(q.n)), this.kpi('blocked', this.count(q.blocked) + ' (' + this.pct(q.blocked / q.n * 100, 0) + ')')]) +
            this.chart('dns', q.days.map(s => [['jbw-dno', s[1]], ['jbw-dok', s[0]]]), max, this.count(max)) + this.legend([['jbw-dok', 'allowed'], ['jbw-dno', 'blocked']]) +
            `<div class="jbw-devtwo">${list('denied', q.denied, 'jbw-dno')}${list('asked', q.top, 'jbw-dok')}</div><div class="jbw-repmore">${this.t('dnsHint')}</div>`;
    }

    uptime() {
        const a = this.data.uptime;
        if (a.failed || !a.enabled || !a.targets.length) {
            return '';
        }
        return this.title('targets') + this.rows(a.targets.map(t => ({ name: this.esc(t.name), tip: t.name, sub: t.target === t.name ? '' : t.target, value: t.pct === null ? this.tr('noData') : this.availText(t.pct), cls: t.pct === null ? '' : t.pct >= 99.9 ? 'ok' : t.pct >= 99 ? 'warn' : 'bad' })));
    }

    speedtest() {
        const s = this.data.speed;
        if (s.failed || !s.n || s.down === null) {
            return '';
        }
        return this.title('speed', this.t('testsN', { n: this.count(s.n) })) + this.kpis([this.kpi('down', this.mbit(s.down), 'dn'), s.up === null ? '' : this.kpi('up', this.mbit(s.up), 'up'),
            s.ping === null ? '' : this.kpi('ping', Number(s.ping).toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }) + ' ms'), this.kpi('lowest', this.mbit(s.low))]);
    }

    render() {
        const d = this.data;
        const span = this.day(0, { day: '2-digit', month: '2-digit' }) + ' – ' + this.day(6, { day: '2-digit', month: '2-digit', year: 'numeric' });
        const box = html => (html ? `<section class="jbw-repcard">${html}</section>` : '');
        this.$root.find('.jbw-xtip').removeClass('on');
        this.$root.find('.jbw-repbody').html(`<div class="jbw-repcard jbw-rephead"><div class="jbw-devhead"><div class="jbw-reptitle"><h2>${this.t('title')}</h2><span>${this.esc(span)} · ${this.esc(d.host)}</span></div><span class="jbw-devacts">` +
            (d.mail && d.mail.ready ? `<button type="button" class="jbw-act jbw-repsend">${this.t('send')}</button>` : `<a class="jbw-act" href="${SETTINGS}">${this.t('setup')}</a>`) +
            `<button type="button" class="jbw-act jbw-repprint">${this.t('print')}</button><button type="button" class="jbw-act jbw-repre">${this.t('refresh')}</button></span></div>` +
            `<div class="jbw-repnote" role="status"></div><p class="jbw-repsum">${this.esc(this.headline())}</p>${this.tiles()}<div class="jbw-repmail">${this.mail()}</div></div>` +
            `<div class="jbw-repgrid"><div>${box(this.usage())}${box(this.outages())}${box(this.speedtest())}</div><div>${box(this.threats())}${box(this.devices())}${box(this.dns())}${box(this.uptime())}</div></div>`);
        this.renderNote();
    }

    tip(el) {
        const i = +el.dataset.i;
        const $t = this.$root.find('.jbw-xtip');
        const d = this.data;
        const row = (cls, key, v) => `<span><i class="jbw-sw ${cls}"></i>${this.t(key)}<em>${this.esc(v)}</em></span>`;
        const head = `<b>${this.esc(this.day(i, { weekday: 'long', day: '2-digit', month: '2-digit' }))}</b>`;
        if (el.dataset.c === 'dns') {
            $t.html(head + row('jbw-dok', 'allowed', this.count(d.dns.days[i][0])) + row('jbw-dno', 'blocked', this.count(d.dns.days[i][1])));
        } else if (el.dataset.c === 'thr') {
            $t.html(head + LEVELS.map((l, n) => (d.threats.total[n] ? row('lv-' + l[1], l[0], this.count(d.threats.days[i][n])) : '')).join(''));
        } else {
            $t.html(head + row('', 'down', this.bytes(d.usage.down[i])) + row('out', 'up', this.bytes(d.usage.up[i])));
        }
        this.place($t, el);
    }
}

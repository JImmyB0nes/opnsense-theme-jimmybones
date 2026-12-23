import JbBase from './jb-base.js?v=3185302058';

const DE = {
    title: 'JB Zertifikate',
    allGood: 'Alle gültig',
    soon: '{n} laufen bald ab',
    soonOne: '1 läuft bald ab',
    gone: '{n} abgelaufen',
    total: '{n} Zertifikate · {c} CA',
    error: 'Zertifikatsdaten sind nicht verfügbar.',
    none: 'Keine Zertifikate vorhanden.',
    open: 'Zertifikate öffnen',
    days: '{n} Tage',
    day: '1 Tag',
    years: '{n} Jahre',
    today: 'heute',
    expired: 'abgelaufen',
    until: 'bis {t}',
    used: 'in Verwendung',
    ca: 'CA',
    acme: 'ACME-Erneuerung',
    acmeOk: 'erneuert {t}',
    acmeFail: 'Fehler {t}',
    acmeWait: 'ausstehend',
    acmeOff: 'deaktiviert',
    more: '{n} weitere anzeigen',
    less: 'Weniger anzeigen'
};

const LIMIT = 6;

export default class JbCerts extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 1800;
        this.all = false;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
    }

    getMarkup() {
        return this.frame('jbw-crt', '<div class="jbw-head"><span class="jbw-pill jbw-crtsum"></span><span class="jbw-sum"></span></div>' +
            '<div class="jbw-crtbody"><div class="jbw-empty">…</div></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-crtmore', () => {
            this.all = !this.all;
            this.render();
        });
    }

    async onWidgetTick() {
        const acme = document.querySelector('a[href^="/ui/acmeclient"]') !== null;
        const [certs, cas, jobs] = await Promise.all([
            this.fetchQuiet('/api/trust/cert/search'),
            this.fetchQuiet('/api/trust/ca/search'),
            acme ? this.fetchQuiet('/api/acmeclient/certificates/search') : null
        ]);
        if (this.closed) {
            return;
        }
        if (!certs || !Array.isArray(certs.rows)) {
            if (!this.data) {
                this.note('.jbw-crtbody', this.tr('error'));
            }
            return;
        }
        const now = Date.now();
        const read = (rows, ca) => rows.map(c => {
            const to = parseInt(c.valid_to, 10) * 1000;
            const from = parseInt(c.valid_from, 10) * 1000;
            const issuer = c['%caref'] || (/^[0-9a-f]{13}$/.test(c.caref || '') ? '' : c.caref) || '';
            return { ca, to, from, name: c.descr || c.commonname || '?', cn: c.commonname || '', issuer, used: String(c.in_use) === '1',
                left: (to - now) / 86400000 };
        }).filter(c => isFinite(c.to) && c.to > 0);
        this.data = {
            list: read(certs.rows, false).concat(read(cas && Array.isArray(cas.rows) ? cas.rows : [], true)).sort((a, b) => a.to - b.to),
            jobs: jobs && Array.isArray(jobs.rows) ? jobs.rows : []
        };
        this.render();
    }

    level(c) {
        return c.left <= 7 ? 'bad' : c.left <= 30 ? 'warn' : 'ok';
    }

    left(c) {
        const n = Math.floor(c.left);
        if (c.left <= 0) {
            return this.tr('expired');
        }
        if (n === 0) {
            return this.tr('today');
        }
        if (n === 1) {
            return this.tr('day');
        }
        return n >= 730 ? this.tr('years', { n: (n / 365.25).toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }) }) : this.tr('days', { n: this.count(n) });
    }

    row(c) {
        const span = isFinite(c.from) && c.to > c.from ? (c.to - c.from) / 86400000 : 365;
        const pct = Math.max(c.left > 0 ? 2 : 0, Math.min(100, c.left / span * 100));
        const lvl = this.level(c);
        const until = this.tr('until', { t: this.date(c.to, { day: '2-digit', month: '2-digit', year: 'numeric' }) });
        const sub = [c.cn && c.cn !== c.name ? c.cn : '', c.issuer, until].filter(Boolean).join(' · ');
        return `<a class="jbw-crtrow ${lvl}" href="/ui/trust/${c.ca ? 'ca' : 'cert'}" title="${this.esc(c.name + '\n' + sub)}">` +
            `<div class="jbw-main"><span class="jbw-name">${this.esc(c.name)}</span><span class="jbw-sub">${this.esc(sub)}</span></div>` +
            `<div class="jbw-side"><b>${this.esc(this.left(c))}</b>${c.ca ? `<span class="jbw-tag">${this.t('ca')}</span>` : c.used ? `<small>${this.t('used')}</small>` : ''}</div>` +
            `<div class="jbw-crtbar"><i style="width:${pct.toFixed(1)}%"></i></div></a>`;
    }

    job(j) {
        const code = parseInt(j.statusCode, 10);
        const at = parseInt(code === 200 ? j.lastUpdate || j.statusLastUpdate : j.statusLastUpdate, 10);
        const when = isFinite(at) && at > 0 ? this.ago(Date.now() / 1000 - at) : '';
        const off = String(j.enabled) === '0';
        const state = off ? ['off', 'acmeOff'] : code === 200 ? ['', 'acmeOk'] : code >= 300 ? ['bad', 'acmeFail'] : ['warn', 'acmeWait'];
        return `<a class="jbw-crtjob" href="/ui/acmeclient/certificates"><span class="jbw-name">${this.esc(j.description || j.name)}</span>` +
            `<span class="jbw-pill ${state[0]}">${this.esc(this.tr(state[1], { t: when }).trim())}</span></a>`;
    }

    render() {
        const list = this.data.list;
        const gone = list.filter(c => c.left <= 0).length;
        const soon = list.filter(c => c.left > 0 && c.left <= 30);
        const $sum = this.$root.find('.jbw-crtsum');
        const cas = list.filter(c => c.ca).length;
        this.$root.find('.jbw-sum').text(list.length ? this.tr('total', { n: list.length - cas, c: cas }) : '');
        if (!list.length) {
            $sum.text('');
            this.note('.jbw-crtbody', this.tr('none'), '/ui/trust/cert', this.tr('open'));
            return;
        }
        $sum.attr('class', 'jbw-pill jbw-crtsum' + (gone || soon.some(c => c.left <= 7) ? ' bad' : soon.length ? ' warn' : ''))
            .text(gone ? this.tr('gone', { n: gone }) : soon.length === 1 ? this.tr('soonOne') : soon.length ? this.tr('soon', { n: soon.length }) : this.tr('allGood'));
        const shown = this.all ? list : list.slice(0, LIMIT);
        let html = `<div class="jbw-crtlist">${shown.map(c => this.row(c)).join('')}</div>`;
        if (list.length > LIMIT) {
            html += `<button type="button" class="jbw-more jbw-crtmore">${this.all ? this.t('less') : this.t('more', { n: list.length - LIMIT })}</button>`;
        }
        if (this.data.jobs.length) {
            html += `<div class="jbw-ndcap">${this.t('acme')}</div><div class="jbw-crtjobs">${this.data.jobs.map(j => this.job(j)).join('')}</div>`;
        }
        this.$root.find('.jbw-crtbody').html(html);
    }
}

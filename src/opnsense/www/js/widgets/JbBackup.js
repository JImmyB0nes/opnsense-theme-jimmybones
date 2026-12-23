import JbBase from './jb-base.js?v=3185302058';

const DE = {
    title: 'JB Backup',
    good: 'Gesichert',
    stale: 'Backup ist veraltet',
    never: 'Kein externes Backup',
    failed: 'Sicherung fehlgeschlagen',
    last: 'Letzte Sicherung außerhalb der Firewall',
    nothing: 'noch keine',
    none: 'Keine Änderungen seitdem',
    one: '1 Änderung seitdem',
    many: '{n} Änderungen seitdem',
    more: 'Mindestens {n} Änderungen seitdem',
    areas: 'Geänderte Bereiche',
    auto: 'Automatisch über {s}',
    autoRun: 'zuletzt gelaufen {t}',
    autoFail: 'letzter Lauf {t} fehlgeschlagen',
    autoWait: 'noch kein Lauf gefunden',
    noAuto: 'Keine automatische Sicherung eingerichtet',
    setup: 'Einrichten',
    download: 'Jetzt herunterladen',
    loading: 'Lädt …',
    dlFail: 'Der Download hat nicht geklappt.',
    keepSafe: 'Die Datei enthält Passwörter und Schlüssel. Bewahre sie sicher auf.',
    local: '{n} Stände auf der Firewall, ältester vom {t}',
    changes: 'Letzte Änderungen',
    history: 'Verlauf und Vergleich',
    changed: 'geändert',
    error: 'Backup-Daten sind nicht verfügbar.'
};

const MAX_AGE = 30 * 86400;
const SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/>';

export default class JbBackup extends JbBase {
    constructor() {
        super(DE);
        this.tickTimeout = 300;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
    }

    getMarkup() {
        return this.frame('jbw-bck', '<div class="jbw-head"><span class="jbw-pill jbw-bcksum"></span></div><div class="jbw-bckbody"><div class="jbw-empty">…</div></div>');
    }

    async onMarkupRendered() {
        await this.ready();
        this.$root.on('click.jbw', '.jbw-bckget', () => this.download());
    }

    async onWidgetTick() {
        this.show(await this.fetchQuiet('/api/jimmybones/widgets/backup'));
    }

    show(d) {
        if (this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.items)) {
            if (!this.data) {
                this.note('.jbw-bckbody', this.tr('error'));
            }
            return;
        }
        this.data = d;
        this.render();
    }

    async download() {
        if (this.busy) {
            return;
        }
        this.busy = true;
        this.$root.find('.jbw-bckget').prop('disabled', true).text(this.tr('loading'));
        let saved = false;
        try {
            const res = await fetch('/api/core/backup/download/this', { credentials: 'same-origin' });
            const blob = await res.blob();
            if (res.ok && (await blob.slice(0, 2000).text()).includes('<opnsense')) {
                const m = /filename="?([^";]+)/.exec(res.headers.get('Content-Disposition') || '');
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = m ? decodeURIComponent(m[1]) : 'config-opnsense.xml';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(link.href), 30000);
                saved = true;
            }
        } catch (e) {
            saved = false;
        }
        const d = saved ? await this.post('/api/jimmybones/widgets/backup', { done: '1' }) : null;
        this.busy = false;
        this.problem = !saved;
        if (this.data) {
            this.show(d && Array.isArray(d.items) ? d : this.data);
        }
    }

    state() {
        const d = this.data;
        if (d.run && !d.run.ok && (!d.last || d.last < d.run.t)) {
            return ['bad', 'failed'];
        }
        if (!d.last) {
            return ['bad', 'never'];
        }
        return (d.pending || d.more) && d.now - d.last > MAX_AGE ? ['warn', 'stale'] : ['', 'good'];
    }

    render() {
        const d = this.data;
        const [cls, key] = this.state();
        const day = { day: '2-digit', month: '2-digit', year: 'numeric' };
        this.$root.find('.jbw-bcksum').attr('class', 'jbw-pill jbw-bcksum ' + cls).text(this.tr(key));
        const since = !d.last ? '' : d.more ? this.tr('more', { n: this.count(d.pending) }) : !d.pending ? this.tr('none') : d.pending === 1 ? this.tr('one') : this.tr('many', { n: this.count(d.pending) });
        const may = document.querySelector('#mainmenu a[href^="/ui/core/backup/history"]') !== null;
        let html = `<div class="jbw-bckhero ${cls}">${SHIELD}${cls ? '<path d="M12 8v5M12 16v.2"/>' : '<path d="M8.5 12l2.5 2.5 4.5-5"/>'}</svg><div class="jbw-main"><small>${this.t('last')}</small>` +
            `<b title="${d.last ? this.esc(this.date(d.last * 1000)) : ''}">${d.last ? this.esc(this.ago(d.now - d.last)) : this.t('nothing')}</b>${since ? `<small>${this.esc(since)}</small>` : ''}</div>` +
            (may ? `<button type="button" class="jbw-act jbw-bckget"${this.busy ? ' disabled' : ''}>${this.t(this.busy ? 'loading' : 'download')}</button>` : '') + '</div>';
        if (this.problem) {
            html += `<div class="jbw-thrwarn">${this.t('dlFail')}</div>`;
        }
        if (d.remotes.length) {
            const run = !d.run ? this.tr('autoWait') : this.tr(d.run.ok ? 'autoRun' : 'autoFail', { t: this.ago(d.now - d.run.t) });
            html += `<div class="jbw-bckline"><span class="jbw-dot ${!d.run ? 'warn' : d.run.ok ? 'ok' : 'bad'}"></span><span>${this.t('auto', { s: d.remotes.join(', ') })} · ${this.esc(run)}</span></div>`;
        } else {
            html += `<div class="jbw-bckline"><span class="jbw-dot"></span><span>${this.t('noAuto')} · <a class="jbw-devlink" href="/diag_backup.php">${this.t('setup')}</a></span></div>`;
        }
        if (d.areas.length) {
            html += `<div class="jbw-ndcap">${this.t('areas')}</div><div class="jbw-bckareas">${d.areas.map(a => `<span class="jbw-chip">${this.esc(a)}</span>`).join('')}</div>`;
        }
        if (d.items.length) {
            html += `<div class="jbw-ndcap">${this.t('changes')}</div><div class="jbw-dnslist">` + d.items.slice(0, 5).map(i => {
                const text = i.text.replace(/ made changes$/, '');
                return `<div class="jbw-dnsrow"><div class="jbw-main"><span class="jbw-name" title="${this.esc(text)}">${this.esc(text || this.tr('changed'))}</span><span class="jbw-sub">${this.esc(i.user)}</span></div>` +
                    `<div class="jbw-side"><span title="${this.esc(this.date(i.t * 1000))}">${this.esc(this.ago(d.now - i.t))}</span></div></div>`;
            }).join('') + '</div>';
        }
        html += `<div class="jbw-foot"><span>${d.count ? this.t('local', { n: this.count(d.count), t: this.date(d.oldest * 1000, day) }) : ''}</span>${may ? `<a class="jbw-devlink" href="/ui/core/backup/history/this">${this.t('history')} →</a>` : ''}</div>`;
        if (may) {
            html += `<div class="jbw-sphint">${this.t('keepSafe')}</div>`;
        }
        this.$root.find('.jbw-bckbody').html(html);
    }
}

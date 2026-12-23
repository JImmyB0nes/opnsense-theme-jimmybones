import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Dienste',
    search: 'Dienste filtern…',
    none: 'Keine Dienste gefunden.',
    error: 'Dienstliste ist nicht verfügbar.',
    running: '{n} laufen',
    stopped: '{n} gestoppt',
    all: 'Alle',
    start: 'Starten',
    stop: 'Stoppen',
    restart: 'Neu starten',
    sure: 'Sicher?',
    failed: 'Aktion fehlgeschlagen',
    locked: '{n} gesperrt',
    isRunning: 'Läuft',
    isStopped: 'Gestoppt',
    lockTip: 'Gesperrt: kann nur neu gestartet werden'
};

const ICONS = {
    start: '<path d="M8 5.5v13l10.5-6.5z"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
    restart: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};

export default class JbServices extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 30000;
        this.retryLimit = 0;
        this.tickTimeout = 15;
        this.rows = [];
        this.query = '';
        this.only = false;
        this.busy = {};
        this.armed = null;
        this.loaded = false;
    }

    getGridOptions() {
        return { sizeToContent: 560 };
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

    getMarkup() {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=2730289607">');
        }
        this.$root = $('<div class="jbw jbw-svc"><div class="jbw-head"></div>' +
            '<input type="search" class="jbw-search" autocomplete="off">' +
            '<div class="jbw-list"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.find('.jbw-search').attr('placeholder', this.tr('search')).off('input.jbw').on('input.jbw', (e) => {
            this.query = String(e.target.value || '').toLowerCase().trim();
            this.render();
        });
        this.$root.off('click.jbw').on('click.jbw', '[data-filter]', (e) => {
            this.only = e.currentTarget.getAttribute('data-filter') === 'stopped';
            this.render();
        }).on('click.jbw', '[data-act]', (e) => {
            e.preventDefault();
            const b = e.currentTarget;
            const id = b.getAttribute('data-id');
            const act = b.getAttribute('data-act');
            const key = act + '|' + id;
            if (act !== 'start' && this.armed !== key) {
                this.armed = key;
                clearTimeout(this.armedTimer);
                this.armedTimer = setTimeout(() => { this.armed = null; this.render(); }, 3000);
                this.render();
                return;
            }
            this.armed = null;
            this.run(act, id);
        });
    }

    async run(act, id) {
        if (this.busy[id]) {
            return;
        }
        this.busy[id] = act;
        this.render();
        const path = String(id).split('/').map(encodeURIComponent).join('/');
        let ok = true;
        try {
            const r = await this.ajaxCall(`/api/core/service/${act}/${path}`, JSON.stringify({}), 'POST');
            ok = !r || r.result !== 'failed';
        } catch (e) {
            ok = false;
        }
        delete this.busy[id];
        if (!ok) {
            this.failed = id;
            setTimeout(() => { if (this.failed === id) { this.failed = null; this.render(); } }, 4000);
        }
        await this.onWidgetTick();
    }

    async onWidgetTick() {
        let d = null;
        try {
            d = await this.ajaxCall('/api/core/service/search');
        } catch (e) {
            d = null;
        }
        if (!d || !Array.isArray(d.rows)) {
            if (!this.loaded) {
                this.$root.find('.jbw-head').empty();
                this.$root.find('.jbw-list').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            }
            return;
        }
        this.loaded = true;
        this.rows = d.rows.filter(r => r && r.id).map(r => ({
            id: String(r.id),
            name: String(r.name || r.id),
            desc: String(r.description || r.name || r.id),
            on: String(r.running) === '1' || r.running === true,
            locked: String(r.locked) === '1' || r.locked === true
        })).sort((a, b) => (a.on - b.on) || a.desc.localeCompare(b.desc));
        this.render();
    }

    btn(act, id, title) {
        const key = act + '|' + id;
        const armed = this.armed === key;
        return `<button type="button" class="jbw-act jbw-act-${act}${armed ? ' armed' : ''}" data-act="${act}" ` +
            `data-id="${this.esc(id)}" title="${this.esc(title)}" aria-label="${this.esc(title)}">` +
            (armed ? `<span>${this.esc(this.tr('sure'))}</span>` :
                `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[act]}</svg>`) + '</button>';
    }

    render() {
        if (!this.$root || !this.loaded) {
            return;
        }
        const on = this.rows.filter(r => r.on).length;
        const off = this.rows.length - on;
        const locked = this.rows.filter(r => r.locked).length;
        if (this.only && !off) {
            this.only = false;
        }
        this.$root.find('.jbw-head').html(
            `<button type="button" class="jbw-chip jbw-pick${this.only ? '' : ' on'}" data-filter="all">${this.esc(this.tr('all'))} <b>${this.rows.length}</b></button>` +
            `<span class="jbw-chip"><i class="jbw-dot ok"></i>${this.esc(this.tr('running', { n: on }))}</span>` +
            (off ? `<button type="button" class="jbw-chip jbw-pick${this.only ? ' on' : ''}" data-filter="stopped"><i class="jbw-dot bad"></i>${this.esc(this.tr('stopped', { n: off }))}</button>` : '') +
            (locked ? `<span class="jbw-chip"><svg class="jbw-lock" viewBox="0 0 24 24" aria-hidden="true">${ICONS.lock}</svg>${this.esc(this.tr('locked', { n: locked }))}</span>` : ''));
        const q = this.query;
        const list = this.rows.filter(r => (!this.only || !r.on) &&
            (!q || (r.desc + ' ' + r.name).toLowerCase().indexOf(q) !== -1));
        const $box = this.$root.find('.jbw-list');
        if (!list.length) {
            $box.html(`<div class="jbw-empty">${this.esc(this.tr('none'))}</div>`);
            return;
        }
        $box.html(list.map(r => {
            const busy = this.busy[r.id];
            let acts = '';
            if (busy) {
                acts = '<span class="jbw-spin" aria-hidden="true"></span>';
            } else {
                acts = this.btn('restart', r.id, this.tr('restart'));
                if (!r.locked) {
                    acts += r.on ? this.btn('stop', r.id, this.tr('stop')) : this.btn('start', r.id, this.tr('start'));
                }
            }
            const sub = this.failed === r.id ? `<span class="jbw-sub jbw-err">${this.esc(this.tr('failed'))}</span>` :
                `<span class="jbw-sub">${this.esc(r.id)}</span>`;
            const lock = r.locked ? `<svg class="jbw-lock" viewBox="0 0 24 24" role="img" aria-label="${this.esc(this.tr('lockTip'))}"><title>${this.esc(this.tr('lockTip'))}</title>${ICONS.lock}</svg>` : '';
            return `<div class="jbw-srow${r.on ? '' : ' off'}"><span class="jbw-pill ${r.on ? 'ok' : 'bad'}">${this.esc(this.tr(r.on ? 'isRunning' : 'isStopped'))}</span>` +
                `<div class="jbw-main"><span class="jbw-name" title="${this.esc(r.desc)}">${this.esc(r.desc)}${lock}</span>${sub}</div>` +
                `<div class="jbw-acts">${acts}</div></div>`;
        }).join(''));
    }
}

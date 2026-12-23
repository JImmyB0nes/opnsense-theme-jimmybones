import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Neue Geräte',
    fresh: '{n} neu',
    clean: 'Alles bekannt',
    known: '{k} bekannt · {o} online',
    error: 'Gerätedaten sind nicht verfügbar.',
    off: 'Die Überwachung neuer Geräte ist ausgeschaltet.',
    settings: 'Einstellungen',
    learning: 'Lernphase: Beim ersten Lauf wurden alle Geräte als bekannt übernommen.',
    nothing: 'Keine neuen Geräte',
    since: 'Überwacht seit {t}',
    ackAll: 'Alle bestätigen',
    ack: 'Als bekannt markieren',
    isNew: 'NEU',
    recent: 'Zuletzt entdeckt',
    unknown: 'Unbekanntes Gerät',
    first: 'Zuerst gesehen {t}',
    lastSeen: 'Zuletzt gesehen {t}',
    online: 'online',
    offline: 'offline'
};

export default class JbNewDevices extends BaseWidget {
    constructor() {
        super();
        this.timeoutPeriod = 25000;
        this.retryLimit = 0;
        this.tickTimeout = 30;
        this.data = null;
        this.busy = false;
    }

    getGridOptions() {
        return { sizeToContent: 520 };
    }

    de() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    tr(key, vars = {}) {
        let s = (this.de() && DE[key]) || this.translations[key] || key;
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
        this.$root = $('<div class="jbw jbw-nd"><div class="jbw-head"><span class="jbw-pill jbw-ndsum"></span><span class="jbw-sum jbw-ndknown"></span>' +
            '<button type="button" class="jbw-act jbw-ndall" hidden></button></div><div class="jbw-ndbody"><div class="jbw-empty">…</div></div></div>');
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
            .on('click.jbw', '.jbw-ndall', () => this.ack('all'))
            .on('click.jbw', '.jbw-ndack', e => this.ack(e.currentTarget.dataset.mac));
        await this.load();
    }

    async onWidgetTick() {
        await this.load();
    }

    onWidgetClose() {
        this.closed = true;
        super.onWidgetClose();
    }

    post(mac) {
        return new Promise((resolve, reject) => {
            $.ajax({
                type: 'POST',
                url: '/api/jimmybones/widgets/devices',
                dataType: 'json',
                contentType: 'application/json',
                data: JSON.stringify({ ack: mac }),
                timeout: 25000,
                success: resolve,
                error: (x, s, e) => reject(e || s)
            });
        });
    }

    async ack(mac) {
        if (!mac || this.acking) {
            return;
        }
        this.acking = true;
        this.$root.find('.jbw-ndall, .jbw-ndack').prop('disabled', true);
        while (this.busy) {
            await this.sleep(100);
        }
        this.busy = true;
        this.$root.find('.jbw-ndall, .jbw-ndack').prop('disabled', true);
        let d = null;
        try {
            d = await this.post(mac);
        } catch (e) {
            d = null;
        }
        this.busy = false;
        this.acking = false;
        if (this.closed) {
            return;
        }
        if (d && Array.isArray(d.devices)) {
            this.data = d;
            this.render();
        } else {
            await this.load();
        }
    }

    async load() {
        if (this.busy) {
            return;
        }
        this.busy = true;
        let d = null;
        try {
            d = await this.ajaxCall('/api/jimmybones/widgets/devices');
        } catch (e) {
            d = null;
        }
        this.busy = false;
        if (!this.$root || this.closed) {
            return;
        }
        if (!d || !Array.isArray(d.devices)) {
            this.data = null;
            this.$root.find('.jbw-ndsum').text('').attr('class', 'jbw-pill jbw-ndsum');
            this.$root.find('.jbw-ndknown').text('');
            this.$root.find('.jbw-ndall').prop('hidden', true);
            this.$root.find('.jbw-ndbody').html(`<div class="jbw-empty">${this.esc(this.tr('error'))}</div>`);
            return;
        }
        this.data = d;
        this.render();
    }

    ago(t) {
        const s = Math.max(0, (this.data.now || Date.now() / 1000) - t);
        const rtf = new Intl.RelativeTimeFormat(this.de() ? 'de' : 'en', { numeric: 'auto' });
        if (s < 60) {
            return rtf.format(0, 'second');
        }
        if (s < 3600) {
            return rtf.format(-Math.round(s / 60), 'minute');
        }
        if (s < 86400) {
            return rtf.format(-Math.round(s / 3600), 'hour');
        }
        return rtf.format(-Math.round(s / 86400), 'day');
    }

    stamp(t) {
        return new Date(t * 1000).toLocaleString(this.de() ? 'de-DE' : undefined, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    link(title, mac) {
        return document.querySelector('#mainmenu a[href="/ui/jimmybones/device"]') ? `<a class="jbw-devlink" href="/ui/jimmybones/device#${encodeURIComponent(mac)}">${this.esc(title)}</a>` : this.esc(title);
    }

    row(r) {
        const title = r.name || r.vendor || this.tr('unknown');
        const sub = [r.ip, r.mac, r.intf].filter(Boolean).join(' · ');
        const extra = r.name && r.vendor ? r.vendor : '';
        return `<div class="jbw-ndrow${r.new ? ' new' : ''}">` +
            `<span class="jbw-dot ${r.online ? 'ok' : ''}" title="${this.esc(this.tr(r.online ? 'online' : 'offline'))}"></span>` +
            `<div class="jbw-main"><span class="jbw-name">${this.link(title, r.mac)}${r.new ? `<span class="jbw-tag">${this.esc(this.tr('isNew'))}</span>` : ''}</span>` +
            `<span class="jbw-sub" title="${this.esc([sub, extra, r.ip6].filter(Boolean).join('\n'))}">${this.esc(sub)}${extra ? ' · ' + this.esc(extra) : ''}</span></div>` +
            `<div class="jbw-side"><span title="${this.esc(this.stamp(r.first))}">${this.esc(this.ago(r.first))}</span>` +
            `<small title="${this.esc(this.stamp(r.last))}">${this.esc(r.online ? this.tr('online') : this.tr('lastSeen', { t: this.ago(r.last) }))}</small></div>` +
            (r.new ? `<button type="button" class="jbw-ndack" data-mac="${this.esc(r.mac)}" title="${this.esc(this.tr('ack'))}" aria-label="${this.esc(this.tr('ack'))}">` +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>' : '<span></span>') +
            '</div>';
    }

    render() {
        const d = this.data;
        const $sum = this.$root.find('.jbw-ndsum');
        if (!d.enabled) {
            $sum.text('').attr('class', 'jbw-pill jbw-ndsum');
            this.$root.find('.jbw-ndknown').text('');
            this.$root.find('.jbw-ndall').prop('hidden', true);
            this.$root.find('.jbw-ndbody').html(`<div class="jbw-upnone"><p>${this.esc(this.tr('off'))}</p><a href="/ui/jimmybones">${this.esc(this.tr('settings'))} →</a></div>`);
            return;
        }
        $sum.attr('class', 'jbw-pill jbw-ndsum' + (d.new ? ' warn' : '')).text(d.new ? this.tr('fresh', { n: d.new }) : this.tr('clean'));
        this.$root.find('.jbw-ndknown').text(d.known ? this.tr('known', { k: d.known, o: d.online }) : '');
        this.$root.find('.jbw-ndall').prop('hidden', d.new < 2).prop('disabled', false).text(this.tr('ackAll'));
        const fresh = d.devices.filter(r => r.new);
        const recent = d.devices.filter(r => !r.new).slice(0, 6);
        let html = '';
        if (fresh.length) {
            html += `<div class="jbw-ndlist">${fresh.map(r => this.row(r)).join('')}</div>`;
        } else {
            html += '<div class="jbw-ndok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>' +
                `<div><b>${this.esc(this.tr('nothing'))}</b><small>${this.esc(d.baseline ? this.tr('since', { t: this.stamp(d.baseline) }) : '')}</small></div></div>`;
        }
        if (recent.length) {
            html += `<div class="jbw-ndcap">${this.esc(this.tr('recent'))}</div><div class="jbw-ndlist">${recent.map(r => this.row(r)).join('')}</div>`;
        }
        if (d.baseline && d.now - d.baseline < 86400 && !d.devices.length) {
            html += `<div class="jbw-sphint">${this.esc(this.tr('learning'))}</div>`;
        }
        this.$root.find('.jbw-ndbody').html(html);
    }
}

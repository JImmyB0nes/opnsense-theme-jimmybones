import { pace } from './jb-prefs.js?v=3291455182';

export default class JbBase extends BaseWidget {
    constructor(words) {
        super();
        this.words = words;
        this.timeoutPeriod = 40000;
        this.retryLimit = 0;
        this.data = null;
        this.busy = false;
    }

    de() {
        return window.jbLocale && window.jbLocale.getLang() === 'de';
    }

    locale() {
        return this.de() ? 'de-DE' : undefined;
    }

    tr(key, vars = {}) {
        let s = (this.de() && this.words[key]) || this.translations[key] || key;
        Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', () => vars[k]); });
        return s;
    }

    esc(v) {
        return $('<span>').text(v === undefined || v === null ? '' : String(v)).html().replace(/"/g, '&quot;');
    }

    t(key, vars) {
        return this.esc(this.tr(key, vars));
    }

    count(v) {
        return Number(v || 0).toLocaleString(this.de() ? 'de-DE' : 'en-US');
    }

    bytes(b) {
        b = Number(b) || 0;
        const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
        let i = 0;
        while (b >= 1000 && i < u.length - 1) {
            b /= 1000;
            i++;
        }
        const nd = i === 0 ? 0 : b < 10 ? 2 : b < 100 ? 1 : 0;
        return b.toLocaleString(this.de() ? 'de-DE' : 'en-US', { minimumFractionDigits: nd, maximumFractionDigits: nd }) + ' ' + u[i];
    }

    date(ms, opts) {
        return new Date(ms).toLocaleString(this.locale(), opts || { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    }

    ago(sec) {
        const f = new Intl.RelativeTimeFormat(this.de() ? 'de' : 'en', { numeric: 'auto' });
        const s = Math.max(0, sec);
        if (s < 60) {
            return f.format(0, 'second');
        }
        if (s < 3600) {
            return f.format(-Math.round(s / 60), 'minute');
        }
        if (s < 86400) {
            return f.format(-Math.round(s / 3600), 'hour');
        }
        return f.format(-Math.round(s / 86400), 'day');
    }

    recall(key, allowed, fallback) {
        try {
            const v = localStorage.getItem(key);
            return allowed.includes(v) ? v : fallback;
        } catch (e) {
            return fallback;
        }
    }

    keep(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) { }
    }

    kpi(key, value, cls = '') {
        return `<div class="${cls}"><small>${this.t(key)}</small><b>${this.esc(value)}</b></div>`;
    }

    picks(attr, keys) {
        return keys.map(k => `<button type="button" class="jbw-chip jbw-pick" data-${attr}="${k}">${this.t(k)}</button>`).join('');
    }

    frame(cls, html) {
        if (!document.getElementById('jb-widgets-css')) {
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=4068994744">');
        }
        this.$root = $(`<div class="jbw ${cls}">${html}</div>`);
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async ready() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw');
    }

    async fetchQuiet(url) {
        try {
            return await this.ajaxCall(url);
        } catch (e) {
            return null;
        }
    }

    post(url, data) {
        return new Promise(resolve => {
            $.ajax({
                type: 'POST',
                url,
                dataType: 'json',
                contentType: 'application/json',
                data: JSON.stringify(data),
                timeout: this.timeoutPeriod,
                success: resolve,
                error: () => resolve(null)
            });
        });
    }

    deviceUrl(key) {
        return key && document.querySelector('#mainmenu a[href="/ui/jimmybones/device"]') ? '/ui/jimmybones/device#' + encodeURIComponent(key) : '';
    }

    deviceName(name, key) {
        const url = this.deviceUrl(key);
        return url ? `<a class="jbw-devlink" href="${url}">${this.esc(name)}</a>` : this.esc(name);
    }

    pct(v, digits = 1) {
        return Number(v || 0).toLocaleString(this.de() ? 'de-DE' : 'en-US', { maximumFractionDigits: digits }) + ' %';
    }

    note(sel, text, href, label) {
        this.$root.find(sel).html(`<div class="jbw-upnone"><p>${this.esc(text)}</p>${href ? `<a href="${href}">${this.esc(label)} →</a>` : ''}</div>`);
    }

    place($tip, el, below = false) {
        const box = this.$root[0].getBoundingClientRect();
        const r = el.getBoundingClientRect();
        $tip.removeClass('flip').addClass('on').css({ left: 0, top: 0 });
        const w = $tip.outerWidth();
        const h = $tip.outerHeight();
        const mid = r.left + r.width / 2 - box.left;
        const left = Math.max(0, Math.min(box.width - w, mid > box.width / 2 ? mid - w - 12 : mid + 12));
        let top = (below ? r.bottom : r.top) - box.top + 6;
        if (top + h > box.height) {
            top = Math.max(0, r.top - box.top - h - 6);
        }
        $tip.css({ left: left + 'px', top: top + 'px' });
    }

    onWidgetClose() {
        this.closed = true;
        super.onWidgetClose();
    }
}

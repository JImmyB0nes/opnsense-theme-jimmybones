import { pace } from './jb-prefs.js?v=3291455182';

const DE = {
    title: 'JB Picture',
    none: 'Noch kein Bild hinterlegt.',
    upload: 'Bild hochladen',
    open: 'In voller Größe öffnen'
};

export default class JbPicture extends BaseWidget {
    constructor() {
        super();
        this.tickTimeout = 300;
        this.src = '';
    }

    getGridOptions() {
        return { sizeToContent: 650 };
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
            $('head').append('<link id="jb-widgets-css" rel="stylesheet" href="/ui/js/widgets/jb-widgets.css?v=4068994744">');
        }
        this.$root = $('<div class="jbw jbw-pic"><div class="jbw-frame"><div class="jbw-empty">…</div></div></div>');
        this.$root.attr('id', 'jbw-' + this.id);
        return this.$root;
    }

    async onMarkupRendered() {
        await pace(this);
        const el = document.getElementById('jbw-' + this.id);
        if (el) {
            this.$root = $(el);
        }
        this.$root.off('.jbw').on('click.jbw', '.jbw-zoom', () => {
            if (!this.src) {
                return;
            }
            const $o = $('<div class="jbw-lightbox"><img alt=""></div>');
            $o.find('img').attr('src', this.src);
            const close = () => {
                $o.remove();
                $(document).off('keydown.jbwpic');
            };
            $('.jbw-lightbox').remove();
            $(document).off('keydown.jbwpic').on('keydown.jbwpic', e => {
                if (e.key === 'Escape') {
                    close();
                }
            });
            $o.on('click', close);
            $('body').append($o);
        });
    }

    async onWidgetTick() {
        let d = null;
        try {
            d = await this.ajaxCall('/api/core/dashboard/picture');
        } catch (e) {
            d = null;
        }
        const $f = this.$root.find('.jbw-frame');
        if (!d || d.result !== 'ok' || !d.picture || !/^image\/(png|jpeg|gif)$/.test(String(d.mime))) {
            this.src = '';
            $f.removeClass('has').html(
                '<div class="jbw-pic-none"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/>' +
                '<circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>' +
                `<span>${this.esc(this.tr('none'))}</span><a class="jbw-chip jbw-pick" href="/system_general.php">${this.esc(this.tr('upload'))}</a></div>`);
            return;
        }
        const mime = /^image\/[a-z0-9.+-]+$/i.test(String(d.mime || '')) ? d.mime : 'image/png';
        const src = `data:${mime};base64,${String(d.picture).replace(/[^A-Za-z0-9+/=]/g, '')}`;
        if (src === this.src) {
            return;
        }
        this.src = src;
        $f.addClass('has').html('<div class="jbw-pic-bg"></div><img class="jbw-pic-img" alt="">' +
            `<button type="button" class="jbw-zoom" title="${this.esc(this.tr('open'))}" aria-label="${this.esc(this.tr('open'))}">` +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></button>');
        $f.find('.jbw-pic-bg').css('background-image', `url("${src}")`);
        $f.find('.jbw-pic-img').attr('src', src);
    }
}

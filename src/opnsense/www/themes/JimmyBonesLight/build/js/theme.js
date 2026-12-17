(function () {
    'use strict';

    var DARK_DIR = '/themes/JimmyBones/';
    var LIGHT_DIR = '/themes/JimmyBonesLight/';
    var STORE_KEY = 'jimmybones-mode';

    function themedNodes() {
        return Array.prototype.slice.call(
            document.querySelectorAll('link[href*="/themes/JimmyBones"], img[src*="/themes/JimmyBones"]'));
    }
    function attrOf(el) {
        return el.tagName === 'IMG' ? 'src' : 'href';
    }
    function serverMode() {
        var nodes = themedNodes();
        for (var i = 0; i < nodes.length; i++) {
            var v = nodes[i].getAttribute(attrOf(nodes[i])) || '';
            if (v.indexOf(LIGHT_DIR) !== -1) {
                return 'light';
            }
            if (v.indexOf(DARK_DIR) !== -1) {
                return 'dark';
            }
        }
        return 'dark';
    }
    var SERVER_MODE = serverMode();
    var PREF = 'server';
    try {
        var stored = window.localStorage.getItem(STORE_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'auto') {
            PREF = stored;
        }
    } catch (e) { }
    var OS_DARK = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function resolveMode(pref) {
        if (pref === 'auto') {
            return OS_DARK && !OS_DARK.matches ? 'light' : 'dark';
        }
        return pref === 'server' ? SERVER_MODE : pref;
    }
    var MODE = resolveMode(PREF);
    if (PREF === 'auto' && OS_DARK) {
        var onOsChange = function () {
            if (resolveMode('auto') !== MODE) {
                window.location.reload();
            }
        };
        if (OS_DARK.addEventListener) {
            OS_DARK.addEventListener('change', onOsChange);
        } else if (OS_DARK.addListener) {
            OS_DARK.addListener(onOsChange);
        }
    }

    function swapNodes(root) {
        if (MODE === SERVER_MODE) {
            return;
        }
        var from = MODE === 'light' ? DARK_DIR : LIGHT_DIR;
        var to = MODE === 'light' ? LIGHT_DIR : DARK_DIR;
        var nodes = root ? Array.prototype.slice.call(
            root.querySelectorAll('img[src*="' + from + '"]:not([data-jb-keep])')) : themedNodes();
        nodes.forEach(function (el) {
            var a = attrOf(el);
            var v = el.getAttribute(a) || '';
            if (v.indexOf(from) !== -1) {
                el.setAttribute(a, v.replace(from, to));
            }
        });
    }
    swapNodes(null);
    document.documentElement.classList.add(MODE === 'light' ? 'jb-light' : 'jb-dark');

    var CUSTOM = '/ui/themes/JimmyBones/build/custom/';
    var IMAGES = '/ui/themes/JimmyBones/build/images/';
    var SET_KEY = 'jimmybones-settings';
    var FEAT_DEFAULT = {
        livebar: true, badges: true, toasts: true, transitions: true, animations: true, kpi: true,
        tabletools: true, mono: true, loglevels: true, shortcuts: true, loginstatus: false, pwa: true
    };
    var SETTINGS = null;
    try {
        SETTINGS = JSON.parse(window.localStorage.getItem(SET_KEY) || 'null');
    } catch (e) {
        SETTINGS = null;
    }
    var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function feat(key) {
        var f = SETTINGS && SETTINGS.features;
        return f && typeof f[key] === 'boolean' ? f[key] : FEAT_DEFAULT[key];
    }
    function safeUrl(img) {
        var u = img && typeof img.url === 'string' ? img.url : '';
        return /^\/ui\/themes\/JimmyBones\/build\/custom\/[\w.-]+$/.test(u) ? u : null;
    }
    function brandLogo() {
        if (!SETTINGS) {
            return null;
        }
        return (MODE === 'light' && safeUrl(SETTINGS.logoLight)) || safeUrl(SETTINGS.logo);
    }
    function brandIcon() {
        return SETTINGS ? safeUrl(SETTINGS.icon) : null;
    }
    function applyFeatureClasses() {
        var h = document.documentElement;
        Object.keys(FEAT_DEFAULT).forEach(function (k) {
            h.classList.toggle('jb-no-' + k, !feat(k));
        });
    }
    function applyBrandStyle() {
        var css = '';
        var logo = brandLogo();
        var icon = brandIcon();
        if (logo) {
            css += 'img[src*="/build/images/default-logo"]:not([data-jb-keep]){content:url("' + logo + '")}';
        }
        if (icon) {
            css += 'img[src*="/build/images/icon-logo"]:not([data-jb-keep]){content:url("' + icon + '")}';
        }
        if (feat('transitions') && !REDUCED) {
            css += '@view-transition{navigation:auto}';
        }
        var el = document.getElementById('jb-settings-style');
        if (!el) {
            el = document.createElement('style');
            el.id = 'jb-settings-style';
            (document.head || document.documentElement).appendChild(el);
        }
        el.textContent = css;
    }
    function applyBrandImgs() {
        var logo = brandLogo();
        var icon = brandIcon();
        Array.prototype.forEach.call(document.querySelectorAll('img[src*="/build/images/default-logo"]:not([data-jb-keep]),' +
                'img[src*="/build/images/icon-logo"]:not([data-jb-keep]),img[data-jb-orig]'), function (img) {
            var orig = img.getAttribute('data-jb-orig') || img.getAttribute('src');
            var want = orig.indexOf('icon-logo') !== -1 ? icon : logo;
            if (want) {
                img.setAttribute('data-jb-orig', orig);
                if (img.getAttribute('src') !== want) {
                    img.setAttribute('src', want);
                }
            } else if (img.getAttribute('data-jb-orig')) {
                img.setAttribute('src', orig);
                img.removeAttribute('data-jb-orig');
            }
        });
        var fav = document.querySelector('link[rel~="icon"]');
        if (fav) {
            if (!fav.getAttribute('data-jb-orig')) {
                fav.setAttribute('data-jb-orig', fav.getAttribute('href') || '');
            }
            var href = icon || fav.getAttribute('data-jb-orig');
            if (href && fav.getAttribute('href') !== href) {
                fav.setAttribute('href', href);
            }
        }
    }
    function addHeadTags() {
        var head = document.head;
        if (!head) {
            return;
        }
        function tag(name, attrs, sel) {
            var el = head.querySelector(sel);
            if (!el) {
                el = document.createElement(name);
                el.setAttribute('data-jb', '1');
                head.appendChild(el);
            }
            Object.keys(attrs).forEach(function (k) {
                el.setAttribute(k, attrs[k]);
            });
            return el;
        }
        tag('meta', { name: 'theme-color', content: MODE === 'light' ? '#f3f3f5' : '#121214' }, 'meta[name="theme-color"]');
        var on = feat('pwa') && SETTINGS !== null;
        var existing = head.querySelectorAll('[data-jb-pwa]');
        if (!on) {
            Array.prototype.forEach.call(existing, function (el) {
                el.parentNode.removeChild(el);
            });
            return;
        }
        var title = (SETTINGS && SETTINGS.appName) || 'JimmyBones';
        [
            ['link', { rel: 'manifest', href: CUSTOM + 'manifest.json' }, 'link[rel="manifest"]'],
            ['link', { rel: 'apple-touch-icon', href: brandIcon() || IMAGES + 'apple-touch-icon.png' }, 'link[rel="apple-touch-icon"]'],
            ['meta', { name: 'mobile-web-app-capable', content: 'yes' }, 'meta[name="mobile-web-app-capable"]'],
            ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }, 'meta[name="apple-mobile-web-app-capable"]'],
            ['meta', { name: 'apple-mobile-web-app-title', content: title }, 'meta[name="apple-mobile-web-app-title"]'],
            ['meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black' }, 'meta[name="apple-mobile-web-app-status-bar-style"]']
        ].forEach(function (t) {
            tag(t[0], t[1], t[2]).setAttribute('data-jb-pwa', '1');
        });
    }
    function refreshSettings() {
        if (!window.fetch) {
            return;
        }
        fetch(CUSTOM + 'settings.json', { cache: 'no-store', credentials: 'same-origin' })
            .then(function (r) {
                return r.ok ? r.json() : null;
            })
            .then(function (s) {
                var before = SETTINGS ? SETTINGS.hash : null;
                if (s && typeof s === 'object' && s.features) {
                    SETTINGS = s;
                    try {
                        window.localStorage.setItem(SET_KEY, JSON.stringify(s));
                    } catch (e) { }
                } else {
                    SETTINGS = null;
                    try {
                        window.localStorage.removeItem(SET_KEY);
                    } catch (e) { }
                }
                if ((SETTINGS ? SETTINGS.hash : null) !== before) {
                    applyFeatureClasses();
                    applyBrandStyle();
                    applyBrandImgs();
                    addHeadTags();
                }
            })
            .catch(function () { });
    }
    applyFeatureClasses();
    applyBrandStyle();
    addHeadTags();
    if (!REDUCED) {
        document.documentElement.classList.add('jb-motion');
    }

    var SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2' +
        'l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>';
    var MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
    function nextPref() {
        return MODE === 'light' ? 'dark' : 'light';
    }
    function setMode(pref) {
        try {
            if (pref === 'server') {
                window.localStorage.removeItem(STORE_KEY);
            } else {
                window.localStorage.setItem(STORE_KEY, pref);
            }
        } catch (e) { }
        window.location.reload();
    }
    window.jbMode = { pref: PREF, mode: MODE, set: setMode };
    function modeIcon() {
        return (MODE === 'light' ? SUN : MOON) +
            (PREF === 'auto' ? '<span class="jb-mode-auto-badge" aria-hidden="true">A</span>' : '');
    }
    function toggleMode(ev) {
        ev.preventDefault();
        setMode(nextPref());
    }
    function makeModeButton(className, id) {
        var a = document.createElement('a');
        a.href = '#';
        a.className = className;
        if (id) {
            a.id = id;
        }
        a.setAttribute('role', 'button');
        a.title = (nextPref() === 'light' ? 'Switch to light mode' : 'Switch to dark mode') +
            (PREF === 'auto' ? ' (currently automatic)' : '');
        a.setAttribute('aria-label', a.title);
        a.innerHTML = modeIcon();
        a.addEventListener('click', toggleMode);
        return a;
    }

    function addModeToggle() {
        var nav = document.querySelector('.page-head .navbar-right');
        if (nav && !document.getElementById('jb-mode-toggle')) {
            var li = document.createElement('li');
            li.className = 'jb-mode-item';
            li.appendChild(makeModeButton('', 'jb-mode-toggle'));
            var status = document.getElementById('system_status');
            var statusLi = status ? status.closest('li') : null;
            nav.insertBefore(li, statusLi || nav.firstChild);
        }
        var header = document.querySelector('.page-head .navbar-header');
        if (header && !header.querySelector('.jb-mode-mobile')) {
            var toggle = header.querySelector('.navbar-toggle');
            var btn = makeModeButton('jb-mode-mobile');
            if (toggle && toggle.nextSibling) {
                header.insertBefore(btn, toggle.nextSibling);
            } else {
                header.appendChild(btn);
            }
        }
    }

    var LIGHT = MODE === 'light';
    var FONT = "'Space Grotesk', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
    var TEXT = LIGHT ? '#44444e' : '#d4d4d4';
    var GRID = LIGHT ? 'rgba(13, 13, 18, 0.08)' : 'rgba(255, 255, 255, 0.07)';
    var CARD = LIGHT ? '#ffffff' : '#242424';
    var PALETTE = ['#ff6a33', '#4fa8f0', '#ffb800', '#5fd07a', '#c77dff',
                   '#ff5a4f', '#2dd4bf', '#f472b6', '#a3a3a3', '#facc15'];
    var COLOR_MAP = {
        '#d94f00': '#ff6a33',
        '#e5e5e5': LIGHT ? '#e8e8ed' : '#333333',
        '#a8c49b': '#ffb800'
    };
    var ACCENT = '#ff6a33';
    var WARN = '#ffb347';
    var CRIT = '#ff5a4f';

    function mapColor(c) {
        if (typeof c !== 'string' || c.charAt(0) !== '#' || c.length < 7) {
            return c;
        }
        var key = c.slice(0, 7).toLowerCase();
        return COLOR_MAP[key] ? COLOR_MAP[key] + c.slice(7) : c;
    }

    function mapValue(v) {
        return Array.isArray(v) ? v.map(mapColor) : mapColor(v);
    }

    function patchPalette(C) {
        try {
            var cls = C.colorschemes && C.colorschemes.tableau && C.colorschemes.tableau.Classic10;
            if (Array.isArray(cls)) {
                for (var i = 0; i < cls.length && i < PALETTE.length; i++) {
                    cls[i] = PALETTE[i];
                }
            }
        } catch (e) { }
    }

    function apply() {
        var C = window.Chart;
        if (!C || !C.defaults) {
            return false;
        }
        if (C.__jimmybones) {
            return true;
        }
        C.__jimmybones = true;

        var d = C.defaults;
        d.color = TEXT;
        d.borderColor = GRID;
        if (d.font) {
            d.font.family = FONT;
            d.font.size = 12;
        }
        if (d.elements && d.elements.arc) {
            d.elements.arc.borderColor = CARD;
            d.elements.arc.borderWidth = 2;
        }
        if (d.elements && d.elements.line) {
            d.elements.line.borderWidth = 2;
            d.elements.line.tension = 0.35;
        }
        if (d.elements && d.elements.point) {
            d.elements.point.radius = 0;
            d.elements.point.hoverRadius = 4;
        }
        if (d.plugins && d.plugins.tooltip) {
            var t = d.plugins.tooltip;
            t.backgroundColor = 'rgba(10, 10, 10, 0.95)';
            t.borderColor = 'rgba(255, 255, 255, 0.14)';
            t.borderWidth = 1;
            t.cornerRadius = 10;
            t.padding = 10;
            t.titleColor = '#ffffff';
            t.bodyColor = '#dddddd';
            t.titleFont = { family: FONT, weight: '600' };
            t.bodyFont = { family: FONT };
            t.boxPadding = 4;
        }
        if (d.plugins && d.plugins.legend && d.plugins.legend.labels) {
            var l = d.plugins.legend.labels;
            l.color = TEXT;
            l.usePointStyle = true;
            l.pointStyle = 'rectRounded';
            l.boxWidth = 10;
            l.boxHeight = 10;
            l.padding = 12;
            l.font = { family: FONT, size: 12 };
        }

        patchPalette(C);

        function fitLegend(chart, width) {
            var type = chart.config && chart.config.type;
            var legend = chart.options && chart.options.plugins && chart.options.plugins.legend;
            if ((type !== 'doughnut' && type !== 'pie') || !legend || legend.display === false || !width) {
                return;
            }
            if (chart.$jbLegendPos === undefined) {
                chart.$jbLegendPos = legend.position || 'top';
            }
            var side = chart.$jbLegendPos === 'left' || chart.$jbLegendPos === 'right';
            legend.position = side && width < 460 ? 'bottom' : chart.$jbLegendPos;
        }
        if (typeof C.register === 'function') {
            C.register({
                id: 'jimmybones',
                resize: function (chart, args) {
                    fitLegend(chart, args && args.size ? args.size.width : chart.width);
                },
                beforeUpdate: function (chart) {
                    fitLegend(chart, chart.width);
                    var type = chart.config && chart.config.type;
                    var datasets = (chart.data && chart.data.datasets) || [];
                    datasets.forEach(function (ds) {
                        ['backgroundColor', 'hoverBackgroundColor', 'borderColor',
                         'pointBackgroundColor', 'pointBorderColor'].forEach(function (k) {
                            if (ds[k] !== undefined) {
                                ds[k] = mapValue(ds[k]);
                            }
                        });
                        if (type === 'line' && typeof ds.backgroundColor === 'string' &&
                                /^#[0-9a-fA-F]{8}$/.test(ds.backgroundColor)) {
                            ds.backgroundColor = ds.backgroundColor.slice(0, 7) + '38';
                        }
                        if (type === 'doughnut' || type === 'pie') {
                            ds.borderColor = CARD;
                            ds.borderWidth = 2;
                            ds.hoverBorderColor = CARD;
                        }
                    });
                    var o = (chart.config && chart.config.options) || chart.options || {};
                    var isGauge = type === 'doughnut' && o.circumference === 180;
                    if (isGauge && o.cutout === '60%') {
                        o.cutout = '72%';
                    }
                    if (isGauge && datasets[0] && Array.isArray(datasets[0].data) &&
                            Array.isArray(datasets[0].backgroundColor)) {
                        var data = datasets[0].data.map(Number);
                        var sum = data.reduce(function (a, b) { return a + (isFinite(b) ? b : 0); }, 0);
                        var ratio = sum > 0 ? data[0] / sum : 0;
                        var bg = datasets[0].backgroundColor.slice();
                        var col = ratio >= 0.9 ? CRIT : (ratio >= 0.8 ? WARN : ACCENT);
                        if (typeof bg[0] === 'string' && bg[0].charAt(0) === '#') {
                            bg[0] = col;
                            datasets[0].backgroundColor = bg;
                            chart.$jbLevel = ratio >= 0.9 ? 'crit' : (ratio >= 0.8 ? 'warn' : '');
                        }
                        if (sum > 0) {
                            gaugeKpi(chart, ratio);
                        }
                    }
                    if (C.defaults.color !== TEXT) {
                        C.defaults.color = TEXT;
                    }
                    if (C.defaults.borderColor !== GRID) {
                        C.defaults.borderColor = GRID;
                    }
                },
                beforeDatasetsDraw: function (chart) {
                    if (chart.$jbLevel) {
                        C.defaults.color = chart.$jbLevel === 'crit' ? CRIT : WARN;
                    }
                },
                afterDatasetsDraw: function (chart) {
                    if (chart.$jbLevel) {
                        C.defaults.color = TEXT;
                    }
                }
            });
        }
        return true;
    }

    if (!apply()) {
        document.addEventListener('DOMContentLoaded', apply);
        window.addEventListener('load', apply);
    }

    var MONO_RE = new RegExp('^(?:' + [
        '(?:\\d{1,3}\\.){3}\\d{1,3}(?:\\/\\d{1,2})?(?::\\d{1,5})?',
        '\\[?[0-9a-fA-F]{0,4}(?::[0-9a-fA-F]{0,4}){2,7}(?:%[\\w.]+)?\\]?(?:\\/\\d{1,3})?(?::\\d{1,5})?',
        '(?:[0-9a-fA-F]{2}[:-]){5}[0-9a-fA-F]{2}'
    ].join('|') + ')$');
    var SKIP = 'script,style,textarea,input,select,option,code,pre,svg,canvas,.jb-mono,#mainmenu,.navbar,[contenteditable]';
    var SCOPE = 'td,th,.tabulator-cell,.widget-content,dd,.list-group-item-text';

    function monoText(node) {
        if (!feat('mono')) {
            return;
        }
        var txt = node.nodeValue;
        var t = txt.trim();
        if (t.length < 7 || t.length > 64 || !/[.:]/.test(t) || !MONO_RE.test(t)) {
            return;
        }
        var parent = node.parentElement;
        if (!parent || parent.closest(SKIP) || !parent.closest(SCOPE)) {
            return;
        }
        var span = document.createElement('span');
        span.className = 'jb-mono';
        span.textContent = txt;
        parent.replaceChild(span, node);
    }

    function monoScan(root) {
        if (!root || root.nodeType !== 1 && root.nodeType !== 3) {
            return;
        }
        if (root.nodeType === 3) {
            monoText(root);
            return;
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        var list = [];
        while (walker.nextNode()) {
            list.push(walker.currentNode);
        }
        list.forEach(monoText);
    }

    var pending = new Set();
    var scheduled = false;
    function schedule(node) {
        pending.add(node);
        if (!scheduled) {
            scheduled = true;
            window.requestAnimationFrame(function () {
                scheduled = false;
                var nodes = Array.from(pending);
                pending.clear();
                nodes.forEach(function (n) {
                    if (n.isConnected) {
                        monoScan(n);
                        tagSeverity(n.nodeType === 1 ? n : n.parentElement);
                    }
                });
            });
        }
    }

    function startMono() {
        if (!document.body || !window.MutationObserver) {
            return;
        }
        schedule(document.body);
        new MutationObserver(function (mutations) {
            mutations.forEach(function (m) {
                if (m.type === 'characterData') {
                    schedule(m.target);
                } else {
                    m.addedNodes.forEach(schedule);
                }
            });
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }

    function currentInterface() {
        var m = /(?:^|[#&])interface=([^&]*)/.exec(window.location.hash || '');
        if (m) {
            return decodeURIComponent(m[1]);
        }
        var sel = document.getElementById('interface_select');
        return sel && sel.value ? sel.value : '';
    }

    function fixHashMenu() {
        var links = document.querySelectorAll('#mainmenu a.menu-level-3-item[href*="#interface="]');
        if (!links.length) {
            return;
        }
        var path = window.location.pathname.replace(/\/+$/, '');
        var iface = currentInterface();
        Array.prototype.forEach.call(links, function (a) {
            var u = a.getAttribute('href');
            var p = u.split('#')[0].replace(/\/+$/, '');
            var h = /interface=([^&]*)/.exec(u.split('#')[1] || '');
            var on = p === path && h && decodeURIComponent(h[1]) === iface;
            a.classList.toggle('active', !!on);
        });
    }

    function initRulesMenu() {
        if (!document.querySelector('#mainmenu a[href*="#interface="]')) {
            return;
        }
        fixHashMenu();
        window.addEventListener('hashchange', function () {
            var sel = document.getElementById('interface_select');
            var want = currentInterface();
            if (sel && want && sel.value !== want) {
                window.location.reload();
                return;
            }
            fixHashMenu();
        });
        var orig = window.history.replaceState;
        window.history.replaceState = function () {
            var r = orig.apply(this, arguments);
            setTimeout(fixHashMenu, 0);
            return r;
        };
        if (window.jQuery) {
            window.jQuery(document).on('changed.bs.select', '#interface_select', function () {
                setTimeout(fixHashMenu, 0);
            });
        }
    }

    function initMobileDrawer() {
        document.addEventListener('click', function (ev) {
            var nav = document.getElementById('navigation');
            if (!nav || !nav.classList.contains('in') || window.innerWidth >= 768) {
                return;
            }
            if (nav.contains(ev.target) || ev.target.closest('.navbar-toggle')) {
                return;
            }
            if (window.jQuery && typeof window.jQuery.fn.collapse === 'function') {
                window.jQuery(nav).collapse('hide');
            } else {
                nav.classList.remove('in');
            }
        }, true);
    }

    function initLogin() {
        if (!document.body || !document.body.classList.contains('page-login')) {
            return;
        }
        var box = document.querySelector('.login-modal-container');
        var content = box && box.querySelector('.login-modal-content');
        if (!box || !content || box.querySelector('.jb-login-info')) {
            return;
        }
        var lang = document.documentElement.lang || navigator.language || 'en';
        var info = document.createElement('div');
        info.className = 'jb-login-info';
        info.innerHTML = '<div><div class="jb-login-clock"></div><div class="jb-login-date"></div></div>' +
            '<div class="jb-login-host"></div>';
        info.querySelector('.jb-login-host').textContent = window.location.hostname || '';
        info.querySelector('.jb-login-host').title = window.location.host || '';
        content.insertBefore(info, content.firstChild);
        var clock = info.querySelector('.jb-login-clock');
        var date = info.querySelector('.jb-login-date');
        function tick() {
            var now = new Date();
            try {
                var parts = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).formatToParts(now);
                var main = '', ampm = '';
                parts.forEach(function (pt) {
                    if (pt.type === 'dayPeriod') {
                        ampm += pt.value;
                    } else {
                        main += pt.value;
                    }
                });
                main = main.trim();
                if (clock.getAttribute('data-t') !== main + ampm) {
                    clock.setAttribute('data-t', main + ampm);
                    clock.textContent = main;
                    if (ampm) {
                        var sp = document.createElement('span');
                        sp.className = 'jb-ampm';
                        sp.textContent = ampm;
                        clock.appendChild(sp);
                    }
                }
                date.textContent = now.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            } catch (e) {
                clock.textContent = now.toTimeString().slice(0, 5);
                date.textContent = now.toDateString();
            }
        }
        tick();
        setInterval(tick, 1000);
        var errBox = document.getElementById('inputerrors');
        if (errBox && errBox.textContent.replace(/\u00a0/g, ' ').trim()) {
            errBox.classList.add('jb-has-error');
            errBox.setAttribute('role', 'alert');
        }

        box.appendChild(makeModeButton('jb-login-mode'));
        loginStatus(content, info);
    }

    function initShortcuts() {
        var box = document.getElementById('menu_search_box');
        if (!box || !feat('shortcuts')) {
            return;
        }
        var mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
        if (!box.getAttribute('placeholder')) {
            box.setAttribute('placeholder', 'Search menu');
        }
        if (!box.parentNode.querySelector('.jb-kbd')) {
            var k = document.createElement('span');
            k.className = 'jb-kbd';
            k.textContent = mac ? '⌘K' : 'Ctrl K';
            box.parentNode.appendChild(k);
        }
        document.addEventListener('keydown', function (e) {
            var t = e.target || {};
            var tag = (t.tagName || '').toLowerCase();
            var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
            var isK = (e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
            var isSlash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing;
            if (!isK && !isSlash) {
                return;
            }
            if (document.querySelector('.modal.in, .modal.show')) {
                return;
            }
            if (box.offsetParent === null) {
                return;
            }
            e.preventDefault();
            box.focus();
            box.select();
        });
    }

    var SEV = {
        emergency: 'crit', alert: 'crit', critical: 'crit', crit: 'crit', emerg: 'crit',
        error: 'error', err: 'error',
        warning: 'warning', warn: 'warning',
        notice: 'notice',
        informational: 'info', info: 'info',
        debug: 'debug'
    };
    function tagSeverity(root) {
        if (!root || !root.querySelectorAll || !feat('loglevels')) {
            return;
        }
        var cells = root.querySelectorAll('.tabulator-cell[tabulator-field="severity"], td[data-column-id="severity"]');
        if (root.matches && root.matches('.tabulator-cell[tabulator-field="severity"]')) {
            cells = [root];
        }
        Array.prototype.forEach.call(cells, function (cell) {
            var txt = (cell.textContent || '').trim();
            var level = SEV[txt.toLowerCase()];
            var row = cell.closest('.tabulator-row, tr');
            if (row) {
                row.classList.remove('jb-row-sev-crit', 'jb-row-sev-error', 'jb-row-sev-warning', 'jb-row-sev-debug');
            }
            if (!level) {
                return;
            }
            var badge = cell.querySelector('.jb-sev');
            if (!badge || badge.textContent !== txt) {
                cell.textContent = '';
                badge = document.createElement('span');
                badge.className = 'jb-sev jb-sev-' + txt.toLowerCase();
                badge.textContent = txt;
                cell.appendChild(badge);
            }
            if (row && level !== 'notice' && level !== 'info') {
                row.classList.add('jb-row-sev-' + level);
            }
        });
    }

    function fmtRate(bits) {
        var u = ['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s'];
        var i = 0;
        while (bits >= 1000 && i < u.length - 1) {
            bits /= 1000;
            i++;
        }
        return (bits >= 100 || i === 0 ? Math.round(bits) : bits.toFixed(1)) + ' ' + u[i];
    }
    function getJSON(url) {
        return fetch(url, { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
            .then(function (r) {
                if (!r.ok) {
                    throw new Error(r.status);
                }
                return r.json();
            });
    }
    function sparkSvg(series, w, h, cls) {
        var n = series[0].length;
        if (n < 2) {
            return '';
        }
        var all = [];
        series.forEach(function (s) {
            all = all.concat(s);
        });
        var max = Math.max.apply(null, all.concat([1]));
        function pts(arr) {
            return arr.map(function (v, i) {
                return (i / (n - 1) * w).toFixed(1) + ' ' + (h - 1.5 - (v / max) * (h - 3)).toFixed(1);
            });
        }
        var rx = pts(series[0]);
        var out = '<svg class="' + cls + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h +
            '" preserveAspectRatio="none" aria-hidden="true">' +
            '<path class="jb-sp-rx-area" d="M0 ' + h + ' L' + rx.join(' L') + ' L' + w + ' ' + h + ' Z"/>' +
            '<path class="jb-sp-rx" d="M' + rx.join(' L') + '"/>';
        if (series[1]) {
            out += '<path class="jb-sp-tx" d="M' + pts(series[1]).join(' L') + '"/>';
        }
        return out + '</svg>';
    }
    function initStats() {
        var nav = document.querySelector('.page-head .navbar-right');
        if (!feat('livebar') || !nav || document.body.classList.contains('page-login') ||
                document.querySelector('.jb-stats')) {
            return;
        }
        var li = document.createElement('li');
        li.className = 'jb-stats';
        li.innerHTML =
            '<a class="jb-stat jb-stat-load" href="/ui/diagnostics/activity" aria-label="System load">' +
            '<span class="jb-stat-k">Load</span><span class="jb-stat-v">–</span>' +
            '<span class="jb-pop" role="tooltip"><span class="jb-pop-t">System load</span>' +
            '<span class="jb-pop-row"><span>1 minute</span><b class="jb-l1">–</b></span>' +
            '<span class="jb-pop-row"><span>5 minutes</span><b class="jb-l5">–</b></span>' +
            '<span class="jb-pop-row"><span>15 minutes</span><b class="jb-l15">–</b></span>' +
            '<span class="jb-pop-row jb-pop-sep"><span>Uptime</span><b class="jb-up-t">–</b></span></span></a>' +
            '<a class="jb-stat jb-stat-mem" href="/ui/diagnostics/activity" aria-label="Memory">' +
            '<span class="jb-stat-k">RAM</span><span class="jb-bar"><i></i></span><span class="jb-stat-v">–</span>' +
            '<span class="jb-pop" role="tooltip"><span class="jb-pop-t">Memory</span>' +
            '<span class="jb-pop-bar"><i></i></span>' +
            '<span class="jb-pop-row"><span>Used</span><b class="jb-m-used">–</b></span>' +
            '<span class="jb-pop-row"><span>ZFS cache (ARC)</span><b class="jb-m-arc">–</b></span>' +
            '<span class="jb-pop-row"><span>Total</span><b class="jb-m-total">–</b></span></span></a>' +
            '<a class="jb-stat jb-stat-net" href="/ui/diagnostics/traffic" aria-label="WAN throughput">' +
            '<span class="jb-stat-k">WAN</span><span class="jb-spark-box"></span>' +
            '<span class="jb-down">▼</span><span class="jb-stat-v jb-rx">–</span>' +
            '<span class="jb-up">▲</span><span class="jb-stat-v jb-tx">–</span>' +
            '<span class="jb-pop jb-pop-net" role="tooltip"><span class="jb-pop-t"><span class="jb-n-name">WAN</span>' +
            '<small>last 3 minutes</small></span><span class="jb-pop-chart"></span>' +
            '<span class="jb-pop-grid"><span></span><em>now</em><em>avg</em><em>peak</em>' +
            '<span class="jb-down">▼ Download</span><b class="jb-n-rx-now">–</b><b class="jb-n-rx-avg">–</b><b class="jb-n-rx-max">–</b>' +
            '<span class="jb-up">▲ Upload</span><b class="jb-n-tx-now">–</b><b class="jb-n-tx-avg">–</b><b class="jb-n-tx-max">–</b>' +
            '</span></span></a>';
        li.style.display = 'none';
        var first = nav.querySelector('#menu_messages') || nav.firstChild;
        nav.insertBefore(li, first);

        var q = function (sel) { return li.querySelector(sel); };
        var failed = { load: 0, mem: 0, net: 0 };
        var timer = null;
        var tickNo = 0;
        var NET_KEY = 'jb-net';
        var net = { last: null, s: [] };
        try {
            var saved = JSON.parse(window.sessionStorage.getItem(NET_KEY) || 'null');
            if (saved && Array.isArray(saved.s)) {
                net = saved;
            }
        } catch (e) { }

        function level(el, pct) {
            el.classList.toggle('jb-warn', pct >= 80 && pct < 90);
            el.classList.toggle('jb-crit', pct >= 90);
        }
        function show() {
            li.style.display = '';
        }
        function hideIfDead(key, el) {
            failed[key]++;
            if (failed[key] >= 2) {
                el.style.display = 'none';
            }
        }
        function mb(v) {
            var n = parseInt(v, 10);
            return isFinite(n) ? (n >= 10240 ? (n / 1024).toFixed(1) + ' GB' : n + ' MB') : '–';
        }
        function pollSlow() {
            getJSON('/api/diagnostics/system/system_resources').then(function (d) {
                var m = d && d.memory;
                if (!m || !m.total) {
                    throw new Error('n/a');
                }
                var arc = m.arc_frmt ? parseInt(m.arc_frmt, 10) : 0;
                var used = parseInt(m.used_frmt, 10) - arc;
                var pct = Math.max(0, Math.min(100, used / parseInt(m.total_frmt, 10) * 100));
                q('.jb-stat-mem > .jb-stat-v').textContent = Math.round(pct) + ' %';
                q('.jb-stat-mem .jb-bar > i').style.width = pct.toFixed(1) + '%';
                q('.jb-pop-bar > i').style.width = pct.toFixed(1) + '%';
                q('.jb-m-used').textContent = mb(used) + ' (' + Math.round(pct) + ' %)';
                q('.jb-m-arc').textContent = arc ? mb(arc) : '–';
                q('.jb-m-total').textContent = mb(m.total_frmt);
                level(q('.jb-stat-mem'), pct);
                show();
            }).catch(function () { hideIfDead('mem', q('.jb-stat-mem')); });

            getJSON('/api/diagnostics/system/system_time').then(function (d) {
                if (!d || !d.loadavg || !/\d/.test(d.loadavg)) {
                    throw new Error('n/a');
                }
                var parts = String(d.loadavg).split(',').map(function (x) { return x.trim(); });
                q('.jb-stat-load > .jb-stat-v').textContent = parts[0];
                q('.jb-l1').textContent = parts[0] || '–';
                q('.jb-l5').textContent = parts[1] || '–';
                q('.jb-l15').textContent = parts[2] || '–';
                q('.jb-up-t').textContent = d.uptime || '–';
                show();
            }).catch(function () { hideIfDead('load', q('.jb-stat-load')); });
        }
        function drawNet() {
            var s = net.s;
            if (!s.length) {
                return;
            }
            var rx = s.map(function (x) { return x[1]; });
            var tx = s.map(function (x) { return x[2]; });
            var cur = s[s.length - 1];
            function avg(a) {
                return a.reduce(function (p, c) { return p + c; }, 0) / a.length;
            }
            q('.jb-rx').textContent = fmtRate(cur[1]);
            q('.jb-tx').textContent = fmtRate(cur[2]);
            q('.jb-n-rx-now').textContent = fmtRate(cur[1]);
            q('.jb-n-tx-now').textContent = fmtRate(cur[2]);
            q('.jb-n-rx-avg').textContent = fmtRate(avg(rx));
            q('.jb-n-tx-avg').textContent = fmtRate(avg(tx));
            q('.jb-n-rx-max').textContent = fmtRate(Math.max.apply(null, rx));
            q('.jb-n-tx-max').textContent = fmtRate(Math.max.apply(null, tx));
            q('.jb-spark-box').innerHTML = sparkSvg([rx.slice(-18), tx.slice(-18)], 40, 16, 'jb-spark');
            q('.jb-pop-chart').innerHTML = sparkSvg([rx, tx], 248, 64, 'jb-spark-big');
            show();
            var tw = widgetOf('traffic');
            if (tw) {
                setKpi(tw, 'net-rx', cur[1] / 1e6, '▼ ' + fmtRate(cur[1]), 'ok', 1, ' Mbit/s');
            }
        }
        function pollNet() {
            getJSON('/api/diagnostics/traffic/interface').then(function (d) {
                var ifs = d && d.interfaces;
                var wan = ifs && (ifs.wan || ifs[Object.keys(ifs)[0]]);
                if (!wan || d.time === undefined) {
                    throw new Error('n/a');
                }
                var now = { t: parseFloat(d.time), rx: parseFloat(wan.inbytes), tx: parseFloat(wan.outbytes) };
                var last = net.last;
                if (last && now.t > last.t && now.t - last.t < 60 && now.rx >= last.rx && now.tx >= last.tx) {
                    var dt = now.t - last.t;
                    net.s.push([Math.round(now.t), (now.rx - last.rx) * 8 / dt, (now.tx - last.tx) * 8 / dt]);
                    while (net.s.length && now.t - net.s[0][0] > 180) {
                        net.s.shift();
                    }
                } else if (last && now.t - last.t >= 60) {
                    net.s = [];
                }
                net.last = now;
                q('.jb-n-name').textContent = (wan.name || 'WAN');
                try {
                    window.sessionStorage.setItem(NET_KEY, JSON.stringify(net));
                } catch (e) { }
                drawNet();
            }).catch(function () { hideIfDead('net', q('.jb-stat-net')); });
        }
        function tick() {
            if (document.hidden) {
                return;
            }
            pollNet();
            if (tickNo % 3 === 0) {
                pollSlow();
            }
            tickNo++;
        }
        function start() {
            if (!timer) {
                drawNet();
                tick();
                timer = setInterval(tick, 5000);
            }
        }
        function stop() {
            clearInterval(timer);
            timer = null;
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stop();
            } else {
                start();
            }
        });
        if (window.matchMedia && !window.matchMedia('(min-width: 992px)').matches) {
            var mq = window.matchMedia('(min-width: 992px)');
            var onWide = function () {
                if (mq.matches) {
                    start();
                }
            };
            if (mq.addEventListener) {
                mq.addEventListener('change', onWide);
            }
            return;
        }
        start();
    }

    function fmtUptime(sec) {
        var d = Math.floor(sec / 86400);
        var h = Math.floor(sec % 86400 / 3600);
        var m = Math.floor(sec % 3600 / 60);
        if (d > 0) {
            return d + (d === 1 ? ' day ' : ' days ') + h + ' h';
        }
        return h > 0 ? h + ' h ' + m + ' min' : m + ' min';
    }
    function loginStatus(content, info) {
        var serverNow = Date.now();
        if (!window.fetch || (SETTINGS && !feat('loginstatus'))) {
            return;
        }
        fetch(CUSTOM + 'status.json', { cache: 'no-store', credentials: 'same-origin' })
            .then(function (r) {
                var srv = Date.parse(r.headers.get('Date') || '');
                serverNow = isNaN(srv) ? Date.now() : srv;
                return r.ok ? r.json() : null;
            })
            .then(function (s) {
                if (!s || !s.ts || serverNow / 1000 - s.ts > 900 || content.querySelector('.jb-login-status')) {
                    return;
                }
                var row = document.createElement('div');
                row.className = 'jb-login-status';
                var WAN = { up: ['is-up', 'WAN online'], warn: ['is-warn', 'WAN degraded'], down: ['is-down', 'WAN offline'] };
                if (WAN[s.wan]) {
                    var c = document.createElement('span');
                    c.className = 'jb-login-chip ' + WAN[s.wan][0];
                    c.textContent = WAN[s.wan][1];
                    if (s.gw) {
                        c.title = 'Gateway: ' + s.gw;
                    }
                    row.appendChild(c);
                }
                if (s.boot && s.ts > s.boot) {
                    var u = document.createElement('span');
                    u.className = 'jb-login-chip';
                    u.textContent = 'Uptime ' + fmtUptime(s.ts - s.boot);
                    row.appendChild(u);
                }
                if (row.children.length) {
                    info.parentNode.insertBefore(row, info.nextSibling);
                }
            })
            .catch(function () { });
    }

    var TOAST_ICONS = {
        success: '<path d="M5 12.5l4.2 4.2L19 7"/>',
        error: '<path d="M7 7l10 10M17 7L7 17"/>',
        warn: '<path d="M12 7.5v6M12 17h.01"/>',
        info: '<path d="M12 11v6M12 7.5h.01"/>',
        copy: '<rect x="8" y="8" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15"/>'
    };
    function svgIcon(path, size) {
        return '<svg viewBox="0 0 24 24" width="' + (size || 16) + '" height="' + (size || 16) + '" fill="none" ' +
            'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            path + '</svg>';
    }
    var toastWrap = null;
    var toastRecent = {};
    function toast(msg, type) {
        if (!document.body || !msg) {
            return;
        }
        type = TOAST_ICONS[type] ? type : 'info';
        var key = type + '|' + msg;
        var now = Date.now();
        var prev = toastRecent[key];
        if (prev && now - prev.t < 2500 && prev.el.isConnected) {
            prev.t = now;
            prev.restart();
            return;
        }
        if (!toastWrap || !toastWrap.isConnected) {
            toastWrap = document.createElement('div');
            toastWrap.className = 'jb-toasts';
            toastWrap.setAttribute('role', 'status');
            toastWrap.setAttribute('aria-live', 'polite');
            document.body.appendChild(toastWrap);
        }
        var el = document.createElement('div');
        el.className = 'jb-toast jb-toast-' + type;
        el.innerHTML = '<span class="jb-toast-ic">' + svgIcon(TOAST_ICONS[type]) + '</span>' +
            '<span class="jb-toast-msg"></span><button type="button" class="jb-toast-x" aria-label="Close">' +
            svgIcon(TOAST_ICONS.error, 14) + '</button>';
        el.querySelector('.jb-toast-msg').textContent = msg;
        toastWrap.appendChild(el);
        while (toastWrap.children.length > 4) {
            toastWrap.removeChild(toastWrap.firstChild);
        }
        var timer = null;
        var ms = type === 'error' ? 7000 : 3400;
        function close() {
            clearTimeout(timer);
            el.classList.remove('is-in');
            el.classList.add('is-out');
            setTimeout(function () {
                if (el.parentNode) {
                    el.parentNode.removeChild(el);
                }
            }, 260);
        }
        function restart() {
            clearTimeout(timer);
            timer = setTimeout(close, ms);
        }
        el.querySelector('.jb-toast-x').addEventListener('click', close);
        el.addEventListener('mouseenter', function () {
            clearTimeout(timer);
        });
        el.addEventListener('mouseleave', restart);
        toastRecent[key] = { t: now, el: el, restart: restart };
        window.requestAnimationFrame(function () {
            el.classList.add('is-in');
        });
        restart();
    }
    window.jbToast = toast;

    function patchValidationDialog() {
        var BD = window.BootstrapDialog;
        if (!BD || BD.__jimmybones || typeof BD.show !== 'function') {
            return;
        }
        BD.__jimmybones = true;
        var orig = BD.show;
        BD.show = function (opts) {
            if (opts && opts.title === 'Input validation' && feat('toasts')) {
                setTimeout(function () {
                    var rows = [];
                    Array.prototype.forEach.call(document.querySelectorAll('.has-error'), function (el) {
                        var row = el.closest('tr') || el;
                        if (row.offsetParent !== null && rows.indexOf(row) === -1) {
                            rows.push(row);
                        }
                    });
                    toast(rows.length > 1 ? 'Please check the ' + rows.length + ' highlighted fields' :
                        (rows.length ? 'Please check the highlighted field' : 'Please check your input'), 'warn');
                    if (rows[0] && !rows[0].closest('.modal') && rows[0].scrollIntoView) {
                        rows[0].scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
                    }
                }, 0);
                return {
                    open: function () {}, close: function () {}, realize: function () {},
                    isOpened: function () { return false; },
                    getModal: function () { return window.jQuery ? window.jQuery([]) : null; }
                };
            }
            return orig.apply(this, arguments);
        };
    }
    function initToasts() {
        var $ = window.jQuery;
        if (!feat('toasts') || !$ || $.__jimmybonesToasts) {
            return;
        }
        $.__jimmybonesToasts = true;
        function isPostApi(s) {
            return s && typeof s.url === 'string' && /(^|\/\/[^\/]+)\/api\//.test(s.url) &&
                String(s.type || s.method || 'GET').toUpperCase() === 'POST';
        }
        $(document).ajaxSuccess(function (e, xhr, s, data) {
            if (!isPostApi(s)) {
                return;
            }
            if (typeof data === 'string') {
                try {
                    data = JSON.parse(data);
                } catch (x) {
                    return;
                }
            }
            if (!data || typeof data !== 'object' || data.validations) {
                return;
            }
            var url = s.url.split('?')[0];
            var r = typeof data.result === 'string' ? data.result.toLowerCase() : '';
            var st = typeof data.status === 'string' ? data.status.toLowerCase().trim() : '';
            if (r === 'saved') {
                toast('Saved', 'success');
            } else if (r === 'deleted') {
                toast('Deleted', 'success');
            } else if ((r === 'enabled' || r === 'disabled') && data.changed) {
                toast(r === 'enabled' ? 'Enabled' : 'Disabled', 'success');
            } else if (/\/(reconfigure|apply)(\/|$)/.test(url) && st === 'ok') {
                toast('Changes applied', 'success');
            }
        });
        $(document).ajaxError(function (e, xhr, s) {
            if (isPostApi(s) && xhr && xhr.status >= 400) {
                toast('Request failed (HTTP ' + xhr.status + ')', 'error');
            }
        });
        patchValidationDialog();
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
            document.body.appendChild(ta);
            ta.select();
            var ok = false;
            try {
                ok = document.execCommand('copy');
            } catch (e) {
                ok = false;
            }
            document.body.removeChild(ta);
            if (ok) {
                resolve();
            } else {
                reject(new Error('copy'));
            }
        });
    }
    var COPY_FIELD = /(source|destination|^src|^dst|_src|_dst|address|addr|^ip|_ip|ip$|mac|hwaddr|network|^net$|_net|port|alias|gateway|^host|hostname|content)/i;
    function initCopy() {
        if (!feat('tabletools') || !document.body || document.querySelector('.jb-copy') ||
                !window.matchMedia || !window.matchMedia('(hover: hover)').matches) {
            return;
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jb-copy';
        btn.title = 'Copy';
        btn.setAttribute('aria-label', 'Copy');
        btn.innerHTML = svgIcon(TOAST_ICONS.copy, 14);
        btn.hidden = true;
        document.body.appendChild(btn);
        var target = null;
        var hideTimer = null;

        function textOf(el) {
            return (el.textContent || '').replace(/\s+/g, ' ').trim();
        }
        function candidate(el) {
            if (!el || !el.closest || el.closest('.jb-copy, .modal, #mainmenu, .page-head')) {
                return null;
            }
            var mono = el.closest('.jb-mono');
            if (mono) {
                return mono;
            }
            var cell = el.closest('.tabulator-cell[tabulator-field]');
            if (cell && COPY_FIELD.test(cell.getAttribute('tabulator-field'))) {
                var t = textOf(cell);
                if (t && t.length <= 128 && t !== '*' && !/^(any|\*|-|–)$/i.test(t) &&
                        !cell.querySelector('input, button, select')) {
                    return cell;
                }
            }
            return null;
        }
        function hide() {
            clearTimeout(hideTimer);
            btn.hidden = true;
            btn.classList.remove('is-done');
            target = null;
        }
        function place() {
            var r = target.getBoundingClientRect();
            var inCell = target.classList.contains('tabulator-cell');
            var left = inCell ? r.right - 26 : r.right + 4;
            btn.style.left = Math.round(left + window.scrollX) + 'px';
            btn.style.top = Math.round(r.top + r.height / 2 - 11 + window.scrollY) + 'px';
            btn.classList.remove('is-done');
            btn.hidden = false;
        }
        document.addEventListener('mouseover', function (e) {
            if (e.target === btn || btn.contains(e.target)) {
                clearTimeout(hideTimer);
                return;
            }
            var c = candidate(e.target);
            if (c) {
                clearTimeout(hideTimer);
                if (c !== target) {
                    target = c;
                    place();
                }
            } else if (target) {
                clearTimeout(hideTimer);
                hideTimer = setTimeout(hide, 220);
            }
        }, true);
        window.addEventListener('scroll', hide, true);
        window.addEventListener('resize', hide);
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (!target || !target.isConnected) {
                hide();
                return;
            }
            var text = textOf(target);
            copyText(text).then(function () {
                btn.classList.add('is-done');
                if (feat('toasts')) {
                    toast('Copied: ' + (text.length > 48 ? text.slice(0, 47) + '…' : text), 'copy');
                }
            }, function () {
                toast('Copy not possible', 'error');
            });
        });
    }

    var kpiHist = null;
    var kpiSaveTimer = null;
    var kpiDrawn = {};
    function fmtNum(v) {
        var a = Math.abs(v);
        return a >= 100 ? String(Math.round(v)) : (a >= 10 ? v.toFixed(0) : v.toFixed(1)).replace(/\.0$/, '');
    }
    function setKpi(widget, key, value, text, level, step, unit) {
        if (!feat('kpi') || !widget) {
            return;
        }
        var now = Date.now();
        var trend = '';
        var tip = '';
        if (typeof value === 'number' && isFinite(value)) {
            if (!kpiHist) {
                try {
                    kpiHist = JSON.parse(window.sessionStorage.getItem('jb-kpi') || '{}') || {};
                } catch (e) {
                    kpiHist = {};
                }
            }
            var h = kpiHist[key] || (kpiHist[key] = []);
            if (!h.length || now - h[h.length - 1][0] >= 5000) {
                h.push([now, value]);
            }
            while (h.length && now - h[0][0] > 600000) {
                h.shift();
            }
            if (!kpiSaveTimer) {
                kpiSaveTimer = setTimeout(function () {
                    kpiSaveTimer = null;
                    try {
                        window.sessionStorage.setItem('jb-kpi', JSON.stringify(kpiHist));
                    } catch (e) { }
                }, 2000);
            }
            var ref = null;
            for (var i = h.length - 1; i >= 0; i--) {
                if (now - h[i][0] >= 45000) {
                    ref = h[i];
                    break;
                }
            }
            if (!ref && h.length && now - h[0][0] >= 15000) {
                ref = h[0];
            }
            if (ref) {
                var d = value - ref[1];
                var mins = Math.max(1, Math.round((now - ref[0]) / 60000));
                var span = mins === 1 ? 'in the last minute' : 'in the last ' + mins + ' minutes';
                if (Math.abs(d) >= (step || 1)) {
                    trend = d > 0 ? '▲' : '▼';
                    tip = 'Trend: ' + (d > 0 ? '+' : '−') + fmtNum(Math.abs(d)) + (unit || '') + ' ' + span;
                } else {
                    tip = 'Trend: stable ' + span;
                }
            }
        }
        var last = kpiDrawn[key];
        if (last && last.text === text && last.trend === trend && last.level === level && now - last.t < 1000) {
            return;
        }
        kpiDrawn[key] = { text: text, trend: trend, level: level, t: now };
        var header = widget.querySelector('.widget-header');
        if (!header) {
            return;
        }
        var chip = header.querySelector('.jb-kpi');
        if (!chip) {
            chip = document.createElement('span');
            chip.className = 'jb-kpi';
            chip.innerHTML = '<b></b><i class="jb-kpi-trend"></i>';
            header.insertBefore(chip, header.querySelector('.widget-command-container'));
        }
        chip.className = 'jb-kpi jb-lvl-' + (level || 'ok');
        chip.querySelector('b').textContent = text;
        var tr = chip.querySelector('.jb-kpi-trend');
        tr.textContent = trend;
        tr.className = 'jb-kpi-trend' + (trend === '▲' ? ' is-up' : (trend === '▼' ? ' is-down' : ''));
        if (tip) {
            chip.title = tip;
        } else {
            chip.removeAttribute('title');
        }
        var box = widget.closest('.grid-stack-item-content') || widget;
        box.setAttribute('data-jb-level', level || 'ok');
    }
    function levelOf(pct) {
        return pct >= 90 ? 'crit' : (pct >= 80 ? 'warn' : 'ok');
    }
    function widgetOf(type) {
        return document.querySelector('.widget[data-widget-type="' + type + '" i]');
    }
    function gaugeKpi(chart, ratio) {
        var canvas = chart && chart.canvas;
        var w = canvas && canvas.closest ? canvas.closest('.widget') : null;
        if (!w) {
            return;
        }
        var pct = ratio * 100;
        var id = w.getAttribute('data-widget-instance-id') || w.getAttribute('data-widget-type') || 'gauge';
        setKpi(w, 'g:' + id, pct, (pct > 0 && pct < 1 ? '<1' : Math.round(pct)) + ' %', levelOf(pct), 1, ' pp');
    }
    var cpuBuf = [];
    var cpuLast = 0;
    function initCpuKpi() {
        var SC = window.SmoothieChart;
        var TS = window.TimeSeries;
        if (!feat('kpi') || !SC || !TS || SC.prototype.__jimmybones) {
            return;
        }
        SC.prototype.__jimmybones = true;
        var origAdd = SC.prototype.addTimeSeries;
        SC.prototype.addTimeSeries = function (ts) {
            try {
                ts.$jbChart = this;
            } catch (e) { }
            return origAdd.apply(this, arguments);
        };
        var origAppend = TS.prototype.append;
        TS.prototype.append = function (t, v) {
            var res = origAppend.apply(this, arguments);
            try {
                var c = this.$jbChart && this.$jbChart.canvas;
                if (c && /total$/.test(c.id || '')) {
                    var w = c.closest('.widget');
                    if (w && /^cpu$/i.test(w.getAttribute('data-widget-type') || '')) {
                        cpuBuf.push(Number(v));
                        if (cpuBuf.length > 5) {
                            cpuBuf.shift();
                        }
                        var now = Date.now();
                        if (now - cpuLast >= 2000) {
                            cpuLast = now;
                            var avg = cpuBuf.reduce(function (a, b) { return a + b; }, 0) / cpuBuf.length;
                            setKpi(w, 'cpu', avg, Math.round(avg) + ' %', levelOf(avg), 5, ' pp');
                        }
                    }
                }
            } catch (e) { }
            return res;
        };
    }

    var badgeState = { fw: null, gw: null };
    function initBadges() {
        var menu = document.getElementById('mainmenu');
        if (!feat('badges') || !window.fetch || document.body.classList.contains('page-login')) {
            return;
        }
        var cache = {};
        try {
            cache = JSON.parse(window.localStorage.getItem('jb-badges') || '{}') || {};
        } catch (e) {
            cache = {};
        }
        function save() {
            try {
                window.localStorage.setItem('jb-badges', JSON.stringify(cache));
            } catch (e) { }
        }
        var RANK = { info: 1, warn: 2, crit: 3 };
        function render() {
            badgeState.fw = cache.fw || null;
            badgeState.gw = cache.gw || null;
            gwKpi();
            if (!menu) {
                return;
            }
            Array.prototype.forEach.call(menu.querySelectorAll('.jb-badge'), function (b) {
                b.parentNode.removeChild(b);
            });
            var marks = new Map();
            function mark(a, level, title) {
                var m = marks.get(a);
                if (!m) {
                    marks.set(a, { level: level, titles: [title] });
                } else {
                    if (RANK[level] > RANK[m.level]) {
                        m.level = level;
                    }
                    if (m.titles.indexOf(title) === -1) {
                        m.titles.push(title);
                    }
                }
            }
            function markTree(sel, level, title) {
                var links = menu.querySelectorAll(sel);
                Array.prototype.forEach.call(links, function (a) {
                    mark(a, level, title);
                    var c = a.closest('.collapse');
                    while (c && c.id) {
                        var p = menu.querySelector('a[href="#' + (window.CSS && CSS.escape ? CSS.escape(c.id) : c.id) + '"]');
                        if (!p) {
                            break;
                        }
                        mark(p, level, title);
                        c = p.closest('.collapse');
                    }
                });
            }
            if (cache.fw && cache.fw.upd) {
                var fwSel = menu.querySelector('a[href="/ui/core/firmware#updates"]') ?
                    'a[href="/ui/core/firmware#updates"]' : 'a[href^="/ui/core/firmware"]';
                markTree(fwSel, 'info', cache.fw.msg || 'Updates available');
            }
            if (cache.gw && (cache.gw.level === 'warn' || cache.gw.level === 'crit')) {
                markTree('a[href^="/ui/routing/configuration"]', cache.gw.level, cache.gw.text);
            }
            marks.forEach(function (m, a) {
                var b = document.createElement('span');
                b.className = 'jb-badge jb-badge-' + m.level;
                b.title = m.titles.join(' · ');
                b.setAttribute('aria-label', b.title);
                a.appendChild(b);
            });
        }
        function pollFw() {
            if (cache.fw && Date.now() - cache.fw.t < 15 * 60000) {
                return Promise.resolve();
            }
            return getJSON('/api/core/firmware/status').then(function (d) {
                var st = d && d.status;
                cache.fw = { t: Date.now(), upd: st === 'update' || st === 'upgrade',
                    msg: typeof d.status_msg === 'string' ? d.status_msg.slice(0, 200) : '' };
            }, function () {
                cache.fw = { t: Date.now(), upd: false, msg: '' };
            }).then(save);
        }
        function pollGw() {
            if (cache.gw && Date.now() - cache.gw.t < 55000) {
                return Promise.resolve();
            }
            return getJSON('/api/routes/gateway/status').then(function (d) {
                var items = (d && Array.isArray(d.items)) ? d.items : [];
                var down = [];
                var warn = [];
                var online = 0;
                items.forEach(function (g) {
                    var s = String(g.status || '').toLowerCase();
                    if (s === 'down') {
                        down.push(g.name);
                    } else if (s === 'delay' || s === 'loss' || s === 'delay+loss') {
                        warn.push(g.name + ' (' + (g.status_translated || s) + ')');
                    }
                    if (s !== 'down' && s !== 'force_down') {
                        online++;
                    }
                });
                var level = down.length ? 'crit' : (warn.length ? 'warn' : 'ok');
                var text = down.length ? 'Gateway offline: ' + down.join(', ') :
                    (warn.length ? 'Gateway degraded: ' + warn.join(', ') : 'All gateways online');
                cache.gw = { t: Date.now(), level: items.length ? level : 'none', text: text,
                    online: online, total: items.length };
            }, function () {
                cache.gw = { t: Date.now(), level: 'none', text: '', online: 0, total: 0 };
            }).then(save);
        }
        function tick() {
            if (document.hidden) {
                return;
            }
            Promise.all([pollFw(), pollGw()]).then(render, render);
        }
        render();
        tick();
        setInterval(tick, 60000);
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) {
                tick();
            }
        });
    }
    function gwKpi() {
        var gw = badgeState.gw;
        var w = widgetOf('gateways');
        if (!gw || !w || !gw.total) {
            return;
        }
        setKpi(w, 'gw', null, gw.online + '/' + gw.total + ' online',
            gw.level === 'crit' ? 'crit' : (gw.level === 'warn' ? 'warn' : 'ok'));
        var chip = w.querySelector('.jb-kpi');
        if (chip && gw.text) {
            chip.title = gw.text;
        }
    }

    function onReady() {
        initLogin();
        swapNodes(document);
        applyBrandImgs();
        addHeadTags();
        addModeToggle();
        startMono();
        initRulesMenu();
        initMobileDrawer();
        initShortcuts();
        initStats();
        initToasts();
        initCopy();
        initCpuKpi();
        initBadges();
        tagSeverity(document.body);
        refreshSettings();
    }
    window.addEventListener('load', function () {
        initCpuKpi();
        patchValidationDialog();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();

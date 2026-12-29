(function () {
    'use strict';

    var DARK_DIR = '/themes/JimmyBones/';
    var LIGHT_DIR = '/themes/JimmyBonesLight/';
    var STORE_KEY = 'jimmybones-mode';
    var BUILD_ID = '4098032101';
    var CUSTOM = '/ui/themes/JimmyBones/build/custom/';
    var IMAGES = '/ui/themes/JimmyBones/build/images/';
    var SET_KEY = 'jimmybones-settings';
    var FEAT_DEFAULT = {
        livebar: true, badges: true, toasts: true, transitions: true, animations: true, kpi: true,
        tabletools: true, mono: true, loglevels: true, shortcuts: true, loginstatus: false, pwa: true,
        pending: true, favstatus: true, loginmood: true, alerts: true, logtools: true, zebra: true, updatecheck: true
    };
    var SETTINGS = null;
    try {
        SETTINGS = JSON.parse(window.localStorage.getItem(SET_KEY) || 'null');
    } catch (e) {
        SETTINGS = null;
    }

    var LANG_PREVIEW = null;
    var CLOCK_PREVIEW = null;
    var loginTickFn = null;
    var loginCtx = null;
    function resolveLang(override) {
        var v = override !== undefined ? override : (LANG_PREVIEW !== null ? LANG_PREVIEW : (SETTINGS && SETTINGS.language));
        if (v === 'de' || v === 'en') {
            return v;
        }
        var l = (document.documentElement && document.documentElement.lang) || '';
        if (!l) {
            l = navigator.language || (navigator.languages && navigator.languages[0]) || 'en';
        }
        return /^de\b/i.test(String(l).replace('_', '-')) ? 'de' : 'en';
    }
    function resolveLocale() {
        var v = LANG_PREVIEW !== null ? LANG_PREVIEW : (SETTINGS && SETTINGS.language);
        if (v === 'de') {
            return 'de-DE';
        }
        if (v === 'en') {
            return 'en-US';
        }
        return (document.documentElement && document.documentElement.lang) || navigator.language || 'en';
    }
    function resolveClockFormat(override) {
        var v = override !== undefined ? override : (CLOCK_PREVIEW !== null ? CLOCK_PREVIEW : (SETTINGS && SETTINGS.clockFormat));
        if (v === 'h24' || v === '24h') {
            return 'h24';
        }
        if (v === 'h12' || v === '12h') {
            return 'h12';
        }
        return 'auto';
    }
    function clockOpts() {
        var cf = resolveClockFormat();
        var o = { hour: '2-digit', minute: '2-digit' };
        if (cf === 'h24') {
            o.hour12 = false;
        } else if (cf === 'h12') {
            o.hour12 = true;
        }
        return o;
    }
    var LANG = resolveLang();
    function applyLocale() {
        var before = LANG;
        LANG = resolveLang();
        if (loginTickFn) {
            loginTickFn();
        }
        if (LANG !== before) {
            document.dispatchEvent(new Event('jb-locale'));
        }
    }
    window.jbLocale = {
        getLang: resolveLang,
        getLocale: resolveLocale,
        getClock: resolveClockFormat,
        previewLang: function (v) {
            LANG_PREVIEW = (v === 'de' || v === 'en') ? v : null;
            applyLocale();
        },
        previewClock: function (v) {
            CLOCK_PREVIEW = (v === 'h24' || v === '24h' || v === 'h12' || v === '12h') ? v : null;
            applyLocale();
        }
    };
    var I18N = {
        en: {
            switchLight: 'Switch to light mode',
            switchDark: 'Switch to dark mode',
            curAuto: ' (currently automatic)',
            curSched: ' (currently scheduled)',
            goodMorning: 'Good morning',
            goodAfternoon: 'Good afternoon',
            goodEvening: 'Good evening',
            goodNight: 'Good night',
            hidePwd: 'Hide password',
            showPwd: 'Show password',
            capsOn: 'Caps Lock is on',
            searchMenu: 'Search menu',
            ctrlK: 'Ctrl K',
            sysLoad: 'System load',
            load: 'Load',
            min1: '1 minute',
            min5: '5 minutes',
            min15: '15 minutes',
            uptime: 'Uptime',
            memory: 'Memory',
            used: 'Used',
            arc: 'ZFS cache (ARC)',
            total: 'Total',
            wanThroughput: 'WAN throughput',
            last3Min: 'last 3 minutes',
            now: 'now',
            avg: 'avg',
            peak: 'peak',
            download: 'Download',
            upload: 'Upload',
            interfaces: 'Interfaces',
            day1: 'day',
            daysN: 'days',
            unitH: 'h',
            unitMin: 'min',
            online: 'Online',
            degraded: 'Degraded',
            offline: 'Offline',
            gatewayTip: 'Gateway: {gw}',
            gateways: 'Gateways',
            firmware: 'Firmware',
            updateAvail: 'Update available',
            upToDate: 'Up to date',
            updateTip: 'The last firmware check found updates.',
            kernel: 'Kernel',
            rebootReq: 'Reboot required',
            rebootTip: 'A new kernel is installed but not running yet.',
            cpuTemp: 'CPU temp',
            cpuCores: '{n} CPU cores',
            ram: 'RAM',
            diskK: 'Disk',
            diskSpace: 'Disk space',
            free: 'Free',
            alerts: 'Alerts',
            noAlerts: 'All clear, nothing needs your attention.',
            alFw: 'Firmware update available',
            alFwText: 'Open System → Firmware → Updates to install it.',
            alGwDown: 'Gateway {name} is offline',
            alGwSlow: 'Gateway {name}: {state}',
            alCert: 'Certificate {name} expires in {n} days',
            alCertGone: 'Certificate {name} has expired',
            alDisk: 'Disk {mount} is {pct} % full',
            checkedAt: 'checked {time}',
            gwLatency: 'Latency',
            gwLoss: 'Loss',
            lvOnly: 'Show only this address',
            lvHide: 'Hide this address',
            lvLookup: 'Look up hostname',
            lvLooking: 'Looking up…',
            lvNoName: 'No hostname found',
            lvCopy: 'Copy address',
            lvRule: 'Create firewall rule…',
            lvBlock: 'Block this address…',
            ruleFilled: 'Rule prefilled from the log entry. Check it and click Save.',
            ruleFailed: 'Could not open the rule dialog.',
            resetCols: 'Reset columns',
            resetColsTip: 'Restore the default column widths and visible columns of this table',
            updNew: 'JimmyBones {v} is available',
            updCur: 'You are running {v}.',
            updHow: 'Update via System → Firmware → Updates.',
            updNotes: 'Release notes',
            updOk: 'JimmyBones is up to date ({v}).',
            disk: 'Disk',
            allNormal: 'All systems normal',
            problem1: '1 problem',
            problemsN: '{n} problems',
            warning1: '1 warning',
            warningsN: '{n} warnings',
            subUp: 'up {t}',
            subUpdate: 'update available',
            checksN: '{n} checks',
            close: 'Close',
            saved: 'Saved',
            deleted: 'Deleted',
            enabled: 'Enabled',
            disabled: 'Disabled',
            applied: 'Changes applied',
            reqFailed: 'Request failed (HTTP {code})',
            checkFieldsN: 'Please check the {n} highlighted fields',
            checkField1: 'Please check the highlighted field',
            checkInput: 'Please check your input',
            copy: 'Copy',
            copied: 'Copied: {text}',
            copyFailed: 'Copy not possible',
            lastMin1: 'in the last minute',
            lastMinN: 'in the last {n} minutes',
            trendDelta: 'Trend: {sign}{val}{unit} {span}',
            trendStable: 'Trend: stable {span}',
            gwOnlineRatio: '{online}/{total} online',
            updatesAvail: 'Updates available',
            gwOffline: 'Gateway offline: {names}',
            gwDegraded: 'Gateway degraded: {names}',
            gwAllOnline: 'All gateways online',
            expand: 'Expand',
            collapse: 'Collapse',
            exitWallEsc: 'Exit wall mode (Esc)',
            exitWall: 'Exit wall mode',
            wallTitle: 'Wall mode: full screen, no menu, stays awake',
            wallMode: 'Wall mode',
            arrange: 'Arrange',
            arrangeTitle: 'Arrange tiles: close gaps and stack them neatly',
            arrangedSave: 'Tiles arranged. Click Save to keep this layout.',
            arrangedNone: 'Tiles are already arranged',
            templates: 'Templates',
            templatesTitle: 'Templates: load a ready-made dashboard',
            tplIntro: 'A click replaces the current dashboard. Your own layouts are kept in this browser (the last three) and can be brought back here.',
            tplOverview: 'Overview',
            tplOverviewText: 'State of the firewall, traffic, gateways and services at a glance.',
            tplNetwork: 'Network',
            tplNetworkText: 'Ports, lines, usage per device, DNS, DHCP and outages.',
            tplSecurity: 'Security',
            tplSecurityText: 'World map, attacks, firewall log, new devices, certificates and backup.',
            tplLoad: 'Load',
            tplBack: 'Own layout',
            tplBackText: '{n} widgets, replaced {t}',
            tplRestore: 'Bring back',
            tplClose: 'Close',
            tplDone: 'Dashboard loaded. Your own layout is kept under Templates.',
            tplFail: 'The dashboard could not be changed.',
            tplNoBackup: 'The current layout cannot be kept in this browser. Load the template anyway?',
            tplMissing: '{n} widgets of this template are not available for your user.',
            overview: 'Overview',
            tileCpu: 'CPU',
            tileMem: 'Memory',
            tileWan: 'WAN',
            tileGw: 'Gateways',
            tileDisk: 'Disk',
            tileUp: 'Uptime',
            tileStates: 'States',
            loadSub: 'Load {v}',
            onlineLower: 'online',
            notAppliedShort: ' not applied',
            notApplied1: '1 page with changes that are not applied yet',
            notAppliedN: '{n} pages with changes that are not applied yet',
            notAppliedHead: 'Not applied yet',
            notAppliedDesc: 'Changes on these pages are not active until you press Apply there.',
            justNow: 'just now',
            minAgo: '{m} min ago',
            hourAgo: '{h} h ago',
            thisPage: ' · this page',
            removeList: 'Remove from list'
        },
        de: {
            switchLight: 'In den hellen Modus wechseln',
            switchDark: 'In den dunklen Modus wechseln',
            curAuto: ' (aktuell automatisch)',
            curSched: ' (aktuell zeitgesteuert)',
            goodMorning: 'Guten Morgen',
            goodAfternoon: 'Guten Tag',
            goodEvening: 'Guten Abend',
            goodNight: 'Gute Nacht',
            hidePwd: 'Passwort verbergen',
            showPwd: 'Passwort anzeigen',
            capsOn: 'Feststelltaste ist aktiv',
            searchMenu: 'Menü durchsuchen',
            ctrlK: 'Strg K',
            sysLoad: 'Systemlast',
            load: 'Last',
            min1: '1 Minute',
            min5: '5 Minuten',
            min15: '15 Minuten',
            uptime: 'Laufzeit',
            memory: 'Arbeitsspeicher',
            used: 'Belegt',
            arc: 'ZFS-Cache (ARC)',
            total: 'Gesamt',
            wanThroughput: 'WAN-Durchsatz',
            last3Min: 'letzte 3 Minuten',
            now: 'jetzt',
            avg: 'Ø',
            peak: 'Max',
            download: 'Download',
            upload: 'Upload',
            interfaces: 'Schnittstellen',
            day1: 'Tag',
            daysN: 'Tage',
            unitH: 'Std.',
            unitMin: 'Min.',
            online: 'Online',
            degraded: 'Beeinträchtigt',
            offline: 'Offline',
            gatewayTip: 'Gateway: {gw}',
            gateways: 'Gateways',
            firmware: 'Firmware',
            updateAvail: 'Update verfügbar',
            upToDate: 'Aktuell',
            updateTip: 'Bei der letzten Firmware-Prüfung wurden Updates gefunden.',
            kernel: 'Kernel',
            rebootReq: 'Neustart erforderlich',
            rebootTip: 'Ein neuer Kernel ist installiert, aber noch nicht aktiv.',
            cpuTemp: 'CPU-Temp.',
            cpuCores: '{n} CPU-Kerne',
            ram: 'RAM',
            diskK: 'Disk',
            diskSpace: 'Speicherplatz',
            free: 'Frei',
            alerts: 'Hinweise',
            noAlerts: 'Alles in Ordnung, nichts zu tun.',
            alFw: 'Firmware-Update verfügbar',
            alFwText: 'Unter System → Firmware → Updates installieren.',
            alGwDown: 'Gateway {name} ist offline',
            alGwSlow: 'Gateway {name}: {state}',
            alCert: 'Zertifikat {name} läuft in {n} Tagen ab',
            alCertGone: 'Zertifikat {name} ist abgelaufen',
            alDisk: 'Datenträger {mount} ist zu {pct} % voll',
            checkedAt: 'geprüft {time}',
            gwLatency: 'Latenz',
            gwLoss: 'Verlust',
            lvOnly: 'Nur diese Adresse zeigen',
            lvHide: 'Diese Adresse ausblenden',
            lvLookup: 'Hostname nachschlagen',
            lvLooking: 'Suche…',
            lvNoName: 'Kein Hostname gefunden',
            lvCopy: 'Adresse kopieren',
            lvRule: 'Firewall-Regel erstellen…',
            lvBlock: 'Diese Adresse blockieren…',
            ruleFilled: 'Regel aus dem Log-Eintrag vorausgefüllt. Prüfen und auf Speichern klicken.',
            ruleFailed: 'Der Regel-Dialog konnte nicht geöffnet werden.',
            resetCols: 'Spalten zurücksetzen',
            resetColsTip: 'Spaltenbreiten und sichtbare Spalten dieser Tabelle auf Standard setzen',
            updNew: 'JimmyBones {v} ist verfügbar',
            updCur: 'Installiert ist {v}.',
            updHow: 'Update über System → Firmware → Updates.',
            updNotes: 'Änderungen',
            updOk: 'JimmyBones ist aktuell ({v}).',
            disk: 'Speicher',
            allNormal: 'Alle Systeme normal',
            problem1: '1 Problem',
            problemsN: '{n} Probleme',
            warning1: '1 Warnung',
            warningsN: '{n} Warnungen',
            subUp: 'aktiv {t}',
            subUpdate: 'Update verfügbar',
            checksN: '{n} Prüfungen',
            close: 'Schließen',
            saved: 'Gespeichert',
            deleted: 'Gelöscht',
            enabled: 'Aktiviert',
            disabled: 'Deaktiviert',
            applied: 'Änderungen angewendet',
            reqFailed: 'Anfrage fehlgeschlagen (HTTP {code})',
            checkFieldsN: 'Bitte die {n} markierten Felder prüfen',
            checkField1: 'Bitte das markierte Feld prüfen',
            checkInput: 'Bitte die Eingabe prüfen',
            copy: 'Kopieren',
            copied: 'Kopiert: {text}',
            copyFailed: 'Kopieren nicht möglich',
            lastMin1: 'in der letzten Minute',
            lastMinN: 'in den letzten {n} Minuten',
            trendDelta: 'Trend: {sign}{val}{unit} {span}',
            trendStable: 'Trend: stabil {span}',
            gwOnlineRatio: '{online}/{total} online',
            updatesAvail: 'Updates verfügbar',
            gwOffline: 'Gateway offline: {names}',
            gwDegraded: 'Gateway beeinträchtigt: {names}',
            gwAllOnline: 'Alle Gateways online',
            expand: 'Aufklappen',
            collapse: 'Einklappen',
            exitWallEsc: 'Wandmodus beenden (Esc)',
            exitWall: 'Wandmodus beenden',
            wallTitle: 'Wandmodus: Vollbild, ohne Menü, Bildschirm bleibt aktiv',
            wallMode: 'Wandmodus',
            arrange: 'Anordnen',
            arrangeTitle: 'Kacheln anordnen: Lücken schließen und sauber stapeln',
            arrangedSave: 'Kacheln angeordnet. Mit Speichern bleibt das Layout erhalten.',
            arrangedNone: 'Kacheln sind bereits angeordnet',
            templates: 'Vorlagen',
            templatesTitle: 'Vorlagen: fertiges Dashboard laden',
            tplIntro: 'Ein Klick ersetzt das aktuelle Dashboard. Deine eigenen Layouts bleiben in diesem Browser gespeichert (die letzten drei) und lassen sich hier zurückholen.',
            tplOverview: 'Übersicht',
            tplOverviewText: 'Zustand der Firewall, Datenverkehr, Gateways und Dienste auf einen Blick.',
            tplNetwork: 'Netzwerk',
            tplNetworkText: 'Anschlüsse, Leitungen, Verbrauch pro Gerät, DNS, DHCP und Ausfälle.',
            tplSecurity: 'Sicherheit',
            tplSecurityText: 'Weltkarte, Angriffe, Firewall-Protokoll, neue Geräte, Zertifikate und Backup.',
            tplLoad: 'Laden',
            tplBack: 'Eigenes Layout',
            tplBackText: '{n} Widgets, ersetzt {t}',
            tplRestore: 'Zurückholen',
            tplClose: 'Schließen',
            tplDone: 'Dashboard geladen. Dein eigenes Layout findest du unter Vorlagen.',
            tplFail: 'Das Dashboard konnte nicht geändert werden.',
            tplNoBackup: 'Das aktuelle Layout kann in diesem Browser nicht gespeichert werden. Vorlage trotzdem laden?',
            tplMissing: '{n} Widgets dieser Vorlage sind für deinen Benutzer nicht verfügbar.',
            overview: 'Übersicht',
            tileCpu: 'CPU',
            tileMem: 'RAM',
            tileWan: 'WAN',
            tileGw: 'Gateways',
            tileDisk: 'Speicher',
            tileUp: 'Laufzeit',
            tileStates: 'States',
            loadSub: 'Last {v}',
            onlineLower: 'online',
            notAppliedShort: ' nicht angewendet',
            notApplied1: '1 Seite mit noch nicht angewendeten Änderungen',
            notAppliedN: '{n} Seiten mit noch nicht angewendeten Änderungen',
            notAppliedHead: 'Noch nicht angewendet',
            notAppliedDesc: 'Änderungen auf diesen Seiten sind erst aktiv, wenn du dort auf Übernehmen klickst.',
            justNow: 'gerade eben',
            minAgo: 'vor {m} Min.',
            hourAgo: 'vor {h} Std.',
            thisPage: ' · diese Seite',
            removeList: 'Aus Liste entfernen'
        }
    };
    function t(key, vars) {
        var dict = I18N[LANG] || I18N.en;
        var s = dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), function () { return String(vars[k]); });
            });
        }
        return s;
    }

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
    function parseTime(str, fallback) {
        var m = /^([01][0-9]|2[0-3]):([0-5][0-9])$/.exec(String(str || ''));
        return m ? parseInt(m[1], 10) * 60 + parseInt(m[2], 10) : fallback;
    }
    function isScheduledDark(now) {
        var sched = SETTINGS && SETTINGS.schedule;
        var start = parseTime(sched && sched.darkStart, 20 * 60);
        var end = parseTime(sched && sched.darkEnd, 7 * 60);
        var cur = now.getHours() * 60 + now.getMinutes();
        return start < end ? (cur >= start && cur < end) : (cur >= start || cur < end);
    }
    var SERVER_MODE = serverMode();
    var PREF = 'server';
    try {
        var stored = window.localStorage.getItem(STORE_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'auto' || stored === 'schedule') {
            PREF = stored;
        }
    } catch (e) { }
    var OS_DARK = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function resolveMode(pref) {
        if (pref === 'auto') {
            return OS_DARK && !OS_DARK.matches ? 'light' : 'dark';
        }
        if (pref === 'schedule') {
            return isScheduledDark(new Date()) ? 'dark' : 'light';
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
    if (PREF === 'schedule') {
        var checkSchedule = function () {
            if (resolveMode('schedule') !== MODE) {
                window.location.reload();
            }
        };
        setInterval(checkSchedule, 30000);
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) {
                checkSchedule();
            }
        });
    }

    function darkVariant(override) {
        var v = override !== undefined ? override : (SETTINGS && SETTINGS.variant);
        return v === 'glass' || v === 'carbon' ? v : 'ember';
    }
    function variantHref(url, variant) {
        return url.replace(
            /(\/themes\/JimmyBones\/build\/css\/)(?:(?:glass|carbon)\/)?([^/?#]+\.css)/,
            '$1' + (variant === 'ember' ? '' : variant + '/') + '$2'
        );
    }
    function freshCss(url) {
        if (/[?&]jb=/.test(url)) {
            return url.replace(/([?&])jb=[^&]*/, '$1jb=' + BUILD_ID);
        }
        return url + (url.indexOf('?') === -1 ? '?jb=' : '&jb=') + BUILD_ID;
    }
    var swapLinks = [];
    var swapSince = 0;
    var swapTimer = null;
    function swapDone() {
        clearTimeout(swapTimer);
        swapTimer = null;
        swapLinks = [];
        var h = document.documentElement;
        h.classList.remove('jb-swap-hide');
        void h.offsetWidth;
        setTimeout(function () {
            if (!swapLinks.length) {
                h.classList.remove('jb-swap');
            }
        }, 120);
    }
    function swapCheck() {
        clearTimeout(swapTimer);
        var open = swapLinks.some(function (el) {
            return el.isConnected && !el.jbFailed && !(el.sheet && el.sheet.href === el.href);
        });
        var age = Date.now() - swapSince;
        if (!open || age > 8000) {
            swapDone();
            return;
        }
        if (age > 2500) {
            document.documentElement.classList.remove('jb-swap-hide');
        }
        swapTimer = setTimeout(swapCheck, 40);
    }
    function swapHref(el, href, hide) {
        var h = document.documentElement;
        if (!document.getElementById('jb-swap-style')) {
            var st = document.createElement('style');
            st.id = 'jb-swap-style';
            st.textContent = 'html.jb-swap,html.jb-swap *,html.jb-swap *::before,html.jb-swap *::after{transition:none!important}' +
                'html.jb-swap-hide{background:' + (MODE === 'light' ? '#f3f3f5' : '#161616') + '!important}html.jb-swap-hide body{visibility:hidden!important}';
            (document.head || h).appendChild(st);
        }
        h.classList.add('jb-swap');
        if (hide) {
            h.classList.add('jb-swap-hide');
        }
        el.jbFailed = false;
        el.addEventListener('error', function () {
            el.jbFailed = true;
        }, { once: true });
        el.addEventListener('load', cssSwapped, { once: true });
        el.setAttribute('href', href);
        if (swapLinks.indexOf(el) === -1) {
            swapLinks.push(el);
        }
        swapSince = Date.now();
        clearTimeout(swapTimer);
        swapTimer = setTimeout(swapCheck, 40);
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
                var next = v.replace(from, to);
                if (el.tagName === 'LINK' && /stylesheet/i.test(el.rel || '')) {
                    swapHref(el, freshCss(next), !root);
                    return;
                }
                el.setAttribute(a, next);
            }
        });
    }
    function applyVariant(override) {
        var v = darkVariant(override);
        var h = document.documentElement;
        h.classList.remove('jb-variant-ember', 'jb-variant-glass', 'jb-variant-carbon');
        h.classList.add('jb-variant-' + v);
        if (MODE !== 'dark') {
            return;
        }
        var links = document.querySelectorAll('link[rel~="stylesheet"][href*="/themes/JimmyBones/build/css/"]');
        for (var i = 0; i < links.length; i++) {
            var cur = links[i].getAttribute('href') || '';
            var next = freshCss(variantHref(cur, v));
            if (next !== cur) {
                swapHref(links[i], next, override === undefined && !document.body && variantHref(cur, v) !== cur);
            }
        }
    }
    function bustCss() {
        var links = document.querySelectorAll('link[rel~="stylesheet"][href*="/themes/JimmyBones"]');
        for (var i = 0; i < links.length; i++) {
            var v = links[i].getAttribute('href') || '';
            var next = freshCss(v);
            if (next !== v) {
                links[i].setAttribute('href', next);
            }
        }
    }
    var cssTimer = null;
    function cssSwapped() {
        clearTimeout(cssTimer);
        cssTimer = setTimeout(function () {
            if (document.querySelector('.grid-stack')) {
                gridResize(null);
                window.dispatchEvent(new Event('resize'));
            }
        }, 60);
    }
    var DENSITY_PREVIEW = null;
    function densityValue(override) {
        var v = override !== undefined ? override : (DENSITY_PREVIEW !== null ? DENSITY_PREVIEW : (SETTINGS && SETTINGS.density));
        return v === 'compact' ? 'compact' : 'normal';
    }
    function applyDensity(override) {
        if (override !== undefined) {
            DENSITY_PREVIEW = override === 'compact' ? 'compact' : 'normal';
        }
        var v = densityValue();
        var h = document.documentElement;
        if (h.getAttribute('data-jb-density') !== v) {
            h.setAttribute('data-jb-density', v);
        }
        if (document.body && document.body.getAttribute('data-jb-density') !== v) {
            document.body.setAttribute('data-jb-density', v);
        }
    }
    applyDensity();
    document.addEventListener('DOMContentLoaded', function () {
        applyDensity();
    });
    window.jbDensity = { get: densityValue, preview: applyDensity };

    swapNodes(null);
    applyVariant();
    bustCss();
    document.documentElement.classList.add(MODE === 'light' ? 'jb-light' : 'jb-dark');
    window.jbVariant = { get: darkVariant, preview: applyVariant };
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
        if (favLevel) {
            var lv = favLevel;
            favLevel = null;
            favStatus(lv);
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
        tag('meta', { name: 'color-scheme', content: MODE === 'light' ? 'only light' : 'dark' }, 'meta[name="color-scheme"]');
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
                if (!r.ok && r.status !== 404) {
                    throw new Error(r.status);
                }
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
                if (document.body && document.body.classList.contains('page-login') && loginCtx && !feat('loginstatus')) {
                    var staleLs = loginCtx.content.parentNode && loginCtx.content.parentNode.querySelector('.jb-ls');
                    if (staleLs) {
                        staleLs.remove();
                    }
                }
                if ((SETTINGS ? SETTINGS.hash : null) !== before) {
                    if (PREF === 'schedule' && resolveMode('schedule') !== MODE) {
                        window.location.reload();
                        return;
                    }
                    applyFeatureClasses();
                    applyVariant();
                    applyDensity();
                    applyLocale();
                    applyBrandStyle();
                    applyAccent(SETTINGS && SETTINGS.accent);
                    if (document.body && document.body.classList.contains('page-login')) {
                        loginMood();
                        if (loginCtx) {
                            var oldLs = loginCtx.content.parentNode && loginCtx.content.parentNode.querySelector('.jb-ls');
                            if (oldLs) {
                                oldLs.remove();
                            }
                            if (feat('loginstatus')) {
                                loginStatus(loginCtx.content, loginCtx.info);
                            }
                        }
                    }
                    applyBrandImgs();
                    addHeadTags();
                }
            })
            .catch(function () { });
    }
    var ACCENTS = {
        ember: ['#ff6a33', '#ffb800'], ocean: ['#3b9eff', '#22d3ee'], emerald: ['#22c55e', '#a3e635'],
        violet: ['#a855f7', '#ec4899'], crimson: ['#f43f5e', '#fb923c'], teal: ['#14b8a6', '#38bdf8'],
        amber: ['#f59e0b', '#fde047']
    };
    var CUR_ACC = null;
    function hexRgb(h) {
        return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    }
    function toHsl(hex) {
        var c = hexRgb(hex).map(function (v) { return v / 255; });
        var max = Math.max(c[0], c[1], c[2]);
        var min = Math.min(c[0], c[1], c[2]);
        var l = (max + min) / 2;
        var h = 0;
        var sat = 0;
        if (max !== min) {
            var d = max - min;
            sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            h = max === c[0] ? (c[1] - c[2]) / d + (c[1] < c[2] ? 6 : 0) : (max === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4);
            h *= 60;
        }
        return [h, sat, l];
    }
    function fromHsl(h, sat, l) {
        h = ((h % 360) + 360) % 360;
        l = Math.max(0, Math.min(1, l));
        var k = function (n) { return (n + h / 30) % 12; };
        var a = sat * Math.min(l, 1 - l);
        var f = function (n) {
            var v = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
            return ('0' + Math.round(v * 255).toString(16)).slice(-2);
        };
        return '#' + f(0) + f(8) + f(4);
    }
    function contrastWhite(hex) {
        var lum = hexRgb(hex).map(function (v) {
            v /= 255;
            return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 1.05 / (0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2] + 0.05);
    }
    function accentSet(a) {
        if (!a || typeof a !== 'object') {
            return null;
        }
        var custom = a.name === 'custom';
        var base = custom ? a.color : (ACCENTS[a.name] || [])[0];
        if (!/^#[0-9a-fA-F]{6}$/.test(base || '') || a.name === 'ember') {
            return null;
        }
        base = base.toLowerCase();
        var h = toHsl(base);
        var two = custom ? fromHsl(h[0] + 38, Math.max(h[1], 0.6), Math.min(Math.max(h[2], 0.5), 0.62)) : ACCENTS[a.name][1];
        var ac = base;
        if (MODE === 'light') {
            var l = Math.min(h[2], 0.54);
            ac = fromHsl(h[0], h[1], l);
            while (contrastWhite(ac) < 3.2 && l > 0.2) {
                l -= 0.02;
                ac = fromHsl(h[0], h[1], l);
            }
        }
        var hl = toHsl(ac);
        var sl = Math.min(hl[2], 0.5) * 0.72;
        var sCol = fromHsl(hl[0], hl[1], sl);
        while (contrastWhite(sCol) < 4.5 && sl > 0.15) {
            sl -= 0.02;
            sCol = fromHsl(hl[0], hl[1], sl);
        }
        return {
            ac: ac,
            ac2: two,
            s: sCol,
            h: fromHsl(hl[0], hl[1], Math.min(0.8, hl[2] + 0.1))
        };
    }
    function applyAccent(a) {
        CUR_ACC = accentSet(a);
        syncChartAccent();
        var el = document.getElementById('jb-accent-style');
        if (!CUR_ACC) {
            if (el) {
                el.parentNode.removeChild(el);
            }
            return;
        }
        if (!el) {
            el = document.createElement('style');
            el.id = 'jb-accent-style';
            (document.head || document.documentElement).appendChild(el);
        }
        var v = CUR_ACC;
        el.textContent = ':root{--jb-ac:' + v.ac + ';--jb-ac-rgb:' + hexRgb(v.ac).join(',') + ';--jb-ac2:' + v.ac2 +
            ';--jb-ac2-rgb:' + hexRgb(v.ac2).join(',') + ';--jb-ac-s:' + v.s + ';--jb-ac-h:' + v.h + '}';
    }
    window.jbAccent = { presets: ACCENTS, preview: applyAccent };

    applyFeatureClasses();
    applyBrandStyle();
    applyAccent(SETTINGS && SETTINGS.accent);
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
    window.addEventListener('pageshow', function (ev) {
        if (!ev.persisted) {
            return;
        }
        var now = 'server';
        try {
            now = window.localStorage.getItem(STORE_KEY) || 'server';
        } catch (e) {
            return;
        }
        if (['light', 'dark', 'auto', 'schedule', 'server'].indexOf(now) !== -1 && resolveMode(now) !== MODE) {
            window.location.reload();
        }
    });
    function modeIcon() {
        var badge = PREF === 'auto' ? 'A' : (PREF === 'schedule' ? 'S' : '');
        return (MODE === 'light' ? SUN : MOON) +
            (badge ? '<span class="jb-mode-auto-badge" aria-hidden="true">' + badge + '</span>' : '');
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
        a.title = (nextPref() === 'light' ? t('switchLight') : t('switchDark')) +
            (PREF === 'auto' ? t('curAuto') : (PREF === 'schedule' ? t('curSched') : ''));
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
    function syncChartAccent() {
        if (!PALETTE || !COLOR_MAP) {
            return;
        }
        ACCENT = CUR_ACC ? CUR_ACC.ac : '#ff6a33';
        PALETTE[0] = ACCENT;
        PALETTE[2] = CUR_ACC ? CUR_ACC.ac2 : '#ffb800';
        COLOR_MAP['#d94f00'] = ACCENT;
        COLOR_MAP['#a8c49b'] = PALETTE[2];
    }
    syncChartAccent();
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

    function safeDecode(value) {
        try {
            return decodeURIComponent(value);
        } catch (e) {
            return value;
        }
    }

    function currentInterface() {
        var m = /(?:^|[#&])interface=([^&]*)/.exec(window.location.hash || '');
        if (m) {
            return safeDecode(m[1]);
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
            var on = p === path && h && safeDecode(h[1]) === iface;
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
        var info = document.createElement('div');
        info.className = 'jb-login-info';
        info.innerHTML = '<div><div class="jb-login-greet"></div><div class="jb-login-clock"></div><div class="jb-login-date"></div></div>' +
            '<div class="jb-login-host"><span class="jb-login-host-txt"></span></div>';
        info.querySelector('.jb-login-host-txt').textContent = window.location.hostname || '';
        info.querySelector('.jb-login-host').title = window.location.host || '';
        content.insertBefore(info, content.firstChild);
        var clock = info.querySelector('.jb-login-clock');
        var date = info.querySelector('.jb-login-date');
        var greet = info.querySelector('.jb-login-greet');
        function tick() {
            var now = new Date();
            var hr = now.getHours();
            var loc = resolveLocale();
            greet.textContent = hr >= 5 && hr < 12 ? t('goodMorning') : (hr >= 12 && hr < 18 ? t('goodAfternoon') :
                (hr >= 18 && hr < 23 ? t('goodEvening') : t('goodNight')));
            try {
                var parts = new Intl.DateTimeFormat(loc, clockOpts()).formatToParts(now);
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
                date.textContent = now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            } catch (e) {
                clock.textContent = now.toTimeString().slice(0, 5);
                date.textContent = now.toDateString();
            }
        }
        loginTickFn = tick;
        loginCtx = { content: content, info: info };
        tick();
        setInterval(tick, 1000);
        var errBox = document.getElementById('inputerrors');
        var user = document.getElementById('usernamefld');
        var pwd = document.getElementById('passwordfld');
        var form = document.getElementById('iform');
        if (errBox && errBox.textContent.replace(/\u00a0/g, ' ').trim()) {
            errBox.classList.add('jb-has-error');
            errBox.setAttribute('role', 'alert');
            if (!REDUCED && feat('animations')) {
                box.classList.add('jb-shake');
                var endShake = function (ev) {
                    if (ev.target === box && ev.animationName === 'jb-shake') {
                        box.classList.remove('jb-shake');
                        box.removeEventListener('animationend', endShake);
                    }
                };
                box.addEventListener('animationend', endShake);
                setTimeout(function () {
                    box.classList.remove('jb-shake');
                }, 1200);
            }
            var target = user && !user.value ? user : pwd;
            if (target) {
                setTimeout(function () {
                    target.focus();
                }, 0);
            }
        }
        var hidePwd = function () {
            if (pwd) {
                pwd.type = 'password';
            }
        };
        if (pwd && !pwd.parentNode.classList.contains('jb-pwd-wrap')) {
            var wrap = document.createElement('div');
            wrap.className = 'jb-pwd-wrap';
            pwd.parentNode.insertBefore(wrap, pwd);
            wrap.appendChild(pwd);
            var eye = document.createElement('button');
            eye.type = 'button';
            eye.className = 'jb-pwd-eye';
            eye.tabIndex = -1;
            var EYE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
                'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/>' +
                '<circle cx="12" cy="12" r="3"/></svg>';
            var EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
                'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/>' +
                '<path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/>' +
                '<path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
            var setEye = function (shown) {
                pwd.type = shown ? 'text' : 'password';
                eye.innerHTML = shown ? EYE_OFF : EYE;
                eye.title = shown ? t('hidePwd') : t('showPwd');
                eye.setAttribute('aria-label', eye.title);
                eye.setAttribute('aria-pressed', shown ? 'true' : 'false');
            };
            setEye(false);
            hidePwd = function () {
                setEye(false);
            };
            eye.addEventListener('click', function () {
                var pos = pwd.selectionStart;
                setEye(pwd.type === 'password');
                pwd.focus();
                try {
                    pwd.setSelectionRange(pos, pos);
                } catch (e) { }
            });
            wrap.appendChild(eye);
            var caps = document.createElement('div');
            caps.className = 'jb-caps';
            caps.setAttribute('role', 'status');
            caps.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" ' +
                'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4l8 8h-4v4H8v-4H4z"/><path d="M8 20h8"/></svg>' +
                '<span>' + t('capsOn') + '</span>';
            caps.hidden = true;
            wrap.parentNode.insertBefore(caps, wrap.nextSibling);
            var capsCheck = function (ev) {
                if (ev && typeof ev.getModifierState === 'function') {
                    caps.hidden = !ev.getModifierState('CapsLock');
                }
            };
            [pwd, user].forEach(function (f) {
                if (f) {
                    f.addEventListener('keydown', capsCheck);
                    f.addEventListener('keyup', capsCheck);
                    f.addEventListener('mousedown', capsCheck);
                }
            });
            pwd.addEventListener('blur', function () {
                caps.hidden = true;
            });
        }
        if (form) {
            var sending = false;
            form.addEventListener('submit', function (ev) {
                if (sending) {
                    ev.preventDefault();
                    return;
                }
                sending = true;
                hidePwd();
                var btn = form.querySelector('button[type="submit"], input[type="submit"]');
                if (btn) {
                    btn.classList.add('jb-loading');
                    btn.setAttribute('aria-busy', 'true');
                }
                setTimeout(function () {
                    sending = false;
                    if (btn) {
                        btn.classList.remove('jb-loading');
                        btn.removeAttribute('aria-busy');
                    }
                }, 15000);
            });
            window.addEventListener('pageshow', function (ev) {
                if (ev.persisted) {
                    sending = false;
                    var btn = form.querySelector('.jb-loading');
                    if (btn) {
                        btn.classList.remove('jb-loading');
                        btn.removeAttribute('aria-busy');
                    }
                }
            });
        }

        box.appendChild(makeModeButton('jb-login-mode'));
        loginStatus(content, info);
        loginMood();
        setInterval(loginMood, 60000);
    }

    function initShortcuts() {
        var box = document.getElementById('menu_search_box');
        if (!box || !feat('shortcuts')) {
            return;
        }
        var mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
        if (!box.getAttribute('placeholder')) {
            box.setAttribute('placeholder', t('searchMenu'));
        }
        if (!box.parentNode.querySelector('.jb-kbd')) {
            var k = document.createElement('span');
            k.className = 'jb-kbd';
            k.textContent = mac ? '⌘K' : t('ctrlK');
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
    function ifBytes(d) {
        if (!d) {
            return null;
        }
        var rx = d.inbytes !== undefined ? d.inbytes : d['bytes received'];
        var tx = d.outbytes !== undefined ? d.outbytes : d['bytes transmitted'];
        rx = parseFloat(rx);
        tx = parseFloat(tx);
        return isFinite(rx) && isFinite(tx) ? { rx: rx, tx: tx } : null;
    }
    function pickWan(ifs) {
        if (!ifs) {
            return null;
        }
        var keys = Object.keys(ifs).filter(function (k) { return ifBytes(ifs[k]); });
        if (!keys.length) {
            return null;
        }
        var k = keys.indexOf('wan') >= 0 ? 'wan' : null;
        if (!k) {
            k = keys.filter(function (x) { return /wan|internet|uplink|isp|dsl|fib(er|re)|pppoe/i.test(ifs[x].name || x); })[0];
        }
        if (!k) {
            k = keys.slice().sort(function (a, b) {
                var A = ifBytes(ifs[a]), B = ifBytes(ifs[b]);
                return (B.rx + B.tx) - (A.rx + A.tx);
            })[0];
        }
        return { key: k, d: ifs[k], b: ifBytes(ifs[k]) };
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
    function initUserChip() {
        var el = document.querySelector('.page-head #menu_messages > .navbar-text');
        if (!el || el.querySelector('.jb-av') || el.children.length) {
            return;
        }
        var m = /^\s*([^@\s]+)@(\S+)\s*$/.exec(el.textContent || '');
        if (!m) {
            return;
        }
        el.classList.add('jb-userchip');
        el.title = m[1] + '@' + m[2];
        el.textContent = '';
        var av = document.createElement('span');
        av.className = 'jb-av';
        av.setAttribute('aria-hidden', 'true');
        av.textContent = m[1].charAt(0).toUpperCase();
        var u = document.createElement('span');
        u.className = 'jb-user';
        u.textContent = m[1];
        var h = document.createElement('span');
        h.className = 'jb-host';
        h.textContent = '@' + m[2];
        el.appendChild(av);
        el.appendChild(u);
        el.appendChild(h);
    }
    function initHeadFit() {
        var head = document.querySelector('.page-head');
        if (!head || !window.ResizeObserver || document.body.classList.contains('page-login')) {
            return;
        }
        var root = document.documentElement;
        var steps = 8;
        var step = 0;
        var width = 0;
        function set(n) {
            for (var i = 1; i <= steps; i++) {
                root.classList.toggle('jb-fit-' + i, i <= n);
            }
            step = n;
        }
        new ResizeObserver(function () {
            if (window.innerWidth < 768) {
                set(0);
                width = 0;
                return;
            }
            if (head.offsetWidth !== width) {
                width = head.offsetWidth;
                set(0);
            }
            while (step < steps && head.offsetHeight > 80) {
                set(step + 1);
            }
        }).observe(head);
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
            '<a class="jb-stat jb-stat-load" href="/ui/diagnostics/activity" aria-label="' + t('sysLoad') + '">' +
            '<span class="jb-stat-k">' + t('load') + '</span><span class="jb-stat-v">–</span>' +
            '<span class="jb-pop" role="tooltip"><span class="jb-pop-t">' + t('sysLoad') + '</span>' +
            '<span class="jb-pop-row"><span>' + t('min1') + '</span><b class="jb-l1">–</b></span>' +
            '<span class="jb-pop-row"><span>' + t('min5') + '</span><b class="jb-l5">–</b></span>' +
            '<span class="jb-pop-row"><span>' + t('min15') + '</span><b class="jb-l15">–</b></span>' +
            '<span class="jb-pop-row jb-pop-sep"><span>' + t('uptime') + '</span><b class="jb-up-t">–</b></span></span></a>' +
            '<a class="jb-stat jb-stat-mem" href="/ui/diagnostics/activity" aria-label="' + t('memory') + '">' +
            '<span class="jb-stat-k">' + t('ram') + '</span><span class="jb-bar"><i></i></span><span class="jb-stat-v">–</span>' +
            '<span class="jb-pop" role="tooltip"><span class="jb-pop-t">' + t('memory') + '</span>' +
            '<span class="jb-pop-bar"><i></i></span>' +
            '<span class="jb-pop-row"><span>' + t('used') + '</span><b class="jb-m-used">–</b></span>' +
            '<span class="jb-pop-row"><span>' + t('arc') + '</span><b class="jb-m-arc">–</b></span>' +
            '<span class="jb-pop-row"><span>' + t('total') + '</span><b class="jb-m-total">–</b></span></span></a>' +
            '<a class="jb-stat jb-stat-disk" role="button" tabindex="0" aria-label="' + t('diskSpace') + '">' +
            '<span class="jb-stat-k">' + t('diskK') + '</span><span class="jb-bar"><i></i></span><span class="jb-stat-v">–</span>' +
            '<span class="jb-pop" role="tooltip"><span class="jb-pop-t">' + t('diskSpace') + '</span>' +
            '<span class="jb-pop-bar"><i></i></span><span class="jb-d-rows"></span></span></a>' +
            '<a class="jb-stat jb-stat-net" href="/ui/diagnostics/traffic" aria-label="' + t('wanThroughput') + '">' +
            '<span class="jb-stat-k">WAN</span><span class="jb-spark-box"></span>' +
            '<span class="jb-down">▼</span><span class="jb-stat-v jb-rx">–</span>' +
            '<span class="jb-up">▲</span><span class="jb-stat-v jb-tx">–</span>' +
            '<span class="jb-pop jb-pop-net" role="tooltip"><span class="jb-pop-t"><span class="jb-n-name">WAN</span>' +
            '<small>' + t('last3Min') + '</small></span><span class="jb-pop-chart"></span>' +
            '<span class="jb-pop-grid"><span></span><em>' + t('now') + '</em><em>' + t('avg') + '</em><em>' + t('peak') + '</em>' +
            '<span class="jb-down">▼ ' + t('download') + '</span><b class="jb-n-rx-now">–</b><b class="jb-n-rx-avg">–</b><b class="jb-n-rx-max">–</b>' +
            '<span class="jb-up">▲ ' + t('upload') + '</span><b class="jb-n-tx-now">–</b><b class="jb-n-tx-avg">–</b><b class="jb-n-tx-max">–</b>' +
            '</span><span class="jb-pop-ifs"></span><span class="jb-pop-gw"></span></span></a>';
        li.style.display = 'none';
        var first = nav.querySelector('#menu_messages') || nav.firstChild;
        nav.insertBefore(li, first);

        var q = function (sel) { return li.querySelector(sel); };
        var failed = { load: 0, mem: 0, net: 0, disk: 0 };
        var timer = null;
        var tickNo = 0;
        var NET_KEY = 'jb-net';
        var net = { last: null, s: [], ifs: {} };
        try {
            var saved = JSON.parse(window.sessionStorage.getItem(NET_KEY) || 'null');
            if (saved && Array.isArray(saved.s)) {
                net = saved;
                if (!net.ifs || typeof net.ifs !== 'object') {
                    net.ifs = {};
                }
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
        function alive(key, el) {
            failed[key] = 0;
            el.style.display = '';
            show();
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
                var used = parseInt(m.used_frmt, 10);
                var pct = Math.max(0, Math.min(100, used / parseInt(m.total_frmt, 10) * 100));
                if (!isFinite(pct)) {
                    throw new Error('n/a');
                }
                setNumText(q('.jb-stat-mem > .jb-stat-v'), Math.round(pct) + ' %');
                q('.jb-stat-mem .jb-bar > i').style.width = pct.toFixed(1) + '%';
                q('.jb-stat-mem .jb-pop-bar > i').style.width = pct.toFixed(1) + '%';
                q('.jb-m-used').textContent = mb(used) + ' (' + Math.round(pct) + ' %)';
                q('.jb-m-arc').textContent = arc ? mb(arc) : '–';
                q('.jb-m-total').textContent = mb(m.total_frmt);
                level(q('.jb-stat-mem'), pct);
                alive('mem', q('.jb-stat-mem'));
            }).catch(function () { hideIfDead('mem', q('.jb-stat-mem')); });

            getJSON('/api/diagnostics/system/system_time').then(function (d) {
                if (!d || !d.loadavg || !/\d/.test(d.loadavg)) {
                    throw new Error('n/a');
                }
                var parts = String(d.loadavg).split(',').map(function (x) { return x.trim(); });
                setNumText(q('.jb-stat-load > .jb-stat-v'), parts[0]);
                q('.jb-l1').textContent = parts[0] || '–';
                q('.jb-l5').textContent = parts[1] || '–';
                q('.jb-l15').textContent = parts[2] || '–';
                q('.jb-up-t').textContent = upText(d.uptime);
                alive('load', q('.jb-stat-load'));
            }).catch(function () { hideIfDead('load', q('.jb-stat-load')); });
        }
        function bytes(n) {
            n = Number(n);
            if (!isFinite(n) || n < 0) {
                return '–';
            }
            var u = ['B', 'KB', 'MB', 'GB', 'TB'];
            var i = 0;
            while (n >= 1024 && i < u.length - 1) {
                n /= 1024;
                i++;
            }
            return (n >= 100 || i === 0 ? Math.round(n) : n.toFixed(1)) + ' ' + u[i];
        }
        function pollDisk() {
            getJSON('/api/diagnostics/system/system_disk').then(function (d) {
                var devs = d && Array.isArray(d.devices) ? d.devices.filter(function (x) {
                    return x && x.mountpoint && isFinite(parseFloat(x.used_pct));
                }) : [];
                if (!devs.length) {
                    throw new Error('n/a');
                }
                var root = devs.filter(function (x) { return x.mountpoint === '/'; })[0] || devs[0];
                var pct = Math.max(0, Math.min(100, parseFloat(root.used_pct)));
                var chip = q('.jb-stat-disk');
                setNumText(chip.querySelector('.jb-stat-v'), Math.round(pct) + ' %');
                chip.querySelector('.jb-bar > i').style.width = pct.toFixed(1) + '%';
                chip.querySelector('.jb-pop-bar > i').style.width = pct.toFixed(1) + '%';
                var rows = chip.querySelector('.jb-d-rows');
                rows.textContent = '';
                devs.slice(0, 8).forEach(function (x) {
                    var row = document.createElement('span');
                    row.className = 'jb-pop-row';
                    var k = document.createElement('span');
                    k.textContent = x.mountpoint;
                    var v = document.createElement('b');
                    var used = x.used_bytes !== undefined ? bytes(x.used_bytes) : (x.used || '–');
                    var tot = x.total_bytes !== undefined ? bytes(x.total_bytes) : (x.size || '–');
                    v.textContent = used + ' / ' + tot + ' (' + Math.round(parseFloat(x.used_pct)) + ' %)';
                    row.appendChild(k);
                    row.appendChild(v);
                    rows.appendChild(row);
                });
                level(chip, pct);
                alive('disk', chip);
            }).catch(function () { hideIfDead('disk', q('.jb-stat-disk')); });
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
            setNumText(q('.jb-rx'), fmtRate(cur[1]));
            setNumText(q('.jb-tx'), fmtRate(cur[2]));
            q('.jb-n-rx-now').textContent = fmtRate(cur[1]);
            q('.jb-n-tx-now').textContent = fmtRate(cur[2]);
            q('.jb-n-rx-avg').textContent = fmtRate(avg(rx));
            q('.jb-n-tx-avg').textContent = fmtRate(avg(tx));
            q('.jb-n-rx-max').textContent = fmtRate(Math.max.apply(null, rx));
            q('.jb-n-tx-max').textContent = fmtRate(Math.max.apply(null, tx));
            q('.jb-spark-box').innerHTML = sparkSvg([rx.slice(-18), tx.slice(-18)], 40, 16, 'jb-spark');
            q('.jb-pop-chart').innerHTML = sparkSvg([rx, tx], 248, 64, 'jb-spark-big');
            drawIfs();
            drawGw();
            show();
            var tw = widgetOf('traffic');
            if (tw) {
                setKpi(tw, 'net-rx', cur[1] / 1e6, '▼ ' + fmtRate(cur[1]), 'ok', 1, ' Mbit/s');
            }
        }
        function drawIfs() {
            var box = q('.jb-pop-ifs');
            var keys = Object.keys(net.ifs).filter(function (k) {
                return net.ifs[k].s && net.ifs[k].s.length;
            });
            if (keys.length < 2) {
                box.innerHTML = '';
                box.style.display = 'none';
                return;
            }
            keys.sort(function (x, y) {
                var o = function (k) { return k === 'wan' ? 0 : (k === 'lan' ? 1 : 2); };
                return o(x) - o(y) || String(net.ifs[x].n).localeCompare(String(net.ifs[y].n));
            });
            var html = '<span class="jb-pop-ifs-t">' + t('interfaces') + '</span>';
            keys.slice(0, 10).forEach(function (k) {
                var it = net.ifs[k];
                var last = it.s[it.s.length - 1];
                var span = document.createElement('span');
                span.textContent = it.n || k;
                html += '<span class="jb-if-row"><span class="jb-if-n" title="' + span.innerHTML.replace(/"/g, '&quot;') + '">' +
                    span.innerHTML + '</span>' +
                    sparkSvg([it.s.map(function (x) { return x[1]; }), it.s.map(function (x) { return x[2]; })], 64, 18, 'jb-spark-if') +
                    '<b class="jb-down">▼ ' + fmtRate(last[1]) + '</b><b class="jb-up">▲ ' + fmtRate(last[2]) + '</b></span>';
            });
            box.innerHTML = html;
            box.style.display = '';
        }
        function trackIfs(ifs, t) {
            Object.keys(ifs).forEach(function (k) {
                var d = ifs[k];
                var b = ifBytes(d);
                if (!b) {
                    return;
                }
                var it = net.ifs[k] || (net.ifs[k] = { n: d.name || k, last: null, s: [] });
                it.n = d.name || k;
                var now = { t: t, rx: b.rx, tx: b.tx };
                var last = it.last;
                if (last && now.t > last.t && now.t - last.t < 60 && now.rx >= last.rx && now.tx >= last.tx) {
                    var dt = now.t - last.t;
                    it.s.push([Math.round(now.t), Math.round((now.rx - last.rx) * 8 / dt), Math.round((now.tx - last.tx) * 8 / dt)]);
                    while (it.s.length && now.t - it.s[0][0] > 180) {
                        it.s.shift();
                    }
                } else if (last && now.t - last.t >= 60) {
                    it.s = [];
                }
                it.last = now;
            });
            Object.keys(net.ifs).forEach(function (k) {
                if (!ifs[k]) {
                    delete net.ifs[k];
                }
            });
        }
        function gwNum(v) {
            var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.'));
            return isFinite(n) ? n : null;
        }
        function drawGw() {
            var box = q('.jb-pop-gw');
            var gws = net.gw || {};
            var keys = Object.keys(gws);
            if (!keys.length) {
                box.innerHTML = '';
                box.style.display = 'none';
                return;
            }
            var rank = function (k) {
                var st = gws[k].st;
                return st === 'down' || st === 'force_down' ? 0 : (st === 'none' ? 2 : 1);
            };
            keys.sort(function (x, y) {
                return rank(x) - rank(y) || x.localeCompare(y);
            });
            var html = '<span class="jb-pop-ifs-t">' + t('gateways') +
                '<small>' + t('gwLatency') + ' · ' + t('gwLoss') + '</small></span>';
            keys.slice(0, 4).forEach(function (k) {
                var g = gws[k];
                var last = g.s[g.s.length - 1] || [0, null, null];
                var lvl = g.st === 'down' || g.st === 'force_down' ? 'down' :
                    (g.st === 'none' ? 'ok' : 'warn');
                var span = document.createElement('span');
                span.textContent = k;
                var name = span.innerHTML;
                var series = g.s.map(function (x) { return x[1] || 0; });
                html += '<span class="jb-gw-row jb-gw-' + lvl + '"><i class="jb-gw-dot"></i>' +
                    '<span class="jb-if-n" title="' + name.replace(/"/g, '&quot;') + '">' + name + '</span>' +
                    (series.length > 1 ? sparkSvg([series], 64, 18, 'jb-spark-gw') : '<span class="jb-spark-gw"></span>') +
                    '<b>' + (last[1] === null ? '–' : last[1].toFixed(1) + ' ms') + '</b>' +
                    '<b class="jb-gw-loss">' + (last[2] === null ? '–' : Math.round(last[2]) + ' %') + '</b></span>';
            });
            box.innerHTML = html;
            box.style.display = '';
        }
        function pollGw() {
            if (failed.gw > 2 && tickNo % 12 !== 0) {
                return;
            }
            getJSON('/api/routes/gateway/status').then(function (d) {
                var items = d && Array.isArray(d.items) ? d.items : [];
                var now = Math.round(Date.now() / 1000);
                var next = {};
                items.forEach(function (g) {
                    if (!g || !g.name) {
                        return;
                    }
                    var old = (net.gw || {})[g.name] || { s: [] };
                    var st = String(g.status || 'none').toLowerCase();
                    var s = old.s.concat([[now, gwNum(g.delay), gwNum(g.loss)]]).filter(function (x) {
                        return now - x[0] <= 180;
                    });
                    next[g.name] = { st: st, s: s };
                });
                net.gw = next;
                failed.gw = 0;
                drawGw();
            }).catch(function () {
                failed.gw = (failed.gw || 0) + 1;
            });
        }
        function pollNet() {
            getJSON('/api/diagnostics/traffic/interface').then(function (d) {
                var ifs = d && d.interfaces;
                var pick = pickWan(ifs);
                if (!pick || d.time === undefined) {
                    throw new Error('n/a');
                }
                var wan = pick.d;
                if (net.key && net.key !== pick.key) {
                    net.s = [];
                    net.last = null;
                }
                net.key = pick.key;
                var now = { t: parseFloat(d.time), rx: pick.b.rx, tx: pick.b.tx };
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
                trackIfs(ifs, now.t);
                q('.jb-n-name').textContent = (wan.name || 'WAN');
                q('.jb-stat-net .jb-stat-k').textContent = pick.key === 'wan' ? 'WAN' : String(wan.name || pick.key).slice(0, 10);
                try {
                    window.sessionStorage.setItem(NET_KEY, JSON.stringify(net));
                } catch (e) { }
                failed.net = 0;
                q('.jb-stat-net').style.display = '';
                drawNet();
            }).catch(function () { hideIfDead('net', q('.jb-stat-net')); });
        }
        function tick() {
            if (document.hidden) {
                return;
            }
            pollNet();
            if (tickNo % 2 === 0) {
                pollGw();
            }
            if (tickNo % 3 === 0) {
                pollSlow();
            }
            if (tickNo % 12 === 0) {
                pollDisk();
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
        var mq = window.matchMedia ? window.matchMedia('(min-width: 992px)') : null;
        var sync = function () {
            if (document.hidden || (mq && !mq.matches)) {
                stop();
            } else {
                start();
            }
        };
        document.addEventListener('visibilitychange', sync);
        if (mq && mq.addEventListener) {
            mq.addEventListener('change', sync);
        }
        sync();
    }

    function upText(raw, brief) {
        var m = /^\s*(?:(\d+)\s*days?,?\s*)?(\d{1,2}:\d{2})/.exec(raw || '');
        if (!m) {
            return String(raw || '–');
        }
        var days = m[1] ? m[1] + ' ' + t(m[1] === '1' ? 'day1' : 'daysN') : '';
        return days ? (brief ? days : days + ' ' + m[2] + ' ' + t('unitH')) : m[2] + ' ' + t('unitH');
    }
    function fmtUptime(sec) {
        var d = Math.floor(sec / 86400);
        var h = Math.floor(sec % 86400 / 3600);
        var m = Math.floor(sec % 3600 / 60);
        if (d > 0) {
            return d + ' ' + (d === 1 ? t('day1') : t('daysN')) + ' ' + h + ' ' + t('unitH');
        }
        return h > 0 ? h + ' ' + t('unitH') + ' ' + m + ' ' + t('unitMin') : m + ' ' + t('unitMin');
    }
    function loginStatus(content, info) {
        var serverNow = Date.now();
        if (!window.fetch || !feat('loginstatus')) {
            return;
        }
        function grab(url) {
            return fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
                var srv = Date.parse(r.headers.get('Date') || '');
                serverNow = isNaN(srv) ? Date.now() : srv;
                if (r.status === 404 && url.indexOf('status.json') < 0) {
                    return grab(CUSTOM + 'status.json');
                }
                return r.status === 200 ? r.json() : null;
            });
        }
        grab('/jimmybones-status.php')
            .then(function (s) {
                if (!feat('loginstatus')) {
                    return;
                }
                var box = content.parentNode;
                if (!s || !s.ts || serverNow / 1000 - s.ts > 900 || !box || box.querySelector('.jb-ls')) {
                    return;
                }
                if (info && typeof s.host === 'string' && s.host.trim()) {
                    var hEl = info.querySelector('.jb-login-host');
                    var hTxt = info.querySelector('.jb-login-host-txt') || hEl;
                    var rawHost = s.host.trim();
                    var shortHost = rawHost.split('.')[0];
                    var locHost = (window.location.hostname || '').trim();
                    if (hTxt && shortHost && rawHost.toLowerCase() !== locHost.toLowerCase() &&
                        shortHost.toLowerCase() !== locHost.toLowerCase()) {
                        hTxt.textContent = locHost ? (shortHost + ' · ' + locHost) : shortHost;
                        if (hEl) {
                            hEl.title = rawHost + (window.location.host ? ' · ' + window.location.host : '');
                        }
                    }
                }
                var tiles = [];
                function num(v) {
                    return typeof v === 'number' && isFinite(v);
                }
                function tile(key, label, value, level, title, pct) {
                    tiles.push({ k: key, l: label, v: value, lv: level || '', t: title || '', p: pct });
                }
                var WAN = { up: ['ok', t('online')], warn: ['warn', t('degraded')], down: ['down', t('offline')] };
                if (WAN[s.wan]) {
                    tile('wan', 'WAN', WAN[s.wan][1], WAN[s.wan][0], s.gw ? t('gatewayTip', { gw: s.gw }) : '');
                }
                if (Array.isArray(s.gws) && num(s.gws[0]) && num(s.gws[1]) && s.gws[1] > 0) {
                    tile('gw', t('gateways'), s.gws[0] + ' / ' + s.gws[1], s.gws[0] >= s.gws[1] ? 'ok' : (s.gws[0] > 0 ? 'warn' : 'down'));
                }
                if (s.boot && s.ts > s.boot) {
                    tile('up', t('uptime'), fmtUptime(s.ts - s.boot), '');
                }
                if (s.upd === true || s.upd === false) {
                    tile('upd', t('firmware'), s.upd ? t('updateAvail') : t('upToDate'), s.upd ? 'info' : 'ok',
                        s.upd ? t('updateTip') : '');
                }
                if (s.reboot === true) {
                    tile('reboot', t('kernel'), t('rebootReq'), 'warn', t('rebootTip'));
                }
                if (num(s.temp)) {
                    tile('temp', t('cpuTemp'), Math.round(s.temp) + ' °C', s.temp >= 85 ? 'down' : (s.temp >= 70 ? 'warn' : ''), '',
                        Math.min(100, s.temp));
                }
                if (Array.isArray(s.load) && num(s.load[0])) {
                    var per = s.load[0] / Math.max(1, s.load[1] || 1);
                    tile('load', t('load'), s.load[0].toFixed(2), per >= 1.5 ? 'down' : (per >= 1 ? 'warn' : ''),
                        t('cpuCores', { n: s.load[1] || 1 }), Math.min(100, per * 100));
                }
                if (num(s.mem)) {
                    tile('mem', t('ram'), Math.round(s.mem) + ' %', s.mem >= 90 ? 'down' : (s.mem >= 80 ? 'warn' : ''), '', s.mem);
                }
                if (num(s.disk)) {
                    tile('disk', t('disk'), Math.round(s.disk) + ' %', s.disk >= 95 ? 'down' : (s.disk >= 85 ? 'warn' : ''), '', s.disk);
                }
                if (!tiles.length) {
                    return;
                }
                var nWarn = tiles.filter(function (x) { return x.lv === 'warn'; }).length;
                var nDown = tiles.filter(function (x) { return x.lv === 'down'; }).length;
                var hasUpd = tiles.some(function (x) { return x.k === 'upd' && x.lv === 'info'; });
                var level = nDown ? 'down' : (nWarn ? 'warn' : (hasUpd ? 'info' : 'ok'));
                var warnTxt = nWarn === 1 ? t('warning1') : t('warningsN', { n: nWarn });
                var title = nDown ? (nDown === 1 ? t('problem1') : t('problemsN', { n: nDown })) + (nWarn ? ', ' + warnTxt : '') :
                    (nWarn ? warnTxt : t('allNormal'));
                var sub = [];
                tiles.forEach(function (x) {
                    if (x.k === 'wan') {
                        sub.push('WAN ' + x.v.toLowerCase());
                    } else if (x.k === 'up') {
                        sub.push(t('subUp', { t: x.v }));
                    }
                });
                if (hasUpd && !nDown && !nWarn) {
                    sub.push(t('subUpdate'));
                }
                var KEY = 'jb-login-status-open';
                var open = false;
                try {
                    open = window.localStorage.getItem(KEY) === '1';
                } catch (e) { }
                var panel = document.createElement('div');
                panel.className = 'jb-ls is-' + level + (open ? ' is-open' : '');
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'jb-ls-sum';
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
                btn.setAttribute('aria-controls', 'jb-ls-grid');
                btn.innerHTML = '<span class="jb-ls-dot" aria-hidden="true"></span><span class="jb-ls-txt"><b></b><small></small></span>' +
                    '<span class="jb-ls-count"></span>' +
                    '<svg class="jb-ls-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" ' +
                    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
                btn.querySelector('b').textContent = title;
                btn.querySelector('small').textContent = sub.join(' · ');
                btn.querySelector('.jb-ls-count').textContent = t('checksN', { n: tiles.length });
                var wrap = document.createElement('div');
                wrap.className = 'jb-ls-wrap';
                var grid = document.createElement('div');
                grid.className = 'jb-ls-grid';
                grid.id = 'jb-ls-grid';
                grid.setAttribute('role', 'list');
                grid.setAttribute('data-n', String(tiles.length));
                tiles.forEach(function (item) {
                    var el = document.createElement('div');
                    el.className = 'jb-ls-tile' + (item.lv ? ' is-' + item.lv : '');
                    el.setAttribute('role', 'listitem');
                    el.setAttribute('data-k', item.k);
                    if (item.t) {
                        el.title = item.t;
                    }
                    var k = document.createElement('span');
                    k.className = 'jb-ls-k';
                    k.textContent = item.l;
                    var v = document.createElement('span');
                    v.className = 'jb-ls-v';
                    v.textContent = item.v;
                    el.appendChild(k);
                    el.appendChild(v);
                    if (num(item.p)) {
                        var bar = document.createElement('i');
                        bar.className = 'jb-ls-bar';
                        bar.style.setProperty('--p', Math.max(2, Math.round(item.p)) + '%');
                        el.appendChild(bar);
                    }
                    grid.appendChild(el);
                });
                wrap.appendChild(grid);
                if (!open) {
                    wrap.setAttribute('inert', '');
                }
                panel.appendChild(btn);
                panel.appendChild(wrap);
                btn.addEventListener('click', function () {
                    open = !panel.classList.contains('is-open');
                    panel.classList.toggle('is-open', open);
                    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
                    if (open) {
                        wrap.removeAttribute('inert');
                    } else {
                        wrap.setAttribute('inert', '');
                    }
                    try {
                        window.localStorage.setItem(KEY, open ? '1' : '0');
                    } catch (e) { }
                });
                box.appendChild(panel);
            })
            .catch(function () { });
    }

    var MOOD = [
        [0, [92, 96, 255], 0.16],
        [6.5, [255, 150, 84], 0.15],
        [12.5, [86, 176, 255], 0.10],
        [18.5, [255, 84, 140], 0.14],
        [24, [92, 96, 255], 0.16]
    ];
    function loginMood() {
        if (!feat('loginmood')) {
            document.documentElement.classList.remove('jb-mood');
            return;
        }
        var now = new Date();
        var h = now.getHours() + now.getMinutes() / 60;
        var i = 0;
        while (i < MOOD.length - 2 && h >= MOOD[i + 1][0]) {
            i++;
        }
        var a = MOOD[i], b = MOOD[i + 1];
        var f = (h - a[0]) / (b[0] - a[0]);
        f = f * f * (3 - 2 * f);
        var rgb = a[1].map(function (c, j) { return Math.round(c + (b[1][j] - c) * f); });
        var al = a[2] + (b[2] - a[2]) * f;
        var root = document.documentElement;
        root.style.setProperty('--jb-mood-rgb', rgb.join(','));
        root.style.setProperty('--jb-mood-a', al.toFixed(3));
        root.classList.add('jb-mood');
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
            '<span class="jb-toast-msg"></span><button type="button" class="jb-toast-x" aria-label="' + t('close') + '">' +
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
            var isValTitle = opts && (opts.title === 'Input validation' || opts.title === 'Eingabeüberprüfung' || opts.title === 'Eingabevalidierung');
            if (isValTitle && feat('toasts')) {
                setTimeout(function () {
                    var rows = [];
                    Array.prototype.forEach.call(document.querySelectorAll('.has-error'), function (el) {
                        var row = el.closest('tr') || el;
                        if (row.offsetParent !== null && rows.indexOf(row) === -1) {
                            rows.push(row);
                        }
                    });
                    toast(rows.length > 1 ? t('checkFieldsN', { n: rows.length }) :
                        (rows.length ? t('checkField1') : t('checkInput')), 'warn');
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
            return s && typeof s.url === 'string' && /(^|\/\/[^/]+)\/api\//.test(s.url) &&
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
                toast(t('saved'), 'success');
            } else if (r === 'deleted') {
                toast(t('deleted'), 'success');
            } else if ((r === 'enabled' || r === 'disabled') && data.changed) {
                toast(r === 'enabled' ? t('enabled') : t('disabled'), 'success');
            } else if (/\/(reconfigure|apply)(\/|$)/.test(url) && st === 'ok') {
                toast(t('applied'), 'success');
            }
        });
        $(document).ajaxError(function (e, xhr, s) {
            if (isPostApi(s) && xhr && xhr.status >= 400) {
                toast(t('reqFailed', { code: xhr.status }), 'error');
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
        btn.title = t('copy');
        btn.setAttribute('aria-label', t('copy'));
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
                    toast(t('copied', { text: text.length > 48 ? text.slice(0, 47) + '…' : text }), 'copy');
                }
            }, function () {
                toast(t('copyFailed'), 'error');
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
    var NUM_RE = /-?\d+(?:[.,]\d+)?/;
    function setNumText(el, text) {
        if (!el) {
            return;
        }
        text = String(text);
        var old = el.getAttribute('data-jb-num') !== null ? el.getAttribute('data-jb-num') : el.textContent;
        el.setAttribute('data-jb-num', text);
        if (el.$jbAnim) {
            cancelAnimationFrame(el.$jbAnim);
            el.$jbAnim = null;
        }
        var mo = NUM_RE.exec(old);
        var mn = NUM_RE.exec(text);
        if (REDUCED || !feat('animations') || document.hidden || !mo || !mn || old === text ||
                old.slice(0, mo.index) !== text.slice(0, mn.index) ||
                old.slice(mo.index + mo[0].length) !== text.slice(mn.index + mn[0].length)) {
            el.textContent = text;
            return;
        }
        var sep = mn[0].indexOf(',') !== -1 ? ',' : '.';
        var from = parseFloat(mo[0].replace(',', '.'));
        var to = parseFloat(mn[0].replace(',', '.'));
        var dec = (mn[0].split(/[.,]/)[1] || '').length;
        if (!isFinite(from) || !isFinite(to) || from === to) {
            el.textContent = text;
            return;
        }
        var pre = text.slice(0, mn.index);
        var post = text.slice(mn.index + mn[0].length);
        var start = null;
        var dur = 650;
        var step = function (ts) {
            if (start === null) {
                start = ts;
            }
            var k = Math.min(1, (ts - start) / dur);
            var e = 1 - Math.pow(1 - k, 3);
            if (k >= 1) {
                el.textContent = text;
                el.$jbAnim = null;
                return;
            }
            el.textContent = pre + (from + (to - from) * e).toFixed(dec).replace('.', sep) + post;
            el.$jbAnim = requestAnimationFrame(step);
        };
        el.$jbAnim = requestAnimationFrame(step);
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
                var span = mins === 1 ? t('lastMin1') : t('lastMinN', { n: mins });
                if (Math.abs(d) >= (step || 1)) {
                    trend = d > 0 ? '▲' : '▼';
                    tip = t('trendDelta', { sign: d > 0 ? '+' : '−', val: fmtNum(Math.abs(d)), unit: unit || '', span: span });
                } else {
                    tip = t('trendStable', { span: span });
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
        setNumText(chip.querySelector('b'), text);
        tileUpdate(key, text, level, widget);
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
        var menu = feat('badges') ? document.getElementById('mainmenu') : null;
        if ((!feat('badges') && !feat('favstatus')) || !window.fetch || document.body.classList.contains('page-login')) {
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
            if (feat('favstatus')) {
                favStatus(cache.gw ? cache.gw.level : null);
            }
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
                markTree(fwSel, 'info', cache.fw.msg || t('updatesAvail'));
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
            if (!feat('badges')) {
                return Promise.resolve();
            }
            if (cache.fw && Date.now() - cache.fw.t < 15 * 60000) {
                return Promise.resolve();
            }
            return getJSON('/api/core/firmware/status').then(function (d) {
                var st = d && d.status;
                cache.fw = { t: Date.now(), upd: st === 'update' || st === 'upgrade',
                    msg: typeof d.status_msg === 'string' ? d.status_msg.slice(0, 200) : '' };
            }, function () {
                cache.fw = { t: Date.now() - 13 * 60000, upd: !!(cache.fw && cache.fw.upd), msg: (cache.fw && cache.fw.msg) || '' };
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
                var text = down.length ? t('gwOffline', { names: down.join(', ') }) :
                    (warn.length ? t('gwDegraded', { names: warn.join(', ') }) : t('gwAllOnline'));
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
    var favLevel = null;
    function favStatus(level) {
        level = level === 'crit' || level === 'warn' ? level : null;
        if (level === favLevel) {
            return;
        }
        favLevel = level;
        var links = document.querySelectorAll('link[rel~="icon"]');
        if (!links.length) {
            return;
        }
        Array.prototype.forEach.call(links, function (l) {
            if (!l.getAttribute('data-jb-orig')) {
                l.setAttribute('data-jb-orig', l.getAttribute('href'));
            }
        });
        var orig = brandIcon() || links[0].getAttribute('data-jb-orig');
        var setAll = function (href) {
            Array.prototype.forEach.call(links, function (l) {
                l.setAttribute('href', href || brandIcon() || l.getAttribute('data-jb-orig'));
            });
        };
        if (!level) {
            setAll(null);
            return;
        }
        var img = new Image();
        img.onload = function () {
            if (favLevel !== level) {
                return;
            }
            try {
                var c = document.createElement('canvas');
                c.width = c.height = 64;
                var x = c.getContext('2d');
                x.drawImage(img, 0, 0, 64, 64);
                x.beginPath();
                x.arc(47, 47, 15, 0, Math.PI * 2);
                x.fillStyle = MODE === 'light' ? '#ffffff' : '#121214';
                x.fill();
                x.beginPath();
                x.arc(47, 47, 11, 0, Math.PI * 2);
                x.fillStyle = level === 'crit' ? '#ff3b30' : '#ffb020';
                x.fill();
                setAll(c.toDataURL('image/png'));
            } catch (e) { }
        };
        img.src = orig;
    }
    function gwKpi() {
        var gw = badgeState.gw;
        var w = widgetOf('gateways');
        if (!gw || !w || !gw.total) {
            return;
        }
        setKpi(w, 'gw', null, t('gwOnlineRatio', { online: gw.online, total: gw.total }),
            gw.level === 'crit' ? 'crit' : (gw.level === 'warn' ? 'warn' : 'ok'));
        var chip = w.querySelector('.jb-kpi');
        if (chip && gw.text) {
            chip.title = gw.text;
        }
    }

    var COLL_KEY = 'jb-collapsed';
    var CHEVRON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    function gridResize(item) {
        var g = document.querySelector('.grid-stack');
        var gs = g && g.gridstack;
        if (!gs || typeof gs.resizeToContent !== 'function') {
            return;
        }
        var items = item ? [item] : Array.prototype.slice.call(g.querySelectorAll('.grid-stack-item'));
        var run = function () {
            items.forEach(function (it) {
                try {
                    gs.resizeToContent(it);
                } catch (e) { }
            });
        };
        requestAnimationFrame(run);
        setTimeout(run, 350);
    }
    function initCollapse(grid) {
        var set = {};
        try {
            (JSON.parse(window.localStorage.getItem(COLL_KEY) || '[]') || []).forEach(function (id) {
                set[id] = true;
            });
        } catch (e) { }
        function save() {
            try {
                window.localStorage.setItem(COLL_KEY, JSON.stringify(Object.keys(set)));
            } catch (e) { }
        }
        function setState(w, collapsed) {
            w.classList.toggle('jb-collapsed', collapsed);
            var btn = w.querySelector('.jb-collapse-handle');
            if (btn) {
                btn.title = collapsed ? t('expand') : t('collapse');
                btn.setAttribute('aria-label', btn.title);
                btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
            }
        }
        function decorate(w) {
            var id = w.getAttribute('data-widget-instance-id');
            var cmds = w.querySelector('.widget-header .widget-command-container');
            var header = w.querySelector('.widget-header');
            if (!id || !cmds || w.querySelector('.jb-collapse-handle') || (header && header.classList.contains('title-invisible'))) {
                return;
            }
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'jb-collapse-handle';
            btn.innerHTML = CHEVRON;
            cmds.insertBefore(btn, cmds.firstChild);
            btn.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                var c = !w.classList.contains('jb-collapsed');
                if (c) {
                    set[id] = true;
                } else {
                    delete set[id];
                }
                save();
                setState(w, c);
                gridResize(w.closest('.grid-stack-item'));
                if (!c) {
                    window.dispatchEvent(new Event('resize'));
                }
            });
            header.addEventListener('dblclick', function (ev) {
                if (!ev.target.closest('a, button, .widget-command-container')) {
                    btn.click();
                }
            });
            if (set[id] && !editing) {
                setState(w, true);
                gridResize(w.closest('.grid-stack-item'));
            } else {
                setState(w, false);
            }
        }
        function scan() {
            Array.prototype.forEach.call(grid.querySelectorAll('.widget[data-widget-instance-id]'), decorate);
        }
        var editing = false;
        function isEditing() {
            var add = document.getElementById('add_widget');
            return !!(add && add.style.display !== 'none' && getComputedStyle(add).display !== 'none');
        }
        function syncEdit() {
            var now = isEditing();
            if (now === editing) {
                return;
            }
            editing = now;
            document.documentElement.classList.toggle('jb-dash-edit', editing);
            Array.prototype.forEach.call(grid.querySelectorAll('.widget[data-widget-instance-id]'), function (w) {
                setState(w, !editing && !!set[w.getAttribute('data-widget-instance-id')]);
            });
            gridResize(null);
            window.dispatchEvent(new Event('resize'));
        }
        scan();
        new MutationObserver(function () {
            scan();
        }).observe(grid, { childList: true, subtree: true });
        var head = document.querySelector('.page-content-head') || document.body;
        new MutationObserver(syncEdit).observe(head, { attributes: true, attributeFilter: ['style', 'class'], subtree: true });
    }

    var KIOSK_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/>' +
        '<path d="M8 20h8M12 16v4"/></svg>';
    function initKiosk() {
        var html = document.documentElement;
        var bar = null;
        var timer = null;
        var lock = null;
        var reload = null;
        var ownFs = false;
        function tick() {
            if (!bar) {
                return;
            }
            var now = new Date();
            var loc = resolveLocale();
            try {
                bar.querySelector('.jb-k-clock').textContent = now.toLocaleTimeString(loc, clockOpts());
                bar.querySelector('.jb-k-date').textContent = now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
            } catch (e) {
                bar.querySelector('.jb-k-clock').textContent = now.toTimeString().slice(0, 5);
            }
            var gw = badgeState.gw;
            var st = bar.querySelector('.jb-k-gw');
            if (gw && gw.total) {
                st.style.display = '';
                st.className = 'jb-k-gw jb-login-chip is-' + (gw.level === 'crit' ? 'down' : (gw.level === 'warn' ? 'warn' : 'up'));
                st.textContent = t('gateways') + ' ' + gw.online + '/' + gw.total;
                st.title = gw.text || '';
            } else {
                st.style.display = 'none';
            }
        }
        function wake() {
            if (navigator.wakeLock && !document.hidden && html.classList.contains('jb-kiosk')) {
                navigator.wakeLock.request('screen').then(function (l) {
                    if (!html.classList.contains('jb-kiosk')) {
                        l.release();
                        return;
                    }
                    lock = l;
                    l.addEventListener('release', function () {
                        if (lock === l) {
                            lock = null;
                        }
                    });
                }).catch(function () { });
            }
        }
        function enter(fs) {
            if (html.classList.contains('jb-kiosk')) {
                return;
            }
            html.classList.add('jb-kiosk');
            if (!bar) {
                bar = document.createElement('div');
                bar.className = 'jb-kiosk-bar';
                bar.innerHTML = '<div class="jb-k-time"><span class="jb-k-clock"></span><span class="jb-k-date"></span></div>' +
                    '<div class="jb-k-host"></div><span class="jb-k-gw"></span>' +
                    '<button type="button" class="jb-k-exit" title="' + t('exitWallEsc') + '" aria-label="' + t('exitWall') + '">' +
                    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" ' +
                    'stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
                bar.querySelector('.jb-k-host').textContent = window.location.hostname;
                bar.querySelector('.jb-k-exit').addEventListener('click', exit);
                document.body.appendChild(bar);
            }
            bar.hidden = false;
            tick();
            timer = setInterval(tick, 1000);
            try {
                history.replaceState(null, '', window.location.pathname + window.location.search + '#kiosk');
            } catch (e) { }
            if (fs && document.documentElement.requestFullscreen && !document.fullscreenElement) {
                document.documentElement.requestFullscreen().then(function () {
                    ownFs = true;
                }).catch(function () { });
            }
            wake();
            reload = setTimeout(function () {
                window.location.reload();
            }, 6 * 3600000);
            gridResize(null);
            window.dispatchEvent(new Event('resize'));
        }
        function exit() {
            if (!html.classList.contains('jb-kiosk')) {
                return;
            }
            html.classList.remove('jb-kiosk');
            if (bar) {
                bar.hidden = true;
            }
            clearInterval(timer);
            clearTimeout(reload);
            if (lock) {
                lock.release().catch(function () { });
                lock = null;
            }
            try {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch (e) { }
            if (ownFs && document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(function () { });
            }
            ownFs = false;
            gridResize(null);
            window.dispatchEvent(new Event('resize'));
        }
        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape' && html.classList.contains('jb-kiosk') && !document.querySelector('.modal.in')) {
                exit();
            }
        });
        document.addEventListener('fullscreenchange', function () {
            if (ownFs && !document.fullscreenElement) {
                ownFs = false;
                exit();
            }
        });
        document.addEventListener('visibilitychange', function () {
            if (!document.hidden && !lock) {
                wake();
            }
        });
        function addButton() {
            if (document.getElementById('jb-kiosk-btn')) {
                return true;
            }
            var b = document.createElement('button');
            b.type = 'button';
            b.id = 'jb-kiosk-btn';
            b.className = 'btn btn-default jb-kiosk-btn';
            b.title = t('wallTitle');
            b.setAttribute('aria-label', b.title);
            b.innerHTML = KIOSK_SVG + '<span>' + t('wallMode') + '</span>';
            b.addEventListener('click', function () {
                enter(true);
            });
            var edit = document.getElementById('edit-grid');
            if (edit && edit.parentNode) {
                edit.parentNode.parentNode.insertBefore(b, edit.parentNode);
                return true;
            }
            var list = document.querySelector('.page-content-head .list-inline');
            if (list) {
                var li = document.createElement('li');
                li.className = 'jb-kiosk-li';
                li.appendChild(b);
                list.appendChild(li);
                return true;
            }
            return false;
        }
        var tries = 0;
        (function wait() {
            if (document.getElementById('edit-grid') || tries > 20) {
                addButton();
                return;
            }
            tries++;
            setTimeout(wait, 150);
        })();
        if (window.location.hash === '#kiosk') {
            enter(false);
        }
    }

    var ARRANGE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/>' +
        '<rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/>' +
        '<rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>';
    function arrangeUnit(nodes, cols) {
        var minW = cols;
        nodes.forEach(function (n) {
            minW = Math.min(minW, Math.max(n.w || 1, 1));
        });
        var best = cols;
        for (var d = 1; d <= cols; d++) {
            if (cols % d === 0 && d * 4 >= cols && Math.abs(d - minW) < Math.abs(best - minW)) {
                best = d;
            }
        }
        return best;
    }
    function arrangePlan(nodes, cols) {
        var unit = arrangeUnit(nodes, cols);
        var lanes = cols / unit;
        var sky = [];
        for (var i = 0; i < lanes; i++) {
            sky.push(0);
        }
        return nodes.slice().sort(function (a, b) {
            return a.y - b.y || a.x - b.x;
        }).map(function (n) {
            var span = Math.min(Math.max(Math.round((n.w || 1) / unit), 1), lanes);
            var h = Math.max(n.h || 1, 1);
            var bl = 0, by = -1;
            for (var l = 0; l + span <= lanes; l++) {
                var y = 0;
                for (var k = l; k < l + span; k++) {
                    y = Math.max(y, sky[k]);
                }
                if (by < 0 || y < by) {
                    bl = l;
                    by = y;
                }
            }
            for (var j = bl; j < bl + span; j++) {
                sky[j] = by + h;
            }
            return { node: n, x: bl * unit, y: by, w: span * unit, h: h };
        });
    }
    function arrangeStable(nodes, cols) {
        var cur = nodes.map(function (n) {
            return { ref: n, x: n.x, y: n.y, w: n.w, h: n.h };
        });
        var plan = null;
        for (var round = 0; round < 6; round++) {
            plan = arrangePlan(cur, cols);
            var same = plan.every(function (p) {
                return p.node.x === p.x && p.node.y === p.y && p.node.w === p.w;
            });
            if (same) {
                break;
            }
            cur = plan.map(function (p) {
                return { ref: p.node.ref, x: p.x, y: p.y, w: p.w, h: p.h };
            });
        }
        return plan.map(function (p) {
            return { node: p.node.ref, x: p.x, y: p.y, w: p.w };
        });
    }
    function arrangeGrid() {
        var g = document.querySelector('.page-content-main .grid-stack');
        var gs = g && g.gridstack;
        if (!gs || !gs.engine || typeof gs.update !== 'function') {
            return null;
        }
        var nodes = gs.engine.nodes.filter(function (n) {
            return n && n.el;
        });
        var cols = gs.getColumn();
        var plan = arrangeStable(nodes, cols);
        var changed = plan.some(function (p) {
            return p.node.x !== p.x || p.node.y !== p.y || p.node.w !== p.w;
        });
        if (!changed) {
            return false;
        }
        var off = 0;
        nodes.forEach(function (n) {
            off = Math.max(off, n.y + n.h);
        });
        off += 10;
        gs.batchUpdate();
        try {
            plan.forEach(function (p) {
                gs.update(p.node.el, { x: p.x, y: off + p.y, w: p.w });
            });
            plan.forEach(function (p) {
                gs.update(p.node.el, { x: p.x, y: p.y });
            });
        } finally {
            gs.batchUpdate(false);
        }
        return true;
    }
    function initArrange() {
        function addButton() {
            if (document.getElementById('jb-arrange-btn')) {
                return;
            }
            var edit = document.getElementById('edit-grid');
            if (!edit || !edit.parentNode || !edit.parentNode.parentNode) {
                return;
            }
            var b = document.createElement('button');
            b.type = 'button';
            b.id = 'jb-arrange-btn';
            b.className = 'btn btn-default jb-kiosk-btn jb-arrange-btn';
            b.title = t('arrangeTitle');
            b.setAttribute('aria-label', b.title);
            b.innerHTML = ARRANGE_SVG + '<span>' + t('arrange') + '</span>';
            b.addEventListener('click', function () {
                var r = null;
                try {
                    r = arrangeGrid();
                } catch (e) {
                    r = null;
                }
                b.blur();
                if (r === null) {
                    return;
                }
                if (!r) {
                    toast(t('arrangedNone'), 'info');
                    return;
                }
                var save = document.getElementById('save-grid');
                if (save) {
                    if (window.jQuery) {
                        window.jQuery(save).show();
                    } else {
                        save.style.display = '';
                    }
                }
                toast(t('arrangedSave'), 'success');
                window.dispatchEvent(new Event('resize'));
            });
            var kiosk = document.getElementById('jb-kiosk-btn');
            if (kiosk && kiosk.parentNode === edit.parentNode.parentNode) {
                kiosk.parentNode.insertBefore(b, kiosk.nextSibling);
            } else {
                edit.parentNode.parentNode.insertBefore(b, edit.parentNode);
            }
        }
        var tries = 0;
        (function wait() {
            if (document.getElementById('edit-grid') || tries > 20) {
                addButton();
                return;
            }
            tries++;
            setTimeout(wait, 150);
        })();
    }

    var TEMPLATE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>';
    var TEMPLATES = [
        ['tplOverview', [
            [4, ['jbsystem', 'jbcpu', 'jbuptime']],
            [4, ['jbtraffic', 'jbgateways', 'jbinternetoutages']],
            [4, ['jbfirewall', 'jbservices', 'jbusage']]
        ]],
        ['tplNetwork', [
            [4, ['jbinterfaces', 'jbgateways', 'jbvpn']],
            [4, ['jbtraffic', 'jbusage', 'jbdns']],
            [4, ['jbspeedtest', 'jbipcheck', 'jbinternetoutages', 'jbdhcp']]
        ]],
        ['tplSecurity', [
            [8, ['jbmap', 'jbthreats', 'jbdns']],
            [4, ['jbfirewall', 'jbnewdevices', 'jbcerts', 'jbbackup']]
        ]]
    ];
    var TEMPLATE_KEEP = 'jimmybones-dash-prev';
    var TEMPLATE_ROOM = 900;
    var TEMPLATE_DONE = 'jimmybones-dash-loaded';
    function templateWidgets(lanes, usable, current) {
        var out = [];
        var x = 0;
        lanes.forEach(function (lane) {
            var y = 0;
            lane[1].forEach(function (id) {
                if (!usable[id]) {
                    return;
                }
                var w = { id: id, type: id, x: x, y: y, w: lane[0], h: TEMPLATE_ROOM };
                var old = current.filter(function (c) {
                    return (c.type || c.id) === id && c.widget;
                })[0];
                if (old) {
                    w.widget = old.widget;
                }
                out.push(w);
                y += TEMPLATE_ROOM;
            });
            x += lane[0];
        });
        return out;
    }
    function boardKey(widgets) {
        return widgets.map(function (w) {
            return [w.type || w.id, parseInt(w.x, 10) || 0, parseInt(w.w, 10) || 1].join(':');
        }).sort().join('|');
    }
    function keptLayouts() {
        try {
            var d = JSON.parse(localStorage.getItem(TEMPLATE_KEEP) || '[]');
            return (Array.isArray(d) ? d : []).filter(function (k) {
                return k && k.board && Array.isArray(k.board.widgets) && k.board.widgets.length;
            }).slice(0, 3);
        } catch (e) {
            return [];
        }
    }
    function keepLayout(board, usable) {
        var widgets = (board && board.widgets) || [];
        var key = boardKey(widgets);
        var known = TEMPLATES.some(function (def) {
            return boardKey(templateWidgets(def[1], usable, [])) === key;
        });
        if (!widgets.length || known) {
            return;
        }
        var list = keptLayouts().filter(function (k) {
            return boardKey(k.board.widgets) !== key;
        });
        list.unshift({ t: Date.now(), board: board });
        localStorage.setItem(TEMPLATE_KEEP, JSON.stringify(list.slice(0, 3)));
    }
    function initClippedTitles() {
        document.addEventListener('mouseover', function (e) {
            var el = e.target && e.target.closest ? e.target.closest('.jbw small, .jbw b, .jbw span') : null;
            while (el && !el.classList.contains('jbw') && window.getComputedStyle(el).textOverflow !== 'ellipsis') {
                el = el.parentElement;
            }
            if (!el || el.classList.contains('jbw') || (el.closest('[title]') && !el.jbClipped)) {
                return;
            }
            if (el.scrollWidth > el.clientWidth) {
                el.title = el.textContent.trim();
                el.jbClipped = true;
            } else if (el.jbClipped) {
                el.removeAttribute('title');
                el.jbClipped = false;
            }
        });
    }
    function initTemplates() {
        var $ = window.jQuery;
        if (!$ || !window.BootstrapDialog) {
            return;
        }
        try {
            if (sessionStorage.getItem(TEMPLATE_DONE)) {
                sessionStorage.removeItem(TEMPLATE_DONE);
                toast(t('tplDone'), 'success');
            }
        } catch (e) { }
        function save(board) {
            var plain = function (v) {
                return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
            };
            return $.ajax({
                type: 'POST',
                url: '/api/core/dashboard/save_widgets',
                dataType: 'json',
                contentType: 'application/json; charset=utf-8',
                data: JSON.stringify({ options: plain(board.options), widgets: board.widgets, layouts: plain(board.layouts) })
            }).then(function (r) {
                if (!r || r.result !== 'saved') {
                    return $.Deferred().reject().promise();
                }
                return r;
            });
        }
        function apply(dialog, next) {
            var $buttons = dialog.getModalBody().find('button').prop('disabled', true);
            var failed = function () {
                $buttons.prop('disabled', false);
                toast(t('tplFail'), 'error');
            };
            $.getJSON('/api/core/dashboard/get_dashboard').then(function (now) {
                var board = next(now);
                if (!board) {
                    failed();
                    return;
                }
                var before = null;
                try {
                    before = localStorage.getItem(TEMPLATE_KEEP);
                    var allowed = {};
                    (now.modules || []).forEach(function (m) {
                        allowed[m.id] = true;
                    });
                    keepLayout(now.dashboard, allowed);
                } catch (e) {
                    if (!window.confirm(t('tplNoBackup'))) {
                        $buttons.prop('disabled', false);
                        return;
                    }
                }
                save(board).then(function () {
                    try {
                        sessionStorage.setItem(TEMPLATE_DONE, '1');
                    } catch (e) { }
                    window.location.reload();
                }, function () {
                    try {
                        if (before === null) {
                            localStorage.removeItem(TEMPLATE_KEEP);
                        } else {
                            localStorage.setItem(TEMPLATE_KEEP, before);
                        }
                    } catch (e) { }
                    failed();
                });
            }, failed);
        }
        function show(state) {
            var usable = {};
            (state.modules || []).forEach(function (m) {
                usable[m.id] = (m.translations && m.translations.title) || m.id;
            });
            var $box = $('<div class="jb-tpl"></div>').append($('<p></p>').text(t('tplIntro')));
            var $grid = $('<div class="jb-tpl-grid"></div>').appendTo($box);
            var dialog = null;
            TEMPLATES.forEach(function (def) {
                var total = 0;
                var $map = $('<div class="jb-tpl-map" aria-hidden="true"></div>');
                def[1].forEach(function (lane) {
                    var $lane = $('<div></div>').css('flex-grow', lane[0]).appendTo($map);
                    lane[1].forEach(function (id) {
                        total++;
                        if (usable[id]) {
                            $('<i></i>').text(String(usable[id]).replace(/^JB /, '')).appendTo($lane);
                        }
                    });
                });
                var count = $map.find('i').length;
                var $card = $('<div class="jb-tpl-card"></div>').append($map, $('<h4></h4>').text(t(def[0])), $('<p></p>').text(t(def[0] + 'Text')));
                if (count < total) {
                    $card.append($('<small></small>').text(t('tplMissing', { n: total - count })));
                }
                $('<button type="button" class="btn btn-primary"></button>').text(t('tplLoad')).attr('aria-label', t('tplLoad') + ': ' + t(def[0])).prop('disabled', !count).on('click', function () {
                    apply(dialog, function (now) {
                        var allowed = {};
                        (now.modules || []).forEach(function (m) {
                            allowed[m.id] = true;
                        });
                        var old = now.dashboard || {};
                        var widgets = templateWidgets(def[1], allowed, old.widgets || []);
                        return widgets.length ? { options: old.options, widgets: widgets, layouts: {} } : null;
                    });
                }).appendTo($card);
                $grid.append($card);
            });
            keptLayouts().forEach(function (kept) {
                var when = new Date(kept.t).toLocaleString(LANG === 'de' ? 'de-DE' : undefined, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
                $('<div class="jb-tpl-back"></div>').append(
                    $('<span></span>').append($('<b></b>').text(t('tplBack')), $('<small></small>').text(t('tplBackText', { n: kept.board.widgets.length, t: when }))),
                    $('<button type="button" class="btn btn-default"></button>').text(t('tplRestore')).on('click', function () {
                        apply(dialog, function () {
                            return kept.board;
                        });
                    })
                ).appendTo($box);
            });
            dialog = window.BootstrapDialog.show({
                title: t('templates'),
                message: $box,
                cssClass: 'jb-tpl-dialog',
                size: window.BootstrapDialog.SIZE_WIDE,
                animate: false,
                buttons: [{
                    label: t('tplClose'),
                    action: function (d) {
                        d.close();
                    }
                }]
            });
        }
        function addButton() {
            var edit = document.getElementById('edit-grid');
            if (document.getElementById('jb-tpl-btn') || !edit || !edit.parentNode || !edit.parentNode.parentNode) {
                return;
            }
            var b = document.createElement('button');
            b.type = 'button';
            b.id = 'jb-tpl-btn';
            b.className = 'btn btn-default jb-kiosk-btn';
            b.title = t('templatesTitle');
            b.setAttribute('aria-label', b.title);
            b.innerHTML = TEMPLATE_SVG + '<span>' + t('templates') + '</span>';
            b.addEventListener('click', function () {
                b.disabled = true;
                $.getJSON('/api/core/dashboard/get_dashboard').then(show, function () {
                    toast(t('tplFail'), 'error');
                }).always(function () {
                    b.disabled = false;
                    b.blur();
                });
            });
            edit.parentNode.parentNode.insertBefore(b, edit.parentNode);
        }
        var tries = 0;
        (function wait() {
            if (document.getElementById('edit-grid') || tries > 20) {
                addButton();
                return;
            }
            tries++;
            setTimeout(wait, 150);
        })();
    }

    var tiles = null;
    var TILE_DEF = [
        ['cpu', t('tileCpu'), ['cpu', 'jbcpu', 'jbsystem']], ['mem', t('tileMem'), ['memory', 'jbsystem']], ['wan', t('tileWan'), ['traffic', 'jbtraffic']],
        ['gw', t('tileGw'), ['gateways', 'jbgateways']], ['disk', t('tileDisk'), ['disk', 'jbdisks', 'jbsystem']],
        ['up', t('tileUp'), ['systeminformation', 'jbsystem']], ['states', t('tileStates'), ['firewallstates', 'jbstates', 'jbsystem']]
    ];
    function tileUpdate(key, text, level, widget) {
        if (!tiles) {
            return;
        }
        var map = { cpu: 'cpu', memory: 'mem', disk: 'disk', firewallstates: 'states', states: 'states' };
        var type = widget ? String(widget.getAttribute('data-widget-type') || '').toLowerCase() : '';
        var k = map[type] || (key === 'cpu' ? 'cpu' : null);
        if (!k) {
            return;
        }
        var t = tiles.querySelector('[data-tile="' + k + '"]');
        if (!t) {
            return;
        }
        t.hidden = false;
        t.className = 'jb-tile jb-lvl-' + (level || 'ok');
        setNumText(t.querySelector('.jb-tile-v'), text);
        if (widget) {
            t.$jbTarget = widget;
        }
    }
    function initTiles(grid) {
        if (!feat('kpi') || tiles) {
            return;
        }
        tiles = document.createElement('div');
        tiles.className = 'jb-tiles';
        tiles.setAttribute('aria-label', t('overview'));
        TILE_DEF.forEach(function (d) {
            var t = document.createElement('button');
            t.type = 'button';
            t.className = 'jb-tile';
            t.setAttribute('data-tile', d[0]);
            t.hidden = true;
            t.innerHTML = '<span class="jb-tile-k"></span><span class="jb-tile-v">–</span><span class="jb-tile-s"></span>';
            t.querySelector('.jb-tile-k').textContent = d[1];
            t.addEventListener('click', function () {
                var w = t.$jbTarget && t.$jbTarget.isConnected ? t.$jbTarget : d[2].map(widgetOf).filter(Boolean)[0];
                if (w) {
                    w.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
                }
            });
            tiles.appendChild(t);
        });
        grid.parentNode.insertBefore(tiles, grid);
        Array.prototype.forEach.call(grid.querySelectorAll('.widget .jb-kpi'), function (chip) {
            var w = chip.closest('.widget');
            var lvl = (/jb-lvl-(\w+)/.exec(chip.className) || [])[1];
            tileUpdate('', chip.querySelector('b').getAttribute('data-jb-num') || chip.querySelector('b').textContent, lvl, w);
        });
        var mq = window.matchMedia ? window.matchMedia('(max-width: 767px)') : null;
        var wan = { last: null };
        var timer = null;
        function setTile(k, v, sub, level) {
            var t = tiles.querySelector('[data-tile="' + k + '"]');
            t.hidden = false;
            t.className = 'jb-tile jb-lvl-' + (level || 'ok');
            setNumText(t.querySelector('.jb-tile-v'), v);
            t.querySelector('.jb-tile-s').textContent = sub || '';
        }
        function fillTile(k, pct) {
            if (isFinite(pct) && !tiles.querySelector('[data-tile="' + k + '"]').$jbTarget) {
                pct = Math.max(0, Math.min(100, pct));
                setTile(k, (pct > 0 && pct < 1 ? '<1' : Math.round(pct)) + ' %', '', levelOf(pct));
            }
        }
        function poll() {
            if (document.hidden || (mq && !mq.matches)) {
                return;
            }
            getJSON('/api/diagnostics/traffic/interface').then(function (d) {
                var ifs = d && d.interfaces;
                var pick = pickWan(ifs);
                if (!pick || d.time === undefined) {
                    return;
                }
                if (wan.key && wan.key !== pick.key) {
                    wan.last = null;
                }
                wan.key = pick.key;
                var now = { t: parseFloat(d.time), rx: pick.b.rx, tx: pick.b.tx };
                var l = wan.last;
                wan.last = now;
                if (l && now.t > l.t && now.rx >= l.rx && now.tx >= l.tx) {
                    var dt = now.t - l.t;
                    setTile('wan', '▼ ' + fmtRate((now.rx - l.rx) * 8 / dt), '▲ ' + fmtRate((now.tx - l.tx) * 8 / dt), 'ok');
                }
            }).catch(function () { });
            if (!poll.n || poll.n % 3 === 0) {
                getJSON('/api/diagnostics/system/system_time').then(function (d) {
                    if (d && d.uptime) {
                        setTile('up', upText(d.uptime, true), d.loadavg ? t('loadSub', { v: String(d.loadavg).split(',')[0].trim() }) : '', 'ok');
                    }
                }).catch(function () { });
                getJSON('/api/diagnostics/system/system_resources').then(function (d) {
                    fillTile('mem', d && d.memory ? parseFloat(d.memory.used) / parseFloat(d.memory.total) * 100 : NaN);
                }).catch(function () { });
                getJSON('/api/diagnostics/firewall/pf_states').then(function (d) {
                    fillTile('states', d ? parseFloat(d.current) / parseFloat(d.limit) * 100 : NaN);
                }).catch(function () { });
                getJSON('/api/diagnostics/system/system_disk').then(function (d) {
                    var devs = d && Array.isArray(d.devices) ? d.devices : [];
                    var root = devs.filter(function (x) { return x && x.mountpoint === '/'; })[0] || devs[0];
                    fillTile('disk', root ? parseFloat(root.used_pct) : NaN);
                }).catch(function () { });
            }
            poll.n = (poll.n || 0) + 1;
            var gw = badgeState.gw;
            if (gw && gw.total) {
                setTile('gw', gw.online + '/' + gw.total, t('onlineLower'), gw.level === 'crit' ? 'crit' : (gw.level === 'warn' ? 'warn' : 'ok'));
            }
        }
        function start() {
            if (!timer) {
                poll();
                timer = setInterval(poll, 10000);
            }
        }
        function stop() {
            clearInterval(timer);
            timer = null;
        }
        function sync() {
            if (mq && !mq.matches) {
                stop();
            } else if (!document.hidden) {
                start();
            }
        }
        if (mq && mq.addEventListener) {
            mq.addEventListener('change', sync);
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stop();
            } else {
                sync();
            }
        });
        sync();
    }
    function initDashboard() {
        var grid = document.querySelector('.page-content-main .grid-stack');
        if (!grid || document.body.classList.contains('page-login')) {
            return;
        }
        document.documentElement.classList.add('jb-dash');
        initCollapse(grid);
        initKiosk();
        initArrange();
        initTemplates();
        initTiles(grid);
    }

    var PEND_KEY = 'jb-pending';
    var PEND_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v5l3 2"/><circle cx="12" cy="12" r="8.5"/></svg>';
    function initPending() {
        if (!feat('pending') || document.body.classList.contains('page-login') || !document.querySelector('.page-head')) {
            return;
        }
        var here = window.location.pathname + window.location.search;
        var skipHere = /^\/ui\/jimmybones(\/|$)/i.test(window.location.pathname);
        var list = [];
        try {
            list = JSON.parse(window.localStorage.getItem(PEND_KEY) || '[]') || [];
        } catch (e) {
            list = [];
        }
        list = Array.isArray(list) ? list.filter(function (p) {
            return p && typeof p.u === 'string' && p.u.charAt(0) === '/' && p.u.charAt(1) !== '/' &&
                Date.now() - (p.ts || 0) < 24 * 3600000;
        }) : [];
        function save() {
            try {
                window.localStorage.setItem(PEND_KEY, JSON.stringify(list));
            } catch (e) { }
            render();
        }
        function pageTitle() {
            var h = document.querySelector('.page-content-head h1, .page-content-head h2');
            var t = (h ? h.textContent : document.title || '').replace(/\s+/g, ' ').trim();
            return t.slice(0, 120) || here;
        }
        function add(kind) {
            if (skipHere) {
                return;
            }
            var e = list.filter(function (p) { return p.u === here; })[0];
            if (e) {
                e.ts = Date.now();
                e.k = kind;
                e.t = pageTitle();
            } else {
                list.push({ u: here, t: pageTitle(), ts: Date.now(), k: kind });
            }
            save();
        }
        function remove(u) {
            var n = list.length;
            list = list.filter(function (p) { return p.u !== u; });
            if (list.length !== n) {
                save();
            }
        }

        var nav = document.querySelector('.page-head .navbar-right');
        var header = document.querySelector('.page-head .navbar-header');
        var panel = document.createElement('div');
        panel.className = 'jb-pend-panel';
        panel.setAttribute('role', 'dialog');
        panel.hidden = true;
        document.body.appendChild(panel);
        var buttons = [];
        function makeBtn(cls) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'jb-pend-btn ' + cls;
            b.setAttribute('aria-haspopup', 'dialog');
            b.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                if (!panel.hidden) {
                    panel.hidden = true;
                    return;
                }
                var r = b.getBoundingClientRect();
                panel.hidden = false;
                panel.style.top = Math.round(r.bottom + 8) + 'px';
                var w = panel.offsetWidth;
                var left = r.right - w < 8 ? r.left : r.right - w;
                panel.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, Math.round(left))) + 'px';
            });
            buttons.push(b);
            return b;
        }
        if (nav) {
            var li = document.createElement('li');
            li.className = 'jb-pend-item';
            li.appendChild(makeBtn('jb-pend-desk'));
            nav.insertBefore(li, nav.querySelector('.jb-stats') || nav.firstChild);
        }
        if (header) {
            var mb = makeBtn('jb-pend-mobile');
            var ref = header.querySelector('.jb-mode-mobile') || header.querySelector('.navbar-toggle');
            header.insertBefore(mb, ref ? ref.nextSibling : null);
        }
        document.addEventListener('click', function (ev) {
            if (!panel.hidden && !panel.contains(ev.target)) {
                panel.hidden = true;
            }
        });
        document.addEventListener('keydown', function (ev) {
            if (ev.key === 'Escape') {
                panel.hidden = true;
            }
        });
        panel.addEventListener('click', function (ev) {
            var x = ev.target.closest('.jb-pend-x');
            if (x) {
                ev.preventDefault();
                remove(x.getAttribute('data-u'));
            }
        });
        function ago(ts) {
            var m = Math.round((Date.now() - ts) / 60000);
            return m < 1 ? t('justNow') : (m < 60 ? t('minAgo', { m: m }) : t('hourAgo', { h: Math.round(m / 60) }));
        }
        function render() {
            var n = list.length;
            buttons.forEach(function (b) {
                b.style.display = n ? '' : 'none';
                b.innerHTML = PEND_SVG + '<span class="jb-pend-n">' + n + '</span><span class="jb-pend-l">' + t('notAppliedShort') + '</span>';
                b.title = n === 1 ? t('notApplied1') : t('notAppliedN', { n: n });
                b.setAttribute('aria-label', b.title);
            });
            if (!n) {
                panel.hidden = true;
            }
            var html = '<div class="jb-pend-h">' + t('notAppliedHead') + '<small>' + t('notAppliedDesc') + '</small></div>';
            list.slice().sort(function (a, c) { return c.ts - a.ts; }).forEach(function (p) {
                var a = document.createElement('a');
                a.className = 'jb-pend-link';
                a.href = p.u;
                a.textContent = p.t || p.u;
                var meta = document.createElement('small');
                meta.textContent = ago(p.ts) + (p.u === here ? t('thisPage') : '');
                a.appendChild(meta);
                var x = document.createElement('button');
                x.type = 'button';
                x.className = 'jb-pend-x';
                x.title = t('removeList');
                x.setAttribute('aria-label', t('removeList'));
                x.setAttribute('data-u', p.u);
                x.textContent = '×';
                var row = document.createElement('div');
                row.className = 'jb-pend-row';
                row.appendChild(a);
                row.appendChild(x);
                html += row.outerHTML;
            });
            panel.innerHTML = html;
        }

        var msg = document.getElementById('change_message_base_form');
        if (msg) {
            var visible = function () {
                return msg.style.display !== 'none' && getComputedStyle(msg).display !== 'none' && msg.offsetParent !== null;
            };
            var was = visible();
            if (was) {
                add('mvc');
            }
            new MutationObserver(function () {
                var now = visible();
                if (now && !was) {
                    add('mvc');
                } else if (!now && was) {
                    remove(here);
                }
                was = now;
            }).observe(msg, { attributes: true, attributeFilter: ['style', 'class'] });
        }
        var endpoints = Array.prototype.map.call(document.querySelectorAll('[data-endpoint]'), function (b) {
            return b.getAttribute('data-endpoint');
        }).filter(function (u) { return /^\/api\//.test(u || ''); });
        if (endpoints.length && window.jQuery) {
            window.jQuery(document).ajaxSuccess(function (e, xhr, opts) {
                var u = String(opts && opts.url || '').split('?')[0];
                if (endpoints.indexOf(u) === -1) {
                    return;
                }
                var d = xhr && xhr.responseJSON;
                if (!d || d.status === undefined || String(d.status).toLowerCase().trim() === 'ok') {
                    remove(here);
                }
            });
        }
        var legacy = document.querySelector('.page-content-main .alert-info form button[name="apply"], ' +
            '.page-content-main .alert-info form input[name="apply"]');
        if (legacy) {
            add('legacy');
        } else {
            list.forEach(function (p) {
                if (p.u === here && p.k === 'legacy') {
                    remove(here);
                }
            });
        }
        render();
        window.addEventListener('storage', function (ev) {
            if (ev.key === PEND_KEY) {
                try {
                    list = JSON.parse(ev.newValue || '[]') || [];
                } catch (e) {
                    list = [];
                }
                render();
            }
        });
    }

    function initGridFit() {
        var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
        if (!seen || !window.MutationObserver) {
            return;
        }
        function cmdColumns(table) {
            var cols = [];
            try {
                table.getColumns().forEach(function (col) {
                    if (!col.isVisible()) {
                        return;
                    }
                    var cells = col.getCells().slice(0, 40);
                    var hit = cells.some(function (cell) {
                        var el = cell.getElement();
                        return el && el.querySelector(':scope > button.btn-xs[class*="command-"]');
                    });
                    if (hit) {
                        cols.push([col, cells]);
                    }
                });
            } catch (e) { }
            return cols;
        }
        function fit(table) {
            cmdColumns(table).forEach(function (pair) {
                var need = 0;
                pair[1].forEach(function (cell) {
                    var el = cell.getElement();
                    if (el && el.offsetParent !== null && el.scrollWidth > el.clientWidth) {
                        need = Math.max(need, el.scrollWidth);
                    }
                });
                var col = pair[0];
                if (need > col.getWidth()) {
                    need = Math.ceil(need) + 4;
                    try {
                        var inner = col._column;
                        if (inner) {
                            inner.maxWidth = need;
                            inner.maxWidthStyled = need + 'px';
                            inner.minWidth = need;
                            if (inner.element) {
                                inner.element.style.maxWidth = need + 'px';
                                inner.element.style.minWidth = need + 'px';
                            }
                        }
                        pair[1].forEach(function (cell) {
                            var el = cell.getElement();
                            if (el) {
                                el.style.maxWidth = need + 'px';
                                el.style.minWidth = need + 'px';
                            }
                        });
                        col.setWidth(need);
                    } catch (e) { }
                }
            });
        }
        function hook(el) {
            if (seen.has(el)) {
                return;
            }
            var T = window.Tabulator;
            var table = T && typeof T.findTable === 'function' ? (T.findTable(el) || [])[0] : null;
            if (!table || typeof table.on !== 'function') {
                return;
            }
            seen.add(el);
            var fitTimer = 0;
            var later = function () {
                clearTimeout(fitTimer);
                fitTimer = setTimeout(function () {
                    fit(table);
                }, 60);
            };
            table.on('renderComplete', later);
            table.on('dataProcessed', later);
            later();
        }
        var queued = false;
        function scan() {
            queued = false;
            var list = document.querySelectorAll('.tabulator');
            for (var i = 0; i < list.length; i++) {
                hook(list[i]);
            }
        }
        function queue() {
            if (!queued) {
                queued = true;
                setTimeout(scan, 120);
            }
        }
        new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var t = muts[i].target;
                if (t.nodeType === 1 && (t.classList.contains('tabulator') || muts[i].type === 'childList')) {
                    queue();
                    return;
                }
            }
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        queue();
    }

    var BELL = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>' +
        '<path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
    function esc(v) {
        var d = document.createElement('span');
        d.textContent = v === undefined || v === null ? '' : String(v);
        return d.innerHTML.replace(/"/g, '&quot;');
    }
    function plain(html) {
        try {
            return (new DOMParser().parseFromString(String(html || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim();
        } catch (e) {
            return String(html || '').replace(/<[^>]*>/g, '');
        }
    }
    function initAlerts() {
        var nav = document.querySelector('.page-head .navbar-right');
        if (!feat('alerts') || !nav || !window.fetch || document.body.classList.contains('page-login') ||
                document.querySelector('.jb-alerts')) {
            return;
        }
        var KEY = 'jb-alerts';
        var RANK = { crit: 0, warn: 1, info: 2 };
        var cache = {};
        try {
            cache = JSON.parse(window.sessionStorage.getItem(KEY) || '{}') || {};
        } catch (e) {
            cache = {};
        }
        var li = document.createElement('li');
        li.className = 'jb-alerts';
        li.innerHTML = '<button type="button" class="jb-al-btn" aria-haspopup="true" aria-expanded="false" ' +
            'aria-label="' + esc(t('alerts')) + '" title="' + esc(t('alerts')) + '">' + BELL +
            '<span class="jb-al-n" hidden></span></button>' +
            '<div class="jb-al-pop" role="dialog" aria-label="' + esc(t('alerts')) + '" hidden>' +
            '<div class="jb-al-head"><b>' + esc(t('alerts')) + '</b><small class="jb-al-time"></small></div>' +
            '<div class="jb-al-list"></div></div>';
        var stats = nav.querySelector('.jb-stats');
        var ref = stats ? stats.nextSibling : (nav.querySelector('#menu_messages') || nav.firstChild);
        nav.insertBefore(li, ref);
        var btn = li.querySelector('.jb-al-btn');
        var pop = li.querySelector('.jb-al-pop');

        function save() {
            try {
                window.sessionStorage.setItem(KEY, JSON.stringify(cache));
            } catch (e) { }
        }
        function fresh(key, ms) {
            return cache[key] && Date.now() - cache[key].t < ms;
        }
        function store(key, items) {
            cache[key] = { t: Date.now(), items: items };
        }
        function source(key, ms, url, parse) {
            if (fresh(key, ms)) {
                return Promise.resolve();
            }
            return getJSON(url).then(function (d) {
                store(key, parse(d) || []);
            }, function () {
                store(key, (cache[key] && cache[key].items) || []);
                cache[key].t -= Math.max(0, ms - 110000);
            });
        }
        function pollAll() {
            return Promise.all([
                source('fw', 15 * 60000, '/api/core/firmware/status', function (d) {
                    var st = d && d.status;
                    return st === 'update' || st === 'upgrade' ?
                        [{ l: 'info', h: t('alFw'), x: t('alFwText'), u: '/ui/core/firmware#updates' }] : [];
                }),
                source('gw', 55000, '/api/routes/gateway/status', function (d) {
                    var out = [];
                    (d && Array.isArray(d.items) ? d.items : []).forEach(function (g) {
                        var s = String(g.status || '').toLowerCase();
                        if (s === 'down') {
                            out.push({ l: 'crit', h: t('alGwDown', { name: g.name }), x: g.address && g.address !== '~' ? g.address : '',
                                u: '/ui/routing/configuration' });
                        } else if (s === 'delay' || s === 'loss' || s === 'delay+loss') {
                            out.push({ l: 'warn', h: t('alGwSlow', { name: g.name, state: g.status_translated || s }),
                                x: [g.delay, g.loss].filter(function (v) { return v && v !== '~'; }).join(' · '),
                                u: '/ui/routing/configuration' });
                        }
                    });
                    return out;
                }),
                source('cert', 30 * 60000, '/api/trust/cert/search', function (d) {
                    var out = [];
                    var now = Date.now();
                    (d && Array.isArray(d.rows) ? d.rows : []).forEach(function (c) {
                        var to = parseInt(c.valid_to, 10) * 1000;
                        if (!isFinite(to) || !to) {
                            return;
                        }
                        var days = Math.ceil((to - now) / 86400000);
                        var name = c.descr || c.commonname || '';
                        if (days <= 0) {
                            out.push({ l: 'crit', h: t('alCertGone', { name: name }), x: c.commonname || '',
                                u: '/ui/trust/cert' });
                        } else if (days <= 30) {
                            out.push({ l: days <= 7 ? 'crit' : 'warn', h: t('alCert', { name: name, n: days }),
                                x: c.commonname || '', u: '/ui/trust/cert' });
                        }
                    });
                    return out;
                }),
                source('disk', 5 * 60000, '/api/diagnostics/system/system_disk', function (d) {
                    var out = [];
                    (d && Array.isArray(d.devices) ? d.devices : []).forEach(function (m) {
                        var pct = parseFloat(m.used_pct);
                        if (pct >= 90) {
                            out.push({ l: pct >= 95 ? 'crit' : 'warn', h: t('alDisk', { mount: m.mountpoint, pct: Math.round(pct) }),
                                x: (m.used || '') + (m.size ? ' / ' + m.size : '') });
                        }
                    });
                    return out;
                }),
                source('sys', 2 * 60000, '/api/core/system/status', function (d) {
                    var out = [];
                    var subs = d && d.subsystems && typeof d.subsystems === 'object' ? d.subsystems : (d || {});
                    Object.keys(subs).forEach(function (k) {
                        var s = subs[k];
                        if (k === 'metadata' || !s || typeof s !== 'object' || s.isBanner) {
                            return;
                        }
                        var code = parseInt(s.statusCode, 10);
                        if (code === 2 || isNaN(code)) {
                            return;
                        }
                        out.push({ l: code < 0 ? 'crit' : (code === 0 ? 'warn' : 'info'), h: s.title || k,
                            x: plain(s.message).slice(0, 220), u: s.location || '' });
                    });
                    return out;
                })
            ]).then(save);
        }
        function all() {
            var list = [];
            ['sys', 'gw', 'cert', 'disk', 'fw'].forEach(function (k) {
                if (cache[k] && Array.isArray(cache[k].items)) {
                    list = list.concat(cache[k].items);
                }
            });
            list.sort(function (a, b) {
                return (a.l in RANK ? RANK[a.l] : 3) - (b.l in RANK ? RANK[b.l] : 3);
            });
            return list;
        }
        function render() {
            var list = all();
            var n = li.querySelector('.jb-al-n');
            var top = list.length ? list[0].l : '';
            li.classList.remove('jb-al-crit', 'jb-al-warn', 'jb-al-info');
            if (top) {
                li.classList.add('jb-al-' + top);
            }
            n.hidden = !list.length;
            n.textContent = list.length > 9 ? '9+' : String(list.length);
            btn.setAttribute('aria-label', t('alerts') + (list.length ? ' (' + list.length + ')' : ''));
            var box = li.querySelector('.jb-al-list');
            if (!list.length) {
                box.innerHTML = '<div class="jb-al-empty">' + esc(t('noAlerts')) + '</div>';
            } else {
                box.innerHTML = list.map(function (a) {
                    var safe = a.u && /^\/(?!\/)/.test(a.u) ? a.u : '';
                    var tag = safe ? 'a href="' + esc(safe) + '"' : 'div';
                    return '<' + tag + ' class="jb-al-item jb-al-' + a.l + '"><i class="jb-al-dot"></i><span>' +
                        '<b>' + esc(a.h) + '</b>' + (a.x ? '<small>' + esc(a.x) + '</small>' : '') + '</span></' +
                        (safe ? 'a' : 'div') + '>';
                }).join('');
            }
            var stamp = Math.max.apply(null, Object.keys(cache).map(function (k) { return cache[k].t || 0; }).concat([0]));
            li.querySelector('.jb-al-time').textContent = stamp ? t('checkedAt', {
                time: new Date(stamp).toLocaleTimeString(resolveLocale(), { hour: '2-digit', minute: '2-digit' })
            }) : '';
        }
        function open(on) {
            pop.hidden = !on;
            btn.setAttribute('aria-expanded', on ? 'true' : 'false');
            li.classList.toggle('open', on);
        }
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            open(pop.hidden);
        });
        document.addEventListener('click', function (e) {
            if (!pop.hidden && !li.contains(e.target)) {
                open(false);
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !pop.hidden) {
                open(false);
                btn.focus();
            }
        });
        function tick() {
            if (!document.hidden) {
                pollAll().then(render, render);
            }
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

    var RULE_KEY = 'jb-rule-prefill';
    function ruleFromLog() {
        var raw = null;
        try {
            raw = JSON.parse(window.localStorage.getItem(RULE_KEY) || 'null');
            window.localStorage.removeItem(RULE_KEY);
        } catch (e) {
            raw = null;
        }
        var $ = window.jQuery;
        if (!raw || !$ || Date.now() - raw.t > 120000) {
            return;
        }
        var done = false;
        function setField(id, val) {
            var el = document.getElementById(id);
            if (!el || val === undefined || val === null) {
                return;
            }
            var $el = $(el);
            if (el.tagName === 'SELECT') {
                var want = [].concat(val).filter(function (v) {
                    return $el.find('option').filter(function () { return this.value === v; }).length;
                });
                if (!want.length) {
                    return;
                }
                $el.val(el.multiple ? want : want[0]);
                if ($.fn.selectpicker && $el.data('selectpicker')) {
                    $el.selectpicker('refresh');
                }
            } else if (el.type === 'checkbox') {
                el.checked = !!val;
            } else {
                $el.val(val);
            }
            $el.trigger('change');
        }
        function fill() {
            if (done) {
                return;
            }
            done = true;
            var r = raw.rule;
            setField('rule.action', r.action);
            setField('rule.interface', r.interface);
            setField('rule.direction', r.direction);
            setField('rule.ipprotocol', r.ipprotocol);
            setField('rule.protocol', r.protocol);
            setField('rule.source_net', r.source_net);
            setField('rule.destination_net', r.destination_net);
            setField('rule.destination_port', r.destination_port);
            setField('rule.description', r.description);
            toast(t('ruleFilled'), 'info');
        }
        $(document).on('opnsense_bootgrid_mapped.jbrule', function (e, act) {
            if (act === 'add' && document.getElementById('rule.source_net')) {
                $(document).off('opnsense_bootgrid_mapped.jbrule');
                setTimeout(fill, 80);
            }
        });
        var tries = 0;
        var iv = setInterval(function () {
            var add = document.querySelector('.command-add');
            if (add && add.offsetParent !== null) {
                clearInterval(iv);
                add.click();
                setTimeout(function () {
                    var dlg = document.getElementById('rule.source_net');
                    if (!done && dlg && dlg.closest('.modal.in, .modal.show')) {
                        fill();
                    } else if (!done) {
                        toast(t('ruleFailed'), 'error');
                    }
                }, 5000);
            } else if (++tries > 80) {
                clearInterval(iv);
                toast(t('ruleFailed'), 'error');
            }
        }, 250);
    }
    function initLogTools() {
        if (!feat('logtools')) {
            return;
        }
        var path = window.location.pathname.replace(/\/+$/, '');
        if (path === '/ui/firewall/filter') {
            ruleFromLog();
            return;
        }
        if (path.indexOf('/ui/diagnostics/firewall/log') !== 0 || !document.getElementById('livelog-table')) {
            return;
        }
        var ifKeys = null;
        function loadIfKeys() {
            if (ifKeys) {
                return Promise.resolve(ifKeys);
            }
            return getJSON('/api/interfaces/overview/interfaces_info').then(function (d) {
                ifKeys = {};
                (d && Array.isArray(d.rows) ? d.rows : []).forEach(function (r) {
                    if (r.device && r.identifier) {
                        ifKeys[r.device] = r.identifier;
                    }
                });
                return ifKeys;
            }, function () {
                ifKeys = {};
                return ifKeys;
            });
        }
        var menu = null;
        function close() {
            if (menu) {
                menu.remove();
                menu = null;
            }
        }
        function applyFilter(field, op, value) {
            var $ = window.jQuery;
            var f = document.getElementById('filter-field');
            var o = document.getElementById('filter-operator');
            var v = document.getElementById('filter-value');
            var go = document.getElementById('apply-filter');
            if (!$ || !f || !o || !v || !go) {
                return;
            }
            $(f).val(field);
            $(o).val(op);
            if ($.fn.selectpicker) {
                $(f).selectpicker('refresh');
                $(o).selectpicker('refresh');
            }
            $(f).trigger('change');
            $(o).trigger('change');
            v.value = value;
            $(v).trigger('input').trigger('change');
            go.click();
        }
        function makeRule(row, mode, side) {
            loadIfKeys().then(function (keys) {
                var v6 = String(row.ipversion) === '6';
                var proto = String(row.protoname || '').toUpperCase();
                var rule = {
                    action: mode === 'block' ? 'block' : 'pass',
                    interface: keys[row.interface] ? [keys[row.interface]] : null,
                    direction: row.dir === 'out' ? 'out' : 'in',
                    ipprotocol: v6 ? 'inet6' : 'inet',
                    source_net: row.src || null,
                    description: (mode === 'block' ? 'Block ' + row.src : 'Allow ' + row.src + ' → ' + row.dst) +
                        ' (Live View)'
                };
                if (mode === 'block' && side === 'dst') {
                    rule.source_net = null;
                    rule.destination_net = row.dst || null;
                    rule.description = 'Block → ' + row.dst + ' (Live View)';
                }
                if (mode !== 'block') {
                    rule.protocol = ['TCP', 'UDP', 'ICMP', 'IPV6-ICMP'].indexOf(proto) !== -1 ? proto : null;
                    rule.destination_net = row.dst || null;
                    rule.destination_port = (proto === 'TCP' || proto === 'UDP') && row.dstport ? String(row.dstport) : null;
                }
                try {
                    window.localStorage.setItem(RULE_KEY, JSON.stringify({ t: Date.now(), rule: rule }));
                } catch (e) { }
                var hash = rule.interface ? '#interface=' + encodeURIComponent(rule.interface[0]) : '';
                window.open('/ui/firewall/filter' + hash, '_blank', 'noopener');
            });
        }
        function show(ev, row, side) {
            close();
            var ip = row[side];
            if (!ip) {
                return;
            }
            menu = document.createElement('div');
            menu.className = 'jb-lv-menu';
            menu.setAttribute('role', 'menu');
            var items = [
                ['only', t('lvOnly')], ['hide', t('lvHide')], ['lookup', t('lvLookup')], ['copy', t('lvCopy')],
                ['sep'], ['block', t('lvBlock')], ['rule', t('lvRule')]
            ];
            menu.innerHTML = '<div class="jb-lv-head"><b>' + esc(ip) + '</b><small class="jb-lv-name"></small></div>' +
                items.map(function (it) {
                    return it[0] === 'sep' ? '<hr>' :
                        '<button type="button" role="menuitem" data-act="' + it[0] + '">' + esc(it[1]) + '</button>';
                }).join('');
            document.body.appendChild(menu);
            loadIfKeys();
            var x = Math.min(ev.clientX, window.innerWidth - menu.offsetWidth - 8);
            var y = Math.min(ev.clientY + 6, window.innerHeight - menu.offsetHeight - 8);
            menu.style.left = Math.max(8, x) + 'px';
            menu.style.top = Math.max(8, y) + 'px';
            var first = menu.querySelector('button');
            if (first) {
                first.focus();
            }
            menu.addEventListener('click', function (e) {
                var b = e.target.closest('button[data-act]');
                if (!b) {
                    return;
                }
                var act = b.getAttribute('data-act');
                if (act === 'only' || act === 'hide') {
                    applyFilter(side, act === 'only' ? '=' : '!=', ip);
                    close();
                } else if (act === 'copy') {
                    copyText(ip).then(function () {
                        toast(t('copied', { text: ip }), 'copy');
                    }, function () {
                        toast(t('copyFailed'), 'error');
                    });
                    close();
                } else if (act === 'lookup') {
                    var out = menu.querySelector('.jb-lv-name');
                    out.textContent = t('lvLooking');
                    getJSON('/api/diagnostics/dns/reverse_lookup?address=' + encodeURIComponent(ip)).then(function (d) {
                        var name = d && d[ip];
                        if (out.isConnected) {
                            out.textContent = name && name !== ip ? name : t('lvNoName');
                        }
                    }, function () {
                        if (out.isConnected) {
                            out.textContent = t('lvNoName');
                        }
                    });
                } else if (act === 'block' || act === 'rule') {
                    makeRule(row, act, side);
                    close();
                }
            });
        }
        document.addEventListener('mousedown', function (e) {
            if (menu && !menu.contains(e.target)) {
                close();
            }
        }, true);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                close();
            }
        });
        window.addEventListener('scroll', close, true);
        var tries = 0;
        var iv = setInterval(function () {
            var T = window.Tabulator;
            var el = document.getElementById('livelog-table');
            var table = T && typeof T.findTable === 'function' && el ? (T.findTable(el) || [])[0] : null;
            if (table && typeof table.on === 'function') {
                clearInterval(iv);
                document.body.classList.add('jb-lv-tools');
                loadIfKeys();
                table.on('cellClick', function (e, cell) {
                    var f = cell.getField ? cell.getField() : '';
                    var side = f === 'src' || f === 'srchostname' ? 'src' : (f === 'dst' || f === 'dsthostname' ? 'dst' : '');
                    if (!side || (e.target && e.target.closest && e.target.closest('.jb-copy'))) {
                        return;
                    }
                    show(e, cell.getRow().getData(), side);
                });
            } else if (++tries > 120) {
                clearInterval(iv);
            }
        }, 250);
    }

    function initUpdateCheck() {
        if (!feat('updatecheck') || window.location.pathname.replace(/\/+$/, '') !== '/ui/jimmybones') {
            return;
        }
        var box = document.querySelector('#frm_jimmybones');
        var anchor = box ? box.closest('.content-box') : null;
        if (!anchor || document.querySelector('.jb-update')) {
            return;
        }
        getJSON('/api/jimmybones/settings/release').then(function (d) {
            if (!d || !d.latest) {
                return;
            }
            var foot = document.querySelector('.jb-copyright');
            if (!d.update) {
                if (foot && !foot.querySelector('.jb-upd-ok') && d.installed) {
                    var ok = document.createElement('span');
                    ok.className = 'jb-upd-ok';
                    ok.textContent = t('updOk', { v: d.installed });
                    var sep = document.createElement('span');
                    sep.className = 'jb-copyright-sep';
                    sep.setAttribute('aria-hidden', 'true');
                    sep.textContent = '·';
                    foot.appendChild(sep);
                    foot.appendChild(ok);
                }
                return;
            }
            var lines = String(d.notes || '').split(/\r?\n/).map(function (l) {
                return l.replace(/^\s*[-*]\s+/, '').replace(/[*_`#]+/g, '').trim();
            }).filter(function (l) {
                return l && !/^generated with|^https?:\/\//i.test(l);
            }).slice(0, 8);
            var card = document.createElement('div');
            card.className = 'jb-update';
            card.setAttribute('role', 'status');
            card.innerHTML = '<div class="jb-upd-icon" aria-hidden="true">' + svgIcon('<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>', 20) +
                '</div><div class="jb-upd-body"><b>' + esc(t('updNew', { v: d.latest })) + '</b>' +
                '<span>' + esc(d.installed ? t('updCur', { v: d.installed }) + ' ' : '') + esc(t('updHow')) + '</span>' +
                (lines.length ? '<ul>' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') +
                '</div><div class="jb-upd-act"><a class="btn btn-primary btn-sm" href="/ui/core/firmware#updates">' +
                esc(t('firmware')) + '</a>' + (/^https:\/\/github\.com\//.test(String(d.url || '')) ? '<a class="btn btn-default btn-sm" href="' + esc(d.url) +
                '" target="_blank" rel="noopener noreferrer">' + esc(t('updNotes')) + '</a>' : '') + '</div>';
            anchor.parentNode.insertBefore(card, anchor);
        }, function () { });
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
        initUserChip();
        initHeadFit();
        initStats();
        initAlerts();
        initLogTools();
        initUpdateCheck();
        initToasts();
        initCopy();
        initClippedTitles();
        initCpuKpi();
        initBadges();
        initPending();
        initDashboard();
        initGridFit();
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

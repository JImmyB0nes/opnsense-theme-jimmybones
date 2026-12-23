<style>
    #row_jimmybones\.logo, #row_jimmybones\.logolight, #row_jimmybones\.icon { display: none; }
    .jb-logo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; padding: 16px; }
    .jb-logo-card { border: 1px solid var(--jb-border, #ddd); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .jb-logo-card h4 { margin: 0; font-size: 14px; font-weight: 600; }
    .jb-logo-card p { margin: 0; font-size: 12px; opacity: .75; min-height: 32px; }
    .jb-logo-prev { height: 96px; border-radius: 10px; display: flex; align-items: center; justify-content: center; padding: 12px;
        background: #141416; border: 1px solid rgba(255, 255, 255, .08); }
    .jb-logo-prev.is-light { background: #f4f4f6; border-color: rgba(0, 0, 0, .08); }
    .jb-logo-prev img { max-width: 100%; max-height: 64px; object-fit: contain; }
    .jb-logo-card .jb-logo-state { font-size: 11px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; opacity: .7; }
    .jb-logo-card .jb-logo-state.is-custom { color: var(--jb-accent-t, #f0571d); opacity: 1; }
    .jb-logo-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .jb-logo-actions input[type=file] { display: none; }
    .jb-mode-pick { display: flex; flex-wrap: wrap; gap: 8px; padding: 16px; align-items: center; }
    .jb-mode-pick .btn.active { background: var(--jb-accent-strong, #c63a00); border-color: var(--jb-accent-strong, #c63a00); color: #fff; }
    .jb-mode-pick small { flex: 1 1 100%; opacity: .75; }
    #jb-mail-result small { display: block; overflow-wrap: anywhere; }
    .jb-swatches { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .jb-swatch { width: 30px; height: 30px; border-radius: 50%; border: 2px solid transparent; padding: 0; cursor: pointer;
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .15); }
    .jb-swatch.active { border-color: var(--jb-text, #222); box-shadow: 0 0 0 2px var(--jb-surface, #fff) inset; }
    .jb-swatch-custom { background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #14b8a6, #3b9eff, #a855f7, #f43f5e); }
    #frm_jimmybones .jb-color-input { display: inline-block; width: 46px !important; min-width: 0; height: 36px; padding: 2px 3px;
        margin: 0 0 0 8px; vertical-align: middle; border-radius: 8px; cursor: pointer; }
    .jb-tabs { display: flex; flex-wrap: wrap; gap: 4px; margin: 0 0 14px; padding: 4px; border: 1px solid var(--jb-border, #ddd); border-radius: 12px; background: var(--jb-surface, transparent); list-style: none; }
    .jb-tabs li { margin: 0; }
    .jb-tabs a { display: inline-flex; gap: 7px; align-items: center; padding: 7px 14px; border-radius: 9px; color: inherit; font-weight: 600; opacity: .72; text-decoration: none; transition: background .2s, opacity .2s; }
    .jb-tabs a:hover, .jb-tabs a:focus-visible { opacity: 1; background: color-mix(in srgb, var(--jb-accent, #f0571d) 10%, transparent); text-decoration: none; }
    .jb-tabs li.active a { opacity: 1; background: var(--jb-accent-strong, #c63a00); color: #fff; }
    .jb-tabs a .jb-tab-err { width: 7px; height: 7px; border-radius: 50%; background: #ef4444; }
    .jb-pane-hidden { display: none !important; }
    #frm_jimmybones #jimmybones\.accentcolor { display: inline-block; width: calc(100% - 60px) !important; max-width: 290px; vertical-align: middle; }
</style>

<script src="{{ cache_safe('/ui/js/widgets/jb-settings.js') }}"></script>
<script>
    $(document).ready(function () {
        const DEF = {
            logo: '/ui/themes/JimmyBones/build/images/default-logo.png',
            logolight: '/ui/themes/JimmyBonesLight/build/images/default-logo.png',
            icon: '/ui/themes/JimmyBones/build/images/icon-logo.png'
        };
        const MAX = 256 * 1024;

        function field(slot) {
            return $('#jimmybones\\.' + slot);
        }
        function render(slot) {
            const val = field(slot).val() || '';
            const $card = $('.jb-logo-card[data-slot="' + slot + '"]');
            let src = val || DEF[slot];
            if (!val && slot === 'logolight' && field('logo').val()) {
                src = field('logo').val();
            }
            $card.find('.jb-logo-prev img').attr('src', src);
            $card.find('.jb-logo-state')
                .toggleClass('is-custom', !!val)
                .text(val ? '{{ lang._('Custom image') }}' : (slot === 'logolight' && field('logo').val()
                    ? '{{ lang._('Same as logo (dark)') }}' : '{{ lang._('JimmyBones default') }}'));
            $card.find('.jb-logo-reset').prop('disabled', !val);
        }
        function renderAll() {
            ['logo', 'logolight', 'icon'].forEach(render);
        }

        $('.jb-logo-card input[type=file]').on('change', function () {
            const slot = $(this).closest('.jb-logo-card').data('slot');
            const file = this.files && this.files[0];
            this.value = '';
            if (!file) {
                return;
            }
            if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
                BootstrapDialog.alert(window.jbSettingsText.tr('{{ lang._('Please choose a PNG, JPG, WebP or GIF image.') }}'));
                return;
            }
            if (file.size > MAX) {
                BootstrapDialog.alert(window.jbSettingsText.tr('{{ lang._('The image is too large (max. 256 KB).') }}'));
                return;
            }
            const reader = new FileReader();
            reader.onload = function (e) {
                field(slot).val(e.target.result);
                renderAll();
                $(document).trigger('settings-changed');
            };
            reader.readAsDataURL(file);
        });
        $('.jb-logo-reset').on('click', function () {
            const slot = $(this).closest('.jb-logo-card').data('slot');
            field(slot).val('');
            renderAll();
            $(document).trigger('settings-changed');
        });
        $('.jb-logo-pick').on('click', function () {
            $(this).closest('.jb-logo-card').find('input[type=file]').trigger('click');
        });

        const jbm = window.jbMode;
        $('.jb-mode-pick [data-mode]').each(function () {
            const v = $(this).data('mode');
            $(this).toggleClass('active', !!jbm && (jbm.pref === v || (v === 'server' && jbm.pref === 'server')));
        }).on('click', function () {
            if (window.jbMode) {
                window.jbMode.set($(this).data('mode'));
            }
        });

        const SWATCH = (window.jbAccent && window.jbAccent.presets) || {};
        function accentRows() {
            const $sel = $('#jimmybones\\.accent');
            const val = $sel.val();
            $('#row_jimmybones\\.accentcolor').toggle(val === 'custom');
            $('.jb-swatch').removeClass('active').filter('[data-accent="' + val + '"]').addClass('active');
            const hex = $('#jimmybones\\.accentcolor').val();
            if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
                $('.jb-color-input').val(hex.toLowerCase());
            }
            if (window.jbAccent) {
                window.jbAccent.preview(val === 'custom' ? { name: 'custom', color: hex } : (val === 'ember' ? null : { name: val }));
            }
        }
        function buildSwatches() {
            const $sel = $('#jimmybones\\.accent');
            if (!$sel.length || $('.jb-swatches').length) {
                return;
            }
            const $box = $('<div class="jb-swatches"></div>');
            $sel.find('option').each(function () {
                const v = $(this).val();
                const $b = $('<button type="button" class="jb-swatch"></button>').attr({ 'data-accent': v, title: window.jbSettingsText.source(this) });
                if (v === 'custom') {
                    $b.addClass('jb-swatch-custom');
                } else if (SWATCH[v]) {
                    $b.css('background', SWATCH[v][0]);
                }
                $box.append($b);
            });
            $sel.closest('td').append($box);
            $box.on('click', '.jb-swatch', function () {
                $sel.val($(this).data('accent'));
                if ($sel.selectpicker) {
                    $sel.selectpicker('refresh');
                }
                $sel.trigger('change');
            });
            const $hex = $('#jimmybones\\.accentcolor');
            const $pick = $('<input type="color" class="jb-color-input" value="#3b9eff">').attr('aria-label', '{{ lang._('Pick colour') }}');
            $hex.after($pick);
            $pick.on('input change', function () {
                $hex.val(this.value).trigger('change');
            });
            $sel.on('change', accentRows);
            $hex.on('input change', accentRows);
        }

        const ICONS = ['fa-paint-brush', 'fa-columns', 'fa-table', 'fa-sign-in', 'fa-th-large', 'fa-calendar-check-o', 'fa-picture-o'];
        const panes = [];
        $('#frm_jimmybones').children('.table-responsive').each(function () {
            const label = $(this).find('thead b').first().text().trim();
            if (!label) {
                if (panes.length) {
                    panes[panes.length - 1].els.push(this);
                }
                return;
            }
            $(this).find('thead').hide();
            $(this).find('tbody').show();
            panes.push({ label: label, els: [this] });
        });
        $('[data-jb-pane]').each(function () {
            const i = parseInt($(this).attr('data-jb-pane'), 10);
            if (panes[i]) {
                panes[i].els.push(this);
            }
        });
        $('[data-jb-tab]').each(function () {
            $(this).find('thead').hide();
            panes.push({ label: $(this).attr('data-jb-tab'), els: [this] });
        });
        const $nav = $('.jb-tabs');
        function showTab(i) {
            i = Math.max(0, Math.min(panes.length - 1, i));
            panes.forEach(function (p, n) {
                $(p.els).toggleClass('jb-pane-hidden', n !== i);
            });
            $nav.children().removeClass('active').eq(i).addClass('active');
            const $fb = $('#frm_jimmybones').closest('.content-box');
            $fb.toggleClass('jb-pane-hidden', $('#frm_jimmybones').children('.table-responsive').not('.jb-pane-hidden').length === 0);
            try {
                localStorage.setItem('jimmybones-settings-tab', String(i));
            } catch (e) {}
        }
        panes.forEach(function (p, n) {
            const $a = $('<a href="#" role="tab"></a>').append($('<i class="fa fa-fw"></i>').addClass(ICONS[n] || 'fa-cog')).append($('<span></span>').text(p.label));
            $a.on('click', function (e) {
                e.preventDefault();
                showTab(n);
            });
            $nav.append($('<li role="presentation"></li>').append($a));
        });
        const translateAll = window.jbSettingsText.start(document.querySelector('.jb-tabs').parentElement);
        let start = 0;
        try {
            start = parseInt(localStorage.getItem('jimmybones-settings-tab') || '0', 10) || 0;
        } catch (e) {}
        showTab(start);
        function markErrors() {
            let first = -1;
            panes.forEach(function (p, n) {
                const bad = $(p.els).find('.has-error').length > 0;
                $nav.children().eq(n).find('.jb-tab-err').remove();
                if (bad) {
                    $nav.children().eq(n).find('a').append('<i class="jb-tab-err"></i>');
                    if (first < 0) {
                        first = n;
                    }
                }
            });
            if (first >= 0 && !$(panes[first].els).first().is(':visible')) {
                showTab(first);
            }
        }

        mapDataToFormUI({'frm_jimmybones': '/api/jimmybones/settings/get'}).done(function () {
            translateAll();
            buildSwatches();
            accentRows();
            renderAll();
            $('#jimmybones\\.language').on('change', function () {
                if (window.jbLocale) {
                    window.jbLocale.previewLang($(this).val());
                }
            });
            $('#jimmybones\\.clock_format').on('change', function () {
                if (window.jbLocale) {
                    window.jbLocale.previewClock($(this).val());
                }
            });
            $('#jimmybones\\.density').on('change', function () {
                if (window.jbDensity) {
                    window.jbDensity.preview($(this).val());
                }
            });
            $('#jimmybones\\.variant').on('change', function () {
                if (window.jbVariant) {
                    window.jbVariant.preview($(this).val());
                }
            });
            $('#frm_jimmybones').on('change', 'input, select', function () {
                $(document).trigger('settings-changed');
            });
        });

        const MAIL_ERRORS = {
            auth: "{{ lang._('The mail server did not accept the user name or password.') }}",
            recipient: "{{ lang._('The mail server refused the recipient.') }}",
            sender: "{{ lang._('The mail server refused the sender address.') }}",
            support: "{{ lang._('The mail server does not support the chosen encryption or login.') }}",
            cert: "{{ lang._('The certificate of the mail server is not valid.') }}",
            tls: "{{ lang._('The encrypted connection failed. Port and encryption probably do not match.') }}",
            connect: "{{ lang._('The mail server cannot be reached.') }}",
            busy: "{{ lang._('Another e-mail is being sent right now.') }}",
            setup: "{{ lang._('Please enter a recipient and a mail server first.') }}"
        };
        $('#jb-mail-test').on('click', function () {
            const $b = $(this).prop('disabled', true);
            const $out = $('#jb-mail-result').attr('class', '').text("{{ lang._('Saving and sending …') }}");
            const done = function (cls, text, detail) {
                $b.prop('disabled', false);
                $out.attr('class', cls).text(text);
                if (detail) {
                    $('<small></small>').text(detail).appendTo($out);
                }
            };
            saveFormToEndpoint('/api/jimmybones/settings/set', 'frm_jimmybones', function () {
                markErrors();
                $(document).trigger('settings-changed');
                $.ajax({ type: 'POST', url: '/api/jimmybones/report/send', dataType: 'json', contentType: 'application/json', data: '{}', timeout: 120000 }).done(function (r) {
                    if (r && r.status === 'ok') {
                        done('text-success', r.code === 'some' ? "{{ lang._('Sent, but some recipients were refused.') }}" : "{{ lang._('The report has been sent.') }}", r.detail);
                    } else {
                        done('text-danger', MAIL_ERRORS[r && r.code] || "{{ lang._('The e-mail could not be sent.') }}", r && r.detail);
                    }
                }).fail(function () {
                    done('text-danger', "{{ lang._('The e-mail could not be sent.') }}");
                });
            }, true, function () {
                setTimeout(markErrors, 50);
                done('text-danger', "{{ lang._('Please correct the marked fields first.') }}");
            });
        });

        $('#reconfigureAct').SimpleActionButton({
            onPreAction: function () {
                const dfObj = $.Deferred();
                saveFormToEndpoint('/api/jimmybones/settings/set', 'frm_jimmybones', function () {
                    markErrors();
                    dfObj.resolve();
                }, true, function () {
                    setTimeout(markErrors, 50);
                    dfObj.reject();
                });
                return dfObj;
            },
            onAction: function (data, status) {
                if (status === 'success' && data.status === 'ok') {
                    try {
                        localStorage.removeItem('jimmybones-settings');
                    } catch (e) {}
                    setTimeout(function () {
                        window.location.reload();
                    }, 600);
                }
            }
        });
    });
</script>

<ul class="jb-tabs" role="tablist"></ul>

<div class="content-box">
    {{ partial("layout_partials/base_form", ['fields': settings, 'id': 'frm_jimmybones']) }}
</div>

<div class="content-box" data-jb-pane="0">
    <div class="table-responsive">
        <table class="table table-striped opnsense_standard_table_form">
            <thead>
            <tr>
                <th colspan="3">
                    <div style="padding-bottom: 5px; padding-top: 5px; font-size: 16px;">
                        <i class="fa fa-angle-down" aria-hidden="true"></i>&nbsp;<b>{{ lang._('Appearance in this browser') }}</b>
                    </div>
                </th>
            </tr>
            </thead>
        </table>
    </div>
    <div class="jb-mode-pick">
        <button type="button" class="btn btn-default" data-mode="dark"><i class="fa fa-moon-o fa-fw"></i> {{ lang._('Dark') }}</button>
        <button type="button" class="btn btn-default" data-mode="light"><i class="fa fa-sun-o fa-fw"></i> {{ lang._('Light') }}</button>
        <button type="button" class="btn btn-default" data-mode="auto"><i class="fa fa-adjust fa-fw"></i> {{ lang._('Automatic') }}</button>
        <button type="button" class="btn btn-default" data-mode="schedule"><i class="fa fa-clock-o fa-fw"></i> {{ lang._('Scheduled') }}</button>
        <button type="button" class="btn btn-default" data-mode="server"><i class="fa fa-cog fa-fw"></i> {{ lang._('System theme') }}</button>
        <small>{{ lang._('Stored in this browser only. Automatic follows the light/dark setting of your device. Scheduled switches between dark and light at the times configured above. System theme uses the theme selected under System: Settings: General.') }}</small>
    </div>
</div>

<div class="content-box" data-jb-pane="5">
    <div class="jb-mode-pick">
        <button type="button" class="btn btn-default" id="jb-mail-test"><i class="fa fa-paper-plane-o fa-fw"></i> {{ lang._('Save and send now') }}</button>
        <a class="btn btn-default" href="/ui/jimmybones/report"><i class="fa fa-calendar-check-o fa-fw"></i> {{ lang._('Open the report') }}</a>
        <span id="jb-mail-result" role="status"></span>
        <small>{{ lang._('Sends the current report once to all recipients, to check the settings. Press Save and apply afterwards to turn the weekly e-mail on or off.') }}</small>
    </div>
</div>

<div class="content-box" data-jb-tab="{{ lang._('Logo and icon') }}">
    <div class="table-responsive">
        <table class="table table-striped opnsense_standard_table_form">
            <thead>
            <tr>
                <th colspan="3">
                    <div style="padding-bottom: 5px; padding-top: 5px; font-size: 16px;">
                        <i class="fa fa-angle-down" aria-hidden="true"></i>&nbsp;<b>{{ lang._('Logo and icon') }}</b>
                    </div>
                </th>
            </tr>
            </thead>
        </table>
    </div>
    <div class="jb-logo-grid">
        <div class="jb-logo-card" data-slot="logo">
            <h4>{{ lang._('Logo (dark mode)') }}</h4>
            <p>{{ lang._('Top left in the header and on the login page. Ideal: landscape, about 390 × 96 px, transparent background.') }}</p>
            <div class="jb-logo-prev"><img data-jb-keep alt=""></div>
            <span class="jb-logo-state"></span>
            <div class="jb-logo-actions">
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif">
                <button type="button" class="btn btn-default btn-sm jb-logo-pick"><i class="fa fa-upload fa-fw"></i> {{ lang._('Choose image') }}</button>
                <button type="button" class="btn btn-default btn-sm jb-logo-reset"><i class="fa fa-undo fa-fw"></i> {{ lang._('Default') }}</button>
            </div>
        </div>
        <div class="jb-logo-card" data-slot="logolight">
            <h4>{{ lang._('Logo (light mode, optional)') }}</h4>
            <p>{{ lang._('Only needed if the dark logo is hard to read on a light background. Empty = the dark mode logo is used.') }}</p>
            <div class="jb-logo-prev is-light"><img data-jb-keep alt=""></div>
            <span class="jb-logo-state"></span>
            <div class="jb-logo-actions">
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif">
                <button type="button" class="btn btn-default btn-sm jb-logo-pick"><i class="fa fa-upload fa-fw"></i> {{ lang._('Choose image') }}</button>
                <button type="button" class="btn btn-default btn-sm jb-logo-reset"><i class="fa fa-undo fa-fw"></i> {{ lang._('Default') }}</button>
            </div>
        </div>
        <div class="jb-logo-card" data-slot="icon">
            <h4>{{ lang._('Icon') }}</h4>
            <p>{{ lang._('Collapsed sidebar, browser tab and app icon. Ideal: square, at least 192 × 192 px.') }}</p>
            <div class="jb-logo-prev"><img data-jb-keep alt="" style="max-height: 72px; border-radius: 14px;"></div>
            <span class="jb-logo-state"></span>
            <div class="jb-logo-actions">
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif">
                <button type="button" class="btn btn-default btn-sm jb-logo-pick"><i class="fa fa-upload fa-fw"></i> {{ lang._('Choose image') }}</button>
                <button type="button" class="btn btn-default btn-sm jb-logo-reset"><i class="fa fa-undo fa-fw"></i> {{ lang._('Default') }}</button>
            </div>
        </div>
    </div>
</div>

{{ partial('layout_partials/base_apply_button', {'data_endpoint': '/api/jimmybones/settings/reconfigure', 'data_label': 'Save and apply'}) }}

<div class="jb-copyright">
    <span>JimmyBones Theme</span>
    <span class="jb-copyright-sep" aria-hidden="true">·</span>
    <span>&copy; <a href="https://jimmybones.de" target="_blank" rel="noopener noreferrer">JimmyBones.de</a></span>
</div>

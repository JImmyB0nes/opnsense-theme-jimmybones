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
    .jb-logo-card .jb-logo-state.is-custom { color: var(--jb-accent, #f0571d); opacity: 1; }
    .jb-logo-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .jb-logo-actions input[type=file] { display: none; }
    .jb-mode-pick { display: flex; flex-wrap: wrap; gap: 8px; padding: 16px; align-items: center; }
    .jb-mode-pick .btn.active { background: var(--jb-accent, #f0571d); border-color: var(--jb-accent, #f0571d); color: #fff; }
    .jb-mode-pick small { flex: 1 1 100%; opacity: .75; }
    .jb-swatches { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .jb-swatch { width: 30px; height: 30px; border-radius: 50%; border: 2px solid transparent; padding: 0; cursor: pointer;
        box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .15); }
    .jb-swatch.active { border-color: var(--jb-text, #222); box-shadow: 0 0 0 2px var(--jb-surface, #fff) inset; }
    .jb-swatch-custom { background: conic-gradient(#f43f5e, #f59e0b, #22c55e, #14b8a6, #3b9eff, #a855f7, #f43f5e); }
    #frm_jimmybones .jb-color-input { display: inline-block; width: 46px !important; min-width: 0; height: 36px; padding: 2px 3px;
        margin: 0 0 0 8px; vertical-align: middle; border-radius: 8px; cursor: pointer; }
    #frm_jimmybones #jimmybones\.accentcolor { display: inline-block; width: calc(100% - 60px) !important; max-width: 290px; vertical-align: middle; }
</style>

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
                BootstrapDialog.alert('{{ lang._('Please choose a PNG, JPG, WebP or GIF image.') }}');
                return;
            }
            if (file.size > MAX) {
                BootstrapDialog.alert('{{ lang._('The image is too large (max. 256 KB).') }}');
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
        $('.jb-mode-pick .btn').each(function () {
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
                const $b = $('<button type="button" class="jb-swatch"></button>').attr({ 'data-accent': v, title: $(this).text() });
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

        mapDataToFormUI({'frm_jimmybones': '/api/jimmybones/settings/get'}).done(function () {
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

        $('#reconfigureAct').SimpleActionButton({
            onPreAction: function () {
                const dfObj = $.Deferred();
                saveFormToEndpoint('/api/jimmybones/settings/set', 'frm_jimmybones', dfObj.resolve, true, dfObj.reject);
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

<div class="content-box">
    {{ partial("layout_partials/base_form", ['fields': settings, 'id': 'frm_jimmybones']) }}
</div>

<div class="content-box">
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

<div class="content-box">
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

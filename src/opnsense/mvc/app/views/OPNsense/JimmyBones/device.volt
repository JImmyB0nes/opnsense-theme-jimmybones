<script src="{{ cache_safe('/ui/js/widgets/BaseWidget.js') }}"></script>
<script type="module">
    import DevicePage from "{{ cache_safe('/ui/js/widgets/jb-device.js') }}";
    new DevicePage().start(document.getElementById('jb-device'));
</script>
<section class="col-xs-12">
    <div id="jb-device"></div>
</section>

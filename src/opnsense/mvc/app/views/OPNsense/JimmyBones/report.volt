<script src="{{ cache_safe('/ui/js/widgets/BaseWidget.js') }}"></script>
<script type="module">
    import ReportPage from "{{ cache_safe('/ui/js/widgets/jb-report.js') }}";
    new ReportPage().start(document.getElementById('jb-report'));
</script>
<section class="col-xs-12">
    <div id="jb-report"></div>
</section>

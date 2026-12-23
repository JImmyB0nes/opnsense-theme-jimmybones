<?php

function jimmybones_cron()
{
    global $config;

    $jobs = [];
    if (!empty($config['OPNsense']['JimmyBones']['loginstatus'])) {
        $jobs[]['autocron'] = ['/usr/local/sbin/configctl -d jimmybones status', '*'];
    }

    $schedule = (string)($config['OPNsense']['JimmyBones']['st_schedule'] ?? 'off');
    $hours = ['h1' => '*', 'h3' => '*/3', 'h6' => '*/6', 'h12' => '*/12', 'h24' => '4'];
    if (isset($hours[$schedule])) {
        $jobs[]['autocron'] = ['/usr/local/sbin/configctl -d jimmybones speedtestcron', '23', $hours[$schedule]];
    }

    $jb = $config['OPNsense']['JimmyBones'] ?? [];
    if (trim((string)($jb['up_targets'] ?? '')) !== '' || (string)($jb['dev_watch'] ?? '1') === '1' || (string)($jb['out_watch'] ?? '1') === '1') {
        $jobs[]['autocron'] = ['/usr/local/sbin/configctl -d jimmybones monitorcron', '*'];
    }

    if ((string)($jb['rep_mail'] ?? '0') === '1') {
        $jobs[]['autocron'] = ['/usr/local/sbin/configctl -d jimmybones reportcron', '4'];
    }

    return $jobs;
}

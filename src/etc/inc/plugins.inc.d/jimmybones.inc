<?php

function jimmybones_cron()
{
    global $config;

    $jobs = [];
    if (!empty($config['OPNsense']['JimmyBones']['loginstatus'])) {
        $jobs[]['autocron'] = ['/usr/local/sbin/configctl -d jimmybones status', '*'];
    }

    return $jobs;
}

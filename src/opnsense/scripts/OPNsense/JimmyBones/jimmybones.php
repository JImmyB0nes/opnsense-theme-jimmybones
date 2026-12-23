#!/usr/local/bin/php
<?php

require_once 'config.inc';
require_once 'util.inc';

const JB_DIR = '/usr/local/opnsense/www/themes/JimmyBones/build/custom';
const JB_URL = '/ui/themes/JimmyBones/build/custom';
const JB_IMG = '/ui/themes/JimmyBones/build/images';
const JB_MAX = 262144;
const JB_STATUS = '/var/run/jimmybones-status.json';

function jb_settings()
{
    $cfg = OPNsense\Core\Config::getInstance()->object();
    $node = isset($cfg->OPNsense->JimmyBones) ? $cfg->OPNsense->JimmyBones : null;
    $defaults = [
        'livebar' => '1', 'badges' => '1', 'toasts' => '1', 'transitions' => '1', 'animations' => '1',
        'kpi' => '1', 'tabletools' => '1', 'mono' => '1', 'loglevels' => '1', 'shortcuts' => '1',
        'rulesmenu' => '1', 'loginstatus' => '0', 'pwa' => '1', 'appname' => '',
        'logo' => '', 'logolight' => '', 'icon' => '',
        'ls_gateways' => '1', 'ls_update' => '1', 'ls_temp' => '1', 'ls_load' => '1', 'ls_disk' => '1',
        'ls_reboot' => '1', 'pending' => '1', 'favstatus' => '1', 'accent' => 'ember', 'accentcolor' => '',
        'ls_lanonly' => '1', 'loginmood' => '1', 'alerts' => '1', 'logtools' => '1', 'zebra' => '1', 'updatecheck' => '1',
        'variant' => 'ember', 'density' => 'normal', 'language' => 'auto', 'clock_format' => 'auto', 'sched_dark_start' => '20:00', 'sched_dark_end' => '07:00',
        'w_units' => 'bits', 'w_pace' => 'normal', 'st_schedule' => 'off', 'st_server' => '', 'st_keep' => 'k96',
        'ip_key' => '', 'ip_interval' => 'm60', 'ip_v6' => '1', 'ip_ptr' => '1',
        'map_home' => '', 'map_mode' => 'live', 'map_logs' => 'l5000',
        'up_targets' => '', 'dev_watch' => '1', 'out_watch' => '1',
    ];
    $out = [];
    foreach ($defaults as $key => $def) {
        $out[$key] = ($node !== null && isset($node->$key)) ? (string)$node->$key : $def;
    }
    return $out;
}

function jb_pick($value, $allowed, $default)
{
    return in_array($value, $allowed, true) ? $value : $default;
}

function jb_widget_prefs($s)
{
    return [
        'units' => jb_pick($s['w_units'], ['bits', 'bytes'], 'bits'),
        'pace' => jb_pick($s['w_pace'], ['fast', 'normal', 'eco'], 'normal'),
        'mapMode' => jb_pick($s['map_mode'], ['live', 'block', 'pass'], 'live'),
        'ipInterval' => (int)substr(jb_pick($s['ip_interval'], ['m15', 'm60', 'm360', 'm1440'], 'm60'), 1),
        'ipV6' => $s['ip_v6'] === '1',
        'stSchedule' => jb_pick($s['st_schedule'], ['off', 'h1', 'h3', 'h6', 'h12', 'h24'], 'off'),
    ];
}

function jb_uptime_host($v)
{
    return (bool)preg_match('/^(?=.{1,253}$)([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/', $v);
}

function jb_uptime_targets($text)
{
    $out = [];
    foreach (preg_split('/\r?\n/', (string)$text) as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#') {
            continue;
        }
        $parts = preg_split('/\s+/', $line);
        $v = array_pop($parts);
        $t = null;
        $host = trim((string)parse_url($v, PHP_URL_HOST), '[]');
        if (strlen($v) <= 200 && preg_match('#^https?://[^\s]+$#i', $v) && filter_var($v, FILTER_VALIDATE_URL) &&
                (jb_uptime_host($host) || filter_var($host, FILTER_VALIDATE_IP))) {
            $t = ['kind' => 'http', 'url' => $v];
        } elseif (preg_match('/^\[([0-9A-Fa-f:.]+)\]:(\d{1,5})$/', $v, $m) && filter_var($m[1], FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) && $m[2] >= 1 && $m[2] <= 65535) {
            $t = ['kind' => 'tcp', 'host' => $m[1], 'port' => (int)$m[2]];
        } elseif (preg_match('/^([A-Za-z0-9.-]+):(\d{1,5})$/', $v, $m) && jb_uptime_host($m[1]) && $m[2] >= 1 && $m[2] <= 65535) {
            $t = ['kind' => 'tcp', 'host' => $m[1], 'port' => (int)$m[2]];
        } elseif (filter_var($v, FILTER_VALIDATE_IP) || jb_uptime_host($v)) {
            $t = ['kind' => 'ping', 'host' => $v];
        }
        if ($t === null) {
            continue;
        }
        $name = trim(implode(' ', $parts));
        $t['name'] = function_exists('mb_substr') ? mb_substr($name, 0, 40) : substr($name, 0, 40);
        $out[] = $t;
        if (count($out) >= 20) {
            break;
        }
    }
    return $out;
}

function jb_widget_backend($s)
{
    $dir = '/var/db/jimmybones';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    $data = [
        'st_server' => preg_match('/^[0-9]{1,8}$/', $s['st_server']) ? $s['st_server'] : '',
        'st_keep' => (int)substr(jb_pick($s['st_keep'], ['k24', 'k48', 'k96', 'k200'], 'k96'), 1),
        'map_home' => preg_match('/^[A-Za-z]{2}$/', $s['map_home']) ? strtoupper($s['map_home']) : '',
        'map_logs' => (int)substr(jb_pick($s['map_logs'], ['l1000', 'l5000', 'l10000', 'l20000'], 'l5000'), 1),
        'up_targets' => jb_uptime_targets($s['up_targets']),
        'dev_watch' => $s['dev_watch'] === '1',
        'out_watch' => $s['out_watch'] === '1',
    ];
    $file = $dir . '/widgets.json';
    if (@file_put_contents($file . '.tmp', json_encode($data)) !== false) {
        @chmod($file . '.tmp', 0600);
        @rename($file . '.tmp', $file);
    }
    @unlink('/tmp/jimmybones_geomap.json');
}

function jb_write($file, $data)
{
    $tmp = $file . '.tmp';
    if (file_put_contents($tmp, $data) === false) {
        return false;
    }
    chmod($tmp, 0644);
    return rename($tmp, $file);
}

function jb_image($slot, $value)
{
    foreach ((glob(JB_DIR . '/' . $slot . '-*') ?: []) as $old) {
        @unlink($old);
    }
    if ($value === '' || !preg_match('/^data:image\/(png|jpeg|webp|gif);base64,(.+)$/s', $value, $m)) {
        return null;
    }
    $raw = base64_decode($m[2], true);
    if ($raw === false || strlen($raw) > JB_MAX) {
        return null;
    }
    $info = @getimagesizefromstring($raw);
    $types = [IMAGETYPE_PNG => 'png', IMAGETYPE_JPEG => 'jpg', IMAGETYPE_GIF => 'gif'];
    if (defined('IMAGETYPE_WEBP')) {
        $types[IMAGETYPE_WEBP] = 'webp';
    }
    if ($info === false || !isset($types[$info[2]])) {
        return null;
    }
    $hash = substr(sha1($raw), 0, 12);
    $name = $slot . '-' . $hash . '.' . $types[$info[2]];
    if (!jb_write(JB_DIR . '/' . $name, $raw)) {
        return null;
    }
    return ['url' => JB_URL . '/' . $name, 'w' => $info[0], 'h' => $info[1], 'type' => $info['mime']];
}

function jb_status()
{
    @unlink(JB_DIR . '/status.json');
    $s = jb_settings();
    if ($s['loginstatus'] !== '1') {
        @unlink(JB_STATUS);
        return;
    }
    $result = ['ts' => time(), 'boot' => null, 'wan' => null, 'gw' => null];
    $host = @gethostname();
    if (is_string($host)) {
        $host = preg_replace('/[^a-zA-Z0-9._-]/', '', trim($host));
        if ($host !== '') {
            $result['host'] = substr($host, 0, 64);
        }
    }

    $boot = trim((string)shell_exec('/sbin/sysctl -n kern.boottime 2>/dev/null'));
    if (preg_match('/sec = (\d+)/', $boot, $m)) {
        $result['boot'] = (int)$m[1];
    }

    $gws = null;
    try {
        require_once 'interfaces.inc';
        require_once 'plugins.inc.d/dpinger.inc';
        $gw = (new \OPNsense\Routing\Gateways())->getDefaultGW(null, 'inet');
        if (!empty($gw['name'])) {
            $result['gw'] = $gw['name'];
            $status = dpinger_status();
            $online = 0;
            foreach ($status as $st) {
                $c = !empty($st['status']) ? strtolower($st['status']) : 'none';
                if ($c !== 'down' && $c !== 'force_down') {
                    $online++;
                }
            }
            $gws = [$online, count($status)];
            $code = !empty($status[$gw['name']]['status']) ? strtolower($status[$gw['name']]['status']) : 'none';
            if ($code === 'none') {
                $result['wan'] = 'up';
            } elseif ($code === 'down' || $code === 'force_down') {
                $result['wan'] = 'down';
            } elseif (in_array($code, ['delay', 'loss', 'delay+loss'])) {
                $result['wan'] = 'warn';
            }
        }
    } catch (\Throwable $e) {
    }

    if ($s['ls_gateways'] === '1' && $gws !== null && $gws[1] > 0) {
        $result['gws'] = $gws;
    }
    if ($s['ls_update'] === '1') {
        $result['upd'] = jb_update_available();
    }
    if ($s['ls_temp'] === '1') {
        $result['temp'] = jb_temperature();
    }
    if ($s['ls_load'] === '1') {
        $load = jb_sysctl('vm.loadavg');
        if (preg_match('/([\d.]+)\s+([\d.]+)\s+([\d.]+)/', $load, $m)) {
            $result['load'] = [(float)$m[1], max(1, (int)jb_sysctl('hw.ncpu'))];
        }
        $result['mem'] = jb_memory();
    }
    if ($s['ls_disk'] === '1') {
        $total = @disk_total_space('/');
        $free = @disk_free_space('/');
        if ($total > 0 && $free !== false) {
            $result['disk'] = round(($total - $free) / $total * 100);
        }
    }
    if ($s['ls_reboot'] === '1') {
        $k = trim((string)shell_exec('/bin/freebsd-version -k 2>/dev/null'));
        $r = trim((string)shell_exec('/bin/freebsd-version -r 2>/dev/null'));
        $result['reboot'] = ($k !== '' && $r !== '' && $k !== $r);
    }

    $json = json_encode([
        'lanonly' => $s['ls_lanonly'] === '1',
        'nets' => $s['ls_lanonly'] === '1' ? jb_local_nets() : [],
        'status' => $result,
    ], JSON_UNESCAPED_SLASHES);
    if ($json === false) {
        return;
    }
    jb_write(JB_STATUS, $json);
}

function jb_local_nets()
{
    $nets = [['127.0.0.0', 8], ['::1', 128]];
    try {
        require_once 'interfaces.inc';
        $dyn4 = ['dhcp', 'pppoe', 'pptp', 'l2tp', 'ppp'];
        $dyn6 = ['dhcp6', 'slaac', '6rd', '6to4', 'pppoe'];
        $details = legacy_interfaces_details();
        foreach (legacy_config_get_interfaces(['enable' => true]) as $key => $ifc) {
            if (empty($ifc['if']) || empty($details[$ifc['if']])) {
                continue;
            }
            if ($key === 'wan' || !empty($ifc['gateway']) || !empty($ifc['gatewayv6']) ||
                in_array($ifc['ipaddr'], $dyn4, true) || in_array($ifc['ipaddrv6'], $dyn6, true)) {
                continue;
            }
            foreach (['ipv4', 'ipv6'] as $fam) {
                foreach ($details[$ifc['if']][$fam] ?? [] as $addr) {
                    if (empty($addr['ipaddr']) || !isset($addr['subnetbits']) || !empty($addr['link-local'])) {
                        continue;
                    }
                    $nets[] = [$addr['ipaddr'], (int)$addr['subnetbits']];
                }
            }
        }
    } catch (\Throwable $e) {
    }
    return $nets;
}

function jb_sysctl($name)
{
    return trim((string)shell_exec('/sbin/sysctl -n ' . escapeshellarg($name) . ' 2>/dev/null'));
}

function jb_update_available()
{
    $file = '/tmp/pkg_upgrade.json';
    if (!is_file($file)) {
        return null;
    }
    $data = json_decode((string)@file_get_contents($file), true);
    if (!is_array($data)) {
        return null;
    }
    foreach (['upgrade_packages', 'new_packages', 'reinstall_packages', 'downgrade_packages', 'remove_packages',
        'upgrade_sets'] as $key) {
        if (!empty($data[$key]) && is_array($data[$key])) {
            return true;
        }
    }
    return false;
}

function jb_temperature()
{
    $max = null;
    $out = (string)shell_exec('/sbin/sysctl -a 2>/dev/null | /usr/bin/grep -E "^(dev\.cpu\.[0-9]+\.temperature|hw\.acpi\.thermal\.tz[0-9]+\.temperature):"');
    foreach (explode("\n", $out) as $line) {
        if (preg_match('/:\s*(-?[\d.]+)C/', $line, $m)) {
            $t = (float)$m[1];
            if ($t > 0 && $t < 150 && ($max === null || $t > $max)) {
                $max = $t;
            }
        }
    }
    return $max === null ? null : round($max);
}

function jb_memory()
{
    $pc = (float)jb_sysctl('vm.stats.vm.v_page_count');
    if ($pc <= 0) {
        return null;
    }
    $free = (float)jb_sysctl('vm.stats.vm.v_inactive_count') + (float)jb_sysctl('vm.stats.vm.v_cache_count') +
        (float)jb_sysctl('vm.stats.vm.v_laundry_count') + (float)jb_sysctl('vm.stats.vm.v_free_count');
    return (int)round(min(100, max(0, ($pc - $free) / $pc * 100)));
}

function jb_accent($s)
{
    $presets = ['ocean', 'emerald', 'violet', 'crimson', 'teal', 'amber'];
    if (in_array($s['accent'], $presets, true)) {
        return ['name' => $s['accent']];
    }
    if ($s['accent'] === 'custom' && preg_match('/^#[0-9a-fA-F]{6}$/', $s['accentcolor'])) {
        return ['name' => 'custom', 'color' => strtolower($s['accentcolor'])];
    }
    return null;
}

function jb_time($value, $fallback)
{
    return preg_match('/^([01][0-9]|2[0-3]):[0-5][0-9]$/', $value) ? $value : $fallback;
}

function jb_apply()
{
    if (!is_dir(JB_DIR) && !@mkdir(JB_DIR, 0755, true) && !is_dir(JB_DIR)) {
        fwrite(STDERR, "ERROR: unable to create " . JB_DIR . "\n");
        echo "ERROR\n";
        exit(1);
    }
    $s = jb_settings();
    $features = [];
    foreach (['livebar', 'badges', 'toasts', 'transitions', 'animations', 'kpi', 'tabletools', 'mono',
        'loglevels', 'shortcuts', 'loginstatus', 'pwa', 'pending', 'favstatus', 'loginmood', 'alerts', 'logtools', 'zebra', 'updatecheck'] as $key) {
        $features[$key] = $s[$key] === '1';
    }
    $images = [];
    foreach (['logo', 'logolight', 'icon'] as $slot) {
        $images[$slot] = jb_image($slot, $s[$slot]);
    }
    $appname = trim($s['appname']) !== '' ? trim($s['appname']) : 'JimmyBones';
    $variant = in_array($s['variant'], ['ember', 'glass', 'carbon'], true) ? $s['variant'] : 'ember';
    $density = ($s['density'] ?? 'normal') === 'compact' ? 'compact' : 'normal';
    $language = in_array($s['language'] ?? 'auto', ['auto', 'de', 'en'], true) ? $s['language'] : 'auto';
    $clockFormat = in_array($s['clock_format'] ?? 'auto', ['auto', 'h24', 'h12'], true) ? $s['clock_format'] : 'auto';
    $sched = [
        'darkStart' => jb_time($s['sched_dark_start'], '20:00'),
        'darkEnd' => jb_time($s['sched_dark_end'], '07:00'),
    ];

    $out = [
        'version' => 1,
        'features' => $features,
        'logo' => $images['logo'],
        'logoLight' => $images['logolight'],
        'icon' => $images['icon'],
        'appName' => $appname,
        'accent' => jb_accent($s),
        'variant' => $variant,
        'density' => $density,
        'language' => $language,
        'clockFormat' => $clockFormat,
        'schedule' => $sched,
        'widgets' => jb_widget_prefs($s),
    ];
    $out['hash'] = substr(sha1(json_encode($out)), 0, 12);
    jb_widget_backend($s);
    if (!jb_write(JB_DIR . '/settings.json', json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE))) {
        fwrite(STDERR, "ERROR: unable to write settings.json\n");
        echo "ERROR\n";
        exit(1);
    }

    $manifest = JB_DIR . '/manifest.json';
    if ($features['pwa']) {
        $icons = [];
        if ($images['icon'] !== null) {
            $icons[] = ['src' => $images['icon']['url'], 'sizes' => $images['icon']['w'] . 'x' . $images['icon']['h'],
                'type' => $images['icon']['type'], 'purpose' => 'any'];
        } else {
            $icons[] = ['src' => JB_IMG . '/app-192.png', 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'];
            $icons[] = ['src' => JB_IMG . '/app-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'];
            $icons[] = ['src' => JB_IMG . '/app-512.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable'];
        }
        $written = jb_write($manifest, json_encode([
            'name' => $appname,
            'short_name' => function_exists('mb_substr') ? mb_substr($appname, 0, 12) : substr($appname, 0, 12),
            'description' => 'OPNsense Firewall',
            'id' => '/',
            'start_url' => '/',
            'scope' => '/',
            'display' => 'standalone',
            'background_color' => '#121214',
            'theme_color' => '#121214',
            'icons' => $icons,
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        if (!$written) {
            fwrite(STDERR, "ERROR: unable to write manifest.json\n");
            echo "ERROR\n";
            exit(1);
        }
    } else {
        @unlink($manifest);
    }

    jb_status();
    echo "OK\n";
}

function jb_installed_version()
{
    $info = @json_decode((string)@file_get_contents('/usr/local/opnsense/version/theme-jimmybones'), true);
    $ver = is_array($info) ? (string)($info['product_version'] ?? '') : '';
    return preg_replace('/_\d+$/', '', $ver);
}

function jb_fetch($url)
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT => 'os-theme-jimmybones',
            CURLOPT_HTTPHEADER => ['Accept: application/vnd.github+json'],
        ]);
        $body = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        return ($body !== false && $code === 200) ? $body : null;
    }
    $ctx = stream_context_create(['http' => [
        'timeout' => 10,
        'header' => "User-Agent: os-theme-jimmybones\r\nAccept: application/vnd.github+json\r\n",
    ]]);
    $body = @file_get_contents($url, false, $ctx);
    return $body === false ? null : $body;
}

function jb_release()
{
    $cache = '/tmp/jimmybones_release.json';
    $out = null;
    if (is_file($cache)) {
        $old = @json_decode((string)@file_get_contents($cache), true);
        $age = time() - (int)@filemtime($cache);
        if (is_array($old) && ($age < 6 * 3600 || (empty($old['latest']) && $age < 3600))) {
            $out = $old;
        }
    }
    if ($out === null) {
        $out = ['latest' => '', 'url' => '', 'notes' => '', 'published' => '', 'checked' => time()];
        $body = jb_fetch('https://api.github.com/repos/JImmyB0nes/opnsense-theme-jimmybones/releases/latest');
        $rel = $body !== null ? @json_decode($body, true) : null;
        if (is_array($rel) && !empty($rel['tag_name'])) {
            $out['latest'] = ltrim((string)$rel['tag_name'], 'vV');
            $url = (string)($rel['html_url'] ?? '');
            $out['url'] = strpos($url, 'https://github.com/') === 0 ? $url : '';
            $body = (string)($rel['body'] ?? '');
            $out['notes'] = function_exists('mb_substr') ? mb_substr($body, 0, 4000, 'UTF-8') : substr($body, 0, 4000);
            $out['published'] = (string)($rel['published_at'] ?? '');
        }
        @file_put_contents($cache, json_encode($out, JSON_INVALID_UTF8_SUBSTITUTE));
    }
    $out['installed'] = jb_installed_version();
    $out['update'] = $out['latest'] !== '' && $out['installed'] !== '' &&
        version_compare($out['latest'], $out['installed'], '>');
    echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
}

function jb_fetch_ip($url, $resolve)
{
    if (!function_exists('curl_init')) {
        return null;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_USERAGENT => 'os-theme-jimmybones',
        CURLOPT_IPRESOLVE => $resolve,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
    ]);
    $body = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    return ($body !== false && $code === 200) ? $body : null;
}

function jb_ipinfo($ip, $d)
{
    $str = function ($v, $n = 120) {
        $v = is_scalar($v) ? trim((string)$v) : '';
        return function_exists('mb_substr') ? mb_substr($v, 0, $n, 'UTF-8') : substr($v, 0, $n);
    };
    $d = is_array($d) ? $d : [];
    $type = $str($d['type'] ?? '', 40);
    $lt = strtolower($type);
    $risk = isset($d['risk']) && is_numeric($d['risk']) ? max(0, min(100, (int)$d['risk'])) : null;
    $attacks = [];
    if (is_array($d['attack history'] ?? null)) {
        foreach ($d['attack history'] as $k => $v) {
            if (is_numeric($v) && $k !== 'Total') {
                $attacks[$str($k, 40)] = (int)$v;
            }
        }
        arsort($attacks);
    }
    $op = is_array($d['operator'] ?? null) ? $str($d['operator']['name'] ?? '', 80) : '';
    $known = isset($d['proxy']);
    return [
        'ip' => $str($ip, 64),
        'host' => $str($d['hostname'] ?? '', 128),
        'proxy' => $known ? ($d['proxy'] === 'yes') : null,
        'vpn' => $known ? ($lt === 'vpn' || $op !== '') : null,
        'tor' => $known ? ($lt === 'tor') : null,
        'datacenter' => $known ? in_array($lt, ['hosting', 'compromised server', 'inference engine'], true) : null,
        'abuser' => $known ? (array_sum($attacks) > 0) : null,
        'risk' => $risk,
        'level' => $risk === null ? '' : ($risk >= 67 ? 'dangerous' : ($risk >= 34 ? 'high' : 'low')),
        'attacks' => $attacks,
        'operator' => $op,
        'asn' => preg_match('/(\d+)/', (string)($d['asn'] ?? ''), $m) ? (int)$m[1] : null,
        'org' => $str($d['provider'] ?? ''),
        'company' => $str($d['organisation'] ?? ''),
        'type' => $type,
        'route' => $str($d['range'] ?? '', 64),
        'country' => $str($d['country'] ?? ''),
        'cc' => strtoupper($str($d['isocode'] ?? '', 2)),
        'state' => $str($d['region'] ?? ''),
        'city' => $str($d['city'] ?? ''),
        'zip' => $str($d['postcode'] ?? '', 16),
        'tz' => $str($d['timezone'] ?? '', 64),
    ];
}

function jb_ptr($ip)
{
    $name = '';
    $dig = is_executable('/usr/bin/drill') ? '/usr/bin/drill' : '';
    if ($dig !== '') {
        $out = [];
        $to = is_executable('/usr/bin/timeout') ? '/usr/bin/timeout 6 ' : '';
        exec($to . $dig . ' -x ' . escapeshellarg($ip) . ' 2>/dev/null', $out);
        foreach ($out as $line) {
            if (preg_match('/\sIN\s+PTR\s+(\S+)/', $line, $m)) {
                $name = $m[1];
                break;
            }
        }
    } else {
        $res = @gethostbyaddr($ip);
        $name = is_string($res) && $res !== $ip ? $res : '';
    }
    $name = rtrim(trim($name), '.');
    return preg_match('/^[a-z0-9._-]{1,253}$/i', $name) ? strtolower($name) : '';
}

function jb_ipcheck($refresh)
{
    $cache = '/tmp/jimmybones_ipcheck.json';
    $s = jb_settings();
    $life = 60 * (int)substr(jb_pick($s['ip_interval'], ['m15', 'm60', 'm360', 'm1440'], 'm60'), 1);
    $sig = substr(sha1($s['ip_key'] . '|' . $s['ip_v6'] . '|' . $s['ip_ptr']), 0, 10);
    $key = preg_match('/^[A-Za-z0-9-]{1,64}$/', $s['ip_key']) ? $s['ip_key'] : '';
    if (is_file($cache)) {
        $old = @json_decode((string)@file_get_contents($cache), true);
        $age = time() - (int)@filemtime($cache);
        $found = is_array($old) ? array_filter([$old['v4'] ?? null, $old['v6'] ?? null]) : [];
        if (!$found) {
            $life = 150;
        } elseif (in_array(null, array_column($found, 'proxy'), true)) {
            $life = min($life, 1800);
        }
        if (is_array($old) && ($old['ver'] ?? 0) === 4 && ($old['sig'] ?? '') === $sig && ($age < 60 || (!$refresh && $age < $life - 30))) {
            echo json_encode($old, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
            return;
        }
    }
    $out = ['ver' => 4, 'sig' => $sig, 'checked' => time(), 'source' => 'proxycheck.io', 'v4' => null, 'v6' => null, 'v6off' => $s['ip_v6'] !== '1'];
    $probe = [
        'v4' => [['https://api.ipify.org?format=json', CURL_IPRESOLVE_V4], ['https://api64.ipify.org?format=json', CURL_IPRESOLVE_V4]],
        'v6' => [['https://api6.ipify.org?format=json', CURL_IPRESOLVE_V6], ['https://api64.ipify.org?format=json', CURL_IPRESOLVE_V6]],
    ];
    if ($out['v6off']) {
        unset($probe['v6']);
    }
    $ips = [];
    foreach ($probe as $k => $urls) {
        foreach ($urls as $u) {
            $body = jb_fetch_ip($u[0], $u[1]);
            $j = $body !== null ? @json_decode($body, true) : null;
            $cand = is_array($j) ? trim((string)($j['ip'] ?? '')) : '';
            if (filter_var($cand, FILTER_VALIDATE_IP, $k === 'v4' ? FILTER_FLAG_IPV4 : FILTER_FLAG_IPV6)) {
                $ips[$k] = $cand;
                break;
            }
        }
    }
    foreach ($ips as $k => $ip) {
        $body = jb_fetch_ip('https://proxycheck.io/v2/' . rawurlencode($ip) . '?vpn=1&asn=1&risk=2' . ($key !== '' ? '&key=' . rawurlencode($key) : ''), CURL_IPRESOLVE_WHATEVER);
        $j = $body !== null ? @json_decode($body, true) : null;
        $d = is_array($j) && is_array($j[$ip] ?? null) ? $j[$ip] : null;
        if (is_array($j) && ($j['status'] ?? '') !== 'ok' && !$d) {
            $out['note'] = substr((string)($j['message'] ?? ''), 0, 200);
        }
        $out[$k] = jb_ipinfo($ip, $d);
        $ptr = $s['ip_ptr'] === '1' ? jb_ptr($ip) : '';
        if ($ptr !== '') {
            $out[$k]['host'] = $ptr;
        }
    }
    @file_put_contents($cache, json_encode($out, JSON_INVALID_UTF8_SUBSTITUTE));
    echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
}

$action = $argv[1] ?? 'apply';
if ($action === 'release') {
    jb_release();
} elseif ($action === 'ipcheck') {
    jb_ipcheck(($argv[2] ?? '') === 'refresh');
} elseif ($action === 'status') {
    if (is_dir(JB_DIR)) {
        jb_status();
    }
} else {
    jb_apply();
}

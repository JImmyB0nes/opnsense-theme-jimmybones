<?php

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function jb_ip_in($ip, $net, $bits)
{
    $a = @inet_pton($ip);
    $b = @inet_pton($net);
    if ($a === false || $b === false || strlen($a) !== strlen($b)) {
        return false;
    }
    $bits = max(0, min((int)$bits, strlen($a) * 8));
    $bytes = intdiv($bits, 8);
    if ($bytes > 0 && substr($a, 0, $bytes) !== substr($b, 0, $bytes)) {
        return false;
    }
    $rest = $bits % 8;
    if ($rest === 0) {
        return true;
    }
    $mask = (0xff << (8 - $rest)) & 0xff;
    return (ord($a[$bytes]) & $mask) === (ord($b[$bytes]) & $mask);
}

function jb_none()
{
    http_response_code(204);
    exit;
}

$data = @json_decode((string)@file_get_contents('/var/run/jimmybones-status.json'), true);
if (!is_array($data) || empty($data['status']) || !is_array($data['status'])) {
    jb_none();
}

if (!empty($data['lanonly'])) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? (string)$_SERVER['REMOTE_ADDR'] : '';
    if (preg_match('/^::ffff:(\d{1,3}(\.\d{1,3}){3})$/i', $ip, $m)) {
        $ip = $m[1];
    }
    $ok = false;
    foreach (isset($data['nets']) && is_array($data['nets']) ? $data['nets'] : [] as $net) {
        if (is_array($net) && count($net) === 2 && jb_ip_in($ip, (string)$net[0], $net[1])) {
            $ok = true;
            break;
        }
    }
    if (!$ok) {
        jb_none();
    }
}

echo json_encode($data['status']);

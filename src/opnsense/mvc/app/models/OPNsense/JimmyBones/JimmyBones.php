<?php

namespace OPNsense\JimmyBones;

use OPNsense\Base\BaseModel;
use OPNsense\Base\Messages\Message;

class JimmyBones extends BaseModel
{
    const MAX_IMAGE_BYTES = 262144;

    public static function checkImage($value)
    {
        if ($value === '') {
            return null;
        }
        if (!preg_match('/^data:image\/(png|jpeg|webp|gif);base64,(.+)$/s', $value, $m)) {
            return gettext('Only PNG, JPG, WebP or GIF images are allowed.');
        }
        $raw = base64_decode($m[2], true);
        if ($raw === false) {
            return gettext('The image file is corrupt.');
        }
        if (strlen($raw) > self::MAX_IMAGE_BYTES) {
            return sprintf(gettext('The image is too large (max. %d KB).'), self::MAX_IMAGE_BYTES / 1024);
        }
        $info = @getimagesizefromstring($raw);
        $ok = [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_GIF];
        if (defined('IMAGETYPE_WEBP')) {
            $ok[] = IMAGETYPE_WEBP;
        }
        if ($info === false || !in_array($info[2], $ok, true)) {
            return gettext('The file is not a valid image.');
        }
        return null;
    }

    public static function uptimeHost($v)
    {
        return (bool)preg_match('/^(?=.{1,253}$)([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)*[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/', $v);
    }

    public static function uptimeTarget($v)
    {
        $v = (string)$v;
        $host = trim((string)parse_url($v, PHP_URL_HOST), '[]');
        if (strlen($v) <= 200 && preg_match('#^https?://[^\s]+$#i', $v) && filter_var($v, FILTER_VALIDATE_URL) &&
                (self::uptimeHost($host) || filter_var($host, FILTER_VALIDATE_IP))) {
            return ['kind' => 'http', 'url' => $v];
        }
        if (preg_match('/^\[([0-9A-Fa-f:.]+)\]:(\d{1,5})$/', $v, $m) && filter_var($m[1], FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) && $m[2] >= 1 && $m[2] <= 65535) {
            return ['kind' => 'tcp', 'host' => $m[1], 'port' => (int)$m[2]];
        }
        if (preg_match('/^([A-Za-z0-9.-]+):(\d{1,5})$/', $v, $m) && self::uptimeHost($m[1]) && $m[2] >= 1 && $m[2] <= 65535) {
            return ['kind' => 'tcp', 'host' => $m[1], 'port' => (int)$m[2]];
        }
        if (filter_var($v, FILTER_VALIDATE_IP) || self::uptimeHost($v)) {
            return ['kind' => 'ping', 'host' => $v];
        }
        return null;
    }

    public function performValidation($validateFullModel = false)
    {
        $messages = parent::performValidation($validateFullModel);
        if ((string)$this->sched_dark_start !== '' && (string)$this->sched_dark_start === (string)$this->sched_dark_end &&
                ($validateFullModel || $this->sched_dark_start->isFieldChanged() || $this->sched_dark_end->isFieldChanged())) {
            $messages->appendMessage(new Message(gettext('Dark mode start and light mode start must be different times.'), $this->sched_dark_end->__reference));
        }
        if ((string)$this->accent === 'custom' && (string)$this->accentcolor === '' &&
                ($validateFullModel || $this->accent->isFieldChanged() || $this->accentcolor->isFieldChanged())) {
            $messages->appendMessage(new Message(gettext('Please choose a custom colour.'), $this->accentcolor->__reference));
        }
        if ((string)$this->ip_interval === 'm15' && (string)$this->ip_key === '' &&
                ($validateFullModel || $this->ip_interval->isFieldChanged() || $this->ip_key->isFieldChanged())) {
            $messages->appendMessage(new Message(gettext('Checking every 15 minutes needs a proxycheck.io API key, because the free limit is 100 lookups per day.'), $this->ip_interval->__reference));
        }
        if ($validateFullModel || $this->up_targets->isFieldChanged()) {
            $count = 0;
            foreach (preg_split('/\r?\n/', (string)$this->up_targets) as $no => $line) {
                $line = trim($line);
                if ($line === '' || $line[0] === '#') {
                    continue;
                }
                $parts = preg_split('/\s+/', $line);
                if (self::uptimeTarget(end($parts)) === null) {
                    $messages->appendMessage(new Message(sprintf(gettext('Line %d: "%s" is not an address, host name, host:port or web address.'), $no + 1, end($parts)), $this->up_targets->__reference));
                    break;
                }
                $count++;
            }
            if ($count > 20) {
                $messages->appendMessage(new Message(gettext('Up to 20 targets are possible.'), $this->up_targets->__reference));
            }
        }
        $to = preg_split('/[\s,;]+/', (string)$this->rep_to, -1, PREG_SPLIT_NO_EMPTY);
        if ($validateFullModel || $this->rep_to->isFieldChanged()) {
            foreach ($to as $address) {
                if (!preg_match('/^[a-z0-9._%+-]+@[a-z0-9.-]+$/i', $address)) {
                    $messages->appendMessage(new Message(sprintf(gettext('"%s" is not an e-mail address.'), $address), $this->rep_to->__reference));
                    break;
                }
            }
            if (count($to) > 10) {
                $messages->appendMessage(new Message(gettext('Up to 10 recipients are possible.'), $this->rep_to->__reference));
            }
        }
        if ((string)$this->rep_mail === '1' && ($validateFullModel || $this->rep_mail->isFieldChanged() || $this->rep_to->isFieldChanged() || $this->rep_server->isFieldChanged())) {
            if (!$to) {
                $messages->appendMessage(new Message(gettext('Please enter at least one recipient.'), $this->rep_to->__reference));
            }
            if ((string)$this->rep_server === '') {
                $messages->appendMessage(new Message(gettext('Please enter the mail server.'), $this->rep_server->__reference));
            }
        }
        foreach (['logo', 'logolight', 'icon'] as $field) {
            $node = $this->$field;
            if (!$validateFullModel && !$node->isFieldChanged()) {
                continue;
            }
            $err = self::checkImage((string)$node);
            if ($err !== null) {
                $messages->appendMessage(new Message($err, $node->__reference));
            }
        }
        return $messages;
    }
}

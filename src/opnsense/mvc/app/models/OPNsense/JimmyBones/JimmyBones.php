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

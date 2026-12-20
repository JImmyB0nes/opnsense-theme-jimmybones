<?php

namespace OPNsense\JimmyBones\Api;

use OPNsense\Base\ApiMutableModelControllerBase;
use OPNsense\Core\Backend;

class SettingsController extends ApiMutableModelControllerBase
{
    protected static $internalModelClass = '\OPNsense\JimmyBones\JimmyBones';
    protected static $internalModelName = 'jimmybones';

    public function reconfigureAction()
    {
        if (!$this->request->isPost()) {
            return ['status' => 'failed'];
        }
        $backend = new Backend();
        $out = trim($backend->configdRun('jimmybones apply'));
        $backend->configdRun('cron restart');
        return ['status' => (strpos($out, 'OK') !== false) ? 'ok' : 'failed', 'message' => $out];
    }

    public function releaseAction()
    {
        $data = json_decode(trim((new Backend())->configdRun('jimmybones release')), true);
        return is_array($data) ? $data : ['latest' => '', 'installed' => '', 'update' => false];
    }
}

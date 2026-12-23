<?php

namespace OPNsense\JimmyBones\Api;

use OPNsense\Base\ApiControllerBase;
use OPNsense\Core\Backend;

class DeviceController extends ApiControllerBase
{
    private function details($args)
    {
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones details', array_pad($args, 3, ''))), true);
        return is_array($data) ? $data : ['error' => 'backend'];
    }

    private function isMac($value)
    {
        return preg_match('/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/', $value) === 1;
    }

    public function listAction()
    {
        return $this->details(['devices']);
    }

    public function infoAction()
    {
        $key = strtolower((string)$this->request->get('id'));
        if (!$this->isMac($key) && filter_var($key, FILTER_VALIDATE_IP) === false) {
            return ['error' => 'unknown device'];
        }
        return $this->details(['device', $key]);
    }

    public function renameAction()
    {
        if (!$this->request->isPost()) {
            return ['status' => 'failed'];
        }
        $this->throwReadOnly();
        $mac = strtolower((string)$this->request->getPost('mac', null, ''));
        $label = (string)$this->request->getPost('label', null, '');
        if (!$this->isMac($mac) || strlen($label) > 400) {
            return ['status' => 'failed'];
        }
        return $this->details(['rename', $mac, bin2hex($label)]);
    }
}

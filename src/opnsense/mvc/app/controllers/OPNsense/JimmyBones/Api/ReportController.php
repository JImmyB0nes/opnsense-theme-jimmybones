<?php

namespace OPNsense\JimmyBones\Api;

use OPNsense\Base\ApiControllerBase;
use OPNsense\Core\Backend;

class ReportController extends ApiControllerBase
{
    private function report($args)
    {
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones report', $args)), true);
        return is_array($data) ? $data : null;
    }

    public function showAction()
    {
        return $this->report(['show', $this->request->get('fresh') === '1' ? 'fresh' : '']) ?? ['error' => 'backend'];
    }

    public function sendAction()
    {
        if (!$this->request->isPost()) {
            return ['status' => 'failed', 'code' => 'other', 'detail' => ''];
        }
        $this->throwReadOnly();
        return $this->report(['send', '']) ?? ['status' => 'failed', 'code' => 'backend', 'detail' => ''];
    }
}

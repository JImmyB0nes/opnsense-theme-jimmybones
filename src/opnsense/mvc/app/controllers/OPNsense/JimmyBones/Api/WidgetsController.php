<?php

namespace OPNsense\JimmyBones\Api;

use OPNsense\Base\ApiControllerBase;
use OPNsense\Core\Backend;

class WidgetsController extends ApiControllerBase
{
    public function ipcheckAction()
    {
        $mode = $this->request->get('refresh') === '1' ? 'refresh' : 'cached';
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones ipcheck', [$mode])), true);
        return is_array($data) ? $data : ['checked' => 0, 'v4' => null, 'v6' => null];
    }

    public function geomapAction()
    {
        $data = json_decode(trim((new Backend())->configdRun('jimmybones geomap')), true);
        return is_array($data) ? $data : ['geoip' => false, 'stats' => ['rows' => 0], 'countries' => []];
    }

    public function speedtestAction()
    {
        $action = 'status';
        if ($this->request->isPost() && $this->request->getPost('run') === '1') {
            $action = 'run';
        }
        $server = preg_replace('/\D/', '', (string)$this->request->getPost('server', null, ''));
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones speedtest', [$action, $server])), true);
        return is_array($data) ? $data : ['installed' => false, 'running' => false, 'history' => [], 'error' => 'backend'];
    }
}

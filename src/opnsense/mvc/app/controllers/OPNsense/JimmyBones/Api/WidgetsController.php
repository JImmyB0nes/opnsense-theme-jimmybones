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

    private function monitor($kind, $arg = '')
    {
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones monitor', [$kind, $arg])), true);
        return is_array($data) ? $data : ['error' => 'backend'];
    }

    public function uptimeAction()
    {
        return $this->monitor('uptime');
    }

    public function devicesAction()
    {
        if ($this->request->isPost()) {
            $mac = strtolower((string)$this->request->getPost('ack', null, ''));
            if ($mac === 'all' || preg_match('/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/', $mac)) {
                return $this->monitor('ack', $mac);
            }
        }
        return $this->monitor('devices');
    }

    public function outagesAction()
    {
        return $this->monitor('outages');
    }

    private function insight($kind, $arg = '')
    {
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones insight', [$kind, $arg])), true);
        return is_array($data) ? $data : ['error' => 'backend'];
    }

    public function usageAction()
    {
        $range = (string)$this->request->get('range');
        return $this->insight('usage', in_array($range, ['today', 'week', 'month'], true) ? $range : 'today');
    }

    public function threatsAction()
    {
        return $this->insight('threats');
    }

    private function details($kind, $arg = '')
    {
        $data = json_decode(trim((new Backend())->configdpRun('jimmybones details', [$kind, $arg, ''])), true);
        return is_array($data) ? $data : ['error' => 'backend'];
    }

    public function dnsAction()
    {
        $range = (string)$this->request->get('range');
        return $this->details('dns', in_array($range, ['hour', 'day', 'week'], true) ? $range : 'day');
    }

    public function dhcpAction()
    {
        return $this->details('dhcp');
    }

    public function disksAction()
    {
        return $this->details('disks');
    }

    public function backupAction()
    {
        return $this->details($this->request->isPost() && $this->request->getPost('done') === '1' ? 'backupmark' : 'backup');
    }
}

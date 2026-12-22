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
}

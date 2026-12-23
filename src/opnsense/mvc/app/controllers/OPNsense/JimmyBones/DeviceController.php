<?php

namespace OPNsense\JimmyBones;

class DeviceController extends \OPNsense\Base\IndexController
{
    public function indexAction()
    {
        $this->view->pick('OPNsense/JimmyBones/device');
    }
}

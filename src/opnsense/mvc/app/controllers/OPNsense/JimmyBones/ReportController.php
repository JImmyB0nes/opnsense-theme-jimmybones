<?php

namespace OPNsense\JimmyBones;

class ReportController extends \OPNsense\Base\IndexController
{
    public function indexAction()
    {
        $this->view->pick('OPNsense/JimmyBones/report');
    }
}

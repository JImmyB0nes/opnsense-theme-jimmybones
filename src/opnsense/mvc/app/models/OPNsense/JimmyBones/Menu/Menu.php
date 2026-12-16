<?php

namespace OPNsense\JimmyBones\Menu;

use OPNsense\Base\Menu\MenuContainer;
use OPNsense\Core\Config;

class Menu extends MenuContainer
{
    public function collect()
    {
        try {
            $config = Config::getInstance()->object();
            $theme = '';
            if (!empty($config->theme)) {
                $theme = (string)$config->theme;
            } elseif (!empty($config->system->theme)) {
                $theme = (string)$config->system->theme;
            }
            if (strpos($theme, 'JimmyBones') !== 0) {
                return;
            }

            if (isset($config->OPNsense->JimmyBones->rulesmenu) &&
                (string)$config->OPNsense->JimmyBones->rulesmenu === '0') {
                return;
            }

            if (file_exists('/usr/local/www/firewall_rules.php')) {
                return;
            }

            $items = ['__floating' => gettext('Floating')];
            $ifaces = [];
            if (isset($config->interfaces) && $config->interfaces->count() > 0) {
                foreach ($config->interfaces->children() as $key => $node) {
                    if (isset($node->enable) && (string)$node->if != 'lo0') {
                        $ifaces[$key] = !empty((string)$node->descr) ? (string)$node->descr : strtoupper($key);
                    }
                }
            }
            natcasesort($ifaces);
            $items = $items + $ifaces;
            $items['__any'] = gettext('All rules');

            $rule = $this->appendItem('Firewall', 'Rule', ['url' => '']);
            if ($rule === null) {
                return;
            }

            $this->appendItem('Firewall.Rule', 'FilterRef', ['visibility' => 'delete']);

            $order = 1;
            foreach ($items as $key => $descr) {
                $this->appendItem('Firewall.Rule', $key, [
                    'url' => '/ui/firewall/filter#interface=' . $key,
                    'visibility' => 'all',
                    'fixedname' => $descr,
                    'order' => $order++,
                ]);
            }
        } catch (\Throwable $e) {
            return;
        }
    }
}

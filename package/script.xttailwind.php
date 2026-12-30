<?php

/*
 * @package     XT Tailwind for Joomla
 *
 * @author      Extly, CB. <team@extly.com>
 * @copyright   Copyright (c)2012-2026 Extly, CB. All rights reserved.
 * @license     https://www.gnu.org/licenses/gpl-3.0.html  GNU/GPLv3
 *
 * @see         https://www.extly.com
 */

defined('_JEXEC') || exit;

use Joomla\CMS\Installer\InstallerAdapter;
use Joomla\CMS\Installer\InstallerScriptInterface;
use Joomla\CMS\Installer\InstallerScriptTrait;
use Joomla\CMS\Log\Log;
use Joomla\CMS\Version;

/**
 * Joomla 6 installer script for the XT Tailwind template package.
 *
 * Fresh installs only: minimum PHP 8.3, minimum Joomla 6.0, no upper bound.
 */
return new class implements InstallerScriptInterface {
    use InstallerScriptTrait;

    public static function isSupported(string $phpVersion, string $joomlaVersion): bool
    {
        return version_compare($phpVersion, '8.3', '>=')
            && version_compare($joomlaVersion, '6.0', '>=');
    }

    public function preflight(string $type, InstallerAdapter $adapter): bool
    {
        $this->extension = $adapter->getName();
        $this->minimumPhp = '8.3';
        $this->minimumJoomla = '6.0';

        $phpVersion = \PHP_VERSION;
        $joomlaVersion = Version::MAJOR_VERSION.'.'.Version::MINOR_VERSION.'.'.Version::PATCH_VERSION;

        if (!self::isSupported($phpVersion, $joomlaVersion)) {
            Log::add(
                sprintf('XT Tailwind requires PHP %s+ and Joomla %s+ (detected PHP %s, Joomla %s).', $this->minimumPhp, $this->minimumJoomla, $phpVersion, $joomlaVersion),
                Log::WARNING,
                'jerror'
            );

            return false;
        }

        return true;
    }
};

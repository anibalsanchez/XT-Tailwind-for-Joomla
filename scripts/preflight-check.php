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

namespace Joomla\CMS\Installer {
    class InstallerAdapter
    {
        public function getName(): string
        {
            return 'pkg_xttailwind';
        }
    }

    interface InstallerScriptInterface
    {
        public function install(InstallerAdapter $adapter): bool;

        public function update(InstallerAdapter $adapter): bool;

        public function uninstall(InstallerAdapter $adapter): bool;

        public function preflight(string $type, InstallerAdapter $adapter): bool;

        public function postflight(string $type, InstallerAdapter $adapter): bool;
    }

    trait InstallerScriptTrait
    {
        protected string $extension;
        protected string $minimumPhp;
        protected string $minimumJoomla;

        public function install(InstallerAdapter $adapter): bool
        {
            return true;
        }

        public function update(InstallerAdapter $adapter): bool
        {
            return true;
        }

        public function uninstall(InstallerAdapter $adapter): bool
        {
            return true;
        }

        public function preflight(string $type, InstallerAdapter $adapter): bool
        {
            return true;
        }

        public function postflight(string $type, InstallerAdapter $adapter): bool
        {
            return true;
        }
    }
}

namespace Joomla\CMS {
    final class Version
    {
        public const int MAJOR_VERSION = 6;
        public const int MINOR_VERSION = 2;
        public const int PATCH_VERSION = 2;
    }
}

namespace Joomla\CMS\Log {
    class Log
    {
        public const WARNING = 'warning';
        public static array $messages = [];

        public static function add(string $message, $priority = null, $category = null): void
        {
            self::$messages[] = $message;
        }
    }
}

namespace {
    define('_JEXEC', true);
    $installer = require __DIR__.'/../package/script.xttailwind.php';
    if (!is_object($installer)) {
        fwrite(\STDERR, "Installer script did not return an object\n");
        exit(1);
    }

    $adapter = new Joomla\CMS\Installer\InstallerAdapter();
    if (!$installer->preflight('install', $adapter)) {
        fwrite(\STDERR, "Positive preflight unexpectedly failed\n");
        exit(1);
    }

    if (!$installer::isSupported('8.3.0', '6.0.0') || $installer::isSupported('8.2.0', '6.2.2') || $installer::isSupported('8.3.0', '5.4.0') || !$installer::isSupported(\PHP_VERSION, '6.2.2')) {
        fwrite(\STDERR, "Preflight compatibility boundary check failed\n");
        exit(1);
    }

    echo 'preflight-check: positive Joomla 6.2.2 / PHP '.\PHP_VERSION." accepted; negative PHP 8.2 and Joomla 5.4 boundaries rejected\n";
}

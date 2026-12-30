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

use Rector\Config\RectorConfig;
use Utils\Rector\Rector\LegacyCallToJClassToJModernRector;

require_once __DIR__.'/build/rector/LegacyCallToJClassToJModernRector.php';

return RectorConfig::configure()
    ->withPaths([
        __DIR__.'/build/templates',
        __DIR__.'/package',
        __DIR__.'/scripts',
        __DIR__.'/template',
    ])
    ->withSkip([
        '*/build/rector/*',
        '*/vendor/*',
        '*/node_modules/*',
        '*/template/media/*',
        '*Legacy*',
    ])
    // v10 package gate is PHP >= 8.3; runtime is PHP 8.4
    ->withPhpSets(php83: true)
    ->withRules([
        LegacyCallToJClassToJModernRector::class,
    ]);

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

$header = <<<'EOF'
    @package     XT Tailwind for Joomla

    @author      Extly, CB. <team@extly.com>
    @copyright   Copyright (c)2012-2026 Extly, CB. All rights reserved.
    @license     https://www.gnu.org/licenses/gpl-3.0.html  GNU/GPLv3

    @see         https://www.extly.com
    EOF;

return (new PhpCsFixer\Config())
    ->setParallelConfig(PhpCsFixer\Runner\Parallel\ParallelConfigFactory::detect())
    ->setRules([
        // Based on the Symfony 8.3 ruleset:
        // https://github.com/symfony/symfony/blob/8.3/.php-cs-fixer.dist.php
        //
        // Lowest PHP version in the package manifest is 8.3 -> @PHP8x3Migration.
        '@PHP8x3Migration' => true,
        '@PHP8x3Migration:risky' => true,
        '@Symfony' => true,
        '@Symfony:risky' => true,
        'header_comment' => ['header' => $header],

        // Project overrides
        'static_lambda' => false,
        'protected_to_private' => false,
        'nullable_type_declaration_for_default_null_value' => ['use_nullable_type_declaration' => false],
        'phpdoc_to_comment' => false, // preserve docblocks on Joomla/Cassiopeia code

        // Custom - Ordered Class Elements
        'ordered_class_elements' => ['order' => ['use_trait', 'constant_public', 'constant_protected', 'constant_private', 'property_public', 'property_protected', 'property_private', 'construct', 'destruct', 'magic', 'phpunit', 'method_public', 'method_protected', 'method_private']],

        // Custom - Disable PSR0 (Joomla template/override structure is not PSR-4 clean)
        'psr_autoloading' => false,
    ])
    ->setRiskyAllowed(true)
    ->setFinder(
        (new PhpCsFixer\Finder())
            ->in([
                __DIR__.'/build/templates',
                __DIR__.'/package',
                __DIR__.'/scripts',
            ])
            ->append([__FILE__, __DIR__.'/rector.php'])
            ->notPath('#/Fixtures/#')
            ->exclude([
                'vendor',
                'node_modules',
                'media',
            ])
            // Template/HTML overrides retain Joomla/Cassiopeia GPL headers.
            // ->in() above deliberately excludes template/.
            ->notName('#\.original\.php$#')
    )
    ->setCacheFile('.php-cs-fixer.cache');

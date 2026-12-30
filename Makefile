# XT Tailwind for Joomla — project commands
# Usage: make <target> · `make` shows help
SHELL := /bin/bash
.DEFAULT_GOAL := help

PHP ?= php
NPM ?= npm
PHP_CS_FIXER ?= php-cs-fixer
RECTOR ?= rector

.PHONY: help ## Show this help
help: ## (default target)
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

## ---------------------------------------------------------------
## Build & release
## ---------------------------------------------------------------

.PHONY: install
install: ## Install Node 24 dependencies from the registry
	# --bin-links=false avoids npm .bin symlinks; scripts invoke package paths directly.
	$(NPM) install --no-audit --no-fund --bin-links=false

.PHONY: build
build: ## Full build: Tailwind CSS + rendered manifests + v10 release zip
	$(NPM) run build

.PHONY: release
release: build ## Alias for build

.PHONY: build-css
build-css: ## Build only the Tailwind CSS 4.3 stylesheets
	$(NPM) run build:css

## ---------------------------------------------------------------
## Quality gates
## ---------------------------------------------------------------

.PHONY: verify
verify: ## Run all local build gates (source scan, manifests, archive, coverage, php -l, preflight)
	$(NPM) run verify

.PHONY: test
test: verify ## Alias for verify (no PHPUnit/browser suite exists)

.PHONY: coverage
coverage: ## Check class-contract.md against generated template/media/css/template.css
	$(NPM) run coverage

.PHONY: preflight-check
preflight-check: ## Run simulated installer preflight positive/negative check
	$(PHP) scripts/preflight-check.php

.PHONY: cs-check
cs-check: ## php-cs-fixer --dry-run over configured PHP files
	$(PHP_CS_FIXER) fix --dry-run

.PHONY: cs-fix
cs-fix: ## Apply php-cs-fixer formatting/headers
	$(PHP_CS_FIXER) fix

.PHONY: rector
rector: ## Rector --dry-run with the project rector.php config
	$(RECTOR) process --dry-run --no-progress-bar

.PHONY: rector-apply
rector-apply: ## Apply Rector transformations
	$(RECTOR) process --no-progress-bar

.PHONY: lint
lint: ## php -l over template, package, build/templates and script PHP files
	@find template package build/templates scripts -name '*.php' -print0 | xargs -0 -n1 $(PHP) -l > /dev/null && echo "lint OK"

## ---------------------------------------------------------------
## Environment & cleanup
## ---------------------------------------------------------------

.PHONY: check-runtime
check-runtime: ## Verify Node 24 LTS and PHP 8.3+ runtime
	@node -e 'const v = process.versions.node.split(".").map(Number); if (v[0] !== 24) { console.error("Node 24 required, got " + process.version); process.exit(1); } console.log("Node " + process.version + " OK");'
	@$(PHP) -r 'if (version_compare(PHP_VERSION, "8.3.0", "<")) { fwrite(STDERR, "PHP 8.3+ required, got " . PHP_VERSION . "\n"); exit(1); } echo "PHP " . PHP_VERSION . " OK\n";'

.PHONY: clean
clean: ## Remove generated release zip/staging and generated template CSS
	rm -rf build/release template/media/css

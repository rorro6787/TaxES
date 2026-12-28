.PHONY: help install dev build preview lint format typecheck test ci clean version release-dry-run release-stamp branch docs-install docs-serve docs-build

SHELL := /bin/bash
export PATH := /opt/homebrew/bin:$(PATH)

BUMP   ?= minor
AUTHOR ?=

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies via npm
	npm ci

dev: ## Launch web development server (Vite)
	npm run dev

build: ## Build static SPA into dist/
	npm run build

preview: ## Preview production build locally
	npm run preview

lint: ## Run ESLint and Prettier checks
	npm run lint
	npm run format:check

format: ## Format source files with ESLint and Prettier
	npm run lint:fix
	npm run format

typecheck: ## Run TypeScript typecheck without emitting output
	npm run typecheck

test: ## Run unit tests (Vitest)
	npm run test

ci: lint typecheck test build ## Run CI quality gates (lint + typecheck + unit tests + build)

clean: ## Clean build and docs artifacts
	rm -rf dist site

version: ## Show current version from version.txt
	@cat version.txt

release-dry-run: ## Preview release stamp without modifying files
	@node scripts/release_stamp.cjs --dry-run --bump $(BUMP) $(if $(AUTHOR),--author $(AUTHOR),)

release-stamp: ## Stamp changelog and bump version across version.txt & package.json
	@node scripts/release_stamp.cjs --bump $(BUMP) $(if $(AUTHOR),--author $(AUTHOR),)

docs-install: ## Install MkDocs Material dependencies for local docs preview
	python3 -m pip install -r docs/requirements.txt

docs-serve: ## Serve MkDocs usability documentation locally
	mkdocs serve

docs-build: ## Build static MkDocs documentation in strict mode
	mkdocs build --strict --site-dir site

branch: ## Create a new branch with the correct version prefix
	@echo ""; \
	echo "Select version bump type for this branch:"; \
	echo "  1) minor  (default — new feature / regional law update, X.Y+1.0)"; \
	echo "  2) patch  (bugfix / fiscal errata / hotfix, X.Y.Z+1)"; \
	echo "  3) major  (new fiscal year / breaking change, X+1.0.0)"; \
	echo ""; \
	printf "Choice [1]: "; \
	read CHOICE; \
	case "$${CHOICE:-1}" in \
		1) PREFIX="feat" ;; \
		2) PREFIX="fix" ;; \
		3) PREFIX="major" ;; \
		*) echo "Invalid choice"; exit 1 ;; \
	esac; \
	echo ""; \
	printf "Branch name (e.g. irpf-madrid-2027): "; \
	read NAME; \
	if [ -z "$$NAME" ]; then \
		echo "ERROR: branch name cannot be empty"; \
		exit 1; \
	fi; \
	BRANCH="$$PREFIX/$$NAME"; \
	echo ""; \
	echo "Creating branch: $$BRANCH"; \
	git checkout -b "$$BRANCH"; \
	echo ""; \
	echo "✅ Branch '$$BRANCH' created."; \
	echo "📝 Remember to add your changes to CHANGELOG.md under ## [Unreleased]"

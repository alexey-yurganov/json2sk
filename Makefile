SHELL := /bin/bash
.ONESHELL:
.PHONY: help demo-api demo-generate demo-build demo-dev demo-clean \
        demo-wizard-api demo-wizard-generate demo-wizard-build demo-wizard-dev demo-wizard-clean

NVM_SH := $(or $(NVM_DIR),$(HOME)/.nvm)/nvm.sh
HAVE_NVM := $(shell [ -f "$(NVM_SH)" ] && echo yes || echo no)
NODE_OK := $(shell node -e "process.exit(process.versions.node.split('.')[0]>=24?0:1)" && echo yes)

ifeq ($(NODE_OK),yes)
  NVM_RUN :=
else ifeq ($(HAVE_NVM),yes)
  NVM_RUN := . "$(NVM_SH)" && nvm exec 24.13.0 --
else
  $(error Node >= 24 required. Run: curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.2/install.sh | bash && nvm install 24.13.0)
endif

help:
	@echo 'json2sk — SvelteKit 2 + Svelte 5 App Generator'
	@echo ''
	@echo '── Notes Demo ──'
	@echo '  make demo-api        Start mock API server (port 8080)'
	@echo '  make demo-generate   Generate the Notes example app'
	@echo '  make demo-build      Generate + npm install + build'
	@echo '  make demo-dev        Start dev server (http://localhost:5173)'
	@echo '  make demo-clean      Remove generated Notes example app'
	@echo ''
	@echo '  Quick start:'
	@echo '    Terminal 1:  make demo-api'
	@echo '    Terminal 2:  make demo-generate  (first time only)'
	@echo '    Terminal 2:  make demo-dev'
	@echo ''
	@echo '── Wizard Demo ──'
	@echo '  make demo-wizard-api        Start wizard mock API (port 8081)'
	@echo '  make demo-wizard-generate   Generate the Wizard example app'
	@echo '  make demo-wizard-build      Generate + npm install + build'
	@echo '  make demo-wizard-dev        Start dev server (http://localhost:5174)'
	@echo '  make demo-wizard-clean      Remove generated Wizard example app'
	@echo ''
	@echo '  Quick start:'
	@echo '    Terminal 1:  make demo-wizard-api'
	@echo '    Terminal 2:  make demo-wizard-generate  (first time only)'
	@echo '    Terminal 2:  make demo-wizard-dev'

demo-api:
	$(NVM_RUN) npx tsx examples/mock-server.ts

demo-generate:
	$(NVM_RUN) npx tsx src/cli.ts examples/app.json --api examples/openapi.yaml --output ./example-app --force

demo-build:
	$(NVM_RUN) npx tsx src/cli.ts examples/app.json --api examples/openapi.yaml --output ./example-app --force
	$(NVM_RUN) bash -c 'cd example-app && npm install --include=optional && npx svelte-kit sync && npm run build'

demo-dev:
	$(NVM_RUN) bash -c 'cd example-app && npm run dev'

demo-clean:
	rm -rf ./example-app
	@echo 'Removed ./example-app'

demo-wizard-api:
	$(NVM_RUN) npx tsx examples/mock-server-wizard.ts

demo-wizard-generate:
	$(NVM_RUN) npx tsx src/cli.ts examples/app-wizard.json --api examples/openapi-wizard.yaml --output ./example-wizard-app --force

demo-wizard-build:
	$(NVM_RUN) npx tsx src/cli.ts examples/app-wizard.json --api examples/openapi-wizard.yaml --output ./example-wizard-app --force
	$(NVM_RUN) bash -c 'cd example-wizard-app && npm install --include=optional && npx svelte-kit sync && npm run build'

demo-wizard-dev:
	$(NVM_RUN) bash -c 'cd example-wizard-app && npm run dev -- --port 5174'

demo-wizard-clean:
	rm -rf ./example-wizard-app
	@echo 'Removed ./example-wizard-app'

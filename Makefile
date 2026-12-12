PREFIX ?= /usr
DESTDIR ?=
MODS_DIR ?= vendor
VERSION := $(shell tr -d '[:space:]' < VERSION)
SHARE := $(DESTDIR)$(PREFIX)/share/kaku-herdr

.PHONY: all fetch-mods install lint test check clean

all:
	@printf 'kaku-herdr %s — targets: fetch-mods, install, lint, test, check\n' "$(VERSION)"

fetch-mods: ## Descarga en vendor/ los 4 forks pinneados en mods.lock.json (solo desarrollo local)
	@set -euo pipefail; \
	mkdir -p vendor; \
	for name in herdr-inbox herdr-mentions herdr-chats herdr-pilot; do \
	  repo="$$(jq -r --arg n "$$name" '.[$$n].repo' mods.lock.json)"; \
	  rev="$$(jq -r --arg n "$$name" '.[$$n].rev' mods.lock.json)"; \
	  dir="vendor/$$name"; \
	  if [ -d "$$dir/.git" ] && [ "$$(git -C "$$dir" rev-parse HEAD 2>/dev/null || true)" = "$$rev" ]; then \
	    printf '  ok %s @ %s\n' "$$name" "$${rev:0:7}"; \
	    continue; \
	  fi; \
	  rm -rf "$$dir"; \
	  printf '  clonando %s @ %s...\n' "$$repo" "$${rev:0:7}"; \
	  git init -q "$$dir"; \
	  git -C "$$dir" remote add origin "https://github.com/$$repo.git"; \
	  git -C "$$dir" fetch --depth 1 -q origin "$$rev"; \
	  git -C "$$dir" checkout -q FETCH_HEAD; \
	done

install: ## Instala kaku-herdr en DESTDIR/PREFIX (contrato PKGBUILD)
	@set -euo pipefail; \
	for name in herdr-inbox herdr-mentions herdr-chats herdr-pilot; do \
	  [ -d "$(MODS_DIR)/$$name" ] || { printf 'error: falta %s/%s (corre make fetch-mods o pasa MODS_DIR=...)\n' "$(MODS_DIR)" "$$name" >&2; exit 1; }; \
	done; \
	install -Dm755 bin/kaku-herdr-apply "$(DESTDIR)$(PREFIX)/bin/kaku-herdr-apply"; \
	install -Dm644 VERSION "$(SHARE)/version"; \
	install -Dm644 mods.lock.json "$(SHARE)/mods.lock.json"; \
	install -Dm644 config/keys.personal.json "$(SHARE)/config/keys.personal.json"; \
	install -Dm644 config/settings.json "$(SHARE)/config/settings.json"; \
	install -Dm644 mods/kaku-leader/mod.json "$(SHARE)/mods/kaku-leader/mod.json"; \
	install -Dm644 mods/kaku-leader/main.js "$(SHARE)/mods/kaku-leader/main.js"; \
	install -Dm755 shims/pbcopy "$(SHARE)/shims/pbcopy"; \
	install -Dm755 shims/osascript "$(SHARE)/shims/osascript"; \
	install -d "$(SHARE)/src"; \
	for name in herdr-inbox herdr-mentions herdr-chats herdr-pilot; do \
	  rsync -rlpt --no-acls --no-xattrs --chmod=a+rX,go-w --exclude .git --exclude .github --exclude node_modules "$(MODS_DIR)/$$name/" "$(SHARE)/src/$$name/"; \
	done; \
	find "$(SHARE)" -type d -exec chmod 0755 {} +; \
	install -Dm644 systemd/user/kaku-herdr-sync.path "$(DESTDIR)$(PREFIX)/lib/systemd/user/kaku-herdr-sync.path"; \
	install -Dm644 systemd/user/kaku-herdr-sync.service "$(DESTDIR)$(PREFIX)/lib/systemd/user/kaku-herdr-sync.service"; \
	install -Dm644 systemd/user/kaku-herdr-bootstrap.path "$(DESTDIR)$(PREFIX)/lib/systemd/user/kaku-herdr-bootstrap.path"; \
	install -Dm644 systemd/user/kaku-herdr-bootstrap.service "$(DESTDIR)$(PREFIX)/lib/systemd/user/kaku-herdr-bootstrap.service"; \
	install -d "$(DESTDIR)$(PREFIX)/lib/systemd/user/default.target.wants"; \
	ln -snf ../kaku-herdr-sync.path "$(DESTDIR)$(PREFIX)/lib/systemd/user/default.target.wants/kaku-herdr-sync.path"; \
	ln -snf ../kaku-herdr-bootstrap.path "$(DESTDIR)$(PREFIX)/lib/systemd/user/default.target.wants/kaku-herdr-bootstrap.path"; \
	install -Dm644 pacman/95-kaku-herdr-activate.hook "$(DESTDIR)$(PREFIX)/share/libalpm/hooks/95-kaku-herdr-activate.hook"; \
	install -Dm755 pacman/activate-user-sessions "$(DESTDIR)$(PREFIX)/lib/kaku-herdr/activate-user-sessions"

lint: ## Ejecuta shellcheck sobre todos los scripts
	shellcheck bin/kaku-herdr-apply install.sh shims/pbcopy shims/osascript pacman/activate-user-sessions tests/test-apply.sh

test: ## Ejecuta la suite de pruebas aisladas (sin tocar $HOME real)
	bash tests/test-apply.sh

check: lint test ## Valida shellcheck y pruebas aisladas

clean:
	rm -rf vendor

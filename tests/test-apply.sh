#!/usr/bin/env bash
# Pruebas aisladas para kaku-herdr-apply (no toca $HOME ni ~/.config/herdr-app reales).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/kaku-herdr-test.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0

ok()   { printf '  ✓ %s\n' "$1"; PASS=$((PASS + 1)); }
fail() { printf '  ✗ %s\n' "$1" >&2; FAIL=$((FAIL + 1)); }
assert_eq() {
  local label="$1" want="$2" got="$3"
  if [ "$want" = "$got" ]; then ok "$label"; else fail "$label (esperado='$want', obtenido='$got')"; fi
}
assert_cond() {
  local label="$1"
  shift
  if "$@"; then ok "$label"; else fail "$label"; fi
}

# Preparar fuentes de mods: usar vendor/ si existe, o ~/.local/share/herdr-mods/src, o fallar con aviso claro.
if [ -d "$ROOT_DIR/vendor/herdr-inbox" ]; then
  MODS_SRC="$ROOT_DIR/vendor"
elif [ -d "${HOME:-}/.local/share/herdr-mods/src/herdr-inbox" ]; then
  MODS_SRC="$HOME/.local/share/herdr-mods/src"
else
  echo "error: no hay mods en vendor/ ni en ~/.local/share/herdr-mods/src; corre 'make fetch-mods'" >&2
  exit 1
fi

# 1. Probar make install hacia un DESTDIR temporal (contrato PKGBUILD)
STAGE="$TMP/stage"
make -s -C "$ROOT_DIR" DESTDIR="$STAGE" PREFIX=/usr MODS_DIR="$MODS_SRC" install
assert_cond "make install instala /usr/bin/kaku-herdr-apply" test -x "$STAGE/usr/bin/kaku-herdr-apply"
assert_cond "make install instala /usr/bin/kaku-herdr-bot" test -x "$STAGE/usr/bin/kaku-herdr-bot"
assert_cond "make install NO pisa /usr/bin/hc (propiedad de herdr-core)" test ! -e "$STAGE/usr/bin/hc"
assert_cond "make install incluye src/herdr-chats/bin/hc" test -x "$STAGE/usr/share/kaku-herdr/src/herdr-chats/bin/hc"
assert_cond "make install incluye mod kaku-leader" \
  test -f "$STAGE/usr/share/kaku-herdr/mods/kaku-leader/main.js"
assert_cond "make install habilita kaku-herdr-sync.service en default.target.wants" \
  test -L "$STAGE/usr/lib/systemd/user/default.target.wants/kaku-herdr-sync.service"
assert_cond "make install NO instala kaku-herdr-sync.path (evita race mid-pacman)" \
  test ! -e "$STAGE/usr/lib/systemd/user/kaku-herdr-sync.path"
assert_cond "make install habilita kaku-herdr-bootstrap.path en default.target.wants" \
  test -L "$STAGE/usr/lib/systemd/user/default.target.wants/kaku-herdr-bootstrap.path"
assert_cond "make install instala hook ALPM 95-kaku-herdr-activate.hook" \
  test -f "$STAGE/usr/share/libalpm/hooks/95-kaku-herdr-activate.hook"
assert_cond "make install instala helper /usr/lib/kaku-herdr/activate-user-sessions" \
  test -x "$STAGE/usr/lib/kaku-herdr/activate-user-sessions"

# 2. Preparar HOME, HERDR_APP_HOME y stub de herdr-app aislados
FAKE_HOME="$TMP/home"
APP_HOME="$FAKE_HOME/.config/herdr-app"
FAKE_BIN="$TMP/bin"
mkdir -p "$APP_HOME/mods" "$APP_HOME/layouts" "$FAKE_BIN" "$FAKE_HOME/.config/fish"
# Simular mods integrados de Herdr App (los que crea la app al primer arranque)
for builtin in agents changes confirm files help machine-add menu new-menu pane peek picker prompt spaces tabs toast workspace-chrome workspace-status worktree; do
  mkdir -p "$APP_HOME/mods/$builtin"
  printf '// builtin stub\n' > "$APP_HOME/mods/$builtin/main.js"
done
printf '{"layout":"main"}\n' > "$APP_HOME/shared.json"
printf '{"zoom":1}\n' > "$APP_HOME/settings.json"
printf '# bashrc intacto\n' > "$FAKE_HOME/.bashrc"
printf '# fish intacto\n' > "$FAKE_HOME/.config/fish/config.fish"

# Stub mínimo de herdr-app para test hermético
cat > "$FAKE_BIN/herdr-app" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [ "${1:-}" = "check" ]; then
  [ -f "${2:-}/main.js" ] && exit 0 || exit 1
fi
if [ "${1:-}" = "do" ] && [ "${2:-}" = "layout.switch" ]; then
  exit 0
fi
exit 0
EOF
chmod 755 "$FAKE_BIN/herdr-app"

# Probar los atajos armonizados reales del paquete (config/keys.personal.json)
# Sin sobrescribir keys.personal.json, para validar el contrato Niri-safe completo.

# Sembrar un alias viejo de v0.2.x para probar que null lo limpia automáticamente
printf '{"layout:herdr-inbox":{"ctrl-alt-shift-h":"t3-tabs.home","ctrl-alt-k":"mod.open:pilot"}}\n' > "$APP_HOME/keys.json"

# 3. Primera ejecución de kaku-herdr-apply
HOME="$FAKE_HOME" \
PATH="$STAGE/usr/bin:$FAKE_BIN:$PATH" \
HERDR_APP_HOME="$APP_HOME" \
KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
  "$STAGE/usr/bin/kaku-herdr-apply" --skip-plannotator --no-switch-layout >/dev/null

assert_cond "instala layout herdr-inbox.json" test -f "$APP_HOME/layouts/herdr-inbox.json"
assert_cond "mods/kaku-leader enlazado por symlink" test -L "$APP_HOME/mods/kaku-leader"
assert_cond "mods/mentions enlazado por symlink" test -L "$APP_HOME/mods/mentions"
assert_cond "mods/pilot enlazado por symlink" test -L "$APP_HOME/mods/pilot"
if [ -d "$APP_HOME/mods/chats" ] && [ ! -L "$APP_HOME/mods/chats" ]; then
  ok "mods/chats es copia real (para SVGs)"
else
  fail "mods/chats debe ser copia real"
fi
assert_cond "keys.json es symlink (opt-out de omarchy-refresh-herdr-app)" test -L "$APP_HOME/keys.json"
assert_eq "global alt-space abre kaku-leader" "mod.open:kaku-leader" \
  "$(jq -r '.global["alt-space"] // ""' "$APP_HOME/keys.json")"
assert_eq "layout:herdr-inbox alt-space abre kaku-leader" "mod.open:kaku-leader" \
  "$(jq -r '.["layout:herdr-inbox"]["alt-space"] // ""' "$APP_HOME/keys.json")"
assert_eq "layout:herdr-inbox sidebar (ctrl-shift-b)" "t3-tabs.toggle-sidebar" \
  "$(jq -r '.["layout:herdr-inbox"]["ctrl-shift-b"] // ""' "$APP_HOME/keys.json")"
assert_eq "limpia alias legado de 4 teclas ctrl-alt-shift-h" "" \
  "$(jq -r '.["layout:herdr-inbox"]["ctrl-alt-shift-h"] // ""' "$APP_HOME/keys.json")"
assert_eq "limpia alias legado ctrl-alt-k (SSoT alt-space)" "" \
  "$(jq -r '.["layout:herdr-inbox"]["ctrl-alt-k"] // ""' "$APP_HOME/keys.json")"
assert_eq "mod:kaku-leader cierra con escape" "overlay.close" \
  "$(jq -r '.["mod:kaku-leader"]["escape"] // ""' "$APP_HOME/keys.json")"
assert_eq "keys.json nunca pisa ctrl-alt-delete (Niri reload)" "" \
  "$(jq -r '[.. | objects | .["ctrl-alt-delete"]? // empty] | join(",")' "$APP_HOME/keys.json")"
if [ -x "$FAKE_HOME/.local/bin/pbcopy" ] && [ -x "$FAKE_HOME/.local/bin/osascript" ]; then
  ok "instala shims pbcopy y osascript"
else
  fail "faltan shims Linux"
fi
assert_cond "enlaza shim ~/.local/bin/hc al paquete" test -L "$FAKE_HOME/.local/bin/hc"
assert_eq ".bashrc no fue modificado" "# bashrc intacto" "$(cat "$FAKE_HOME/.bashrc")"
assert_eq "config.fish no fue modificado" "# fish intacto" "$(cat "$FAKE_HOME/.config/fish/config.fish")"

# 4. Segunda ejecución: idempotencia (no debe generar respaldos nuevos)
sleep 1
BACKUPS_BEFORE="$(find "$FAKE_HOME/.local/share/kaku-herdr/backups" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l || echo 0)"
HOME="$FAKE_HOME" \
PATH="$STAGE/usr/bin:$FAKE_BIN:$PATH" \
HERDR_APP_HOME="$APP_HOME" \
KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
  "$STAGE/usr/bin/kaku-herdr-apply" --skip-plannotator --no-switch-layout >/dev/null
BACKUPS_AFTER="$(find "$FAKE_HOME/.local/share/kaku-herdr/backups" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l || echo 0)"
assert_eq "idempotencia: 2da pasada no crea respaldos" "$BACKUPS_BEFORE" "$BACKUPS_AFTER"

# 5. Modo --check
if HOME="$FAKE_HOME" \
   PATH="$STAGE/usr/bin:$FAKE_BIN:$PATH" \
   HERDR_APP_HOME="$APP_HOME" \
   KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
   "$STAGE/usr/bin/kaku-herdr-apply" --check >/dev/null; then
  ok "--check pasa en limpio"
else
  fail "--check falló"
fi

# 6. Verificar que omarchy-refresh-herdr-app preserva keys.json (symlink)
if [ -x /z/pj-omarchy/fo-omarchy/bin/omarchy-refresh-herdr-app ]; then
  out="$(OMARCHY_PATH=/z/pj-omarchy/fo-omarchy HERDR_APP_HOME="$APP_HOME" /z/pj-omarchy/fo-omarchy/bin/omarchy-refresh-herdr-app)"
  if [[ "$out" == *"Preserving symlink-managed Herdr keys"* ]] && [ -L "$APP_HOME/keys.json" ]; then
    ok "omarchy-refresh-herdr-app respeta el symlink de keys.json"
  else
    fail "omarchy-refresh-herdr-app no respetó keys.json ($out)"
  fi
fi

# 7. Probar kaku-herdr-bot (send, reply auto-enrutado por task_id, log-in, threads)
BOT_STORE="$TMP/herdr-chats-store"
MOCK_HC="$TMP/mock-hc"
MOCK_HC_LOG="$TMP/mock-hc.log"
cat >"$MOCK_HC" <<EOF
#!/usr/bin/env bash
printf '%s\n' "\$*" >>"$MOCK_HC_LOG"
if [ "\${1:-}" = "get" ] && [ "\${2:-}" = "--json" ]; then
  printf '{"address":"t42","name":"worker-test","pid":1000,"foreground":{"pid":2000,"name":"agy"},"argv":["agy"],"labels":{"where":"repos / 1"},"status":{"app":"antigravity","state":"idle"},"turn":3}\n'
  exit 0
fi
exit 0
EOF
chmod +x "$MOCK_HC"

# Enviar con HC_TERMINAL_ID activo para probar que kaku-herdr-bot lo limpia y registra como bot externo
bot_send_out="$(
  HC_TERMINAL_ID="t99" \
  KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
  HERDR_CHATS_REAL_HC="$MOCK_HC" \
  HERDR_CHATS_DIR="$BOT_STORE" \
  "$STAGE/usr/bin/kaku-herdr-bot" send t42 "revisa los tests" --bot HAL --task jh1 --json
)"
assert_eq "kaku-herdr-bot send devuelve JSON ok" "true" "$(jq -r '.ok' <<<"$bot_send_out")"
assert_cond "kaku-herdr-bot send invocó hc send con etiqueta [HAL task jh1]" \
  grep -Fq 'send t42 [HAL task jh1] revisa los tests' "$MOCK_HC_LOG"
assert_cond "kaku-herdr-bot send creó hilo hal--t42@2000 en store" \
  bash -c 'jq -e '\''.threads["hal--t42@2000"].count == 1'\'' "$1" >/dev/null' _ "$BOT_STORE/index.json"

# Responder omitiendo --bot: log-grokbot.mjs debe auto-enrutar al bot HAL por task_id=jh1
KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
HERDR_CHATS_REAL_HC="$MOCK_HC" \
HERDR_CHATS_DIR="$BOT_STORE" \
  "$STAGE/usr/bin/kaku-herdr-bot" reply --bridge t42 --task jh1 --status "done" --agent agy "Todo en verde" >/dev/null

assert_cond "kaku-herdr-bot reply auto-enrutó al hilo hal--t42@2000 (count=2)" \
  bash -c 'jq -e '\''.threads["hal--t42@2000"].count == 2'\'' "$1" >/dev/null' _ "$BOT_STORE/index.json"

# Probar log-in explícito con grokbot por defecto + threads --json
KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
HERDR_CHATS_REAL_HC="$MOCK_HC" \
HERDR_CHATS_DIR="$BOT_STORE" \
  "$STAGE/usr/bin/kaku-herdr-bot" log-in t42 "ping inicial" --task g1 >/dev/null
threads_json="$(
  KAKU_HERDR_SHARE="$STAGE/usr/share/kaku-herdr" \
  HERDR_CHATS_DIR="$BOT_STORE" \
  "$STAGE/usr/bin/kaku-herdr-bot" threads --json
)"
assert_cond "kaku-herdr-bot log-in + threads registra hilo grokbot--t42@2000" \
  bash -c 'jq -e '\''.threads["grokbot--t42@2000"].count == 1'\'' >/dev/null <<<"$1"' _ "$threads_json"

printf '\nResultado: %d ok, %d fallos\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ]

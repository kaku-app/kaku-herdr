# 革 | kaku-herdr

Fuente única de la verdad (**SSoT**) de **Herdr App** para la suite **革 | kaku** en Arch Linux: mods pinneados desde los forks en `kaku-app`, shims de Linux, atajos personales, Plannotator y aplicador por usuario (`kaku-herdr-apply`), 100% independiente de Chezmoi.

## Arquitectura

- **Empaquetado Arch (`pacman` vía `[omarchy-personal]`):** instala `/usr/bin/kaku-herdr-apply`, `/usr/share/kaku-herdr/`, unidades `systemd --user` (`kaku-herdr-sync` + `kaku-herdr-bootstrap`) y el hook ALPM `95-kaku-herdr-activate.hook`.
- **100% automático desde el primer `pacman -S kaku-herdr` (cero comandos manuales, sin Chezmoi):** el hook ALPM activa `kaku-herdr-bootstrap.path` (que aplica todo automáticamente al primer inicio de Herdr App y se detiene al crear `state.json`) y `kaku-herdr-sync.path` (que resincroniza tras cada `pacman -Syu`).
- **Sin choques con dotfiles de shells ni con `herdr-core`:** `/usr/bin/hc` sigue siendo de `herdr-core`, y el shim envoltorio de `herdr-chats` + los shims Linux se enlazan en `~/.local/bin/` (ya en `PATH`); nunca se modifican `.bashrc`, `.zshrc` ni `config.fish`.
- **Blindaje de atajos:** `keys.json` se guarda en `~/.local/share/kaku-herdr/keys.json` y se enlaza por symlink en `~/.config/herdr-app/keys.json`, activando el opt-out oficial de `omarchy-refresh-herdr-app`.

## Componentes pinneados (`mods.lock.json`)

| Componente | Fork en `kaku-app` (rama `personal`) | Cómo se instala en `~/.config/herdr-app` |
|---|---|---|
| Herdr Inbox | `kaku-app/herdr-inbox` | Layout `herdr-inbox` + mods `t3-*` (copia real para SVGs) |
| Herdr Mentions | `kaku-app/herdr-mentions` | `mods/mentions` (symlink al paquete) |
| Herdr Chats | `kaku-app/herdr-chats` | `mods/chats` (copia real) + shim `~/.local/bin/hc` |
| Herdr Pilot | `kaku-app/herdr-pilot` | `mods/pilot` (symlink) + atajos |
| Plannotator | `plannotator.ai/install.sh` | Experiencia completa por defecto (binario + skills + hooks Pi/OpenCode/Gemini) |

Cada fork sigue la convención de 2 ramas: `upstream` (sincronizada con `iurysza/*`) y `personal` (rama por defecto con adaptaciones Linux/Kaku).

## Uso

```bash
kaku-herdr-apply                    # aplica todo (mods + keys + shims + Plannotator + layout herdr-inbox)
kaku-herdr-apply --check            # solo verifica los 6 mods y keys.json
kaku-herdr-apply --skip-plannotator # sincroniza offline sin tocar Plannotator
kaku-herdr-apply --no-switch-layout # no cambia el layout activo
```

## Atajos armonizados para Linux / Niri

Ver la chuleta completa sin colisiones con Niri (`Mod`/`Super`) en [`docs/keybindings-niri.md`](docs/keybindings-niri.md). Todas las acciones de `herdr-inbox`, `pilot`, `mentions` y `chats` tienen equivalente nativo en `Ctrl+Alt+<tecla>` (y `Ctrl+Shift+B` para el sidebar).

## Desarrollo local y pruebas

```bash
make fetch-mods   # descarga en vendor/ los SHAs pinneados en mods.lock.json
make check        # shellcheck + suite de pruebas aisladas en HOME temporal
```

## Respaldo de Herdr CLI

La configuración previa de **Herdr CLI/TUI** extraída de `rf-dotfiles` se conserva en [`cli-backup/`](cli-backup/README.md) para migrarse en una fase posterior.

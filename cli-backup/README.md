# Respaldo de Herdr CLI (extraído de `rf-dotfiles`)

Este directorio conserva íntegra la configuración de **Herdr CLI/TUI** que anteriormente gestionaba `robert-flo/rf-dotfiles` vía Chezmoi. Fue retirada de `rf-dotfiles` para desacoplar por completo Herdr de Chezmoi y consolidarlo en `kaku-app/kaku-herdr`.

> **Estado:** respaldo de solo referencia para migración en una fase posterior (no se instala automáticamente en `v0.1.0`).

## Inventario de archivos respaldados

| Archivo en `cli-backup/` | Ruta original en `rf-dotfiles` | Destino original en `$HOME` |
|---|---|---|
| `config/herdr/config.toml` | `dot_config/herdr/config.toml` | `~/.config/herdr/config.toml` |
| `config/herdr/config.toml.backup` | `dot_config/herdr/config.toml.backup` | `~/.config/herdr/config.toml.backup` |
| `config/herdr/plugins/config/cloudmanic.herdr-plus/**` | `dot_config/herdr/plugins/config/cloudmanic.herdr-plus/**` | `~/.config/herdr/plugins/config/cloudmanic.herdr-plus/**` |
| `systemd/user/herdr.service` | `dot_config/systemd/user/herdr.service` | `~/.config/systemd/user/herdr.service` (habilitado en `niri.service.wants`) |
| `bin/herdr-move-workspace` | `dot_local/bin/executable_herdr-move-workspace` | `~/.local/bin/herdr-move-workspace` |
| `scripts/install-herdr-skill.sh.tmpl` | `run_onchange_after_install-herdr-skill.sh.tmpl` | Hook Chezmoi (skill `herdrdev/herdr` + plugins `herdr-plus` y `herdr-terminal-file-manager`) |

## Notas para la migración futura

- Al migrar a un módulo `--with-cli` dentro de `kaku-herdr`:
  - `bin/herdr-move-workspace` puede instalarse directo en `/usr/bin/herdr-move-workspace`.
  - `systemd/user/herdr.service` puede instalarse en `/usr/lib/systemd/user/herdr.service`.
  - `config/herdr/config.toml.backup` (respaldo histórico anterior) puede descartarse.
  - Los atajos de `config/herdr/config.toml` se armonizarán junto con los de Herdr App contra los keybindings de Niri.

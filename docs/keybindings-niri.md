# Mapa de Keybindings Armonizado: `Alt+Space` (`kaku-leader`) + Niri

En Wayland/GPUI (`herdr-app`), los atajos `cmd-*` de macOS se mapean a **`Super` (`Mod`)**, tecla reservada para **Niri**. Y `Ctrl+B` choca con Neovim (*Page Up*), Readline y tmux.

Por eso `kaku-herdr` establece **`Alt+Space`** como **única tecla líder** (0 colisiones en Niri, Clavis, shells y editores): al pulsar `Alt+Space` aparece al pie de Herdr App la barra *Which-Key* **`kaku-leader`**, y con **1 sola tecla** ejecutas cualquier acción — **cero acordes de 4 teclas (`Ctrl+Alt+Shift+*`)**.

## Flujo `Alt+Space` → 1 tecla (`kaku-leader`)

| Grupo | Tecla tras `Alt+Space` | Acción |
|---|---|---|
| **Navegación** | `k` | Abrir **Herdr Pilot** |
| | `p` | **Picker** de workspaces y tabs |
| | `/` | **Paleta de comandos** (`app.palette`) |
| | `f` | **Filter** Inbox |
| | `h` | Volver a **Home** |
| | `l` | Enfocar **Sidebar** |
| | `.` | Siguiente agente **idle** |
| **Paneles** | `b` | Mostrar / ocultar **Sidebar** |
| | `o` | Mostrar / ocultar **Panel derecho** (Mentions / Chats / Files) |
| | `e` | Abrir panel **Files** |
| | `g` | Abrir panel **Git Review** |
| | `d` | Abrir panel **Details** |
| | `t` | Menú de **superficies** del panel derecho |
| **Inbox & App** | `s` | **Settle** (archivar agente) |
| | `z` | **Undo** settle/cierre |
| | `r` | **Clean up** |
| | `,` | **Settings** del layout Inbox |
| | `a` | **Ajustes Herdr** (`app.settings`) |
| | `?` | **Todos los atajos** (buscador vivo `app.help`) |
| **Panes & Tabs** | `v` (o `\|`) | **Split derecha** (`pane.split` right) |
| | `-` | **Split abajo** (`pane.split` down) |
| | `m` | **Maximizar / restaurar pane** (`pane.zoom`) |
| | `x` | **Cerrar pane** |
| | `c` | **Nuevo tab** (o New en Home) |
| | `q` | **Cerrar tab** |
| | `n` | **Nuevo espacio** |
| **Footer** | `1` … `9` | Ir a **Tab 1..9** |
| | `[` / `]` | Space **anterior / siguiente** |
| **Cancelar** | `Esc` / `Alt+Space` | Cerrar la barra líder |

## Atajos directos rápidos (máximo 2–3 teclas, sin 4 teclas)

Para movimientos repetitivos donde un líder sería más lento:

- `Alt+H/J/K/L` → Foco entre panes (`Alt+Shift+H/J/K/L` intercambiar)
- `Ctrl+1..9` → Saltar a Space 1..9
- `Ctrl+Tab` / `Ctrl+Shift+Tab` → Ciclar tabs o superficies del panel
- `Ctrl+Shift+]` / `Ctrl+Shift+[` → Siguiente / anterior card en Inbox
- `Ctrl+Shift+B` → Toggle rápido de Sidebar
- `Ctrl+Alt+H` / `Ctrl+Alt+L` → Redimensionar sidebar o panel derecho
- `Ctrl+Shift+P` → Paleta de comandos de Herdr App
- `Ctrl+Shift+L` → Selector de layout
- `Ctrl+Shift+Z` → Zoom de pane
- `Ctrl+Shift+O` / `Ctrl+Shift+E` → Split derecha / abajo
- `Ctrl+Alt+Shift+Escape` → Escape hatch irrompible (reset a layout `main`)

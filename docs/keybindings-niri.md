# Mapa de Keybindings Armonizado: Herdr App (kaku-herdr) + Niri

En Wayland/GPUI (`herdr-app`), los atajos `cmd-*` de macOS se mapean a **`Super` (`Mod`)**, tecla reservada por el compositor **Niri** (`Mod+B`, `Mod+K`, `Mod+P`, `Mod+T`, `Mod+W`, `Mod+1..9`, `Mod+[`/`]`, `Mod+Shift+H/K/L`, `Mod+Alt+B`, etc.).

Para eliminar todas las colisiones con Niri **sin ceder funcionalidad de nuestros forks** (`herdr-inbox`, `herdr-pilot`, `herdr-mentions`, `herdr-chats`) ni pisar `Ctrl+<letra>` de la terminal, `kaku-herdr` estandariza todas las acciones de Herdr App bajo **`Ctrl+Alt+<tecla>`** (y `Ctrl+Shift+B` para el sidebar), dejando el 100% de `Mod`/`Super` libre para Niri.

## Chuleta Linux / Niri (`layout:herdr-inbox`)

| Acción | Atajo Linux (Niri-safe) | Equivalente macOS (`cmd-*`) |
|---|---|---|
| Abrir **Herdr Pilot** | `Ctrl+Alt+K` | `Cmd+Shift+K` *(chocaba con `Mod+Shift+K`)* |
| Mostrar/ocultar **Sidebar** | `Ctrl+Shift+B` | `Cmd+B` *(chocaba con `Mod+B` Zen)* |
| Enfocar **Sidebar** | `Ctrl+Alt+Shift+L` | `Cmd+Shift+L` *(chocaba con `Mod+Shift+L`)* |
| Toggle **Panel derecho** (Mentions/Chats/Files) | `Ctrl+Alt+B` | `Cmd+Alt+B` *(chocaba con `Mod+Alt+B`)* |
| Panel **Details** | `Ctrl+Alt+D` | `Cmd+Shift+B` |
| Panel **Files** | `Ctrl+Alt+E` | `Cmd+Shift+E` |
| Panel **Git Review** | `Ctrl+Alt+G` | `Cmd+Shift+G` |
| **Filtrar** Inbox | `Ctrl+Alt+F` | `Cmd+K` *(chocaba con `Mod+K`)* |
| **Picker** de workspaces/tabs | `Ctrl+Alt+P` | `Cmd+P` *(chocaba con `Mod+P` Clipboard)* |
| Vista **Home** | `Ctrl+Alt+Shift+H` | `Cmd+Shift+H` *(chocaba con `Mod+Shift+H`)* |
| **Settle** (marcar leído) | `Ctrl+Alt+S` | `Cmd+Shift+S` |
| **Undo** (deshacer cierre/settle) | `Ctrl+Alt+Z` | `Cmd+Shift+Z` |
| **Cleanup** | `Ctrl+Alt+R` | `Cmd+Shift+R` |
| Siguiente agente **idle** | `Ctrl+Alt+.` | `Cmd+.` |
| **Ajustes** de Inbox | `Ctrl+Alt+,` | `Cmd+Shift+,` |
| **Nuevo tab** / Menú de superficie en panel derecho | `Ctrl+Alt+C` / `Ctrl+Alt+T` | `Cmd+T` *(chocaba con `Mod+T` Kitty)* |
| **Cerrar panel / overlay** (incl. Pilot) | `Ctrl+Alt+X` | `Cmd+Shift+W` |
| **Cerrar tab / overlay** (incl. Pilot) | `Ctrl+Alt+Shift+X` | `Cmd+W` *(chocaba con `Mod+W`)* |
| Seleccionar **Tab 1..9** | `Ctrl+Alt+1..9` | `Cmd+1..9` *(chocaba con `Mod+1..9`)* |
| Seleccionar **Space 1..9** | `Ctrl+1..9` / `Ctrl+Alt+Shift+1..9` | `Ctrl+1..9` |
| Tab anterior / siguiente | `Ctrl+Alt+[` / `Ctrl+Alt+]` | `Cmd+Shift+[` / `Cmd+Shift+]` |
| Agente/item anterior / siguiente | `Ctrl+Shift+[` / `Ctrl+Shift+]` | `Cmd+[` / `Cmd+]` *(chocaba con `Mod+[`/`]`)* |
| Space anterior / siguiente | `Ctrl+Alt+Shift+[` / `Ctrl+Alt+Shift+]` | `Cmd+Alt+[` / `Cmd+Alt+]` |
| Redimensionar sidebar / panel | `Ctrl+Alt+H` / `Ctrl+Alt+L` | `Ctrl+Alt+H` / `Ctrl+Alt+L` |
| Ciclar tabs / paneles | `Ctrl+Tab` / `Ctrl+Shift+Tab` | `Ctrl+Tab` / `Ctrl+Shift+Tab` |

## Atajos globales preservados sin conflicto

- `Ctrl+Shift+P` → `app.palette` (Command Palette de Herdr App)
- `Ctrl+Shift+L` → `layout.switch` (Selector de layout)
- `Ctrl+Shift+Z` → `pane.zoom` (Zoom de panel)
- `Ctrl+Shift+O` / `Ctrl+Shift+E` → Split derecha / abajo
- `Alt+H/J/K/L` → Navegación entre paneles (`Alt+Shift+H/J/K/L` para intercambiar)
- `Ctrl+Alt+Delete` → Reservado a Niri (`Reload Desktop: Niri & Clavis Shell`), nunca usado por Herdr App.

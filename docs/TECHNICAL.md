# Layout Indicator: Technical documentation

**English** | [Русский](TECHNICAL.ru.md) · [Back to README](../README.md)

This document is for developers and advanced users: how the extension is built, what it stores and how to build it.

## Contents

1. [Overview](#1-overview)
2. [Project structure](#2-project-structure)
3. [How it works](#3-how-it-works)
4. [Layout ID](#4-layout-id)
5. [Settings keys](#5-settings-keys)
6. [Files and processes](#6-files-and-processes)
7. [Building and packaging](#7-building-and-packaging)
8. [Debugging](#8-debugging)
9. [Authors and license](#9-authors-and-license)

---

## 1. Overview

| | |
|---|---|
| UUID | `layout-indicator@tsv-tech` |
| Settings schema | `org.gnome.shell.extensions.layout-indicator` |
| Settings path | `/org/gnome/shell/extensions/layout-indicator/` |
| GNOME Shell | 47, 48, 49, 50 (ESM extensions) |
| Event source | `current-source-changed` signal of the input source manager; no polling |

GNOME 46 is not supported because the `accent-color` key of `org.gnome.desktop.interface` only exists since GNOME 47.

---

## 2. Project structure

```text
layout-indicator@tsv-tech/
├── extension.js              # Entry point: enable()/disable(), reacts to layout changes
├── metadata.json             # Extension metadata
├── prefs.js                  # Entry point of the preferences window
├── lib/                      # GNOME Shell process only
│   ├── accentColor.js        # Accent color override and restore
│   ├── borderSet.js          # Base class for borders: style, glow, flash animation
│   ├── glowEdges.js          # Gradient strips of the Soft Glow mode
│   ├── layoutExport.js       # Layout file and custom command
│   ├── monitorBorders.js     # Borders around monitors and work areas
│   ├── panelBar.js           # Top bar line, solid fill and gradient
│   ├── screenBorders.js      # Builds the border style and picks the border area
│   └── windowBorders.js      # Borders around the active window or all windows
├── prefs/                    # Preferences process only
│   ├── commandGroup.js       # "Layout Change Command" group
│   ├── indicatorsGroup.js    # "Visual Indicators" group
│   ├── installedLayouts.js   # List of installed input sources
│   └── languageGroup.js      # Per-layout color cards
├── shared/                   # Used by both processes, no UI imports
│   └── languageStyles.js     # Palette, layout ID, reading/writing language-configs
└── schemas/
    └── org.gnome.shell.extensions.layout-indicator.gschema.xml
```

The split follows the GNOME extension review guidelines: modules in `lib/` may import `St`, `Clutter` and `Meta`, modules in `prefs/` may import `Gtk`, `Gdk` and `Adw`, and `shared/` imports neither.

---

## 3. How it works

### 3.1. Lifecycle

`enable()` creates three indicators (`PanelBar`, `ScreenBorders`, `AccentColor`), subscribes to settings changes and to `current-source-changed`, and applies the current layout. `disable()` disconnects all signals and calls `destroy()` on every indicator. Each indicator restores what it changed.

On a layout switch:

1. The layout ID is computed (see [section 4](#4-layout-id)).
2. Its colors are read from `language-configs`. A missing layout gets the next palette preset, which is saved.
3. All indicators are updated.
4. If **Flash on Switch** is on, the border flash animation runs.
5. The layout file is written and the custom command is started.

Any settings change re-applies the indicators without exporting the layout again.

### 3.2. Screen borders

`ScreenBorders` builds the appearance from the settings and creates one of two implementations, both based on `BorderSet`:

| Area | Class | Where the widgets live |
|---|---|---|
| `display` | `MonitorBorders` | `Main.uiGroup`, on top of everything |
| `workarea` | `MonitorBorders` | `Main.layoutManager._backgroundGroup`, on the wallpaper below windows |
| `active-window` | `WindowBorders` | `global.window_group`, right above the window actor |
| `all-windows` | `WindowBorders` | `global.window_group`, right above each window actor |

* Monitor borders are recreated on `monitors-changed`, and in the work area mode also on `workareas-changed`.
* Window borders follow `position-changed` and `size-changed`, are restacked on `restacked`, and are removed on `unmanaged`.
* Each window border's visibility is bound to the window actor's `visible`, so minimized windows and windows on other workspaces have no border. The window group is hidden in the overview, so borders hide there too.
* Only `NORMAL` and `DIALOG` windows that are not skip-taskbar get a border. Because Desktop Icons NG windows on Wayland become skip-taskbar only after they appear, borders also listen to `notify::skip-taskbar` and `notify::window-type`.
* When the border is turned off, no border object exists and no signals are connected.

**Solid border:** CSS `border-*-width` on the selected sides, `border-style: solid`, `border-radius: 12px` for windows.

**Soft Glow:** each selected side is a separate `St.Widget` with a two-color gradient from the layout color to the same color with zero alpha, as wide as the border. The strips are laid out by `Clutter.BinLayout` and need `x_expand`/`y_expand: true`, otherwise BinLayout centers them at their minimum size.

**Flash on Switch:** widgets rest at opacity 0. On a switch they are set to 255 and eased back to 0 (600 ms delay, 900 ms fade) with `actor.ease()`, so no GLib timeout has to be removed in `disable()`.

### 3.3. Top bar

* **Line:** inline `box-shadow: inset 0 -Npx 0 0 color` on `Main.panel`. The panel keeps its size.
* **Solid / Gradient:** St gradients have only two color stops, so a gradient from the center cannot be drawn on the panel itself. Instead, the panel background is made transparent and a backdrop (`St.BoxLayout` with two halves) is placed below `Main.layoutManager.panelBox` in `uiGroup`, bound to its size and position with `Clutter.BindConstraint`. The halves get mirrored horizontal gradients (black at the edges, layout color in the middle) or the same solid color.
* The backdrop's visibility is bound to the panel box (hidden in fullscreen) and its opacity is eased to 0 in the overview, where the panel is transparent.
* The panel's own inline style is saved on enable and restored on disable.

### 3.4. Accent color

The user's value of `org.gnome.desktop.interface accent-color` is saved before the first change (`get_user_value`) and restored when the option or the extension is turned off. If there was no user value, the key is reset.

---

## 4. Layout ID

The layout ID is the input source ID in upper case. It is used as the key in `language-configs`, written to the layout file and passed to the command.

| Input source | ID |
|---|---|
| `xkb` `us` | `US` |
| `xkb` `ua` | `UA` |
| `xkb` `de+nodeadkeys` | `DE+NODEADKEYS` |
| `ibus` `mozc-jp` | `MOZC-JP` |

---

## 5. Settings keys

| Key | Type | Default | Description |
|---|---|---|---|
| `enable-screen-border` | `b` | `true` | Screen border on/off |
| `border-area` | `s` | `'display'` | `display`, `workarea`, `active-window` or `all-windows` |
| `screen-border-width` | `i` | `3` | Border or glow width, 1–15 px |
| `border-glow` | `b` | `false` | Soft glow instead of a solid border |
| `border-flash` | `b` | `false` | Show the border only for a moment after a switch |
| `border-top`, `border-bottom`, `border-left`, `border-right` | `b` | `true` | Sides of the border or glow |
| `enable-panel-bar` | `b` | `false` | Top bar coloring on/off |
| `panel-style` | `s` | `'line'` | `line`, `solid` or `gradient` |
| `panel-bar-width` | `i` | `2` | Line width, 1–10 px |
| `enable-accent-color` | `b` | `false` | System accent color per layout |
| `enable-custom-command` | `b` | `false` | Run the command on a switch |
| `custom-command` | `s` | `''` | Command line with `${layout}` and `${body}` |
| `language-configs` | `s` | `'{}'` | Per-layout colors, JSON |

`language-configs` format:

```json
{
  "US": {"accent": "green", "borderColor": "rgba(116, 173, 123, 0.75)", "panelColor": "rgba(116, 173, 123, 0.90)"},
  "RU": {"accent": "blue", "borderColor": "rgba(107, 154, 196, 0.75)", "panelColor": "rgba(107, 154, 196, 0.90)"}
}
```

If the JSON is invalid, it is reset to an empty object and a warning is logged.

Reading and changing settings from the terminal:

```bash
gsettings --schemadir ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas \
  list-recursively org.gnome.shell.extensions.layout-indicator

gsettings --schemadir ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas \
  set org.gnome.shell.extensions.layout-indicator border-area 'active-window'
```

---

## 6. Files and processes

**Layout file.** `$XDG_RUNTIME_DIR/layout-indicator` (`GLib.get_user_runtime_dir()`), content: the layout ID and a newline. It is written with `GLib.file_set_contents()`, which replaces the file atomically. The directory belongs to the user and is cleared at logout.

**Custom command.**

1. The command line is split with `GLib.shell_parse_argv()`.
2. `${body}` and `${layout}` are replaced inside each argument, so no escaping is needed and the values cannot break the command line.
3. The process starts with `Gio.Subprocess` with stdout and stderr silenced. It is not run through a shell.
4. Parsing and start errors are written to the log.

The extension does not access the network by itself. Network requests happen only if the user's own command makes them.

---

## 7. Building and packaging

From the project root:

```bash
gnome-extensions pack --extra-source=lib --extra-source=prefs --extra-source=shared --force .
```

The result is `layout-indicator@tsv-tech.shell-extension.zip`.

* `gnome-extensions pack` compiles the schema into the package. Do not commit `schemas/gschemas.compiled` to the repository.
* For extensions.gnome.org upload the same ZIP. It must contain `metadata.json`, `extension.js`, `prefs.js`, the `lib/`, `prefs/`, `shared/` folders and `schemas/*.gschema.xml`.
* After changing the code, log out and back in to test: GNOME Shell caches ES modules, and turning the extension off and on does not reload them.

Quick checks before release:

```bash
glib-compile-schemas --strict --dry-run schemas
for f in $(find . -name '*.js'); do cp "$f" /tmp/check.mjs && node --check /tmp/check.mjs || echo "$f"; done
```

---

## 8. Debugging

Shell log since boot:

```bash
journalctl -b -o cat /usr/bin/gnome-shell | grep -iE "layout indicator|JS ERROR"
```

Live log:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

Preferences window log:

```bash
journalctl -f -o cat /usr/bin/gjs
```

Looking Glass (`Alt` + `F2`, type `lg`, `Enter`) lets you inspect actors and see extension errors on the **Extensions** tab.

Nested GNOME Shell for testing without logging out (GNOME 49+):

```bash
dbus-run-session gnome-shell --devkit --wayland
```

On GNOME 47–48 use `dbus-run-session -- gnome-shell --nested --wayland`.

---

## 9. Authors and license

Developed by **TSV Technologies** — https://tsv.pp.ua/

Source code: https://github.com/TSV-Technologies/layout_indicator_gnome_extension

Licensed under the **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). The full text is in the [LICENSE](../LICENSE) file.

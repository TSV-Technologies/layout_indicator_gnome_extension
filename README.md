# Layout Indicator

**English** | [Русский](README.ru.md)

**Layout Indicator** is a GNOME Shell extension that shows your active keyboard layout without making you look at the top bar. Every layout gets its own color: around the screen, around windows, on the top bar and in the system accent color.

Never type a whole sentence in the wrong layout again.

UUID: `layout-indicator@tsv-tech` · GNOME Shell 47–50 · License: GPL-3.0-or-later

---

## What it does

* **Colored border** around each monitor, around the desktop work area, around the active window or around all windows.
* **Soft glow** as an alternative to a solid border, and an optional **flash** that shows the border only for a moment after a layout switch.
* **Colored top bar:** a line along its bottom edge, a solid fill or a gradient from the center.
* **System accent color** that follows the layout.
* **Per-layout colors** that are kept even if you remove a layout and add it back.
* **Integrations:** the current layout is written to a file, and an optional command of your choice runs on every switch (for scripts, widgets, webhooks).

---

## Quick installation

```bash
curl -fsSL https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh | bash
```

The script downloads the latest release, installs it and offers to log you out, because GNOME Shell on Wayland loads new extensions only at login. After logging back in, open the settings:

```bash
gnome-extensions prefs layout-indicator@tsv-tech
```

Other ways to install, first steps and a description of every setting are in the **[User guide](docs/USER_GUIDE.md)**.

---

## Documentation

| Document | For whom |
|---|---|
| [User guide](docs/USER_GUIDE.md) | Installation, quick start, all settings, troubleshooting, removal |
| [Technical documentation](docs/TECHNICAL.md) | How the extension works, settings keys, project structure, building |

---

## Requirements

* GNOME Shell 47, 48, 49 or 50.
* Wayland. On GNOME 47–48 an X11 session works too.

---

## Authors and license

Developed by **TSV Technologies** — https://tsv.pp.ua/

Source code: https://github.com/TSV-Technologies/layout_indicator_gnome_extension

Licensed under the **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). The full text is in the [LICENSE](LICENSE) file.

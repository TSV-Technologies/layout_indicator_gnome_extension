# Layout Indicator: User guide

**English** | [Русский](USER_GUIDE.ru.md) · [Back to README](../README.md)

This guide explains how to install Layout Indicator, set it up in a couple of minutes and tune every option to your taste.

## Contents

1. [Quick start](#1-quick-start)
2. [Installation](#2-installation)
3. [Settings](#3-settings)
4. [Ready-made setups](#4-ready-made-setups)
5. [Updating](#5-updating)
6. [Removing the extension](#6-removing-the-extension)
7. [Troubleshooting](#7-troubleshooting)
8. [Authors and license](#8-authors-and-license)

---

## 1. Quick start

1. **Check your GNOME version.** You need GNOME Shell 47 or newer:

   ```bash
   gnome-shell --version
   ```

2. **Install the extension:**

   ```bash
   curl -fsSL https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh | bash
   ```

3. **Log out and log back in.** The script offers to do it for you: answer `y` (save your work first). GNOME Shell on Wayland only picks up new extensions at login.

4. **Turn the extension on** after logging back in:

   ```bash
   gnome-extensions enable layout-indicator@tsv-tech
   ```

   If the script was able to enable it right away, this step changes nothing.

5. **Switch the layout** (usually `Super` + `Space`). A colored border appears around the screen, and its color changes with every layout.

6. **Pick your colors:**

   ```bash
   gnome-extensions prefs layout-indicator@tsv-tech
   ```

That's it. Everything below is about the details.

---

## 2. Installation

### 2.1. Requirements

| | |
|---|---|
| GNOME Shell | 47, 48, 49 or 50 |
| Session | Wayland. On GNOME 47–48, X11 also works |
| Optional | `GnomeDesktop` 4.0 typelib, for full layout names in the settings (for example `US — English (US)` instead of `US`). On Debian/Ubuntu: `sudo apt install gir1.2-gnomedesktop-4.0` |

GNOME 46 and older are not supported.

### 2.2. Option A: installation script (recommended)

```bash
curl -fsSL https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh | bash
```

What the script does:

1. Asks GitHub for the latest release of the extension and downloads its ZIP archive, `layout-indicator@tsv-tech.shell-extension.zip`.
2. Installs it for your user with `gnome-extensions install --force`. No `sudo` is needed, and an older version is replaced.
3. If GNOME Shell already knows the extension (for example, when you update it), enables it right away.
4. Otherwise it explains that on Wayland the extension loads only after a new login and asks: `Log out of the current session now? [y/N]`.
   * `y`: you are logged out immediately. **Save your work before answering.**
   * `Enter` or `n`: nothing happens; log out yourself later and run `gnome-extensions enable layout-indicator@tsv-tech`.

The script needs `curl` and `gnome-extensions`, which are present on a standard GNOME system. Temporary files are deleted when it finishes.

If you prefer to see what a script does before running it, download it first:

```bash
curl -fsSL -o install.sh https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh
less install.sh
bash install.sh
```

### 2.3. Option B: from a release ZIP

1. Download `layout-indicator@tsv-tech.shell-extension.zip` from the [Releases](https://github.com/TSV-Technologies/layout_indicator_gnome_extension/releases) page.
2. Install it:

   ```bash
   gnome-extensions install --force ~/Downloads/layout-indicator@tsv-tech.shell-extension.zip
   ```

   If your browser saves downloads to a different folder, change the path.

### 2.4. Option C: from the source code

```bash
git clone https://github.com/TSV-Technologies/layout_indicator_gnome_extension.git
cd layout_indicator_gnome_extension
gnome-extensions pack --extra-source=lib --extra-source=prefs --extra-source=shared --force .
gnome-extensions install --force layout-indicator@tsv-tech.shell-extension.zip
```

`gnome-extensions pack` compiles the settings schema for you.

### 2.5. Option D: manual copy

1. Create the extension folder. Its name must be exactly `layout-indicator@tsv-tech`:

   ```bash
   mkdir -p ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech
   ```

2. Copy into it `extension.js`, `prefs.js`, `metadata.json` and the `lib/`, `prefs/`, `shared/` and `schemas/` folders.

3. Compile the settings schema:

   ```bash
   glib-compile-schemas ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas/
   ```

### 2.6. After installing (for every option)

1. **Restart GNOME Shell.**
   * Wayland: log out and log back in.
   * X11 (GNOME 47–48 only): press `Alt` + `F2`, type `r` and press `Enter`.

2. **Enable the extension:**

   ```bash
   gnome-extensions enable layout-indicator@tsv-tech
   ```

   You can also turn it on in the **Extensions** app or in **Extension Manager**.

3. **Check that it works:**

   ```bash
   gnome-extensions info layout-indicator@tsv-tech
   ```

   The output should say `State: ACTIVE`.

---

## 3. Settings

Open the settings window in any of these ways:

* `gnome-extensions prefs layout-indicator@tsv-tech`
* the settings (gear) button next to **Layout Indicator** in the **Extensions** app or in **Extension Manager**.

Every change applies immediately, there is no "Save" button.

### 3.1. Visual Indicators: screen border

| Setting | What it does | Default |
|---|---|---|
| **Screen Border** | Turns the border on or off. | On |
| **Border Area** | Where the border is drawn (see below). | Entire Display |
| **Soft Glow** | Instead of a solid line, the color fades from the edge inwards to transparent. | Off |
| **Flash on Switch** | The border appears only after a layout switch, stays for about half a second and fades out. | Off |
| **Screen Border Sides** | Which edges are drawn: all four (**All Sides**) or any combination of **Top**, **Bottom**, **Left** and **Right**. | All sides |
| **Screen Border Width (px)** | Thickness of the border or glow, 1–15 px. | 3 px |

**Border Area** options:

* **Entire Display.** A frame around each monitor, on top of everything. Clicks pass through it.
* **Desktop Work Area.** A frame around the area that is not covered by the top bar and the dock. It is drawn on the desktop background, so windows cover it.
* **Active Window.** A frame only around the window you are typing in. It moves with the focus.
* **All Visible Windows.** A frame around every ordinary window. Minimized windows and windows on other workspaces have no frame. The desktop icons window (Desktop Icons NG) is ignored.

Good to know:

* The window frames have rounded corners that match GNOME windows. The **Soft Glow** variant has straight corners.
* In the Activities overview, window frames are hidden.
* **Flash on Switch** works with every area and also with **Soft Glow**.

### 3.2. Visual Indicators: top bar

| Setting | What it does | Default |
|---|---|---|
| **Top Bar** | Colors the top bar with the layout color. | Off |
| **Top Bar Style** | **Line Along the Bottom**, **Solid Color** or **Gradient From the Center**. | Line |
| **Top Bar Line Width (px)** | Thickness of the line, 1–10 px. Used only by the **Line** style. | 2 px |

* **Line Along the Bottom.** A thin colored line under the panel. The panel keeps its height and the icons do not move.
* **Solid Color.** The whole panel is filled with the layout color.
* **Gradient From the Center.** The layout color in the middle of the panel, fading to black at the edges.

In **Solid Color** and **Gradient From the Center**, the panel fill is hidden in the Activities overview and in fullscreen apps, just like the panel itself.

> **Tip.** Panel text and icons are white. On light pastel colors they are harder to read, so for the fill choose a darker or slightly transparent **Top Bar Color**.

### 3.3. Visual Indicators: system accent color

**System Accent Color** switches the GNOME accent color (the color of buttons, switches and selections in apps) together with the layout. The color for each layout is chosen in its card, see [3.5](#35-colors-for-each-layout).

When you turn this option off or disable the extension, your own accent color comes back.

### 3.4. Layout Change Command

The extension can tell other programs about every layout switch.

**Layout file (always on).** The current layout (for example `US`) is written to the file `$XDG_RUNTIME_DIR/layout-indicator`, usually `/run/user/1000/layout-indicator`. Only your user can read it, and it disappears when you log out.

```bash
cat "$XDG_RUNTIME_DIR/layout-indicator"
```

**Custom command (off by default).**

1. Turn on **Run Command on Layout Switch**.
2. Enter the command in the **Command** field.

These placeholders are replaced in the command:

| Placeholder | Replaced with | Example |
|---|---|---|
| `${layout}` | Layout ID | `US` |
| `${body}` | JSON payload | `{"value":"US"}` |

Examples:

```bash
# Send the layout to a local webhook (for example PhoneBox)
curl -s -X POST http://127.0.0.1:8765/api/push/my-value -H "Content-Type: application/json" -d ${body}

# Show a desktop notification
notify-send "Layout" ${layout}

# Keep a history; pipes and redirections need sh -c
sh -c 'echo "$(date +%T) ${layout}" >> ~/layout-history.txt'
```

Important:

* The command is **not run through a shell**. Pipes (`|`), redirections (`>`), `&&` and `$(...)` only work inside `sh -c '…'`.
* The program must be in your `PATH`, or give its full path.
* The command runs in the background, and its output is discarded.

### 3.5. Colors for each layout

Below the general settings there is a card for every layout installed in **Settings → Keyboard → Input Sources**.

| Setting | What it does |
|---|---|
| **System Accent Color** | Accent color for this layout: Blue, Teal, Green, Yellow, Orange, Red, Pink, Purple or Slate. |
| **Screen Border Color** | Color and opacity of the border or glow. |
| **Top Bar Color** | Color and opacity of the line or the fill of the top bar. |

* A new layout automatically gets the next color from a pastel palette.
* The opacity slider is in the color dialog. A checkerboard on a color button means the color is partly transparent.
* If you remove a layout and add it back later, its colors are restored.
* Variants of the same layout (for example `us` and `us+dvorak`) have separate colors.

---

## 4. Ready-made setups

**Calm and minimal.** Screen Border: on; Border Area: Entire Display; Flash on Switch: on; width 4 px. The border only appears when you switch.

**Where I type.** Screen Border: on; Border Area: Active Window; Soft Glow: on; width 8 px.

**Only the top bar.** Screen Border: off; Top Bar: on; Top Bar Style: Gradient From the Center. Choose a saturated, darker Top Bar Color for each layout.

**Classic DOS-style frame.** Screen Border: on; Entire Display; All Sides; width 3 px; solid border.

---

## 5. Updating

Install the new version with the same method you used the first time, then log out and back in. With the installation script, simply run it again. Your settings and colors are kept.

**Upgrading from versions with the `layout_indicator@tsv-tech` UUID (with an underscore):**

* The extension ID is now `layout-indicator@tsv-tech` (with a hyphen). Remove the old copy so that two versions do not run at the same time:

  ```bash
  gnome-extensions uninstall layout_indicator@tsv-tech
  ```

* The layout file moved from `/tmp/layout` to `$XDG_RUNTIME_DIR/layout-indicator`. Update your scripts and widgets.
* The custom command is now off by default. If you used it, enter it again and turn on **Run Command on Layout Switch**. The old form with quotes (`-d '${body}'`) still works.

---

## 6. Removing the extension

```bash
gnome-extensions uninstall layout-indicator@tsv-tech
```

To also delete all settings and saved colors:

```bash
dconf reset -f /org/gnome/shell/extensions/layout-indicator/
```

Log out and back in to finish.

---

## 7. Troubleshooting

**The extension is not in the list or is not turning on.**
* Run `gnome-extensions info layout-indicator@tsv-tech`. If it says `State: ERROR`, check the log (see the end of this section).
* Make sure the folder is named exactly `~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech`.
* On Wayland, log out and back in after installing.
* Check that your GNOME Shell is 47 or newer: `gnome-shell --version`.

**Changes after an update do not show up.**
GNOME Shell keeps the extension code in memory. Turning it off and on is not enough, so log out and back in.

**The settings window fails with a `schema_id` error.**
Compile the schema again:

```bash
glib-compile-schemas ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas/
```

**The border or glow is barely visible.**
Open the layout card and check **Screen Border Color**: a checkerboard on the button means the color is almost transparent. Raise its opacity or increase **Screen Border Width**.

**There is a frame around the whole desktop in "All Visible Windows".**
Update to the latest version: desktop icon windows are now ignored automatically.

**The top bar colors conflict with another extension.**
Extensions such as Blur my Shell or Dash to Panel also change the top bar. Use the **Line Along the Bottom** style or turn the top bar color off in one of the extensions.

**The custom command does not run.**
* Check that **Run Command on Layout Switch** is on.
* Try the command in a terminal first, with `US` instead of `${layout}`.
* Pipes and redirections need `sh -c '…'`.

**Where to look for errors:**

```bash
journalctl -b -o cat /usr/bin/gnome-shell | grep -iE "layout indicator|JS ERROR"
```

When you report a problem, add this output, your GNOME version and a screenshot of the settings:
https://github.com/TSV-Technologies/layout_indicator_gnome_extension/issues

---

## 8. Authors and license

Developed by **TSV Technologies** — https://tsv.pp.ua/

Source code: https://github.com/TSV-Technologies/layout_indicator_gnome_extension

Licensed under the **GNU General Public License v3.0 or later** (`GPL-3.0-or-later`). The full text is in the [LICENSE](../LICENSE) file.

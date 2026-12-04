## Building and Installation

This project uses a `Makefile` wrapper around the standard `gnome-extensions` CLI utility.

### Prerequisites
Ensure the following packages are installed on your system:
* `gnome-shell` (provides the `gnome-extensions` CLI tool)
* `libglib2.0-dev-bin` or `glib2-devel` (provides `glib-compile-schemas`)

### Make Commands

| Command | Description |
| :--- | :--- |
| `make` or `make pack` | Compiles GSettings schemas and packages the extension into `layout-indicator@tsv-tech.shell-extension.zip` (including `lib`, `prefs`, and `shared`). |
| `make check` | Builds the release archive and prints its internal file list for verification before publishing. |
| `make install` | Builds the archive and installs the extension locally into `~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech`. |
| `make nested` | Builds, installs, and launches a nested Wayland GNOME Shell session in a window for safe testing without logging out. |
| `make enable` / `make disable` | Enables or disables the installed extension. |
| `make uninstall` | Removes the extension from the user's local directory. |
| `make schemas` | Compiles `schemas/org.gnome.shell.extensions.layout-indicator.gschema.xml` in place (useful when running directly from source). |
| `make clean` | Removes build artifacts (the `.zip` archive and compiled `schemas/gschemas.compiled`). |
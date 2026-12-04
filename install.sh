#!/usr/bin/env bash
set -euo pipefail

REPO="TSV-Technologies/layout_indicator_gnome_extension"
UUID="layout-indicator@tsv-tech"
ZIP_NAME="$UUID.shell-extension.zip"
ZIP_URL="https://github.com/$REPO/releases/latest/download/$ZIP_NAME"
TMP_DIR=$(mktemp -d)
trap 'rm -rf "$TMP_DIR"' EXIT

echo "Downloading $ZIP_NAME from the latest release ($REPO)..."
if ! curl -fsSL "$ZIP_URL" -o "$TMP_DIR/$ZIP_NAME"; then
  echo "Error: $ZIP_NAME was not found in the latest release." >&2
  echo "Check https://github.com/$REPO/releases" >&2
  exit 1
fi

echo "Installing extension $UUID..."
gnome-extensions install --force "$TMP_DIR/$ZIP_NAME"

# Try to enable the extension (on Wayland, this works only if the session already knows about it)
if gnome-extensions info "$UUID" &>/dev/null; then
  gnome-extensions enable "$UUID" || true
  echo "Extension installed and enabled."
else
  echo ""
  echo "Extension installed, but GNOME Shell on Wayland will only load it after you log out and back in."
  read -r -p "Log out of the current session now? [y/N]: " REPLY </dev/tty
  if [[ "$REPLY" =~ ^[Yy]$ ]]; then
    gnome-session-quit --logout --no-prompt
  else
    echo "Please log out manually and enable the extension after logging back in:"
    echo "  gnome-extensions enable $UUID"
  fi
fi
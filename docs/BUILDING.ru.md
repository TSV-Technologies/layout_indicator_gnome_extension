## Сборка и установка

Для автоматизации сборки, компиляции схем и тестирования используется `Makefile`.

### Требования
Убедитесь, что в системе установлены пакеты:
* `gnome-shell` (предоставляет утилиту `gnome-extensions`)
* `libglib2.0-dev-bin` или `glib2-devel` (предоставляет `glib-compile-schemas`)

### Команды `make`

| Команда | Описание |
| :--- | :--- |
| `make` или `make pack` | Компилирует GSettings-схему и собирает готовый к публикации архив `layout-indicator@tsv-tech.shell-extension.zip` (включает директории `lib`, `prefs`, `shared`). |
| `make check` | Собирает архив и выводит список всех упакованных внутри файлов для проверки перед публикацией. |
| `make install` | Собирает архив и устанавливает расширение локально в `~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech`. |
| `make nested` | Собирает, устанавливает и запускает вложенную сессию GNOME Shell (Wayland) в отдельном окне для безопасного тестирования без перезагрузки сессии. |
| `make enable` / `make disable` | Включает или отключает установленное расширение. |
| `make uninstall` | Удаляет расширение из локальной директории пользователя. |
| `make schemas` | Компилирует `schemas/org.gnome.shell.extensions.layout-indicator.gschema.xml` в папке проекта (для отладки напрямую из исходников). |
| `make clean` | Удаляет собранный `.zip`-архив и скомпилированный файл `schemas/gschemas.compiled`. |
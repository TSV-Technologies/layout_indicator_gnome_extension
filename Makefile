UUID = layout-indicator@tsv-tech
BUNDLE = $(UUID).shell-extension.zip

SCHEMA_DIR = schemas
SCHEMA_XML = $(SCHEMA_DIR)/org.gnome.shell.extensions.layout-indicator.gschema.xml

# Все директории с модулями вашего проекта, которые должны попасть в релиз
EXTRA_DIRS = lib prefs shared

.PHONY: all schemas pack install enable disable uninstall nested clean

all: pack

# Компиляция схем для локального запуска / отладки из исходников
schemas:
	glib-compile-schemas $(SCHEMA_DIR)
	@echo "Схема скомпилирована: $(SCHEMA_DIR)/gschemas.compiled"

# Сборка готового ZIP-архива для публикации на extensions.gnome.org
pack:
	gnome-extensions pack \
		--force \
		--schema=$(SCHEMA_XML) \
		$(foreach dir,$(EXTRA_DIRS),--extra-source=$(dir)) \
		.
	@echo "Архив готов: $(BUNDLE)"

# Проверка содержимого архива (быстрый аудит перед загрузкой на EGO)
check: pack
	@echo "--- Содержимое $(BUNDLE) ---"
	@unzip -l $(BUNDLE)

# Локальная установка из собранного архива
install: pack
	gnome-extensions install --force $(BUNDLE)
	@echo "Установлено в ~/.local/share/gnome-shell/extensions/$(UUID)"

# Запуск вложенной Wayland-сессии для безопасного теста без релогина
nested: install
	dbus-run-session -- gnome-shell --nested --wayland

enable:
	gnome-extensions enable $(UUID)

disable:
	gnome-extensions disable $(UUID)

uninstall:
	gnome-extensions uninstall $(UUID)

clean:
	rm -f $(BUNDLE)
	rm -f $(SCHEMA_DIR)/gschemas.compiled
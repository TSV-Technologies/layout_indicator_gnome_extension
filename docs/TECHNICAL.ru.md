# Layout Indicator: техническая документация

[English](TECHNICAL.md) | **Русский** · [К README](../README.ru.md)

Документ для разработчиков и опытных пользователей: как устроено расширение, что оно хранит и как его собрать.

## Содержание

1. [Общие сведения](#1-общие-сведения)
2. [Структура проекта](#2-структура-проекта)
3. [Как это работает](#3-как-это-работает)
4. [ID раскладки](#4-id-раскладки)
5. [Ключи настроек](#5-ключи-настроек)
6. [Файлы и процессы](#6-файлы-и-процессы)
7. [Сборка и упаковка](#7-сборка-и-упаковка)
8. [Отладка](#8-отладка)
9. [Авторы и лицензия](#9-авторы-и-лицензия)

---

## 1. Общие сведения

| | |
|---|---|
| UUID | `layout-indicator@tsv-tech` |
| Схема настроек | `org.gnome.shell.extensions.layout-indicator` |
| Путь настроек | `/org/gnome/shell/extensions/layout-indicator/` |
| GNOME Shell | 47, 48, 49, 50 (расширения на ESM) |
| Источник событий | сигнал `current-source-changed` менеджера источников ввода; без опроса в цикле |

GNOME 46 не поддерживается: ключ `accent-color` в `org.gnome.desktop.interface` появился только в GNOME 47.

---

## 2. Структура проекта

```text
layout-indicator@tsv-tech/
├── extension.js              # Точка входа: enable()/disable(), реакция на смену раскладки
├── metadata.json             # Метаданные расширения
├── prefs.js                  # Точка входа окна настроек
├── lib/                      # Только для процесса GNOME Shell
│   ├── accentColor.js        # Подмена и восстановление акцентного цвета
│   ├── borderSet.js          # Базовый класс рамок: стиль, свечение, анимация вспышки
│   ├── glowEdges.js          # Градиентные полосы режима Soft Glow
│   ├── layoutExport.js       # Файл с раскладкой и пользовательская команда
│   ├── monitorBorders.js     # Рамки вокруг мониторов и рабочих областей
│   ├── panelBar.js           # Линия, заливка и градиент верхней панели
│   ├── screenBorders.js      # Собирает стиль рамки и выбирает область
│   └── windowBorders.js      # Рамки вокруг активного окна или всех окон
├── prefs/                    # Только для процесса настроек
│   ├── commandGroup.js       # Группа «Layout Change Command»
│   ├── indicatorsGroup.js    # Группа «Visual Indicators»
│   ├── installedLayouts.js   # Список установленных источников ввода
│   └── languageGroup.js      # Карточки цветов для раскладок
├── shared/                   # Общий код для обоих процессов, без UI-импортов
│   └── languageStyles.js     # Палитра, ID раскладки, чтение и запись language-configs
└── schemas/
    └── org.gnome.shell.extensions.layout-indicator.gschema.xml
```

Разделение соответствует правилам ревью расширений GNOME: модули в `lib/` могут импортировать `St`, `Clutter` и `Meta`, модули в `prefs/` — `Gtk`, `Gdk` и `Adw`, а `shared/` не импортирует ни те, ни другие.

---

## 3. Как это работает

### 3.1. Жизненный цикл

`enable()` создаёт три индикатора (`PanelBar`, `ScreenBorders`, `AccentColor`), подписывается на изменения настроек и на `current-source-changed` и применяет текущую раскладку. `disable()` отключает все сигналы и вызывает `destroy()` у каждого индикатора. Каждый индикатор возвращает то, что изменил.

При смене раскладки:

1. Вычисляется ID раскладки (см. [раздел 4](#4-id-раскладки)).
2. Её цвета читаются из `language-configs`. Новая раскладка получает следующий пресет палитры, и он сохраняется.
3. Обновляются все индикаторы.
4. Если включён **Flash on Switch**, запускается анимация вспышки рамки.
5. Записывается файл с раскладкой и запускается пользовательская команда.

Любое изменение настроек заново применяет индикаторы, но раскладку повторно не экспортирует.

### 3.2. Рамки

`ScreenBorders` собирает внешний вид из настроек и создаёт одну из двух реализаций, обе наследуют `BorderSet`:

| Область | Класс | Где находятся виджеты |
|---|---|---|
| `display` | `MonitorBorders` | `Main.uiGroup`, поверх всего |
| `workarea` | `MonitorBorders` | `Main.layoutManager._backgroundGroup`, на обоях под окнами |
| `active-window` | `WindowBorders` | `global.window_group`, сразу над actor'ом окна |
| `all-windows` | `WindowBorders` | `global.window_group`, сразу над actor'ом каждого окна |

* Рамки мониторов пересоздаются по `monitors-changed`, а в режиме рабочей области ещё и по `workareas-changed`.
* Рамки окон следят за `position-changed` и `size-changed`, перестраивают порядок по `restacked` и удаляются по `unmanaged`.
* Видимость рамки окна привязана к `visible` actor'а окна, поэтому у свёрнутых окон и окон на других рабочих столах рамки нет. В обзоре группа окон скрыта, и рамки скрываются вместе с ней.
* Рамку получают только окна типов `NORMAL` и `DIALOG`, не помеченные skip-taskbar. Окна Desktop Icons NG на Wayland получают skip-taskbar уже после появления, поэтому рамки также слушают `notify::skip-taskbar` и `notify::window-type`.
* Когда рамка выключена, объект рамок не создаётся и сигналы не подключаются.

**Сплошная рамка:** CSS `border-*-width` для выбранных сторон, `border-style: solid`, `border-radius: 12px` для окон.

**Soft Glow:** каждая выбранная сторона — отдельный `St.Widget` с двухцветным градиентом от цвета раскладки к тому же цвету с нулевой прозрачностью, шириной в рамку. Полосы раскладывает `Clutter.BinLayout`, и им нужны `x_expand`/`y_expand: true`, иначе BinLayout ставит их по центру в минимальном размере.

**Flash on Switch:** в покое виджеты имеют непрозрачность 0. При смене раскладки она становится 255 и плавно возвращается к 0 (задержка 600 мс, затухание 900 мс) через `actor.ease()`, поэтому таймеры GLib, которые нужно удалять в `disable()`, не используются.

### 3.3. Верхняя панель

* **Line:** inline-стиль `box-shadow: inset 0 -Npx 0 0 color` на `Main.panel`. Размер панели не меняется.
* **Solid / Gradient:** градиенты St поддерживают только два цвета, поэтому градиент от центра на самой панели не нарисовать. Вместо этого фон панели делается прозрачным, а под `Main.layoutManager.panelBox` в `uiGroup` кладётся подложка (`St.BoxLayout` из двух половин). Её размер и позиция привязаны к панели через `Clutter.BindConstraint`. Половины получают зеркальные горизонтальные градиенты (чёрный по краям, цвет раскладки в середине) или один и тот же сплошной цвет.
* Видимость подложки привязана к `panelBox` (скрыта в полноэкранном режиме), а в обзоре, где панель прозрачная, её непрозрачность плавно уходит в 0.
* Собственный inline-стиль панели сохраняется при включении и возвращается при отключении.

### 3.4. Акцентный цвет

Пользовательское значение `org.gnome.desktop.interface accent-color` сохраняется перед первым изменением (`get_user_value`) и возвращается, когда опция или расширение выключаются. Если пользовательского значения не было, ключ сбрасывается.

---

## 4. ID раскладки

ID раскладки — это ID источника ввода в верхнем регистре. Он используется как ключ в `language-configs`, записывается в файл с раскладкой и передаётся в команду.

| Источник ввода | ID |
|---|---|
| `xkb` `us` | `US` |
| `xkb` `ua` | `UA` |
| `xkb` `de+nodeadkeys` | `DE+NODEADKEYS` |
| `ibus` `mozc-jp` | `MOZC-JP` |

---

## 5. Ключи настроек

| Ключ | Тип | По умолчанию | Описание |
|---|---|---|---|
| `enable-screen-border` | `b` | `true` | Рамка вкл./выкл. |
| `border-area` | `s` | `'display'` | `display`, `workarea`, `active-window` или `all-windows` |
| `screen-border-width` | `i` | `3` | Ширина рамки или свечения, 1–15 px |
| `border-glow` | `b` | `false` | Мягкое свечение вместо сплошной рамки |
| `border-flash` | `b` | `false` | Показывать рамку только на мгновение после смены раскладки |
| `border-top`, `border-bottom`, `border-left`, `border-right` | `b` | `true` | Стороны рамки или свечения |
| `enable-panel-bar` | `b` | `false` | Окраска верхней панели вкл./выкл. |
| `panel-style` | `s` | `'line'` | `line`, `solid` или `gradient` |
| `panel-bar-width` | `i` | `2` | Ширина линии, 1–10 px |
| `enable-accent-color` | `b` | `false` | Системный акцентный цвет по раскладке |
| `enable-custom-command` | `b` | `false` | Запускать команду при смене раскладки |
| `custom-command` | `s` | `''` | Командная строка с `${layout}` и `${body}` |
| `language-configs` | `s` | `'{}'` | Цвета раскладок, JSON |

Формат `language-configs`:

```json
{
  "US": {"accent": "green", "borderColor": "rgba(116, 173, 123, 0.75)", "panelColor": "rgba(116, 173, 123, 0.90)"},
  "RU": {"accent": "blue", "borderColor": "rgba(107, 154, 196, 0.75)", "panelColor": "rgba(107, 154, 196, 0.90)"}
}
```

Если JSON повреждён, он сбрасывается в пустой объект, а в журнал пишется предупреждение.

Чтение и изменение настроек из терминала:

```bash
gsettings --schemadir ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas \
  list-recursively org.gnome.shell.extensions.layout-indicator

gsettings --schemadir ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas \
  set org.gnome.shell.extensions.layout-indicator border-area 'active-window'
```

---

## 6. Файлы и процессы

**Файл с раскладкой.** `$XDG_RUNTIME_DIR/layout-indicator` (`GLib.get_user_runtime_dir()`), содержимое — ID раскладки и перевод строки. Записывается через `GLib.file_set_contents()`, который заменяет файл атомарно. Каталог принадлежит пользователю и очищается при выходе из сеанса.

**Пользовательская команда.**

1. Командная строка делится на аргументы через `GLib.shell_parse_argv()`.
2. `${body}` и `${layout}` заменяются внутри каждого аргумента, поэтому экранирование не нужно, а значения не могут сломать командную строку.
3. Процесс запускается через `Gio.Subprocess` с заглушёнными stdout и stderr, без shell.
4. Ошибки разбора и запуска пишутся в журнал.

Само расширение в сеть не обращается. Сетевые запросы бывают, только если их делает команда пользователя.

---

## 7. Сборка и упаковка

Из корня проекта:

```bash
gnome-extensions pack --extra-source=lib --extra-source=prefs --extra-source=shared --force .
```

Результат — `layout-indicator@tsv-tech.shell-extension.zip`.

* `gnome-extensions pack` компилирует схему в пакет. Не добавляйте `schemas/gschemas.compiled` в репозиторий.
* На extensions.gnome.org загружается этот же ZIP. В нём должны быть `metadata.json`, `extension.js`, `prefs.js`, папки `lib/`, `prefs/`, `shared/` и `schemas/*.gschema.xml`.
* После изменения кода для проверки выйдите из сеанса и войдите снова: GNOME Shell кэширует ES-модули, и выключение с включением расширения их не перезагружает.

Быстрые проверки перед релизом:

```bash
glib-compile-schemas --strict --dry-run schemas
for f in $(find . -name '*.js'); do cp "$f" /tmp/check.mjs && node --check /tmp/check.mjs || echo "$f"; done
```

---

## 8. Отладка

Журнал Shell с момента загрузки:

```bash
journalctl -b -o cat /usr/bin/gnome-shell | grep -iE "layout indicator|JS ERROR"
```

Журнал в реальном времени:

```bash
journalctl -f -o cat /usr/bin/gnome-shell
```

Журнал окна настроек:

```bash
journalctl -f -o cat /usr/bin/gjs
```

В Looking Glass (`Alt` + `F2`, ввести `lg`, `Enter`) можно исследовать actor'ы и увидеть ошибки расширений на вкладке **Extensions**.

Вложенный GNOME Shell для проверки без выхода из сеанса (GNOME 49+):

```bash
dbus-run-session gnome-shell --devkit --wayland
```

На GNOME 47–48: `dbus-run-session -- gnome-shell --nested --wayland`.

---

## 9. Авторы и лицензия

Разработано **TSV Technologies** — https://tsv.pp.ua/

Исходный код: https://github.com/TSV-Technologies/layout_indicator_gnome_extension

Распространяется по лицензии **GNU General Public License версии 3 или любой более поздней версии** (`GPL-3.0-or-later`). Полный текст — в файле [LICENSE](../LICENSE).

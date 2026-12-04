# Layout Indicator: руководство пользователя

[English](USER_GUIDE.md) | **Русский** · [К README](../README.ru.md)

Здесь описано, как установить Layout Indicator, настроить его за пару минут и подогнать каждую опцию под себя.

## Содержание

1. [Быстрый старт](#1-быстрый-старт)
2. [Установка](#2-установка)
3. [Настройки](#3-настройки)
4. [Готовые варианты настройки](#4-готовые-варианты-настройки)
5. [Обновление](#5-обновление)
6. [Удаление](#6-удаление)
7. [Решение проблем](#7-решение-проблем)
8. [Авторы и лицензия](#8-авторы-и-лицензия)

---

## 1. Быстрый старт

1. **Проверьте версию GNOME.** Нужен GNOME Shell 47 или новее:

   ```bash
   gnome-shell --version
   ```

2. **Установите расширение:**

   ```bash
   curl -fsSL https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh | bash
   ```

3. **Выйдите из сеанса и войдите снова.** Скрипт предложит сделать это сам: ответьте `y` (сначала сохраните работу). GNOME Shell на Wayland видит новые расширения только после входа.

4. **Включите расширение** после повторного входа:

   ```bash
   gnome-extensions enable layout-indicator@tsv-tech
   ```

   Если скрипт уже смог включить его сам, этот шаг ничего не изменит.

5. **Переключите раскладку** (обычно `Super` + `Пробел`). Вокруг экрана появится цветная рамка, и её цвет будет меняться вместе с раскладкой.

6. **Выберите свои цвета:**

   ```bash
   gnome-extensions prefs layout-indicator@tsv-tech
   ```

Готово. Всё, что ниже, — подробности.

---

## 2. Установка

### 2.1. Требования

| | |
|---|---|
| GNOME Shell | 47, 48, 49 или 50 |
| Сеанс | Wayland. На GNOME 47–48 работает и X11 |
| Необязательно | typelib `GnomeDesktop` 4.0 — для полных названий раскладок в настройках (например, `US — English (US)` вместо `US`). В Debian/Ubuntu: `sudo apt install gir1.2-gnomedesktop-4.0` |

GNOME 46 и старше не поддерживаются.

### 2.2. Вариант А: скрипт установки (рекомендуется)

```bash
curl -fsSL https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh | bash
```

Что делает скрипт:

1. Запрашивает у GitHub последний релиз расширения и скачивает его ZIP-архив `layout-indicator@tsv-tech.shell-extension.zip`.
2. Устанавливает его для вашего пользователя через `gnome-extensions install --force`. `sudo` не нужен, старая версия заменяется.
3. Если GNOME Shell уже знает о расширении (например, при обновлении), сразу его включает.
4. Иначе объясняет, что на Wayland расширение загрузится только после нового входа, и спрашивает: `Log out of the current session now? [y/N]`.
   * `y` — выход из сеанса произойдёт сразу. **Перед ответом сохраните работу.**
   * `Enter` или `n` — ничего не происходит; выйдите из сеанса позже сами и выполните `gnome-extensions enable layout-indicator@tsv-tech`.

Скрипту нужны `curl` и `gnome-extensions`, они есть в стандартной системе с GNOME. Временные файлы удаляются по завершении.

Если хотите сначала посмотреть, что делает скрипт, скачайте его отдельно:

```bash
curl -fsSL -o install.sh https://raw.githubusercontent.com/TSV-Technologies/layout_indicator_gnome_extension/main/install.sh
less install.sh
bash install.sh
```

### 2.3. Вариант Б: из ZIP-архива релиза

1. Скачайте `layout-indicator@tsv-tech.shell-extension.zip` со страницы [Releases](https://github.com/TSV-Technologies/layout_indicator_gnome_extension/releases).
2. Установите его:

   ```bash
   gnome-extensions install --force ~/Загрузки/layout-indicator@tsv-tech.shell-extension.zip
   ```

   Если браузер сохраняет загрузки в другую папку, поправьте путь.

### 2.4. Вариант В: из исходного кода

```bash
git clone https://github.com/TSV-Technologies/layout_indicator_gnome_extension.git
cd layout_indicator_gnome_extension
gnome-extensions pack --extra-source=lib --extra-source=prefs --extra-source=shared --force .
gnome-extensions install --force layout-indicator@tsv-tech.shell-extension.zip
```

`gnome-extensions pack` сам компилирует схему настроек.

### 2.5. Вариант Г: ручное копирование

1. Создайте папку расширения. Она должна называться точно `layout-indicator@tsv-tech`:

   ```bash
   mkdir -p ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech
   ```

2. Скопируйте в неё `extension.js`, `prefs.js`, `metadata.json` и папки `lib/`, `prefs/`, `shared/` и `schemas/`.

3. Скомпилируйте схему настроек:

   ```bash
   glib-compile-schemas ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas/
   ```

### 2.6. После установки (для любого варианта)

1. **Перезапустите GNOME Shell.**
   * Wayland: выйдите из сеанса и войдите снова.
   * X11 (только GNOME 47–48): нажмите `Alt` + `F2`, введите `r` и нажмите `Enter`.

2. **Включите расширение:**

   ```bash
   gnome-extensions enable layout-indicator@tsv-tech
   ```

   Это можно сделать и в приложении **«Расширения»** или в **Extension Manager**.

3. **Проверьте, что всё работает:**

   ```bash
   gnome-extensions info layout-indicator@tsv-tech
   ```

   В выводе должно быть `State: ACTIVE`.

---

## 3. Настройки

Окно настроек открывается любым из способов:

* `gnome-extensions prefs layout-indicator@tsv-tech`
* кнопка настроек (шестерёнка) рядом с **Layout Indicator** в приложении **«Расширения»** или в **Extension Manager**.

Все изменения применяются сразу, кнопки «Сохранить» нет.

### 3.1. Visual Indicators: рамка

| Настройка | Что делает | По умолчанию |
|---|---|---|
| **Screen Border** | Включает и выключает рамку. | Вкл. |
| **Border Area** | Где рисуется рамка (см. ниже). | Entire Display |
| **Soft Glow** | Вместо сплошной линии цвет плавно уходит от края внутрь в прозрачность. | Выкл. |
| **Flash on Switch** | Рамка появляется только после смены раскладки, держится около полсекунды и плавно гаснет. | Выкл. |
| **Screen Border Sides** | Какие края рисовать: все четыре (**All Sides**) или любое сочетание **Top** (верх), **Bottom** (низ), **Left** (лево), **Right** (право). | Все стороны |
| **Screen Border Width (px)** | Толщина рамки или свечения, 1–15 px. | 3 px |

Варианты **Border Area**:

* **Entire Display** — рамка вокруг каждого монитора поверх всего. Клики проходят сквозь неё.
* **Desktop Work Area** — рамка вокруг области, не занятой верхней панелью и доком. Рисуется на фоне рабочего стола, поэтому окна её перекрывают.
* **Active Window** — рамка только вокруг окна, в котором вы печатаете. Переходит вместе с фокусом.
* **All Visible Windows** — рамка вокруг каждого обычного окна. У свёрнутых окон и окон на других рабочих столах рамки нет. Окно значков рабочего стола (Desktop Icons NG) не обводится.

Полезно знать:

* У рамок окон скруглённые углы, как у самих окон GNOME. У варианта **Soft Glow** углы прямые.
* В режиме обзора («Обзор» / Activities) рамки окон скрываются.
* **Flash on Switch** работает с любой областью и вместе с **Soft Glow**.

### 3.2. Visual Indicators: верхняя панель

| Настройка | Что делает | По умолчанию |
|---|---|---|
| **Top Bar** | Окрашивает верхнюю панель цветом раскладки. | Выкл. |
| **Top Bar Style** | **Line Along the Bottom** (линия снизу), **Solid Color** (сплошной цвет) или **Gradient From the Center** (градиент от центра). | Линия |
| **Top Bar Line Width (px)** | Толщина линии, 1–10 px. Используется только в стиле **Line**. | 2 px |

* **Line Along the Bottom** — тонкая цветная линия под панелью. Высота панели не меняется, иконки не сдвигаются.
* **Solid Color** — вся панель заливается цветом раскладки.
* **Gradient From the Center** — цвет раскладки в середине панели, к краям он плавно переходит в чёрный.

В стилях **Solid Color** и **Gradient From the Center** заливка скрывается в режиме обзора и в полноэкранных приложениях вместе с самой панелью.

> **Совет.** Текст и иконки на панели белые. На светлых пастельных цветах их хуже видно, поэтому для заливки выбирайте **Top Bar Color** потемнее или немного прозрачным.

### 3.3. Visual Indicators: системный акцентный цвет

**System Accent Color** меняет акцентный цвет GNOME (цвет кнопок, переключателей и выделения в приложениях) вместе с раскладкой. Цвет для каждой раскладки выбирается в её карточке, см. [3.5](#35-цвета-для-каждой-раскладки).

Если выключить эту опцию или само расширение, вернётся ваш собственный акцентный цвет.

### 3.4. Layout Change Command

Расширение может сообщать другим программам о каждой смене раскладки.

**Файл с раскладкой (работает всегда).** Текущая раскладка (например, `US`) записывается в файл `$XDG_RUNTIME_DIR/layout-indicator`, обычно это `/run/user/1000/layout-indicator`. Читать его может только ваш пользователь, при выходе из сеанса файл исчезает.

```bash
cat "$XDG_RUNTIME_DIR/layout-indicator"
```

**Пользовательская команда (по умолчанию выключена).**

1. Включите **Run Command on Layout Switch**.
2. Введите команду в поле **Command**.

В команде заменяются подстановки:

| Подстановка | На что заменяется | Пример |
|---|---|---|
| `${layout}` | ID раскладки | `US` |
| `${body}` | JSON с данными | `{"value":"US"}` |

Примеры:

```bash
# Отправить раскладку на локальный webhook (например, PhoneBox)
curl -s -X POST http://127.0.0.1:8765/api/push/my-value -H "Content-Type: application/json" -d ${body}

# Показать уведомление на рабочем столе
notify-send "Раскладка" ${layout}

# Вести историю; конвейерам и перенаправлениям нужен sh -c
sh -c 'echo "$(date +%T) ${layout}" >> ~/layout-history.txt'
```

Важно:

* Команда запускается **без shell**. Конвейеры (`|`), перенаправления (`>`), `&&` и `$(...)` работают только внутри `sh -c '…'`.
* Программа должна быть в `PATH`, иначе указывайте полный путь.
* Команда выполняется в фоне, её вывод отбрасывается.

### 3.5. Цвета для каждой раскладки

Под общими настройками есть карточка для каждой раскладки, установленной в **Параметры → Клавиатура → Источники ввода**.

| Настройка | Что делает |
|---|---|
| **System Accent Color** | Акцентный цвет для этой раскладки: Blue, Teal, Green, Yellow, Orange, Red, Pink, Purple или Slate. |
| **Screen Border Color** | Цвет и прозрачность рамки или свечения. |
| **Top Bar Color** | Цвет и прозрачность линии или заливки верхней панели. |

* Новая раскладка автоматически получает следующий цвет из пастельной палитры.
* Ползунок прозрачности находится в окне выбора цвета. Шахматка на кнопке цвета означает, что цвет частично прозрачный.
* Если удалить раскладку и потом добавить снова, её цвета восстановятся.
* Варианты одной раскладки (например, `us` и `us+dvorak`) настраиваются отдельно.

---

## 4. Готовые варианты настройки

**Спокойно и минималистично.** Screen Border: вкл.; Border Area: Entire Display; Flash on Switch: вкл.; ширина 4 px. Рамка появляется только в момент переключения.

**Там, где печатаю.** Screen Border: вкл.; Border Area: Active Window; Soft Glow: вкл.; ширина 8 px.

**Только верхняя панель.** Screen Border: выкл.; Top Bar: вкл.; Top Bar Style: Gradient From the Center. Для каждой раскладки выберите насыщенный, более тёмный Top Bar Color.

**Классическая рамка в стиле DOS.** Screen Border: вкл.; Entire Display; All Sides; ширина 3 px; сплошная рамка.

---

## 5. Обновление

Установите новую версию тем же способом, что и в первый раз, затем выйдите из сеанса и войдите снова. Со скриптом установки достаточно запустить его ещё раз. Настройки и цвета сохраняются.

**Переход с версий, где UUID был `layout_indicator@tsv-tech` (с подчёркиванием):**

* ID расширения теперь `layout-indicator@tsv-tech` (через дефис). Удалите старую копию, чтобы не работали две версии одновременно:

  ```bash
  gnome-extensions uninstall layout_indicator@tsv-tech
  ```

* Файл с раскладкой переехал из `/tmp/layout` в `$XDG_RUNTIME_DIR/layout-indicator`. Обновите путь в своих скриптах и виджетах.
* Пользовательская команда теперь по умолчанию выключена. Если вы ею пользовались, введите её снова и включите **Run Command on Layout Switch**. Старая форма с кавычками (`-d '${body}'`) по-прежнему работает.

---

## 6. Удаление

```bash
gnome-extensions uninstall layout-indicator@tsv-tech
```

Чтобы удалить ещё и все настройки и сохранённые цвета:

```bash
dconf reset -f /org/gnome/shell/extensions/layout-indicator/
```

Для завершения выйдите из сеанса и войдите снова.

---

## 7. Решение проблем

**Расширения нет в списке, или оно не включается.**
* Выполните `gnome-extensions info layout-indicator@tsv-tech`. Если там `State: ERROR`, посмотрите журнал (см. конец раздела).
* Проверьте, что папка называется точно `~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech`.
* На Wayland после установки выйдите из сеанса и войдите снова.
* Проверьте, что GNOME Shell версии 47 или новее: `gnome-shell --version`.

**После обновления изменения не видны.**
GNOME Shell держит код расширения в памяти. Выключить и включить расширение недостаточно — выйдите из сеанса и войдите снова.

**Окно настроек не открывается с ошибкой `schema_id`.**
Скомпилируйте схему заново:

```bash
glib-compile-schemas ~/.local/share/gnome-shell/extensions/layout-indicator@tsv-tech/schemas/
```

**Рамку или свечение почти не видно.**
Откройте карточку раскладки и проверьте **Screen Border Color**: шахматка на кнопке означает, что цвет почти прозрачный. Увеличьте непрозрачность или **Screen Border Width**.

**В режиме «All Visible Windows» рамка вокруг всего рабочего стола.**
Обновитесь до последней версии: окна значков рабочего стола теперь пропускаются автоматически.

**Цвета панели конфликтуют с другим расширением.**
Blur my Shell, Dash to Panel и подобные расширения тоже меняют верхнюю панель. Используйте стиль **Line Along the Bottom** или отключите окраску панели в одном из расширений.

**Пользовательская команда не запускается.**
* Проверьте, что **Run Command on Layout Switch** включён.
* Сначала выполните команду в терминале, подставив `US` вместо `${layout}`.
* Конвейерам и перенаправлениям нужен `sh -c '…'`.

**Где искать ошибки:**

```bash
journalctl -b -o cat /usr/bin/gnome-shell | grep -iE "layout indicator|JS ERROR"
```

Сообщая о проблеме, приложите этот вывод, версию GNOME и снимок экрана настроек:
https://github.com/TSV-Technologies/layout_indicator_gnome_extension/issues

---

## 8. Авторы и лицензия

Разработано **TSV Technologies** — https://tsv.pp.ua/

Исходный код: https://github.com/TSV-Technologies/layout_indicator_gnome_extension

Распространяется по лицензии **GNU General Public License версии 3 или любой более поздней версии** (`GPL-3.0-or-later`). Полный текст — в файле [LICENSE](../LICENSE).

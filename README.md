# Graphite — тема Spicetify для Spotify

Тёмная «стеклянная» тема: размытые полупрозрачные панели поверх обоев, скруглённые карточки, акцентный цвет, тонкие полосы прокрутки и расширение с эффектом **змейки** (светящийся контур по периметру карточки при наведении) и окном настроек.

*English: a dark glassy Spicetify theme with wallpaper, rounded cards, an accent colour, thin auto-hiding scrollbars and an optional extension that draws a glowing "snake" outline around hovered tiles, with a settings window.*

## Что внутри

| Файл | Назначение |
|---|---|
| `Themes/Graphite/user.css` | стили темы |
| `Themes/Graphite/color.ini` | цветовые схемы (`graphite`, `dawn`, `frost`) |
| `Themes/Graphite/assets/wallpaper.jpg` | обои (см. ниже) |
| `Extensions/graphite-snake.js` | змейка, тени и кольца при наведении, окно «Graphite: настройки» |

Тема работает и без расширения, но тогда не будет змейки, колец у чипов и окна настроек.

## Установка вручную

```bash
CFG="${SPICETIFY_CONFIG:-$HOME/.config/spicetify}"
mkdir -p "$CFG/Themes" "$CFG/Extensions"
cp -r Themes/Graphite "$CFG/Themes/"
cp Extensions/graphite-snake.js "$CFG/Extensions/"

spicetify config current_theme Graphite color_scheme graphite
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1
spicetify config extensions graphite-snake.js
spicetify apply
```

Настройки: меню профиля → **«Graphite: настройки»** (скругления, стекло, затемнение обоев, цвета и поведение змейки).

## Обои

Файл `Themes/Graphite/assets/wallpaper.jpg` подключён в `user.css` как `./wallpaper.jpg`. Spicetify при `overwrite_assets 1` копирует содержимое папки `assets` в корень интерфейса Spotify, поэтому путь именно такой.

**Как это рисуется**
- Сама картинка показывается по центру целиком (`contain`, без обрезки).
- Поля по краям окна, куда картинка не доходит, заполняются **той же картинкой**, растянутой и сильно размытой (`blur(40px)`), поэтому незаполненных полос нет при любом размере окна.
- Сверху картинка затемняется. Степень затемнения регулируется в настройках («Затемнение обоев»).

**Как заменить на свою**
1. Положите свою картинку как `Themes/Graphite/assets/wallpaper.jpg` (имя и формат `.jpg` должны остаться прежними; подойдёт любое разрешение, лучше около 1920×1080).
2. Выполните `spicetify apply`.

**Если обои не показываются**
- Проверьте, что включено `overwrite_assets 1` (`spicetify config overwrite_assets 1`) и что файл лежит в `assets` рядом с `user.css`.
- При установке **через Marketplace** локальные картинки темы, вероятно, не копируются: в документации Marketplace про это ничего не сказано, и автор темы это не проверял. В таком случае положите `wallpaper.jpg` вручную в папку темы (`~/.config/spicetify/Themes/Graphite/assets/`) и выполните `spicetify apply`, либо поставьте тему вручную (см. выше). Без картинки тема не ломается: остаётся тёмный фон панелей.

**Авторские права на обои**
Картинка обоев **не входит в лицензию темы** (MIT относится только к коду и стилям). Автор и источник включённой картинки: *\<укажите автора, источник и лицензию картинки\>*. Если вы распространяете тему дальше, убедитесь, что у вас есть право на файл, или замените его своей картинкой (или картинкой со свободной лицензией).

## Шрифт

Тема использует шрифт Inter. По умолчанию он подключается с Google Fonts (первая строка `user.css`), то есть при запуске Spotify выполняется запрос к серверам Google. Без сети подставится системный шрифт (`system-ui`).

## Автор и лицензия

Автор темы и расширения: [negahs420](https://github.com/negahs420).
Код и стили — лицензия MIT, см. файл `LICENSE` (обои — отдельно, см. выше).

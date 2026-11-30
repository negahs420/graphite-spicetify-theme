# Graphite — a Spicetify theme for Spotify

A dark "glass" theme: blurred translucent panels over a wallpaper, rounded cards, an accent colour, thin auto-hiding scrollbars, and an optional extension that draws a glowing **snake** outline around hovered tiles and adds a settings window.

## Screenshots

![Home page with the snake on a hovered card](screenshots/home-snake.png)

![Library with the snake on a hovered row](screenshots/library-snake.png)

![Ring on a hovered chip](screenshots/chip-ring.png)

![Library playlists with filter chips](screenshots/library-playlists.png)

## What's inside

| File | Purpose |
|---|---|
| `Themes/Graphite/user.css` | theme styles |
| `Themes/Graphite/color.ini` | colour schemes (`graphite`, `dawn`, `frost`) |
| `Themes/Graphite/assets/wallpaper.jpg` | wallpaper (see below) |
| `Extensions/graphite-snake.js` | snake, shadows and rings on hover, the "Graphite: settings" window |

The theme works without the extension, but then there is no snake, no rings on chips and no settings window.

## Manual installation (Linux / macOS)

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

Settings: profile menu → **"Graphite: settings"** (corner radii, glass, wallpaper dimming, snake colours and behaviour).

## Manual installation (Windows, PowerShell)

Run from the repository folder:

```powershell
$CFG = "$env:APPDATA\spicetify"
New-Item -ItemType Directory -Force "$CFG\Themes", "$CFG\Extensions" | Out-Null
Copy-Item -Recurse -Force Themes\Graphite "$CFG\Themes\"
Copy-Item -Force Extensions\graphite-snake.js "$CFG\Extensions\"

spicetify config current_theme Graphite color_scheme graphite
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1
spicetify config extensions graphite-snake.js
spicetify apply
```

> The theme was developed and tested on Linux (Spotify Flatpak). On Windows and macOS the top bar and the window buttons may look different; please report issues.

## Wallpaper

`Themes/Graphite/assets/wallpaper.jpg` is referenced from `user.css` as `./wallpaper.jpg`. With `overwrite_assets 1`, Spicetify copies the contents of the `assets` folder into the root of the Spotify UI, which is why the path looks like that.

**How it is drawn**
- The image itself is shown centred and whole (`contain`, no cropping).
- The margins around the window that the image does not reach are filled with **the same image**, stretched and heavily blurred (`blur(40px)`), so there are no empty bars at any window size.
- The image is dimmed on top. The amount is adjustable in the settings ("Wallpaper dimming").

**How to replace it with your own**
1. Put your image at `Themes/Graphite/assets/wallpaper.jpg` (keep the name and the `.jpg` format; any resolution works, around 1920×1080 is best).
2. Run `spicetify apply`.

**If the wallpaper does not show up**
- Make sure `overwrite_assets 1` is enabled (`spicetify config overwrite_assets 1`) and that the file is in `assets` next to `user.css`.
- When installing **through the Marketplace**, local theme images are probably not copied: the Marketplace documentation says nothing about this and it has not been verified by the author. In that case put `wallpaper.jpg` into the theme folder manually (`~/.config/spicetify/Themes/Graphite/assets/`) and run `spicetify apply`, or install the theme manually (see above). Without the image the theme does not break: you simply get the dark panel background.

**Wallpaper copyright**
The wallpaper image is **not covered by the theme license** (MIT applies to code and styles only). Author, source and license of the bundled image: *\<author, source and license of the image\>*. If you redistribute the theme, make sure you have the right to use the file, or replace it with your own image (or one under a free license).

## Font

The theme uses the Inter font. By default it is loaded from Google Fonts (the first line of `user.css`), so Spotify makes a request to Google's servers on start. Without a network connection a system font (`system-ui`) is used.

## Author and license

Author of the theme and extension: [negahs420](https://github.com/negahs420).
Code and styles are MIT licensed, see `LICENSE` (the wallpaper is separate, see above).

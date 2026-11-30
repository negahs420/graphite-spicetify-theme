# Graphite — a Spicetify theme for Spotify

A dark "glass" theme: blurred translucent panels over a wallpaper, rounded cards, an accent colour, thin auto-hiding scrollbars, and an optional extension that draws a glowing **snake** outline around hovered tiles and adds a settings window.

## Screenshots

![Settings window with the snake around it](screenshots/settings-window.png)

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

## Settings

Open the profile menu → **"Graphite: settings"** (needs the extension). The window has two tabs. Every change is applied and saved instantly; **Reset to defaults** restores everything. Settings are stored in Spotify's local storage (`graphite-snake:settings`), so they survive restarts but are per installation.

![Settings window with the snake around it](screenshots/settings-window.png)

### Theme tab

| Setting | Range | Default | What it does |
|---|---|---|---|
| Panel corner radius | 0–32 px | 24 | Corner radius of the big glass panels |
| Cover corner radius | 0–24 px | 12 | Album covers, cards, tiles and library rows |
| Glass opacity | 20–100 % | 75 | How solid the panels are (lower = more wallpaper shows through) |
| Glass blur | 0–40 px | 28 | Blur behind the panels; lower it on a weak GPU |
| Wallpaper dimming | 0–80 % | 30 | Darkens the wallpaper |
| Button ring glow | 0–30 px | 25 | Glow size of the ring on round buttons when hovered |
| Ring brightness | 0–100 % | 100 | Strength of that ring |
| Hover color | color | `#7a818c` | Tint of a tile under the cursor |
| Hover color strength | 0–80 % | 26 | How strong that tint is |

### Snake tab

The tab starts with a **live preview** tile: hover it to replay the snake with the current settings. The window itself is also outlined by the snake.

**Behavior**

| Setting | Range | Default | What it does |
|---|---|---|---|
| Mode | On hover / Off | On hover | Turns the snake (and its animations on the progress bars) on or off |
| Keep ring and flicker | on / off | on | After the outline is drawn, keep the closed ring glowing while the cursor stays on the tile |
| Start delay | 0–1000 ms | 90 | How long the mouse must rest on a tile before the snake starts |
| Mouse speed threshold | 20–1500 px/s | 300 | Faster movement counts as a fly-over and does not start the snake |
| Cycle duration | 0.5–10 s | 1 | Time to draw the full outline |

**Color**

| Setting | Range | Default | What it does |
|---|---|---|---|
| Scheme | 14 presets | default | `default`, `Sakura`, `Gold`, `Mono`, `Lavender`, `Mint`, `Dusk`, `Peach`, `Coral`, `Lilac & Mint`, `Amethyst`, `Sapphire`, `Theme accent` (follows the accent colour) and `Custom` |
| Custom colors | 3 colors | — | Shown only with the `Custom` scheme |
| Hue shift | on / off | on | Slowly rotates the colors |
| Hue shift period | 0.5–10 s | 3 | Time for a full color circle |

**Look**

| Setting | Range | Default | What it does |
|---|---|---|---|
| Thickness | 1–6 px | 1.5 | Line thickness |
| Glow brightness | 0–100 % | 85 | Opacity of the glow around the line |
| Glow blur | 0–10 px | 6 | How soft the glow is |

**Flicker**

| Setting | Range | Default | What it does |
|---|---|---|---|
| Period | 0.3–10 s | 5.35 | Time of one brightness pulse |
| Min brightness | 0–100 % | 25 | Dimmest point of the pulse |
| Max brightness | 100–250 % | 140 | Brightest point of the pulse |

The snake colours, hue shift, flicker, thickness and glow also drive the line on the **playback and volume bars**, so changing them there changes the bars too.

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

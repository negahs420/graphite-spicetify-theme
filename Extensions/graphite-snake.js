// NAME: Graphite Snake
// DESCRIPTION: Слой эффектов Graphite (змейка, кольца, тени) поверх окна + настройки в меню профиля
// VERSION: 1.10.89

(function graphiteSnake() {
  if (!window.Spicetify || !Spicetify.Menu || !Spicetify.PopupModal || !Spicetify.LocalStorage || !document.body) {
    setTimeout(graphiteSnake, 300);
    return;
  }

  const SCRIPT_VERSION = "1.10.89";
  const STORE_KEY = "graphite-snake:settings";

  const SCHEMES = {
    "default":      ["#ff5e5e", "#ffb347", "#f9f871", "#5effa1", "#5ec8ff", "#c77dff"],
    "Sakura":       ["#ffb7c5", "#ff8fab", "#fb6f92", "#ffc8dd", "#ffafcc", "#ffb7c5"],
    "Gold":         ["#fff1a8", "#f7c948", "#d4a017", "#ffe066", "#b8860b", "#fff1a8"],
    "Mono":         ["#ffffff", "#c0c0c0", "#808080", "#ffffff", "#c0c0c0", "#808080"],
    "Lavender":     ["#e0c3fc", "#b8a1ff", "#8e7dff", "#c9b6ff", "#e0c3fc", "#b8a1ff"],
    "Mint":         ["#98ffcc", "#5effc8", "#2ee6b8", "#b2fff0", "#5effc8", "#98ffcc"],
    "Dusk":         ["#6a7bff", "#a983ff", "#ff8fc7", "#ffc6a8", "#a983ff", "#6a7bff"],
    "Peach":        ["#ffb38a", "#ff8c7a", "#ff6f91", "#ffc2a1", "#ff8c7a", "#ffb38a"],
    "Coral":        ["#e85d75", "#ff7e67", "#ffb199", "#ffe1d6", "#ffb199", "#ff7e67"],
    "Lilac & Mint": ["#9be7e0", "#b8c6ff", "#e0c3fc", "#b8c6ff", "#9be7e0", "#e0c3fc"],
    "Amethyst":     ["#5b2ee8", "#8a4dff", "#b57cff", "#e0b8ff", "#b57cff", "#8a4dff"],
    "Sapphire":     ["#2448d8", "#3b7bff", "#62a8ff", "#b3dcff", "#62a8ff", "#3b7bff"],
    "Theme accent": ["var(--spice-button)", "var(--spice-text)", "var(--spice-button)", "var(--spice-text)", "var(--spice-button)", "var(--spice-text)"],
    "Custom":       null
  };

  const DEFAULTS = {
    mode: "hover",          // hover | off
    hold: true,             // замкнуть кольцо и мерцать
    scheme: "default",
    c1: "#ff5e5e", c2: "#f9f871", c3: "#5ec8ff",
    shift: true,            // перелив оттенков
    speed: 1,               // с, полный цикл (обход + втягивание)
    width: 1.5,             // px
    glow: 85,               // %
    blur: 6,                // px
    hue: 3,                 // с, круг перелива
    pulseSpeed: 5.35,       // с
    pulseMin: 25,           // %
    pulseMax: 140,          // %
    delay: 90,              // мс до запуска
    thr: 300,               // px/s, быстрее — пролёт
    // настройки темы (перекрывают :root из user.css)
    tRadius: 24,            // px, скругление панелей
    tRadiusSm: 12,          // px, скругление обложек и плиток
    tPanel: 75,             // %, плотность стекла
    tBlur: 28,              // px, размытие под стеклом
    tDim: 30,               // %, затемнение обоев
    tRingGlow: 25,          // px, засвет кольца кнопок
    tRingStrength: 100,     // %, яркость засвета кольца
    tHoverColor: "#7a818c", // серый при наведении на плитки
    tHoverAlpha: 26,        // %, сила серого
  };

  // какие элементы получают змейку при наведении
  const SNAKE_SEL = "[data-encore-id=\"card\"], .main-card-card, .main-yourLibraryX-listItem, .view-homeShortcutsGrid-shortcut, [data-testid=\"home-shortcut\"], [class*=\"PromotionDefaultNative-module_card-container\"], .main-home-content [class*=\"-box--interactive\"]";

  let cfg = load();

  function load() {
    try {
      const raw = Spicetify.LocalStorage.get(STORE_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      return Object.assign({}, DEFAULTS, saved);
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function save() {
    Spicetify.LocalStorage.set(STORE_KEY, JSON.stringify(cfg));
  }

  // ---------- стили ----------
  const style = document.createElement("style");
  style.id = "graphite-snake-style";
  style.textContent = `
@property --gsn-hr { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@property --gsn-br { syntax: '<number>'; inherits: false; initial-value: 1; }

#gsn-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }
.gsn-clip { position: fixed; overflow: hidden; pointer-events: none; }
/* слой внутри прокручиваемой области: едет вместе с содержимым без задержки,
   z-index 0 — ниже липких шапок Spotify (у них 1–3) */
/* по горизонтали обрезаем по ширине области: эффект на крайней карточке, выступающий
   за край, иначе создаёт горизонтальную прокрутку и Spotify перерисовывает всё
   (долгая задача ~700 мс, мигание картинок) */
.gsn-scroll-layer { position: absolute; left: 0; top: 0; width: 100%; height: 0; overflow-x: clip; overflow-y: visible; pointer-events: none; z-index: 0; }
.gsn-fx { position: absolute; pointer-events: none; }
.gsn-svg {
  position: absolute;
  left: calc(-1 * var(--gsn-w));
  top: calc(-1 * var(--gsn-w));
  width: calc(100% + 2 * var(--gsn-w));
  height: calc(100% + 2 * var(--gsn-w));
  pointer-events: none;
  overflow: visible;
  opacity: 0;
  filter: hue-rotate(var(--gsn-hr)) brightness(var(--gsn-br));
  animation: gsn-hue var(--gsn-hue) linear infinite;
}
.gsn-svg rect {
  fill: none;
  stroke-width: var(--gsn-w);
  stroke-linecap: butt;
  stroke-dasharray: 0 100;
  x: calc(var(--gsn-w) / 2);
  y: calc(var(--gsn-w) / 2);
  width: calc(100% - var(--gsn-w));
  height: calc(100% - var(--gsn-w));
  rx: calc(var(--gsn-r) + var(--gsn-w) / 2);
}
.gsn-svg rect.gsn-glow { stroke-width: calc(var(--gsn-w) * 3); opacity: var(--gsn-glow); }

body.gsn-hover .gsn-snake > .gsn-svg { opacity: 1; }
body.gsn-hover:not(.gsn-hold) .gsn-snake > .gsn-svg rect { animation: gsn-once var(--gsn-dur) linear 1 forwards; }
body.gsn-hover.gsn-hold .gsn-snake > .gsn-svg rect { animation: gsn-draw var(--gsn-draw) linear 1 forwards; }
body.gsn-hover.gsn-hold .gsn-snake > .gsn-svg {
  animation: gsn-hue var(--gsn-hue) linear infinite, gsn-pulse var(--gsn-pulse) ease-in-out var(--gsn-draw) infinite;
}

body.gsn-noshift .gsn-svg { animation: none; }
body.gsn-noshift.gsn-hover.gsn-hold .gsn-snake > .gsn-svg { animation: gsn-pulse var(--gsn-pulse) ease-in-out var(--gsn-draw) infinite; }

/* кольцо с засветом (чипы, кнопки play) и тень подъёма карточки */
.gsn-ring {
  animation: gsn-fade 0.2s ease forwards;
  opacity: 0;
  box-shadow:
    0 0 0 1.5px var(--g-acc),
    0 0 calc(var(--g-ring-glow) * 0.7) color-mix(in srgb, var(--g-acc) calc(var(--g-ring-strength) - 5%), transparent);
}
.gsn-shadow { box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45); animation: gsn-fade 0.25s ease forwards; opacity: 0; }
@keyframes gsn-fade { to { opacity: 1; } }

@keyframes gsn-once {
  0%   { stroke-dasharray: 0 100; stroke-dashoffset: var(--gsn-so); }
  50%  { stroke-dasharray: 100 0; stroke-dashoffset: var(--gsn-so); }
  100% { stroke-dasharray: 0 100; stroke-dashoffset: var(--gsn-so2); }
}
@keyframes gsn-draw {
  0%   { stroke-dasharray: 0 100; stroke-dashoffset: var(--gsn-so); }
  100% { stroke-dasharray: 100 0; stroke-dashoffset: var(--gsn-so); }
}
@keyframes gsn-pulse { 0%, 100% { --gsn-br: var(--gsn-pmax); } 50% { --gsn-br: var(--gsn-pmin); } }
@keyframes gsn-hue { 0% { --gsn-hr: 0deg; } 100% { --gsn-hr: 360deg; } }

/* полосы прокрутки видны только пока идёт прокрутка (и при наведении на саму полосу,
   чтобы её можно было схватить); класс gsn-scrolling ставит скрипт по событиям прокрутки */
html.gsn-autohide .os-scrollbar { opacity: 0; transition: opacity 0.25s ease; }
html.gsn-autohide.gsn-scrolling .os-scrollbar,
html.gsn-autohide .os-scrollbar:hover,
html.gsn-autohide .os-scrollbar:active { opacity: 1; transition: opacity 0.015s linear; }
.gsn-modal { display: flex; flex-direction: column; gap: 14px; font-size: 14px; }
.gsn-row { display: grid; grid-template-columns: 190px 1fr 64px; align-items: center; gap: 12px; }
.gsn-row input[type=range] { width: 100%; accent-color: var(--spice-button); }
.gsn-row select, .gsn-row textarea {
  background: var(--spice-highlight); color: var(--spice-text);
  border: 1px solid var(--spice-misc); border-radius: 8px; padding: 6px 8px; font: inherit;
}
.gsn-row textarea { grid-column: 2 / 4; min-height: 56px; font-size: 12px; }
.gsn-val { color: var(--spice-subtext); text-align: right; font-variant-numeric: tabular-nums; }
.gsn-colors { display: flex; gap: 8px; }
.gsn-colors input { width: 40px; height: 28px; border: 0; background: none; padding: 0; }
.gsn-sec { margin-top: 6px; font-weight: 700; color: var(--spice-text); }
.gsn-reset {
  align-self: flex-start; padding: 8px 16px; border-radius: 999px; border: 0; cursor: pointer;
  background: var(--spice-highlight); color: var(--spice-text); font: inherit;
}
`;
  document.head.appendChild(style);

  // ---------- применение настроек ----------
  function apply() {
    const root = document.documentElement.style;
    root.setProperty("--gsn-w", cfg.width + "px");
    root.setProperty("--gsn-glow", String(cfg.glow / 100));
    root.setProperty("--gsn-blur", cfg.blur + "px");
    root.setProperty("--gsn-dur", cfg.speed + "s");
    root.setProperty("--gsn-draw", (cfg.speed / 2) + "s");
    root.setProperty("--gsn-hue", cfg.hue + "s");
    root.setProperty("--gsn-pulse", cfg.pulseSpeed + "s");
    root.setProperty("--gsn-pmin", String(cfg.pulseMin / 100));
    root.setProperty("--gsn-pmax", String(cfg.pulseMax / 100));

    root.setProperty("--g-radius", cfg.tRadius + "px");
    root.setProperty("--g-radius-sm", cfg.tRadiusSm + "px");
    root.setProperty("--g-panel-alpha", cfg.tPanel + "%");
    root.setProperty("--g-panel-blur", cfg.tBlur + "px");
    root.setProperty("--g-wall-dim", String(cfg.tDim / 100));
    root.setProperty("--g-ring-glow", cfg.tRingGlow + "px");
    root.setProperty("--g-ring-strength", cfg.tRingStrength + "%");
    root.setProperty("--g-hover-color", cfg.tHoverColor);
    root.setProperty("--g-hover-alpha", cfg.tHoverAlpha + "%");

    let colors = SCHEMES[cfg.scheme];
    if (!colors) colors = [cfg.c1, cfg.c1, cfg.c2, cfg.c2, cfg.c3, cfg.c3];
    colors.forEach((c, i) => root.setProperty("--gsn-c" + i, c));

    const b = document.body.classList;
    b.toggle("gsn-hover", cfg.mode === "hover");
    b.toggle("gsn-hold", !!cfg.hold);
    b.toggle("gsn-noshift", !cfg.shift);

    document.querySelectorAll(".gsn-svg feGaussianBlur").forEach((f) => f.setAttribute("stdDeviation", cfg.blur));
    refreshAll();
  }

  // ---------- SVG-контур ----------
  const SVG_NS = "http://www.w3.org/2000/svg";
  let uid = 0;

  function makeSvg() {
    const id = "gsn" + (++uid);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "gsn-svg");
    svg.setAttribute("aria-hidden", "true");
    const stops = [0, 0.2, 0.4, 0.6, 0.8, 1]
      .map((o, i) => `<stop offset="${o}" style="stop-color: var(--gsn-c${i})"></stop>`)
      .join("");
    svg.innerHTML =
      `<defs>` +
        `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>` +
        `<filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${cfg.blur}"></feGaussianBlur></filter>` +
      `</defs>` +
      `<rect class="gsn-glow" pathLength="100" stroke="url(#${id}g)" filter="url(#${id}f)"></rect>` +
      `<rect pathLength="100" stroke="url(#${id}g)"></rect>`;
    return svg;
  }

  // ---------- слой эффектов ----------
  // Эффекты (змейка, кольца, тени) не встраиваются в элементы Spotify, а рисуются
  // в отдельном слое в координатах нужного элемента, поэтому контейнеры с обрезкой
  // и затемнением краёв на них не влияют.
  //  • Если элемент лежит в большой прокручиваемой области (главная, медиатека,
  //    страницы), слой кладётся прямо в неё: он прокручивается вместе с содержимым
  //    (без запаздывания) и оказывается под липкими шапками.
  //  • Иначе (чипы в шапках) — общий слой поверх окна, обрезанный по панели.
  const PANEL = ".Root__nav-bar, .Root__main-view, .Root__right-sidebar, .Root__now-playing-bar, .Root__globalNav";
  const RING_SEL = '[data-encore-id="chip"]'; // кольцо play на плитках рисует CSS — так оно не запаздывает
  const SHADOW_SEL = '[data-encore-id="card"], .main-card-card';
  // липкие шапки, под которые уезжает содержимое: эффекты под ними срезаем
  const STICKY_SEL = ".main-topBar-container, .main-home-filterChipsContainer, .main-trackList-trackListHeader, .artist-artistDiscography-topBar";

  function stickyLimit(sc) {
    const panel = sc.closest(PANEL) || document;
    const sr = sc.getBoundingClientRect();
    // шапки идут цепочкой: верхняя полоса у самого верха, под ней — шапка страницы
    // (на дискографии она на 64px ниже), под ней — шапка списка треков
    const bars = [...panel.querySelectorAll(STICKY_SEL)].map((el) => el.getBoundingClientRect())
      .filter((b) => b.height > 0 && b.right > sr.left && b.left < sr.right)
      .sort((x, y) => x.top - y.top);
    let lim = -Infinity, edge = sr.top;
    bars.forEach((b) => {
      if (b.top <= edge + 8 && b.bottom > edge) { lim = edge = b.bottom; }
    });
    return lim;
  }

  // Чипы, наложенные друг на друга (так Spotify прячет подфильтры под выбранный
  // фильтр в медиатеке): кольцо рисуется у всей группы, а у каждого кольца вырезаются
  // формы остальных чипов группы — получается один общий контур вокруг обоих
  function pill(x, y, w, h, rad) {
    const r = Math.min(rad, h / 2, w / 2);
    return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
      `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
      `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  }
  // чип и чипы рядом, которые его перекрывают (или он их)
  function chipGroup(host) {
    const scope = host.parentElement && host.parentElement.parentElement && host.parentElement.parentElement.parentElement;
    const r = host.getBoundingClientRect();
    const group = [host];
    if (!scope) return group;
    scope.querySelectorAll('[data-encore-id="chip"]').forEach((c) => {
      if (c === host || c.contains(host) || host.contains(c)) return;
      const b = c.getBoundingClientRect();
      if (Math.min(r.right, b.right) - Math.max(r.left, b.left) >= 2 &&
          Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) >= 2) group.push(c);
    });
    return group;
  }
  function chipCut(host, r, group) {
    let cut = "";
    (group || []).forEach((c) => {
      if (c === host) return;
      const b = c.getBoundingClientRect();
      const rad = parseFloat(getComputedStyle(c).borderTopLeftRadius) || b.height / 2;
      cut += pill(b.left - r.left, b.top - r.top, b.width, b.height, rad);
    });
    if (!cut) return "";
    const W = r.width + 200, H = r.height + 200;
    return `path(evenodd, "M-100 -100H${W - 100}V${H - 100}H-100Z${cut}")`;
  }

  const layer = document.createElement("div");
  layer.id = "gsn-layer";
  document.body.appendChild(layer);

  const scrollLayers = new WeakMap();

  // Ищем ближайшую область, которая реально прокручивается по вертикали
  // (содержимое выше видимой части). Карусели прокручиваются только вбок —
  // по вертикали у них прокручивать нечего, их пропускаем. Раньше область
  // выбиралась по размеру относительно плитки, и огромные плитки (почти во всю
  // высоту страницы) её не находили и уходили в слой поверх окна с запаздыванием
  function scrollerOf(host) {
    for (let n = host.parentElement; n && n !== document.body; n = n.parentElement) {
      if (n.matches(PANEL)) return null;
      const cs = getComputedStyle(n);
      if (/auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return null;
  }

  function scrollLayerFor(sc) {
    let l = scrollLayers.get(sc);
    if (!l || !l.isConnected) {
      l = document.createElement("div");
      l.className = "gsn-scroll-layer";
      if (getComputedStyle(sc).position === "static") sc.style.position = "relative";
      sc.appendChild(l);
      scrollLayers.set(sc, l);
    }
    return l;
  }

  // чип, лежащий в прокручиваемом содержимом страницы (например «Музыка» на странице
  // артиста), рисуем в слое области прокрутки: он едет вместе с чипом без запаздывания.
  // Чипы в боковой панели и закреплённые ряды (липкие предки) остаются в слое поверх окна
  function chipScroller(host) {
    const sc = scrollerOf(host);
    if (!sc) return null;
    for (let n = host.parentElement; n && n !== sc; n = n.parentElement) {
      if (getComputedStyle(n).position === "sticky") return null;
    }
    return sc;
  }

  const fxs = new Set();
  let rafId = 0;

  function makeFx(host, kind, group) {
    const sc = kind === "chip" ? chipScroller(host) : scrollerOf(host);
    const el = document.createElement("div");
    el.className = "gsn-fx";
    const fx = { host, kind, el, sc, group, clip: null, panel: null, svg: null, w: -1, h: -1 };
    if (kind === "snake") {
      el.classList.add("gsn-snake");
      fx.svg = makeSvg();
      el.appendChild(fx.svg);
    } else if (kind === "shadow") {
      el.classList.add("gsn-shadow");
    } else {
      el.classList.add("gsn-ring");
    }
    if (sc) {
      scrollLayerFor(sc).appendChild(el);
    } else {
      fx.panel = host.closest(PANEL);
      fx.clip = document.createElement("div");
      fx.clip.className = "gsn-clip";
      fx.clip.appendChild(el);
      layer.appendChild(fx.clip);
    }
    fxs.add(fx);
    place(fx);
    if (!rafId) rafId = requestAnimationFrame(tick);
    return fx;
  }

  function dropFx(fx) {
    if (!fx) return;
    fxs.delete(fx);
    (fx.clip || fx.el).remove();
  }

  function place(fx) {
    if (!fx.host.isConnected || (fx.sc && !fx.el.isConnected)) { dropFx(fx); return; }
    const r = fx.host.getBoundingClientRect();
    let ox, oy;
    if (fx.sc) {
      const sr = fx.sc.getBoundingClientRect();
      ox = sr.left + fx.sc.clientLeft - fx.sc.scrollLeft;
      oy = sr.top + fx.sc.clientTop - fx.sc.scrollTop;
    } else {
      const p = fx.panel ? fx.panel.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
      const cs = fx.clip.style;
      cs.left = p.left + "px"; cs.top = p.top + "px";
      cs.width = p.width + "px"; cs.height = p.height + "px";
      if (fx.panel) cs.borderRadius = getComputedStyle(fx.panel).borderRadius;
      ox = p.left; oy = p.top;
    }
    const es = fx.el.style;
    if (fx.kind === "chip") es.clipPath = chipCut(fx.host, r, fx.group);
    if (fx.sc) {
      const lim = stickyLimit(fx.sc);
      es.clipPath = lim > r.top ? `inset(${lim - r.top}px -200px -200px -200px)` : "";
    }
    es.left = (r.left - ox) + "px"; es.top = (r.top - oy) + "px";
    es.width = r.width + "px"; es.height = r.height + "px";
    if (r.width !== fx.w || r.height !== fx.h) {
      fx.w = r.width; fx.h = r.height;
      const rad = getComputedStyle(fx.host).borderTopLeftRadius;
      es.borderRadius = rad;
      if (fx.svg) updateGeometry(fx, r, parseFloat(rad) || 0);
    }
  }

  function tick() {
    fxs.forEach(place);
    rafId = fxs.size ? requestAnimationFrame(tick) : 0;
  }

  function updateGeometry(fx, box, r) {
    const W = cfg.width;
    const pw = box.width + W;
    const ph = box.height + W;
    const pr = Math.min(r + W / 2, pw / 2, ph / 2);
    const per = 2 * (pw + ph) - 8 * pr + 2 * Math.PI * pr;
    const so = per > 0 ? (Math.PI * pr / 4) / per * 100 : 0;
    fx.svg.style.setProperty("--gsn-r", r + "px");
    fx.svg.style.setProperty("--gsn-so", so.toFixed(3));
    fx.svg.style.setProperty("--gsn-so2", (so - 100).toFixed(3));
  }

  function refreshAll() {
    fxs.forEach((fx) => { fx.w = -1; place(fx); });
  }

  // ---------- наведение ----------
  let curHost = null;    // плитка под курсором (кандидат на змейку)
  let snakeFx = null;
  let ringFxs = [];
  let shadowFx = null;
  let last = null;
  let slowSince = null;
  let timer = null;

  function activate(host) {
    if (!host || host !== curHost || cfg.mode !== "hover") return;
    dropFx(snakeFx);
    snakeFx = makeFx(host, "snake");
  }

  function updateHover(target, speed, now) {
    const t = target && target.closest ? target : null;

    // кольцо: чип или кнопка play
    const ringHost = t ? t.closest(RING_SEL) : null;
    const group = ringHost ? chipGroup(ringHost) : [];
    if (group.length !== ringFxs.length || group.some((h, i) => h !== ringFxs[i].host)) {
      ringFxs.forEach(dropFx);
      ringFxs = group.map((h) => makeFx(h, "chip", group));
    }

    // тень подъёма карточки
    const shHost = t ? t.closest(SHADOW_SEL) : null;
    if (!shadowFx || shadowFx.host !== shHost) {
      dropFx(shadowFx); shadowFx = null;
      if (shHost) {
        shadowFx = makeFx(shHost, "shadow");
      }
    }

    // змейка
    if (cfg.mode !== "hover") return;
    const host = t ? t.closest(SNAKE_SEL) : null;
    if (host !== curHost) {
      dropFx(snakeFx); snakeFx = null;
      curHost = host;
      slowSince = null;
      clearTimeout(timer);
    }
    if (!host || snakeFx) return;

    clearTimeout(timer);
    timer = setTimeout(() => activate(host), cfg.delay);

    if (speed <= cfg.thr) {
      if (slowSince === null) slowSince = now;
      else if (now - slowSince >= cfg.delay) { clearTimeout(timer); activate(host); }
    } else {
      slowSince = null;
    }
  }

  document.addEventListener("mousemove", (e) => {
    const now = performance.now();
    const x = e.clientX, y = e.clientY;
    let speed = Infinity;
    if (last && now - last.t > 0 && now - last.t < 200) {
      speed = Math.hypot(x - last.x, y - last.y) / (now - last.t) * 1000; // px/s
    }
    last = { x, y, t: now };
    updateHover(e.target, speed, now);
  }, { passive: true });

  // идёт прокрутка → html.gsn-scrolling (полосы прокрутки показываются, потом гаснут)
  const SCROLLBAR_HIDE_MS = 900; // через сколько после остановки прокрутки полоса гаснет
  document.documentElement.classList.add("gsn-autohide");
  let scrollTimer = 0;
  document.addEventListener("scroll", () => {
    const c = document.documentElement.classList;
    if (!c.contains("gsn-scrolling")) c.add("gsn-scrolling");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => c.remove("gsn-scrolling"), SCROLLBAR_HIDE_MS);
  }, { passive: true, capture: true });

  // страница прокручена → body.gsn-scrolled: по нему CSS делает верхнюю полосу плотной.
  // Класс меняется только при пересечении порога, а не на каждое событие, и сбрасывается
  // при смене страницы (иначе на новой странице полоса осталась бы плотной в самом верху)
  document.addEventListener("scroll", (e) => {
    const t = e.target;
    if (!t || t.nodeType !== 1 || !t.firstElementChild || !t.firstElementChild.classList.contains("main-view-container__scroll-node-child")) return;
    document.body.classList.toggle("gsn-scrolled", t.scrollTop > 1);
  }, { passive: true, capture: true });
  try {
    // Spotify обновляет состояние истории и при прокрутке (запоминает позицию), поэтому
    // сбрасываем только когда поменялся адрес страницы
    let path = Spicetify.Platform.History.location.pathname;
    Spicetify.Platform.History.listen((loc) => {
      if (loc.pathname !== path) { path = loc.pathname; document.body.classList.remove("gsn-scrolled"); }
    });
  } catch (e) { /* без сброса при навигации */ }

  // при прокрутке под неподвижным курсором оказывается другой элемент
  document.addEventListener("scroll", () => {
    if (!last) return;
    updateHover(document.elementFromPoint(last.x, last.y), Infinity, performance.now());
  }, { passive: true, capture: true });

  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget) {
      clearTimeout(timer);
      dropFx(snakeFx); ringFxs.forEach(dropFx); dropFx(shadowFx);
      snakeFx = shadowFx = null; ringFxs = [];
      curHost = null;
      last = null;
    }
  });

  // ---------- ряды чипов и карусели: снимаем обрезку ----------
  // Ряд чипов и лента карточек лежат в контейнерах, которые обрезают всё за
  // своими краями: у чипов срезается тень, у карточки — верх, когда она
  // приподнимается при наведении. Идём от элемента вверх до большой области
  // прокрутки страницы и проверяем каждый контейнер: режет ли он (overflow или
  // встроенная оптимизация отрисовки contain/content-visibility) и хватает ли
  // ему места сверху и снизу. Если не хватает:
  //  • просто обрезает → разрешаем рисовать за краем (overflow-clip-margin);
  //  • прокручивается → запас padding сверху/снизу + такой же отрицательный
  //    margin; если раскладка сдвинулась — откатываем.
  const CHIP_PAD = 10;
  function unclipRow(el, PAD = CHIP_PAD) {
    const r = el.getBoundingClientRect();
    if (!r.height) return;
    const stop = scrollerOf(el);
    // проход 1: только чтение (иначе каждая запись стиля заставляет браузер
    // пересчитывать раскладку при следующем замере — на странице с каруселями
    // это давало зависания по 100–400 мс при первом наведении на ряд)
    const todo = [];
    for (let n = el.parentElement; n && n !== stop && n !== document.body; n = n.parentElement) {
      if (n.matches(PANEL)) break;
      if (n.dataset.gsnRow) continue;
      const cs = getComputedStyle(n);
      // запас уже задан в user.css (overflow:clip + overflow-clip-margin) — ничего не пишем
      const cm = /([\d.]+)px/.exec(cs.overflowClipMargin || "");
      if (cs.overflowX === "clip" && cs.overflowY === "clip" && cm && parseFloat(cm[1]) >= PAD) continue;
      const clipsOverflow = !(cs.overflowX === "visible" && cs.overflowY === "visible");
      const paintContain = /paint|strict|content/.test(cs.contain || "") || cs.contentVisibility === "auto";
      if (!clipsOverflow && !paintContain) continue;
      const a = n.getBoundingClientRect();
      if (a.top <= r.top - PAD && a.bottom >= r.bottom + PAD) continue; // места хватает
      todo.push({
        n, clipsOverflow, paintContain,
        scrolls: /auto|scroll/.test(cs.overflowX + cs.overflowY),
        pt: parseFloat(cs.paddingTop) || 0, pb: parseFloat(cs.paddingBottom) || 0,
        mt: parseFloat(cs.marginTop) || 0, mb: parseFloat(cs.marginBottom) || 0,
        old: n.getAttribute("style") || ""
      });
    }
    if (!todo.length) return;
    // проход 2: только запись
    const before = el.getBoundingClientRect();
    todo.forEach((t) => {
      const n = t.n;
      n.dataset.gsnRow = "1";
      if (t.paintContain) n.style.setProperty("overflow-clip-margin", PAD + "px", "important");
      if (!t.clipsOverflow) return;
      if (!t.scrolls) {
        n.style.setProperty("overflow", "clip", "important");
        n.style.setProperty("overflow-clip-margin", PAD + "px", "important");
        return;
      }
      n.style.setProperty("padding-top", (t.pt + PAD) + "px", "important");
      n.style.setProperty("padding-bottom", (t.pb + PAD) + "px", "important");
      n.style.setProperty("margin-top", (t.mt - PAD) + "px", "important");
      n.style.setProperty("margin-bottom", (t.mb - PAD) + "px", "important");
    });
    // проход 3: один замер; если раскладка сдвинулась — откатываем прокручиваемые
    const after = el.getBoundingClientRect();
    if (Math.abs(after.top - before.top) > 0.5 || Math.abs(after.left - before.left) > 0.5) {
      todo.forEach((t) => {
        if (!t.clipsOverflow || !t.scrolls) return;
        t.n.setAttribute("style", t.old);
        delete t.n.dataset.gsnRow;
      });
    }
  }
  let rowTimer = 0;
  function scanRows() {
    rowTimer = 0;
    document.querySelectorAll('[data-encore-id="chip"]:not([data-gsn-row-done])').forEach((c) => {
      c.dataset.gsnRowDone = "1";
      unclipRow(c);
    });
  }
  // запас под тень чипа считаем в следующем кадре после их появления, а не через 300 мс:
  // иначе ряд заметно «дорисовывается» с запозданием после перехода
  new MutationObserver(() => { if (!rowTimer) rowTimer = requestAnimationFrame(scanRows); })
    .observe(document.body, { childList: true, subtree: true });
  scanRows();

  // ---------- окно настроек ----------
  function openSettings() {
    const wrap = document.createElement("div");
    wrap.className = "gsn-modal";

    const sec = (text) => {
      const d = document.createElement("div");
      d.className = "gsn-sec";
      d.textContent = text;
      wrap.appendChild(d);
    };

    const row = (label, control, valueEl) => {
      const r = document.createElement("div");
      r.className = "gsn-row";
      const l = document.createElement("label");
      l.textContent = label;
      r.append(l, control);
      if (valueEl) r.appendChild(valueEl);
      wrap.appendChild(r);
      return r;
    };

    const select = (label, key, options) => {
      const s = document.createElement("select");
      options.forEach(([v, t]) => {
        const o = document.createElement("option");
        o.value = v; o.textContent = t;
        if (String(cfg[key]) === v) o.selected = true;
        s.appendChild(o);
      });
      s.addEventListener("change", () => { cfg[key] = s.value; save(); apply(); refreshCustom(); });
      return row(label, s);
    };

    const check = (label, key) => {
      const c = document.createElement("input");
      c.type = "checkbox";
      c.checked = !!cfg[key];
      c.addEventListener("change", () => { cfg[key] = c.checked; save(); apply(); });
      return row(label, c);
    };

    const range = (label, key, min, max, step, unit) => {
      const i = document.createElement("input");
      i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = cfg[key];
      const v = document.createElement("span");
      v.className = "gsn-val";
      v.textContent = cfg[key] + unit;
      i.addEventListener("input", () => {
        cfg[key] = parseFloat(i.value);
        v.textContent = cfg[key] + unit;
        save(); apply();
      });
      return row(label, i, v);
    };

    sec("Тема");
    range("Скругление панелей", "tRadius", 0, 32, 1, " px");
    range("Скругление обложек", "tRadiusSm", 0, 24, 1, " px");
    range("Плотность стекла", "tPanel", 20, 100, 5, "%");
    range("Размытие под стеклом", "tBlur", 0, 40, 1, " px");
    range("Затемнение обоев", "tDim", 0, 80, 2, "%");
    range("Засвет кольца кнопок", "tRingGlow", 0, 30, 1, " px");
    range("Яркость кольца", "tRingStrength", 0, 100, 2, "%");
    const hc = document.createElement("input");
    hc.type = "color"; hc.value = cfg.tHoverColor;
    hc.addEventListener("input", () => { cfg.tHoverColor = hc.value; save(); apply(); });
    row("Цвет при наведении", hc);
    range("Сила цвета при наведении", "tHoverAlpha", 0, 80, 2, "%");

    sec("Змейка: поведение");
    select("Режим", "mode", [["hover", "при наведении"], ["off", "выкл"]]);
    check("Держать кольцо и мерцать", "hold");
    range("Задержка запуска", "delay", 0, 1000, 10, " мс");
    range("Порог скорости мыши", "thr", 20, 1500, 10, " px/s");
    range("Длительность цикла", "speed", 0.5, 10, 0.05, " с");

    sec("Змейка: цвет");
    select("Схема", "scheme", Object.keys(SCHEMES).map((k) => [k, k]));
    const colorsBox = document.createElement("div");
    colorsBox.className = "gsn-colors";
    ["c1", "c2", "c3"].forEach((k) => {
      const c = document.createElement("input");
      c.type = "color"; c.value = cfg[k];
      c.addEventListener("input", () => { cfg[k] = c.value; save(); apply(); });
      colorsBox.appendChild(c);
    });
    const customRow = row("Свои цвета", colorsBox);
    const refreshCustom = () => { customRow.style.display = cfg.scheme === "Custom" ? "" : "none"; };
    refreshCustom();
    check("Перелив оттенков", "shift");
    range("Скорость перелива", "hue", 0.5, 10, 0.1, " с");

    sec("Змейка: вид");
    range("Толщина", "width", 1, 6, 0.5, " px");
    range("Яркость засвета", "glow", 0, 100, 5, "%");
    range("Размытие засвета", "blur", 0, 10, 0.5, " px");

    sec("Змейка: мерцание");
    range("Длительность", "pulseSpeed", 0.3, 10, 0.05, " с");
    range("Минимум яркости", "pulseMin", 0, 100, 5, "%");
    range("Максимум яркости", "pulseMax", 100, 250, 5, "%");

    const reset = document.createElement("button");
    reset.className = "gsn-reset";
    reset.textContent = "Сбросить по умолчанию";
    reset.addEventListener("click", () => {
      cfg = Object.assign({}, DEFAULTS);
      save(); apply();
      Spicetify.PopupModal.hide();
      setTimeout(openSettings, 50);
    });
    wrap.appendChild(reset);

    Spicetify.PopupModal.display({ title: "Graphite — настройки", content: wrap, isLarge: true });
  }

  new Spicetify.Menu.Item("Graphite: настройки", false, openSettings).register();

  apply();
})();

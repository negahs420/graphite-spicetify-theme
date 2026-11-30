// NAME: Graphite Snake
// VERSION: 1.10.95

(function graphiteSnake() {
  if (!window.Spicetify || !Spicetify.Menu || !Spicetify.PopupModal || !Spicetify.LocalStorage || !document.body) {
    setTimeout(graphiteSnake, 300);
    return;
  }

  const SCRIPT_VERSION = "1.10.95";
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
    hold: true,
    scheme: "default",
    c1: "#ff5e5e", c2: "#f9f871", c3: "#5ec8ff",
    shift: true,
    speed: 1,
    width: 1.5,             // px
    glow: 85,               // %
    blur: 6,                // px
    hue: 3,
    pulseSpeed: 5.35,
    pulseMin: 25,           // %
    pulseMax: 140,          // %
    delay: 90,
    thr: 300,
    tRadius: 24,
    tRadiusSm: 12,
    tPanel: 75,
    tBlur: 28,
    tDim: 30,
    tRingGlow: 25,
    tRingStrength: 100,
    tHoverColor: "#7a818c",
    tHoverAlpha: 26,
  };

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

  const style = document.createElement("style");
  style.id = "graphite-snake-style";
  style.textContent = `
@property --gsn-hr { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@property --gsn-br { syntax: '<number>'; inherits: false; initial-value: 1; }

#gsn-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }
.gsn-clip { position: fixed; overflow: hidden; pointer-events: none; }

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

html.gsn-autohide .os-scrollbar { opacity: 0; transition: opacity 0.25s ease; }
html.gsn-autohide.gsn-scrolling .os-scrollbar,
html.gsn-autohide .os-scrollbar:hover,
html.gsn-autohide .os-scrollbar:active { opacity: 1; transition: opacity 0.015s linear; }
/* ---------- settings window ---------- */
.gsn-modal { display: flex; flex-direction: column; gap: 16px; font-size: 14px; color: var(--spice-text); min-width: 0; }
.gsn-tabs { display: flex; gap: 8px; }
.gsn-tab {
  padding: 8px 18px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 600;
  background: var(--spice-highlight); color: var(--spice-subtext); transition: background 0.15s, color 0.15s;
}
.gsn-tab:hover { color: var(--spice-text); }
.gsn-tab.gsn-on { background: var(--spice-button); color: var(--spice-main); }
.gsn-panel { display: none; flex-direction: column; gap: 14px; max-height: 62vh; overflow-y: auto; padding-right: 6px; }
/* scrollbar like in the theme: thin (4px), rounded, accent colour */
.gsn-panel::-webkit-scrollbar { width: 10px; }
/* no arrow buttons (the little triangles) on the scrollbar */
.gsn-panel::-webkit-scrollbar-button, .gsn-modal ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
.gsn-panel::-webkit-scrollbar-corner { background: transparent; }
.gsn-panel::-webkit-scrollbar-track { background: transparent; }
.gsn-panel::-webkit-scrollbar-thumb {
  background: color-mix(in srgb, var(--g-acc, var(--spice-button)) 40%, transparent);
  border: 3px solid transparent; background-clip: content-box; border-radius: 999px;
}
.gsn-panel::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--g-acc, var(--spice-button)) 70%, transparent); background-clip: content-box; }
.gsn-panel::-webkit-scrollbar-thumb:active { background: var(--g-acc, var(--spice-button)); background-clip: content-box; }
.gsn-panel.gsn-on { display: flex; }
.gsn-card {
  display: flex; flex-direction: column; gap: 4px; padding: 14px 16px 12px; border-radius: 14px;
  background: color-mix(in srgb, var(--spice-highlight) 70%, transparent);
  border: 1px solid color-mix(in srgb, var(--spice-text) 8%, transparent);
}
.gsn-sec { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--spice-subtext); margin-bottom: 6px; }
.gsn-row { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.4fr) 64px; align-items: center; gap: 14px; padding: 7px 0; }
.gsn-row + .gsn-row { border-top: 1px solid color-mix(in srgb, var(--spice-text) 6%, transparent); }
.gsn-lab { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.gsn-lab b { font-weight: 500; }
.gsn-lab small { color: var(--spice-subtext); font-size: 12px; line-height: 1.35; }
.gsn-ctl { grid-column: 2 / 4; display: flex; align-items: center; min-width: 0; }
.gsn-row.gsn-has-val .gsn-ctl { grid-column: 2; }
.gsn-val {
  justify-self: end; min-width: 54px; text-align: center; padding: 3px 8px; border-radius: 8px; font-size: 12px;
  color: var(--spice-text); background: color-mix(in srgb, var(--spice-main) 60%, transparent); font-variant-numeric: tabular-nums;
}
.gsn-row input[type=range] {
  -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 4px; outline: none; cursor: pointer;
  background: color-mix(in srgb, var(--spice-text) 18%, transparent);
}
.gsn-row input[type=range]::-webkit-slider-thumb {
  -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: var(--spice-button);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--spice-button) 22%, transparent); transition: box-shadow 0.15s;
}
.gsn-row input[type=range]:hover::-webkit-slider-thumb { box-shadow: 0 0 0 6px color-mix(in srgb, var(--spice-button) 30%, transparent); }
.gsn-row select {
  width: 100%; background: var(--spice-main); color: var(--spice-text); font: inherit; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--spice-text) 15%, transparent); border-radius: 10px; padding: 7px 10px;
}
.gsn-row input[type=checkbox] {
  -webkit-appearance: none; appearance: none; width: 38px; height: 22px; border-radius: 999px; position: relative; cursor: pointer;
  background: color-mix(in srgb, var(--spice-text) 22%, transparent); transition: background 0.15s; flex: none;
}
.gsn-row input[type=checkbox]::after {
  content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%;
  background: var(--spice-text); transition: transform 0.15s, background 0.15s;
}
.gsn-row input[type=checkbox]:checked { background: var(--spice-button); }
.gsn-row input[type=checkbox]:checked::after { transform: translateX(16px); background: var(--spice-main); }
.gsn-colors { display: flex; gap: 8px; }
.gsn-colors input, .gsn-ctl > input[type=color] {
  width: 44px; height: 30px; padding: 0; border: 0; border-radius: 8px; background: none; cursor: pointer;
}
.gsn-prev { display: flex; align-items: center; justify-content: center; padding: 14px 0 10px; }
.gsn-prev-tile {
  position: relative; width: 220px; height: 88px; border-radius: 12px; cursor: pointer;
  background: color-mix(in srgb, var(--spice-card) 80%, transparent); display: flex; align-items: center; justify-content: center;
  color: var(--spice-subtext); font-size: 12px;
}
.gsn-prev-tile .gsn-fx { inset: 0; }
.gsn-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.gsn-foot small { color: var(--spice-subtext); }
.gsn-reset {
  padding: 9px 18px; border-radius: 999px; border: 0; cursor: pointer; font: inherit; font-weight: 600;
  background: var(--spice-highlight); color: var(--spice-text); transition: background 0.15s;
}
.gsn-reset:hover { background: color-mix(in srgb, var(--spice-highlight) 70%, var(--spice-button)); }
`;
  document.head.appendChild(style);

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

  const PANEL = ".Root__nav-bar, .Root__main-view, .Root__right-sidebar, .Root__now-playing-bar, .Root__globalNav";
  const RING_SEL = '[data-encore-id="chip"]';
  const SHADOW_SEL = '[data-encore-id="card"], .main-card-card';
  const STICKY_SEL = ".main-topBar-container, .main-home-filterChipsContainer, .main-trackList-trackListHeader, .artist-artistDiscography-topBar";

  function stickyLimit(sc) {
    const panel = sc.closest(PANEL) || document;
    const sr = sc.getBoundingClientRect();
    const bars = [...panel.querySelectorAll(STICKY_SEL)].map((el) => el.getBoundingClientRect())
      .filter((b) => b.height > 0 && b.right > sr.left && b.left < sr.right)
      .sort((x, y) => x.top - y.top);
    let lim = -Infinity, edge = sr.top;
    bars.forEach((b) => {
      if (b.top <= edge + 8 && b.bottom > edge) { lim = edge = b.bottom; }
    });
    return lim;
  }

  function pill(x, y, w, h, rad) {
    const r = Math.min(rad, h / 2, w / 2);
    return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}` +
      `A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
      `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
  }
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

  let curHost = null;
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

    const ringHost = t ? t.closest(RING_SEL) : null;
    const group = ringHost ? chipGroup(ringHost) : [];
    if (group.length !== ringFxs.length || group.some((h, i) => h !== ringFxs[i].host)) {
      ringFxs.forEach(dropFx);
      ringFxs = group.map((h) => makeFx(h, "chip", group));
    }

    const shHost = t ? t.closest(SHADOW_SEL) : null;
    if (!shadowFx || shadowFx.host !== shHost) {
      dropFx(shadowFx); shadowFx = null;
      if (shHost) {
        shadowFx = makeFx(shHost, "shadow");
      }
    }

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

  const SCROLLBAR_HIDE_MS = 900;
  document.documentElement.classList.add("gsn-autohide");
  let scrollTimer = 0;
  document.addEventListener("scroll", () => {
    const c = document.documentElement.classList;
    if (!c.contains("gsn-scrolling")) c.add("gsn-scrolling");
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => c.remove("gsn-scrolling"), SCROLLBAR_HIDE_MS);
  }, { passive: true, capture: true });

  document.addEventListener("scroll", (e) => {
    const t = e.target;
    if (!t || t.nodeType !== 1 || !t.firstElementChild || !t.firstElementChild.classList.contains("main-view-container__scroll-node-child")) return;
    document.body.classList.toggle("gsn-scrolled", t.scrollTop > 1);
  }, { passive: true, capture: true });
  try {
    let path = Spicetify.Platform.History.location.pathname;
    Spicetify.Platform.History.listen((loc) => {
      if (loc.pathname !== path) { path = loc.pathname; document.body.classList.remove("gsn-scrolled"); }
    });
  } catch (e) {  }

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

  const CHIP_PAD = 10;
  function unclipRow(el, PAD = CHIP_PAD) {
    const r = el.getBoundingClientRect();
    if (!r.height) return;
    const stop = scrollerOf(el);
    const todo = [];
    for (let n = el.parentElement; n && n !== stop && n !== document.body; n = n.parentElement) {
      if (n.matches(PANEL)) break;
      if (n.dataset.gsnRow) continue;
      const cs = getComputedStyle(n);
      const cm = /([\d.]+)px/.exec(cs.overflowClipMargin || "");
      if (cs.overflowX === "clip" && cs.overflowY === "clip" && cm && parseFloat(cm[1]) >= PAD) continue;
      const clipsOverflow = !(cs.overflowX === "visible" && cs.overflowY === "visible");
      const paintContain = /paint|strict|content/.test(cs.contain || "") || cs.contentVisibility === "auto";
      if (!clipsOverflow && !paintContain) continue;
      const a = n.getBoundingClientRect();
      if (a.top <= r.top - PAD && a.bottom >= r.bottom + PAD) continue;
      todo.push({
        n, clipsOverflow, paintContain,
        scrolls: /auto|scroll/.test(cs.overflowX + cs.overflowY),
        pt: parseFloat(cs.paddingTop) || 0, pb: parseFloat(cs.paddingBottom) || 0,
        mt: parseFloat(cs.marginTop) || 0, mb: parseFloat(cs.marginBottom) || 0,
        old: n.getAttribute("style") || ""
      });
    }
    if (!todo.length) return;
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
  new MutationObserver(() => { if (!rowTimer) rowTimer = requestAnimationFrame(scanRows); })
    .observe(document.body, { childList: true, subtree: true });
  scanRows();

  let lastTab = "theme";
  function openSettings() {
    const mk = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const wrap = mk("div", "gsn-modal");
    const tabsBar = mk("div", "gsn-tabs");
    wrap.appendChild(tabsBar);

    const tabs = {};
    let panel = null, card = null;
    const addTab = (id, label) => {
      const btn = mk("button", "gsn-tab", label);
      const pan = mk("div", "gsn-panel");
      btn.addEventListener("click", () => show(id));
      tabsBar.appendChild(btn);
      wrap.appendChild(pan);
      tabs[id] = { btn, pan };
      panel = pan;
    };
    const show = (id) => {
      lastTab = id;
      Object.entries(tabs).forEach(([k, t]) => {
        t.btn.classList.toggle("gsn-on", k === id);
        t.pan.classList.toggle("gsn-on", k === id);
      });
    };
    const sec = (text) => {
      card = mk("div", "gsn-card");
      card.appendChild(mk("div", "gsn-sec", text));
      panel.appendChild(card);
    };

    let preview = () => {};
    const commit = () => { save(); apply(); preview(); };

    const row = (label, control, valueEl, hint) => {
      const r = mk("div", "gsn-row" + (valueEl ? " gsn-has-val" : ""));
      const l = mk("div", "gsn-lab");
      l.appendChild(mk("b", "", label));
      if (hint) l.appendChild(mk("small", "", hint));
      const c = mk("div", "gsn-ctl");
      c.appendChild(control);
      r.append(l, c);
      if (valueEl) r.appendChild(valueEl);
      card.appendChild(r);
      return r;
    };

    const select = (label, key, options, hint) => {
      const s = document.createElement("select");
      options.forEach(([v, t]) => {
        const o = document.createElement("option");
        o.value = v; o.textContent = t;
        if (String(cfg[key]) === v) o.selected = true;
        s.appendChild(o);
      });
      s.addEventListener("change", () => { cfg[key] = s.value; commit(); refreshCustom(); });
      return row(label, s, null, hint);
    };

    const check = (label, key, hint) => {
      const c = document.createElement("input");
      c.type = "checkbox";
      c.checked = !!cfg[key];
      c.addEventListener("change", () => { cfg[key] = c.checked; commit(); });
      return row(label, c, null, hint);
    };

    const range = (label, key, min, max, step, unit, hint) => {
      const i = document.createElement("input");
      i.type = "range"; i.min = min; i.max = max; i.step = step; i.value = cfg[key];
      const v = mk("span", "gsn-val", cfg[key] + unit);
      i.addEventListener("input", () => {
        cfg[key] = parseFloat(i.value);
        v.textContent = cfg[key] + unit;
        commit();
      });
      return row(label, i, v, hint);
    };

    // ---------- Theme ----------
    addTab("theme", "Theme");
    sec("Shape");
    range("Panel corner radius", "tRadius", 0, 32, 1, " px");
    range("Cover corner radius", "tRadiusSm", 0, 24, 1, " px", "Album covers, tiles and library rows");
    sec("Glass and wallpaper");
    range("Glass opacity", "tPanel", 20, 100, 5, "%", "How solid the panels are");
    range("Glass blur", "tBlur", 0, 40, 1, " px", "Blur behind the panels; lower it on a weak GPU");
    range("Wallpaper dimming", "tDim", 0, 80, 2, "%");
    sec("Buttons and hover");
    range("Button ring glow", "tRingGlow", 0, 30, 1, " px");
    range("Ring brightness", "tRingStrength", 0, 100, 2, "%");
    const hc = document.createElement("input");
    hc.type = "color"; hc.value = cfg.tHoverColor;
    hc.addEventListener("input", () => { cfg.tHoverColor = hc.value; commit(); });
    row("Hover color", hc, null, "Tint of a tile under the cursor");
    range("Hover color strength", "tHoverAlpha", 0, 80, 2, "%");

    // ---------- Snake ----------
    addTab("snake", "Snake");
    sec("Preview");
    const prev = mk("div", "gsn-prev");
    const tile = mk("div", "gsn-prev-tile", "Hover to replay");
    prev.appendChild(tile);
    card.appendChild(prev);
    preview = () => {
      tile.querySelectorAll(".gsn-fx").forEach((n) => n.remove());
      if (cfg.mode !== "hover") return;
      const fx = { svg: makeSvg() };
      const el = mk("div", "gsn-fx gsn-snake");
      el.appendChild(fx.svg);
      tile.appendChild(el);
      updateGeometry(fx, { width: 220, height: 88 }, 12);
    };
    tile.addEventListener("mouseenter", () => preview());
    preview();

    sec("Behavior");
    select("Mode", "mode", [["hover", "On hover"], ["off", "Off"]]);
    check("Keep ring and flicker", "hold", "After drawing, keep the closed ring glowing while hovering");
    range("Start delay", "delay", 0, 1000, 10, " ms", "How long the mouse must rest on a tile");
    range("Mouse speed threshold", "thr", 20, 1500, 10, " px/s", "Faster than this counts as a fly-over");
    range("Cycle duration", "speed", 0.5, 10, 0.05, " s", "Time to draw the full outline");

    sec("Color");
    select("Scheme", "scheme", Object.keys(SCHEMES).map((k) => [k, k]));
    const colorsBox = mk("div", "gsn-colors");
    ["c1", "c2", "c3"].forEach((k) => {
      const c = document.createElement("input");
      c.type = "color"; c.value = cfg[k];
      c.addEventListener("input", () => { cfg[k] = c.value; commit(); });
      colorsBox.appendChild(c);
    });
    const customRow = row("Custom colors", colorsBox, null, "Used with the \"Custom\" scheme");
    const refreshCustom = () => { customRow.style.display = cfg.scheme === "Custom" ? "" : "none"; };
    refreshCustom();
    check("Hue shift", "shift", "Slowly rotate the colors");
    range("Hue shift period", "hue", 0.5, 10, 0.1, " s", "Time for a full color circle");

    sec("Look");
    range("Thickness", "width", 1, 6, 0.5, " px");
    range("Glow brightness", "glow", 0, 100, 5, "%");
    range("Glow blur", "blur", 0, 10, 0.5, " px");

    sec("Flicker");
    range("Period", "pulseSpeed", 0.3, 10, 0.05, " s", "Time of one brightness pulse");
    range("Min brightness", "pulseMin", 0, 100, 5, "%");
    range("Max brightness", "pulseMax", 100, 250, 5, "%");

    // ---------- footer ----------
    const foot = mk("div", "gsn-foot");
    const reset = mk("button", "gsn-reset", "Reset to defaults");
    reset.addEventListener("click", () => {
      cfg = Object.assign({}, DEFAULTS);
      save(); apply();
      Spicetify.PopupModal.hide();
      setTimeout(openSettings, 50);
    });
    foot.append(mk("small", "", "Changes are applied and saved instantly"), reset);
    wrap.appendChild(foot);

    show(lastTab);
    Spicetify.PopupModal.display({ title: "Graphite — settings", content: wrap, isLarge: true });

    // the snake runs around the settings window itself; it removes itself when the window closes
    // Only the inner panel scrolls: Spotify's own container must not get a second scrollbar,
    // so its clipping/height limits are lifted and the panel is sized to fit the window
    const fit = (dlg) => {
      const p = tabs[lastTab].pan;
      const chrome = dlg.getBoundingClientRect().height - p.getBoundingClientRect().height;
      p.style.maxHeight = Math.max(240, Math.floor(innerHeight * 0.94 - chrome)) + "px";
    };
    const attach = (tries = 0) => {
      const dlg = wrap.closest(".GenericModal") || wrap.closest('[role="dialog"]');
      if (!dlg) { if (tries < 20) setTimeout(() => attach(tries + 1), 50); return; }
      for (let n = wrap.parentElement; n; n = n.parentElement) {
        n.style.setProperty("overflow", "visible", "important");
        n.style.setProperty("max-height", "none", "important");
        n.style.setProperty("height", "auto", "important");
        if (n === dlg) break;
      }
      fit(dlg);
      Object.values(tabs).forEach((t) => t.btn.addEventListener("click", () => fit(dlg)));
      window.addEventListener("resize", function onResize() {
        if (!dlg.isConnected) window.removeEventListener("resize", onResize); else fit(dlg);
      });
      if (cfg.mode === "hover") makeFx(dlg, "snake");
    };
    attach();
  }

  new Spicetify.Menu.Item("Graphite: settings", false, openSettings).register();

  apply();
})();

// scene-kit.js: a small canvas toolkit for channel-identity test scenes.
//
// A test scene is a single 1280x720 frame drawn in code. Every option that
// a step compares (stroke style, background, palette, fonts...) is a URL
// parameter, so one scene can be rendered once per option and the only
// thing that changes between renders is the variable being decided.
//
//   const K = makeKit(canvas, {
//     style: 'vector',            // vector | marker | chalk | paper
//     background: 'dark',         // white | grid | tint | dark | terminal
//     palette: 'night',           // preset name, or an object (see PALETTES)
//     fonts: 'round',             // preset name, or an object (see FONTSETS)
//   });
//   await K.ready();
//   K.bg(); K.shape(K.ell(640, 360, 80, 60), K.C.skin); K.text('Hello', 640, 520, 48);
//
// Every helper draws into K.cx. K.withRim(fn) draws fn on an offscreen
// layer and stamps a light halo around it, so dark outlines stay readable
// on dark backgrounds.
(function (global) {
  const W = 1280, H = 720;

  const PALETTES = {
    // bg, panel (chart/card fill), grid, line (free-standing strokes on bg),
    // accent, up, down, hi (highlighter / sticky note), bubble, outline
    paper:    { bg: '#ffffff', panel: '#ffffff', grid: '#e7eaef', line: '#1f2430', accent: '#2563eb', up: '#1f9d55', down: '#e5383b', hi: '#ffd84d', bubble: '#ffffff', outline: '#1f2430' },
    night:    { bg: '#0f1a2c', panel: '#16233a', grid: '#22324d', line: '#e8edf4', accent: '#38d4f0', up: '#34d399', down: '#ff6b7d', hi: '#ffd84d', bubble: '#ffffff', outline: '#0a1220' },
    graphite: { bg: '#17181b', panel: '#212327', grid: '#2f3237', line: '#ece8df', accent: '#e8c06a', up: '#5cc08a', down: '#ef7558', hi: '#e8c06a', bubble: '#f5efe2', outline: '#0e0f11' },
    indigo:   { bg: '#14112b', panel: '#1e1a42', grid: '#2d285a', line: '#eeeaff', accent: '#b388ff', up: '#3ee08f', down: '#ff5c8a', hi: '#ffe14d', bubble: '#ffffff', outline: '#0c0a1c' },
    forest:   { bg: '#102019', panel: '#173026', grid: '#24443a', line: '#e9f2ea', accent: '#f2a541', up: '#7bd88f', down: '#ff7a6b', hi: '#f2a541', bubble: '#f7f3e8', outline: '#08130e' },
  };

  // role -> [family, weight, size scale, uppercase?]
  // title: headlines; label: speech and annotations; data: numbers and tickers
  const FONTSETS = {
    round:     { title: ['Fredoka', 600, 1, 1], label: ['Fredoka', 500, 1, 0], data: ['Fredoka', 600, 1, 0] },
    terminal:  { title: ['Space Grotesk', 700, 1, 1], label: ['Space Grotesk', 500, 0.86, 0], data: ['JetBrains Mono', 800, 0.9, 0] },
    editorial: { title: ['Oswald', 700, 1.18, 1], label: ['Inter', 600, 0.88, 0], data: ['IBM Plex Mono', 600, 0.9, 0] },
    scribble:  { title: ['Bricolage Grotesque', 800, 1, 1], label: ['Caveat', 700, 1.22, 0], data: ['JetBrains Mono', 800, 0.9, 0] },
  };

  // Character fill colours per stroke style (palette colours override up/down/panel/hi).
  const CHAR = {
    skin: '#f2b98f', hair: '#3b2a20', fur: '#b86f45', snout: '#f5c8ae', horn: '#fff4dc', sweat: '#7cc8f2',
    bill: '#7fd17a', billDark: '#23793a', stick: '#6b4426', eyeW: '#ffffff', ring: '#f0b429',
  };

  function makeKit(canvas, opt = {}) {
    let cx = canvas.getContext('2d');
    const P = Object.assign({}, typeof opt.palette === 'object' ? opt.palette : PALETTES[opt.palette || 'night']);
    const FS = typeof opt.fonts === 'object' ? opt.fonts : FONTSETS[opt.fonts || 'round'];
    const BG = opt.background || 'dark';
    const STYLE = opt.style || 'vector';
    let seed = opt.seed || 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const R = (a, b) => a + (b - a) * rnd();

    // ---------- geometry ----------
    function noise1(n) {
      const k = Array.from({ length: n + 3 }, () => R(-1, 1));
      return t => { const x = t * n, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return k[i] * (1 - s) + k[i + 1] * s; };
    }
    function resample(pts, step = 3) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / step));
        for (let j = 1; j <= n; j++) out.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n]);
      }
      return out;
    }
    function poly(pts, close = true) { cx.beginPath(); pts.forEach(([x, y], i) => i ? cx.lineTo(x, y) : cx.moveTo(x, y)); if (close) cx.closePath(); }
    function wobbly(pts, wob, closed) {
      if (closed) pts = [...pts, pts[0]];
      const p = resample(pts), nz = noise1(Math.max(2, Math.round(p.length / 25)));
      return p.map(([x, y], i) => {
        const [a, b] = p[Math.max(0, i - 1)], [c, d] = p[Math.min(p.length - 1, i + 1)];
        const dx = c - a, dy = d - b, L = Math.hypot(dx, dy) || 1, o = nz(i / p.length) * wob;
        return [x - dy / L * o, y + dx / L * o];
      });
    }

    // ---------- backgrounds ----------
    function gridLines(minor, major, step = 40) {
      cx.lineWidth = 1;
      for (let k = 0; k <= W; k += step) { cx.strokeStyle = k % (step * 5) ? minor : major; cx.beginPath(); cx.moveTo(k + .5, 0); cx.lineTo(k + .5, H); cx.stroke(); }
      for (let k = 0; k <= H; k += step) { cx.strokeStyle = k % (step * 5) ? minor : major; cx.beginPath(); cx.moveTo(0, k + .5); cx.lineTo(W, k + .5); cx.stroke(); }
    }
    function vignette(a = 0.45) {
      const g = cx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    }
    const BACKGROUNDS = {
      white() { cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, H); },
      grid() { cx.fillStyle = '#f7f8fa'; cx.fillRect(0, 0, W, H); gridLines('#e7eaef', '#d6dbe3'); },
      tint() { cx.fillStyle = '#e4ecf7'; cx.fillRect(0, 0, W, H); },
      dark() { cx.fillStyle = P.bg; cx.fillRect(0, 0, W, H); },
      terminal() { cx.fillStyle = P.bg; cx.fillRect(0, 0, W, H); cx.globalAlpha = 0.5; gridLines(P.grid, P.grid, 48); cx.globalAlpha = 1; vignette(0.5); },
    };
    const darkBg = BG === 'dark' || BG === 'terminal';

    // ---------- stroke styles ----------
    const STYLES = {
      vector: {
        jit: 0, ink: P.outline,
        stroke(pts, w, color, closed) { cx.strokeStyle = color; cx.lineWidth = w * 1.05; cx.lineCap = 'round'; cx.lineJoin = 'round'; poly(pts, closed); cx.stroke(); },
        fill(pts, color) { cx.fillStyle = color; poly(pts); cx.fill(); },
        dot(x, y, r, color) { cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); },
      },
      marker: {
        jit: 1, ink: '#1a1a1a',
        stroke(pts, w, color, closed) {
          if (closed) pts = [...pts, pts[0]];
          const p = resample(pts), nz = noise1(Math.max(2, Math.round(p.length / 25))), wz = noise1(Math.max(2, Math.round(p.length / 18)));
          cx.strokeStyle = color; cx.lineCap = 'round'; cx.lineJoin = 'round';
          for (let i = 1; i < p.length; i++) {
            const t = i / p.length, [x0, y0] = p[i - 1], [x1, y1] = p[i];
            const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, o = nz(t) * 1.4;
            const taper = closed ? 1 : Math.min(1, t * 8, (1 - t) * 8) * 0.6 + 0.4;
            cx.lineWidth = w * (0.85 + 0.3 * wz(t)) * taper;
            cx.beginPath(); cx.moveTo(x0 + nx * o, y0 + ny * o); cx.lineTo(x1 + nx * o, y1 + ny * o); cx.stroke();
          }
        },
        fill(pts, color) { const ox = R(-2, 2), oy = R(-2, 2); cx.fillStyle = color; poly(pts.map(([x, y]) => [x + ox, y + oy])); cx.fill(); },
        dot(x, y, r, color) { cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); },
      },
      chalk: {
        jit: 1, ink: '#f2f0e6',
        stroke(pts, w, color, closed) {
          cx.strokeStyle = color; cx.lineCap = 'round'; cx.lineJoin = 'round';
          for (let k = 0; k < 3; k++) {
            const p = wobbly(pts, 1.6, closed).map(([x, y]) => [x + R(-0.9, 0.9), y + R(-0.9, 0.9)]);
            cx.globalAlpha = 0.42; cx.lineWidth = Math.max(1.4, w * 0.42); poly(p, false); cx.stroke();
            cx.globalAlpha = 0.5; cx.fillStyle = color;
            for (let i = 0; i < p.length; i += 2) cx.fillRect(p[i][0] + R(-w * 0.6, w * 0.6), p[i][1] + R(-w * 0.6, w * 0.6), 1.3, 1.3);
          }
          cx.globalAlpha = 1;
        },
        fill(pts, color) {
          cx.save(); poly(pts); cx.clip(); cx.globalAlpha = 0.16; cx.fillStyle = color; cx.fill();
          const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          cx.strokeStyle = color; cx.lineCap = 'round';
          for (let s = x0 - (y1 - y0); s < x1; s += 6.5) {
            cx.globalAlpha = R(0.35, 0.6); cx.lineWidth = R(1.6, 2.6);
            cx.beginPath(); cx.moveTo(s + R(-2, 2), y1 + 4); cx.lineTo(s + (y1 - y0) * 0.75 + R(-2, 2), y0 - 4); cx.stroke();
          }
          cx.restore(); cx.globalAlpha = 1;
        },
        dot(x, y, r, color) { cx.globalAlpha = 0.85; cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.globalAlpha = 1; },
      },
      paper: {
        jit: 0.6, ink: '#2a2622', noOutline: true,
        torn(pts) { return resample([...pts, pts[0]], 5).map(([x, y]) => [x + R(-1.3, 1.3), y + R(-1.3, 1.3)]); },
        shadow(on, d = 5) { cx.shadowColor = on ? 'rgba(60,40,20,0.33)' : 'transparent'; cx.shadowBlur = on ? d * 1.4 : 0; cx.shadowOffsetX = on ? d * 0.6 : 0; cx.shadowOffsetY = on ? d * 0.9 : 0; },
        fill(pts, color) {
          const t = this.torn(pts); this.shadow(true); cx.fillStyle = color; poly(t); cx.fill(); this.shadow(false);
          cx.save(); poly(t); cx.clip();
          const xs = t.map(p => p[0]), ys = t.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
          const n = Math.min(900, (x1 - x0) * (y1 - y0) / 40);
          for (let i = 0; i < n; i++) { cx.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.10)'; cx.fillRect(R(x0, x1), R(y0, y1), 1.6, 1.6); }
          cx.restore();
        },
        stroke(pts, w, color, closed) {
          const p = wobbly(pts, 0.6, closed); this.shadow(true, Math.min(4, w * 0.7));
          cx.strokeStyle = color; cx.lineWidth = Math.max(2.5, w * 1.15); cx.lineCap = 'butt'; cx.lineJoin = 'miter'; cx.miterLimit = 3;
          poly(p, false); cx.stroke(); this.shadow(false);
        },
        dot(x, y, r, color) { this.shadow(true, 2); cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); this.shadow(false); },
      },
    };
    const S = STYLES[STYLE];
    const INK = S.ink;
    const C = Object.assign({}, CHAR, { card: P.panel, red: P.down, green: P.up, note: P.hi, bubble: P.bubble, line: P.line });
    if (darkBg) C.stick = '#d9b48a';

    // ---------- primitives ----------
    const stroke = (p, w = 4, c = INK, closed = false) => S.stroke(p, w, c, closed);
    const fill = (p, c) => S.fill(p, c);
    const shape = (p, c, w = 4.5) => { S.fill(p, c); if (!S.noOutline) S.stroke(p, w, INK, true); };
    const dot = (x, y, r, c = INK) => S.dot(x, y, r, c);
    const ell = (x, y, rx, ry, n = 48, j = 0.03) => Array.from({ length: n }, (_, i) => {
      const a = i / n * Math.PI * 2, k = 1 + R(-j, j) * S.jit; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
    });
    const arc = (x, y, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
    const rrect = (x, y, w, h, r = 12, n = 6) => {
      const out = [], c = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
      c.forEach(([cx0, cy0, a0]) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; out.push([cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r]); } });
      return out;
    };

    function text(s, x, y, size, color = darkBg ? P.line : INK, o = {}) {
      const [fam, wt, k, up] = FS[o.role || 'label'];
      cx.save(); cx.translate(x, y); cx.rotate(o.rot || 0);
      cx.font = `${wt} ${size * k}px "${fam}"`; cx.textAlign = o.align || 'center'; cx.textBaseline = 'middle';
      cx.fillStyle = color; cx.fillText(up ? s.toUpperCase() : s, 0, 0); cx.restore();
    }

    // Draw fn on an offscreen layer, stamp a halo of `color` around its silhouette, then the layer itself.
    function withRim(fn, color = '#f3efe4', r = 3.5) {
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const main = cx; cx = off.getContext('2d');
      try { fn(); } finally { cx = main; }
      const sil = document.createElement('canvas'); sil.width = W; sil.height = H;
      const sx = sil.getContext('2d'); sx.drawImage(off, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = color; sx.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cx.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); }
      cx.drawImage(off, 0, 0);
    }

    async function ready() {
      const loads = Object.values(FS).map(([f, w]) => document.fonts.load(`${w} 40px "${f}"`));
      await Promise.all(loads); await document.fonts.ready;
    }

    return {
      W, H, P, C, S, FS, INK, BG, STYLE, darkBg,
      get cx() { return cx; },
      rnd, R, reseed(s) { seed = s; },
      bg: () => (BACKGROUNDS[BG] || BACKGROUNDS.dark)(), vignette,
      poly, resample, wobbly, noise1,
      stroke, fill, shape, dot, ell, arc, rrect, text, withRim, ready,
    };
  }

  // Easing used by the motion tests (rubber-hose bounce, overshoot, etc.).
  const EASE = {
    clamp: t => Math.max(0, Math.min(1, t)),
    outCubic: t => 1 - Math.pow(1 - t, 3),
    outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
    outElastic: t => t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1,
    // progress of a beat that starts at t0 and lasts d seconds
    beat: (t, t0, d) => Math.max(0, Math.min(1, (t - t0) / d)),
  };

  global.makeKit = makeKit;
  global.KIT_PALETTES = PALETTES;
  global.KIT_FONTSETS = FONTSETS;
  global.EASE = EASE;
})(window);

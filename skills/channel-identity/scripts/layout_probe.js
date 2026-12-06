// layout_probe.js: measure the type and the use of space on a canvas frame.
// Load it with a <script> tag BEFORE the scene draws. It wraps CanvasRenderingContext2D.fillText, so it works with
// any drawing code, and adds window.__LAYOUT_REPORT(), which scripts/layout_check.mjs calls after the frame is drawn.
//
// Optional hooks the scene can call:
//   __mark(ctx, pts)  register data points (or __mark(pts) for the page's main context) (e.g. a chart line) so labels that sit on top of the data are flagged
//   __decor(fn)       draw fn without checking its text (props inside a character, background lettering)
//   __src(fn)         draw fn as the source line (its own, smaller floor; exempt from the word count)
//
// Rules for a 720-px-tall frame (they scale with the canvas height). Why these numbers: most YouTube views are on
// phones; held upright, a 16:9 video is about 390 px wide, so 1280-px text shrinks to ~30 %. 28 px becomes ~8.5 px
// (the floor) and 40 px ~12 px (comfortable). HyperFrames' review warns under 2.6 % of the short side (19 px at 720).
(() => {
  const BASE = { floor: 28, src: 18, words: 26, coverW: 0.85, coverH: 0.72, hole: 0.2 };
  const L = window.__LAYOUT = { texts: [], marks: [], decor: 0, src: 0 };
  window.__decor = f => { L.decor++; try { f(); } finally { L.decor--; } };
  window.__src = f => { L.src++; try { f(); } finally { L.src--; } };
  window.__mark = (ctx, pts) => { if (Array.isArray(ctx)) { pts = ctx; ctx = window.cx || document.querySelector('canvas').getContext('2d'); }
    const m = ctx.getTransform(); pts.forEach(([x, y]) => L.marks.push([m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f])); };
  const fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (s, x, y, maxW) {
    const str = String(s);
    if (str.trim()) {
      const m = this.getTransform(), sc = Math.hypot(m.a, m.b), em = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 10])[1]);
      const t = this.measureText(str), x0 = x - t.actualBoundingBoxLeft, x1 = x + t.actualBoundingBoxRight;
      const y0 = y - t.actualBoundingBoxAscent, y1 = y + t.actualBoundingBoxDescent;
      const P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]);
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      L.texts.push({ s: str, px: +(em * sc).toFixed(1), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], decor: L.decor > 0, src: L.src > 0, canvas: this.canvas });
    }
    return fill.apply(this, arguments);
  };
  const inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const area = a => (a[2] - a[0]) * (a[3] - a[1]);
  window.__LAYOUT_REPORT = function (canvas = document.querySelector('canvas')) {
    const W = canvas.width, H = canvas.height, k = H / 720, R = {}; for (const key in BASE) R[key] = BASE[key] * (['floor', 'src'].includes(key) ? k : 1);
    const action = [W * 0.05, H * 0.05, W * 0.95, H * 0.95], titleSafe = [W * 0.1, H * 0.1, W * 0.9, H * 0.9];
    const d = canvas.getContext('2d').getImageData(0, 0, W, H).data, bi = (4 * W + 4) * 4, bg = [d[bi], d[bi + 1], d[bi + 2]];
    const ink = (x, y) => { const i = (y * W + x) * 4; return Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 40; };
    const T = L.texts.filter(t => t.canvas === canvas || t.canvas.width === W), srcB = T.filter(t => t.src).map(t => t.box);
    const inSrc = (x, y) => srcB.some(b => x >= b[0] - 4 && x <= b[2] + 4 && y >= b[1] - 4 && y <= b[3] + 4);
    const [ax0, ay0, ax1, ay1] = action.map(Math.round); let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    for (let y = ay0; y < ay1; y += 2) for (let x = ax0; x < ax1; x += 2) if (ink(x, y) && !inSrc(x, y)) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    // largest empty rectangle on a coarse grid (histogram method)
    const G = Math.round(24 * k), gw = Math.floor((ax1 - ax0) / G), gh = Math.floor((ay1 - ay0) / G), full = [];
    for (let j = 0; j < gh; j++) { full.push([]); for (let i = 0; i < gw; i++) { let any = false;
      for (let y = ay0 + j * G; y < ay0 + (j + 1) * G && !any; y += 3) for (let x = ax0 + i * G; x < ax0 + (i + 1) * G; x += 3) if (ink(x, y) && !inSrc(x, y)) { any = true; break; }
      full[j].push(any); } }
    let hole = 0, hr = null; const hg = new Array(gw).fill(0);
    for (let j = 0; j < gh; j++) { for (let i = 0; i < gw; i++) hg[i] = full[j][i] ? 0 : hg[i] + 1;
      const st = []; for (let i = 0; i <= gw; i++) { const h = i < gw ? hg[i] : 0; while (st.length && hg[st[st.length - 1]] >= h) { const top = st.pop(), ht = hg[top], l = st.length ? st[st.length - 1] + 1 : 0, a = ht * (i - l);
        if (a > hole) { hole = a; hr = [ax0 + l * G, ay0 + (j - ht + 1) * G, ax0 + i * G, ay0 + (j + 1) * G]; } } st.push(i); } }
    const cover = { w: +((bx1 - bx0) / (ax1 - ax0)).toFixed(2), h: +((by1 - by0) / (ay1 - ay0)).toFixed(2), hole: +(hole / Math.max(1, gw * gh)).toFixed(2), holeRect: hr };
    const err = [], warn = [], C = T.filter(t => !t.decor), NS = C.filter(t => !t.src);
    C.forEach(t => {
      const min = t.src ? R.src : R.floor; if (t.px < min - 0.5) err.push(`small ${t.px}px < ${Math.round(min)} "${t.s.slice(0, 28)}"`);
      if (t.box[0] < ax0 - 1 || t.box[2] > ax1 + 1 || t.box[3] > H) err.push(`cut off / outside the action-safe area "${t.s.slice(0, 24)}"`);
      else if (!t.src && (t.box[0] < titleSafe[0] || t.box[2] > titleSafe[2] || t.box[1] < titleSafe[1] || t.box[3] > titleSafe[3])) warn.push(`outside title-safe "${t.s.slice(0, 24)}"`);
      const p = [t.box[0] - 4, t.box[1] - 4, t.box[2] + 4, t.box[3] + 4], hits = L.marks.filter(([x, y]) => x >= p[0] && x <= p[2] && y >= p[1] && y <= p[3]).length;
      if (hits) err.push(`text on data (${hits} pts) "${t.s.slice(0, 24)}"`); });
    for (let i = 0; i < NS.length; i++) for (let j = i + 1; j < NS.length; j++) { const a = NS[i].box, b = NS[j].box;
      if (inter(a, b) > 0.03 * Math.min(area(a), area(b))) err.push(`text overlap "${NS[i].s.slice(0, 16)}" × "${NS[j].s.slice(0, 16)}"`); }
    const words = NS.reduce((n, t) => n + t.s.split(/\s+/).filter(w => /[\p{L}\p{N}$]/u.test(w)).length, 0);
    if (words > R.words) warn.push(`${words} words on screen (> ${R.words})`);
    if (cover.w < R.coverW) err.push(`fills ${Math.round(cover.w * 100)}% of the safe width (< ${R.coverW * 100}%)`);
    if (cover.h < R.coverH) err.push(`fills ${Math.round(cover.h * 100)}% of the safe height (< ${R.coverH * 100}%)`);
    if (cover.hole > R.hole) err.push(`empty area ${Math.round(cover.hole * 100)}% of the safe area (> ${R.hole * 100}%) at ${hr.map(Math.round).join(',')}`);
    return { minPx: NS.length ? Math.min(...NS.map(t => t.px)) : null, words, cover, err, warn };
  };
})();

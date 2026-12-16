/* Image core: pure pixel pipeline, runs in a Web Worker (OffscreenCanvas) or on the main thread as fallback */
const cnv = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function solveH(dst, src) {
  const A = [], bb = [];
  for (let i = 0; i < 4; i++) { const [x, y] = dst[i], [u, v] = src[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); bb.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); bb.push(v) }
  for (let i = 0; i < 8; i++) A[i].push(bb[i]);
  for (let i = 0; i < 8; i++) {
    let p = i; for (let r = i + 1; r < 8; r++)if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]];
    for (let r = 0; r < 8; r++) { if (r === i) continue; const f = A[r][i] / A[i][i]; for (let c = i; c < 9; c++)A[r][c] -= f * A[i][c] }
  }
  return A.map((r, i) => r[8] / r[i]);
}
function warp(sc, q, maxS) {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  let w = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2, h = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2;
  const s = Math.min(1, maxS / Math.max(w, h)); w = Math.max(8, Math.round(w * s)); h = Math.max(8, Math.round(h * s));
  const H = solveH([[0, 0], [w, 0], [w, h], [0, h]], q), sw = sc.width, sh = sc.height;
  const sd = sc.getContext('2d').getImageData(0, 0, sw, sh).data, out = cnv(w, h), ox = out.getContext('2d'), od = ox.createImageData(w, h), o = od.data;
  for (let y = 0; y < h; y++)for (let x = 0; x < w; x++) {
    const z = H[6] * x + H[7] * y + 1, u = (H[0] * x + H[1] * y + H[2]) / z, v = (H[3] * x + H[4] * y + H[5]) / z, p = (y * w + x) * 4;
    const x0 = Math.floor(u), y0 = Math.floor(v); if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o[p] = o[p + 1] = o[p + 2] = 255; o[p + 3] = 255; continue }
    const fx = u - x0, fy = v - y0, i = (y0 * sw + x0) * 4, j = i + sw * 4;
    for (let k = 0; k < 3; k++)o[p + k] = (sd[i + k] * (1 - fx) + sd[i + 4 + k] * fx) * (1 - fy) + (sd[j + k] * (1 - fx) + sd[j + 4 + k] * fx) * fy;
    o[p + 3] = 255;
  }
  ox.putImageData(od, 0, 0); return out;
}
function rotC(c, deg) {
  const r = ((deg % 360) + 360) % 360; if (!r) return c; const sw = r === 90 || r === 270, o = cnv(sw ? c.height : c.width, sw ? c.width : c.height), x = o.getContext('2d');
  x.translate(o.width / 2, o.height / 2); x.rotate(r * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2); return o;
}
function bgOf(c) {
  const w = c.width, h = c.height, sw = Math.max(8, Math.round(w / 12)), sh = Math.max(8, Math.round(h / 12)), sm = cnv(sw, sh), sx = sm.getContext('2d', { willReadFrequently: true });
  sx.drawImage(c, 0, 0, sw, sh); const im = sx.getImageData(0, 0, sw, sh); let d = im.data;
  for (let pass = 0; pass < 3; pass++) {
    const nd = new Uint8ClampedArray(d.length);
    for (let y = 0; y < sh; y++)for (let x = 0; x < sw; x++)for (let k = 0; k < 3; k++) { let m = 0; for (let dy = -1; dy <= 1; dy++)for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < sw && Y < sh) { const v = d[(Y * sw + X) * 4 + k]; if (v > m) m = v } } nd[(y * sw + x) * 4 + k] = m; nd[(y * sw + x) * 4 + 3] = 255 }
    d = nd;
  }
  im.data.set(d); sx.putImageData(im, 0, 0);
  const big = cnv(w, h), bx = big.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, w, h); return bx.getImageData(0, 0, w, h).data;
}
function sharpen(c, amt = .7) {
  const x = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), d = im.data, o = new Uint8ClampedArray(d);
  for (let y = 1; y < h - 1; y++)for (let xx = 1; xx < w - 1; xx++) { const p = (y * w + xx) * 4; for (let k = 0; k < 3; k++) { const q = p + k; o[q] = d[q] + amt * (4 * d[q] - d[q - 4] - d[q + 4] - d[q - w * 4] - d[q + w * 4]) } }
  im.data.set(o); x.putImageData(im, 0, 0);
}
function flattenCols(c) { // evens out the dark gutter / edge falloff of open books: per-column white level -> common level
  const x = c.getContext('2d', { willReadFrequently: true }), w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), d = im.data, prof = new Float32Array(w);
  for (let X = 0; X < w; X++) { const hist = new Uint16Array(256); let n = 0; for (let Y = 0; Y < h; Y += 3) { const q = (Y * w + X) * 4; hist[(d[q] * .299 + d[q + 1] * .587 + d[q + 2] * .114) | 0]++; n++ } let a = 0, v = 0; for (; v < 255 && (a += hist[v]) < n * .85; v++); prof[X] = Math.max(v, 40) }
  const R = Math.max(3, w >> 6), pre = new Float32Array(w + 1); for (let i = 0; i < w; i++) pre[i + 1] = pre[i] + prof[i];
  const sm = new Float32Array(w); let ref = 0; for (let i = 0; i < w; i++) { const lo = Math.max(0, i - R), hi = Math.min(w, i + R + 1); sm[i] = (pre[hi] - pre[lo]) / (hi - lo); if (sm[i] > ref) ref = sm[i] }
  for (let X = 0; X < w; X++) { const g = Math.min(2.4, ref / sm[X]); if (g < 1.02) continue; for (let Y = 0; Y < h; Y++) { const q = (Y * w + X) * 4; d[q] = Math.min(255, d[q] * g); d[q + 1] = Math.min(255, d[q + 1] * g); d[q + 2] = Math.min(255, d[q + 2] * g) } }
  x.putImageData(im, 0, 0);
}
function applyFilter(c, f0, br = 0, ct = 0) {
  if (f0 === 'book') { flattenCols(c); applyFilter2(c, 'magic', br, ct); sharpen(c, .5); return }
  const f = f0 === 'sharp' ? 'magic' : f0; if (f0 === 'sharp') applyFilter2(c, f, br, ct), sharpen(c); else applyFilter2(c, f, br, ct);
}
function applyFilter2(c, f, br = 0, ct = 0) {
  const x = c.getContext('2d', { willReadFrequently: true }), im = x.getImageData(0, 0, c.width, c.height), d = im.data, n = c.width * c.height;
  const bg = f === 'orig' ? null : bgOf(c), cf = 1 + ct / 100, bo = br * 2.55;
  for (let i = 0; i < n; i++) {
    const p = i * 4; let r = d[p], g = d[p + 1], b = d[p + 2];
    if (bg) { r = Math.min(255, r * 255 / Math.max(bg[p], 1)); g = Math.min(255, g * 255 / Math.max(bg[p + 1], 1)); b = Math.min(255, b * 255 / Math.max(bg[p + 2], 1)) }
    if (f === 'magic') { r = (r - 30) * 1.3; g = (g - 30) * 1.3; b = (b - 30) * 1.3 }
    else if (f === 'gray' || f === 'bw') { let l = .299 * r + .587 * g + .114 * b; if (f === 'bw') l = (l - 135) * 255 / 50; else l = (l - 30) * 1.3; r = g = b = l }
    if (cf !== 1 || bo) { r = (r - 128) * cf + 128 + bo; g = (g - 128) * cf + 128 + bo; b = (b - 128) * cf + 128 + bo }
    d[p] = r; d[p + 1] = g; d[p + 2] = b; // Uint8ClampedArray clamps
  }
  x.putImageData(im, 0, 0);
}
function coreRender(sc, q, max, rot, filter, br, ct) { let c = warp(sc, q, max); if (rot) c = rotC(c, rot); applyFilter(c, filter, br, ct); return c }

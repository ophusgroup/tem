// Multislice simulations of an electron wave in one dimension, drawn as a line:
// the height is the amplitude and the color is the phase (red = zero phase).
// Every wave animation in the book uses this file. A figure is one entry in SCENES.
// In a page:  :::{anywidget} ../../widgets/wave-simulation/widget.js
//             {"scene": "slits"}
//             :::
// The page can also change any setting of the scene, e.g. {"scene": "slits", "depth": 40}
// All scenes together: index.html in this folder

// ---------- Scenes ----------
// width: shown width in angstroms. depth: in nm. height: drawn height of amplitude 1 in pixels.
// Each panel has a title, an incident wave, and a list of what the wave passes through:
//   wave   { type: "plane" } or { type: "gaussian", sigma } (sigma of the amplitude, angstroms)
//          tilt: spatial frequency in 1/angstrom, for both types
//   items  { slit: width }, { phase: "gaussian", sigma, peak }, { phase: "triangle", k },
//          { phase: "lens", focus } (focus in nm), { atoms: "Cu", x: [0] }
//          z: depth in nm (default 0). repeat, spacing (angstroms): the same item at many depths
// Optional: snapshot (depths in nm of the waves in the still figure), duration (ms for one pass),
// propagate: false (the wave is only transmitted), labels (text at some depths beside the panel)
// potential: "3d" (atoms have their real thickness) or "slices" (each item is one thin slice,
// and the wave jumps: 0.5 s before and 0.5 s after every slice)
// Planes of Au [100] are 2.04 A apart
const SLICE = 0.204, PLANES = [0, 1, 2, 3, 4, 5];
const gold = { width: 18, start: -0.17, depth: 5 * SLICE + 0.17, panels: [{ title: "", items: PLANES.map((n) =>
  ({ atoms: "Au", z: n * SLICE, x: [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((k) => (k + n) % 2 === 0).map((k) => k * 2.04) })) }] };
const row = (atoms, a) => [{ atoms, x: [-3, -2, -1, 0, 1, 2, 3].map((n) => n * a) }];
export const SCENES = {
  continuous: { ...gold, potential: "3d", duration: 11000, snapshot: [-0.1, ...PLANES.map((n) => n * SLICE + 0.11)] },
  sliced: { ...gold, potential: "slices" },
  // One atomic plane of each metal, without propagation
  transmission: { width: 10, depth: 0.1, start: -0.06, height: 34, tall: 150, duration: 3250, propagate: false, axis: false,
    snapshot: [-0.05, 0.1], labels: [{ z: -0.06, text: "Before" }, { z: 0, text: "Potential\nslice" }, { z: 0.09, text: "After" }],
    panels: [
      { title: "Aluminum", items: row("Al", 4.05) },
      { title: "Copper", items: row("Cu", 3.61) },
      { title: "Gold", items: row("Au", 4.08) }] },
  // Free space
  propagation: { width: 16, depth: 10, height: 32, duration: 3250, panels: [
    { title: "Aperture", items: [{ slit: 9 }] },
    { title: "Narrow Gaussian", wave: { type: "gaussian", sigma: 0.5 } },
    { title: "Phase shift", items: [{ phase: "gaussian", sigma: 0.5, peak: 1.2 }] }] },
  slits: { width: 24, depth: 20, panels: [
    { title: "Plane wave" },
    { title: "Wide slit", items: [{ slit: 10 }] },
    { title: "Narrow slit", items: [{ slit: 2 }] }] },
  gaussians: { width: 24, depth: 20, height: 44, panels: [
    { title: "Wide Gaussian", wave: { type: "gaussian", sigma: 3 } },
    { title: "Narrow Gaussian", wave: { type: "gaussian", sigma: 0.5 } }] },
  "phase-gaussians": { width: 24, depth: 20, height: 24, panels: [
    { title: "Wide phase shift", items: [{ phase: "gaussian", sigma: 3, peak: Math.PI }] },
    { title: "Medium phase shift", items: [{ phase: "gaussian", sigma: 1.2, peak: Math.PI }] },
    { title: "Narrow phase shift", items: [{ phase: "gaussian", sigma: 0.4, peak: Math.PI }] }] },
  biprism: { width: 24, depth: 20, height: 24, panels: [
    { title: "Weak biprism", items: [{ phase: "triangle", k: 0.15 }] },
    { title: "Strong biprism", items: [{ phase: "triangle", k: 0.4 }] }] },
  atoms: { width: 16, depth: 10, height: 30, panels: [
    { title: "Aluminum", items: [{ atoms: "Al" }] },
    { title: "Copper", items: [{ atoms: "Cu" }] },
    { title: "Gold", items: [{ atoms: "Au" }] }] },
  // Columns along [100], with one atom per lattice constant
  columns: { width: 16, depth: 10, height: 24, panels: [
    { title: "Aluminum column", items: [{ atoms: "Al", spacing: 4.05, repeat: 40 }] },
    { title: "Copper column", items: [{ atoms: "Cu", spacing: 3.61, repeat: 40 }] },
    { title: "Gold column", items: [{ atoms: "Au", spacing: 4.08, repeat: 40 }] }] },
  // Neighboring columns of Cu [100] are 1.805 A apart, with atoms at alternating depths
  crystal: { width: 20, depth: 10, height: 24, panels: [
    { title: "One column", items: [{ atoms: "Cu", spacing: 3.61, repeat: 40 }] },
    { title: "Seven columns", items: [
      { atoms: "Cu", x: [-3.61, 0, 3.61], spacing: 3.61, repeat: 40 },
      { atoms: "Cu", x: [-5.415, -1.805, 1.805, 5.415], z: 0.1805, spacing: 3.61, repeat: 40 }] }] },
};

// ---------- Simulation ----------
export const LAMBDA = 0.0196875, SIGMA = 6.526e-4;   // 300 kV: wavelength in A, interaction constant in rad / (V A)
const N = 4096, FRAMES = 320, SHOWN = 640;           // points in the calculation, saved depths, saved points across
// Projected potentials in V A: sums of Gaussians fitted to the Lobato potentials with 0.08 A of rms smearing
const WIDTHS = [0.08, 0.1248, 0.1947, 0.3038, 0.474, 0.7395, 1.1537, 1.8];
const ATOMS = {
  C: [31.1, 71.5, 47.9, 55.7, 32.5, 6.2, 0.1, 0],
  O: [41.3, 92.6, 75.9, 62.7, 18.7, 1.7, 0, 0],
  Al: [62.9, 165.7, 91.7, 45, 45.9, 30.3, 5.5, 0],
  Ti: [108.9, 243, 147.1, 139.6, 37.5, 35.3, 12.3, 0],
  Cu: [145.3, 311.1, 215.6, 102.7, 23.6, 18.6, 2.8, 0],
  Sr: [186.3, 411.2, 197.2, 148, 68.8, 39.5, 19.8, 2.4],
  Au: [378.1, 755.1, 335.8, 237.2, 83.9, 18.6, 2.1, 0],
};
export const potential = (atom, x) => ATOMS[atom].reduce((sum, a, i) => sum + a * Math.exp(-x * x / (2 * WIDTHS[i] ** 2)), 0);

// Fraction of a Gaussian of width w between depths a and b
const erf = (x) => {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x < 0 ? -y : y;
};
const between = (a, b, w) => (erf(b / (w * Math.SQRT2)) - erf(a / (w * Math.SQRT2))) / 2;
// 3D potential in V at the distance r from an atom; its projection is potential()
const potential3d = (atom, r) => ATOMS[atom].reduce((sum, a, i) => sum + a / (Math.sqrt(2 * Math.PI) * WIDTHS[i]) * Math.exp(-r * r / (2 * WIDTHS[i] ** 2)), 0);

const COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2);
for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = Math.sin(2 * Math.PI * i / N); }
export function fft(re, im, sign) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len / 2, step = N / len;
    for (let k = 0; k < half; k++) {
      const c = COS[k * step], s = sign * SIN[k * step];
      for (let i = k; i < N; i += len) {
        const m = i + half, x = re[m] * c - im[m] * s, y = re[m] * s + im[m] * c;
        re[m] = re[i] - x; im[m] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
}

const incident = ({ type = "plane", sigma = 1, tilt = 0 }, x) => {
  const a = type === "gaussian" ? Math.exp(-x * x / (2 * sigma * sigma)) : 1;
  return [a * Math.cos(2 * Math.PI * tilt * x), a * Math.sin(2 * Math.PI * tilt * x)];
};
// Amplitude and phase which one item multiplies the wave by
function transmission(item, x) {
  if (item.slit) return [0.5 * (Math.tanh((x + item.slit / 2) / 0.05) - Math.tanh((x - item.slit / 2) / 0.05)), 0];
  if (item.phase === "gaussian") return [1, item.peak * Math.exp(-x * x / (2 * item.sigma ** 2))];
  if (item.phase === "triangle") return [1, -2 * Math.PI * item.k * Math.abs(x)];
  if (item.phase === "lens") return [1, -Math.PI * x * x / (LAMBDA * item.focus * 10)];
  if (item.atoms) return [1, SIGMA * (item.x || [0]).reduce((sum, c) => sum + potential(item.atoms, x - c), 0)];
  return [1, 0];
}

// Wave at FRAMES depths from just above the first item to the bottom of the panel
export function simulate(panel, { width, depth, start = -0.13 * depth, propagate = true, potential: kind }) {
  const length = 5 * width, dx = length / N, wave = panel.wave || {};
  const at = (i) => (i - N / 2) * dx;
  // The wave outside of the shown region is damped towards the incident wave (or to zero
  // behind a slit), so that nothing returns from the edges of the calculation
  const plane = (wave.type || "plane") === "plane" && !wave.tilt;
  const damp = Float64Array.from({ length: N }, (_, i) => {
    const t = Math.max(0, (Math.abs(at(i)) / length - 0.38) / 0.12);
    return Math.exp(-0.15 * t * t);
  });
  const events = (panel.items || []).flatMap((item) => Array.from({ length: item.repeat || 1 }, (_, n) =>
    ({ item, z: (item.z || 0) + n * (item.spacing || 0) / 10 }))).filter((e) => e.z < depth).sort((a, b) => a.z - b.z);
  const biprism = events.some((e) => e.item.phase === "triangle" || e.item.phase === "lens");
  let floor = plane ? 1 : 0;
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) [re[i], im[i]] = incident(wave, at(i));
  const step = (nm) => {
    if (nm <= 0 || !propagate) return;
    fft(re, im, -1);
    for (let i = 0; i < N; i++) {
      const k = (i < N / 2 ? i : i - N) / length;
      if (Math.abs(k) > N / length / 3) { re[i] = im[i] = 0; continue; }
      const a = -Math.PI * LAMBDA * nm * 10 * k * k, c = Math.cos(a) / N, s = Math.sin(a) / N;
      const r = re[i]; re[i] = r * c - im[i] * s; im[i] = r * s + im[i] * c;
    }
    fft(re, im, 1);
  };
  // Saved depths. With slices: before and after each slice, and the exit wave
  const depths = kind === "slices" ? [...events.flatMap((e) => [e.z - 1e-9, e.z]), depth] : Array.from({ length: FRAMES }, (_, f) => start + f * (depth - start) / (FRAMES - 1));
  const frames = depths.length, outRe = new Float32Array(frames * SHOWN), outIm = new Float32Array(frames * SHOWN);
  // Atoms with a real thickness: each Gaussian of each plane adds its phase between two depths
  const solid = kind === "3d" ? events.map(({ item, z: here }) => ({ here, parts: ATOMS[item.atoms].map((a, i) => ({ w: WIDTHS[i],
    phase: Float64Array.from({ length: N }, (_, j) => SIGMA * a * item.x.reduce((sum, c) => sum + Math.exp(-((at(j) - c) ** 2) / (2 * WIDTHS[i] ** 2)), 0)) })) })) : [];
  const total = new Float64Array(N);
  let z = depths[0] < start ? depths[0] : start, next = solid.length ? events.length : 0;
  for (let f = 0; f < frames; f++) {
    const target = depths[f];
    if (solid.length && target > z) {
      const half = (target - z) / 2;
      step(half); total.fill(0);
      for (const { here, parts } of solid) for (const { w, phase } of parts) {
        const part = between((z - here) * 10, (target - here) * 10, w);
        if (part > 1e-7) for (let i = 0; i < N; i++) total[i] += part * phase[i];
      }
      for (let i = 0; i < N; i++) { const c = Math.cos(total[i]), q = Math.sin(total[i]), t = re[i]; re[i] = t * c - im[i] * q; im[i] = t * q + im[i] * c; }
      step(half); z = target;
    }
    while (next < events.length && events[next].z <= target) {
      const { item, z: here } = events[next++];
      step(here - z); z = here;
      for (let i = 0; i < N; i++) {
        const [a, p] = transmission(item, at(i)), c = a * Math.cos(p), s = a * Math.sin(p), r = re[i];
        re[i] = r * c - im[i] * s; im[i] = r * s + im[i] * c;
      }
      if (item.slit) floor = 0;
    }
    step(target - z); z = target;
    if (!biprism) for (let i = 0; i < N; i++) { re[i] = floor + (re[i] - floor) * damp[i]; im[i] *= damp[i]; }
    for (let j = 0; j < SHOWN; j++) {
      const q = (j / (SHOWN - 1) - 0.5) * width / dx + N / 2, i = Math.floor(q), t = q - i;
      outRe[f * SHOWN + j] = re[i] + (re[i + 1] - re[i]) * t;
      outIm[f * SHOWN + j] = im[i] + (im[i + 1] - im[i]) * t;
    }
  }
  return { re: outRe, im: outIm, events, start, frames };
}

// ---------- Colors ----------
// Phase as hue: red at 0, then yellow, green, cyan at pi, blue, magenta. Mixed in Oklab.
const WHEEL = [[226, 30, 45], [255, 205, 30], [38, 178, 74], [20, 190, 214], [44, 84, 232], [205, 52, 210]];
const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const srgb = (v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); };
const LAB = WHEEL.map((c) => {
  const [r, g, b] = c.map(linear), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
});
const COLORS = Array.from({ length: 256 }, (_, i) => {
  const q = i / 256 * 6, k = Math.floor(q), [L, a, b] = LAB[k].map((v, j) => v + (LAB[(k + 1) % 6][j] - v) * (q - k));
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `rgb(${[4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(srgb).join(",")})`;
});

// ---------- Figure ----------
const CSS = `
.wsim { position: relative; font-family: var(--tem-font-ui, system-ui, sans-serif); font-size: 0.85rem; color: var(--tem-text, inherit); }
.wsim canvas { display: block; width: 100%; }
.wsim .row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.7rem; margin-top: 0.4rem; min-height: 2.2rem; }
.wsim .key { width: 176px; height: 74px; flex: none; }
.wsim .controls { display: flex; align-items: center; gap: 0.55rem; flex: 1 1 13rem; justify-content: flex-end; }
.wsim label { display: flex; align-items: center; gap: 0.4rem; flex: 1; }
.wsim input { flex: 1; min-width: 3rem; width: 3rem; margin: 0; cursor: pointer; accent-color: var(--tem-accent, #0a7d35); }
.wsim output { min-width: 3.9rem; text-align: right; font-variant-numeric: tabular-nums; }
.wsim [hidden] { display: none !important; }
.wsim button { font: inherit; font-weight: 600; line-height: 1; height: 1.7rem; width: 4.6rem; padding: 0; border-radius: 0.4rem; cursor: pointer;
  color: var(--tem-text, inherit); background: var(--tem-bg, transparent); border: 1px solid var(--tem-border-strong, #8888); }
.wsim button:hover { color: var(--tem-accent, #0a7d35); border-color: var(--tem-accent, #0a7d35); }
@media print { .wsim .controls { display: none; } }
`;
const JUMP = 500, HOLD = 900;                        // ms for each jump, and at the bottom
const SNAPSHOT = [0, 0.27, 0.5, 0.75, 1];            // depths of the waves in the still figure

function render({ model, el }) {
  const given = model ? Object.fromEntries(["scene", "width", "depth", "height", "panels", "snapshot"].map((k) => [k, model.get(k)]).filter(([, v]) => v !== undefined)) : {};
  const scene = { width: 24, depth: 20, height: 28, duration: 6500, ...SCENES[given.scene], ...given };
  const { panels, width, depth, labels = [], axis = true, potential: kind } = scene;
  const count = 2 * (panels[0].items || []).length + 1;       // steps of a simulation with slices
  const duration = kind === "slices" ? count * JUMP : scene.duration;
  let height = scene.height;
  el.innerHTML = `<style>${CSS}</style><div class="wsim">
    <canvas class="view" role="img"></canvas>
    <div class="row"><canvas class="key" role="img" aria-label="Color wheel of the phase, with red at 0, green-yellow at pi over 2, cyan at pi, and violet at 3 pi over 2"></canvas>
      <div class="controls"><button type="button" class="play" hidden>Pause</button>
      <label hidden>Depth<input type="range" min="0" max="1000" value="0"></label><output hidden></output>
      <button type="button" class="start">&#9654; Run</button></div></div></div>`;
  const $ = (q) => el.querySelector(q);
  const box = $(".wsim"), canvas = $(".view"), g = canvas.getContext("2d");
  canvas.setAttribute("aria-label", `Electron wave against depth, with amplitude as height and phase as color: ${panels.map((p) => p.title).join(", ")}`);
  const root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
  const curves = new Map();
  let results, dark = false, running = false, playing = false, visible = false, frame = 0, last = 0, clock = 0;

  const ink = () => (dark ? { text: "#e4e8f0", line: "#8b96a9", faint: "#465063", bg: "#0f1218" } : { text: "#181c24", line: "#6b7280", faint: "#b9c0cb", bg: "#ffffff" });
  const font = (size, weight = 500) => { g.font = `${weight} ${size}px "IBM Plex Sans", system-ui, sans-serif`; };

  function layout() {
    const w = canvas.clientWidth, columns = w < 540 ? 1 : panels.length, left = axis ? 44 : 64, gap = 22, right = kind ? (w < 540 ? 74 : 84) : 8;
    const pw = Math.min((w - left - right - gap * (columns - 1)) / columns, kind ? 560 : 420);
    if (kind) height = 0.85 * pw / width;                     // the potential has the same scale in both directions
    const ph = kind ? pw * (depth - scene.start) * 10 / width : scene.tall || (columns === 1 ? 210 : 270);
    const inset = (w - left - right - gap * (columns - 1) - pw * columns) / 2;
    const top = kind ? height * 1.25 + 6 : (panels[0].title ? 30 : 10) + height * 1.6, rowH = top + ph + 34;
    return { w, h: rowH * Math.ceil(panels.length / columns), at: panels.map((_, i) =>
      ({ x: left + inset + (i % columns) * (pw + gap), y: Math.floor(i / columns) * rowH + top, w: pw, h: ph, title: Math.floor(i / columns) * rowH + 16, axis: i % columns === 0 })) };
  }

  // One wave: amplitude as height, filled with the color of the phase. q: saved depth, y: baseline
  function drawWave({ re, im, frames }, p, q, y) {
    const f = Math.min(Math.floor(q), frames - 2), u = q - f;
    const n = Math.min(SHOWN, Math.round(p.w * 1.5)), h = new Float64Array(n);
    const gradient = g.createLinearGradient(p.x, 0, p.x + p.w, 0), x = (i) => p.x + p.w * i / (n - 1);
    for (let i = 0; i < n; i++) {
      const j = f * SHOWN + Math.round(i * (SHOWN - 1) / (n - 1));
      const a = re[j] + (re[j + SHOWN] - re[j]) * u, b = im[j] + (im[j + SHOWN] - im[j]) * u;
      h[i] = Math.hypot(a, b) * height;
      gradient.addColorStop(i / (n - 1), COLORS[Math.round(Math.atan2(b, a) / (2 * Math.PI) * 256) & 255]);
    }
    g.beginPath(); g.moveTo(p.x, y);
    for (let i = 0; i < n; i++) g.lineTo(x(i), y - h[i]);
    g.lineTo(p.x + p.w, y); g.closePath(); g.fillStyle = gradient; g.fill();
    g.strokeStyle = ink().faint; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x + p.w, y); g.stroke();
  }

  // The 3D potential, or the projected potential of each slice, as shading
  let shade;
  function drawPotential(p, { events, start }) {
    const key = `${p.w} ${dark}`;
    if (shade?.key !== key) {
      const size = 2, W = Math.round(p.w * size), H = Math.round(p.h * size), image = document.createElement("canvas"), k = image.getContext("2d");
      image.width = W; image.height = H;
      const data = k.createImageData(W, H), scale = W / width, sum = new Float32Array(W * H), [R, G, B] = dark ? [176, 190, 214] : [58, 70, 92];
      const reach = Math.ceil(3 * scale), flat = 3.5 * size;
      const table = Float64Array.from({ length: reach * 2 }, (_, i) => (kind === "3d" ? potential3d : potential)("Au", i / scale));
      for (const { item, z } of events) for (const c of item.x) {
        const x0 = (c / width + 0.5) * W, y0 = (z - start) * 10 * scale, tall = kind === "3d" ? reach : flat;
        for (let y = Math.max(0, Math.ceil(y0 - tall)); y <= Math.min(H - 1, y0 + tall); y++) for (let x = Math.max(0, Math.ceil(x0 - reach)); x <= Math.min(W - 1, x0 + reach); x++) {
          const d = kind === "3d" ? Math.hypot(x - x0, y - y0) : Math.abs(x - x0); sum[y * W + x] += table[Math.round(d)];
        }
      }
      for (let i = 0; i < W * H; i++) {
        const v = kind === "3d" ? 0.9 * (sum[i] / 2500) ** 0.5 : sum[i] ? 0.1 + 0.85 * (sum[i] / 1900) ** 0.6 : 0;
        data.data.set([R, G, B, 255 * Math.min(1, v)], 4 * i);
      }
      k.putImageData(data, 0, 0); shade = { key, image };
    }
    g.drawImage(shade.image, p.x, p.y, p.w, p.h);
  }

  function drawItem({ item, z }, p, start) {
    const y = p.y + p.h * (z - start) / (depth - start), x = (a) => p.x + p.w * (a / width + 0.5), c = ink();
    if (item.slit) {
      g.strokeStyle = c.text; g.lineWidth = 3; g.beginPath();
      g.moveTo(p.x, y); g.lineTo(x(-item.slit / 2), y); g.moveTo(x(item.slit / 2), y); g.lineTo(p.x + p.w, y); g.stroke();
      return;
    }
    const many = (item.repeat || 1) > 1, top = many ? 14 : 26;
    // Phase shift drawn as a line; pi is 26 pixels for phase objects, atoms are scaled to gold
    const scale = item.atoms ? top / (SIGMA * potential("Au", 0)) : top / (item.phase === "gaussian" ? Math.PI : 2 * Math.PI * 0.4 * width / 2);
    const low = item.phase === "triangle" ? transmission(item, width / 2)[1] : 0;
    g.strokeStyle = many ? c.faint : c.line; g.lineWidth = 1.2; g.beginPath();
    // The same curve is drawn at every depth and in every frame
    if (curves.get(item)?.w !== p.w) curves.set(item, { w: p.w, v: Array.from({ length: Math.floor(p.w) + 1 }, (_, i) => (transmission(item, (i / p.w - 0.5) * width)[1] - low) * scale) });
    curves.get(item).v.forEach((v, i) => (i ? g.lineTo(p.x + i, y - v) : g.moveTo(p.x, y - v)));
    g.stroke();
    if (!many) { g.lineTo(p.x + p.w, y); g.lineTo(p.x, y); g.globalAlpha = 0.3; g.fillStyle = c.line; g.fill(); g.globalAlpha = 1; }
    if (item.atoms) for (const a of item.x || [0]) if (Math.abs(a) <= width / 2) { g.fillStyle = c.line; g.beginPath(); g.arc(x(a), y, many ? 1.8 : 3.4, 0, 7); g.fill(); }
  }

  const position = () => Math.min(clock / duration, 1);
  function draw() {
    if (!canvas.clientWidth) return;
    results = results || panels.map((p) => simulate(p, scene));
    const { w, h, at } = layout(), dpr = window.devicePixelRatio || 1, c = ink();
    canvas.style.height = `${h}px`;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = "round";
    panels.forEach((panel, i) => {
      const p = at[i], r = results[i], y = (z) => p.y + p.h * (z - r.start) / (depth - r.start);
      g.fillStyle = c.text; g.textAlign = "center"; font(14, 600); g.fillText(panel.title, p.x + p.w / 2, p.title);
      // Depth axis and width scale bar
      if (p.axis && axis) {
        g.strokeStyle = c.line; g.lineWidth = 1; g.fillStyle = c.text; font(12); g.textAlign = "right";
        const unit = depth < 2 ? 10 : 1, step = [0.5, 1, 2, 2.5, 5, 10, 20].find((v) => depth * unit / v <= 6.01);
        for (let z = 0; z <= depth * unit * 1.001; z += step) {
          g.beginPath(); g.moveTo(p.x - 9, y(z / unit)); g.lineTo(p.x - 4, y(z / unit)); g.stroke(); g.fillText(String(+z.toFixed(2)), p.x - 12, y(z / unit) + 4);
        }
        g.textAlign = "left"; g.fillText("Depth", p.x - 42, y(0) - 30); g.fillText(depth < 2 ? "(\u00c5)" : "(nm)", p.x - 42, y(0) - 16);
      }
      if (p.axis) for (const label of labels) {
        g.fillStyle = c.text; font(13); g.textAlign = "right";
        label.text.split("\n").forEach((line, j, all) => g.fillText(line, p.x - 10, y(label.z) + 4 + 15 * (j - (all.length - 1) / 2)));
      }
      const bar = width > 20 ? 5 : 2, bw = p.w * bar / width, by = p.y + p.h + 14;
      g.strokeStyle = c.text; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x + p.w - bw, by); g.lineTo(p.x + p.w, by); g.stroke();
      g.fillStyle = c.text; font(12); g.textAlign = "right"; g.fillText(`${bar} \u00c5`, p.x + p.w - bw - 6, by + 4);
      if (kind) drawPotential(p, r); else for (const e of r.events) drawItem(e, p, r.start);
      if (kind === "slices") {
        // Step s: 0 is above the first slice, 1 below it, 2 above the second slice, ...
        const now = Math.min(Math.floor(position() * count), count - 1), last = count - 1;
        const base = (s) => (s === last ? p.y + p.h : y(r.events[s >> 1].z) + (s % 2 ? 7 + height : -6));
        for (const s of running ? [now] : Array.from({ length: count }, (_, k) => k).filter((k) => k === 0 || k % 2)) drawWave(r, p, s, base(s));
        // Each step is named where it happens; the step which was just taken is highlighted
        g.textAlign = "left";
        for (let s = 1; s < count; s++) {
          const on = running && s === now, where = s % 2 ? y(r.events[s >> 1].z) : s === last ? p.y + p.h - 4 : y(r.events[s >> 1].z - SLICE / 2);
          font(12.5, on || (!running && s % 2) ? 600 : 500); g.fillStyle = on ? "#e21e2d" : running || s % 2 === 0 ? c.line : c.text;
          g.fillText(s % 2 ? "Transmit" : "Propagate", p.x + p.w + 9, where + 4);
        }
      } else {
        const still = scene.snapshot ? scene.snapshot.map((z) => (z - r.start) / (depth - r.start)) : SNAPSHOT;
        for (const t of running ? [position()] : still) drawWave(r, p, t * (r.frames - 1), p.y + p.h * t);
      }
    });
    const here = Math.max(0, results[0].start + position() * (depth - results[0].start));
    $("output").textContent = depth < 2 ? `${(10 * here).toFixed(1)} \u00c5` : `${here.toFixed(1)} nm`;
    $("input").value = 1000 * position(); $(".play").textContent = playing ? "Pause" : "Play";
  }

  function drawKey() {
    const key = $(".key"), k = key.getContext("2d"), dpr = window.devicePixelRatio || 1, c = ink();
    key.width = 176 * dpr; key.height = 74 * dpr; k.scale(dpr, dpr);
    // Phase increases clockwise from the top
    for (let i = 0; i < 128; i++) {
      const a = 2 * Math.PI * i / 128 - Math.PI / 2;
      k.strokeStyle = COLORS[2 * i]; k.lineWidth = 7; k.beginPath(); k.arc(112, 37, 18, a - 0.03, a + 0.06); k.stroke();
    }
    k.fillStyle = c.text; k.font = '500 12px "IBM Plex Sans", system-ui, sans-serif';
    k.textAlign = "center"; k.fillText("0", 112, 11); k.fillText("\u03c0", 112, 72);
    k.textAlign = "left"; k.fillText("\u03c0/2", 138, 41); k.textAlign = "right"; k.fillText("3\u03c0/2", 86, 41);
    k.textAlign = "left"; k.fillText("Phase", 4, 41);
  }

  function tick(now) {
    frame = 0;
    if (!playing || !visible) return;
    // The time of the first frame can be slightly before the click
    clock += Math.max(0, Math.min(now - last, 100)); last = now;
    if (clock > duration + HOLD) clock = 0;
    draw(); frame = requestAnimationFrame(tick);
  }
  function go() { if (playing && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }

  // Run starts the animation, Stop returns to the still figure
  $(".start").onclick = () => {
    running = playing = !running; clock = 0;
    for (const q of [".play", "label", "output"]) $(q).hidden = !running || (q === "output" && (!axis || kind === "slices"));
    $(".start").textContent = running ? "\u25A0 Stop" : "\u25B6 Run";
    draw(); go();
  };
  $(".play").onclick = () => { playing = !playing; if (playing && clock >= duration) clock = 0; draw(); go(); };
  $("input").oninput = (e) => { playing = false; clock = e.target.value / 1000 * duration; draw(); };

  const theme = () => {
    dark = root.classList.contains("dark") || (!!document.querySelector(".tem-standalone-body") && !root.classList.contains("light") && system.matches);
    drawKey(); if (results) draw();
  };
  const watch = new MutationObserver(theme); watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  system.addEventListener("change", theme);
  const size = new ResizeObserver(() => { if (results) draw(); else if (canvas.clientWidth) canvas.style.height = `${layout().h}px`; }); size.observe(box);
  // The animation only runs while the figure is on the screen
  const seen = new IntersectionObserver((list) => { visible = list[list.length - 1].isIntersecting; if (visible) { draw(); go(); } }, { rootMargin: "200px" }); seen.observe(box);
  theme(); document.fonts?.ready.then(() => { drawKey(); if (results) draw(); });
  // Draw the still figure soon after loading, also when it is off the screen, for print
  const first = setTimeout(() => { if (!results) draw(); }, 200);
  return () => { playing = false; clearTimeout(first); cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); seen.disconnect(); system.removeEventListener("change", theme); };
}

export default { render };

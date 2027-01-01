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
// passes: true (forward and backward waves, see Backscattering below)
// images: "phase" or "distance" (flat images in x and y instead of waves, see Images below)
// Planes of Au [100] are 2.04 A apart
const SLICE = 0.204, PLANES = [0, 1, 2, 3, 4, 5];
const gold = { width: 18, start: -0.17, depth: 5 * SLICE + 0.17, panels: [{ title: "", items: PLANES.map((n) =>
  ({ atoms: "Au", z: n * SLICE, x: [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((k) => (k + n) % 2 === 0).map((k) => k * 2.04) })) }] };
const row = (atoms, a) => [{ atoms, x: [-3, -2, -1, 0, 1, 2, 3].map((n) => n * a) }];
// Au [100] tilted by 4 degrees, about the center of the sample, with each atom at its own depth
const TILT = 4 * Math.PI / 180, MIDDLE = 2.5 * 2.04;
const tilted = (move) => PLANES.flatMap((n) => [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].filter((k) => (k + n) % 2 === 0)
  .map((k) => move(k * 2.04, n * 2.04 - MIDDLE)).map(([x, z]) => ({ atoms: "Au", x: [x], z: (z + MIDDLE) / 10 })));
export const SCENES = {
  // The same sample tilt, calculated in three ways. tilt: of the propagation, as a slope
  tilt: { width: 11, start: -0.2, depth: 1.42, potential: "3d", duration: 6500, snapshot: [-0.15, ...PLANES.map((n) => n * SLICE + 0.13)], panels: [
    { title: "Tilted propagator", tilt: Math.tan(TILT), items: tilted((x, z) => [x, z]) },
    { title: "Shifted slices", tilt: 0, items: tilted((x, z) => [x - z * Math.tan(TILT), z]) },
    { title: "Rotated crystal", tilt: 0, items: tilted((x, z) => [x * Math.cos(TILT) - z * Math.sin(TILT), z * Math.cos(TILT) + x * Math.sin(TILT)]) }] },
  // Forward wave, backward wave, and the change of the forward wave, calculated one after the other.
  // times: extra height of each panel. kmax: largest spatial frequency in 1/angstrom
  backscatter: { width: 11, start: -0.2, depth: 1.22, potential: "slices", passes: true, kV: 20, kmax: 5.2, a: 4.08, Z: 79, duration: 10500,
    snapshot: [-0.07, ...PLANES.map((n) => n * SLICE + 0.16)], panels: [
      { title: "Forward wave", note: "\u2193", times: 1, items: tilted((x, z) => [x, z]) },
      { title: "Backward wave", note: "\u2191  \u00d7 30", times: 30, items: tilted((x, z) => [x, z]) },
      { title: "Change in forward wave", note: "\u2193  \u00d7 2,000", times: 2000, items: tilted((x, z) => [x, z]) }] },
  // The same waves, calculated in all slices at once. Each step is one iteration
  "all-slices": { width: 11, start: -0.2, depth: 1.22, potential: "slices", passes: true, iterations: 11, still: 3, kV: 20, kmax: 5.2, a: 4.08, Z: 79,
    snapshot: [-0.07, ...PLANES.map((n) => n * SLICE + 0.16)], panels: [
      { title: "Forward wave", times: 1, items: tilted((x, z) => [x, z]) },
      { title: "Backward wave", note: "\u00d7 30", times: 30, items: tilted((x, z) => [x, z]) },
      { title: "Error in forward wave", times: 1, items: tilted((x, z) => [x, z]) }] },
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
  // Images in x and y: after one atomic plane of each metal, and at a distance (angstroms) behind a sample
  "transmission-images": { images: "phase", width: 12, panels: [
    { title: "Aluminum", atoms: "Al", a: 4.05 }, { title: "Copper", atoms: "Cu", a: 3.61 }, { title: "Gold", atoms: "Au", a: 4.08 }] },
  "propagation-images": { images: "distance", width: 16, depth: 100, still: 40, panels: [
    { title: "Aperture", radius: 4.5 }, { title: "Gold atom", atoms: "Au" }, { title: "Plane of gold atoms", atoms: "Au", a: 4.08 }] },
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
  const length = 5 * width, dx = length / N, wave = panel.wave || {}, slope = panel.tilt || 0;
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
      const a = -Math.PI * nm * 10 * k * (LAMBDA * k + 2 * slope), c = Math.cos(a) / N, s = Math.sin(a) / N;
      const r = re[i]; re[i] = r * c - im[i] * s; im[i] = r * s + im[i] * c;
    }
    fft(re, im, 1);
  };
  // Saved depths. With slices: before and after each slice, and the exit wave
  const depths = kind === "slices" ? [...events.flatMap((e) => [e.z - 1e-9, e.z]), depth] : Array.from({ length: FRAMES }, (_, f) => start + f * (depth - start) / (FRAMES - 1));
  const frames = depths.length, outRe = new Float32Array(frames * SHOWN), outIm = new Float32Array(frames * SHOWN);
  // Atoms with a real thickness: each Gaussian of each plane adds its phase between two depths
  const atomPhase = (xs, peak, w) => {
    const index = (x) => Math.max(0, Math.min(N, Math.round(x / dx + N / 2))), from = index(Math.min(...xs) - 6 * w), to = index(Math.max(...xs) + 6 * w), phase = new Float64Array(to - from);
    for (const c of xs) for (let j = index(c - 6 * w); j < index(c + 6 * w); j++) phase[j - from] += peak * Math.exp(-((at(j) - c) ** 2) / (2 * w * w));
    return { from, phase };
  };
  const solid = kind === "3d" ? events.map(({ item, z: here }) => ({ here, parts: ATOMS[item.atoms].map((a, i) => ({ w: WIDTHS[i],
    ...atomPhase(item.x, SIGMA * a, WIDTHS[i]) })) })) : [];
  const total = new Float64Array(N);
  let z = depths[0] < start ? depths[0] : start, next = solid.length ? events.length : 0;
  for (let f = 0; f < frames; f++) {
    const target = depths[f];
    if (solid.length && target > z) {
      const half = (target - z) / 2;
      step(half); total.fill(0);
      for (const { here, parts } of solid) for (const { w, from, phase } of parts) {
        const part = between((z - here) * 10, (target - here) * 10, w);
        if (part > 1e-7) for (let i = 0; i < phase.length; i++) total[from + i] += part * phase[i];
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

// ---------- Backscattering ----------
// Forward and backward waves in Au [100], in x and y, drawn along the line y = 0 through the atoms.
// Each plane multiplies both waves by exp(i sigma v), and scatters a small part of one wave into the
// other one. A scattered electron passes through half of the plane before the nucleus and half after
// it, which gives the same factor exp(i sigma v). The scattered part is set by the potential at the spatial frequency 2 / lambda along z, where
// electrons are scattered by the charge of the nucleus.
export function simulateBack({ panels, width, depth, start, kV, kmax, a, Z, iterations, snapshot }) {
  const E = kV * 1e3, lambda = 12.2643 / Math.sqrt(E * (1 + 0.978476e-6 * E)), sigma = 2 * Math.PI * (511 + kV) / (lambda * E * (1022 + kV));
  const M = Math.floor(kmax * a), W = M + 1, S = W * W, P = 2 * M + 12, Q = P + 1;
  // All of the waves are even in x and y: cosine series, and points in a quarter of the cell
  const C = Array.from({ length: Q }, (_, i) => Float64Array.from({ length: W }, (_, m) => Math.cos(Math.PI * m * i / P)));
  const two = (m) => (m ? 2 : 1), weight = (i) => (i && i < P ? 1 : 0.5) / P, inside = (m, n) => m * m + n * n <= (kmax * a) ** 2;
  const kz = Float64Array.from({ length: S }, (_, q) => 2 * Math.PI * (Math.sqrt(1 / lambda ** 2 - (Math.floor(q / W) ** 2 + (q % W) ** 2) / a ** 2) - 1 / lambda));
  const toReal = (f) => {
    const t = new Float64Array(Q * W), out = new Float64Array(Q * Q);
    for (let i = 0; i < Q; i++) for (let m = 0; m < W; m++) { const c = C[i][m]; for (let n = 0; n < W; n++) t[i * W + n] += c * f[m * W + n]; }
    for (let j = 0; j < Q; j++) { const c = C[j]; for (let i = 0; i < Q; i++) { let v = 0; for (let n = 0; n < W; n++) v += t[i * W + n] * c[n]; out[i * Q + j] = v; } }
    return out;
  };
  const toFourier = (f) => {
    const t = new Float64Array(W * Q), out = new Float64Array(S);
    for (let m = 0; m < W; m++) for (let i = 0; i < Q; i++) { const c = two(m) * weight(i) * C[i][m]; for (let j = 0; j < Q; j++) t[m * Q + j] += c * f[i * Q + j]; }
    for (let m = 0; m < W; m++) for (let n = 0; n < W; n++) if (inside(m, n)) for (let j = 0; j < Q; j++) out[m * W + n] += t[m * Q + j] * two(n) * weight(j) * C[j][n];
    return out;
  };
  // The two different atomic planes: transmission, and scattering into the opposite direction
  const layers = [[[0, 0], [1, 1]], [[1, 0], [0, 1]]].map((atoms) => {
    const cos = new Float64Array(Q * Q), sin = new Float64Array(Q * Q), turn = new Float64Array(S), near = [-2, -1, 0, 1, 2];
    for (let i = 0; i < Q; i++) for (let j = 0; j < Q; j++) {
      let v = 0;
      for (const [x, y] of atoms) for (const p of near) for (const q of near) v += potential("Au", a * Math.hypot(i / P / 2 - x / 2 + p, j / P / 2 - y / 2 + q));
      cos[i * Q + j] = Math.cos(sigma * v); sin[i * Q + j] = Math.sin(sigma * v);
    }
    for (let m = 0; m < W; m++) for (let n = 0; n < W; n++) if (inside(m, n)) for (const [x, y] of atoms) {
      turn[m * W + n] += two(m) * two(n) * sigma * 14.3996 * Z / (Math.PI * (m * m + n * n + (2 * a / lambda) ** 2)) * Math.cos(Math.PI * m * x) * Math.cos(Math.PI * n * y);
    }
    return { cos, sin, turn: toReal(turn) };
  });
  const zero = () => [new Float64Array(S), new Float64Array(S)];
  const move = ([re, im], d) => {
    const out = zero();
    for (let q = 0; q < S; q++) { const c = Math.cos(kz[q] * d), s = Math.sin(kz[q] * d); out[0][q] = re[q] * c - im[q] * s; out[1][q] = re[q] * s + im[q] * c; }
    return out;
  };
  // Wave which leaves plane j, going down (side 1) or up (side -1). wave: the wave which enters in this
  // direction. other: the wave which enters from the opposite side, or nothing for normal multislice
  const pass = (j, side, wave, other) => {
    const { cos, sin, turn } = layers[j % 2], [re, im] = wave.map(toReal), [u, v] = other ? other.map(toReal) : [];
    const phase = -side * 4 * Math.PI * z[j] / lambda, c = Math.cos(phase), s = Math.sin(phase);
    for (let q = 0; q < re.length; q++) {
      let x = re[q], y = im[q];
      if (other) {
        const lost = 1 - turn[q] ** 2 / 2;
        x = lost * x - turn[q] * (u[q] * s + v[q] * c); y = lost * y + turn[q] * (u[q] * c - v[q] * s);
      }
      re[q] = x * cos[q] - y * sin[q]; im[q] = x * sin[q] + y * cos[q];
    }
    return [toFourier(re), toFourier(im)];
  };
  const z = PLANES.map((n) => n * SLICE * 10), gap = SLICE * 10, last = z.length - 1;
  const combine = (x, y, p, q) => x.map((f, j) => f.map((v, i) => p * v + q * y[j][i])), plane = () => { const f = zero(); f[0][0] = 1; return f; };
  const across = Array.from({ length: W }, (_, m) => Float64Array.from({ length: SHOWN }, (_, i) => Math.cos(2 * Math.PI * m * (i / (SHOWN - 1) - 0.5) * width / a)));
  const line = (wave, re, im, f) => {
    for (let m = 0; m < W; m++) {
      let x = 0, y = 0;
      for (let n = 0; n < W; n++) { x += wave[0][m * W + n]; y += wave[1][m * W + n]; }
      for (let p = 0; p < SHOWN; p++) { re[f * SHOWN + p] += x * across[m][p]; im[f * SHOWN + p] += y * across[m][p]; }
    }
  };
  // The forward and backward waves at a depth, from the waves just above and just below every plane
  const under = (here) => z.findLastIndex((v) => v <= here);
  const forward = (w, here, j = under(here)) => (j < 0 ? move(w.above[0], here) : move(w.below[j], here - z[j]));
  const backward = (w, here, j = under(here)) => (j < last ? move(w.above[j + 1], z[j + 1] - here) : zero());
  const save = (i, frames, wave) => {
    const re = new Float32Array(frames * SHOWN), im = new Float32Array(frames * SHOWN);
    for (let f = 0; f < frames; f++) line(wave(f), re, im, f);
    return { re, im, events: panels[i].items.map((item) => ({ item, z: item.z })), start, frames };
  };

  // Back and forth: one pass through all of the planes, down or up
  const down = (back) => {
    const above = [], below = [];
    for (let j = 0; j <= last; j++) { above[j] = j ? move(below[j - 1], gap) : plane(); below[j] = pass(j, 1, above[j], back?.below[j]); }
    return { above, below };
  };
  const up = (front) => {
    const above = [], below = [];
    for (let j = last; j >= 0; j--) { below[j] = j < last ? move(above[j + 1], gap) : zero(); above[j] = pass(j, -1, below[j], front.above[j]); }
    return { above, below };
  };
  if (!iterations) {
    const first = down(), back = up(first), second = down(back);
    const change = { above: second.above.map((f, j) => combine(f, first.above[j], 1, -1)), below: second.below.map((f, j) => combine(f, first.below[j], 1, -1)) };
    return [first, back, change].map((waves, i) => save(i, FRAMES, (f) => (i === 1 ? backward : forward)(waves, 10 * (start + f * (depth - start) / (FRAMES - 1)))));
  }

  // All slices at once (GMRES). One unknown: the forward wave above and the backward wave below every plane
  const size = 2 * (last + 1) * S, part = (u, k) => [u[0].subarray(k * S, (k + 1) * S), u[1].subarray(k * S, (k + 1) * S)];
  const empty = () => [new Float64Array(size), new Float64Array(size)], put = (u, k, f) => { u[0].set(f[0], k * S); u[1].set(f[1], k * S); };
  const leave = (u) => ({ below: z.map((_, j) => pass(j, 1, part(u, j), part(u, last + 1 + j))), above: z.map((_, j) => pass(j, -1, part(u, last + 1 + j), part(u, j))) });
  // Every plane sends its waves to the two planes next to it
  const step = (u) => {
    const { below, above } = leave(u), out = empty();
    for (let j = 0; j < last; j++) { put(out, j + 1, move(below[j], gap)); put(out, last + 1 + j, move(above[j + 1], gap)); }
    return out;
  };
  const norm = Float64Array.from({ length: S }, (_, q) => 1 / two(Math.floor(q / W)) / two(q % W));
  const dot = (x, y) => { let p = 0, q = 0; for (let i = 0; i < size; i++) { const w = norm[i % S]; p += w * (x[0][i] * y[0][i] + x[1][i] * y[1][i]); q += w * (x[0][i] * y[1][i] - x[1][i] * y[0][i]); } return [p, q]; };
  const add = (x, [p, q], y) => { for (let i = 0; i < size; i++) { x[0][i] += p * y[0][i] - q * y[1][i]; x[1][i] += p * y[1][i] + q * y[0][i]; } return x; };
  const copy = (x) => x.map((f) => f.slice()), source = empty(), guess = empty();
  put(source, 0, plane()); for (let j = 0; j <= last; j++) put(guess, j, plane());
  // Smallest remaining error within the space of all corrections up to now: D holds orthogonal A(correction)
  const solution = copy(guess), rest = add(add(copy(source), [-1, 0], guess), [1, 0], step(guess)), D = [], K = [], all = [copy(solution)];
  for (let k = 0; k < iterations; k++) {
    const c = copy(rest), d = add(copy(c), [-1, 0], step(c));
    D.forEach((e, i) => { const [p, q] = dot(e, d); add(d, [-p, -q], e); add(c, [-p, -q], K[i]); });
    const length = 1 / Math.sqrt(dot(d, d)[0]), scale = (f) => f.map((v) => v.map((t) => t * length)); D.push(scale(d)); K.push(scale(c));
    const t = dot(D[k], rest); add(solution, t, K[k]); add(rest, [-t[0], -t[1]], D[k]); all.push(copy(solution));
  }
  const states = all.map((u) => ({ ...leave(u), u })), shown = snapshot.map((v) => v * 10), count = shown.length;
  // Between the planes, each wave is the one which enters the next plane
  const entering = { f: (u, here, j = under(here)) => (j < last ? move(part(u, j + 1), here - z[j + 1]) : null), b: (u, here, j = under(here)) => (j < 0 ? null : move(part(u, last + 1 + j), z[j] - here)) };
  const at = (i, s, here) => (i === 1 ? entering.b(s.u, here) || backward(s, here) : entering.f(s.u, here) || forward(s, here)), exact = down(up(down(up(down()))));
  return panels.map((_, i) => save(i, states.length * count, (f) => {
    const here = shown[f % count], wave = at(i, states[Math.floor(f / count)], here);
    return i === 2 ? combine(wave, forward(exact, here), 1, -1) : wave;
  }));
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

// ---------- Images ----------
// Waves in x and y, without a 2D grid: one atom and a round aperture depend only on the radius,
// and an atomic plane of an fcc [100] crystal is a Fourier series with the period of its unit cell
const KMAX = 8, DK = 0.01, DR = 0.03;                // spatial frequencies and radii in 1/A and A
const J0 = (() => {
  const step = 0.02, table = Float64Array.from({ length: 32000 }, (_, i) => {
    const x = i * step, n = 24 + Math.ceil(x);       // trapezoid rule for the integral form, exact to rounding
    if (x > 30) { const u = 1 / x, t = x - Math.PI / 4; return Math.sqrt(2 * u / Math.PI) * (Math.cos(t) * (1 - 9 / 128 * u * u) + Math.sin(t) * (u / 8 - 75 / 1024 * u ** 3)); }
    let sum = 0; for (let j = 0; j < n; j++) sum += Math.cos(x * Math.sin(Math.PI * (j + 0.5) / n));
    return sum / n;
  });
  return (x) => { const q = x / step, i = Math.floor(q); return table[i] + (table[i + 1] - table[i]) * (q - i); };
});
// Each function returns (distance, size, width) => intensity of size x size pixels
export function radialWave({ atoms, radius }) {
  const bessel = J0(), nk = KMAX / DK, fine = 0.01, re = new Float64Array(nk), im = new Float64Array(nk), one = atoms ? 1 : 0;
  // Hankel transform of the wave (behind an atom: of the difference from the incident plane wave)
  for (let j = 0; j < 800; j++) {
    const rr = (j + 0.5) * fine, v = atoms ? SIGMA * potential(atoms, rr) : 0;
    const a = atoms ? Math.cos(v) - 1 : 0.5 * (1 - Math.tanh((rr - radius) / 0.05)), b = Math.sin(v);
    if (Math.abs(a) + Math.abs(b) < 1e-9) continue;
    for (let i = 0; i < nk; i++) { const w = 2 * Math.PI * rr * fine * bessel(2 * Math.PI * (i + 0.5) * DK * rr); re[i] += a * w; im[i] += b * w; }
  }
  let matrix, rows = 0;
  return (distance, size, width) => {
    const nr = Math.ceil(width * Math.SQRT1_2 / DR) + 2;
    if (rows !== nr) {
      rows = nr; matrix = new Float32Array(nr * nk);
      for (let j = 0; j < nr; j++) for (let i = 0; i < nk; i++) { const k = (i + 0.5) * DK; matrix[j * nk + i] = 2 * Math.PI * k * DK * bessel(2 * Math.PI * k * j * DR); }
    }
    const a = new Float64Array(nk), b = new Float64Array(nk), line = new Float64Array(nr), out = new Float32Array(size * size);
    for (let i = 0; i < nk; i++) { const p = -Math.PI * LAMBDA * distance * ((i + 0.5) * DK) ** 2, c = Math.cos(p), s = Math.sin(p); a[i] = re[i] * c - im[i] * s; b[i] = re[i] * s + im[i] * c; }
    for (let j = 0; j < nr; j++) { let x = one, y = 0; for (let i = 0, m = j * nk; i < nk; i++, m++) { x += matrix[m] * a[i]; y += matrix[m] * b[i]; } line[j] = x * x + y * y; }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const q = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) * width / size / DR, i = Math.floor(q);
      out[y * size + x] = line[i] + (line[i + 1] - line[i]) * (q - i);
    }
    return out;
  };
}
// Phase shift of one atomic plane at x, y, with an atom at the origin and at the center of each cell
export function planePhase({ atoms, a }, x, y) {
  let sum = 0; const X = x - a * Math.round(x / a), Y = y - a * Math.round(y / a);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if ((i + j) % 2 === 0) sum += potential(atoms, Math.hypot(X - i * a / 2, Y - j * a / 2));
  for (const [i, j] of [[3, 1], [3, -1], [-3, 1], [-3, -1], [1, 3], [-1, 3], [1, -3], [-1, -3]]) sum += potential(atoms, Math.hypot(X - i * a / 2, Y - j * a / 2));
  return SIGMA * sum;
}
export function planeWave(panel) {
  const { a } = panel, n = 160, H = Math.ceil(KMAX * a), C = H + 1, cos = new Float64Array(C * n);
  for (let h = 0; h < C; h++) for (let i = 0; i < n; i++) cos[h * n + i] = Math.cos(2 * Math.PI * h * i / n);
  // Cosine series: to the coefficients, and back at each distance
  const turn = (f, rows, cols, out) => {             // out[h, y] = sum over x of cos(h, x) f[x, y]
    const t = new Float64Array(out * cols);
    for (let h = 0; h < out; h++) for (let x = 0; x < rows; x++) { const c = out === C ? cos[h * n + x] : cos[x * n + h]; for (let y = 0; y < cols; y++) t[h * cols + y] += c * f[x * cols + y]; }
    return t;
  };
  const flip = (f, rows, cols) => Float64Array.from(f, (_, i) => f[(i % rows) * cols + Math.floor(i / rows)]);
  const both = (f, from, to) => flip(turn(flip(turn(f, from, from, to), to, from), from, to, to), to, to);
  const v = Float64Array.from({ length: n * n }, (_, i) => planePhase(panel, (i % n) * a / n, Math.floor(i / n) * a / n));
  const weight = (i) => ((i % C ? 2 : 1) * (i >= C ? 2 : 1)) / (n * n);
  const re = both(v.map(Math.cos), n, C).map((c, i) => c * weight(i)), im = both(v.map(Math.sin), n, C).map((c, i) => c * weight(i));
  return (distance, size, width) => {
    const A = new Float64Array(C * C), B = new Float64Array(C * C), out = new Float32Array(size * size);
    for (let i = 0; i < C * C; i++) { const p = -Math.PI * LAMBDA * distance * ((i % C) ** 2 + Math.floor(i / C) ** 2) / (a * a), c = Math.cos(p), s = Math.sin(p); A[i] = re[i] * c - im[i] * s; B[i] = re[i] * s + im[i] * c; }
    const x = both(A, C, n), y = both(B, C, n), cell = x.map((q, i) => q * q + y[i] * y[i]);
    const at = Array.from({ length: size }, (_, i) => { const q = (((i + 0.5) / size - 0.5) * width / a + 100) % 1 * n, j = Math.floor(q); return [j % n, (j + 1) % n, q - j]; });
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      const [x0, x1, u] = at[i], [y0, y1, w] = at[j];
      out[j * size + i] = (cell[y0 * n + x0] * (1 - u) + cell[y0 * n + x1] * u) * (1 - w) + (cell[y1 * n + x0] * (1 - u) + cell[y1 * n + x1] * u) * w;
    }
    return out;
  };
}

// ---------- Figure ----------
const CSS = `
.wsim { position: relative; font-family: var(--tem-font-ui, system-ui, sans-serif); font-size: 0.85rem; color: var(--tem-text, inherit); }
.wsim canvas { display: block; width: 100%; }
.wsim .row { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.7rem; margin-top: 0.4rem; min-height: 2.2rem; }
.wsim .key { width: 176px; height: 74px; flex: none; }
.wsim .controls { display: flex; align-items: center; gap: 0.55rem; flex: 1 1 13rem; justify-content: flex-end; }
.wsim label { display: flex; align-items: center; gap: 0.4rem; flex: 1; }
.wsim input { flex: 1; min-width: 3rem; width: 3rem; margin: 0; cursor: pointer; accent-color: var(--tem-accent, #0a7d35); }
.wsim output { min-width: 3.3rem; text-align: right; font-variant-numeric: tabular-nums; }
.wsim output.off { visibility: hidden; }
.wsim button { font: inherit; font-weight: 600; line-height: 1; white-space: nowrap; flex: none; height: 1.7rem; width: 5rem; padding: 0; border-radius: 0.4rem; cursor: pointer;
  color: var(--tem-text, inherit); background: var(--tem-bg, transparent); border: 1px solid var(--tem-border-strong, #8888); }
.wsim button:hover:enabled, .wsim button[aria-pressed="true"] { color: var(--tem-accent, #0a7d35); border-color: var(--tem-accent, #0a7d35); }
.wsim button:disabled { opacity: 0.4; cursor: default; }
.wsim .stop { margin-left: 1.3rem; }
.wsim .scale { width: 176px; height: 46px; flex: none; }
.wsim .choice button { width: auto; padding: 0 0.7rem; }
@media (max-width: 480px) { .wsim .controls { gap: 0.4rem; } .wsim output { min-width: 2.9rem; } .wsim .stop { margin-left: 0.5rem; }
  .wsim .run, .wsim .stop { width: 4.6rem; } }
@media print { .wsim .controls { display: none; } }
`;
const JUMP = 500, HOLD = 900;                        // ms for each jump, and at the bottom
const SNAPSHOT = [0, 0.27, 0.5, 0.75, 1];            // depths of the waves in the still figure

// Everything the figures share: buttons, slider, light and dark colors, and pausing off the screen.
// Run / Pause is one button. Stop is apart from it, and returns to the original still figure
function player(el, { duration, still = 0, draw, drawKey }) {
  const $ = (q) => el.querySelector(q), box = $(".wsim"), run = $(".run"), stop = $(".stop"), slider = $("input");
  const root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
  const s = { dark: false, running: false, playing: false, clock: still, position: () => Math.min(s.clock / duration, 1) };
  let visible = false, frame = 0, last = 0;
  const redraw = () => {
    draw();
    if (!run) return;
    run.textContent = s.playing ? "\u275A\u275A Pause" : "\u25B6 Run"; stop.disabled = !s.running;
    slider.value = 1000 * s.position();
  };
  function tick(now) {
    frame = 0;
    if (!s.playing || !visible) return;
    // The time of the first frame can be slightly before the click
    s.clock += Math.max(0, Math.min(now - last, 100)); last = now;
    if (s.clock > duration + HOLD) s.clock = 0;
    redraw(); frame = requestAnimationFrame(tick);
  }
  function go() { if (s.playing && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  if (run) {
    run.onclick = () => {
      if (!s.running || s.clock >= duration) s.clock = 0;
      s.playing = !s.playing; s.running = true; redraw(); go();
    };
    stop.onclick = () => { s.running = s.playing = false; s.clock = still; redraw(); };
    slider.oninput = () => { s.playing = false; s.running = true; s.clock = slider.value / 1000 * duration; redraw(); };
  }
  const theme = () => {
    s.dark = root.classList.contains("dark") || (!!document.querySelector(".tem-standalone-body") && !root.classList.contains("light") && system.matches);
    drawKey(); redraw();
  };
  const watch = new MutationObserver(theme); watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  system.addEventListener("change", theme);
  const size = new ResizeObserver(redraw); size.observe(box);
  // The animation only runs while the figure is on the screen
  const seen = new IntersectionObserver((list) => { visible = list[list.length - 1].isIntersecting; if (visible) go(); }, { rootMargin: "200px" }); seen.observe(box);
  // Draw the still figure soon after loading, also when it is off the screen, for print
  const first = setTimeout(() => { theme(); document.fonts?.ready.then(theme); }, 50);
  s.redraw = redraw;
  s.close = () => { s.playing = false; clearTimeout(first); cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); seen.disconnect(); system.removeEventListener("change", theme); };
  return s;
}
const ink = (dark) => (dark ? { text: "#e4e8f0", line: "#8b96a9", faint: "#465063", bg: "#0f1218" } : { text: "#181c24", line: "#6b7280", faint: "#b9c0cb", bg: "#ffffff" });
const BUTTONS = (label) => `<div class="controls"><button type="button" class="run">&#9654; Run</button>
      <label>${label}<input type="range" min="0" max="1000" value="0"></label><output></output>
      <button type="button" class="stop" disabled>&#9632; Stop</button></div>`;
const fit = (canvas, w, h) => {
  const dpr = window.devicePixelRatio || 1, W = Math.round(w * dpr), H = Math.round(h * dpr), g = canvas.getContext("2d");
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); return g;
};
const type = (g, size, weight = 500) => { g.font = `${weight} ${size}px "IBM Plex Sans", system-ui, sans-serif`; };

// Grayscale images next to each other, with the same scale for all of them
function renderImages(el, { images, panels, width, depth, still }) {
  const moving = images === "distance";
  el.innerHTML = `<style>${CSS}</style><div class="wsim"><canvas class="view" role="img"></canvas>
    <div class="row"><canvas class="scale" role="img"></canvas>${moving ? BUTTONS("Distance") : `<div class="controls choice">
      <button type="button" data-show="phase">Phase shift</button><button type="button" data-show="intensity">Intensity</button></div>`}</div></div>`;
  const $ = (q) => el.querySelector(q), canvas = $(".view"), choices = [...el.querySelectorAll("[data-show]")];
  const picture = document.createElement("canvas"), k = picture.getContext("2d");
  let show = moving ? "intensity" : "phase", waves, state;
  const top = () => (show === "phase" ? 1.2 : 2);    // white in the images: radians, or times the incident beam
  const name = () => (show === "phase" ? "Phase shift (rad)" : "Intensity");
  function values(panel, i, size) {
    if (moving) return waves[i](state.position() * depth, size, width);
    const at = (j) => ((j + 0.5) / size - 0.5) * width;
    return Float32Array.from({ length: size * size }, (_, j) => (show === "phase" ? planePhase(panel, at(j % size), at(Math.floor(j / size))) : 1));
  }
  function draw() {
    const w = canvas.clientWidth; if (!w || !state) return;
    if (moving) waves = waves || panels.map((p) => (p.a ? planeWave(p) : radialWave(p)));
    const gap = w < 540 ? 8 : 16, side = (w - gap * (panels.length - 1)) / panels.length, head = 28, h = head + side + 26;
    canvas.style.height = `${h}px`;
    const g = fit(canvas, w, h), c = ink(state.dark), size = Math.min(360, Math.round(side * (window.devicePixelRatio || 1)));
    picture.width = picture.height = size;
    panels.forEach((panel, i) => {
      const x = i * (side + gap), data = k.createImageData(size, size), v = values(panel, i, size);
      for (let j = 0; j < v.length; j++) { const q = 255 * Math.min(1, v[j] / top()); data.data[4 * j] = data.data[4 * j + 1] = data.data[4 * j + 2] = q; data.data[4 * j + 3] = 255; }
      k.putImageData(data, 0, 0); g.drawImage(picture, x, head, side, side);
      g.strokeStyle = c.faint; g.lineWidth = 1; g.strokeRect(x + 0.5, head + 0.5, side - 1, side - 1);
      g.fillStyle = c.text; g.textAlign = "center"; type(g, w < 540 ? 11 : 14, 600); g.fillText(panel.title, x + side / 2, 16);
    });
    const bar = width > 14 ? 5 : 2, y = head + side + 14;
    g.strokeStyle = c.text; g.lineWidth = 2; g.beginPath(); g.moveTo(w - side * bar / width, y); g.lineTo(w, y); g.stroke();
    g.fillStyle = c.text; type(g, 12); g.textAlign = "right"; g.fillText(`${bar} \u00c5`, w - side * bar / width - 6, y + 4);
    canvas.setAttribute("aria-label", `${name()} in x and y: ${panels.map((p) => p.title).join(", ")}`);
    if (moving) $("output").textContent = `${Math.round(state.position() * depth)} \u00c5`;
    for (const b of choices) b.setAttribute("aria-pressed", String(b.dataset.show === show));
  }
  function drawKey() {
    const g = fit($(".scale"), 176, 46), c = ink(state.dark), fill = g.createLinearGradient(8, 0, 148, 0);
    fill.addColorStop(0, "#000"); fill.addColorStop(1, "#fff");
    g.fillStyle = fill; g.fillRect(8, 17, 140, 10); g.strokeStyle = c.line; g.lineWidth = 1; g.strokeRect(8.5, 17.5, 139, 9);
    g.fillStyle = c.text; type(g, 12); g.textAlign = "left"; g.fillText(name(), 8, 11); g.textAlign = "center";
    for (const t of [0, 0.5, 1]) g.fillText(String(+(t * top()).toFixed(1)), 8 + 140 * t, 41);
    $(".scale").setAttribute("aria-label", `Gray scale of the ${name().toLowerCase()}, from 0 in black to ${top()} in white`);
  }
  const duration = 6500;
  state = player(el, { duration, still: moving ? still / depth * duration : 0, draw, drawKey });
  for (const b of choices) b.onclick = () => { show = b.dataset.show; drawKey(); draw(); };
  return state.close;
}

function render({ model, el }) {
  if (SCENES[model?.get("scene")]?.images) return renderImages(el, SCENES[model.get("scene")]);
  const given = model ? Object.fromEntries(["scene", "width", "depth", "height", "panels", "snapshot"].map((k) => [k, model.get(k)]).filter(([, v]) => v !== undefined)) : {};
  const scene = { width: 24, depth: 20, height: 28, duration: 6500, ...SCENES[given.scene], ...given };
  const { panels, width, depth, labels = [], axis = true, potential: kind } = scene;
  const count = 2 * (panels[0].items || []).length + 1;       // steps of a simulation with slices
  const passes = scene.passes, iterations = scene.iterations, duration = iterations ? (iterations + 1) * 700 : kind === "slices" && !passes ? count * JUMP : scene.duration;
  let height = scene.height;
  el.innerHTML = `<style>${CSS}</style><div class="wsim">
    <canvas class="view" role="img"></canvas>
    <div class="row"><canvas class="key" role="img" aria-label="Color wheel of the phase, with red at 0, green-yellow at pi over 2, cyan at pi, and violet at 3 pi over 2"></canvas>
      ${BUTTONS(iterations ? "Iteration" : passes ? "Pass" : "Depth")}</div></div>`;
  const $ = (q) => el.querySelector(q);
  const canvas = $(".view"), g = canvas.getContext("2d");
  canvas.setAttribute("aria-label", `Electron wave against depth, with amplitude as height and phase as color: ${panels.map((p) => p.title).join(", ")}`);
  const curves = new Map();
  const font = (size, weight) => type(g, size, weight);
  let results, state;

  function layout() {
    const w = canvas.clientWidth, columns = w < 540 ? 1 : panels.length, left = axis ? 44 : 64, gap = 22, right = kind && panels.length === 1 ? (w < 540 ? 74 : 84) : 8;
    const pw = Math.min((w - left - right - gap * (columns - 1)) / columns, kind ? 560 : 420);
    if (kind) height = (passes ? 0.42 : 0.85) * pw / width;                     // the potential has the same scale in both directions
    const ph = kind ? pw * (depth - scene.start) * 10 / width : scene.tall || (columns === 1 ? 210 : 270);
    const inset = (w - left - right - gap * (columns - 1) - pw * columns) / 2;
    const top = passes ? 48 : kind ? height * 1.25 + (panels[0].title ? 34 : 6) : (panels[0].title ? 30 : 10) + height * 1.6, rowH = top + ph + 34;
    return { w, h: rowH * Math.ceil(panels.length / columns), at: panels.map((_, i) =>
      ({ x: left + inset + (i % columns) * (pw + gap), y: Math.floor(i / columns) * rowH + top, w: pw, h: ph, title: Math.floor(i / columns) * rowH + 16, axis: i % columns === 0 })) };
  }

  // One wave: amplitude as height, filled with the color of the phase. q: saved depth, y: baseline
  function drawWave({ re, im, frames }, p, q, y, times = 1) {
    const f = Math.min(Math.floor(q), frames - 2), u = q - f;
    const n = Math.min(SHOWN, Math.round(p.w * 1.5)), h = new Float64Array(n);
    const gradient = g.createLinearGradient(p.x, 0, p.x + p.w, 0), x = (i) => p.x + p.w * i / (n - 1);
    for (let i = 0; i < n; i++) {
      const j = f * SHOWN + Math.round(i * (SHOWN - 1) / (n - 1));
      const a = re[j] + (re[j + SHOWN] - re[j]) * u, b = im[j] + (im[j + SHOWN] - im[j]) * u;
      h[i] = Math.hypot(a, b) * height * times;
      gradient.addColorStop(i / (n - 1), COLORS[Math.round(Math.atan2(b, a) / (2 * Math.PI) * 256) & 255]);
    }
    g.beginPath(); g.moveTo(p.x, y);
    for (let i = 0; i < n; i++) g.lineTo(x(i), y - h[i]);
    g.lineTo(p.x + p.w, y); g.closePath(); g.fillStyle = gradient; g.fill();
    g.strokeStyle = ink(state.dark).faint; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, y); g.lineTo(p.x + p.w, y); g.stroke();
  }

  // The 3D potential, or the projected potential of each slice, as shading
  const shades = new Map();
  function drawPotential(p, { events, start }) {
    const key = `${p.w} ${state.dark}`;
    let shade = shades.get(events);
    if (shade?.key !== key) {
      const size = 2, W = Math.round(p.w * size), H = Math.round(p.h * size), image = document.createElement("canvas"), k = image.getContext("2d");
      image.width = W; image.height = H;
      const data = k.createImageData(W, H), scale = W / width, sum = new Float32Array(W * H), [R, G, B] = state.dark ? [176, 190, 214] : [58, 70, 92];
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
      k.putImageData(data, 0, 0); shade = { key, image }; shades.set(events, shade);
    }
    g.drawImage(shade.image, p.x, p.y, p.w, p.h);
  }

  function drawItem({ item, z }, p, start) {
    const y = p.y + p.h * (z - start) / (depth - start), x = (a) => p.x + p.w * (a / width + 0.5), c = ink(state.dark);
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

  const position = () => state.position(), iteration = () => Math.min(Math.floor(position() * (iterations + 1)), iterations);
  function draw() {
    if (!canvas.clientWidth || !state) return;
    results = results || (passes ? simulateBack(scene) : panels.map((p) => simulate(p, scene)));
    const { w, h, at } = layout(), dpr = window.devicePixelRatio || 1, c = ink(state.dark);
    canvas.style.height = `${h}px`;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = "round";
    panels.forEach((panel, i) => {
      const p = at[i], r = results[i], y = (z) => p.y + p.h * (z - r.start) / (depth - r.start);
      g.fillStyle = c.text; g.textAlign = "center"; font(14, 600); g.fillText(panel.title, p.x + p.w / 2, p.title);
      if (panel.note) { font(13); g.fillText(panel.note, p.x + p.w / 2, p.title + 18); }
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
      if (panel.tilt !== undefined) {
        // Solid: sample axis. Dashed: beam. Both pass through the center of the sample
        const scale = p.h / (depth - scene.start), x = p.x + p.w / 2, y = p.y + (MIDDLE / 10 - scene.start) * scale;
        const beam = Math.atan(panel.tilt), axis = beam - TILT, up = y - p.y, down = p.y + p.h - y;
        const ray = (angle) => { g.beginPath(); g.moveTo(x - up * Math.tan(angle), p.y); g.lineTo(x + down * Math.tan(angle), y + down); g.stroke(); };
        const head = (px, py, angle, size) => { g.save(); g.translate(px, py); g.rotate(-angle); g.beginPath(); g.moveTo(0, size); g.lineTo(-size / 2, 0); g.lineTo(size / 2, 0); g.fill(); g.restore(); };
        g.strokeStyle = c.text; g.fillStyle = c.text; g.lineWidth = 1.5;
        ray(axis); g.setLineDash([5, 4]); ray(beam); g.setLineDash([]);
        head(x + down * Math.tan(beam), y + down, beam, 10);
        // Tilt angle: two short arcs which point inwards at the sample axis and the beam
        const radius = (1.27 - MIDDLE / 10) * scale, at = (angle) => [x + radius * Math.sin(angle), y + radius * Math.cos(angle)];
        for (const [line, side] of [[axis, -1], [beam, 1]]) {
          const near = line + side * 6 / radius, far = line + side * 18 / radius;
          g.beginPath(); g.arc(x, y, radius, Math.PI / 2 - near, Math.PI / 2 - far, side > 0); g.stroke();
          head(...at(near), near - side * Math.PI / 2, 6);
        }
        const [tx, ty] = at(beam + 18 / radius);
        g.textAlign = "left"; font(12); g.fillText(`${Math.round(TILT * 180 / Math.PI)}\u00b0`, tx + 5, ty + 4);
      }
      if (iterations) {
        // The waves between all of the planes, after each iteration
        scene.snapshot.forEach((z, k, all) => drawWave(r, p, iteration() * all.length + k, y(z), panel.times));
      } else if (passes) {
        // One pass after the other: the moving wave leaves a copy of itself between all of the planes
        const now = state.running ? Math.min(position() * panels.length, panels.length - 1e-6) - i : 1, up = i % 2 === 1, t = up ? 1 - now : now;
        for (const q of scene.snapshot.map((z) => (z - r.start) / (depth - r.start))) if (now >= 1 || (now > 0 && (up ? q >= t : q <= t))) drawWave(r, p, q * (r.frames - 1), p.y + p.h * q, panel.times);
        if (now > 0 && now < 1) drawWave(r, p, t * (r.frames - 1), p.y + p.h * t, panel.times);
      } else if (kind === "slices") {
        // Step s: 0 is above the first slice, 1 below it, 2 above the second slice, ...
        const now = Math.min(Math.floor(position() * count), count - 1), last = count - 1;
        // A slice is infinitely thin: the wave stays right above it during transmission, and propagation covers the distance
        const base = (s) => (s === last ? p.y + p.h : !s && !state.running ? p.y : y(r.events[s >> 1].z) - 4);
        for (const s of state.running ? [now] : Array.from({ length: count }, (_, k) => k).filter((k) => k === 0 || k % 2)) drawWave(r, p, s, base(s));
        // Each step is named where it happens; the step which was just taken is highlighted
        g.textAlign = "left";
        for (let s = 1; s < count; s++) {
          const on = state.running && s === now, where = s % 2 ? y(r.events[s >> 1].z) : s === last ? p.y + p.h - 4 : y(r.events[s >> 1].z - SLICE / 2);
          font(12.5, on || (!state.running && s % 2) ? 600 : 500); g.fillStyle = on ? "#e21e2d" : state.running || s % 2 === 0 ? c.line : c.text;
          g.fillText(s % 2 ? "Transmit" : "Propagate", p.x + p.w + 9, where + 4);
        }
      } else {
        const still = scene.snapshot ? scene.snapshot.map((z) => (z - r.start) / (depth - r.start)) : SNAPSHOT;
        for (const t of state.running ? [position()] : still) drawWave(r, p, t * (r.frames - 1), p.y + p.h * t);
      }
    });
    const here = Math.max(0, results[0].start + position() * (depth - results[0].start));
    $("output").textContent = depth < 2 ? `${(10 * here).toFixed(1)} \u00c5` : `${here.toFixed(1)} nm`;
    if (iterations) $("output").textContent = `${iteration()} of ${iterations}`;
    else if (passes) $("output").textContent = `${Math.min(Math.floor(position() * panels.length), panels.length - 1) + 1} of ${panels.length}`;
    $("output").classList.toggle("off", (!state.running && !iterations) || !axis || (kind === "slices" && !passes));
  }

  function drawKey() {
    const key = $(".key"), k = key.getContext("2d"), dpr = window.devicePixelRatio || 1, c = ink(state.dark);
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

  state = player(el, { duration, still: iterations ? (scene.still + 0.5) * 700 : 0, draw, drawKey });
  return state.close;
}

export default { render };

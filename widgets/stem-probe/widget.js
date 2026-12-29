// STEM probe: aberrations, probe shape along the beam, and probe size against
// aperture. No dependencies.
// Embedded in a page:  :::{anywidget} ../../widgets/stem-probe/widget.js
// On its own page:     index.html in this folder

// ---------------------------------------------------------------------------
// Optics. Self-contained so the same source also runs inside a Web Worker.
//
// Aberration function, Krivanek notation (Kirkland, 3rd ed., Eq. 2.22):
//   W(a, phi) = sum C[n,m] a^(n+1) cos(m (phi - phi[n,m])) / (n + 1)
//   chi = 2 pi W / lambda,   probe = inverse FT of aperture * exp(-i chi)
// Lengths in Angstrom, a = lambda k in radians, k in 1/Angstrom.
// A plane a distance z below the sample adds z to C[1,0].
// ---------------------------------------------------------------------------
function makeCore() {
  const TAU = 2 * Math.PI;

  function wavelength(kV) {
    const h = 6.62607015e-34, m = 9.1093837e-31, e = 1.602176634e-19, c = 299792458;
    const eV = e * kV * 1e3;
    return 1e10 * h / Math.sqrt(2 * m * eV * (1 + eV / (2 * m * c * c)));
  }

  // terms: [{n, m, C, phi}] -> compact form with zero terms dropped
  function compile(terms) {
    return terms.filter((t) => t.C !== 0).map((t) => ({
      m: t.m,
      p: (t.n + 1 - t.m) / 2,
      n: t.n,
      c: t.C * Math.cos(t.m * t.phi) / (t.n + 1),
      s: t.C * Math.sin(t.m * t.phi) / (t.n + 1),
    }));
  }

  // out = [W, dW/dax, dW/day]. The gradient is where that ray lands.
  function field(ct, ax, ay, out) {
    const s2 = ax * ax + ay * ay;
    let W = 0, gx = 0, gy = 0;
    for (let i = 0; i < ct.length; i++) {
      const t = ct[i];
      let ur = 1, ui = 0;                          // w^(m-1)
      for (let q = 1; q < t.m; q++) { const r = ur * ax - ui * ay; ui = ur * ay + ui * ax; ur = r; }
      let f, fx = 0, fy = 0;
      if (t.m === 0) f = t.c;
      else {
        f = t.c * (ur * ax - ui * ay) + t.s * (ur * ay + ui * ax);
        fx = t.m * (t.c * ur + t.s * ui);
        fy = t.m * (-t.c * ui + t.s * ur);
      }
      let sp1 = 1;                                 // s2^(p-1)
      for (let q = 1; q < t.p; q++) sp1 *= s2;
      const sp = t.p === 0 ? 1 : sp1 * s2;
      const g = t.p === 0 ? 0 : 2 * t.p * sp1 * f;
      W += f * sp;
      gx += fx * sp + g * ax;
      gy += fy * sp + g * ay;
    }
    out[0] = W; out[1] = gx; out[2] = gy;
  }

  // --- Probe size d59 -------------------------------------------------------
  // The angular average of |psi|^2 is the sum over angular harmonics of
  // |Hankel transform|^2. In the scaled units rho = r K and u = k / K one
  // Bessel table serves every aperture.
  const NU = 64, NT = 64, MMAX = 32, RMAX = 12;
  const FRAC = 0.5895;      // Airy pattern: current inside a diameter 0.61 / K
  const rho = [];
  for (let r = 0.04; r < 1; r += 0.04) rho.push(r);
  for (let r = 1; r < RMAX; r *= 1.04) rho.push(r);
  const NR = rho.length;
  const J = new Float64Array(NR * (MMAX + 1) * NU);
  (function fillBessel() {
    const tmp = new Float64Array(200);
    for (let i = 0; i < NR; i++) for (let j = 0; j < NU; j++) {
      const x = TAU * rho[i] * (j + 0.5) / NU;
      let M = 2 * Math.ceil((Math.max(MMAX, x) + 24) / 2);
      let a = 0, b = 1e-30, sum = 0;               // Miller downward recurrence
      tmp[M] = b;
      for (let k = M; k > 0; k--) {
        const c = 2 * k / x * b - a; a = b; b = c; tmp[k - 1] = c;
        if (Math.abs(b) > 1e100) { a *= 1e-100; b *= 1e-100; for (let q = k - 1; q <= M; q++) tmp[q] *= 1e-100; }
      }
      for (let k = 2; k <= M; k += 2) sum += 2 * tmp[k];
      sum += tmp[0];
      for (let m = 0; m <= MMAX; m++) J[(i * (MMAX + 1) + m) * NU + j] = tmp[m] / sum;
    }
  })();
  const ct64 = new Float64Array(NT), st64 = new Float64Array(NT);
  for (let i = 0; i < NT; i++) { ct64[i] = Math.cos(TAU * i / NT); st64[i] = Math.sin(TAU * i / NT); }

  // Aperture of radius K: angular harmonics of the pupil, plus a ray set.
  function pupil(ct, lam, K) {
    const ax = ct.filter((t) => t.m === 0), na = ct.filter((t) => t.m > 0);
    const out = [0, 0, 0], axW = new Float64Array(NU), axG = new Float64Array(NU);
    for (let j = 0; j < NU; j++) {
      const a = lam * K * (j + 0.5) / NU;
      field(ax, a, 0, out); axW[j] = out[0]; axG[j] = out[1];
    }
    const har = [];
    if (!na.length) {
      const re = new Float64Array(NU), im = new Float64Array(NU);
      for (let j = 0; j < NU; j++) { re[j] = Math.cos(TAU * axW[j] / lam); im[j] = -Math.sin(TAU * axW[j] / lam); }
      har.push({ m: 0, re, im });
    } else {
      const R = new Float64Array(NU * NT), I = new Float64Array(NU * NT), lim = 0.45 * NU / K;
      for (let j = 0; j < NU; j++) {
        const a = lam * K * (j + 0.5) / NU;
        for (let t = 0; t < NT; t++) {
          field(na, a * ct64[t], a * st64[t], out);
          const keep = Math.hypot(out[1], out[2]) < lim ? 1 : 0;
          const c = TAU * (out[0] + axW[j]) / lam;
          R[j * NT + t] = keep * Math.cos(c); I[j * NT + t] = -keep * Math.sin(c);
        }
      }
      for (let m = -MMAX + 1; m < MMAX; m++) {
        const re = new Float64Array(NU), im = new Float64Array(NU);
        let pw = 0;
        for (let j = 0; j < NU; j++) {
          let a = 0, b = 0;
          for (let t = 0; t < NT; t++) {
            const q = ((m * t) % NT + NT) % NT, c = ct64[q], s = -st64[q], x = R[j * NT + t], y = I[j * NT + t];
            a += x * c - y * s; b += x * s + y * c;
          }
          re[j] = a / NT; im[j] = b / NT;
          pw += (re[j] * re[j] + im[j] * im[j]) * (j + 0.5);
        }
        if (pw * 2 / (NU * NU) > 1e-5) har.push({ m: Math.abs(m), re, im });
      }
    }
    // rays with equal current each, for sizes far beyond the diffraction limit
    const nr = 24, nt = 16, rays = new Float64Array(nr * nt * 4);
    for (let i = 0, q = 0; i < nr; i++) for (let t = 0; t < nt; t++, q += 4) {
      const a = lam * K * Math.sqrt((i + 0.5) / nr), th = TAU * (t + 0.5 * (i % 2)) / nt;
      const x = a * Math.cos(th), y = a * Math.sin(th);
      field(ct, x, y, out);
      rays[q] = out[1]; rays[q + 1] = out[2]; rays[q + 2] = x; rays[q + 3] = y;
    }
    return { lam, K, har, axG, rays };
  }

  const zr = new Float64Array(NU), zi = new Float64Array(NU);
  function raySize(P, z) {
    const n = P.rays.length / 4, d = new Float64Array(n);
    for (let i = 0; i < n; i++) d[i] = Math.hypot(P.rays[4 * i] + z * P.rays[4 * i + 2], P.rays[4 * i + 1] + z * P.rays[4 * i + 3]);
    d.sort();
    return 2 * d[Math.floor(FRAC * n)];
  }
  // Diameter holding 59% of the current at total defocus z. `stop` ends early.
  function size(P, z, stop) {
    const { lam, K, har, axG } = P, lim = 0.45 * NU / K;
    for (let j = 0; j < NU; j++) {
      const u = (j + 0.5) / NU, a = lam * K * u, c = Math.PI * lam * z * K * K * u * u;
      const w = Math.abs(axG[j] + z * a) < lim ? TAU * u / NU : 0;
      zr[j] = w * Math.cos(c); zi[j] = -w * Math.sin(c);
    }
    const rstop = stop === undefined ? Infinity : stop * K / 2;
    let E = 0, r0 = 0, f0 = 0;
    for (let i = 0; i < NR; i++) {
      const r = rho[i];
      let f = 0;
      for (let h = 0; h < har.length; h++) {
        const H = har[h], o = (i * (MMAX + 1) + H.m) * NU, re = H.re, im = H.im;
        let a = 0, b = 0;
        for (let j = 0; j < NU; j++) {
          const q = J[o + j], x = re[j], y = im[j];
          a += q * (x * zr[j] - y * zi[j]); b += q * (x * zi[j] + y * zr[j]);
        }
        f += a * a + b * b;
      }
      f *= 2 * r;                                  // total current is pi, so 2 pi / pi
      const dE = 0.5 * (f + f0) * (r - r0);
      if (E + dE >= FRAC) {                        // solve the quadratic inside the step
        const sl = (f - f0) / (r - r0), need = FRAC - E;
        const x = Math.abs(sl) < 1e-9 ? need / f0 : (-f0 + Math.sqrt(Math.max(0, f0 * f0 + 2 * sl * need))) / sl;
        return 2 * (r0 + x) / K;
      }
      E += dE; r0 = r; f0 = f;
      if (r > rstop) return Infinity;
    }
    return Math.max(raySize(P, z), 2 * RMAX / K);
  }

  // Total defocus z (= C1 at the sample) that gives the smallest probe.
  function bestFocus(ct, P) {
    const { lam, K } = P, a = lam * K, dof = 1 / (lam * K * K);
    let zw = 0, span = 0;
    for (const t of ct) if (t.m === 0 && t.n > 1) {
      const p = (t.n + 1) / 2, v = 2 * t.c * Math.pow(a, t.n - 1);
      zw -= v * 6 * p / ((p + 1) * (p + 2)); span += Math.abs(v) * p;
    }
    let bz = zw, bd = size(P, zw), step;
    const scan = (f, lo, hi, n) => {
      for (let i = 0; i <= n; i++) { const z = lo + (hi - lo) * i / n, d = f(z); if (d < bd) { bd = d; bz = z; } }
    };
    if (span < 20 * dof) {
      const h = 0.6 * span + 0.6 * dof, n = Math.max(6, Math.ceil(2 * h / (0.25 * dof)));
      scan((z) => size(P, z, bd), zw - h, zw + h, n);
      step = 2 * h / n;
    } else {
      bd = raySize(P, bz);
      scan((z) => raySize(P, z), -1.2 * span, 1.2 * span, 48);
      step = 2.4 * span / 48;
      scan((z) => raySize(P, z), bz - step, bz + step, 12);
      step = Math.min(step / 6, dof);
      bd = size(P, bz);
      scan((z) => size(P, z, bd), bz - 2 * step, bz + 2 * step, 4);
    }
    for (let q = 0; q < 4; q++) { step /= 2; const c = bz; scan((z) => size(P, z, bd), c - step, c + step, 2); }
    return { z: bz, d: bd };
  }

  // Probe size against aperture radius, refocused at every aperture.
  const KMIN = 0.1, KMAX = 4;
  function sweep(terms, lam) {
    const ct = compile(terms.filter((t) => !(t.n === 1 && t.m === 0)));
    const n = 56, ks = [], d = [];
    for (let i = 0; i < n; i++) {
      const K = KMIN * Math.pow(KMAX / KMIN, i / (n - 1)), P = pupil(ct, lam, K);
      ks.push(K); d.push(bestFocus(ct, P).d);
    }
    let io = 0;
    for (let i = 1; i < n; i++) if (d[i] < d[io]) io = i;
    let kopt = null;
    if (io < n - 1) {
      const y0 = Math.log(d[io - 1] || d[io]), y1 = Math.log(d[io]), y2 = Math.log(d[io + 1]);
      const q = y0 - 2 * y1 + y2, sh = q > 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / q)) : 0;
      kopt = KMIN * Math.pow(KMAX / KMIN, (io + sh) / (n - 1));
    }
    return { ks, d, kopt };
  }

  return { wavelength, compile, field, pupil, size, bestFocus, sweep, KMIN, KMAX };
}

const core = makeCore();
const TAU = 2 * Math.PI;

// Aberrations with a control. max and lin set the slider scale: linear below
// about lin, logarithmic above. Lengths in Angstrom.
const NM = 10, UM = 1e4, MM = 1e7;
const ABERRATIONS = [
  { id: "C10", n: 1, m: 0, name: "Defocus", short: "Defocus", max: 1000 * NM, lin: 3 * NM },
  { id: "C12", n: 1, m: 2, name: "Twofold astigmatism", short: "Twofold astig.", max: 200 * NM, lin: 1 * NM },
  { id: "C21", n: 2, m: 1, name: "Axial coma", short: "Coma", max: 20 * UM, lin: 30 * NM },
  { id: "C23", n: 2, m: 3, name: "Threefold astigmatism", short: "Threefold astig.", max: 20 * UM, lin: 30 * NM },
  { id: "C30", n: 3, m: 0, name: "Spherical, 3rd order", short: "Spherical, 3rd", max: 3 * MM, lin: 1 * UM },
  { id: "C32", n: 3, m: 2, name: "Axial star", short: "Star", max: 200 * UM, lin: 1 * UM },
  { id: "C34", n: 3, m: 4, name: "Fourfold astigmatism", short: "Fourfold astig.", max: 200 * UM, lin: 1 * UM },
  { id: "C50", n: 5, m: 0, name: "Spherical, 5th order", short: "Spherical, 5th", max: 200 * MM, lin: 1 * MM },
  { id: "C54", n: 5, m: 4, name: "Rosette, 5th order", short: "Rosette", max: 200 * MM, lin: 1 * MM },
  { id: "C56", n: 5, m: 6, name: "Sixfold astigmatism", short: "Sixfold astig.", max: 200 * MM, lin: 1 * MM },
  { id: "C70", n: 7, m: 0, name: "Spherical, 7th order", short: "Spherical, 7th", max: 1000 * MM, lin: 10 * MM },
  { id: "C78", n: 7, m: 8, name: "Eightfold astigmatism", short: "Eightfold astig.", max: 1000 * MM, lin: 10 * MM },
];

// Sources
//   Mueller et al., Microsc. Microanal. 12, 442 (2006): 300 kV, uncorrected
//     C3 = 1.3 mm, C1 = -38 nm, 8 mrad; hexapole A5 = 3.0 mm, 25 mrad;
//     advanced hexapole A5 = 0.5 mm, 37.5 mrad.
//   Krivanek et al., "Atomic-resolution STEM at low primary energies" (2011):
//     C5,4 = 50 mm typical of Nion-corrected VG columns, C7,8 = 50 mm typical
//     of a well-tuned Nion UltraSTEM. Voltage and aperture here are our choice.
const PRESETS = [
  { id: "free", name: "Aberration free", kV: 300, mrad: 30, c: {}, step: 2, fov: 5, range: 4,
    note: "Diffraction is the only limit." },
  { id: "round", name: "Uncorrected", kV: 300, mrad: 8, c: { C10: [-38 * NM], C30: [1.3 * MM] }, step: 20, fov: 20, range: 1,
    note: "C₃,₀ = 1.3 mm (Müller et al., 2006)." },
  { id: "hex", name: "Hexapole corrector", kV: 300, mrad: 25, c: { C56: [3 * MM] }, step: 3, fov: 5, range: 4,
    note: "C₅,₆ = 3 mm remains (Müller et al., 2006)." },
  { id: "hex2", name: "Advanced hexapole corrector", kV: 300, mrad: 37.5, c: { C56: [0.5 * MM] }, step: 1.5, fov: 5, range: 4,
    note: "C₅,₆ reduced to 0.5 mm (Müller et al., 2006)." },
  { id: "oct3", name: "Quadrupole-octupole, C₃ corrected", kV: 100, mrad: 20, c: { C54: [50 * MM] }, step: 5, fov: 10, range: 1,
    note: "C₅,₄ = 50 mm remains (Krivanek et al., 2011)." },
  { id: "oct5", name: "Quadrupole-octupole, C₃ and C₅ corrected", kV: 100, mrad: 35, c: { C78: [50 * MM] }, step: 3, fov: 5, range: 4,
    note: "C₇,₈ = 50 mm remains (Krivanek et al., 2011)." },
  { id: "detuned", name: "Hexapole corrector, poorly tuned", kV: 300, mrad: 25,
    c: { C12: [2.5 * NM, 25], C21: [120 * NM, 200], C23: [80 * NM, 70], C56: [3 * MM] }, step: 3, fov: 10, range: 2,
    note: "Illustrative, 2 to 3 times the π/4 tolerance." },
];
const VOLTAGES = [30, 60, 80, 100, 120, 200, 300];

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const symbol = (a) => `C${SUB[a.n]},${SUB[a.m]}`;
const minus = (t) => String(t).replace("-", "−");
const fmt = (x, s = 2) => {                       // s significant figures, no exponent
  if (x === 0) return "0";
  const v = Number(x.toPrecision(s));
  return v.toFixed(Math.max(0, s - 1 - Math.floor(Math.log10(Math.abs(v)))));
};
const fmtLength = (A) => {
  const a = Math.abs(A), t = (v, u) => `${A < 0 ? "−" : ""}${fmt(v, 3).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "")} ${u}`;
  if (a === 0) return "0";
  if (a < 0.9995 * UM) return t(a / NM, "nm");
  if (a < 0.9995 * MM) return t(a / UM, "µm");
  return t(a / MM, "mm");
};
const toSlider = (a, C) => Math.asinh(C / a.lin) / Math.asinh(a.max / a.lin);
const fromSlider = (a, t) => (Math.abs(t) < 0.012 ? 0 : a.lin * Math.sinh(t * Math.asinh(a.max / a.lin)));

// --- Color: periodic rainbow in OKLab, green at zero phase -----------------
const PHASE = (() => {
  const lin = (L, C, h) => {
    const a = C * Math.cos(h), b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  const M = 720, pts = [];
  for (let i = 0; i < M; i++) {
    const h = TAU * i / M, L = 0.75 + 0.07 * Math.cos(h - 1.95);   // yellow slightly lighter, blue darker
    let C = 0.2;
    while (C > 0 && lin(L, C, h).some((v) => v < 0 || v > 1)) C -= 0.002;
    pts.push({ h, L, C });
  }
  const w = 40, sm = pts.map((p, i) => {                            // smooth, staying inside the gamut
    let lo = 1; for (let q = -w; q <= w; q++) lo = Math.min(lo, pts[(i + q + M) % M].C);
    return lo;
  }).map((_, i, arr) => { let s = 0; for (let q = -w; q <= w; q++) s += arr[(i + q + M) % M]; return s / (2 * w + 1); });
  const lab = pts.map((p, i) => [p.L, sm[i] * Math.cos(p.h), sm[i] * Math.sin(p.h)]);
  const i0 = Math.round(M * 145 / 360), cum = [0];
  for (let i = 0; i < M; i++) {
    const a = lab[(i0 + i) % M], b = lab[(i0 + i + 1) % M];
    cum.push(cum[i] + Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
  }
  const N = 512, out = new Uint8Array(N * 3);
  for (let j = 0, i = 0; j < N; j++) {
    while (cum[i + 1] < cum[M] * j / N) i++;
    const q = (i0 + i) % M;
    lin(pts[q].L, sm[q], pts[q].h).forEach((v, c) => {
      v = Math.max(0, Math.min(1, v));
      out[3 * j + c] = Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
    });
  }
  return out;
})();
const phaseIndex = (chi) => { const i = Math.floor((chi / TAU - Math.floor(chi / TAU)) * 512); return 3 * (i & 511); };

// --- FFT, radix 2, exp(+2 pi i) --------------------------------------------
const FFT = {};
function ifft(n, re, im) {
  let T = FFT[n];
  if (!T) {
    T = FFT[n] = { c: new Float64Array(n / 2), s: new Float64Array(n / 2), r: new Uint16Array(n) };
    for (let i = 0; i < n / 2; i++) { T.c[i] = Math.cos(TAU * i / n); T.s[i] = Math.sin(TAU * i / n); }
    for (let i = 1; i < n; i++) T.r[i] = (T.r[i >> 1] >> 1) | (i & 1 ? n >> 1 : 0);
  }
  for (let i = 1; i < n; i++) { const j = T.r[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let h = 1, st = n >> 1; h < n; h <<= 1, st >>= 1) for (let i = 0; i < n; i += 2 * h) for (let j = 0, k = 0; j < h; j++, k += st) {
    const a = i + j, b = a + h, c = T.c[k], s = T.s[k], x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
    re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
  }
}

// Pupil sampled for a view of width `view`. Rays that land outside the
// computed field are dropped, so they cannot wrap around into the picture.
function gridPupil(ct, lam, K, view) {
  let L = Math.max(2 * view, 8 / K), N = 256;
  if (N / (2 * L) < 1.03 * K) N = 512;
  if (N / (2 * L) < 1.03 * K) L = Math.max(1.3 * view, N / (2.06 * K));
  const n = Math.min(N / 2 - 1, Math.ceil(K * L)), px = [], o = [0, 0, 0], norm = 1 / (Math.PI * K * K * L * L);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const kr = Math.hypot(i, j) / L, w = Math.min(1, Math.max(0, 0.5 + (K - kr) * L));
    if (w === 0) continue;
    core.field(ct, lam * i / L, lam * j / L, o);
    const c = TAU * o[0] / lam;
    px.push(i, j, w * norm * Math.cos(c), -w * norm * Math.sin(c), o[1], o[2]);
  }
  return { lam, K, L, N, n, px: Float64Array.from(px), view };
}

// Complex probe on a square of side `view`, amplitude 1 = perfect focus.
function probeImage(G, z) {
  const { lam, L, N, n, px, view } = G, half = view * N / (2 * L);
  const st = Math.max(1, Math.ceil(2 * half / 144)), h = Math.floor(half / st), M = 2 * h + 1, W = 2 * n + 1;
  const rr = new Float64Array(W * N), ri = new Float64Array(W * N), lim = 0.5 * L;
  for (let q = 0; q < px.length; q += 6) {
    const i = px[q], j = px[q + 1], ax = lam * i / L, ay = lam * j / L;
    if (Math.abs(px[q + 4] + z * ax) > lim || Math.abs(px[q + 5] + z * ay) > lim) continue;
    const c = Math.PI * z * (ax * ax + ay * ay) / lam, C = Math.cos(c), S = -Math.sin(c), o = (j + n) * N + ((i + N) % N);
    rr[o] = px[q + 2] * C - px[q + 3] * S; ri[o] = px[q + 2] * S + px[q + 3] * C;
  }
  for (let r = 0; r < W; r++) ifft(N, rr.subarray(r * N, (r + 1) * N), ri.subarray(r * N, (r + 1) * N));
  const re = new Float32Array(M * M), im = new Float32Array(M * M), a = new Float64Array(N), b = new Float64Array(N);
  let max = 0;
  for (let x = 0; x < M; x++) {
    const cx = ((x - h) * st + N) % N;
    a.fill(0); b.fill(0);
    for (let r = 0; r < W; r++) { const k = (r - n + N) % N; a[k] = rr[r * N + cx]; b[k] = ri[r * N + cx]; }
    ifft(N, a, b);
    for (let y = 0; y < M; y++) {
      const cy = ((h - y) * st + N) % N, o = y * M + x;     // +y up
      re[o] = a[cy]; im[o] = b[cy];
      const v = a[cy] * a[cy] + b[cy] * b[cy]; if (v > max) max = v;
    }
  }
  return { M, re, im, max: Math.sqrt(max) };
}

// Section through the probe along the beam at y = 0.
function probeSection(G, zs) {
  const { lam, L, N, n, px, view } = G, h = Math.min(N / 2 - 1, Math.floor(view * N / (2 * L))), M = 2 * h + 1, nz = zs.length;
  const re = new Float32Array(M * nz), im = new Float32Array(M * nz), a = new Float64Array(N), b = new Float64Array(N);
  const cy = new Float64Array(2 * n + 1), sy = new Float64Array(2 * n + 1), lim = 0.5 * L;
  let max = 0;
  for (let t = 0; t < nz; t++) {
    const z = zs[t];
    a.fill(0); b.fill(0);
    for (let j = -n; j <= n; j++) { const c = Math.PI * lam * z * j * j / (L * L); cy[j + n] = Math.cos(c); sy[j + n] = -Math.sin(c); }
    for (let q = 0; q < px.length; q += 6) {
      const i = px[q], j = px[q + 1];
      if (Math.abs(px[q + 4] + z * lam * i / L) > lim || Math.abs(px[q + 5] + z * lam * j / L) > lim) continue;
      const C = cy[j + n], S = sy[j + n], o = i < 0 ? i + N : i;
      a[o] += px[q + 2] * C - px[q + 3] * S; b[o] += px[q + 2] * S + px[q + 3] * C;
    }
    for (let i = -n; i <= n; i++) {
      const o = i < 0 ? i + N : i, C = cy[i + n], S = sy[i + n], x = a[o], y = b[o];
      a[o] = x * C - y * S; b[o] = x * S + y * C;
    }
    ifft(N, a, b);
    for (let y = 0; y < M; y++) {
      const c = (h - y + N) % N, o = y * nz + t;
      re[o] = a[c]; im[o] = b[c];
      const v = a[c] * a[c] + b[c] * b[c]; if (v > max) max = v;
    }
  }
  return { w: nz, h: M, re, im, max: Math.sqrt(max) };
}

const CSS = `
.sp { container-type: inline-size; font-family: var(--tem-font-ui, system-ui, sans-serif); font-size: 13px; line-height: 1.35;
  color: var(--tem-text, #181c24); background: var(--tem-surface, #f6f7f9); border: 1px solid var(--tem-border, rgba(128,128,128,.25));
  border-radius: 10px; box-sizing: border-box; }
.sp *, .sp *::before { box-sizing: border-box; }
.sp-grid { display: grid; gap: 14px 22px; padding: 14px 16px; grid-template-columns: minmax(300px, 1.1fr) minmax(0, 1.9fr) minmax(280px, 1.1fr); align-items: start; }
.sp-panel { min-width: 0; }
.sp h3 { margin: 0 0 6px; font: 600 14px/1.3 var(--tem-font-ui, system-ui, sans-serif); color: var(--tem-text, #181c24); }
.sp canvas { display: block; width: 100%; touch-action: pan-y; }
.sp .sp-map, .sp .sp-chart { cursor: ew-resize; }
.sp-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; margin: 6px 0; }
.sp label { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.sp input[type=checkbox] { accent-color: var(--tem-accent, #c00); width: 15px; height: 15px; margin: 0; }
.sp input[type=range] { accent-color: var(--tem-accent, #c00); width: 100%; min-width: 0; margin: 0; height: 24px; cursor: pointer; }
.sp select, .sp button { font: 500 13px/1.3 var(--tem-font-ui, system-ui, sans-serif); color: var(--tem-text, #181c24); background: var(--tem-bg, #fff);
  border: 1px solid var(--tem-border-strong, rgba(128,128,128,.4)); border-radius: 6px; padding: 4px 7px; cursor: pointer; }
.sp button:hover:not(:disabled) { border-color: var(--tem-accent, #c00); color: var(--tem-accent, #c00); }
.sp button:disabled { opacity: .45; cursor: default; }
.sp :focus-visible { outline: 2px solid var(--tem-accent, #c00); outline-offset: 1px; }
.sp .sp-preset { width: 100%; font-weight: 600; margin-top: 4px; }
.sp-note { color: var(--tem-text-secondary, #4b5563); font-size: 12px; min-height: 17px; margin: 3px 0 4px; }
.sp-ab { display: grid; grid-template-columns: 22px 112px minmax(0, 1fr) 54px; align-items: center; column-gap: 6px; height: 25px; }
.sp-ab .t { grid-column: 2; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--tem-text-secondary, #4b5563); }
.sp-ab .s { font-weight: 600; color: var(--tem-text, #181c24); }
.sp-ab .w { grid-column: 1; width: 22px; height: 22px; }
.sp-ab .r { grid-column: 3; }
.sp-ab .v { grid-column: 4; text-align: right; padding: 2px 0; border: 0; background: none; white-space: nowrap; }
.sp-num, .sp-ab .v { font-family: var(--tem-font-mono, ui-monospace, monospace); font-size: 12px; font-variant-numeric: tabular-nums; }
.sp svg.w { display: block; cursor: grab; touch-action: none; border-radius: 50%; }
.sp-ends { display: flex; justify-content: space-between; gap: 10px; }
.sp-k { padding: 0; }
@container (max-width: 1020px) {
  .sp-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .sp-mid { grid-column: 1 / 3; grid-row: 1; }
}
@container (max-width: 600px) {
  .sp-grid { grid-template-columns: minmax(0, 1fr); padding: 12px 10px; }
  .sp-mid { grid-column: 1; grid-row: auto; }
}
`;

function render({ el }) {
  el.innerHTML = `<style>${CSS}</style><div class="sp"><div class="sp-grid">
    <section class="sp-panel sp-left"><h3>Aberration phase</h3>
      <canvas class="sp-map" role="img" aria-label="Aberration phase over the aperture plane"></canvas>
      <div class="sp-row">
        <label><input type="checkbox" class="c-ap" checked>Aperture</label>
        <label><input type="checkbox" class="c-pi" checked>π/4 limit</label>
        <label>Range <select class="s-range"><option value="1">±1 Å⁻¹</option><option value="2">±2 Å⁻¹</option><option value="4">±4 Å⁻¹</option></select></label>
      </div>
      <select class="sp-preset" aria-label="Lens system"></select>
      <div class="sp-note"></div>
      <div class="sp-list"></div>
    </section>
    <section class="sp-panel sp-mid"><h3>Probe along the beam</h3>
      <div class="sp-row">
        <select class="s-mode" aria-label="Quantity shown"><option value="a">Amplitude</option><option value="i">Intensity</option></select>
        <label><input type="checkbox" class="c-ph">Phase</label>
        <label><input type="checkbox" class="c-each">Scale each slice</label>
        <label>Field of view <select class="s-fov"><option>5</option><option>10</option><option>20</option><option>40</option></select> Å</label>
      </div>
      <canvas class="sp-slices" role="img" aria-label="Seven slices through the probe"></canvas>
      <label class="sp-ends" style="display:flex"><span>Defocus between slices</span><output class="sp-num o-step"></output></label>
      <input type="range" class="r-step" min="0" max="1" step="0.005" aria-label="Defocus between slices">
      <canvas class="sp-xz" role="img" aria-label="Side view of the probe along the beam"></canvas>
    </section>
    <section class="sp-panel sp-right"><h3>Probe size at crossover</h3>
      <canvas class="sp-chart" role="img" aria-label="Probe size against aperture radius"></canvas>
      <div class="sp-k"><input type="range" class="r-k" min="0" max="1" step="0.002" aria-label="Aperture radius"></div>
      <div class="sp-ends"><span>Aperture radius</span><output class="sp-num o-k"></output></div>
      <div class="sp-ends"><span>Probe size, d₅₉</span><output class="sp-num o-d"></output></div>
      <div class="sp-row">
        <button type="button" class="b-opt">Use optimum aperture</button>
        <button type="button" class="b-foc">Focus on sample</button>
      </div>
      <div class="sp-row"><label>Voltage <select class="s-kv"></select></label><span class="sp-num o-lam"></span></div>
      <div class="sp-note">d₅₉ is the diameter holding 59% of the current. For a perfect lens it equals the Rayleigh limit, 0.61 / k.</div>
    </section>
  </div></div>`;
  const $ = (s) => el.querySelector(s);
  const S = { preset: "free", kV: 300, K: 1.5, C: {}, phi: {}, step: 20, fov: 10, range: 4, sweep: null };
  let lam = core.wavelength(S.kV);
  ABERRATIONS.forEach((a) => { S.C[a.id] = 0; S.phi[a.id] = 0; });

  // ---- controls
  const preset = $(".sp-preset");
  preset.innerHTML = PRESETS.map((p) => `<option value="${p.id}">${p.name}</option>`).join("") + `<option value="custom" hidden>Custom</option>`;
  $(".s-kv").innerHTML = VOLTAGES.map((v) => `<option value="${v}">${v} kV</option>`).join("");
  const rows = {};
  for (const a of ABERRATIONS) {
    const r = document.createElement("div");
    r.className = "sp-ab";
    r.innerHTML = (a.m ? `<svg class="w" viewBox="-12 -12 24 24" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="${360 / a.m}" aria-label="${a.name} direction">
        <circle r="11" fill="var(--tem-bg, #fff)" stroke="var(--tem-border-strong, #999)"/><path fill="var(--tem-accent-soft, rgba(204,0,0,.15))" stroke="var(--tem-accent, #c00)"/><line stroke="var(--tem-accent, #c00)" stroke-width="2" stroke-linecap="round"/></svg>` : "")
      + `<div class="t" title="${a.name}"><span class="s">${symbol(a)}</span> ${a.short}</div>
        <input class="r" type="range" min="${a.m ? 0 : -1}" max="1" step="0.002" aria-label="${a.name}">
        <button type="button" class="v" title="Set to zero"></button>`;
    $(".sp-list").append(r);
    const w = r.querySelector("svg"), s = r.querySelector(".r");
    rows[a.id] = { s, v: r.querySelector(".v"), w };
    s.addEventListener("input", () => { S.C[a.id] = fromSlider(a, +s.value); edited(); });
    r.querySelector(".v").addEventListener("click", () => { S.C[a.id] = 0; edited(); });
    if (w) {
      let d = "";
      for (let i = 0; i <= 96; i++) { const t = TAU * i / 96, q = 6 + 3 * Math.cos(a.m * t); d += `${i ? "L" : "M"}${(q * Math.cos(t)).toFixed(2)} ${(-q * Math.sin(t)).toFixed(2)}`; }
      w.querySelector("path").setAttribute("d", d + "Z");
      const setPhi = (p) => { const f = TAU / a.m; S.phi[a.id] = ((p % f) + f) % f; edited(); };
      const move = (e) => { const b = w.getBoundingClientRect(); w._raw = Math.atan2(b.top + b.height / 2 - e.clientY, e.clientX - b.left - b.width / 2); setPhi(w._raw); };
      w.addEventListener("pointerdown", (e) => { w.setPointerCapture(e.pointerId); w._drag = true; move(e); });
      w.addEventListener("pointermove", (e) => { if (w._drag) move(e); });
      const end = () => { w._drag = false; };
      w.addEventListener("pointerup", end); w.addEventListener("pointercancel", end);
      w.addEventListener("keydown", (e) => {
        const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); w._raw = null; setPhi(S.phi[a.id] + k * TAU / 72); }
      });
    }
  }
  const edited = () => { S.preset = "custom"; sync(); draw("all"); };
  // the aperture axis covers one decade, ending at the range of the phase map
  const kFromT = (t) => S.range * Math.pow(10, t - 1), tFromK = (k) => 1 + Math.log10(k / S.range);
  const setK = (k) => { S.K = Math.min(S.range, Math.max(S.range / 10, k)); sync(); draw("probe"); };
  const stepFromT = (t) => 0.5 * NM * Math.pow(400, t), tFromStep = (s) => Math.log(s / (0.5 * NM)) / Math.log(400);

  function load(id) {
    const p = PRESETS.find((q) => q.id === id);
    if (!p) return;
    S.preset = id; S.kV = p.kV; lam = core.wavelength(p.kV);
    for (const a of ABERRATIONS) { const v = p.c[a.id] || [0]; S.C[a.id] = v[0]; S.phi[a.id] = (v[1] || 0) * Math.PI / 180; if (rows[a.id].w) rows[a.id].w._raw = null; }
    S.K = Math.min(core.KMAX, p.mrad / 1e3 / lam); S.step = p.step * NM; S.fov = p.fov; S.range = p.range;
    sync(); draw("all");
  }
  function sync() {
    preset.value = S.preset;
    const p = PRESETS.find((q) => q.id === S.preset);
    $(".sp-note").textContent = p ? p.note : "Edited. Choose a system above to reset.";
    for (const a of ABERRATIONS) {
      const r = rows[a.id];
      r.s.value = toSlider(a, S.C[a.id]); r.v.textContent = fmtLength(S.C[a.id]); r.s.setAttribute("aria-valuetext", r.v.textContent);
      if (r.w) {
        const f = TAU / a.m, raw = r.w._raw ?? S.phi[a.id], deg = S.phi[a.id] * 180 / Math.PI;
        r.w.querySelector("path").setAttribute("transform", `rotate(${-deg})`);
        const l = r.w.querySelector("line"); l.setAttribute("x2", 9 * Math.cos(raw)); l.setAttribute("y2", -9 * Math.sin(raw));
        r.w.setAttribute("aria-valuenow", deg.toFixed(0)); r.w.style.opacity = S.C[a.id] ? 1 : 0.4;
      }
    }
    $(".r-k").value = tFromK(S.K); $(".o-k").textContent = `${S.K.toFixed(2)} Å⁻¹ = ${fmt(S.K * lam * 1e3, 3)} mrad`;
    $(".r-step").value = tFromStep(S.step); $(".o-step").textContent = fmtLength(S.step);
    $(".s-fov").value = S.fov; $(".s-range").value = S.range; $(".s-kv").value = S.kV;
    $(".o-lam").textContent = `λ = ${(lam * 100).toFixed(2)} pm`;
  }
  preset.addEventListener("change", () => load(preset.value));
  $(".r-k").addEventListener("input", (e) => setK(kFromT(+e.target.value)));
  $(".r-step").addEventListener("input", (e) => { S.step = stepFromT(+e.target.value); sync(); draw("slices"); });
  $(".s-kv").addEventListener("change", (e) => { S.kV = +e.target.value; lam = core.wavelength(S.kV); sync(); draw("all"); });
  $(".s-fov").addEventListener("change", (e) => { S.fov = +e.target.value; draw("slices"); });
  $(".s-range").addEventListener("change", (e) => { S.range = +e.target.value; setK(S.K); draw("map"); });
  for (const c of [".c-ap", ".c-pi"]) $(c).addEventListener("change", () => draw("ring"));
  for (const c of [".c-ph", ".c-each", ".s-mode"]) $(c).addEventListener("change", () => draw("slices"));
  $(".b-opt").addEventListener("click", () => { const k = S.sweep && S.sweep.kopt; if (!k) return; if (k > S.range || k < S.range / 10) { S.range = [1, 2, 4].find((q) => q >= k); draw("map"); } setK(k); });
  $(".b-foc").addEventListener("click", () => { S.C.C10 = Math.abs(focus.z) < 0.05 ? 0 : Math.max(-1e4, Math.min(1e4, focus.z)); edited(); });

  // drag the aperture edge in the map or the line in the chart
  let mapGeo = null, chartGeo = null;
  const dragK = (cv, f) => {
    let on = false;
    cv.addEventListener("pointerdown", (e) => { on = true; cv.setPointerCapture(e.pointerId); f(e); });
    cv.addEventListener("pointermove", (e) => { if (on) f(e); });
    cv.addEventListener("pointerup", () => { on = false; }); cv.addEventListener("pointercancel", () => { on = false; });
  };
  dragK($(".sp-map"), (e) => { const b = $(".sp-map").getBoundingClientRect(), g = mapGeo; setK(Math.hypot(e.clientX - b.left - g.cx, e.clientY - b.top - g.cy) / g.half * S.range); });
  dragK($(".sp-chart"), (e) => { const b = $(".sp-chart").getBoundingClientRect(), g = chartGeo; setK(kFromT((e.clientX - b.left - g.x0) / g.w)); });

  // ---- sweep of aperture sizes, off the main thread
  let worker = null, busy = false, queued = null, alive = true;
  try {
    const url = URL.createObjectURL(new Blob([`${makeCore}\nconst core = makeCore(); onmessage = (e) => postMessage(core.sweep(e.data.terms, e.data.lam));`], { type: "text/javascript" }));
    worker = new Worker(url);
    worker.onmessage = (e) => done(e.data);
    worker.onerror = () => { worker = null; busy = false; ask(terms()); };
  } catch (e) { worker = null; }
  function done(r) { if (!alive) return; busy = false; S.sweep = r; draw("chart"); if (queued) { const q = queued; queued = null; ask(q); } }
  function ask(t) {
    if (busy) { queued = t; return; }
    busy = true;
    const msg = { terms: t, lam };
    if (worker) worker.postMessage(msg); else setTimeout(() => done(core.sweep(msg.terms, msg.lam)), 0);
  }
  const terms = () => ABERRATIONS.map((a) => ({ n: a.n, m: a.m, C: S.C[a.id], phi: S.phi[a.id] }));

  // ---- drawing
  let col = {}, focus = { z: 0, d: 1 }, pupilK = null, grid = null;
  const readTheme = () => {
    const cs = getComputedStyle($(".sp")), v = (n, d) => cs.getPropertyValue(n).trim() || d;
    col = { text: v("--tem-text", "#181c24"), dim: v("--tem-text-secondary", "#4b5563"), line: v("--tem-border-strong", "rgba(128,128,128,.4)"),
      accent: v("--tem-accent", "#c00"), ui: v("--tem-font-ui", "system-ui, sans-serif") };
    const t = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    t.fillStyle = col.text; t.fillRect(0, 0, 1, 1);
    const p = t.getImageData(0, 0, 1, 1).data; col.dark = p[0] + p[1] + p[2] > 384;
    col.blue = col.dark ? "#6aa9ff" : "#1f5fbf"; col.orange = col.dark ? "#ffb04d" : "#b45f00";
  };
  const setup = (cv, h) => {
    const w = cv.clientWidth, r = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.height = `${h}px`; }
    const g = cv.getContext("2d");
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.font = `11px ${col.ui}`; g.fillStyle = col.dim; g.textBaseline = "alphabetic";
    return [g, w];
  };
  // Height for a canvas that makes its panel as tall as the left panel, when they sit side by side.
  const fill = (cv, panel, natural, min) => {
    const a = $(".sp-left"), b = $(panel), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    if (Math.abs(ra.top - rb.top) > 2 || Math.abs(ra.left - rb.left) < 2) return natural;
    return Math.max(min, Math.floor(ra.height - (rb.height - cv.getBoundingClientRect().height)));
  };
  const niceStep = (span, n) => { const s = span / n, p = Math.pow(10, Math.floor(Math.log10(s))); return p * [1, 2, 5, 10].find((q) => q * p >= s); };
  const scratch = document.createElement("canvas");
  const mapImg = document.createElement("canvas");         // kept, so moving the aperture does not recompute it
  const paint = (w, h, f, cv = scratch) => { cv.width = w; cv.height = h; const g = cv.getContext("2d"), im = g.createImageData(w, h); f(im.data); g.putImageData(im, 0, 0); return cv; };

  function drawMap(fresh) {
    const cv = $(".sp-map"), pad = 34, w0 = cv.clientWidth, side = Math.min(w0 - pad - 10, $(".sp").clientWidth > 600 ? 248 : 330), top = 32, [g] = setup(cv, top + side + 81);
    const x0 = pad + (w0 - pad - 10 - side) / 2, half = side / 2, cx = x0 + half, cy = top + half, R = S.range;
    mapGeo = { cx, cy, half };
    const ct = core.compile(terms()), N = Math.min(400, Math.round(side * 1.25)), o = [0, 0, 0], bg = col.dark ? 70 : 205, dk = 2 * R / N;
    if (fresh || mapImg.width !== N) paint(N, N, (d) => {
      for (let y = 0, q = 0; y < N; y++) for (let x = 0; x < N; x++, q += 4) {
        core.field(ct, lam * R * (2 * (x + 0.5) / N - 1), lam * R * (1 - 2 * (y + 0.5) / N), o);
        const f = Math.max(0, Math.min(1, (0.42 - Math.hypot(o[1], o[2]) * dk) / 0.2)), i = phaseIndex(TAU * o[0] / lam);
        for (let c = 0; c < 3; c++) d[q + c] = f * PHASE[i + c] + (1 - f) * bg;
        d[q + 3] = 255;
      }
    }, mapImg);
    g.drawImage(mapImg, x0, top, side, side);
    g.save(); g.beginPath(); g.rect(x0, top, side, side); g.clip();
    const ring = (k, dash, lab, up) => {
      const r = k / R * half;
      for (const [c, lw] of [["#fff", 4], ["#111", 1.8]]) { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(c === "#fff" ? [] : dash); g.globalAlpha = c === "#fff" ? 0.75 : 1; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.setLineDash([]);
      const ly = Math.max(top + 14, Math.min(top + side - 6, cy + (up ? -r - 6 : r + 15)));
      g.font = `600 12px ${col.ui}`; g.textAlign = "center"; g.lineWidth = 3.5; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.strokeText(lab, cx, ly); g.fillStyle = "#111"; g.fillText(lab, cx, ly);
    };
    if ($(".c-pi").checked) {
      let k4 = null;
      for (let k = R / 400; k < R * 1.42 && k4 === null; k += R / 400) for (let t = 0; t < 48; t++) {
        core.field(ct, lam * k * Math.cos(TAU * t / 48), lam * k * Math.sin(TAU * t / 48), o);
        if (TAU * Math.abs(o[0]) / lam > Math.PI / 4) { k4 = k; break; }
      }
      if (k4 !== null) ring(k4, [2, 4], "π/4", false);
    }
    if ($(".c-ap").checked) ring(S.K, [8, 5], "aperture", true);
    g.restore();
    g.strokeStyle = col.line; g.lineWidth = 1; g.strokeRect(x0 + 0.5, top + 0.5, side, side);
    g.font = `11px ${col.ui}`; g.fillStyle = col.dim; g.textAlign = "center";
    for (let i = -2; i <= 2; i++) {
      const p = i / 2 * R, x = cx + p / R * half, y = cy - p / R * half;
      g.fillRect(x, top + side, 1, 4); g.fillText(minus(p), x, top + side + 15);
      g.fillRect(x0 - 4, y, 4, 1); g.textAlign = "right"; g.fillText(minus(p), x0 - 7, y + 4); g.textAlign = "center";
    }
    g.fillText("Scattering vector (Å⁻¹)", cx, top + side + 29);
    const mr = R * lam * 1e3, st = niceStep(2 * mr, 5);
    for (let v = -Math.floor(mr / st) * st; v <= mr + 1e-6; v += st) { const x = cx + v / mr * half; g.fillRect(x, top - 4, 1, 4); g.fillText(minus(Math.round(v)), x, top - 7); }
    g.fillText("Scattering angle (mrad)", cx, 10);
    const ly = top + side + 40, lw = side;
    g.drawImage(paint(512, 1, (d) => { for (let i = 0; i < 512; i++) { d[4 * i] = PHASE[3 * i]; d[4 * i + 1] = PHASE[3 * i + 1]; d[4 * i + 2] = PHASE[3 * i + 2]; d[4 * i + 3] = 255; } }), x0, ly, lw, 11);
    ["0", "π/2", "π", "3π/2", "2π"].forEach((t, i) => g.fillText(t, x0 + lw * i / 4, ly + 23));
    g.fillText("Phase shift χ", cx, ly + 36);
  }

  function shade(d, re, im, n, scale) {
    const inten = $(".s-mode").value === "i", ph = $(".c-ph").checked, dark = col.dark;
    for (let i = 0, q = 0; i < n; i++, q += 4) {
      let a = (re[i] * re[i] + im[i] * im[i]) * scale * scale;
      if (!inten) a = Math.sqrt(a);
      if (a > 1) a = 1;
      if (ph) {
        const p = phaseIndex(Math.atan2(im[i], re[i]));
        for (let c = 0; c < 3; c++) d[q + c] = dark ? PHASE[p + c] * a : 255 - (255 - PHASE[p + c]) * a;
      } else d[q] = d[q + 1] = d[q + 2] = dark ? 255 * a : 255 * (1 - a);
      d[q + 3] = 255;
    }
  }

  const NS = 7;
  function drawSlices() {
    const C1 = S.C.C10, zs = Array.from({ length: NS }, (_, i) => (i - 3) * S.step), planes = zs.map((z) => probeImage(grid, z));
    const top = Math.max(...planes.map((p) => p.max)) || 1, each = $(".c-each").checked;
    const cv = $(".sp-slices"), left = 38, right = 8, w0 = cv.clientWidth, pitch = (w0 - left - right) / NS;
    const w = 0.84 * pitch, H = Math.min(1.5 * pitch, 190), [g] = setup(cv, H + 46), cy = 22 + H / 2, far = 0.84, small = pitch < 58;
    g.strokeStyle = col.dim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(left - 14, cy); g.lineTo(w0 - 1, cy); g.stroke();
    g.beginPath(); g.moveTo(w0 - 1, cy); g.lineTo(w0 - 7, cy - 3.5); g.lineTo(w0 - 7, cy + 3.5); g.fill();
    g.save(); g.translate(left - 20, cy); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText("Beam", 0, 0); g.restore();
    planes.forEach((p, i) => {
      const x = left + pitch * i + (pitch - w) / 2, sample = i === 3;
      const img = paint(p.M, p.M, (d) => shade(d, p.re, p.im, p.M * p.M, 1 / (each ? p.max || 1 : top)));
      const n = Math.ceil(w * 2);
      g.imageSmoothingEnabled = true;
      for (let c = 0; c < n; c++) {                 // perspective, one column at a time
        const t = (c + 0.5) / n, s = 1 + (far - 1) * t, u = t * far / s, h = H * s;
        g.drawImage(img, Math.min(p.M - 1, u * p.M), 0, 1, p.M, x + w * c / n, cy - h / 2, w / n + 0.4, h);
      }
      // We see the downstream face, so the beam comes out at the image origin and passes in front of the right half.
      g.strokeStyle = col.dim; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w / (1 + far), cy); g.lineTo(x + w + 1, cy); g.stroke();
      g.strokeStyle = sample ? col.accent : col.dim; g.lineWidth = sample ? 2 : 1;
      g.beginPath(); g.moveTo(x, cy - H / 2); g.lineTo(x + w, cy - H * far / 2); g.lineTo(x + w, cy + H * far / 2); g.lineTo(x, cy + H / 2); g.closePath(); g.stroke();
      const d = core.size(pupilK, C1 + zs[i]), xc = x + w / 2;
      g.textAlign = "center"; g.fillStyle = col.text; g.font = `600 ${small ? 10 : 12}px ${col.ui}`; g.fillText(`${fmt(d)} Å`, xc, 13);
      g.fillStyle = sample ? col.accent : col.dim; g.font = `${sample ? "600 " : ""}${small ? 10 : 12}px ${col.ui}`;
      g.fillText(sample ? "Sample" : `${zs[i] > 0 ? "+" : ""}${fmtLength(zs[i])}`, xc, H + 40); g.fillStyle = col.dim;
    });

    // side view on the same z axis
    const cx = $(".sp-xz"), Hx = fill(cx, ".sp-mid", Math.max(130, Math.min(340, w0 * 0.46)) + 44, 180) - 44, [q] = setup(cx, Hx + 44), W = w0 - left - right, z0 = -3.5 * S.step, y0 = 8;
    const nz = Math.min(196, Math.round(W / 3)), sec = probeSection(grid, Array.from({ length: nz }, (_, i) => z0 + 7 * S.step * (i + 0.5) / nz));
    q.drawImage(paint(nz, sec.h, (d) => shade(d, sec.re, sec.im, nz * sec.h, 1 / (sec.max || 1))), left, y0, W, Hx);
    const X = (z) => left + (z - z0) / (7 * S.step) * W, mark = (z, c, dash) => { q.strokeStyle = c; q.setLineDash(dash); q.lineWidth = 1.5; q.beginPath(); q.moveTo(X(z), y0); q.lineTo(X(z), y0 + Hx); q.stroke(); q.setLineDash([]); };
    mark(0, col.accent, []);
    const zc = focus.z - C1, seen = Math.abs(zc) < 3.5 * S.step;
    if (seen && Math.abs(zc) > 0.02 * S.step) mark(zc, col.blue, [6, 4]);
    q.strokeStyle = col.line; q.lineWidth = 1; q.strokeRect(left + 0.5, y0 + 0.5, W, Hx);
    q.font = `11px ${col.ui}`; q.fillStyle = col.dim; q.textAlign = "right";
    for (const v of [-0.5, -0.25, 0, 0.25, 0.5]) { const y = y0 + Hx / 2 - v * Hx; q.fillRect(left - 4, y, 4, 1); q.fillText(String(v * S.fov).replace("-", "−"), left - 6, Math.max(y0 + 8, Math.min(y0 + Hx, y + 4))); }
    q.save(); q.translate(9, y0 + Hx / 2); q.rotate(-Math.PI / 2); q.textAlign = "center"; q.fillText("x (Å)", 0, 0); q.restore();
    q.textAlign = "center";
    zs.forEach((z) => { q.fillRect(X(z), y0 + Hx, 1, 4); q.fillText(z === 0 ? "0" : fmtLength(z).replace(/ .*/, ""), X(z), y0 + Hx + 15); });
    q.fillText(`Distance from sample along the beam (${fmtLength(S.step).split(" ")[1]})`, left + W / 2, y0 + Hx + 31);
    q.font = `600 12px ${col.ui}`; q.lineWidth = 3.5; q.lineJoin = "round"; q.strokeStyle = col.dark ? "#000" : "#fff";
    const tag = (t, z, c, y, r) => { q.textAlign = r ? "right" : "left"; q.strokeText(t, X(z) + (r ? -5 : 5), y); q.fillStyle = c; q.fillText(t, X(z) + (r ? -5 : 5), y); };
    tag("Sample", 0, col.accent, y0 + Hx - 7, seen && zc > 0.02 * S.step);
    // the crossover label sits on the side away from the sample line
    if (seen) tag("Crossover", zc, col.blue, y0 + 15, zc <= 0.02 * S.step ? X(zc) > left + 75 : X(zc) > left + W - 75);
    else { q.textAlign = zc > 0 ? "right" : "left"; const tx = zc > 0 ? left + W - 6 : left + 6, t = zc > 0 ? "Crossover →" : "← Crossover"; q.strokeText(t, tx, y0 + 15); q.fillStyle = col.blue; q.fillText(t, tx, y0 + 15); }
  }

  function drawChart() {
    const cv = $(".sp-chart"), w0 = cv.clientWidth, x0 = 40, w = w0 - x0 - 10, y0 = 34, h = fill(cv, ".sp-right", Math.min(300, Math.max(220, w * 0.95)) + y0 + 34, 260) - y0 - 34, [g] = setup(cv, y0 + h + 34);
    chartGeo = { x0, w };
    // the slider thumb is 16 px wide, so inset the track to line it up with the axis
    $(".sp-k").style.padding = `0 ${10 - 8}px 0 ${x0 - 8}px`;
    const K0 = S.range / 10, small = S.sweep ? Math.min(...S.sweep.d.filter((_, i) => S.sweep.ks[i] >= K0 && S.sweep.ks[i] <= S.range * 1.001)) : 1;
    const DMAX = [2, 5].find((v) => v > 0.7 / K0) || 10;
    const DMIN = [2, 1, 0.5, 0.2].find((v) => v < 0.8 * small) || 0.1;       // axis ends just below the smallest probe
    const X = (k) => x0 + tFromK(k) * w, yp = y0 + 36, Y = (d) => yp + (y0 + h - yp) * (1 - Math.log(d / DMIN) / Math.log(DMAX / DMIN)), s = S.sweep;   // the strip y0 to yp holds the region names
    if (s) {
      const xm = s.kopt ? Math.max(x0, Math.min(x0 + w, X(s.kopt))) : x0 + w;
      g.globalAlpha = 0.16; g.fillStyle = col.blue; g.fillRect(x0, y0, xm - x0, h); g.fillStyle = col.orange; g.fillRect(xm, y0, x0 + w - xm, h); g.globalAlpha = 1;
      g.font = `600 11.5px ${col.ui}`; g.textAlign = "center";
      const lab = (t, a, b, c) => { if (b - a > 62) { g.fillStyle = c; g.fillText(t, (a + b) / 2, y0 + 15); g.fillText("limited", (a + b) / 2, y0 + 28); } };
      lab("diffraction", x0, xm, col.blue); lab("aberration", xm, x0 + w, col.orange);
    }
    g.font = `11px ${col.ui}`; g.fillStyle = col.dim;
    for (const v of [0.1, 0.2, 0.5, 1, 2, 5, 10].filter((q) => q >= DMIN && q <= DMAX)) { g.globalAlpha = 0.5; g.strokeStyle = col.line; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x0 + w, Y(v)); g.stroke(); g.globalAlpha = 1; g.textAlign = "right"; g.fillText(v, x0 - 6, Y(v) + 4); }
    g.textAlign = "center";
    for (const v of { 1: [0.1, 0.2, 0.3, 0.5, 1], 2: [0.2, 0.3, 0.5, 1, 2], 4: [0.4, 0.7, 1, 2, 4] }[S.range]) { g.fillRect(X(v), y0 + h, 1, 4); g.fillText(v, X(v), y0 + h + 15); }
    g.fillText("Aperture radius (Å⁻¹)", x0 + w / 2, y0 + h + 29);
    for (const v of [2, 5, 10, 20, 50, 100, 200]) { const x = X(v / 1e3 / lam); if (x < x0 - 1 || x > x0 + w + 1) continue; g.fillRect(x, y0 - 4, 1, 4); g.fillText(v, x, y0 - 7); }
    g.fillText("Convergence semi-angle (mrad)", x0 + w / 2, 11);
    g.save(); g.translate(10, y0 + h / 2); g.rotate(-Math.PI / 2); g.fillText("Probe size d₅₉ (Å)", 0, 0); g.restore();
    g.strokeStyle = col.line; g.strokeRect(x0 + 0.5, y0 + 0.5, w, h); g.beginPath(); g.moveTo(x0, yp); g.lineTo(x0 + w, yp); g.stroke();
    g.save(); g.beginPath(); g.rect(x0, yp, w, y0 + h - yp); g.clip();
    if (s) {
      const curve = (d, c, lw, dash) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); s.ks.forEach((k, i) => g[i ? "lineTo" : "moveTo"](X(k), Y(Math.min(1e3, d[i])))); g.stroke(); g.setLineDash([]); };
      curve(s.ks.map((k) => 0.61 / k), col.dim, 1.2, [3, 3]);
      curve(s.d, col.text, 2.4, []);
      if (s.kopt) { g.strokeStyle = col.dim; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(s.kopt), yp); g.lineTo(X(s.kopt), y0 + h); g.stroke(); }
    }
    g.strokeStyle = col.text; g.lineWidth = 1.8; g.setLineDash([8, 5]); g.beginPath(); g.moveTo(X(S.K), yp); g.lineTo(X(S.K), y0 + h); g.stroke(); g.setLineDash([]);
    g.fillStyle = col.text; g.beginPath(); g.arc(X(S.K), Y(focus.d), 5, 0, TAU); g.fill();
    // legend, lower left
    const items = [["this lens", col.text, 2.4, []], ["perfect lens", col.dim, 1.2, [3, 3]]];
    items.forEach(([t, c, lw, dash], i) => { const y = y0 + h - 27 + 15 * i; g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); g.moveTo(x0 + 7, y); g.lineTo(x0 + 27, y); g.stroke(); g.setLineDash([]); g.textAlign = "left"; g.fillStyle = col.dim; g.fillText(t, x0 + 32, y + 4); });
    g.restore();
    if (s && s.kopt && s.kopt > K0 && s.kopt < S.range) {
      const t = `optimum ${fmt(s.kopt * lam * 1e3)} mrad`, xo = X(s.kopt), xa = X(S.K), left = xo - x0 > 115, right = x0 + w - xo > 115, r = left && (!right || S.K >= s.kopt);
      const x = (r ? xa < xo && xa > xo - 115 : xa > xo && xa < xo + 115) ? xa : xo;      // step past the aperture line if it is in the way
      g.font = `600 11.5px ${col.ui}`; g.textAlign = r ? "right" : "left"; g.lineWidth = 3.5; g.lineJoin = "round"; g.strokeStyle = col.dark ? "#161b24" : "#eef1f6";
      g.strokeText(t, x + (r ? -5 : 5), y0 + h - 46); g.fillStyle = col.text; g.fillText(t, x + (r ? -5 : 5), y0 + h - 46);
    }
    const o = $(".b-opt"); o.disabled = !(s && s.kopt);
    $(".o-d").textContent = `${fmt(focus.d)} Å`;
  }

  // ---- one redraw per frame
  const want = new Set();
  let raf = 0;
  function draw(what) {
    (what === "all" ? ["pupil", "sweep", "map", "slices", "chart"] : what === "probe" ? ["pupil", "ring", "slices", "chart"] : [what]).forEach((x) => want.add(x));
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame() {
    raf = 0;
    if (!alive || !$(".sp").clientWidth) return;
    const t0 = performance.now();
    if (want.has("pupil") || !pupilK) {
      const ct = core.compile(terms().slice(1));      // C1 is the first entry and is applied as a plane shift
      pupilK = core.pupil(ct, lam, S.K); focus = core.bestFocus(ct, pupilK);
    }
    if (want.has("pupil") || want.has("slices")) grid = gridPupil(core.compile(terms()), lam, S.K, S.fov);
    if (want.has("sweep")) ask(terms());
    if (want.has("map") || want.has("ring")) drawMap(want.has("map"));
    if (want.has("slices")) drawSlices();
    if (want.has("chart")) drawChart();
    want.clear();
    el._spFrame = performance.now() - t0;
  }

  const onTheme = () => { readTheme(); draw("map"); draw("slices"); draw("chart"); };
  const mo = new MutationObserver(onTheme), mq = matchMedia("(prefers-color-scheme: dark)");
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
  mq.addEventListener("change", onTheme);
  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => {
    const w = $(".sp").clientWidth, h = $(".sp-left").offsetHeight;
    if (w !== lastW) onTheme(); else if (h !== lastH) { draw("slices"); draw("chart"); }
    lastW = w; lastH = h;
  });
  ro.observe($(".sp")); ro.observe($(".sp-left"));
  readTheme(); load("free");
  return () => { alive = false; cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect(); mq.removeEventListener("change", onTheme); if (worker) worker.terminate(); };
}

export default { render };

// Relativistic electron wavelength, mass, velocity and interaction constant
// against accelerating voltage, with the change from the non-relativistic value.
// Embedded in a page:  :::{anywidget} ../../widgets/electron-calculator/widget.js
// On its own page:     index.html in this folder

const h = 6.62607015e-34, m0 = 9.1093837e-31, e = 1.602176634e-19, c = 299792458;

export function electron(kV) {
  const eV = e * kV * 1e3, gamma = 1 + eV / (m0 * c * c);
  const sigma = (mass, lambda) => 2 * Math.PI * mass * e * lambda / (h * h);   // rad / (V m)
  const slow = { lambda: h / Math.sqrt(2 * m0 * eV), mass: 1, beta: Math.sqrt(2 * eV / m0) / c };
  const fast = { lambda: h / Math.sqrt(2 * m0 * eV * (1 + eV / (2 * m0 * c * c))), mass: gamma, beta: Math.sqrt(1 - 1 / gamma ** 2) };
  slow.sigma = sigma(m0, slow.lambda); fast.sigma = sigma(gamma * m0, fast.lambda);
  return { slow, fast };
}

const UNITS = { "Å": 1e-10, nm: 1e-9, pm: 1e-12 };     // m
const digits = (v) => Number(v.toPrecision(3)).toFixed(Math.max(0, 2 - Math.floor(Math.log10(v))));   // 3 significant figures
const ROWS = [
  ["Wavelength", "&lambda;", "lambda", (v, u) => `${digits(v / UNITS[u])} ${u}`],
  ["Mass", "m", "mass", (v) => `${digits(v)} <i>m</i><sub>0</sub>`],
  ["Velocity", "v", "beta", (v) => `${digits(v)} <i>c</i>`],
  ["Interaction constant", "&sigma;", "sigma", (v, u) => `${digits(v * UNITS[u] * 1e3)} mrad/(V&nbsp;${u})`],
];

// Slider: logarithmic, with steps of 1 kV up to 60, 5 kV up to 300, then 10 kV
const STOPS = [];
for (let v = 10; v <= 1000; v += v < 60 ? 1 : v < 300 ? 5 : 10) STOPS.push(v);
const MIN = STOPS[0], MAX = STOPS[STOPS.length - 1];
const place = (kV) => 1000 * Math.log(kV / MIN) / Math.log(MAX / MIN);
const nearest = (at) => STOPS.reduce((a, b) => (Math.abs(place(b) - at) < Math.abs(place(a) - at) ? b : a));

const CSS = `
:host { display: block; margin: 1.25rem 0 !important; }
.ec { font-family: var(--tem-font-ui, system-ui, sans-serif); font-size: 1.05rem; line-height: 1.4; color: var(--tem-text, inherit);
  background: var(--tem-surface, #8881); border: 1px solid var(--tem-border, #8884); border-radius: 0.65rem; padding: 0.8rem 1rem; box-sizing: border-box; }
.ec .top { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 1rem; }
.ec label { font-weight: 600; white-space: nowrap; }
.ec .units { margin-left: auto; }
.ec input { accent-color: var(--tem-accent, #0a7d35); }
.ec input[type=number], .ec select { font: inherit; font-weight: 600; padding: 0.2rem 0.4rem; color: inherit;
  background: var(--tem-bg, transparent); border: 1px solid var(--tem-border-strong, #8888); border-radius: 0.4rem; }
.ec input[type=number] { width: 4.6rem; text-align: right; }
.ec input[type=range] { width: 13rem; min-height: 2rem; margin: 0; cursor: pointer; }
.ec table { width: 100%; border-collapse: collapse; margin: 0.5rem 0 0; font-variant-numeric: tabular-nums; }
.ec th, .ec td { padding: 0.35rem 0; border-top: 1px solid var(--tem-border, #8884); text-align: right; font-weight: 400; }
.ec td, .ec thead th { padding-left: 0.8rem; }
.ec thead th { border-top: 0; color: var(--tem-text-secondary, inherit); font-size: 0.92em; }
.ec th:first-child { text-align: left; padding-left: 0; }
.ec i { font-family: KaTeX_Math, "Times New Roman", serif; font-size: 1.08em; }
.ec sub { font-size: 0.7em; line-height: 0; }
.ec span { white-space: nowrap; }
.ec b { font-weight: 600; white-space: nowrap; color: var(--tem-accent, #0a7d35); }
.box { container-type: inline-size; }
@container (max-width: 560px) {
  .ec { padding: 0.7rem 0.75rem; font-size: 1rem; }
  .ec input[type=range] { order: 3; width: 100%; }
  .ec td, .ec thead th { padding-left: 0.5rem; }
  .ec span, .ec b { white-space: normal; }
}
`;

function render({ el }) {
  el.innerHTML = `<style>${CSS}</style><div class="box"><div class="ec">
    <div class="top"><label>Voltage <input type="number" min="${MIN}" max="${MAX}" step="any" value="300"> kV</label>
      <input type="range" min="0" max="1000" step="any" aria-label="Accelerating voltage, logarithmic">
      <label class="units">Units <select>${Object.keys(UNITS).map((u) => `<option>${u}</option>`).join("")}</select></label></div>
    <table><thead><tr><th></th><th>Non-relativistic</th><th>Relativistic</th></tr></thead><tbody>${ROWS.map(([name, symbol]) =>
      `<tr><th scope="row">${name} <i>${symbol}</i></th><td><span></span></td><td><b></b> <span></span></td></tr>`).join("")}</tbody></table>
  </div></div>`;
  const number = el.querySelector("[type=number]"), range = el.querySelector("[type=range]"), units = el.querySelector("select");
  const rows = el.querySelectorAll("tbody tr");
  let kV = 300;
  function update(value) {
    kV = value;
    range.value = place(kV);
    range.setAttribute("aria-valuetext", `${kV} kV`);
    const { slow, fast } = electron(kV);
    ROWS.forEach(([, , key, format], i) => {
      const change = 100 * (fast[key] / slow[key] - 1), size = Math.abs(change);
      rows[i].children[1].firstChild.innerHTML = format(slow[key], units.value);
      rows[i].querySelector("b").innerHTML = format(fast[key], units.value);
      rows[i].children[2].lastChild.textContent = `(${change < 0 ? "\u2212" : "+"}${size.toFixed(size < 99.95 ? 1 : 0)}%)`;
    });
  }
  const set = (value) => { number.value = value; update(value); };
  number.oninput = () => { const v = Number(number.value); if (v >= MIN && v <= MAX) update(v); };
  number.onchange = () => set(Math.min(MAX, Math.max(MIN, Number(number.value) || 300)));
  range.oninput = () => set(nearest(Number(range.value)));
  range.onkeydown = (event) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[event.key];
    if (!step) return;
    event.preventDefault();
    const i = STOPS.indexOf(nearest(place(kV))) + step;
    set(STOPS[Math.min(STOPS.length - 1, Math.max(0, i))]);
  };
  units.onchange = () => update(kV);
  set(300);
}

export default { render };

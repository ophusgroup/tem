// Placeholder widget: relativistic electron wavelength against voltage.
// Embedded in a page:  :::{anywidget} ../widgets/electron-wavelength/widget.js
// On its own page:     index.html in this folder

const H = 6.62607015e-34, M = 9.1093837e-31, E = 1.602176634e-19, C = 299792458;

export function wavelength(volts) {   // m
  const eV = E * volts;
  return H / Math.sqrt(2 * M * eV * (1 + eV / (2 * M * C * C)));
}

const CSS = `
.ew { font: 16px/1.4 system-ui, sans-serif; color: inherit; max-width: 34rem; padding: 0.5rem 0; }
.ew label { display: flex; justify-content: space-between; gap: 1rem; }
.ew input { width: 100%; height: 2.5rem; margin: 0; accent-color: rgb(204, 0, 0); }
.ew output { font-variant-numeric: tabular-nums; font-weight: 600; }
`;

function render({ el }) {
  el.innerHTML = `<style>${CSS}</style><div class="ew">
    <label><span>Voltage</span><output class="v"></output></label>
    <input type="range" min="20" max="300" step="5" value="300" aria-label="Voltage in kilovolts">
    <label><span>Wavelength</span><output class="l"></output></label></div>`;
  const input = el.querySelector("input");
  const update = () => {
    el.querySelector(".v").textContent = `${input.value} kV`;
    el.querySelector(".l").textContent = `${(wavelength(input.value * 1e3) * 1e12).toFixed(2)} pm`;
  };
  input.addEventListener("input", update);
  update();
}

export default { render };

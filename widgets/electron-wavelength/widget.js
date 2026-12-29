// Placeholder widget: relativistic electron wavelength against voltage.
// Embedded in a page:  :::{anywidget} ../widgets/electron-wavelength/widget.js
// On its own page:     index.html in this folder

const H = 6.62607015e-34, M = 9.1093837e-31, E = 1.602176634e-19, C = 299792458;

export function wavelength(volts) {   // m
  const eV = E * volts;
  return H / Math.sqrt(2 * M * eV * (1 + eV / (2 * M * C * C)));
}

const CSS = `
.ew {
  font-family: var(--tem-font-ui, system-ui, sans-serif);
  font-size: 0.95rem;
  line-height: 1.45;
  color: var(--tem-text, inherit);
  background: var(--tem-surface, rgba(128, 128, 128, 0.06));
  border: 1px solid var(--tem-border, rgba(128, 128, 128, 0.2));
  border-radius: 0.65rem;
  max-width: 34rem;
  padding: 1rem 1.15rem;
  box-sizing: border-box;
}
.ew-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
}
.ew-label {
  color: var(--tem-text-secondary, inherit);
  font-weight: 500;
}
.ew output {
  font-family: var(--tem-font-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--tem-text, inherit);
}
.ew output.l {
  color: var(--tem-accent, rgb(204, 0, 0));
  text-shadow: var(--tem-accent-glow, none);
  font-size: 1.05rem;
}
.ew input {
  width: 100%;
  min-height: 2.5rem;
  margin: 0.25rem 0;
  accent-color: var(--tem-accent, rgb(204, 0, 0));
  cursor: pointer;
}
`;

function render({ el }) {
  el.innerHTML = `<style>${CSS}</style><div class="ew">
    <label class="ew-row"><span class="ew-label">Accelerating voltage</span><output class="v"></output></label>
    <input type="range" min="20" max="300" step="5" value="300" aria-label="Voltage in kilovolts">
    <div class="ew-row"><span class="ew-label">Relativistic wavelength &lambda;</span><output class="l"></output></div>
  </div>`;
  const input = el.querySelector("input");
  const update = () => {
    el.querySelector(".v").textContent = `${input.value} kV`;
    el.querySelector(".l").textContent = `${(wavelength(input.value * 1e3) * 1e12).toFixed(2)} pm`;
  };
  input.addEventListener("input", update);
  update();
}

export default { render };

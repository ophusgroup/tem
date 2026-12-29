// An electron wavefunction from source to detector, one electron at a time.
// Embedded in a page:  :::{anywidget} ../../widgets/electron-wavefunction/widget.js
// On its own page:     index.html in this folder
// The still image (splash-light.svg, splash-dark.svg) shows until the reader
// presses Run, and is the image used in PDF exports and in print.

// ---------- Physics: a 1D wave across the beam, in drawing units ----------
const N = 1024, LAM = 7, W0 = 5, PHI = 1.2, SG = 11;   // wavelength, source size, phase shift and width of an atom
const AXIS = 165, SOURCE = 66, SAMPLE = 346, DETECTOR = 652, TOP = 16, BOTTOM = 314;
const ATOMS = [73, 115, 157], PIXELS = 20, PITCH = (BOTTOM - TOP) / PIXELS;

function fft(re, im, sign) {
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const a = sign * 2 * Math.PI / len;
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k);
      for (let i = k; i < N; i += len) {
        const m = i + len / 2;
        const x = re[m] * c - im[m] * s, y = re[m] * s + im[m] * c;
        re[m] = re[i] - x; im[m] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
}

function spectrum(fn) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) [re[i], im[i]] = fn(i);
  fft(re, im, -1);
  return [re, im];
}

// Free space propagation over a distance z (angular spectrum)
function propagate([fr, fi], z) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const k = (i < N / 2 ? i : i - N) / N;
    const a = 2 * Math.PI * z * Math.sqrt(Math.max(1 / LAM ** 2 - k * k, 0));
    const c = Math.cos(a), s = Math.sin(a);
    re[i] = (fr[i] * c - fi[i] * s) / N; im[i] = (fr[i] * s + fi[i] * c) / N;
  }
  fft(re, im, 1);
  return [re, im];
}

const density = ([re, im]) => re.map((v, i) => v * v + im[i] * im[i]);
const position = (i) => i - N / 2 + AXIS;

export function makeWave() {
  const source = spectrum((i) => [Math.exp(-(((i - N / 2) / W0) ** 2)), 0]);
  const amplitude = density(propagate(source, SAMPLE - SOURCE)).map(Math.sqrt);
  // Lenses make the beam parallel at the sample; the atoms only shift its phase
  const exit = [0, PHI].map((phi) => spectrum((i) => {
    const phase = phi * ATOMS.reduce((sum, y) => sum + Math.exp(-(((position(i) - y) / SG) ** 2)), 0);
    return [amplitude[i] * Math.cos(phase), amplitude[i] * Math.sin(phase)];
  }));
  const peak = (x) => density(propagate(source, x - SOURCE))[N / 2];
  const reference = peak(SAMPLE);
  const probability = (x, sample) =>
    density(x < SAMPLE ? propagate(source, x - SOURCE) : propagate(exit[sample ? 1 : 0], x - SAMPLE));
  return {
    probability,
    // Drawn height of the profile, on the same scale as the still image
    profile(x, sample) {
      const scale = 30 / Math.sqrt(peak(x) * reference);
      return probability(x, sample).map((v) => v * scale);
    },
    // Chance of detection in each pixel
    pixels(sample) {
      const p = probability(DETECTOR, sample), fine = 30;
      const out = Array.from({ length: PIXELS }, (_, n) => {
        let total = 0;
        for (let k = 0; k < fine; k++) {
          const at = TOP + (n + (k + 0.5) / fine) * PITCH - AXIS + N / 2, i = Math.floor(at);
          total += p[i] + (p[i + 1] - p[i]) * (at - i);
        }
        return total;
      });
      const sum = out.reduce((a, b) => a + b);
      return out.map((v) => v / sum);
    },
  };
}

// ---------- Drawing ----------
// Hand drawn parts of the still image: [fill, stroke, width, opacity, path]
const DARK = {"#2b2b2b":"#ece7e1","#8a8a8a":"#8d8780","#0f9d58":"#5ff0a5","#d99a00":"#ffc83d","#ffffff":"#0f1218"};
const BASE = [[null,"#2b2b2b",2.6,1.0,"M15.6 147.3C31.7 153.1 46.0 159.3 59.1 165.0M15.1 147.9C30.5 153.1 45.8 160.2 59.2 164.4"],[null,"#2b2b2b",2.6,1.0,"M60.3 165.9C44.8 170.7 31.0 175.7 16.7 181.6M59.3 164.2C44.2 171.6 29.4 176.7 16.3 181.7"],["#ffffff",null,0.0,1.0,"M652.0 16.0L676.0 16.0L676.0 314.0L652.0 314.0z"],[null,"#8a8a8a",1.4,1.0,"M652.0 31.6C660.4 31.7 668.5 30.4 676.5 30.4M652.8 30.8C660.0 31.6 668.0 30.8 675.7 31.2"],[null,"#8a8a8a",1.4,1.0,"M651.2 45.6C659.9 46.3 667.5 46.0 675.6 45.7M652.1 46.1C659.8 45.4 667.7 46.5 675.4 45.2"],[null,"#8a8a8a",1.4,1.0,"M652.0 60.8C661.0 60.0 667.9 60.2 676.1 60.6M651.9 61.3C660.7 61.3 669.1 60.3 676.7 60.6"],[null,"#8a8a8a",1.4,1.0,"M651.3 76.3C659.8 74.8 668.0 75.3 676.7 76.2M651.9 75.6C661.0 76.1 668.6 75.6 675.4 75.2"],[null,"#8a8a8a",1.4,1.0,"M652.3 90.6C660.9 91.1 669.1 90.0 675.3 91.1M652.1 90.0C660.7 90.1 667.9 90.3 676.0 90.8"],[null,"#8a8a8a",1.4,1.0,"M651.3 105.8C660.6 105.4 668.6 105.9 675.2 105.4M652.3 105.7C660.6 104.9 669.1 105.9 675.6 105.3"],[null,"#8a8a8a",1.4,1.0,"M652.7 119.8C660.3 121.0 669.0 119.9 676.4 120.1M652.3 120.7C659.8 119.9 667.9 119.9 675.3 119.7"],[null,"#8a8a8a",1.4,1.0,"M651.8 135.1C659.7 135.3 669.0 135.3 675.8 135.5M651.9 134.7C660.4 134.4 668.6 134.7 675.8 135.9"],[null,"#8a8a8a",1.4,1.0,"M652.4 150.6C660.6 150.3 668.6 150.8 675.5 150.5M651.7 149.7C660.9 150.3 668.9 150.7 676.1 149.6"],[null,"#8a8a8a",1.4,1.0,"M651.2 165.1C660.8 164.6 667.6 164.2 675.5 165.3M651.2 164.6C660.0 165.3 669.1 164.2 675.4 165.7"],[null,"#8a8a8a",1.4,1.0,"M652.8 179.3C660.1 179.9 668.0 179.8 676.0 179.5M651.3 179.2C659.9 179.2 668.5 180.2 675.6 180.4"],[null,"#8a8a8a",1.4,1.0,"M652.4 194.5C660.4 194.3 669.0 194.9 675.3 194.2M652.3 194.6C660.7 194.4 668.8 195.3 675.4 194.9"],[null,"#8a8a8a",1.4,1.0,"M651.5 210.0C660.9 210.2 667.9 209.0 676.3 209.8M651.4 209.2C660.5 209.1 668.5 209.3 675.6 209.6"],[null,"#8a8a8a",1.4,1.0,"M652.1 225.0C659.6 225.0 667.9 224.3 676.2 224.9M652.2 225.2C659.9 224.3 668.6 224.2 675.5 224.2"],[null,"#8a8a8a",1.4,1.0,"M652.4 240.0C660.7 240.2 668.8 239.2 675.7 239.9M651.3 239.7C659.7 238.8 668.3 238.9 676.7 240.1"],[null,"#8a8a8a",1.4,1.0,"M651.9 253.9C659.8 254.4 668.4 254.2 676.3 254.4M652.4 253.8C659.7 254.2 668.3 254.0 676.3 254.0"],[null,"#8a8a8a",1.4,1.0,"M651.7 269.3C660.7 269.7 668.1 269.2 676.7 270.0M652.2 268.7C660.3 269.5 668.0 268.6 676.8 270.0"],[null,"#8a8a8a",1.4,1.0,"M651.4 284.1C660.6 283.9 667.6 284.6 676.4 284.1M651.3 284.0C659.8 284.9 667.6 283.9 676.4 283.6"],[null,"#8a8a8a",1.4,1.0,"M651.4 298.4C659.9 299.2 668.9 298.6 675.5 299.5M651.9 298.8C659.8 298.7 669.1 298.5 675.6 299.5"],[null,"#2b2b2b",2.1,1.0,"M652.8 16.8C660.3 16.9 668.5 15.6 675.9 16.4M676.5 15.3C675.4 121.2 675.2 219.3 675.7 313.5M675.5 313.9C668.6 313.3 660.4 313.6 651.3 314.5M651.7 313.4C651.8 210.3 652.7 111.5 651.0 16.5M652.2 16.8C661.3 15.7 669.0 16.6 675.5 15.7M675.7 15.7C675.8 119.5 675.5 219.5 675.8 314.3M676.8 314.5C667.1 314.8 660.3 315.0 652.5 314.5M652.6 313.5C652.3 209.5 652.7 110.6 652.1 15.7"],[null,"#2b2b2b",2.0,1.0,"M12.5 -18.5L9.2 -20.2L5.8 -19.0L5.5 -15.9L8.9 -14.0L12.4 -12.0L12.1 -8.7L9.1 -7.3L5.1 -8.8M21.5 -20.1L18.0 -17.8L16.4 -13.8L18.1 -8.9L21.3 -7.1L24.5 -9.1L25.7 -13.6L24.5 -18.2L21.1 -19.9M29.4 -19.8L29.7 -11.1L31.4 -7.4L34.0 -6.9L36.3 -7.4L38.5 -11.0L38.5 -19.8M42.4 -6.7L42.0 -19.8L47.4 -20.2L50.2 -16.7L47.5 -13.2L41.9 -13.0M45.9 -13.4L50.4 -7.2M63.3 -17.9L59.8 -19.9L55.9 -18.7L54.3 -13.4L55.9 -8.5L60.4 -7.1L63.3 -9.0M75.2 -19.9L67.3 -20.1L67.3 -7.0L74.8 -6.7M67.5 -13.3L74.0 -13.5"],[null,"#2b2b2b",2.0,1.0,"M121.0 -20.2L123.5 -6.9L126.9 -15.9L130.1 -7.1L132.6 -20.0M136.2 -7.1L141.1 -19.8L145.7 -6.9M137.9 -11.8L143.8 -11.7M149.3 -20.2L153.7 -6.9L158.3 -19.8M170.1 -19.8L162.2 -20.1L162.3 -7.3L170.1 -7.1M162.1 -13.3L168.8 -13.8M182.1 -20.2L173.9 -20.3L173.8 -6.9M174.1 -13.5L180.4 -13.6M186.0 -20.1L186.1 -10.7L187.5 -7.2L189.8 -6.9L192.7 -7.3L194.4 -10.7L194.1 -20.0M198.1 -7.1L198.1 -19.9L206.7 -6.8L206.8 -19.9M219.9 -17.9L216.5 -20.1L212.8 -18.8L210.4 -13.6L212.7 -8.0L216.5 -6.9L220.0 -8.8M223.6 -20.0L232.8 -20.1M227.9 -19.9L228.3 -7.2M238.0 -19.8L237.7 -7.2M246.3 -20.1L243.4 -17.8L241.8 -13.3L243.2 -9.1L246.6 -7.2L249.3 -9.0L250.6 -13.5L249.5 -17.8L246.3 -19.8M255.0 -6.9L254.6 -20.1L263.2 -7.1L263.3 -20.0"],[null,"#2b2b2b",2.0,1.0,"M601.9 -19.9L602.3 -7.2L606.5 -7.3L610.2 -10.5L610.4 -16.5L606.7 -19.7L602.2 -19.9M622.2 -20.3L614.3 -20.1L614.5 -7.3L622.2 -7.1M614.4 -13.6L620.6 -13.4M626.3 -19.9L634.9 -19.9M630.9 -19.7L630.8 -7.3M647.1 -19.9L638.9 -19.7L639.3 -6.8L646.7 -7.0M639.0 -13.6L645.7 -13.4M659.8 -18.0L656.9 -20.0L653.0 -18.7L651.1 -13.8L652.7 -8.3L656.8 -6.7L660.0 -9.0M663.9 -20.0L673.0 -19.7M668.0 -20.1L668.6 -7.3M681.5 -20.3L678.2 -17.9L676.6 -13.6L677.9 -8.8L681.3 -6.9L684.5 -8.9L686.2 -13.3L684.9 -18.2L681.3 -20.1M689.7 -6.8L689.6 -20.0L695.1 -19.7L697.3 -16.9L695.0 -13.0L689.6 -13.0M693.6 -13.2L698.2 -7.3"],[null,"#2b2b2b",2.0,1.0,"M733.8 -20.2L733.6 -7.1L738.5 -7.0L742.1 -10.1L742.3 -17.0L738.6 -19.8L733.7 -19.7M754.2 -20.2L745.9 -19.8L746.4 -7.2L754.2 -6.8M746.3 -13.3L753.0 -13.6M758.1 -19.7L766.9 -19.9M762.6 -19.8L762.5 -7.1M778.6 -20.0L770.7 -19.8L771.1 -7.2L778.8 -6.9M770.7 -13.3L777.6 -13.6M791.5 -18.2L788.6 -20.0L784.7 -18.9L782.4 -13.6L784.8 -8.5L788.2 -6.8L791.5 -8.8M795.4 -20.2L804.8 -19.8M800.1 -20.0L799.9 -7.1M816.3 -19.8L808.7 -19.8L808.6 -6.9L816.2 -7.1M808.5 -13.6L815.2 -13.7M820.2 -20.1L820.5 -6.9L824.8 -7.1L829.0 -10.0L828.7 -16.7L825.1 -20.1L820.2 -20.2M848.3 -19.8L840.2 -20.0L840.7 -7.0L848.2 -6.8M840.7 -13.6L846.7 -13.4M852.3 -19.7L852.3 -7.1L859.3 -7.1M871.0 -20.0L863.5 -19.8L863.5 -7.0L871.3 -7.2M863.5 -13.4L869.9 -13.6M884.3 -18.3L881.0 -19.8L876.8 -18.5L874.7 -13.3L876.8 -8.4L880.6 -6.8L884.1 -9.2M888.2 -20.2L896.9 -20.1M892.5 -19.8L892.7 -6.9M900.8 -7.2L900.6 -20.0L906.2 -20.0L909.0 -16.8L906.0 -13.3L900.7 -13.0M904.9 -13.2L909.1 -7.1M917.4 -20.0L914.3 -17.8L913.0 -13.7L914.0 -9.2L917.5 -6.8L921.0 -9.1L922.3 -13.5L920.8 -18.0L917.3 -20.3M926.1 -6.9L925.9 -19.7L934.6 -7.1L934.2 -20.0M946.2 -18.6L942.6 -20.0L939.1 -18.6L939.2 -15.8L942.2 -13.9L945.4 -12.1L945.8 -8.6L942.4 -7.1L938.5 -8.5"]];
const ATOM_ART = [["#ffffff",null,0.0,1.0,"M345.0 73.0L343.8 77.5L340.5 80.8L336.0 82.0L331.5 80.8L328.2 77.5L327.0 73.0L328.2 68.5L331.5 65.2L336.0 64.0L340.5 65.2L343.8 68.5z"],[null,"#d99a00",1.3,0.85,"M327.5 71.6C329.8 69.0 332.2 67.0 333.7 63.9M328.0 76.2C331.8 71.8 336.0 68.0 339.8 65.3M330.3 79.2C334.8 75.0 338.6 70.8 343.2 67.4M334.0 81.0C338.0 78.3 341.6 74.0 344.3 70.9M340.8 80.4C341.8 80.2 343.1 77.9 343.3 77.0"],[null,"#d99a00",2.0,1.0,"M345.2 73.1C345.0 73.8 344.6 76.2 343.8 77.5C343.0 78.8 341.7 80.1 340.4 80.9C339.1 81.7 337.6 82.4 336.1 82.4C334.7 82.4 333.0 81.9 331.7 81.1C330.5 80.3 329.4 79.3 328.6 77.8C327.9 76.4 327.3 74.0 327.2 72.5C327.2 71.0 327.7 70.0 328.4 68.8C329.1 67.7 330.2 66.3 331.4 65.6C332.6 64.8 334.2 64.5 335.7 64.4C337.2 64.4 339.1 64.8 340.4 65.4C341.8 66.1 342.8 67.1 343.5 68.3C344.3 69.5 344.9 71.3 344.8 72.8C344.8 74.3 343.6 76.7 343.4 77.4M345.5 73.2C345.3 73.9 345.0 76.4 344.2 77.8C343.5 79.1 342.2 80.6 340.8 81.3C339.5 82.0 337.9 81.9 336.3 81.8C334.7 81.7 332.7 81.5 331.2 80.7C329.8 79.9 328.4 78.4 327.7 77.2C327.1 76.0 327.3 74.8 327.4 73.4C327.4 72.0 327.3 70.1 328.0 68.8C328.8 67.5 330.4 66.4 331.8 65.6C333.2 64.8 334.9 64.0 336.3 64.0C337.7 64.0 338.9 64.8 340.1 65.5C341.3 66.3 342.8 67.4 343.6 68.6C344.4 69.9 344.8 71.6 344.9 73.0C345.0 74.5 344.4 76.5 344.3 77.2"],["#ffffff",null,0.0,1.0,"M345.0 115.0L343.8 119.5L340.5 122.8L336.0 124.0L331.5 122.8L328.2 119.5L327.0 115.0L328.2 110.5L331.5 107.2L336.0 106.0L340.5 107.2L343.8 110.5z"],[null,"#d99a00",1.3,0.85,"M327.5 113.4C329.9 111.4 332.0 109.1 334.5 107.0M327.4 118.1C331.7 114.9 335.2 110.3 339.7 107.5M330.0 121.6C334.9 117.6 339.0 113.6 342.3 109.1M333.6 123.7C337.4 119.6 341.7 116.6 344.6 113.3M340.6 123.0C341.4 121.1 342.2 119.9 343.6 119.0"],[null,"#d99a00",2.0,1.0,"M344.6 115.0C344.6 115.8 345.0 118.3 344.3 119.7C343.5 121.0 341.7 122.4 340.3 123.1C338.8 123.7 337.2 123.7 335.7 123.6C334.2 123.5 332.5 123.4 331.3 122.7C330.1 122.0 329.1 120.8 328.4 119.4C327.7 118.1 327.2 116.1 327.2 114.6C327.3 113.1 327.9 111.7 328.6 110.3C329.4 109.0 330.6 107.5 331.8 106.7C333.1 106.0 334.8 105.6 336.3 105.7C337.8 105.9 339.6 106.8 340.9 107.5C342.1 108.3 343.4 109.1 344.0 110.3C344.6 111.5 344.5 113.2 344.5 114.7C344.5 116.2 344.3 118.4 344.2 119.2M345.2 115.1C345.0 115.8 344.8 118.0 344.0 119.2C343.1 120.4 341.4 121.6 340.1 122.4C338.9 123.2 337.9 123.8 336.5 123.9C335.1 124.0 333.1 123.7 331.7 122.9C330.2 122.1 328.8 120.3 327.9 119.1C327.1 117.8 326.5 116.7 326.5 115.4C326.5 114.0 327.0 112.3 327.8 111.0C328.6 109.6 330.1 108.2 331.4 107.4C332.7 106.6 334.2 106.3 335.6 106.3C337.1 106.2 338.9 106.4 340.3 107.1C341.6 107.7 343.1 108.7 343.8 110.1C344.6 111.5 344.8 113.8 344.7 115.3C344.7 116.8 343.8 118.7 343.6 119.4"],["#ffffff",null,0.0,1.0,"M345.0 157.0L343.8 161.5L340.5 164.8L336.0 166.0L331.5 164.8L328.2 161.5L327.0 157.0L328.2 152.5L331.5 149.2L336.0 148.0L340.5 149.2L343.8 152.5z"],[null,"#d99a00",1.3,0.85,"M327.8 154.9C329.5 152.5 331.9 150.5 334.4 148.4M328.4 159.9C332.1 156.8 335.4 152.0 339.4 148.5M330.3 163.9C334.2 158.9 338.7 154.9 342.3 151.3M333.7 165.0C337.6 161.8 341.7 158.5 344.0 154.8M340.8 164.9C342.1 164.2 343.2 162.1 344.3 161.5"],[null,"#d99a00",2.0,1.0,"M344.7 156.7C344.6 157.4 344.9 159.9 344.2 161.2C343.4 162.5 341.4 163.8 340.1 164.6C338.8 165.4 337.8 166.0 336.4 166.0C335.0 165.9 333.1 165.1 331.7 164.4C330.4 163.6 329.0 162.5 328.2 161.3C327.3 160.1 326.7 158.7 326.7 157.2C326.7 155.6 327.2 153.4 328.1 152.1C328.9 150.8 330.7 150.0 332.0 149.2C333.3 148.4 334.2 147.5 335.7 147.5C337.1 147.5 339.4 148.4 340.7 149.2C341.9 150.0 342.6 151.2 343.3 152.5C344.1 153.8 345.2 155.5 345.2 157.0C345.3 158.5 343.8 160.8 343.5 161.5M345.1 157.2C344.8 157.9 344.1 160.5 343.4 161.8C342.7 163.1 342.1 164.4 340.9 165.0C339.8 165.7 337.9 166.0 336.4 165.9C334.9 165.8 333.3 165.2 331.9 164.5C330.5 163.8 328.7 162.9 327.9 161.6C327.2 160.3 327.4 158.2 327.4 156.6C327.4 155.0 327.2 153.3 327.9 152.0C328.6 150.7 330.1 149.5 331.4 148.8C332.7 148.2 334.2 148.1 335.7 148.2C337.2 148.4 339.2 148.9 340.6 149.6C341.9 150.4 343.0 151.4 343.7 152.7C344.4 154.0 344.5 156.0 344.5 157.4C344.5 158.9 343.7 160.8 343.5 161.5"],[null,"#2b2b2b",2.0,1.0,"M309.1 -18.5L305.8 -20.2L302.5 -18.6L302.0 -15.6L304.9 -13.9L308.3 -11.7L308.2 -8.6L305.3 -6.8L301.4 -8.7M312.8 -6.9L317.4 -19.9L321.9 -6.8M314.7 -11.4L320.6 -11.6M326.2 -7.3L326.9 -20.3L331.2 -12.3L335.7 -20.1L336.1 -6.8M340.3 -6.8L340.2 -20.3L345.6 -20.2L348.0 -17.0L345.3 -13.1L340.4 -13.2M351.9 -19.9L352.0 -7.2L359.1 -6.9M370.9 -20.2L362.9 -20.1L362.7 -7.1L370.9 -7.0M362.8 -13.4L369.2 -13.3"]];
const GREEN = "#0f9d58";

// Drawn position of a profile, and the matching distance in the calculation
const DRAWN = [134, 214, 290, 336, 428, 524, 622, 652], CALC = [130, 216, 300, 346, 400, 500, 612, 652];
function distance(x) {
  let i = 1;
  while (i < DRAWN.length - 1 && x > DRAWN[i]) i++;
  return CALC[i - 1] + (CALC[i] - CALC[i - 1]) * (x - DRAWN[i - 1]) / (DRAWN[i] - DRAWN[i - 1]);
}

const JITTER = Array.from({ length: 400 }, (_, i) => ((Math.sin(i * 127.1) * 43758.5453) % 1) * 0.5);
const FLIGHT = 1300, HOLD = 225;     // ms per electron at speed 1
const WIDTH = 960, HEIGHT = 388, SHIFT = 32;
const FILES = "/widgets/electron-wavefunction/";
const ALT = "Sketch of the probability profile of an electron at six times. The profile leaves the source, a sharp tip, as a single peak, widens, passes three atoms which cover its upper half, and breaks up into several peaks before a pixelated detector. Five traces beside the detector each show one electron as a sharp spike at a single position.";

const CSS = `
.ewf { position: relative; font-family: var(--tem-font-ui, system-ui, sans-serif); font-size: 0.85rem; color: var(--tem-text, inherit); }
.ewf .stage { position: relative; }
.ewf img, .ewf canvas { display: block; width: 100%; height: auto; aspect-ratio: 960 / 388; margin: 0; }
.ewf [hidden], .ewf:not(.dark) .on-dark, .ewf.dark .on-light { display: none !important; }
.ewf button { font: inherit; font-weight: 600; line-height: 1; height: 1.7rem; padding: 0 0.6rem; border-radius: 0.4rem; cursor: pointer;
  color: var(--tem-text, inherit); background: var(--tem-bg, transparent); border: 1px solid var(--tem-border-strong, #8888); }
.ewf button:hover { color: var(--tem-accent, #0a7d35); border-color: var(--tem-accent, #0a7d35); }
.ewf .start { position: absolute; right: 0; bottom: 0; width: 4.8rem; padding: 0; }
.ewf .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.55rem; }
.ewf .play { width: 4rem; padding: 0; }
.ewf label { display: flex; align-items: center; gap: 0.35rem; cursor: pointer; }
.ewf label.slide { flex: 1 1 6rem; }
.ewf input[type=range] { flex: 1; width: 3rem; min-width: 3rem; margin: 0; }
.ewf input { accent-color: var(--tem-accent, #0a7d35); cursor: pointer; }
.ewf output { font-variant-numeric: tabular-nums; min-width: 6.6rem; text-align: right; }
/* Wide enough: the controls fit in the empty strip below the drawing, beside Stop */
.ewf { container-type: inline-size; }
@container (min-width: 620px) { .ewf .bar, .bar { position: absolute; left: 0; right: 5.4rem; bottom: 0; flex-wrap: nowrap; } }
@container (max-width: 619px) { .stage { padding-bottom: 1.6rem; } .bar { margin-top: 0.4rem; } }
@media print {
  .ewf .live, .ewf .bar, .ewf .start, .ewf .on-dark { display: none !important; }
  .ewf .still[hidden], .ewf.dark .on-light { display: block !important; }
}
`;

function render({ el }) {
  el.innerHTML = `<style>${CSS}</style><div class="ewf">
    <div class="stage">
      <div class="still"><img class="on-light" src="${FILES}splash-light.svg" alt="${ALT}"><img class="on-dark" src="${FILES}splash-dark.svg" alt="${ALT}"></div>
      <canvas class="live" role="img" aria-label="Animation of single electrons traveling from the source to the detector, with a count of detected electrons in each pixel" hidden></canvas>
      <button type="button" class="start">&#9654; Run</button>
    </div>
    <div class="bar" hidden>
      <button type="button" class="play">Pause</button>
      <button type="button" class="more">+100</button>
      <label><input type="checkbox" class="atoms" checked>Sample</label>
      <label class="slide">Time<input type="range" class="time" min="0" max="1000" value="0"></label>
      <label class="slide">Speed<input type="range" class="speed" min="-1" max="3.4" step="0.1" value="0"></label>
      <output>0 electrons</output>
    </div>
  </div>`;
  const $ = (q) => el.querySelector(q);
  const box = $(".ewf"), canvas = $("canvas"), g = canvas.getContext("2d");
  const root = document.documentElement, system = matchMedia("(prefers-color-scheme: dark)");
  const paths = new Map();
  let wave, chance, frame = 0, last = 0, playing = false, visible = true;
  let speed = 1, clock = 0, counts = new Array(PIXELS).fill(0), total = 0, hit = -1, sample = true, dark = false;

  const color = (c) => (dark ? DARK[c] : c);
  const art = (items) => {
    for (const [fill, stroke, width, opacity, d] of items) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      g.globalAlpha = opacity;
      if (fill) { g.fillStyle = color(fill); g.fill(paths.get(d)); }
      if (stroke) { g.strokeStyle = color(stroke); g.lineWidth = width; g.stroke(paths.get(d)); }
    }
    g.globalAlpha = 1;
  };

  // Pencil hatching at 45 degrees inside an outline
  function hatch(outline, x0, x1, y0, y1, gap) {
    g.save(); g.beginPath();
    outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath(); g.clip(); g.beginPath();
    const step = gap * Math.SQRT2;
    for (let k = Math.ceil((x0 + y0) / step) * step; k < x1 + y1; k += step) { g.moveTo(k - y0, y0); g.lineTo(k - y1, y1); }
    g.globalAlpha = 0.85; g.lineWidth = 1.3; g.stroke(); g.restore();
  }
  function rough(points, width) {
    g.lineWidth = width;
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath();
      points.forEach(([x, y], i) => {
        const p = [x + JITTER[(2 * i + 137 * pass) % 400], y + JITTER[(2 * i + 1 + 137 * pass) % 400]];
        if (i) g.lineTo(...p); else g.moveTo(...p);
      });
      g.stroke();
    }
  }

  function draw() {
    const w = canvas.clientWidth * (window.devicePixelRatio || 1);
    if (!w) return;
    if (canvas.width !== Math.round(w)) { canvas.width = Math.round(w); canvas.height = Math.round(w * HEIGHT / WIDTH); }
    const s = canvas.width / WIDTH;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(s, 0, 0, s, 0, SHIFT * s);
    g.lineCap = g.lineJoin = "round";
    art(BASE);
    const x = DRAWN[0] + (DETECTOR - DRAWN[0]) * Math.min(clock / FLIGHT, 1);
    g.strokeStyle = color(GREEN);
    if (hit < 0) {
      const p = wave.profile(distance(x), sample), line = [];
      for (let y = TOP; y <= BOTTOM; y += 2) line.push([x - p[Math.round(y - AXIS + N / 2)], y]);
      hatch([[x, TOP], ...line, [x, BOTTOM]], x - 130, x, TOP, BOTTOM, 6);
      rough(line, 2.3);
    }
    if (sample) art(ATOM_ART);
    // Counts beside the detector
    const top = Math.max(...counts, 8), B = 700;
    g.strokeStyle = color(GREEN);
    const steps = [[B, TOP]];
    counts.forEach((n, i) => {
      const y = TOP + i * PITCH, r = B + 240 * n / top;
      if (n) hatch([[B, y], [r, y], [r, y + PITCH], [B, y + PITCH]], B, r, y, y + PITCH, 5);
      steps.push([r, y], [r, y + PITCH]);
    });
    steps.push([B, BOTTOM]); rough(steps, 2);
    if (hit >= 0) {
      const y = TOP + (hit + 0.5) * PITCH, spike = [[DETECTOR, y - 9], [DETECTOR - 40, y], [DETECTOR, y + 9]];
      hatch(spike, DETECTOR - 40, DETECTOR, y - 9, y + 9, 4); rough(spike, 2.3);
      g.fillStyle = color(GREEN); g.fillRect(DETECTOR + 1, TOP + hit * PITCH + 1, 22, PITCH - 2);
    }
  }

  function detect() {
    let r = Math.random(), i = 0;
    while (i < PIXELS - 1 && (r -= chance[i]) > 0) i++;
    counts[i]++; total++;
    return i;
  }
  function show() {
    $("output").textContent = `${total.toLocaleString("en-US")} electron${total === 1 ? "" : "s"}`;
    $(".time").value = 1000 * Math.min(clock / FLIGHT, 1);
    $(".play").textContent = playing ? "Pause" : "Play";
    draw();
  }
  function tick(now) {
    frame = 0;
    if (!playing || !visible) return;
    clock += speed * Math.min(now - last, 200); last = now;
    if (clock >= FLIGHT && hit < 0) hit = detect();
    if (clock >= FLIGHT + HOLD) { clock = 0; hit = -1; }
    show();
    frame = requestAnimationFrame(tick);
  }
  function run() { if (playing && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
  function clear() { counts.fill(0); total = 0; clock = 0; hit = -1; }
  function setSample(on) { sample = on; chance = wave.pixels(on); clear(); }

  // One button in one place: Run starts the animation, Stop returns to the still image
  $(".start").onclick = () => {
    const start = canvas.hidden;
    $(".still").hidden = start; canvas.hidden = $(".bar").hidden = !start;
    $(".start").textContent = start ? "\u25A0 Stop" : "\u25B6 Run";
    playing = start;
    if (!start) return;
    wave = wave || makeWave(); setSample($(".atoms").checked);
    show(); run();
  };
  $(".play").onclick = () => { playing = !playing; show(); run(); };
  $(".more").onclick = () => { for (let i = 0; i < 100; i++) detect(); show(); };
  $(".atoms").onchange = (e) => { setSample(e.target.checked); show(); };
  $(".speed").oninput = (e) => { speed = 2 ** e.target.value; };
  $(".time").oninput = (e) => { playing = false; hit = -1; clock = Math.min(e.target.value / 1000, 0.999) * FLIGHT; show(); };

  const theme = () => {
    dark = root.classList.contains("dark") || (!!document.querySelector(".tem-standalone-body") && !root.classList.contains("light") && system.matches);
    box.classList.toggle("dark", dark);
    if (!canvas.hidden) draw();
  };
  const watch = new MutationObserver(theme); watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  system.addEventListener("change", theme);
  const size = new ResizeObserver(() => { if (!canvas.hidden) draw(); }); size.observe(box);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }); seen.observe(box);
  theme();
  // The page also holds the still image, for exports and for readers without JavaScript
  el.getRootNode().host?.closest("figure")?.querySelectorAll("img").forEach((img) => { img.style.display = "none"; });
  return () => { playing = false; cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); seen.disconnect(); system.removeEventListener("change", theme); };
}

export default { render };

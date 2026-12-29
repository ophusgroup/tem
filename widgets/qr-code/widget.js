// QR button for the top right of a page. Click it for large black and white
// versions to copy or download. scripts/make_qr.py draws the codes.
// Put it first on the page, directly under the title.
const CODES = "/widgets/qr-code/codes/";
const VERSIONS = ["black", "white"];

const STYLE = `
:host { height: 0 !important; margin: 0 !important; }
.open { position: absolute; right: 0; bottom: 8px; z-index: 1; padding: 0; border: 0; background: none; cursor: pointer; }
.open img { display: block; width: 88px; height: 88px; border-radius: 6px; }
@media (max-width: 640px) { .open img { width: 64px; height: 64px; } }
.open:focus-visible, dialog button:focus-visible { outline: 2px solid #0a7d35; outline-offset: 2px; }
dialog { box-sizing: border-box; width: min(960px, 94vw); max-height: 94vh; overflow: auto; padding: 0;
  border: 1px solid #8886; border-radius: 10px; background: #fff; color: #181c24;
  font: 15px/1.4 system-ui, sans-serif; }
dialog::backdrop { background: #000a; }
.inside { padding: 20px; }
.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px; }
.top a { color: inherit; font-weight: 600; }
.codes { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; }
.codes img { display: block; box-sizing: border-box; width: 100%; aspect-ratio: 1; border: 1px solid #8884; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
dialog button { padding: 6px 12px; border: 1px solid #8888; border-radius: 6px; background: none; color: inherit;
  font: inherit; cursor: pointer; }
dialog button:hover { background: #8882; }
:host(.dark) dialog, .dark dialog { background: #171b23; color: #e8eaf0; }
`;

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// PNG, because PowerPoint and Keynote paste it everywhere and SVG only sometimes.
async function toPng(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = make("canvas", { width: image.naturalWidth, height: image.naturalHeight });
  canvas.getContext("2d").drawImage(image, 0, 0);
  return new Promise((done, fail) =>
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error("no PNG"))), "image/png"),
  );
}

function download(url, name) {
  make("a", { href: url, download: name }).click();
}

function render({ model, el }) {
  const name = String(model.get("name") || "").toLowerCase();
  if (!/^[a-z0-9]{1,20}$/.test(name)) {
    el.textContent = 'QR code: give a name from short-links.txt, such as {"name": "WAVE"}';
    return;
  }
  const address = `tembook.org/${name.toUpperCase()}`;
  const urls = [];
  let filled = false;

  const open = make("button", { type: "button", className: "open", title: "QR code for this page" },
    make("img", { src: `${CODES}${name}-black.svg`, alt: `QR code for ${address}` }));
  const close = make("button", { type: "button", textContent: "Close" });
  const codes = make("div", { className: "codes" });
  const dialog = make("dialog", { ariaLabel: `QR code for ${address}` },
    make("div", { className: "inside" },
      make("div", { className: "top" }, make("a", { href: `https://${address}`, textContent: address }), close), codes));

  // The local preview serves these files from a second port. Going through
  // fetch lets the browser copy and download them there too.
  async function load(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    const local = URL.createObjectURL(await response.blob());
    urls.push(local);
    return local;
  }

  async function fill() {
    const files = VERSIONS.map((version) => `${name}-${version}`);
    const svgs = await Promise.all(files.map((file) => load(`${CODES}${file}.svg`)));
    for (const [i, version] of VERSIONS.entries()) {
      const [file, svg] = [files[i], svgs[i]];
      const image = make("img", { src: svg, alt: `${version} QR code for ${address}` });
      const copy = make("button", { type: "button", textContent: "Copy", disabled: true });
      const png = make("button", { type: "button", textContent: "PNG", title: "Download PNG", disabled: true });
      const vector = make("button", { type: "button", textContent: "SVG", title: "Download SVG" });
      vector.onclick = () => download(svg, `${file}.svg`);
      codes.append(make("div", {}, image, make("div", { className: "row" }, copy, png, vector)));

      toPng(svg).then((blob) => {
        const url = URL.createObjectURL(blob);
        urls.push(url);
        image.src = url; // so that dragging or right-clicking also gives a PNG
        png.onclick = () => download(url, `${file}.png`);
        copy.onclick = async () => {
          try {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
            copy.textContent = "Copied";
          } catch {
            copy.textContent = "Copy failed";
          }
          setTimeout(() => (copy.textContent = "Copy"), 1500);
        };
        copy.disabled = png.disabled = false;
      });
    }
  }

  open.onclick = () => {
    if (!filled) {
      filled = true;
      fill().catch((error) => (codes.textContent = `The QR code did not load. ${error.message}`));
    }
    box.classList.toggle("dark", document.documentElement.classList.contains("dark"));
    dialog.showModal();
  };
  close.onclick = () => dialog.close();
  dialog.onclick = (event) => event.target === dialog && dialog.close(); // click outside

  const box = make("div", {}, make("style", { textContent: STYLE }), open, dialog);
  el.append(box);

  // Line the button up with the page title, which may have other blocks below
  // it, and keep a long title from running under the button.
  const title = document.querySelector("article h1, main h1");
  const place = () => {
    title.style.paddingRight = `${open.offsetWidth + 16}px`;
    open.style.bottom = "auto";
    open.style.top = `${title.getBoundingClientRect().top - box.getBoundingClientRect().top}px`;
  };
  const observer = new ResizeObserver(place);
  if (title) {
    observer.observe(title);
    observer.observe(title.closest("article, main"));
    place();
  }
  return () => {
    observer.disconnect();
    if (title) title.style.paddingRight = "";
    urls.forEach((url) => URL.revokeObjectURL(url));
  };
}

export default { render };

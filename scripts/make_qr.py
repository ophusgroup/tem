# /// script
# requires-python = ">=3.12"
# dependencies = ["segno==1.6.6", "resvg-py==0.6.0", "zxing-cpp==3.2.3", "pillow==13.0.0", "numpy==2.6.0"]
# ///
"""Draw the diffraction pattern QR codes for the names in short-links.txt.

    uv run scripts/make_qr.py                      every name
    uv run scripts/make_qr.py WAVE                 only the names given
    uv run scripts/make_qr.py WAVE --png ~/Desktop also save PNG files for slides

Writes widgets/qr-code/codes/<name>-black.svg and <name>-white.svg, which the
QR button on a page shows. Stops with an error if a code does not scan.
"""

import argparse
import io
import math
import sys
from pathlib import Path

import numpy as np
import resvg_py
import segno
import zxingcpp
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_short_links import read_links  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
CODES = ROOT / "widgets" / "qr-code" / "codes"
SITE = "HTTPS://TEMBOOK.ORG/"  # capitals: QR codes store them in less space

# Lengths are in squares of the QR grid.
VERSION = 6  # 41 x 41 squares
MARGIN = 4
SPOT = 0.32  # radius of the spots that carry the data
PATTERN = 6.8  # the diffraction pattern reaches this far from the center
CLEARED = 7.6  # no data spots closer to the center than this
RINGS = [(0.1, 1.08), (2.5, 0.78), (4.6, 0.56), (PATTERN, 0.42)]  # out to, spot radius

WHITE, BRIGHT, DARK = (255, 255, 255), (0, 255, 70), (10, 125, 53)
PNG_SIZE = 2000


def on_lattice(i, j):
    """Nearly hexagonal lattice on the QR grid: XOOOXOOOX / OOXOOOXOO."""
    return i % 2 == 0 and (i // 2 + j) % 2 == 0


def in_corner_mark(x, y, n):
    return (x < 7 and y < 7) or (x >= n - 7 and y < 7) or (x < 7 and y >= n - 7)


def qr_grid(url):
    """The QR grid that agrees best with the diffraction pattern in its center.

    The pattern replaces the data there. Error correction level H recovers it,
    and the best of the 8 QR masks leaves the least to recover.
    """
    best = None
    for mask in range(8):
        code = segno.make(url, error="h", version=VERSION, mask=mask, micro=False)
        grid = [[bool(v & 1) for v in row] for row in code.matrix]
        h = len(grid) // 2
        wrong = sum(
            grid[y][x] != (on_lattice(x - h, y - h) and math.hypot(x - h, y - h) < PATTERN)
            for y in range(len(grid))
            for x in range(len(grid))
            if math.hypot(x - h, y - h) < CLEARED
        )
        if best is None or wrong < best[0]:
            best = (wrong, grid)
    return best[1]


def draw(url, black):
    grid = qr_grid(url)
    n = len(grid)
    h = n // 2

    def color(d):
        if not black:
            return "#%02x%02x%02x" % DARK
        t = min(1, max(0, (d / n - 0.10) / 0.52)) ** 0.8
        return "#%02x%02x%02x" % tuple(round(a + (b - a) * t) for a, b in zip(WHITE, BRIGHT))

    def spot(x, y, r, fill):
        return f'<circle cx="{x + 0.5:g}" cy="{y + 0.5:g}" r="{r:g}" fill="{fill}"/>'

    size = n + 2 * MARGIN
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{PNG_SIZE}" height="{PNG_SIZE}" '
        f'viewBox="{-MARGIN} {-MARGIN} {size} {size}">',
        f'<rect x="{-MARGIN}" y="{-MARGIN}" width="{size}" height="{size}" fill="{"#000" if black else "#fff"}"/>',
    ]
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - h, y - h)
            if in_corner_mark(x, y, n):
                continue
            if d >= CLEARED:
                if grid[y][x]:
                    out.append(spot(x, y, SPOT, color(d)))
            elif d < PATTERN and on_lattice(x - h, y - h):
                out.append(spot(x, y, next(r for reach, r in RINGS if d < reach), color(d)))
    for x, y in ((3, 3), (n - 4, 3), (3, n - 4)):
        ring = color(n)
        out.append(f'<circle cx="{x + 0.5}" cy="{y + 0.5}" r="3" fill="none" stroke="{ring}"/>')
        out.append(spot(x, y, 1.55, "#fff" if black else ring))
    return "\n".join(out) + "\n</svg>\n"


def png(svg, size):
    return bytes(resvg_py.svg_to_bytes(svg_string=svg, width=size))


def failed_scans(svg, url):
    """Sizes and blurs at which the code does not read back as url."""
    failed = []
    for size, blur in ((800, 0), (400, 0), (250, 0), (400, 2)):
        image = Image.open(io.BytesIO(png(svg, size))).convert("L").filter(ImageFilter.GaussianBlur(blur))
        if not any(r.text == url for r in zxingcpp.read_barcodes(np.array(image))):
            failed.append(f"{size} px" + (f" blurred by {blur} px" if blur else ""))
    return failed


def main():
    parser = argparse.ArgumentParser(description="Draw the QR codes for short-links.txt.")
    parser.add_argument("names", nargs="*", help="names in short-links.txt (default: all)")
    parser.add_argument("--png", type=Path, metavar="FOLDER", help="also save PNG files here")
    args = parser.parse_args()

    links = read_links()
    names = [name.upper() for name in args.names] or list(links)
    for name in names:
        if name not in links:
            sys.exit(f"{name}: add it to short-links.txt first")

    CODES.mkdir(parents=True, exist_ok=True)
    if args.png:
        args.png.expanduser().mkdir(parents=True, exist_ok=True)
    for name in names:
        for version in ("black", "white"):
            svg = draw(SITE + name, version == "black")
            failed = failed_scans(svg, SITE + name)
            if failed:
                sys.exit(f"{name}, {version}: does not scan at {', '.join(failed)}")
            file = f"{name.lower()}-{version}"
            (CODES / f"{file}.svg").write_text(svg)
            if args.png:
                (args.png.expanduser() / f"{file}.png").write_bytes(png(svg, PNG_SIZE))
        print(f"{name}: black and white, both scan")


if __name__ == "__main__":
    main()

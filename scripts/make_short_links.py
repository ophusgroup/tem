"""Write a forwarding page into the built site for each line of short-links.txt.

    uv run python scripts/make_short_links.py    (after myst build --html)

Each name works in capitals, as in the QR code, and in lower case, as people
type it. Stops with an error if a name is not usable or its page is not built.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "_build" / "html"

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Interactive Transmission Electron Microscopy</title>
<meta http-equiv="refresh" content="0; url={page}">
</head>
<body><p><a href="{page}">Open the page</a></p></body>
</html>
"""


def read_links():
    """{name: page} from short-links.txt."""
    links = {}
    for line in (ROOT / "short-links.txt").read_text().splitlines():
        line = line.split("#")[0].split()
        if not line:
            continue
        if len(line) != 2:
            sys.exit(f"short-links.txt: expected a name and a page: {' '.join(line)}")
        name, page = line
        if not re.fullmatch(r"[A-Z0-9]{1,20}", name):
            sys.exit(f"{name}: use 1 to 20 capital letters or digits")
        if name in links:
            sys.exit(f"{name}: listed twice")
        links[name] = page
    return links


def main():
    links = read_links()
    for name, page in links.items():
        if not (SITE / page / "index.html").is_file():
            sys.exit(f"{name}: {page} is not in the built site")
        if (SITE / name.lower()).is_dir():
            sys.exit(f"{name}: the site already has a page at /{name.lower()}")
        for n in (name, name.lower()):
            (SITE / f"{n}.html").write_text(PAGE.format(page=page))
    print(f"{len(links)} short links")


if __name__ == "__main__":
    main()

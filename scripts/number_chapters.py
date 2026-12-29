"""Number the chapters from their order in myst.yml.

    uv run python scripts/number_chapters.py    (after changing the toc)

The first chapter of the second section is 2.1, and its equations, figures, and
tables are 2.1.1, 2.1.2, and so on. The numbers are written into the header of
each chapter. The chapter number goes in `subtitle`, the line below the title,
because the sidebar would also show an `enumerator`. The deploy workflow runs
this before the build.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OURS = re.compile(r"^enumerator: .*\n|^subtitle: Chapter .*\n|^numbering:\n  enumerator: .*\n", re.M)


def chapters():
    """(number, path) for each chapter listed under a section of the toc."""
    toc = (ROOT / "myst.yml").read_text().split("\n  toc:\n")[1].split("\nsite:")[0]
    section = chapter = 0
    for line in toc.splitlines():
        if re.match(r"    - title: ", line):
            section, chapter = section + 1, 0
        elif m := re.match(r"        - file: (\S+)", line):
            chapter += 1
            yield f"{section}.{chapter}", ROOT / m[1]


def numbered(text, number, path):
    m = re.match(r"---\n(.*?\n)---\n", text, re.S)
    if not m:
        sys.exit(f"{path}: no header between --- lines")
    header = OURS.sub("", m[1])
    if re.search(r"^(subtitle|numbering|enumerator):", header, re.M):
        sys.exit(f"{path}: the header has its own numbering settings; remove them")
    header += f'subtitle: Chapter {number}\nnumbering:\n  enumerator: "{number}.%s"\n'
    return f"---\n{header}---\n" + text[m.end():]


def main():
    total = changed = 0
    for number, path in chapters():
        total += 1
        old = path.read_text()
        new = numbered(old, number, path.relative_to(ROOT))
        if new != old:
            changed += 1
            path.write_text(new)
    if not total:
        sys.exit("No chapters found in the toc of myst.yml")
    print(f"{total} chapters, {changed} changed")


if __name__ == "__main__":
    main()

"""Check references.bib: every entry has a DOI that is registered, or a valid
ISBN if it has no DOI, and no key or DOI is used twice.

    uv run python scripts/check_references.py

A citation with no entry in references.bib is caught by `myst build --strict`
(see error_rules in myst.yml).
If doi.org cannot be reached, the DOI is reported but does not fail the check.
"""

import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

BIB = Path(__file__).resolve().parent.parent / "references.bib"


def entries(text):
    """Yield (key, body) for each entry, matching braces."""
    for m in re.finditer(r"@(\w+)\s*\{\s*([^,\s]+)\s*,", text):
        if m.group(1).lower() in ("comment", "string", "preamble"):
            continue
        depth, i = 1, m.end()
        while i < len(text) and depth:
            depth += {"{": 1, "}": -1}.get(text[i], 0)
            i += 1
        yield m.group(2), text[m.end():i - 1]


def field(body, name):
    m = re.search(rf"\b{name}\s*=\s*[{{\"]\s*([^}}\"]+?)\s*[}}\"]", body, re.I)
    return m.group(1) if m else None


def isbn_ok(isbn):
    s = re.sub(r"[\s-]", "", isbn).upper()
    if re.fullmatch(r"\d{13}", s):
        return sum(int(c) * (3 if i % 2 else 1) for i, c in enumerate(s)) % 10 == 0
    if re.fullmatch(r"\d{9}[\dX]", s):
        return sum((10 if c == "X" else int(c)) * (10 - i) for i, c in enumerate(s)) % 11 == 0
    return False


def doi_registered(doi):
    """True, False, or None if doi.org gave no answer."""
    url = "https://doi.org/api/handles/" + urllib.parse.quote(doi, safe="/")
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=10) as r:
                return json.load(r).get("responseCode") == 1
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return False
        except (OSError, ValueError):
            pass
        time.sleep(1 + attempt)
    return None


def main():
    errors, dois, keys = [], {}, set()
    for key, body in entries(BIB.read_text(encoding="utf-8")):
        if key in keys:
            errors.append(f"{key}: key used twice")
        keys.add(key)
        doi, isbn = field(body, "doi"), field(body, "isbn")
        if doi:
            doi = re.sub(r"^https?://(dx\.)?doi\.org/", "", doi).lower()
            if doi in dois:
                errors.append(f"{key}: same DOI as {dois[doi]}")
            dois[doi] = key
        elif not isbn:
            errors.append(f"{key}: no DOI or ISBN")
        elif not isbn_ok(isbn):
            errors.append(f"{key}: ISBN {isbn} is not valid")
    with ThreadPoolExecutor(8) as pool:
        for (doi, key), found in zip(dois.items(), pool.map(doi_registered, dois)):
            if found is False:
                errors.append(f"{key}: DOI {doi} is not registered")
            elif found is None:
                print(f"not checked, no answer from doi.org: {key} ({doi})")
    for e in errors:
        print("error:", e)
    print(f"{len(keys)} references, {len(errors)} errors")
    sys.exit(bool(errors))


if __name__ == "__main__":
    main()

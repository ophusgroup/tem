# Interactive Transmission Electron Microscopy (ITEM)

Source of https://tembook.org/, built with [MyST](https://mystmd.org) and deployed by `.github/workflows/deploy.yml` on every push to `main`.

## Preview

Needs [uv](https://docs.astral.sh/uv/) and node 20 or newer.

```bash
uv sync
uv run myst build                       # fetches the theme
uv run python scripts/patch_theme.py    # flat search in the top bar
uv run myst start                       # local site with hot reload
```

`patch_theme.py` edits the downloaded theme in `_build/templates`. Run it again whenever `_build` is cleared. mystmd (`pyproject.toml`) and the theme (`myst.yml`) are pinned because book-theme v2 changed the bundle it edits.

To build what the deployment builds:

```bash
uv run myst build --html --strict
```

## Layout

- `chapters/<name>.md` becomes `/chapters/<name>/`.
- `widgets/<name>/widget.js` is an anywidget module that a chapter embeds. `widgets/<name>/index.html` is its own page, at `/widgets/<name>/`.
- File names are the URLs. No numbers in them, and no renaming once a link is in use.

## QR codes

Every page with a QR code has a short address such as `tembook.org/wave`, listed in `short-links.txt`. To add one, add a line with a name and the page to that file, then draw the code:

```bash
uv run scripts/make_qr.py
```

Add `--png FOLDER` to also save PNG files for slides. The script checks that each code scans. Then put the button directly under the page title:

```markdown
:::{anywidget} ../../widgets/qr-code/widget.js
{"name": "wave"}
:::
```

Clicking the button opens a large version to copy or download: black in dark mode, white in light mode. A new address works after the next deployment. Never remove or reuse a name once its code is printed.

## References

Every work a page cites needs an entry in `references.bib`, and every entry needs a DOI, or an ISBN for a book without one. The deployment runs this check and stops if it fails:

```bash
uv run python scripts/check_references.py
```

## License

Text and figures: CC BY 4.0 (`LICENSE`). Code, meaning the widgets, scripts and code in the pages: MIT (`LICENSE-CODE`). A figure reproduced from other work keeps its own license; give the source and the license or permission in its caption.

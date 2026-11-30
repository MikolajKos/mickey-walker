# Logo

- `logo.svg` – the master logo (Inkscape layers: eye, iris, hidden plain lashes for the blink animation, MICKEY, WALKER). Text is converted to outlines.
- `make_logo.py` – generates `logo.svg` from the Archivo Black font in `fonts/` (SIL Open Font License, see `fonts/OFL.txt`).
  The current logo: `python make_logo.py fonts/ArchivoBlack-Regular.ttf logo.svg 0.0 104 20`
- `build_web_assets.py` – generates the website files from `logo.svg`: `components/Logo.tsx`, `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico`.
  Run from the repo root after changing the logo: `python design/logo/build_web_assets.py`

Both scripts need Python with `fonttools`, `Pillow` and `CairoSVG` (use a throwaway virtualenv; they are not website dependencies).

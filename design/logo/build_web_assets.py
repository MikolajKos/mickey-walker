"""Generates the website assets from design/logo/logo.svg.

Outputs:
  components/Logo.tsx   - full logo as inline SVG (currentColor, so CSS sets the colour)
  app/icon.svg          - eye mark only, adapts to light/dark browser theme
  app/apple-icon.png    - 180x180, light eye on dark background (iOS home screen)
  app/favicon.ico       - 16/32/48 px, for older browsers

Run from the repo root (needs Pillow and CairoSVG, e.g. in a throwaway venv):
  python design/logo/build_web_assets.py
"""
import io
import math
import re
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "design/logo/logo.svg"
svg = SRC.read_text(encoding="utf-8")


def layer(layer_id: str) -> str:
    match = re.search(rf'<g id="{layer_id}"[^>]*>(.*?)</g>', svg, re.S)
    if not match:
        raise SystemExit(f"layer {layer_id!r} not found in {SRC}")
    return match.group(1)


view_box = re.search(r'viewBox="([^"]+)"', svg).group(1)
eye_d = re.search(r'd="([^"]+)"', layer("eye")).group(1)
mickey_d = re.search(r'd="([^"]+)"', layer("mickey")).group(1)
walker_d = re.search(r'd="([^"]+)"', layer("walker")).group(1)
circles = re.findall(r'<circle ([^/]+)/>', layer("iris"))
ring_attrs, pupil_attrs = circles[0], circles[1]
ring_r = float(re.search(r' r="([^"]+)"', ring_attrs).group(1))
ring_w = float(re.search(r'stroke-width="([^"]+)"', ring_attrs).group(1))
pupil_r = float(re.search(r' r="([^"]+)"', pupil_attrs).group(1))

# ---------- components/Logo.tsx ----------
tsx = f'''// Wygenerowane przez design/logo/build_web_assets.py z design/logo/logo.svg. Nie edytuj ręcznie.
// Kolor bierze się z CSS (currentColor), więc to samo logo działa na jasnym i ciemnym tle.

type LogoProps = {{
  className?: string;
  title?: string;
}};

export function Logo({{ className, title = "Mickey Walker" }}: LogoProps) {{
  return (
    <svg viewBox="{view_box}" className={{className}} role="img" aria-label={{title}} fill="currentColor">
      <path data-part="eye" fillRule="evenodd" d="{eye_d}" />
      <g data-part="iris">
        <circle cx="0" cy="0" r="{ring_r:g}" fill="none" stroke="currentColor" strokeWidth={{{ring_w:g}}} />
        <circle cx="0" cy="0" r="{pupil_r:g}" />
      </g>
      <path data-part="mickey" d="{mickey_d}" />
      <path data-part="walker" d="{walker_d}" />
    </svg>
  );
}}
'''
(ROOT / "components/Logo.tsx").write_text(tsx, encoding="utf-8")

# ---------- znak oka (bez napisów), grubszy kontur dla małych rozmiarów ----------
HALF_W, SAG = 280.0, 112.0
R = (HALF_W**2 + SAG**2) / (2 * SAG)
C = R - SAG
T = 42.0                       # trochę grubszy niż w logo (34), żeby było widać przy 16 px
ri = R - T
xi = math.sqrt(ri**2 - C**2)
outer = f"M {-HALF_W} 0 A {R:.2f} {R:.2f} 0 0 1 {HALF_W} 0 A {R:.2f} {R:.2f} 0 0 1 {-HALF_W} 0 Z"
inner = f"M {-xi:.2f} 0 A {ri:.2f} {ri:.2f} 0 0 1 {xi:.2f} 0 A {ri:.2f} {ri:.2f} 0 0 1 {-xi:.2f} 0 Z"
ring = SAG - T / 2
pupil = 50.0


def mark(color: str, extra_style: str = "") -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -300 600 600">{extra_style}
  <g class="mark" fill="{color}">
    <path fill-rule="evenodd" d="{outer} {inner}"/>
    <circle class="ring" cx="0" cy="0" r="{ring:g}" fill="none" stroke="{color}" stroke-width="{T:g}"/>
    <circle cx="0" cy="0" r="{pupil:g}"/>
  </g>
</svg>
'''


# app/icon.svg: ciemne oko na jasnych kartach, jasne na ciemnych (motyw przeglądarki)
icon_style = """
  <style>
    .mark { fill: #1c1a17; }
    .ring { fill: none; stroke: #1c1a17; }
    @media (prefers-color-scheme: dark) { .mark { fill: #f4efe8; } .ring { stroke: #f4efe8; } }
  </style>"""
(ROOT / "app/icon.svg").write_text(mark("#1c1a17", icon_style), encoding="utf-8")

# app/apple-icon.png: jasne oko na ciemnym tle, z marginesem
apple = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-360 -360 720 720">
  <rect x="-360" y="-360" width="720" height="720" fill="#1e1c1a"/>
  {mark("#f4efe8").split(">", 1)[1].rsplit("</svg>", 1)[0]}
</svg>'''
(ROOT / "app/apple-icon.png").write_bytes(cairosvg.svg2png(bytestring=apple.encode(), output_width=180, output_height=180))

# app/favicon.ico: 16/32/48 px, ciemne oko na przezroczystym tle
png = cairosvg.svg2png(bytestring=mark("#1c1a17").encode(), output_width=256, output_height=256)
Image.open(io.BytesIO(png)).save(ROOT / "app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

print("written: components/Logo.tsx, app/icon.svg, app/apple-icon.png, app/favicon.ico")

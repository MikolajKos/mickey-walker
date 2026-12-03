"""Handwritten post title (scan) -> SVG for the post page.

Usage (from the repo root):
  python design/titles/trace_title.py <scan.png> public/posts/<path>/<slug>/title.svg [threshold] [blur]

Then add to the post's meta:  titleImage: "/posts/<path>/<slug>/title.svg"

What it does: crops the scan to the ink in its upper half, upscales 4x with a light blur,
binarises (threshold) and traces the outlines with the potrace algorithm (no AI).
The defaults (threshold 215, blur 1.2) slightly thicken and smooth a thin pen so letters stay
continuous. With a thicker marker, try lower values for a more faithful line, e.g. 180 and 0.6.

Needs Python with: pillow, numpy, potracer (a throwaway virtualenv; not a website dependency).
"""
import sys

import numpy as np
import potrace
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
threshold = int(sys.argv[3]) if len(sys.argv) > 3 else 215
blur = float(sys.argv[4]) if len(sys.argv) > 4 else 1.2
SCALE = 4

im = Image.open(src).convert("L")
a = np.asarray(im)
ys, xs = np.where(a < 150)
upper = ys < a.shape[0] // 2  # tytuł w górnej połowie kartki; pomija kurz i zgięcia niżej
ys, xs = ys[upper], xs[upper]
if len(xs) == 0:
    raise SystemExit("no ink found in the upper half of the scan")
pad = 24
crop = im.crop((max(xs.min() - pad, 0), max(ys.min() - pad, 0), xs.max() + pad, ys.max() + pad))

big = crop.resize((crop.width * SCALE, crop.height * SCALE), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))
# potracer obrysowuje obszary False, więc atrament (ciemne piksele) musi być False
bitmap = ~(np.asarray(big) < threshold)
traced = potrace.Bitmap(bitmap).trace(turdsize=40, alphamax=1.1, opticurve=True, opttolerance=0.3)

parts = []
for curve in traced:
    d = [f"M{curve.start_point.x:.1f},{curve.start_point.y:.1f}"]
    for seg in curve.segments:
        if seg.is_corner:
            d.append(f"L{seg.c.x:.1f},{seg.c.y:.1f}L{seg.end_point.x:.1f},{seg.end_point.y:.1f}")
        else:
            d.append(f"C{seg.c1.x:.1f},{seg.c1.y:.1f} {seg.c2.x:.1f},{seg.c2.y:.1f} {seg.end_point.x:.1f},{seg.end_point.y:.1f}")
    parts.append("".join(d) + "Z")

w, h = big.size
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
       f'<path fill="currentColor" fill-rule="evenodd" d="{" ".join(parts)}"/></svg>')
with open(out, "w", encoding="utf-8") as f:
    f.write(svg)
print(f"{out}: {len(traced)} shapes, {w}x{h}, {len(svg)} bytes")

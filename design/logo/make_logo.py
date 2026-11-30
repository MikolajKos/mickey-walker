"""Builds the Mickey Walker logo SVG.

Eye: thick almond outline (white inside), thick iris ring touching the lids,
large solid pupil, no highlight. Text: MICKEY above, WALKER below, heavy font,
both on arcs concentric with the lids. Letter spacing is measured at mid
letter height, so the text below the eye is not squeezed at the top.
Output: Inkscape-friendly SVG with named layers, text converted to outlines.
"""
import math
import sys
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONT_PATH, OUT_PATH = sys.argv[1], sys.argv[2]
TRACKING = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0   # em
CAP = float(sys.argv[4]) if len(sys.argv) > 4 else 104.0        # wysokość wielkich liter
GAP = float(sys.argv[5]) if len(sys.argv) > 5 else 20.0         # odstęp liter od powieki
STYLE = sys.argv[6] if len(sys.argv) > 6 else "outline"        # outline | saturn | saturn-pupil | saturn-ring
SAG_ARG = float(sys.argv[7]) if len(sys.argv) > 7 else 112.0

# --- Oko ---
HALF_W, SAG = 280.0, SAG_ARG                     # pół szerokości, wysokość jednej powieki
R = (HALF_W**2 + SAG**2) / (2 * SAG)           # promień łuku powieki
C = R - SAG                                     # środek łuku: (0, C) dla górnej, (0, -C) dla dolnej
T = 34.0                                        # grubość konturu i pierścienia
IRIS_OUT = SAG                                  # pierścień tęczówki dotyka powiek
IRIS_IN = IRIS_OUT - T
PUPIL = 50.0
MAX_HALF_ANGLE = math.radians(40)

font = TTFont(FONT_PATH)
glyph_set = font.getGlyphSet()
cmap = font.getBestCmap()
hmtx = font["hmtx"]
units = font["head"].unitsPerEm
cap_height = getattr(font["OS/2"], "sCapHeight", 0) or units * 0.7
scale = CAP / cap_height


def glyph_path(ch, matrix):
    pen = SVGPathPen(glyph_set)
    glyph_set[cmap[ord(ch)]].draw(TransformPen(pen, matrix))
    return pen.getCommands()


def layout(text, s):
    track = TRACKING * units * s
    widths = [hmtx[cmap[ord(ch)]][0] * s for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    return widths, track, total


def text_on_arc(text, base_r, center_y, above, s):
    """Linia bazowa na okręgu base_r; odstępy liczone na okręgu w połowie wysokości liter."""
    mid_r = base_r + CAP / 2 if above else base_r - CAP / 2
    widths, track, total = layout(text, s)
    paths, pos = [], -total / 2
    for ch, w in zip(text, widths):
        theta = (pos + w / 2) / mid_r
        if above:   # środek okręgu pod tekstem
            x, y, rot = base_r * math.sin(theta), center_y - base_r * math.cos(theta), theta
        else:       # środek okręgu nad tekstem; litery stoją prosto, wierzchem do oka
            x, y, rot = base_r * math.sin(theta), center_y + base_r * math.cos(theta), -theta
        cr, sr = math.cos(rot), math.sin(rot)
        # litery bez zniekształceń; środek litery na łuku
        ox = -w / 2
        m = (s * cr, s * sr, s * sr, -s * cr, x + ox * cr, y + ox * sr)
        paths.append(glyph_path(ch, m))
        pos += w + track
    return " ".join(paths)


def fit_scale(text, mid_r):
    _, _, total = layout(text, scale)
    limit = 2 * MAX_HALF_ANGLE * mid_r
    return scale * min(1.0, limit / total)


up_base = R + GAP                 # MICKEY: linia bazowa tuż nad powieką
lo_base = R + GAP + CAP           # WALKER: wierzch liter tuż pod powieką
s = min(fit_scale("MICKEY", up_base + CAP / 2), fit_scale("WALKER", lo_base - CAP / 2))
mickey = text_on_arc("MICKEY", up_base, C, True, s)
walker = text_on_arc("WALKER", lo_base, -C, False, s)

outer = f"M {-HALF_W} 0 A {R:.2f} {R:.2f} 0 0 1 {HALF_W} 0 A {R:.2f} {R:.2f} 0 0 1 {-HALF_W} 0 Z"
ri = R - T
xi = math.sqrt(ri**2 - C**2)
inner = f"M {-xi:.2f} 0 A {ri:.2f} {ri:.2f} 0 0 1 {xi:.2f} 0 A {ri:.2f} {ri:.2f} 0 0 1 {-xi:.2f} 0 Z"

lashes = []
for deg in (-30, -18, -6, 6, 18, 30):
    t = math.radians(deg)
    r1, r2 = R + GAP * 0.4, R + GAP + CAP * 0.8
    lashes.append(f"M {r1*math.sin(t):.1f} {C - r1*math.cos(t):.1f} L {r2*math.sin(t):.1f} {C - r2*math.cos(t):.1f}")

pad = 40
if STYLE == "drawing":
    # Wiernie wg dawnego rysunku Saturna: duże koło + dwa osobne sierpy "( )", cienka szczelina.
    PR, GAPC, FLAT = 100.0, 10.0, 0.9          # promień planety, szczelina, spłaszczenie w pionie
    CUTR = PR + GAPC
    # Sierp "(": dwie krzywe od końca do końca. Zewnętrzna sięga x = -2.1R, wewnętrzna -1.07R (tuż przy planecie).
    XT, HT = -0.84 * PR, 0.82 * PR                # końce (szpice) sierpa, tuż nad i pod planetą
    def crescent(sign):
        out_c = sign * (-4.2 * PR - XT)          # punkt kontrolny: krzywa przechodzi przez -2.1R
        in_c = sign * (-2.28 * PR - XT)          # krzywa przechodzi przez -1.14R (wyraźna szczelina)
        xt = sign * XT
        return f"M {xt:.1f} {-HT:.1f} Q {out_c:.1f} 0 {xt:.1f} {HT:.1f} Q {in_c:.1f} 0 {xt:.1f} {-HT:.1f} Z"
    eye_layers = f'''  <g transform="scale(1 {FLAT})">
  <g id="eye" inkscape:groupmode="layer" inkscape:label="sierpy (pierścień Saturna)">
    <path d="{crescent(-1)}" fill="#000"/>
    <path d="{crescent(1)}" fill="#000"/>
  </g>
  <g id="iris" inkscape:groupmode="layer" inkscape:label="planeta (tęczówka)">
    <circle cx="0" cy="0" r="{PR}" fill="#000"/>
  </g>
  </g>
'''
elif STYLE == "outline":
    eye_layers = f'''  <g id="eye" inkscape:groupmode="layer" inkscape:label="oko (kontur)">
    <path d="{outer} {inner}" fill="#000" fill-rule="evenodd"/>
  </g>
  <g id="iris" inkscape:groupmode="layer" inkscape:label="tęczówka i źrenica">
    <circle cx="0" cy="0" r="{(IRIS_OUT + IRIS_IN) / 2}" fill="none" stroke="#000" stroke-width="{T}"/>
    <circle cx="0" cy="0" r="{PUPIL}" fill="#000"/>
  </g>
'''
else:
    # Saturn: planeta (koło) wyższa niż sierpy, sierpy = migdał minus koło z przerwą
    PLANET = SAG * 1.12
    CUT = PLANET + 22
    cut = f"M {-CUT} 0 A {CUT} {CUT} 0 1 0 {CUT} 0 A {CUT} {CUT} 0 1 0 {-CUT} 0 Z"
    if STYLE == "saturn":
        planet = f'<circle cx="0" cy="0" r="{PLANET:.1f}" fill="#000"/>'
    elif STYLE == "saturn-pupil":
        planet = (f'<circle cx="0" cy="0" r="{PLANET:.1f}" fill="#000"/>'
                  f'<circle cx="0" cy="0" r="{PLANET*0.36:.1f}" fill="#fff"/>')
    else:  # saturn-ring: planeta jako gruby pierścień z pełną źrenicą
        planet = (f'<circle cx="0" cy="0" r="{PLANET - T/2:.1f}" fill="none" stroke="#000" stroke-width="{T}"/>'
                  f'<circle cx="0" cy="0" r="{PLANET*0.42:.1f}" fill="#000"/>')
    eye_layers = f'''  <g id="eye" inkscape:groupmode="layer" inkscape:label="sierpy (pierścień Saturna)">
    <path d="{outer} {cut}" fill="#000" fill-rule="evenodd"/>
  </g>
  <g id="iris" inkscape:groupmode="layer" inkscape:label="planeta (tęczówka)">
    {planet}
  </g>
'''
top = -(up_base + CAP - C) - pad
bottom = (lo_base - C) + pad
half = HALF_W + 140 + pad
svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
     viewBox="{-half:.0f} {top:.0f} {2*half:.0f} {bottom-top:.0f}" width="{2*half:.0f}" height="{bottom-top:.0f}">
  <title>Mickey Walker</title>
{eye_layers}  <g id="lashes" inkscape:groupmode="layer" inkscape:label="zwykłe rzęsy (do animacji)" style="display:none">
    <path d="{' '.join(lashes)}" fill="none" stroke="#000" stroke-width="{T * 0.8:.0f}" stroke-linecap="round"/>
  </g>
  <g id="mickey" inkscape:groupmode="layer" inkscape:label="MICKEY">
    <path d="{mickey}" fill="#000"/>
  </g>
  <g id="walker" inkscape:groupmode="layer" inkscape:label="WALKER">
    <path d="{walker}" fill="#000"/>
  </g>
</svg>
'''
open(OUT_PATH, "w", encoding="utf-8").write(svg)
print(OUT_PATH, f"scale={s:.3f}")

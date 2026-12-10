"""VE mark: geometry of the current mark and the refined proposal, rendered with the real gradient (PIL, supersampled)."""
from PIL import Image, ImageDraw, ImageFont
import json

STOPS = [(0.0, (0x17, 0xF5, 0xE7)), (0.5, (0x15, 0x9E, 0xFF)), (1.0, (0xBB, 0x58, 0xEE))]
BG = (0x08, 0x0E, 0x1C)

def color(t):
    t = max(0.0, min(1.0, t))
    for (t0, c0), (t1, c1) in zip(STOPS, STOPS[1:]):
        if t <= t1:
            k = (t - t0) / (t1 - t0)
            return tuple(round(c0[i] + (c1[i] - c0[i]) * k) for i in range(3))
    return STOPS[-1][1]

# --- current mark (components/ui/BrandMark.tsx), polygons in a 112x88 box (x 3..110, y 7..85)
CURRENT = [
    [(3, 7), (24, 7), (52, 54), (82, 7), (105, 7), (52, 85)],
    [(75, 7), (110, 7), (99, 24), (65, 24)],
    [(62, 35), (100, 35), (89, 52), (52, 52)],
    [(50, 63), (97, 63), (85, 80), (39, 80)],
]

# --- refined proposal: same V + stepped E, joins cleaned up.
S = 0.64                                  # one slant for every bar (parallel to the V's right arm, 0.638)
def on_inner(y):                          # inner edge of the V's right arm (the E's stem): C(52,54) -> D(82,7)
    return 52 + (54 - y) * (30 / 47)
def outer_left(y):                        # outer edge of the V's left arm: A(3,7) -> F(52,85)
    return 3 + (y - 7) * (49 / 78)
def outer_right(y):                       # outer edge of the V's right arm: E(105,7) -> F(52,85)
    return 105 - (y - 7) * (53 / 78)
BASE = 80                                 # flat baseline shared by the V's tip and the E's bottom arm
def bar(top, left_x, right_x, h=17):
    return [(left_x, top), (right_x, top), (right_x - S * h, top + h), (left_x - S * h, top + h)]
REFINED = [
    [(3, 7), (24, 7), (52, 54), (82, 7), (105, 7), (outer_right(BASE), BASE), (outer_left(BASE), BASE)],
    [(on_inner(7), 7), (110, 7), (110 - S * 17, 24), (on_inner(24), 24)],
    [(on_inner(35), 35), (100, 35), (100 - S * 17, 52), (on_inner(52), 52)],
    [(46, 63), (97, 63), (97 - S * 17, 80), (50, 80)],
]

REFINED_PLUS = [
    REFINED[0],
    [(on_inner(7), 7), (116, 7), (116 - S * 17, 24), (on_inner(24), 24)],
    [(on_inner(35), 35), (106, 35), (106 - S * 17, 52), (on_inner(52), 52)],
    [(46, 63), (101, 63), (101 - S * 17, 80), (50, 80)],
]

def bbox(polys):
    xs = [p[0] for poly in polys for p in poly]; ys = [p[1] for poly in polys for p in poly]
    return min(xs), min(ys), max(xs), max(ys)

def render_mark(polys, size, tile=True, bg=BG, radius=0.22, pad=0.17, scale=4, outside=(0x0E, 0x14, 0x24)):
    """Mark centred on a rounded tile, size x size px, supersampled."""
    big = size * scale
    x0, y0, x1, y1 = bbox(polys)
    w, h = x1 - x0, y1 - y0
    k = big * (1 - 2 * pad) / max(w, h)
    ox = (big - w * k) / 2 - x0 * k
    oy = (big - h * k) / 2 - y0 * k
    mask = Image.new("L", (big, big), 0)
    d = ImageDraw.Draw(mask)
    for poly in polys:
        d.polygon([(x * k + ox, y * k + oy) for x, y in poly], fill=255)
    grad = Image.new("RGB", (big, big))
    px = grad.load()
    for yy in range(big):
        for xx in range(big):
            u = ((xx - ox) / k - x0) / w; v = ((yy - oy) / k - y0) / h
            px[xx, yy] = color((u + v) / 2)
    base = Image.new("RGB", (big, big), bg)
    out = Image.composite(grad, base, mask)
    if tile:
        tm = Image.new("L", (big, big), 0)
        ImageDraw.Draw(tm).rounded_rectangle([0, 0, big - 1, big - 1], radius=int(big * radius), fill=255)
        canvas = Image.new("RGB", (big, big), outside)
        out = Image.composite(out, canvas, tm)
    return out.resize((size, size), Image.LANCZOS)

if __name__ == "__main__":
    json.dump({"current": CURRENT, "refined": [[(round(x, 2), round(y, 2)) for x, y in p] for p in REFINED],
               "refined_plus": [[(round(x, 2), round(y, 2)) for x, y in p] for p in REFINED_PLUS]}, open("geometry.json", "w"))
    cols = [("ACTUAL (ve-mark.svg)", CURRENT), ("A - uniones limpias", REFINED), ("A+ - uniones limpias, brazos mas largos", REFINED_PLUS)]
    sheet = Image.new("RGB", (1540, 700), (0x0E, 0x14, 0x24))
    f = ImageFont.load_default(); d = ImageDraw.Draw(sheet)
    for i, (label, polys) in enumerate(cols):
        x0 = 30 + i * 505
        d.text((x0, 20), label, fill=(230, 235, 245), font=f)
        sheet.paste(render_mark(polys, 470), (x0, 50))
        x = x0
        for sz in (16, 32, 48, 64):
            sheet.paste(render_mark(polys, sz), (x, 560)); x += sz + 24
    d.text((30, 535), "tamanos 16 / 32 / 48 / 64 px", fill=(150, 160, 180), font=f)
    sheet.save("comparison-current-vs-refined.png")
    render_mark(REFINED, 640).save("refined-A-640.png"); render_mark(REFINED_PLUS, 640).save("refined-Aplus-640.png")
    print("ok")

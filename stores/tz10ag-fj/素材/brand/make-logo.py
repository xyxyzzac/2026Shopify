#!/usr/bin/env python3
"""Glomyx wordmark generator — pure programmatic, no external assets.
Outputs SVG (hand-authored geometry) + PNG rasterized with Pillow.
Brand: Glomyx (LED holiday/decorative lighting).
Geometry: Arial Bold glyphs, uppercase, slightly opened tracking, soft gold glow around the "O".
"""
import os, math, json
from xml.sax.saxutils import escape
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

OUT = os.path.dirname(os.path.abspath(__file__))
FONT_PATH = r"C:\Windows\Fonts\arialbd.ttf"

TEXT = "GLOMYX"
FONT_SIZE = 200
TRACKING = 14          # extra units between letters
PAD_X = 90
PAD_Y = 70
BASELINE = 70 + 214    # canvas y of text baseline
GLOW_R = 235           # glow radius around O center
INK = (16, 20, 24)     # primary ink
GOLD = (255, 184, 77)  # glow accent
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)

font = ImageFont.truetype(FONT_PATH, FONT_SIZE)

# ---- measure glyph advances ----
widths = []
for ch in TEXT:
    bbox = font.getbbox(ch)  # (x0,y0,x1,y1) for drawing at 0,0
    adv = font.getlength(ch)
    widths.append(adv)
cap_h = font.getbbox("H")[3] - font.getbbox("H")[1]
total_w = sum(widths) + TRACKING * (len(TEXT) - 1)
CANVAS_W = int(math.ceil(total_w + PAD_X * 2))
CANVAS_H = int(math.ceil(PAD_Y * 2 + 214 + 30))

# x origin of each glyph (left side bearing ignored for simplicity)
xs = []
cur = PAD_X
for i, w in enumerate(widths):
    xs.append(cur)
    cur += w + TRACKING

# O glyph geometry (index 2)
o_i = TEXT.index("O")
o_center_x = xs[o_i] + widths[o_i] / 2
# vertical center of cap letters
cap_top = BASELINE - cap_h
cap_center_y = BASELINE - cap_h / 2

def svg_common(fill, glow=False):
    parts = []
    parts.append('<?xml version="1.0" encoding="UTF-8"?>')
    parts.append('<!-- Glomyx wordmark. Hand-authored SVG geometry (no external assets). -->')
    parts.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {CANVAS_W} {CANVAS_H}" width="{CANVAS_W}" height="{CANVAS_H}" role="img" aria-label="Glomyx">')
    parts.append('<title>Glomyx</title>')
    if glow:
        parts.append(f'''<defs>
  <radialGradient id="halo" cx="{o_center_x:.1f}" cy="{cap_center_y:.1f}" r="{GLOW_R}" gradientUnits="userSpaceOnUse">
    <stop offset="0%" stop-color="{rgb(GOLD)}" stop-opacity="0.55"/>
    <stop offset="45%" stop-color="{rgb(GOLD)}" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="{rgb(GOLD)}" stop-opacity="0"/>
  </radialGradient>
  <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="16"/>
  </filter>
  <style>
    .glyph {{ font-family: Arial, Helvetica, "Helvetica Neue", sans-serif; font-weight: 700; font-size: {FONT_SIZE}px; }}
  </style>
</defs>''')
        parts.append(f'<rect x="0" y="0" width="{CANVAS_W}" height="{CANVAS_H}" fill="none"/>')
        parts.append(f'<circle cx="{o_center_x:.1f}" cy="{cap_center_y:.1f}" r="{GLOW_R}" fill="url(#halo)"/>')
        # blurred gold O behind the ink letters
        parts.append(f'<text class="glyph" x="{xs[o_i]:.1f}" y="{BASELINE}" fill="{rgb(GOLD)}" opacity="0.85" filter="url(#softGlow)">{TEXT[o_i]}</text>')
    for i, ch in enumerate(TEXT):
        parts.append(f'<text class="glyph" x="{xs[i]:.1f}" y="{BASELINE}" fill="{rgb(fill)}">{escape(ch)}</text>')
    parts.append('</svg>')
    return "\n".join(parts) + "\n"

def rgb(c):
    return "#%02X%02X%02X" % c

def save_svg(path, fill, glow=False):
    with open(os.path.join(OUT, path), "w", encoding="utf-8") as f:
        f.write(svg_common(fill, glow))

# ---------- SVG outputs ----------
save_svg("glomyx-logo.svg", INK, glow=True)
save_svg("glomyx-logo-black.svg", BLACK, glow=False)
save_svg("glomyx-logo-white.svg", WHITE, glow=False)

# ---------- PNG rasterizer ----------
def radial_glow_layer(size, cx, cy, r, color, max_alpha=0.62):
    w, h = size
    yy, xx = np.ogrid[:h, :w]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    alpha = np.clip(1.0 - d, 0.0, 1.0) ** 1.6 * max_alpha
    layer = np.zeros((h, w, 4), dtype=np.uint8)
    layer[..., 0] = color[0]
    layer[..., 1] = color[1]
    layer[..., 2] = color[2]
    layer[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(layer, "RGBA")

def render(primary=False, fill=INK, glow=False, bg=(0, 0, 0, 0)):
    img = Image.new("RGBA", (CANVAS_W, CANVAS_H), bg)
    if glow or primary:
        img = Image.alpha_composite(img, radial_glow_layer((CANVAS_W, CANVAS_H), o_center_x, cap_center_y, GLOW_R, GOLD))
        # blurred gold O
        o_layer = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        od = ImageDraw.Draw(o_layer)
        od.text((xs[o_i], BASELINE), TEXT[o_i], font=font, fill=(GOLD[0], GOLD[1], GOLD[2], 220), anchor="ls")
        o_layer = o_layer.filter(ImageFilter.GaussianBlur(16))
        img = Image.alpha_composite(img, o_layer)
    d = ImageDraw.Draw(img)
    for i, ch in enumerate(TEXT):
        d.text((xs[i], BASELINE), ch, font=font, fill=fill, anchor="ls")
    return img

def trim(img, pad=20):
    bbox = img.getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))

def save_png(img, path, width=None):
    if width and img.width != width:
        h = int(round(img.height * width / img.width))
        img = img.resize((width, h), Image.LANCZOS)
    img.save(os.path.join(OUT, path))

# primary with glow (trim to content, keep glow margin)
primary = trim(render(fill=INK, glow=True), pad=34)
save_png(primary, "glomyx-logo.png", width=400)
save_png(primary, "glomyx-logo@2x.png", width=800)
save_png(trim(render(fill=BLACK, glow=False), pad=6), "glomyx-logo-black.png", width=400)
save_png(trim(render(fill=BLACK, glow=False), pad=6), "glomyx-logo-black@2x.png", width=800)
save_png(trim(render(fill=WHITE, glow=False), pad=6), "glomyx-logo-white.png", width=400)
save_png(trim(render(fill=WHITE, glow=False), pad=6), "glomyx-logo-white@2x.png", width=800)

# ---------- favicon: G monogram ----------
def favicon(fill, path, size=512):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    f = ImageFont.truetype(FONT_PATH, int(size * 0.78))
    d = ImageDraw.Draw(img)
    d.text((size / 2, size / 2 + size * 0.02), "G", font=f, fill=fill, anchor="mm")
    img.save(os.path.join(OUT, path))

favicon(BLACK, "favicon-512.png")
favicon(WHITE, "favicon-512-white.png")

# ---------- OG 1200x630 ----------
og = Image.new("RGBA", (1200, 630), (0, 0, 0, 0))
logo = trim(render(fill=INK, glow=True), pad=10)
tw = 820
th = int(round(logo.height * tw / logo.width))
logo = logo.resize((tw, th), Image.LANCZOS)
og.alpha_composite(logo, ((1200 - tw) // 2, (630 - th) // 2))
og.save(os.path.join(OUT, "og-1200x630.png"))

# ---------- report ----------
info = {
    "text": TEXT, "font": "Arial Bold", "font_size": FONT_SIZE,
    "canvas": [CANVAS_W, CANVAS_H], "letters": {ch: round(w, 2) for ch, w in zip(TEXT, widths)},
    "files": sorted([f for f in os.listdir(OUT) if f.lower().endswith((".svg", ".png", ".md"))]),
    "sizes": {f: list(Image.open(os.path.join(OUT, f)).size) for f in os.listdir(OUT) if f.lower().endswith(".png")},
}
with open(os.path.join(OUT, "build-report.json"), "w", encoding="utf-8") as f:
    json.dump(info, f, ensure_ascii=False, indent=1)
print(json.dumps(info, ensure_ascii=False, indent=1))

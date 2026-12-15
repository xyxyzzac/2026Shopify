import json, glob, os
from PIL import Image, ImageDraw, ImageFont, ImageOps

BASE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01'
F = r'C:\Windows\Fonts'
def font(name, size):
    for cand in (name, 'segoeui.ttf', 'arial.ttf'):
        p = os.path.join(F, cand)
        if os.path.exists(p):
            try: return ImageFont.truetype(p, size)
            except Exception: pass
    return ImageFont.load_default()

f_name = font('segoeuib.ttf', 20)
f_small = font('segoeui.ttf', 15)
f_text = font('segoeui.ttf', 15)
f_star = font('segoeui.ttf', 18)

CW, CH, PAD = 600, 700, 24
COLS, ROWS = 3, 2
sheet = Image.new('RGB', (COLS * CW + (COLS + 1) * 16, ROWS * CH + (ROWS + 1) * 16), '#f3f4f6')
dr = ImageDraw.Draw(sheet)

def wrap(draw, text, fnt, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= maxw:
            cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def circle(im, size):
    im = ImageOps.fit(im.convert('RGB'), (size, size), Image.LANCZOS)
    mask = Image.new('L', (size * 4, size * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new('RGB', (size, size), 'white')
    out.paste(im, (0, 0), mask)
    return out

def star(draw, cx, cy, r, fill='#f59e0b'):
    import math
    pts = []
    for k in range(10):
        ang = -math.pi / 2 + k * math.pi / 5
        rad = r if k % 2 == 0 else r * 0.42
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    draw.polygon(pts, fill=fill)

reviews = [json.load(open(p, encoding='utf-8')) for p in sorted(glob.glob(os.path.join(BASE, 'review-*.json')))]
for i, r in enumerate(reviews):
    x = 16 + (i % COLS) * (CW + 16)
    y = 16 + (i // COLS) * (CH + 16)
    card = Image.new('RGB', (CW, CH), 'white')
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, CW - 1, CH - 1), 14, fill='white', outline='#e5e7eb', width=2)
    av = circle(Image.open(r['avatar']), 64)
    card.paste(av, (PAD, PAD))
    d.text((PAD + 80, PAD + 6), r['name'], font=f_name, fill='#111827')
    d.text((PAD + 80, PAD + 34), 'Verified buyer · ' + r['rating'].__str__() + '/5', font=f_small, fill='#6b7280')
    for s in range(r['rating']):
        star(d, PAD + 11 + s * 26, PAD + 95, 10)
    tw = CW - 2 * PAD
    lines = wrap(d, r['text'], f_text, tw)
    yy = PAD + 116
    for ln in lines:
        d.text((PAD, yy), ln, font=f_text, fill='#1f2937'); yy += 22
    yy += 8
    img = Image.open(r['images'][0]).convert('RGB')
    img.thumbnail((tw, CH - yy - PAD - 26), Image.LANCZOS)
    d.rounded_rectangle((PAD - 3, yy - 3, PAD + img.width + 3, yy + img.height + 3), 8, outline='#e5e7eb', width=2)
    card.paste(img, (PAD, yy))
    d.text((PAD, CH - PAD - 12), r['review_id'] + ' · ' + str(r['word_count']) + ' words', font=f_small, fill='#9ca3af')
    sheet.paste(card, (x, y))

out = os.path.join(BASE, 'preview-6reviews.jpg')
sheet.save(out, 'JPEG', quality=90, optimize=True)
print('preview', sheet.size, os.path.getsize(out), 'B', out)

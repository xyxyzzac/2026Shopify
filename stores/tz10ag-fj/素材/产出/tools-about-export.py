import os
from PIL import Image

BASE = r'stores\tz10ag-fj\素材\产出\about-2026-11-29'
D = os.path.join(BASE, 'deliver')
d = Image.open(os.path.join(D, 'about-hero-desktop-2400x1350.png')).convert('RGB')
m = Image.open(os.path.join(D, 'about-hero-mobile-1200x1500.png')).convert('RGB')

# 1) JPG 导出（q85 optimize）
dj = os.path.join(D, 'about-hero-desktop-2400x1350.jpg')
mj = os.path.join(D, 'about-hero-mobile-1200x1500.jpg')
d.save(dj, 'JPEG', quality=85, optimize=True, subsampling=0)
m.save(mj, 'JPEG', quality=85, optimize=True, subsampling=0)

# 2) 缩略图（给 CEO 群里看）
os.makedirs(os.path.join(BASE, 'thumb'), exist_ok=True)
d.resize((1200, 675), Image.LANCZOS).save(os.path.join(BASE, 'thumb', 'about-desktop-thumb-1200.jpg'), 'JPEG', quality=82, optimize=True)
m.resize((600, 750), Image.LANCZOS).save(os.path.join(BASE, 'thumb', 'about-mobile-thumb-600.jpg'), 'JPEG', quality=82, optimize=True)

# 3) contactsheet：左桌面缩略，右手机缩略，同高
H = 750
dw = int(round(d.width * H / d.height))
sheet = Image.new('RGB', (dw + 24 + 600, H), 'white')
sheet.paste(d.resize((dw, H), Image.LANCZOS), (0, 0))
sheet.paste(m.resize((600, H), Image.LANCZOS), (dw + 24, 0))
sheet.save(os.path.join(BASE, 'contact-about-hero.png'), 'PNG', optimize=True)

# 4) 100% 放大自检：4 处 × 2 张，每格 700x700
crops = [
    ('D1 箱面/封箱带', d, (300, 700)),
    ('D2 货架纸箱上沿', d, (1300, 120)),
    ('D3 胶带切割器', d, (430, 380)),
    ('D4 右侧空间/窗', d, (2050, 420)),
    ('M1 箱面', m, (120, 950)),
    ('M2 袖子/扶手', m, (900, 480)),
    ('M3 货架纸箱', m, (400, 120)),
    ('M4 窗/左底', m, (20, 520)),
]
CELL = 700
grid = Image.new('RGB', (CELL * 2, CELL * 4), 'white')
for i, (label, img, (x, y)) in enumerate(crops):
    x2, y2 = min(x + CELL, img.width), min(y + CELL, img.height)
    c = img.crop((x, y, x2, y2))
    grid.paste(c, ((i % 2) * CELL, (i // 2) * CELL))
grid.save(os.path.join(BASE, 'zoom-check-100pct.png'), 'PNG', optimize=True)

print('desktop png %dx%d %d B' % (d.width, d.height, os.path.getsize(os.path.join(D, 'about-hero-desktop-2400x1350.png'))))
print('mobile  png %dx%d %d B' % (m.width, m.height, os.path.getsize(os.path.join(D, 'about-hero-mobile-1200x1500.png'))))
print('desktop jpg %dx%d %d B' % (d.width, d.height, os.path.getsize(dj)))
print('mobile  jpg %dx%d %d B' % (m.width, m.height, os.path.getsize(mj)))
print('contactsheet %dx%d %d B' % (sheet.width, sheet.height, os.path.getsize(os.path.join(BASE, 'contact-about-hero.png'))))
print('zoom grid %dx%d' % grid.size)

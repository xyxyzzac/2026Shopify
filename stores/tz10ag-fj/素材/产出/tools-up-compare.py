import os
from PIL import Image, ImageDraw

BASE = r'stores\tz10ag-fj\素材\产出\up-2026-11-30'
F = os.path.join(BASE, 'frames')

a = Image.open(os.path.join(F, 'A-t6.png')).convert('RGB')
b = Image.open(os.path.join(F, 'B-t6.png')).convert('RGB')
s = Image.open(os.path.join(F, 'src-t6.png')).convert('RGB')

# 源帧按高度 576 等比放大，放在最左做参照（不改比例、只做对照）
sh = 576
sw = int(round(s.width * sh / s.height))
sheet = Image.new('RGB', (sw + 24 + a.width + 24 + b.width, sh), 'white')
sheet.paste(s.resize((sw, sh), Image.LANCZOS), (0, 0))
sheet.paste(a, (sw + 24, 0))
sheet.paste(b, (sw + 24 + a.width + 24, 0))
p = os.path.join(BASE, 'compare-src-A-B.png')
sheet.save(p, 'PNG', optimize=True)
print('compare %dx%d %d B' % (sheet.width, sheet.height, os.path.getsize(p)))

# 100% 细节对比：源帧 200x200 原像素 vs A 版同区域原像素
src_crop = s.crop((80, 60, 280, 260))
cw = 200
ax0 = (1024 - int(round(360 * 576 / 640))) // 2
acrop = a.crop((ax0 + 70, 50, ax0 + 70 + cw, 50 + cw))
det = Image.new('RGB', (cw * 2 + 16, cw + 26), 'white')
det.paste(src_crop, (0, 26))
det.paste(acrop, (cw + 16, 26))
d = ImageDraw.Draw(det)
d.text((4, 6), 'source 360x640 (100%)', fill='black')
d.text((cw + 20, 6), 'output 1024x576 (100%)', fill='black')
p2 = os.path.join(BASE, 'detail-100pct.png')
det.save(p2, 'PNG', optimize=True)
print('detail %dx%d %d B' % (det.width, det.height, os.path.getsize(p2)))
print('content width in 1024x576 =', int(round(360 * 576 / 640)), 'px (vs source 360 px)')

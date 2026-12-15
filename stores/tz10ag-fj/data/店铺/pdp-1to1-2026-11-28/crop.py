import sys, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
d = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\验收\2026-11-28-pdp-1to1'
jobs = [
    ('brightmas-desktop-1440-preview.png', 'crop-brightmas-desktop-top.png', (0, 0, 1440, 1700)),
    ('brightmas-mobile-390-preview.png', 'crop-brightmas-mobile-top.png', (0, 0, 390, 1900)),
    ('camera-desktop-1440-preview.png', 'crop-camera-desktop-top.png', (0, 0, 1440, 1700)),
    ('camera-mobile-390-preview.png', 'crop-camera-mobile-top.png', (0, 0, 390, 1900)),
]
for src, dst, box in jobs:
    p = os.path.join(d, src)
    im = Image.open(p)
    print(src, im.size)
    out = im.crop(box)
    # 检查底部是否仍是白（判断页面是否比窗口短）
    out.save(os.path.join(d, dst))
    print(' ->', dst, out.size)

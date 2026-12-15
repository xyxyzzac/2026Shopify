from PIL import Image
import os

OUT = os.path.dirname(os.path.abspath(__file__))
SRC = r"C:\Users\zachary.liu\Desktop\6\2026shopify"
PAIRS = [
    (r"stores\wardrobeclear\data\live-audit-2026-12-01\mobile\wc-home-390.png", "wc-home-390-top.png", 1800),
    (r"stores\wardrobeclear\data\live-audit-2026-12-01\reviews\after-v2-pdp-390-full.png", "wc-pdp-390-top.png", 1800),
    (r"stores\tz10ag-fj\data\live-audit-2026-11-30\cam-fix\after-mobile-390.png", "gm-camera-390-top.png", 1800),
    (r"stores\tz10ag-fj\素材\验收\2026-11-28-pdp-1to1\brightmas-mobile-390-preview.png", "gm-brightmas-390-top.png", 1800),
]
for rel, name, h in PAIRS:
    src = os.path.join(SRC, rel)
    im = Image.open(src)
    w, hh = im.size
    box = (0, 0, w, min(h, hh))
    crop = im.crop(box)
    dst = os.path.join(OUT, name)
    crop.save(dst)
    print(f"{rel} size={w}x{hh} -> {name} {crop.size[0]}x{crop.size[1]} {os.path.getsize(dst)}B")

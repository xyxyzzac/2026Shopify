import json
from PIL import Image

def ahash(im, size=8):
    im = im.convert("L").resize((size, size), Image.Resampling.LANCZOS)
    px = list(im.getdata())
    avg = sum(px) / len(px)
    return [1 if p > avg else 0 for p in px]

def dist(a, b):
    return sum(1 for x, y in zip(a, b) if x != y)

full = Image.open(r"stores/tz10ag-fj/data/ops-8h/home-fullpage-after.png")
W, H = full.size
print("fullpage", W, H)
# second big image roughly y 1400..2400 in full res? from small: 490/2040*H
regions = {
    "region_a": (0, 1400, W, 2400),
    "region_b": (0, 1500, W, 2600),
}
cands = {
    "hero_desktop": r"stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver/home-hero-desktop-2560x1200.jpg",
    "hero_mobile": r"stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver/home-hero-mobile-1080x1350.jpg",
    "cat05": r"stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver/home-cat-05-960x1226.jpg",
    "cat06": r"stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver/home-cat-06-960x1226.jpg",
}
ch = {k: ahash(Image.open(v)) for k, v in cands.items()}
for name, box in regions.items():
    crop = full.crop(box)
    a = ahash(crop)
    print(name, {k: dist(a, v) for k, v in ch.items()})
    crop.resize((300, int(300 * crop.size[1] / crop.size[0]))).save(r"stores/tz10ag-fj/data/ops-8h/" + name + ".png")

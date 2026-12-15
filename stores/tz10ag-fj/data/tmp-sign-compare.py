import sys
from PIL import Image, ImageDraw

D = r"stores/tz10ag-fj/素材/产出/warehouse-clearance-2026-11-28"
items = [
    ("原图", D + r"\src\warehouse-original.png"),
    ("A", D + r"\cand-A.png"),
    ("B", D + r"\cand-B.png"),
]

imgs = []
for label, p in items:
    im = Image.open(p).convert("RGB")
    w, h = im.size
    # sign area: centered horizontally, upper-middle
    box = (int(w * 0.30), int(h * 0.19), int(w * 0.70), int(h * 0.42))
    crop = im.crop(box)
    crop = crop.resize((900, int(900 * crop.size[1] / crop.size[0])), Image.LANCZOS)
    imgs.append((label, crop))

pad = 14
W = sum(i.size[0] for _, i in imgs) + pad * (len(imgs) + 1)
H = max(i.size[1] for _, i in imgs) + 46 + pad * 2
canvas = Image.new("RGB", (W, H), (245, 245, 245))
dr = ImageDraw.Draw(canvas)
x = pad
for label, im in imgs:
    canvas.paste(im, (x, 46))
    dr.text((x + 6, 16), label, fill=(20, 20, 20))
    x += im.size[0] + pad
out = D + r"\sign-compare.png"
canvas.save(out, "PNG")
print("SAVED", out, canvas.size)

# full-size single crops for 1:1 pixel check
for label, p in [("A", D + r"\cand-A.png"), ("B", D + r"\cand-B.png")]:
    im = Image.open(p).convert("RGB")
    w, h = im.size
    box = (int(w * 0.30), int(h * 0.19), int(w * 0.70), int(h * 0.42))
    im.crop(box).save(D + rf"\sign-{label}-native.png", "PNG")
print("SAVED native crops")

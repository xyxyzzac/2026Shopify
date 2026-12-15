import os
from PIL import Image, ImageDraw, ImageFont

D = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\店铺\alt-2026-11-28\vision-25"
CELL = 430
COLS, ROWS = 2, 3
try:
    font = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 34)
except Exception:
    font = ImageFont.load_default()

groups = [(1, 6), (7, 12), (13, 18), (19, 25)]
for gi, (a, b) in enumerate(groups, 1):
    nums = list(range(a, b + 1))
    rows = (len(nums) + COLS - 1) // COLS
    sheet = Image.new("RGB", (CELL * COLS, CELL * rows), (245, 245, 245))
    for i, n in enumerate(nums):
        p = os.path.join(D, f"{n:02d}.jpg")
        im = Image.open(p).convert("RGB")
        im.thumbnail((CELL - 12, CELL - 12))
        x = (i % COLS) * CELL + (CELL - im.width) // 2
        y = (i // COLS) * CELL + (CELL - im.height) // 2
        sheet.paste(im, (x, y))
        d = ImageDraw.Draw(sheet)
        d.rectangle([0, (i // COLS) * CELL, CELL * COLS, (i // COLS) * CELL + 40], fill=(0, 0, 0))
        d.text(((i % COLS) * CELL + 8, (i // COLS) * CELL + 4), f"#{n:02d}", fill=(255, 255, 255), font=font)
    out = os.path.join(D, f"sheet-{gi}.jpg")
    sheet.save(out, quality=88)
    print(out, sheet.size, os.path.getsize(out))

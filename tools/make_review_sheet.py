from PIL import Image
import os, glob

BASE = r"stores/tz10ag-fj/data/images"
AFTER_DIR = os.path.join(BASE, "rebrand-2026-11-12")
BACKUP_DIR = os.path.join(BASE, "backup-2026-11-10")
OUT = r".tools/img/review-sheet.png"
os.makedirs(r".tools/img", exist_ok=True)

afters = sorted(glob.glob(os.path.join(AFTER_DIR, "*-glomyx.*")))
print("after count:", len(afters))
picks = [p for p in afters if "glowlume" in os.path.basename(p) or "ninja" in os.path.basename(p)][:3]
if len(picks) < 3:
    picks += afters[: 3 - len(picks)]
print("picks:", [os.path.basename(p) for p in picks])

rows = []
for ap in picks:
    name = os.path.basename(ap)
    base = name.split("__pos")[0]
    pos = "pos" + name.split("__pos")[1].split("__")[0]
    # find before
    cands = glob.glob(os.path.join(BACKUP_DIR, base + "__" + pos + "__*"))
    if not cands:
        cands = glob.glob(os.path.join(BACKUP_DIR, base + "*"))
    before = cands[0] if cands else None
    a = Image.open(ap).convert("RGB")
    if before:
        b = Image.open(before).convert("RGB")
    else:
        b = Image.new("RGB", a.size, (200, 200, 200))
    h = 420
    def rs(im):
        w = int(im.width * h / im.height)
        return im.resize((w, h))
    a, b = rs(a), rs(b)
    row = Image.new("RGB", (a.width + b.width + 20, h), (255, 255, 255))
    row.paste(b, (0, 0)); row.paste(a, (b.width + 20, 0))
    rows.append(row)

W = max(r.width for r in rows)
H = sum(r.height for r in rows) + 20 * (len(rows) - 1)
sheet = Image.new("RGB", (W, H), (255, 255, 255))
y = 0
for r in rows:
    sheet.paste(r, (0, y)); y += r.height + 20
sheet.save(OUT)
print("saved", OUT, sheet.size)

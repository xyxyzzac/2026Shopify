import json, os, hashlib
from PIL import Image

base = r"stores/tz10ag-fj/素材/产出/home-2026-11-28/deliver"
out = []
for f in sorted(os.listdir(base)):
    if not f.lower().endswith((".jpg", ".jpeg", ".png")):
        continue
    p = os.path.join(base, f)
    with Image.open(p) as im:
        w, h = im.size
        fmt = im.format
        mode = im.mode
    sz = os.path.getsize(p)
    with open(p, "rb") as fh:
        head = fh.read(4)
    out.append({
        "file": f, "w": w, "h": h, "ratio": round(w / h, 4),
        "format": fmt, "mode": mode, "bytes": sz,
        "is_jpeg_magic": head[:2] == b"\xff\xd8",
    })
print(json.dumps(out, ensure_ascii=False, indent=1))
print("count", len(out))

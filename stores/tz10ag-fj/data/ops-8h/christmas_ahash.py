import json, io, urllib.request, sys
from PIL import Image

MEDIA = json.load(open("stores/tz10ag-fj/data/ops-8h/christmas-media-compare.json", encoding="utf-8"))["media"]
DIR = "stores/tz10ag-fj/素材/产出/christmas-2026-11-28/deliver/"

def ahash(img):
    g = img.convert("L").resize((8, 8), Image.LANCZOS)
    px = list(g.getdata())
    avg = sum(px) / 64.0
    return [1 if p > avg else 0 for p in px]

def dist(a, b):
    return sum(1 for x, y in zip(a, b) if x != y)

media_hashes = []
for m in MEDIA:
    url = m["image"]["url"]
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=60).read()
    img = Image.open(io.BytesIO(data))
    media_hashes.append({"id": m["id"], "name": url.split("/")[-1], "size": img.size, "h": ahash(img), "bytes": len(data)})

out = []
for i in range(1, 10):
    f = f"gallery-{i:02d}.png"
    img = Image.open(DIR + f)
    h = ahash(img)
    ds = [(dist(h, m["h"]), m["name"]) for m in media_hashes]
    ds.sort()
    best = ds[0]
    out.append({"file": f, "localSize": img.size, "bestMatch": best[1], "distance": best[0], "secondBest": ds[1][0]})

res = {"mediaCount": len(media_hashes), "media": [{"name": m["name"], "size": m["size"], "bytes": m["bytes"]} for m in media_hashes], "galleryMap": out}
json.dump(res, open("stores/tz10ag-fj/data/ops-8h/christmas-ahash.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({"mediaCount": len(media_hashes), "galleryMap": out}, ensure_ascii=False, indent=1))

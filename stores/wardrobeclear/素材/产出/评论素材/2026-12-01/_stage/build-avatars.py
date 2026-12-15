import json, os, urllib.request
from PIL import Image, ImageDraw

STAGE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\_stage'
OUT = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\avatars'
os.makedirs(OUT, exist_ok=True)
meta = {c['idx']: c for c in json.load(open(os.path.join(STAGE, 'candidates2.json'), encoding='utf-8'))}
H = {'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),
     'Accept': 'image/avif,image/webp,image/jpeg,*/*'}

# slot, candidate idx, display name, prefer-960 URL, crop (cx, cy, side) as fractions
PICKS = [
    ('avatar-01', 3,  'Daniel R.', 'https://live.staticflickr.com/5458/7403767568_0e006cabd9_b.jpg', (0.47, 0.36, 0.95)),
    ('avatar-02', 38, 'Peter W.',  'https://live.staticflickr.com/2780/4451892755_8781541317_b.jpg', (0.50, 0.50, 0.99)),
    ('avatar-03', 6,  'Marcus J.', 'https://live.staticflickr.com/33/93447440_31006cd93f_b.jpg',     (0.50, 0.30, 1.00)),
    ('avatar-04', 39, 'Hannah K.', 'https://cdn.stocksnap.io/img-thumbs/960w/QRVWBXC99Z.jpg',        (0.30, 0.45, 1.00)),
    ('avatar-05', 37, 'Elena B.',  'https://cdn.stocksnap.io/img-thumbs/960w/OWJB5WGPME.jpg',        (0.50, 0.22, 0.95)),
    ('avatar-06', 34, 'Sofia M.',  'https://cdn.stocksnap.io/img-thumbs/960w/OCLC7O8PGF.jpg',        (0.50, 0.42, 0.95)),
]


def get(url, timeout=45):
    h = dict(H)
    if 'flickr' in url:
        h['Referer'] = 'https://www.flickr.com/'
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        return r.read()


rows = []
for slot, idx, name, url, (cx, cy, sf) in PICKS:
    c = meta[idx]
    raw = os.path.join(STAGE, slot + '-raw.jpg')
    if not (os.path.exists(raw) and os.path.getsize(raw) > 5000):
        body = get(url, 60)
        if len(body) < 5000:
            body = get(c['thumb'], 60)
        open(raw, 'wb').write(body)
    im = Image.open(raw).convert('RGB')
    W, Hh = im.size
    side = int(min(W, Hh) * sf)
    x = max(0, min(W - side, int(cx * W - side / 2)))
    y = max(0, min(Hh - side, int(cy * Hh - side / 2)))
    box = (x, y, x + side, y + side)
    av = im.crop(box).resize((400, 400), Image.LANCZOS)
    p = os.path.join(OUT, slot + '.jpg')
    av.save(p, 'JPEG', quality=90, optimize=True, subsampling=0)
    rows.append({'slot': slot, 'name': name, 'file': os.path.relpath(p).replace('\\', '/'),
                 'w': 400, 'h': 400, 'bytes': os.path.getsize(p),
                 'creator': c['creator'], 'license': c['license'],
                 'license_version': c.get('license_version'), 'source': c['source'],
                 'landing': c['landing'], 'crop_box': box, 'raw_size': [W, Hh]})
    print(slot, name, 'crop', box, '->', os.path.getsize(p), 'B', c['creator'], c['license'])

json.dump(rows, open(os.path.join(STAGE, 'avatars-final.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

COLS, CELL = 6, 190
sheet = Image.new('RGB', (COLS * CELL, CELL + 20), 'white')
d = ImageDraw.Draw(sheet)
for i, r in enumerate(rows):
    im = Image.open(os.path.join(STAGE, '..', r['file'])).convert('RGB').resize((CELL - 8, CELL - 8), Image.LANCZOS)
    sheet.paste(im, (i * CELL + 4, 20))
    d.text((i * CELL + 4, 4), r['slot'], fill='black')
p = os.path.join(STAGE, 'contact-avatars-final.jpg')
sheet.save(p, 'JPEG', quality=90, optimize=True)
print('sheet', sheet.size, os.path.getsize(p), 'B')

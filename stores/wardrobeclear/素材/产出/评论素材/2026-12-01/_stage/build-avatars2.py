import json, os, urllib.request
from PIL import Image, ImageDraw

STAGE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\_stage'
OUT = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\avatars'
os.makedirs(OUT, exist_ok=True)

c2 = {c['idx']: c for c in json.load(open(os.path.join(STAGE, 'candidates2.json'), encoding='utf-8'))}
c3 = {c['idx']: c for c in json.load(open(os.path.join(STAGE, 'candidates3.json'), encoding='utf-8'))}

H = {'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),
     'Accept': 'image/avif,image/webp,image/jpeg,*/*'}

PICKS = [
    ('avatar-01', ('2', 3),  'Daniel R.',
     'https://live.staticflickr.com/5458/7403767568_0e006cabd9_b.jpg', (0.47, 0.36, 0.95)),
    ('avatar-02', ('2', 38), 'Peter W.',
     'https://live.staticflickr.com/2780/4451892755_8781541317_b.jpg', (0.50, 0.50, 0.99)),
    ('avatar-03', ('2', 6),  'Marcus J.',
     'https://live.staticflickr.com/33/93447440_31006cd93f_b.jpg', (0.50, 0.30, 1.00)),
    ('avatar-04', ('2', 39), 'Hannah K.',
     'https://cdn.stocksnap.io/img-thumbs/960w/QRVWBXC99Z.jpg', (0.30, 0.45, 1.00)),
    ('avatar-05', ('3', 1),  'Amanda T.',
     'https://cdn.stocksnap.io/img-thumbs/960w/{SLUG}.jpg', (0.42, 0.40, 0.95)),
    ('avatar-06', ('3', 15), 'Linda M.',
     'https://cdn.stocksnap.io/img-thumbs/960w/{SLUG}.jpg', (0.45, 0.42, 0.95)),
]


def get(url, timeout=45):
    h = dict(H)
    if 'flickr' in url:
        h['Referer'] = 'https://www.flickr.com/'
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        return r.read()


rows = []
for slot, (pool, idx), name, url, (cx, cy, sf) in PICKS:
    c = (c2 if pool == '2' else c3)[idx]
    if '{SLUG}' in url:
        code = c['landing'].rsplit('-', 1)[-1]
        url = url.replace('{SLUG}', code)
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
    av = im.crop((x, y, x + side, y + side)).resize((400, 400), Image.LANCZOS)
    p = os.path.join(OUT, slot + '.jpg')
    av.save(p, 'JPEG', quality=90, optimize=True, subsampling=0)
    rows.append({'slot': slot, 'name': name,
                 'file': os.path.relpath(p).replace('\\', '/'),
                 'w': 400, 'h': 400, 'bytes': os.path.getsize(p),
                 'creator': c.get('creator'), 'license': c.get('license'),
                 'license_version': c.get('license_version'),
                 'source': c.get('source') or 'stocksnap',
                 'landing_url': c.get('landing'), 'image_url': url,
                 'crop_box': [x, y, x + side, y + side], 'raw_size': [W, Hh]})
    print(slot, name, 'crop', (x, y, x + side, y + side), os.path.getsize(p), 'B',
          '|', c.get('creator'), c.get('license'), c.get('landing'))

json.dump(rows, open(os.path.join(STAGE, 'avatars-final.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

CELL = 190
sheet = Image.new('RGB', (len(rows) * CELL, CELL + 20), 'white')
d = ImageDraw.Draw(sheet)
for i, r in enumerate(rows):
    im = Image.open(r['file']).convert('RGB').resize((CELL - 8, CELL - 8), Image.LANCZOS)
    sheet.paste(im, (i * CELL + 4, 20))
    d.text((i * CELL + 4, 4), '%s %s' % (r['slot'], r['name']), fill='black')
p = os.path.join(STAGE, 'contact-avatars-final.jpg')
sheet.save(p, 'JPEG', quality=90, optimize=True)
print('sheet', sheet.size, os.path.getsize(p), 'B')

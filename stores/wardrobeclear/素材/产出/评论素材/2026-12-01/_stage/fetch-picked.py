import json, os, urllib.request
from PIL import Image, ImageDraw

STAGE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\_stage'
meta = {c['idx']: c for c in json.load(open(os.path.join(STAGE, 'candidates2.json'), encoding='utf-8'))}
H = {'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'),
     'Accept': 'image/avif,image/webp,image/jpeg,*/*'}

PICKS = [
    ('avatar-01', 3,  'Daniel R.',  'https://live.staticflickr.com/5458/7403767568_0e006cabd9_b.jpg'),
    ('avatar-02', 38, 'Peter W.',   'https://live.staticflickr.com/2780/4451892755_8781541317_b.jpg'),
    ('avatar-03', 6,  'Marcus J.',  'https://live.staticflickr.com/33/93447440_31006cd93f_b.jpg'),
    ('avatar-04', 39, 'Hannah K.',  'https://cdn.stocksnap.io/img-thumbs/960w/QRVWBXC99Z.jpg'),
    ('avatar-05', 42, 'Elena B.',   'https://cdn.stocksnap.io/img-thumbs/960w/NHXNG1PRIY.jpg'),
    ('avatar-06', 34, 'Sofia M.',   'https://cdn.stocksnap.io/img-thumbs/960w/OCLC7O8PGF.jpg'),
]

def get(url, timeout=45):
    h = dict(H)
    if 'flickr' in url:
        h['Referer'] = 'https://www.flickr.com/'
    req = urllib.request.Request(url, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

out = []
for slot, idx, name, url in PICKS:
    c = meta[idx]
    raw = os.path.join(STAGE, slot + '-raw.jpg')
    if not (os.path.exists(raw) and os.path.getsize(raw) > 5000):
        body = get(url, 60)
        if len(body) < 5000:
            body = get(c['thumb'], 60)   # 回落到 Openverse 代理的 600px
        open(raw, 'wb').write(body)
    im = Image.open(raw).convert('RGB')
    out.append({'slot': slot, 'idx': idx, 'name': name, 'raw': raw,
                'size': list(im.size), 'creator': c['creator'], 'license': c['license'],
                'source': c['source'], 'landing': c['landing'], 'bytes': os.path.getsize(raw)})
    print(slot, name, im.size, c['creator'], c['license'], os.path.getsize(raw), 'B')

json.dump(out, open(os.path.join(STAGE, 'picked-raw.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

COLS, CELL = 3, 340
rows = (len(out) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + 20)), 'white')
d = ImageDraw.Draw(sheet)
for i, o in enumerate(out):
    im = Image.open(o['raw']).convert('RGB')
    im.thumbnail((CELL - 6, CELL - 6))
    x, y = (i % COLS) * CELL, (i // COLS) * (CELL + 20)
    sheet.paste(im, (x + 3, y + 20))
    d.text((x + 3, y + 4), '%s %s %dx%d' % (o['slot'], o['name'], o['size'][0], o['size'][1]), fill='black')
    for k in range(1, 10):
        px = x + 3 + int(im.width * k / 10)
        py = y + 20 + int(im.height * k / 10)
        d.line([(px, y + 20), (px, y + 20 + im.height)], fill=(255, 0, 0), width=1)
        d.line([(x + 3, py), (x + 3 + im.width, py)], fill=(255, 0, 0), width=1)
p = os.path.join(STAGE, 'contact-picked-grid.jpg')
sheet.save(p, 'JPEG', quality=88, optimize=True)
print('grid', sheet.size, os.path.getsize(p), 'B')

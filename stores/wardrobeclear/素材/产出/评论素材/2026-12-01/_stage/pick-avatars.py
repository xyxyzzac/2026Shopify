import io, json, os, urllib.request, urllib.parse
from PIL import Image, ImageDraw

STAGE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\_stage'
os.makedirs(STAGE, exist_ok=True)
UA = {'User-Agent': 'WardrobeClear-bot/1.0 (asset research)'}
QUERIES = ['smiling man portrait', 'smiling woman portrait', 'man headshot face', 'woman headshot face']

def get(url, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

cands = []
seen = set()
for q in QUERIES:
    url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(
        {'q': q, 'license': 'cc0', 'page_size': 8})
    try:
        data = json.loads(get(url).decode('utf-8'))
    except Exception as e:
        print('QUERY FAIL', q, e); continue
    for r in data.get('results', []):
        if r['id'] in seen:
            continue
        seen.add(r['id'])
        cands.append({
            'idx': len(cands) + 1,
            'id': r['id'], 'title': (r.get('title') or '')[:60],
            'creator': r.get('creator'), 'license': r.get('license'),
            'license_version': r.get('license_version'),
            'source': r.get('source'), 'landing': r.get('foreign_landing_url'),
            'full': r.get('url'), 'thumb': r.get('thumbnail'),
            'w': r.get('width'), 'h': r.get('height'),
            'q': q,
        })

print('candidates:', len(cands))
ok = []
for c in cands:
    p = os.path.join(STAGE, 'cand-%02d.jpg' % c['idx'])
    try:
        if not os.path.exists(p):
            open(p, 'wb').write(get(c['thumb']))
        im = Image.open(p).convert('RGB')
        c['thumb_file'] = p
        c['thumb_size'] = im.size
        ok.append(c)
    except Exception as e:
        print('thumb fail', c['idx'], e)

json.dump(ok, open(os.path.join(STAGE, 'candidates.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

# contact sheet 4 cols
COLS = 4
CELL = 260
rows = (len(ok) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + 22)), 'white')
d = ImageDraw.Draw(sheet)
for i, c in enumerate(ok):
    im = Image.open(c['thumb_file']).convert('RGB')
    im.thumbnail((CELL - 8, CELL - 8))
    x = (i % COLS) * CELL
    y = (i // COLS) * (CELL + 22)
    sheet.paste(im, (x + 4, y + 22))
    d.text((x + 4, y + 4), '#%02d %s' % (c['idx'], (c['creator'] or '?')[:22]), fill='black')
out = os.path.join(STAGE, 'contact-candidates.jpg')
sheet.save(out, 'JPEG', quality=88, optimize=True)
print('sheet', sheet.size, os.path.getsize(out), 'B')

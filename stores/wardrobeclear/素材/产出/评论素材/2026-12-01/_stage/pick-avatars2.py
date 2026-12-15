import io, json, os, urllib.request, urllib.parse
from PIL import Image, ImageDraw

STAGE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01\_stage'
os.makedirs(STAGE, exist_ok=True)
UA = {'User-Agent': 'WardrobeClear-bot/1.0 (asset research)'}
QUERIES = [
    'portrait man studio', 'portrait woman studio', 'headshot person',
    'young man portrait smile', 'young woman portrait smile', 'person portrait outdoor',
    'man face closeup', 'woman face closeup',
]

def get(url, timeout=45):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()

cands, seen = [], set()
for q in QUERIES:
    url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(
        {'q': q, 'license': 'cc0', 'page_size': 20})
    try:
        data = json.loads(get(url).decode('utf-8'))
    except Exception as e:
        print('QUERY FAIL', q, e); continue
    for r in data.get('results', []):
        if r['id'] in seen:
            continue
        seen.add(r['id'])
        w, h = r.get('width') or 0, r.get('height') or 0
        if w < 600 or h < 600:
            continue
        cands.append({'id': r['id'], 'title': (r.get('title') or '')[:70],
                      'creator': r.get('creator'), 'license': r.get('license'),
                      'source': r.get('source'), 'landing': r.get('foreign_landing_url'),
                      'creator_url': r.get('creator_url'),
                      'full': r.get('url'), 'thumb': r.get('thumbnail'),
                      'w': w, 'h': h, 'q': q})

print('filtered candidates:', len(cands))
ok = []
for i, c in enumerate(cands[:48], 1):
    c['idx'] = i
    p = os.path.join(STAGE, 'c2-%02d.jpg' % i)
    try:
        if not os.path.exists(p):
            open(p, 'wb').write(get(c['thumb'], 30))
        im = Image.open(p).convert('RGB')
        c['thumb_file'] = p
        c['thumb_size'] = list(im.size)
        ok.append(c)
    except Exception as e:
        print('thumb fail', i, e)

json.dump(ok, open(os.path.join(STAGE, 'candidates2.json'), 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)

COLS, CELL = 6, 210
rows = (len(ok) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + 20)), 'white')
d = ImageDraw.Draw(sheet)
for i, c in enumerate(ok):
    im = Image.open(c['thumb_file']).convert('RGB')
    im.thumbnail((CELL - 6, CELL - 6))
    x, y = (i % COLS) * CELL, (i // COLS) * (CELL + 20)
    sheet.paste(im, (x + 3, y + 20))
    d.text((x + 3, y + 4), '#%02d' % c['idx'], fill='black')
out = os.path.join(STAGE, 'contact-candidates2.jpg')
sheet.save(out, 'JPEG', quality=86, optimize=True)
print('sheet', sheet.size, os.path.getsize(out), 'B')

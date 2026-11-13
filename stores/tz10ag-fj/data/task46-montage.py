import os, json
from PIL import Image, ImageDraw, ImageFont
base = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
out = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
raw = open(os.path.join(out,'ocr-boxes-all.json'), encoding='utf-8-sig').read()
recs = json.loads(raw)
pat = ('bdz','dzum','bdsu')
cands = []
for rec in recs:
    for w in rec.get('words') or []:
        t = (w.get('t') or '')
        if any(p in t.lower() for p in pat):
            x=w['x']/2.0; y=w['y']/2.0; ww=w['w']/2.0; hh=w['h']/2.0
            cands.append({'file':rec['file'],'word':t,'box':(x,y,ww,hh),'W':rec['width'],'H':rec['height']})
print('candidates', len(cands))
# montage cells
cell_w, cell_h = 520, 260
cols = 4
rows = (len(cands)+cols-1)//cols
sheet = Image.new('RGB',(cols*cell_w, rows*cell_h),'white')
d = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype(r'C:\Windows\Fonts\arial.ttf', 15)
except Exception: font = ImageFont.load_default()
for i,c in enumerate(cands):
    im = Image.open(os.path.join(base,c['file'])).convert('RGB')
    x,y,ww,hh = c['box']
    padx = max(ww*0.6, 30); pady = max(hh*1.4, 24)
    x0=max(0,int(x-padx)); y0=max(0,int(y-pady)); x1=min(c['W'],int(x+ww+padx)); y1=min(c['H'],int(y+hh+pady))
    crop = im.crop((x0,y0,x1,y1))
    # scale to fit cell
    scale = min((cell_w-10)/crop.width, (cell_h-40)/crop.height, 2.0)
    crop = crop.resize((max(1,int(crop.width*scale)), max(1,int(crop.height*scale))), Image.LANCZOS)
    r = i//cols; col = i%cols
    px = col*cell_w+5; py = r*cell_h+32
    sheet.paste(crop,(px,py))
    # draw red box on scaled crop
    br = (int((x-x0)*scale), int((y-y0)*scale), int((x+ww-x0)*scale), int((y+hh-y0)*scale))
    d.rectangle([px+br[0], py+br[1], px+br[2], py+br[3]], outline='red', width=3)
    d.text((col*cell_w+5, r*cell_h+4), f"{i+1}. {c['file'][:34]} | {c['word']}", fill='black', font=font)
sheet.save(os.path.join(out,'candidates-montage.png'))
print('saved candidates-montage', sheet.size)
# console full image
console_file = [r['file'] for r in recs if r['file'].startswith('console__')][0]
im = Image.open(os.path.join(base,console_file)).convert('RGB')
im2 = im.resize((1200, int(im.height*1200/im.width)), Image.LANCZOS)
im2.save(os.path.join(out,'console-overview.png'))
print('console', im.size, '->', im2.size)

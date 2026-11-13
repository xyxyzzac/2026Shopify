import os, json, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

BASE = r'stores/tz10ag-fj/data/images/backup-2026-11-10/deleted-images'
OUT = r'stores/tz10ag-fj/data/images/rebrand-2026-11-12'
os.makedirs(OUT, exist_ok=True)
FONT_PATH = r'C:\Windows\Fonts\arialbd.ttf'
raw = open(os.path.join(OUT,'ocr-boxes-all.json'), encoding='utf-8-sig').read()
recs = json.loads(raw)
pat = ('bdz','dzum','bdsu')
# manual console patches
manual = {
 'console__pos1__53522595315800.png': [
    {'word':'BDZUML','box':(897,521,1118,572)},
    {'word':'BDZUML','box':(528,661,673,678)},
 ]
}
records = []
def to_hex(c):
    return '#%02x%02x%02x' % tuple(int(max(0,min(255,v))) for v in c[:3])
def median_color(px):
    a = np.asarray(px)
    if a.size==0: return (255,255,255)
    return tuple(int(x) for x in np.median(a.reshape(-1,3), axis=0))
def pick_text_and_bg(im, box):
    W,H = im.size
    x0,y0,x1,y1 = box
    pad = max(4, int((y1-y0)*0.25))
    # background ring just outside box
    samples = []
    for xx in range(max(0,x0-6), min(W,x1+6), 2):
        for yy in (max(0,y0-pad), min(H-1,y1+pad)):
            samples.append(im.getpixel((xx,yy)))
    for yy in range(max(0,y0-6), min(H,y1+6), 2):
        for xx in (max(0,x0-pad), min(W-1,x1+pad)):
            samples.append(im.getpixel((xx,yy)))
    bg = median_color(samples)
    # pixels inside box
    arr = np.asarray(im.crop((x0,y0,x1,y1))).astype(np.int16).reshape(-1,3)
    dist = np.linalg.norm(arr - np.array(bg), axis=1)
    thr = max(35.0, float(np.percentile(dist, 75)) * 0.6)
    text_pixels = arr[dist > thr]
    if len(text_pixels) == 0:
        text = (255,255,255) if sum(bg)<384 else (0,0,0)
    else:
        text = tuple(int(v) for v in np.mean(text_pixels, axis=0))
    return bg, text
def refine_box(im, box, word):
    W,H = im.size
    x0,y0,x1,y1 = box
    w = x1-x0; h = y1-y0
    if h < 6: h = 6
    # expected extension for partial words
    lw = word.lower()
    exp_w = h * 4.15
    if lw.startswith('dzum') or lw.startswith('вdz'):
        # missing B at left
        x0 = max(0, int(x0 - exp_w*0.16)); w = max(w, int(exp_w))
    elif lw.startswith('bdzu') and 'm' not in lw[4:]:
        w = max(w, int(exp_w))
    elif lw.startswith('bdzum') and not lw.startswith('bdzuml'):
        w = max(w, int(exp_w))
    # color mask refine inside expanded search
    bg, text = pick_text_and_bg(im, (x0,y0,x1,y1))
    sx0 = max(0, int(x0 - w*0.25)); sx1 = min(W, int(x0 + w*1.25))
    sy0 = max(0, int(y0 - h*0.45)); sy1 = min(H, int(y0 + h*1.45))
    if sx1-sx0 < 5 or sy1-sy0 < 5:
        return (x0,y0,x0+max(4,w),y0+max(4,h)), bg, text
    sub = np.asarray(im.crop((sx0,sy0,sx1,sy1))).astype(np.int16)
    dist_bg = np.linalg.norm(sub - np.array(bg), axis=2)
    dist_txt = np.linalg.norm(sub - np.array(text), axis=2)
    thr_bg = max(30.0, float(np.percentile(dist_bg, 88)) * 0.55)
    mask = (dist_bg > thr_bg) & (dist_txt < max(70.0, float(np.percentile(dist_txt, 85))))
    ys,xs = np.where(mask)
    if len(xs) > 10:
        nx0 = int(sx0 + xs.min()); nx1 = int(sx0 + xs.max()) + 1
        ny0 = int(sy0 + ys.min()); ny1 = int(sy0 + ys.max()) + 1
        # union with current; keep vertical tight
        x0 = min(x0, nx0); x1 = max(x1, nx1)
        y0 = min(y0, max(ny0, box[1]-int(h*0.35)))
        y1 = max(y1, min(ny1, box[3]+int(h*0.35)))
    # clamp expansion relative to OCR box
    ox0,oy0,ox1,oy1 = box
    x0 = max(x0, ox0 - int(w*0.35)); x1 = min(x1, ox1 + int(w*0.65))
    y0 = max(y0, oy0 - int(h*0.35)); y1 = min(y1, oy1 + int(h*0.35))
    # ensure min size
    if x1-x0 < 6: x1 = x0 + 6
    if y1-y0 < 6: y1 = y0 + 6
    return (int(x0),int(y0),int(x1),int(y1)), bg, text
def fill_patch(im, box):
    W,H = im.size
    x0,y0,x1,y1 = box
    patch = im.crop(box).copy()
    # row-wise background from left/right margins
    px = patch.load(); Wp,Hp = patch.size
    src = im.load()
    for yy in range(Hp):
        samples=[]
        for dx in range(2,9):
            for xx in (x0-dx, x1-1+dx):
                if 0<=xx<W: samples.append(src[xx, y0+yy])
        for dy in range(2,9):
            for yy2 in (y0-dy, y1-1+dy):
                if 0<=yy2<H: samples.append(src[x0+Wp//2, yy2])
        if samples:
            col = tuple(int(v) for v in np.median(np.array(samples).reshape(-1,3), axis=0))
        else:
            col=(255,255,255)
        for xx in range(Wp):
            px[xx,yy]=col
    patch = patch.filter(ImageFilter.GaussianBlur(1.2))
    # feather mask
    mask = Image.new('L', patch.size, 0)
    md = ImageDraw.Draw(mask)
    md.rectangle([2,2,patch.size[0]-3,patch.size[1]-3], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    im.paste(patch, (x0,y0), mask)
def fit_font(text, bw, bh):
    best = 8
    for size in range(max(8,int(bh*0.6)), max(9,int(bh*1.6))+1):
        f = ImageFont.truetype(FONT_PATH, size)
        bb = f.getbbox(text)
        tw = bb[2]-bb[0]; th = bb[3]-bb[1]
        if tw <= bw*1.02 and th <= bh*1.25:
            best = size
    return ImageFont.truetype(FONT_PATH, best)
def draw_glomyx(im, box, bg, text, word):
    x0,y0,x1,y1 = box
    bw = x1-x0; bh = y1-y0
    font = fit_font('Glomyx', bw, bh)
    d = ImageDraw.Draw(im)
    cx = (x0+x1)/2; cy = (y0+y1)/2
    # text color: if text too close to bg, choose contrast
    tb = sum(text); bb = sum(bg)
    if abs(tb-bb) < 120:
        text = (255,255,255) if bb < 384 else (0,0,0)
    d.text((cx, cy), 'Glomyx', font=font, fill=tuple(text), anchor='mm')
    return font.size
for rec in recs:
    fname = rec['file']
    src = os.path.join(BASE, fname)
    im = Image.open(src).convert('RGB')
    W,H = im.size
    cands = []
    if fname in manual:
        for m in manual[fname]:
            cands.append({'word':m['word'],'box':m['box']})
    else:
        for w in rec.get('words') or []:
            t = (w.get('t') or '')
            if any(p in t.lower() for p in pat):
                x=w['x']/2.0; y=w['y']/2.0; ww=w['w']/2.0; hh=w['h']/2.0
                cands.append({'word':t,'box':(int(x),int(y),int(x+ww),int(y+hh))})
    patches=[]
    for c in cands:
        box,bg,text = refine_box(im, c['box'], c['word'])
        # pad a little
        px=max(2,int((box[2]-box[0])*0.05)); py=max(2,int((box[3]-box[1])*0.08))
        box=(max(0,box[0]-px),max(0,box[1]-py),min(W,box[2]+px),min(H,box[3]+py))
        fill_patch(im, box)
        size = draw_glomyx(im, box, bg, text, c['word'])
        patches.append({'word':c['word'],'box':list(box),'font_size':size,'text_color':to_hex(text),'bg_color':to_hex(bg)})
    outname = os.path.splitext(fname)[0] + '-glomyx' + os.path.splitext(fname)[1]
    outp = os.path.join(OUT, outname)
    if outname.lower().endswith(('.jpg','.jpeg')):
        im.save(outp, quality=95, subsampling=0)
    else:
        im.save(outp)
    records.append({'source':fname,'output':outname,'size':[W,H],'patches':patches})
    print('patched', fname, '->', outname, 'patches', len(patches))
json.dump(records, open(os.path.join(OUT,'patch-records.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print('records saved', len(records))

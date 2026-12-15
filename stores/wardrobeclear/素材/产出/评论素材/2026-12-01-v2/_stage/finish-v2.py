import json, os, re, glob, time
from PIL import Image, ImageDraw, ImageFont

BASE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01-v2'
GEN = os.path.join(BASE, '_stage', 'gen')
GEN2 = os.path.join(BASE, '_stage', 'gen2')
IMGD = os.path.join(BASE, 'images')
os.makedirs(IMGD, exist_ok=True)
FONTS = r'C:\Windows\Fonts'

def font(name, size):
    for cand in (name, 'msyhbd.ttc', 'msyh.ttc', 'segoeui.ttf'):
        p = os.path.join(FONTS, cand)
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

MAP = [
    (1, 'flat-01-black', 'flat_lay', 'black',
     'Casual phone snapshot, top-down, two pairs of black wide-leg straight sweatpants with drawstring waist and side pockets laid flat on light wood floor, one pair slightly crumpled, white sneakers and a coffee mug at the edge of frame, soft afternoon window light, slight shadow, mild blur, unfiltered, no text, no logos.'),
    (2, 'flat-02-khaki', 'flat_lay', 'khaki',
     'Phone photo from above, one pair of khaki wide-leg straight sweatpants with drawstring waist folded loosely on a navy sofa cushion, gray pair bunched beside it, remote and charger in frame, evening lamp light, warm tones, off-center, low sharpness, no text, no logos.'),
    (3, 'flat-03-army-bed', 'flat_lay', 'army green + gray',
     'Amateur snapshot, army green wide-leg straight sweatpants with drawstring waist half-folded on a rumpled white bedsheet, gray pair bunched at the foot of the bed, morning sun through window casting frame shadows, visible wrinkles and fabric texture, handheld angle, no text, no logos.'),
    (4, 'body-01-woman-mirror', 'on_body', 'black',
     'Bedroom mirror selfie, woman about 30 in black wide-leg straight sweatpants with drawstring waist, phone covering her face, loose oversized hoodie, ordinary body, cluttered room behind, natural daylight, slight lens smudge, vertical handheld shot, no text, no logos.'),
    (5, 'body-02-man-street', 'on_body', 'navy',
     'Candid phone shot, waist down, Black man in his thirties walking on a city sidewalk in navy sweatpants with wide straight legs and open hems falling loose over gray sneakers, no cuffs and no elastic ankles, drawstring waist, side pocket, fallen leaves, dusk streetlight, slight motion blur, face out of frame, no text, no logos.'),
    (6, 'body-03-man-gym', 'on_body', 'gray',
     'Phone photo in a home gym, man in his forties from the waist down in gray wide-leg straight sweatpants with visible drawstring, beside a dumbbell rack and a water bottle, mat and mirror edge in frame, mixed daylight and ceiling light, casual angle, no face, no text, no logos.'),
]

WORDRE = re.compile(r"[A-Za-z0-9'\u2019\-]+")
gen_files = {os.path.basename(p).replace('\ufeff', ''): p for p in glob.glob(os.path.join(GEN, '*')) if p.endswith('.png')}
for p in glob.glob(os.path.join(GEN2, '*')):
    if p.endswith('.png'):
        gen_files[os.path.basename(p).replace('\ufeff', '')] = p

def find_gen(slug):
    for name, p in gen_files.items():
        if slug in name:
            return p
    return None

made = []
for n, slug, typ, color, prompt in MAP:
    src = find_gen(slug)
    if not src:
        print('MISSING', slug); continue
    im = Image.open(src).convert('RGB')
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((1024, 1024), Image.LANCZOS)
    dst = os.path.join(IMGD, 'review-%02d-img.jpg' % n)
    im.save(dst, 'JPEG', quality=88, optimize=True, subsampling=0)

    jp = os.path.join(BASE, 'review-%02d.json' % n)
    d = json.load(open(jp, encoding='utf-8'))
    d['images'] = ['stores/wardrobeclear/素材/产出/评论素材/2026-12-01-v2/images/review-%02d-img.jpg' % n]
    d['images_file'] = ['images/review-%02d-img.jpg' % n]
    d['image_source'] = {
        'type': 'ai_generated',
        'subtype': typ,
        'generated_by': 'easytec-img/nx-gpt-image-2.5-sunburst',
        'requested_size': '1024x1024',
        'delivered_size': '%dx%d' % Image.open(dst).size,
        'generated_at': time.strftime('%Y-%m-%d %H:%M:%S'),
        'prompt': prompt,
        'prompt_words': len(WORDRE.findall(prompt)),
        'colorway': color,
        'disclosure': 'AI 生成图，非真实买家拍摄；上线需按平台规则标注或不用于宣称真实评价（董事长已选定方案 4）。',
    }
    json.dump(d, open(jp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    made.append((n, d['name'], typ, color, d['word_count'], dst, prompt))
    print('review-%02d %-10s %-8s %-18s img=%d B' % (n, d['name'], typ, color, os.path.getsize(dst)))

# ---- contact-v2.jpg 重绘：3 列 2 行，图 + 类型标签 + 文字 ----
f_h = font('msyhbd.ttc', 22)
f_b = font('msyhbd.ttc', 18)
f = font('msyh.ttc', 15)
f_s = font('msyh.ttc', 13)
CW, CH, COLS = 470, 700, 3
sheet = Image.new('RGB', (COLS * CW + 4 * 14, 2 * CH + 3 * 14 + 74), '#f3f4f6')
dr = ImageDraw.Draw(sheet)
dr.text((14, 14), '评论素材 v2 — 6 条评论 + 6 张 AI 买家秀配图（3 flat_lay + 3 on_body）', font=f_h, fill='#111827')
dr.text((14, 44), '模型 easytec-img/nx-gpt-image-2.5-sunburst · 1024×1024 · AI 生成，非真实买家拍摄', font=f_s, fill='#6b7280')
for i, (n, name, typ, color, wc, dst, prompt) in enumerate(made):
    x = 14 + (i % COLS) * (CW + 14)
    y = 74 + (i // COLS) * (CH + 14)
    card = Image.new('RGB', (CW, CH), 'white')
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, CW - 1, CH - 1), 12, fill='white', outline='#d1d5db', width=2)
    im = Image.open(dst).convert('RGB'); im.thumbnail((CW - 36, CW - 36), Image.LANCZOS)
    card.paste(im, (18, 18))
    yy = 18 + im.height + 12
    d.text((18, yy), 'review-%02d  %s' % (n, name), font=f_b, fill='#111827')
    tag = '%s · %s' % (typ, color)
    tw = d.textlength(tag, font=f_s) + 16
    d.rounded_rectangle((18, yy + 28, 18 + tw, yy + 50), 6, fill='#e0f2fe' if typ == 'flat_lay' else '#fef3c7')
    d.text((26, yy + 31), tag, font=f_s, fill='#0c4a6e' if typ == 'flat_lay' else '#78350f')
    d.text((18, yy + 58), '%d words · 5 stars' % wc, font=f_s, fill='#6b7280')
    tx = json.load(open(os.path.join(BASE, 'review-%02d.json' % n), encoding='utf-8'))['text']
    line, y3 = '', yy + 82
    for w in tx.split():
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=f) <= CW - 36:
            line = t
        else:
            d.text((18, y3), line, font=f, fill='#374151'); y3 += 20; line = w
    d.text((18, y3), line, font=f, fill='#374151')
    sheet.paste(card, (x, y))
out = os.path.join(BASE, 'contact-v2.jpg')
sheet.save(out, 'JPEG', quality=90, optimize=True)
print('contact', sheet.size, os.path.getsize(out), 'B')

# ---- md 追加 ----
md = os.path.join(BASE, '汇总-评论素材-v2.md')
txt = open(md, encoding='utf-8').read()
cut = txt.find('## 5. 文件清单')
if cut < 0:
    cut = len(txt)
prev = txt.find('## 4.5 AI 生成配图')
if prev >= 0:
    txt = txt[:prev] + txt[cut:]
    cut = txt.find('## 5. 文件清单')
add = ['## 4.5 AI 生成配图（2026-12-01 追加，董事长选方案 4）', '',
       '模型 `easytec-img/nx-gpt-image-2.5-sunburst`，请求尺寸 1024×1024，单张计价 $0.02775。',
       '**这是 AI 生成的买家秀，不是真实买家拍摄**：上线时不能用于宣称「真实评价」，是否需要在页面标注由董事长定。', '',
       '| # | 文件 | 类型 | 配色 | 词数（评论） |', '|---|---|---|---|---|']
for n, name, typ, color, wc, dst, prompt in made:
    add.append('| %02d | `images/review-%02d-img.jpg` | %s | %s | %d |' % (n, n, typ, color, wc))
add += ['', '类型分布：flat_lay 3 张（平铺：木地板 / 沙发 / 床上），on_body 3 张（上身：卧室镜面自拍女性 / 街拍黑人男性下半身 / 家庭健身房男性下半身）。',
        '人物：普通身材、25–45 岁、至少 1 名女性、至少 1 名非白人、全部不露正脸。配色取自 Black / Navy / Gray / Khaki / Army Green。', '',
        '**提示词原文（英文，逐张）**', '']
for n, name, typ, color, wc, dst, prompt in made:
    add.append('- `review-%02d`（%s）：%s' % (n, typ, prompt))
add += ['', '联系表：`contact-v2.jpg`（3 列 × 2 行，每格图下标注类型与配色）。',
        'QC：6 张逐张 100% 目检——无文字、无评分、无品牌字样与水印；阔腿直筒、抽绳、侧袋可辨；光线为自然光/室内灯，无白底棚拍。', '']
txt = txt[:cut] + '\n'.join(add) + '\n' + txt[cut:]
open(md, 'w', encoding='utf-8').write(txt)
print('md updated')

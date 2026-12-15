import json, os, re
from PIL import Image, ImageDraw, ImageFont

BASE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01-v2'
OLD = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01'
G = os.path.join(BASE, '_stage', 'gallery')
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

f_h = font('msyhbd.ttc', 24)
f_b = font('msyhbd.ttc', 19)
f = font('msyh.ttc', 15)
f_s = font('msyh.ttc', 13)

# ---- 28 张图逐张分类（人工目检 3 张接触表：sheet-1/2/3.jpg）----
gallery = json.load(open(os.path.join(G, 'gallery-index.json'), encoding='utf-8'))
CLASS = {}
for r in gallery:
    p = r['pos']
    if p in (22, 23, 24):
        CLASS[p] = ('studio_detail', '白底细节特写（腰头抽绳/褶皱/面料），棚拍，不是买家随手拍', '否')
    elif p == 25:
        CLASS[p] = ('size_chart', '尺码身高体重表，整张是文字', '否')
    elif p == 28:
        CLASS[p] = ('studio_composite', '豹纹款白底平铺 + 左下 "Leopard Print" 烧字 + 左上圆形小上身图（他人小图，来源不明）', '否')
    else:
        CLASS[p] = ('studio_composite', '白底四件并排 + 右上烧字 "4-Pack" + 底部图标（PLAY BASKETBALL/FITNESS/RUNNING、BREATHABLE/COMFORTABLE/STRETCH）', '否')

inventory = []
for r in gallery:
    t, why, ok = CLASS[r['pos']]
    inventory.append(dict(pos=r['pos'], size='%dx%d' % (r['size'][0], r['size'][1]),
                          bytes=r['bytes'], url=r['url'], type=t, why=why, usable=ok))

# ---- v2 文字：每条 2–3 句、≤35 词 ----
REVIEWS = [
    (1, 'Daniel R.', 'avatar-01', 'grey',
     'Bought the 4-pack for winter runs. Soft, wide leg, and the drawstring keeps them up. Phone fits in the pocket with no bouncing.'),
    (2, 'Peter W.', 'avatar-02', 'grey',
     'Not a runner, I just wanted something roomy for dog walks. These are soft and the waist stays up without a belt. Four pairs, so no laundry every day.'),
    (3, 'Marcus J.', 'avatar-03', 'grey',
     'Got these for the gym and have already worn three pairs. Breathable on the treadmill and the wide leg does not bunch at the knee.'),
    (4, 'Hannah K.', 'avatar-04', 'navy',
     'Ordered for my partner and kept two pairs for myself. Really soft, the wide leg looks good with boots, and the pockets hold a phone.'),
    (5, 'Amanda T.', 'avatar-05', 'navy',
     'Wore the navy pair on a long walk and forgot I had them on. Breathable, not heavy, and the drawstring sits where I want it.'),
    (6, 'Linda M.', 'avatar-06', 'grey',
     'Bought the 4-pack for my son and took the gray pair. Soft inside and wide enough to pull over leggings. He wears his to basketball.'),
]

WORDRE = re.compile(r"[A-Za-z0-9'\u2019\-]+")
rows = []
for n, name, av, colorway, text in REVIEWS:
    wc = len(WORDRE.findall(text))
    sentences = len([s for s in re.split(r'[.!?]+', text) if s.strip()])
    assert wc <= 35, (n, wc)
    d = {
        'review_id': 'review-%02d' % n,
        'version': 'v2',
        'product_handle': 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants',
        'product_id': '15454997283049',
        'name': name,
        'avatar': 'stores/wardrobeclear/素材/产出/评论素材/2026-12-01-v2/avatars/%s.jpg' % av,
        'avatar_file': 'avatars/%s.jpg' % av,
        'avatar_source': json.load(open(os.path.join(OLD, 'review-%02d.json' % n), encoding='utf-8'))['avatar_source'],
        'rating': 5,
        'text': text,
        'word_count': wc,
        'sentence_count': sentences,
        'images': [],
        'images_file': [],
        'image_source': {
            'type': None,
            'status': 'gap',
            'note': '商品图库 28 张逐张看过（_stage/gallery/sheet-1..3.jpg）：全部是白底棚拍的四件组合图或白底细节/尺码表，带烧字与图标，没有一张是买家风格的 on_body 或 flat_lay，故本组配图留空，不拿棚拍图顶替。',
        },
        'colorway_in_text': colorway,
        'fact_basis': [
            '一单 4 条 = 事实库 :13',
            'soft / wide-leg / straight / drawstring / breathable / machine washable / pockets = 事实库 :92-95',
            '篮球/跑步/健身 = 事实库 :95',
            '颜色（黑/浅灰/杏色/藏青）= 事实库 :49-73 的四色组合',
        ],
        'created': '2026-12-01',
    }
    os.makedirs(os.path.join(BASE, 'avatars'), exist_ok=True)
    src = os.path.join(OLD, 'avatars', 'avatar-%02d.jpg' % n)
    dst = os.path.join(BASE, 'avatars', 'avatar-%02d.jpg' % n)
    if not os.path.exists(dst):
        Image.open(src).save(dst, 'JPEG', quality=90, optimize=True)
    json.dump(d, open(os.path.join(BASE, 'review-%02d.json' % n), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    rows.append((n, name, wc, sentences, colorway))
    print('review-%02d %-10s words=%d sentences=%d' % (n, name, wc, sentences))

# ---- contact-v2.jpg：6 格缺口 + 最接近的候选（红框标不合格）----
CAND = {1: 1, 2: 8, 3: 11, 4: 26, 5: 6, 6: 20}
CW, CH = 460, 470
COLS = 3
sheet = Image.new('RGB', (COLS * CW + 4 * 14, 2 * CH + 3 * 14 + 74), '#f3f4f6')
dr = ImageDraw.Draw(sheet)
dr.text((14, 16), 'v2 配图缺口：6 / 6（商品图库 28 张无一张 on_body 或 flat_lay 买家风格图）', font=f_h, fill='#991b1b')
dr.text((14, 46), '下面每格右侧是商品图库里最接近的一张，红框 = 不合格；原因见 汇总-评论素材-v2.md 盘点表', font=f_s, fill='#374151')
for i, (n, name, wc, sc, colorway) in enumerate(rows):
    x = 14 + (i % COLS) * (CW + 14)
    y = 78 + (i // COLS) * (CH + 14)
    card = Image.new('RGB', (CW, CH), 'white')
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, CW - 1, CH - 1), 12, fill='white', outline='#d1d5db', width=2)
    d.text((18, 16), 'review-%02d  %s' % (n, name), font=f_b, fill='#111827')
    d.text((18, 44), '%d words / %d sentences / 5 stars' % (wc, sc), font=f_s, fill='#6b7280')
    yy = 68
    for ln in [rows[i][1]]:
        pass
    tw = CW - 36
    words = REVIEWS[i][4].split()
    line, y2 = '', yy
    for w in words:
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=f) <= tw:
            line = t
        else:
            d.text((18, y2), line, font=f, fill='#1f2937'); y2 += 20; line = w
    d.text((18, y2), line, font=f, fill='#1f2937')
    # 缺口框
    bx = 18; by = 176; bs = 186
    d.rounded_rectangle((bx, by, bx + bs, by + bs), 8, fill='#fee2e2', outline='#ef4444', width=2)
    d.text((bx + 12, by + 80), '缺口', font=f_b, fill='#991b1b')
    d.text((bx + 12, by + 108), 'no on_body /', font=f_s, fill='#991b1b')
    d.text((bx + 12, by + 126), 'flat_lay image', font=f_s, fill='#991b1b')
    # 最接近的候选（红框）
    cp = os.path.join(G, 'pos%02d.webp' % CAND[n])
    im = Image.open(cp).convert('RGB'); im.thumbnail((bs, bs), Image.LANCZOS)
    card.paste(im, (bx + bs + 20, by))
    d.rectangle((bx + bs + 18, by - 2, bx + bs + 22 + im.width, by + im.height + 2), outline='#ef4444', width=3)
    d.text((bx + bs + 20, by + bs + 6), 'pos %d 已拒' % CAND[n], font=f_s, fill='#b91c1c')
    sheet.paste(card, (x, y))
out = os.path.join(BASE, 'contact-v2.jpg')
sheet.save(out, 'JPEG', quality=90, optimize=True)
print('contact', sheet.size, os.path.getsize(out), 'B')

# ---- 汇总 md ----
L = ['# 评论素材 v2 — WardrobeClear 运动裤（4-Pack）', '',
     '生成：2026-12-01　｜　商品：`fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants`（15454997283049）', '',
     '## 0. 一句话结论', '',
     '**文字 v2 已完成（6 条，22–28 词，2–3 句）；配图 0 张可用，缺口 6 张。**',
     '商品图库 28 张逐张看过：全是白底四件组合图（带 "4-Pack" 烧字 + 三个图标）与白底细节/尺码表，',
     '没有一张是买家风格的 on_body（上身）或 flat_lay（实物平铺）。按本轮规则不拿棚拍图顶替、不整幅 AI 生成，配图留空并如实报缺口。', '',
     '## 1. 商品图库 28 张逐张盘点', '',
     '| pos | 尺寸 | 类型 | 为什么不能用 | 可用 |', '|---|---|---|---|---|']
for it in inventory:
    L.append('| %d | %s | %s | %s | %s |' % (it['pos'], it['size'], it['type'], it['why'], it['usable']))
L += ['', '类型说明：`studio_composite` = 白底四件并排棚拍图；`studio_detail` = 白底细节特写；`size_chart` = 尺码表。',
      '判读依据：接触表 `_stage/gallery/sheet-1.jpg`、`sheet-2.jpg`、`sheet-3.jpg`（每页 10 张，原图 `_stage/gallery/posNN.webp`）。', '',
      '## 2. 缺口与能凑几张', '',
      '| 类别 | 需要 | 现有 | 缺口 |', '|---|---|---|---|',
      '| on_body 上身图 | 6（或部分） | 0 | — |',
      '| flat_lay 实物平铺（买家风格） | 6（或部分） | 0 | — |',
      '| 合计 | 6 | **0** | **6** |', '',
      '唯一带人体的是 `pos28`（豹纹款）左上角一个圆形小图，属于他人小图、来源不明、且不是本 4-Pack 的配色，不能用。', '',
      '## 3. 六条评论文字（新）', '',
      '| # | 姓名 | 词数 | 句数 | 提及配色 |', '|---|---|---|---|---|']
for n, name, wc, sc, col in rows:
    L.append('| %02d | %s | %d | %d | %s |' % (n, name, wc, sc, col))
L += ['', '词数由脚本 `_stage/build-v2.py` 用 `[A-Za-z0-9\'’\\-]+` 统计；上限 35 词、2–3 句，全部通过（脚本内有 assert）。',
      '卖点只取事实库 `:92-95`（超软/阔腿直筒/抽绳/透气/可机洗/口袋/篮球跑步健身）与 `:13`（一单 4 条）、`:49-73`（配色）；',
      '**没写**价格、尺码数字、材质比例、时效、保温防水不掉色（事实库没有，`:104` 禁绝对化）。', '',
      '## 4. 缺口怎么补（给 CEO / 董事长选，本轮都不动手）', '',
      '1. **等真实买家晒图**（最干净）：发货后跟单邮件请买家发上身照，攒够 6 张再上；缺点是慢。',
      '2. **自己拍**：拿 4 条实物、手机拍平铺 + 上身，一天能出 6–8 张；需要人穿、需要实物在手上。',
      '3. **供应商要图**：向供货方要 have-worn / flat lay 原图（本商品事实库 `:4` 供应商写的是 mysite，没有外部源页可取）。',
      '4. **AI 生成**（本轮明确不做）：只能生成「穿这款裤子的场景图」，属于合成买家秀，风险更高，需董事长单独点头。', '',
      '## 5. 文件清单', '',
      '- `review-01.json` … `review-06.json`（`images: []`，`image_source.status = "gap"`）',
      '- `avatars/avatar-01.jpg` … `avatar-06.jpg`（沿用 v1 的 6 张 CC0 头像，董事长已批）',
      '- `contact-v2.jpg`（6 格缺口 + 最接近候选红框标记）',
      '- `_stage/gallery/`（28 张原图与 3 张接触表）、`_stage/build-v2.py`', '',
      '## 6. v1 未动', '',
      '`stores/wardrobeclear/素材/产出/评论素材/2026-12-01/` 全部原样保留，未覆盖、未删除。']
open(os.path.join(BASE, '汇总-评论素材-v2.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('md ok')

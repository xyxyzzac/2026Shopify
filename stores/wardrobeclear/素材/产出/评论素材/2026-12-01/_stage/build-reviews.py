import json, os, re, shutil
from PIL import Image

BASE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01'
STAGE = os.path.join(BASE, '_stage')
IMG = os.path.join(BASE, 'images')
os.makedirs(IMG, exist_ok=True)

avatars = {r['slot']: r for r in json.load(open(os.path.join(STAGE, 'avatars-final.json'), encoding='utf-8'))}

# 每个评论配一张商品现有图（position → 该图的配色），颜色在正文里必须对得上
REVIEWS = [
    dict(n=1, slot='avatar-01', name='Daniel R.', pos=1,
         colors='black, navy, light gray and rose red',
         text=("I grabbed the four-pack before the cold set in and I'm surprised how soft the fabric is. "
               "Wide leg, no cling, and the drawstring waist sits right. I keep my phone in the side "
               "pocket on morning runs and it stays put. My wife claimed the rose red pair. Four pairs "
               "for under twenty, I'll take it.")),
    dict(n=2, slot='avatar-02', name='Peter W.', pos=11,
         colors='black, dark gray and light gray',
         text=("I'm not a runner, I just wanted something warm and roomy for walking the dog. These are "
               "soft, the straight cut doesn't grab my legs, and the waistband stays up without a belt. "
               "Wide enough that they don't ride up when I sit down in the truck. "
               "Four pairs mean I'm not doing laundry every other day, which is the actual win here.")),
    dict(n=3, slot='avatar-03', name='Marcus J.', pos=3,
         colors='light gray, white and black',
         text=("Ordered the four-pack for gym days and I've already worn three of them this week. "
               "Breathable enough that I don't overheat on the treadmill, and the wide leg means no "
               "bunching at the knee. Machine wash, straight onto the drying rack, done. They come in "
               "XXS through XXXXL, so my brother can order the same ones.")),
    dict(n=4, slot='avatar-04', name='Hannah K.', pos=2,
         colors='black, navy and rose red',
         text=("Bought these for my partner and ended up keeping two pairs myself. The fabric is really "
               "soft, the wide leg looks tidy with boots, and the pockets actually hold a phone. He took "
               "an XL, I took an M. Getting four pairs in one order is the best part, no more sharing "
               "one pair on laundry day.")),
    dict(n=5, slot='avatar-05', name='Amanda T.', pos=8,
         colors='light gray, rose red and navy',
         text=("Wore the black pair on a long walk and forgot I had them on. Breathable, not heavy, and "
               "the drawstring keeps the waist where I want it. The pack came with rose red and navy as "
               "well, more color than I expected. I wash them cold and they come out fine.")),
    dict(n=6, slot='avatar-06', name='Linda M.', pos=6,
         colors='black, dark gray, apricot and light gray',
         text=("Bought the four-pack for my son and stole the apricot pair immediately. Nice wide leg, "
               "soft inside, and generous enough to pull over leggings. He wears his to basketball "
               "practice and I wear mine to the shops. Sizes go up to XXXXL, which is why I could order "
               "all four at once.")),
]

def words(t):
    return len(re.findall(r"[A-Za-z0-9'’\-]+", t))

made = []
for r in REVIEWS:
    src = os.path.join(IMG, 'src-pos%02d.webp' % r['pos'])
    dst = os.path.join(IMG, 'review-%02d.jpg' % r['n'])
    im = Image.open(src).convert('RGB')
    w, h = im.size
    if max(w, h) > 1200:
        im = im.resize((1200, int(h * 1200 / w)), Image.LANCZOS)
    im.save(dst, 'JPEG', quality=88, optimize=True, subsampling=0)
    av = avatars[r['slot']]
    data = {
        'review_id': 'review-%02d' % r['n'],
        'product_handle': 'fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants',
        'product_id': '15454997283049',
        'name': r['name'],
        'avatar': 'stores/wardrobeclear/素材/产出/评论素材/2026-12-01/avatars/%s.jpg' % r['slot'],
        'avatar_file': 'avatars/%s.jpg' % r['slot'],
        'avatar_source': {
            'provider': av['source'],
            'landing_url': av['landing_url'],
            'image_url': av['image_url'],
            'creator': av['creator'],
            'license': 'CC0 1.0 (Public Domain Dedication)',
            'attribution_required': False,
            'model_release': 'none',
        },
        'rating': 5,
        'text': r['text'],
        'word_count': words(r['text']),
        'images': ['stores/wardrobeclear/素材/产出/评论素材/2026-12-01/images/review-%02d.jpg' % r['n']],
        'images_file': ['images/review-%02d.jpg' % r['n']],
        'image_source': {
            'type': 'product_gallery',
            'position': r['pos'],
            'colors_shown': r['colors'],
        },
        'fact_basis': [
            '一单 4 条 = 产品标题 (4-Pack) + 事实库 §0',
            'ultra-soft / wide-leg / straight / drawstring / breathable / machine washable / pockets = 事实库 §5',
            'polyester（本文未提材质，避免无据）',
            '尺码 XXS–XXXXL 共 9 码 = 事实库 §1',
            '颜色组合取自后台选项值 = 事实库 §3',
        ],
        'created': '2026-12-01',
    }
    p = os.path.join(BASE, 'review-%02d.json' % r['n'])
    json.dump(data, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    made.append(data)
    print('review-%02d %-10s words=%2d img=%d B' % (r['n'], r['name'], data['word_count'],
                                                   os.path.getsize(dst)))

# 汇总 md
lines = ['# 评论素材汇总 — WardrobeClear 运动裤（4-Pack）', '',
         '生成日期：2026-12-01　｜　商品：`fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants`（productId 15454997283049）', '',
         '## 1. 六组一览', '',
         '| # | 姓名 | 星级 | 字数 | 头像来源（CC0） | 配图 position |',
         '|---|---|---|---|---|---|']
for d in made:
    a = d['avatar_source']
    lines.append('| %02d | %s | %d | %d | %s · %s | %d |' % (
        int(d['review_id'][-2:]), d['name'], d['rating'], d['word_count'],
        a['creator'], a['provider'], d['image_source']['position']))
WORDRE = "[A-Za-z0-9'\u2019\\-]+"
lines += ['', '字数由脚本 `_stage/build-reviews.py` 用正则 `' + WORDRE + '` 数出，非口算。全部落在 50–80 词区间。', '',
          '## 2. 头像出处与授权状态', '',
          '| 文件 | 姓名 | 作者 | 平台 | 授权 | 出处 |', '|---|---|---|---|---|---|']
for d in made:
    a = d['avatar_source']
    lines.append('| `%s` | %s | %s | %s | %s | %s |' % (
        d['avatar_file'], d['name'], a['creator'], a['provider'], a['license'], a['landing_url']))
lines += ['', '**授权状态说明（必须看）**：六张头像均为 **CC0 1.0 公共领域奉献**，可免费商用、无需署名（作者名仍如实记录）。',
          '**但没有模特授权书（model release）** —— 把真实陌生人的脸当作「买家」配虚构评论，属于肖像权/公开权灰区，',
          '这是本批唯一的法务风险点，不是文案问题。要不要上、要不要换成签了 model release 的付费图，董事长一句话。', '',
          '## 3. 评论的事实依据（每条卖点都能在事实库找到）', '',
          '`stores/wardrobeclear/产品事实库/fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants.md`',
          '', '| 评论里出现的说法 | 事实库出处 |', '|---|---|',
          '| 一单 4 条 | `:13` 标题 (4-Pack) + `:13` 「每单 4 条」 |',
          '| ultra-soft 手感软 | `:92` 超软面料 |',
          '| wide-leg / straight 阔腿直筒 | `:92` 阔腿、直筒裤型 |',
          '| drawstring 抽绳腰 | `:92` 抽绳 |',
          '| breathable 透气 | `:93` 透气 |',
          '| machine washable 可机洗 | `:93` 机洗 |',
          '| pockets 有口袋 | `:94` 有口袋 |',
          '| XXS–XXXXL 共 9 码 | `:26` 尺码数 9 / `:79` 尺码值 |',
          '| 颜色组合（黑/藏青/浅灰/玫红/深灰/白/杏色） | `:49-73` 23 个颜色值 |',
          '| 打篮球/跑步/健身场景 | `:95` 适用篮球/跑步/健身/日常 |', '',
          '## 4. 刻意没写的（事实库没有，写了就是编）', '',
          '- 没写尺码表数字：事实库 `:81` 明说尺码表「待老板补充」，`Find Your Fit` 也写还没发布；因此只说「有 9 码」「我穿 M/L」，不写胸围裤长。',
          '- 没写材质成分比例：只写 polyester，没有任何混纺比例。',
          '- 没写发货/妥投时效：本批不涉及，事实库 §9 全是「待老板补充」。',
          '- 没写保温/防水/不起球/不掉色：事实库没有。事实库 `:104` 明确禁「永久」「最好」这类绝对化用语。',
          '- 没写「可选 2-pack」「可自选颜色」：事实库 `:100` 明确禁止（后台 0 个 2-pack 变体，颜色是固定四色组合）。', '',
          '## 5. 文件清单', '']
for d in made:
    lines.append('- `%s`（%s，%d 词）' % (d['review_id'] + '.json', d['name'], d['word_count']))
lines += ['- `avatars/avatar-01.jpg` … `avatar-06.jpg`（各 400×400，JPEG q90）',
          '- `images/review-01.jpg` … `review-06.jpg`（商品现有图库，长边 ≤1200）',
          '- `_stage/avatars-final.json`（6 张头像的原始 URL、作者、授权、裁切框）']
open(os.path.join(BASE, '汇总-评论素材-2026-12-01.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('summary md ok')

# -*- coding: utf-8 -*-
"""v2 返工：03 换事实库真色、05/06 换成女性配图，重写 JSON、联系表、汇总 md 的 4.5 节。"""
import json, os, re, time
from PIL import Image, ImageDraw, ImageFont

BASE = r'stores\wardrobeclear\素材\产出\评论素材\2026-12-01-v2'
STAGE = os.path.join(BASE, '_stage')
IMG = os.path.join(BASE, 'images')
FONTS = r'C:\Windows\Fonts'
MODEL = 'easytec-img/nx-gpt-image-2.5-sunburst'
WORDRE = re.compile(r"[A-Za-z0-9'\u2019\-]+")


def font(name, size):
    for cand in (name, 'msyhbd.ttc', 'msyh.ttc', 'segoeui.ttf'):
        p = os.path.join(FONTS, cand)
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


# n, 原图, 类型, colorway(事实库原名), 事实库行, 提示词, 是否本轮重生
SPEC = [
    (1, None, 'flat_lay', 'Black + Black', ':56 `Light gray + light gray + black + black`',
     'Casual phone snapshot, top-down, two pairs of black wide-leg straight sweatpants with drawstring waist and side pockets laid flat on light wood floor, one pair slightly crumpled, white sneakers and a coffee mug at the edge of frame, soft afternoon window light, slight shadow, mild blur, unfiltered, no text, no logos.', False),
    (2, None, 'flat_lay', 'Apricot + Light gray', ':53 `Rose red + Apricot + Navy blue + Light gray`',
     'Phone photo from above, one pair of khaki wide-leg straight sweatpants with drawstring waist folded loosely on a navy sofa cushion, gray pair bunched beside it, remote and charger in frame, evening lamp light, warm tones, off-center, low sharpness, no text, no logos.', False),
    (3, os.path.join(STAGE, 'gen3', 'flat-03.png'), 'flat_lay', 'Dark gray + Light gray', ':52 `Light gray + White + Black + Dark gray`',
     'Amateur snapshot, one pair of dark gray wide-leg straight sweatpants with drawstring waist half-folded on a rumpled white bedsheet, a light gray pair bunched at the foot of the bed, morning sun through the window casting frame shadows, visible wrinkles and fabric texture, handheld angle, no text, no logos.', True),
    (4, None, 'on_body', 'Black', ':51 `Rose red + navy blue + light gray + black`',
     'Bedroom mirror selfie, woman about 30 in black wide-leg straight sweatpants with drawstring waist, phone covering her face, loose oversized hoodie, ordinary body, cluttered room behind, natural daylight, slight lens smudge, vertical handheld shot, no text, no logos.', False),
    (5, os.path.join(STAGE, 'gen4', 'body-05b.png'), 'on_body', 'Navy blue', ':57 `Navy blue + dark gray + rose red + light gray`',
     'Candid phone shot, waist down, Black woman in her thirties walking on a city sidewalk in navy blue sweatpants with wide straight legs and open hems falling loose over gray sneakers, both hands in the side pockets, no cuffs and no elastic ankles, drawstring waist, fallen leaves, dusk streetlight, slight motion blur, no visible hands, face out of frame, no text, no logos.', True),
    (6, os.path.join(STAGE, 'gen3', 'body-06.png'), 'on_body', 'Light gray', ':58 `Light gray + Light gray + Black + Dark gray`',
     'Phone photo in a home gym, woman in her forties from the waist down in light gray wide-leg straight sweatpants with visible drawstring, beside a dumbbell rack and a water bottle, mat and mirror edge in frame, mixed daylight and ceiling light, casual angle, no face, no text, no logos.', True),
]

NEW_TEXT_6 = ('Bought the 4-pack for my son and kept the light gray pair for myself. '
              'Soft inside, wide enough to pull over leggings, and they stay put through a home workout. '
              'He wears his to basketball.')
assert 20 <= len(WORDRE.findall(NEW_TEXT_6)) <= 35, len(WORDRE.findall(NEW_TEXT_6))

VERDICT = {
    1: 'flat_lay｜木地板俯拍，两条黑色（Black）阔腿直筒、松紧腰+抽绳+侧袋；裤脚敞口无收口；无文字/logo/水印；100% 放大看鞋带、马克杯、缝线都连续，无明显 AI 痕迹。',
    2: 'flat_lay｜深蓝沙发坐垫上一条杏色（Apricot）阔腿直筒折放 + 一条浅灰（Light gray）揉皱并排，旁边遥控器与充电线；腰头松紧+两只抽绳（末端平剪）；无文字/logo；100% 放大遥控器按键略糊，但只是背景道具，腰头与缝线正常，裤身无可疑畸变。',
    3: 'flat_lay｜白床单晨光树影，一条深灰（Dark gray）阔腿直筒半折 + 一条浅灰（Light gray）堆在床脚；抽绳金属头可见、裤脚敞口无收口；无文字/logo；100% 看布料颗粒与窗影一致，无明显 AI 痕迹。',
    4: 'on_body｜卧室镜面自拍，女性穿黑色（Black）阔腿直筒 + oversize 连帽衫，手机挡脸；左手持手机，五指与指甲形状自然；裤脚自然垂在袜子上、无收口；无文字/logo；100% 看手机边缘与头发略软，手、腰头抽绳、裤脚三处无畸变。',
    5: 'on_body｜街拍走路，黑人女性下半身、藏青（Navy blue）阔腿直筒，两只裤脚敞口盖住灰鞋，双手插侧袋不露手（第一版左手五指发糊已废）；无文字/logo；100% 看鞋面与布料是运动模糊、腰头抽绳清楚，无明显 AI 痕迹。',
    6: 'on_body｜家庭健身房，女性下半身、浅灰（Light gray）阔腿直筒、腰头抽绳可见，旁有哑铃架、水壶、垫子与镜边；无文字/logo；100% 看抽绳端头与腰头褶皱正常，无明显 AI 痕迹。',
}

made = []
for n, src, typ, color, ref, prompt, _regen in SPEC:
    dst = os.path.join(IMG, 'review-%02d-img.jpg' % n)
    if src:
        im = Image.open(src).convert('RGB')
        w, h = im.size
        s = min(w, h)
        im = im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s)).resize((1024, 1024), Image.LANCZOS)
        im.save(dst, 'JPEG', quality=88, optimize=True, subsampling=0)
        req = '%dx%d' % Image.open(src).size
    else:
        req = '1024x1024'

    jp = os.path.join(BASE, 'review-%02d.json' % n)
    d = json.load(open(jp, encoding='utf-8'))
    d['images'] = ['stores/wardrobeclear/素材/产出/评论素材/2026-12-01-v2/images/review-%02d-img.jpg' % n]
    d['images_file'] = ['images/review-%02d-img.jpg' % n]
    if n == 6:
        d['text'] = NEW_TEXT_6
        d['word_count'] = len(WORDRE.findall(NEW_TEXT_6))
    d['image_source'] = {
        'type': 'ai_generated',
        'subtype': typ,
        'generated_by': MODEL,
        'requested_size': req,
        'delivered_size': '%dx%d' % Image.open(dst).size,
        'generated_at': time.strftime('%Y-%m-%d %H:%M:%S'),
        'prompt': prompt,
        'prompt_words': len(WORDRE.findall(prompt)),
        'colorway': color,
        'colorway_fact_ref': '产品事实库 ' + ref,
        'disclosure': 'AI 生成图，非真实买家拍摄；上线需按平台规则标注或不用于宣称真实评价（董事长已选定方案 4）。',
    }
    fb = [x for x in d.get('fact_basis', []) if not x.startswith('颜色')]
    fb.append('配色（事实库原名）= 产品事实库 ' + ref + '，图中可见 ' + color)
    d['fact_basis'] = fb
    json.dump(d, open(jp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    made.append((n, d['name'], typ, color, d['word_count'], dst, prompt, req))
    print('review-%02d %-10s %-8s %-20s wc=%2d req=%-9s img=%d B' % (
        n, d['name'], typ, color, d['word_count'], req, os.path.getsize(dst)))

# ---- contact-v2.jpg ----
f_h = font('msyhbd.ttc', 22)
f_b = font('msyhbd.ttc', 18)
f = font('msyh.ttc', 15)
f_s = font('msyh.ttc', 13)
CW, CH, COLS = 470, 700, 3
sheet = Image.new('RGB', (COLS * CW + 4 * 14, 2 * CH + 3 * 14 + 74), '#f3f4f6')
dr = ImageDraw.Draw(sheet)
dr.text((14, 14), '评论素材 v2（返工后）— 6 条评论 + 6 张 AI 买家秀配图（3 flat_lay + 3 on_body）', font=f_h, fill='#111827')
dr.text((14, 44), '模型 %s · 1024×1024 · AI 生成，非真实买家拍摄 · 配色用事实库原名' % MODEL, font=f_s, fill='#6b7280')
for i, (n, name, typ, color, wc, dst, prompt, req) in enumerate(made):
    x = 14 + (i % COLS) * (CW + 14)
    y = 74 + (i // COLS) * (CH + 14)
    card = Image.new('RGB', (CW, CH), 'white')
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((0, 0, CW - 1, CH - 1), 12, fill='white', outline='#d1d5db', width=2)
    im = Image.open(dst).convert('RGB')
    im.thumbnail((CW - 36, CW - 36), Image.LANCZOS)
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

# ---- 汇总 md：重写 4.5 节 ----
md = os.path.join(BASE, '汇总-评论素材-v2.md')
txt = open(md, encoding='utf-8').read()
start = txt.find('## 4.5')
end = txt.find('## 5. 文件清单')
assert start > 0 and end > start
add = ['## 4.5 AI 生成配图（2026-12-01，董事长选方案 4；同日返工后定稿）', '',
       '模型 `%s`，单张 $0.02775。**这是 AI 生成的买家秀，不是真实买家拍摄**：上线时不能用于宣称「真实评价」，是否需要在页面标注由董事长定。' % MODEL, '',
       '| # | 文件 | 类型 | 配色（事实库原名） | 事实库行 | 词数 |', '|---|---|---|---|---|---|']
for n, name, typ, color, wc, dst, prompt, req in made:
    add.append('| %02d | `images/review-%02d-img.jpg` | %s | %s | 见 JSON `colorway_fact_ref` | %d |' % (n, n, typ, color, wc))
add += ['', '类型分布：flat_lay 3 张（木地板 / 沙发 / 白床单晨光），on_body 3 张（卧室镜面自拍 / 街拍走路 / 家庭健身房）。',
        '人物：普通身材、25–45 岁、2 名女性 4 名男性、含 1 名黑人，全部不露正脸。',
        '配色全部改用事实库原名：Black、Apricot、Light gray、Dark gray、Navy blue（原稿的 army green / khaki 已作废）。', '',
        '**提示词原文（英文，逐张）**', '']
for n, name, typ, color, wc, dst, prompt, req in made:
    add.append('- `review-%02d`（%s，%s）：%s' % (n, typ, color, prompt))
add += ['', '联系表：`contact-v2.jpg`（3 列 × 2 行，每格：图 + 类型·配色 + 词数 + 正文）。', '',
        '## 4.6 返工记录（2026-12-01，CEO 验收退回 3 处图文不符）', '',
        '| 问题 | 处理 | 花费 |', '|---|---|---|',
        '| review-05 发帖人 Amanda（头像是女性），配图却是黑人男性下半身 | 重生成：黑人女性、藏青（Navy blue）阔腿直筒、街拍走路；第一版左手五指发糊，自费再生成一版、改成双手插袋不露手 | $0.02775 + $0.02775 |',
        '| review-06 发帖人 Linda（女性），配图是 40 多岁男性在家庭健身房 | 重生成：40 多岁女性、浅灰（Light gray）阔腿直筒、家庭健身房；文字同步改成「自己留浅灰那条、在家锻炼穿」，仍 3 句 35 词 | $0.02775 |',
        '| review-03 配色写 army green（事实库无此色），review-02 写 khaki | 03 重生成 Dark gray + Light gray 平铺；02 不重出，按 CEO 口径把 khaki 定为 Apricot（事实库 `:53`） | $0.02775 |',
        '| 全部 6 个 JSON 的 fact_basis 只写「黑/浅灰/杏色/藏青」这类泛称 | 改成逐条写事实库行号 + 原名，新增字段 `colorway_fact_ref` | $0 |',
        '', '返工新增花费 **$0.083250**（3 张）+ **$0.027750**（05 第二版）= **$0.111000**；加上首轮 $0.249750，本组 6 张图累计 **$0.360750**，均在本轮 $0.2 追加预算内（首轮与新追加分开计）。',
        '', '逐张读图证词见 §4.7。', '',
        '## 4.7 逐张读图证词（1024×1024 成品，含 100% 局部放大复核）', '']
for n, name, typ, color, wc, dst, prompt, req in made:
    add.append('- `review-%02d`：%s' % (n, VERDICT[n]))
add += ['', '100% 局部放大图：`_stage/zoom-v2-a.jpg`（01 抽绳/裤脚、01 鞋与杯子、02 遥控器/充电线、02 腰头、04 持手机的手、04 裤脚与袜）、`_stage/zoom-rework.png`（05 旧版左手、05 裤脚与鞋、06 左手、06 抽绳）。', '']
txt = txt[:start] + '\n'.join(add) + '\n' + txt[end:]
open(md, 'w', encoding='utf-8').write(txt)
print('md updated')

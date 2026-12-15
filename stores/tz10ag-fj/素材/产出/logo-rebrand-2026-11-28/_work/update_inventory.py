# -*- coding: utf-8 -*-
import os, csv
BASE = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28'
p = os.path.join(BASE, 'inventory.csv')
with open(p, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))
hdr, body = rows[0], rows[1:]
# 幂等：若已添加过 3 列，先剥掉
while hdr and hdr[-1] in ('状态', '替换位置', '输出文件'):
    hdr = hdr[:-1]
    body = [r[:len(hdr)] for r in body]
print('HEADER', hdr)
I_LOCAL = hdr.index('本地文件')
I_SRC = hdr.index('来源')
I_NO = hdr.index('序号')
print('local col', I_LOCAL, 'n', len(body), 'c', len(hdr))

M = {
 'motor-scent-1.png': ('final/motor-scent/gallery/motor-scent-gallery-2.png', '整幅重绘为纯白底 GLOMYX 字标卡；原 hljssy 字标与副标 GREAT DEALS • BETTER LIVING 全部去掉，不加新 tagline', '已重绘'),
 'motor-scent-2.png': ('final/motor-scent/gallery/motor-scent-gallery-3.png', '整幅重绘为浅暖灰 #F2F2EF 底 GLOMYX 字标卡；同上，无副标', '已重绘'),
 'desc-01-motor-scent-f1.webp': ('final/motor-scent/desc/motor-scent-desc-01.png', '原尾翼 ORACLE → GLOMYX；同时去掉 Mobil 1 端板、Coca-Cola 侧箱、Red Bull 鼻锥涂装、Pirelli 胎侧字；车漆改为中性灰银 livery', '已重绘'),
 'desc-02-motor-scent-gt3-_1_.webp': ('final/motor-scent/desc/motor-scent-desc-02.png', '尾灯条上 PORSCHE → GLOMYX', '已重绘'),
 'desc-03-motor-scent-f1-v2.webp': ('final/motor-scent/desc/motor-scent-desc-03.png', '原尾翼车队涂装/字标 → GLOMYX（CEO 已 1:1 过审的样张 A，原样复用）', '已重绘'),
 'desc-04-motor-scent-rev2-gt3-v2.webp': ('final/motor-scent/desc/motor-scent-desc-04.png', '尾灯条上 PORSCHE → GLOMYX', '已重绘'),
 'desc-06-motor-scent-rev4-raptor-v2.webp': ('final/motor-scent/desc/motor-scent-desc-06.png', '尾门 FORD → GLOMYX', '已重绘'),
 'desc-09-motor-scent-rev8-hellcat-v2.webp': ('final/motor-scent/desc/motor-scent-desc-09.png', '尾板 DODGE → GLOMYX；去掉 SRT 尾翼标、Hellcat 蜂标与车牌蜂标', '已重绘'),
 'a3e9072763174509ae2ccee6fc431cb1.png': ('final/camera/glomyx-camera-whitecard.png', '白底 buvoraq 字标 → GLOMYX 主版（深墨字 #101418 ＋ O 位 #FFB84D 金光晕）', '已重绘'),
 'c591457a2efd48528c5d71a489b38bd1.png': ('final/camera/glomyx-camera-darkcard.png', '黑底 buvoraq 字标 → GLOMYX 反白字 ＋ O 位金光晕', '已重绘'),
 '848d78f52b2343afad0cd419131b3da5.png': ('—', '不重绘：Shoplazza 平台绿袋标，CEO 2026-11-28 决定弃用；该位置用已有 3 张产品图之一补', '弃用'),
}

out, hits = [], 0
for r in body:
    local = r[I_LOCAL].strip()
    base = local.split('/')[-1].split('\\')[-1]
    src = r[I_SRC].strip()
    no = r[I_NO].strip()
    if base in M:
        o, note, st = M[base]
        hits += 1
    else:
        o, note = '—', '—'
        if src == 'description' and no in ('5', '7', '8'):
            st = '未纳入本批（只有图形标，非文字标）'
        elif src == 'source-rejected':
            st = '保持原图'
        else:
            st = '保持原图（已确认干净）'
    out.append(r + [o, note, st])

with open(p, 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f)
    w.writerow(hdr + ['输出文件', '替换位置', '状态'])
    w.writerows(out)
print('MAPPED', hits, 'of', len(body))
for r in out:
    print(r[I_SRC], r[I_NO], r[I_LOCAL].split('/')[-1], '->', r[-3], '|', r[-1])

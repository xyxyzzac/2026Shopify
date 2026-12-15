# -*- coding: utf-8 -*-
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

BASE = r"stores/tz10ag-fj/data/spu-2026-11-28"
rows = json.load(open(os.path.join(BASE, "smartlight-SPU-2026-11-28.json"), encoding="utf-8"))
by = {r["handle"]: r for r in rows}

BALCONY = [
    "brightmas-smart-balcony-lights",
    "brightmas-smart-balcony-lights-1",
    "glomyx-e2-84-a2-smart-animated-christmas-balcony-lights",
    "festilume-e2-84-a2-smart-animated-christmas-balcony-lights",
    "glomyx-e2-84-a2-christmas-light",
    "smart-animated-christmas-balcony-lights-1",
    "glomyx-app-controlled-led-christmas-curtain-lights",
    "led",
]
GROUPS = {
    "智能阳台灯（Brightmas / E2-84-A2 同款）": BALCONY,
    "400 灯帘幕灯（CUR400 同款）": ["cortina-led-navidena-400-luces", "luces-navidad"],
    "DIY 像素灯帘": ["diy-led-pixel-curtain-lights"],
    "echosari 智能灯帘": ["echosari-smart-curtain-lights-with-app-control", "echosari-smart-curtain-lights-800-rgbic-led"],
    "Glomyx 灯帘（amberloom 15 变体）": ["amberloom-curtain"],
    "300 LED 铜线灯帘": ["multiple-colors300leds-fairy-curtain-lights-silver-copper-wire"],
}

HEAD = PatternFill("solid", fgColor="1F3864")
SUB = PatternFill("solid", fgColor="D9E2F3")
WARN = PatternFill("solid", fgColor="FCE4D6")
THIN = Border(*[Side(style="thin", color="BFBFBF")] * 4)

wb = Workbook()

def style_header(ws, row=1):
    for c in ws[row]:
        c.fill = HEAD
        c.font = Font(color="FFFFFF", bold=True, size=10)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    ws.freeze_panes = ws.cell(row=row + 1, column=1).coordinate

def widths(ws, spec):
    for i, w in enumerate(spec, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

# ---------- Sheet 1 ----------
ws1 = wb.active
ws1.title = "阳台灯SPU"
ws1["A1"] = "Glomyx 智能阳台灯 — 全部 SPU（listing）"
ws1["A1"].font = Font(bold=True, size=13, color="1F3864")
ws1["A2"] = "数据源 Shopify Admin API ｜ 导出 2026-11-28 ｜ 同一款在站上有 8 条 listing，主图各不相同，价格从 €26,00 到 €59,95 不等"
ws1["A2"].font = Font(size=9, color="808080")

hdr = ["#", "标题", "Handle（后台商品链接尾段）", "售价 EUR", "划线价 EUR", "变体数", "库存合计", "SKU", "创建日", "主图文件", "备注"]
ws1.append([])
ws1.append(hdr)
r0 = 4
for i, h in enumerate(BALCONY, start=1):
    r = by.get(h)
    if not r:
        ws1.append([i, "（未找到）", h, "", "", "", "", "", "", "", ""])
        continue
    note = "🚫 主图带 BDZUML" if "BDZUML" in (r["imgFile"] or "").upper() else ""
    if h == "brightmas-smart-balcony-lights":
        note = (note + " ｜ 当前在改的这条").strip(" ｜")
    ws1.append([i, r["title"], h, r["price"], r["compareAt"], r["variants"], r["inv"],
                r["sku"] if r["skuCount"] else "（空）", r["createdAt"], r["imgFile"], note])
style_header(ws1, r0)
widths(ws1, [4, 42, 46, 22, 18, 8, 10, 30, 12, 44, 24])
for row in ws1.iter_rows(min_row=r0 + 1, max_row=ws1.max_row):
    for c in row:
        c.border = THIN
        c.alignment = Alignment(vertical="top", wrap_text=c.column in (2, 3, 8, 10, 11))
    if "BDZUML" in str(row[10].value):
        for c in row:
            c.fill = WARN
ws1.auto_filter.ref = f"A{r0}:K{ws1.max_row}"

# ---------- Sheet 2 ----------
ws2 = wb.create_sheet("全部灯类29条")
ws2["A1"] = "Glomyx 全站灯饰类 listing（29 条）"
ws2["A1"].font = Font(bold=True, size=13, color="1F3864")
ws2["A2"] = "口径：标题命中灯类关键词的在架商品，剔除轻量衣物 / 淋浴头 / 发光剑 / 扫地机等误命中"
ws2["A2"].font = Font(size=9, color="808080")
hdr2 = ["#", "同款归并", "标题", "Handle", "售价", "划线价", "变体", "库存", "SKU", "主图"]
ws2.append([])
ws2.append(hdr2)
grp_of = {}
for g, hs in GROUPS.items():
    for h in hs:
        grp_of[h] = g
for i, r in enumerate(rows, start=1):
    ws2.append([i, grp_of.get(r["handle"], "独立款"), r["title"], r["handle"], r["price"], r["compareAt"],
                r["variants"], r["inv"], r["sku"] if r["skuCount"] else "（空）", r["imgFile"]])
style_header(ws2, 3)
widths(ws2, [4, 34, 44, 44, 24, 18, 8, 10, 26, 44])
for row in ws2.iter_rows(min_row=4, max_row=ws2.max_row):
    for c in row:
        c.border = THIN
        c.alignment = Alignment(vertical="top", wrap_text=c.column in (2, 3, 4, 9, 10))
ws2.auto_filter.ref = f"A3:J{ws2.max_row}"

# ---------- Sheet 3 ----------
ws3 = wb.create_sheet("同款归并")
ws3["A1"] = "同款归并：哪些 listing 其实是同一款"
ws3["A1"].font = Font(bold=True, size=13, color="1F3864")
hdr3 = ["#", "同款", "listing 数", "涉及 Handle", "价格区间 EUR", "判断依据"]
ws3.append([])
ws3.append(hdr3)
multi = [(g, hs) for g, hs in GROUPS.items() if len(hs) > 1]
single = [r for r in rows if r["handle"] not in grp_of]
n = 0
for g, hs in multi:
    n += 1
    present = [h for h in hs if h in by]
    prices = []
    for h in present:
        for p in by[h]["price"].split(" / "):
            try:
                prices.append(float(p))
            except ValueError:
                pass
    rng = f"€{min(prices):.2f} – €{max(prices):.2f}" if prices else "-"
    basis = {
        "智能阳台灯（Brightmas / E2-84-A2 同款）": "同款灯带 + 同款 App，8 条 listing 标题/品牌名不同、主图各不相同",
        "400 灯帘幕灯（CUR400 同款）": "同 SKU 前缀 CUR400，同主图系列",
        "echosari 智能灯帘": "同一品牌同系列，1 条 400 LED / 1 条 800 RGBIC",
    }.get(g, "同系列")
    ws3.append([n, g, len(present), " / ".join(present), rng, basis])
for r in single:
    n += 1
    ws3.append([n, r["title"], 1, r["handle"], "€" + r["price"].replace(" / ", " – €"), "独立款，仅 1 条"])
style_header(ws3, 3)
widths(ws3, [4, 46, 10, 120, 24, 60])
for row in ws3.iter_rows(min_row=4, max_row=ws3.max_row):
    for c in row:
        c.border = THIN
        c.alignment = Alignment(vertical="top", wrap_text=True)

out = os.path.join(BASE, "Glomyx-智能灯-SPU清单-2026-11-28.xlsx")
wb.save(out)
print("SAVED " + os.path.abspath(out))
print("BALCONY_ROWS=" + str(len(BALCONY)) + " ALL_ROWS=" + str(len(rows)))

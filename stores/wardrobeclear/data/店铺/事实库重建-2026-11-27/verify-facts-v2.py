# -*- coding: utf-8 -*-
"""回读校验：把写好的事实库 md 解析回来，跟线上 JSON 逐项比。"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "product-4pack-v2.json")
MD = os.path.normpath(os.path.join(HERE, "..", "..", "..", "产品事实库",
    "fall-winter-ultra-soft-wide-leg-breathable-pocket-gym-running-athletic-sweatpants.md"))

d = json.load(open(SRC, encoding="utf-8"))
md = open(MD, encoding="utf-8").read()
lines = md.split("\n")

def section(title):
    out, on = [], False
    for ln in lines:
        if ln.startswith("## ") and title in ln:
            on = True; continue
        if on and ln.startswith("## "):
            break
        if on: out.append(ln)
    return out

def table_rows(title):
    rows = [ln for ln in section(title) if ln.startswith("|") and not re.match(r"^\|\s*-", ln)]
    return [r for r in rows[1:]]  # 去掉表头

color_rows = table_rows("23 个颜色值")
img_rows = table_rows("28 张图片")
checks = []

def chk(name, got, want, note=""):
    checks.append((name, got, want, "OK" if got == want else "MISMATCH", note))

chk("变体数", d["variants_count"], 207)
chk("颜色数（JSON）", d["colors_count"], 23)
chk("尺码数", d["sizes_count"], 9)
chk("图片数（JSON）", d["images_count"], 28)
chk("md 颜色表行数", len(color_rows), 23)
chk("md 图片表行数", len(img_rows), 28)
chk("md 提到 207 变体", "**207**" in md, True)
chk("md 提到 23 色", "**23**" in md, True)
chk("价格 19.99 出现", "$19.99" in md or "19.99 USD" in md, True)
chk("价位档数", len(d["price_tiers"]), 1)
chk("价位定稿（全店统一）", ("全店统一" in md) and ("作废" in md), True)
chk("豹纹 4 条口径", "4 条同色豹纹" in md, True)
chk("禁说 2-pack", "可选 2-pack" in md, True)
chk("颜色值全部入表", sum(1 for c in d["colors"] if "`%s`" % c["name"] in md) == 23, True)
chk("图片文件名全部入表", sum(1 for im in d["images"] if im["file"] in md) == 28, True)

w = max(len(c[0]) for c in checks)
print(f"{'字段'.ljust(w)}  文件/解析  线上  判定")
for name, got, want, verdict, note in checks:
    print(f"{name.ljust(w)}  {str(got)[:28].ljust(9)}  {str(want)[:9].ljust(4)}  {verdict}")
bad = [c for c in checks if c[3] != "OK"]
print()
print("SUMMARY total=%d ok=%d bad=%d" % (len(checks), len(checks) - len(bad), len(bad)))

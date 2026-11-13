"""对副本主题 #189961601257 做 5 处改动，生成 themeFilesUpsert 变量文件。"""
import json
import re
import pathlib

B = pathlib.Path(r"data\店铺\fix\v2")
THEME = "gid://shopify/OnlineStoreTheme/189961601257"

raw = (B / "theme_files_now.json").read_text(encoding="utf-8", errors="replace")
m = re.search(r'\{\s*"data"', raw)
nodes = json.loads(raw[m.start():])["data"]["theme"]["files"]["nodes"]
files = {n["filename"]: n["body"]["content"] for n in nodes}


def load_json_file(text):
    """Shopify 模板 JSON 文件带 /* ... */ 头注释，拆开后严格解析。"""
    m2 = re.match(r"\s*(/\*.*?\*/)", text, re.S)
    head = m2.group(1) if m2 else ""
    body = text[m2.end():] if m2 else text
    return head, json.loads(body)


head_header, header = load_json_file(files["sections/header-group.json"])
head_index, index = load_json_file(files["templates/index.json"])
head_product, product = load_json_file(files["templates/product.json"])

changes = []


def setkey(settings, key, new, note):
    cur = settings.get(key)
    if cur != new:
        settings[key] = new
        changes.append((note, cur, new))


# 1 / 2 公告栏
ab = header["sections"]["announcement_bar_eyVba7"]["blocks"]
setkey(ab["announcement_6cA3VC"]["settings"], "text",
       "&nbsp;Hassle-free refunds within 30 days", "announcement block1")
setkey(ab["announcement_9LAmMD"]["settings"], "text",
       "&nbsp;Free standard shipping over $30 to US, CA, UK & EU", "announcement block2")

# 3 首页图标条（block 嵌套在 icon_block 内）
setkey(index["sections"]["icon_box_dcE8bR"]["blocks"]["icon_block_gJHV7C"]["blocks"]["text_bHiXMW"]["settings"],
       "text", "<p>Free standard shipping over $30</p>", "index icon_box")

# 4 / 5 PDP
blocks = product["sections"]["main-product"]["blocks"]["group_product_rjwCiM"]["blocks"]
assert "custom_liquid_WpKrUN" in blocks, "PDP custom_liquid_WpKrUN 未找到"

liq = blocks["custom_liquid_WpKrUN"]["settings"]["liquid"]
new_liq = (liq.replace("5900", "3000")
              .replace("away from free shipping", "away from free standard shipping")
              .replace("You've unlocked free shipping!", "You've unlocked free standard shipping!")
              .replace("Free shipping on orders over $59!", "Free standard shipping on orders over $30!")
              .replace("Congratulations! You've qualified for free shipping!",
                       "Congratulations! You've qualified for free standard shipping!"))
setkey(blocks["custom_liquid_WpKrUN"]["settings"], "liquid", new_liq, "PDP progress bar ($59 -> $30)")

dr = blocks["delivery_return_jwgTaG"]["settings"]
setkey(dr, "content_devivery",
       "<p>Estimated delivery: <strong>10\u201317 business days</strong> (US), "
       "<strong>12\u201320</strong> (Canada), <strong>8\u201312</strong> (UK), "
       "<strong>9\u201317</strong> (EU).</p>", "PDP delivery time")
setkey(dr, "content_return",
       "<p>Refund within <strong>30 days</strong> of delivery \u2014 no need to ship anything back. "
       "Duties and import taxes are covered by us.</p>", "PDP duties/return")

payload = [
    {"filename": "sections/header-group.json",
     "body": {"type": "TEXT", "value": head_header + json.dumps(header, ensure_ascii=False, indent=2)}},
    {"filename": "templates/index.json",
     "body": {"type": "TEXT", "value": head_index + json.dumps(index, ensure_ascii=False, indent=2)}},
    {"filename": "templates/product.json",
     "body": {"type": "TEXT", "value": head_product + json.dumps(product, ensure_ascii=False, indent=2)}},
]

(B / "vars_theme_upsert.json").write_text(
    json.dumps({"themeId": THEME, "files": payload}, ensure_ascii=False), encoding="utf-8")

print(f"changes applied: {len(changes)}")
for note, old, new in changes:
    o = str(old)[:100].replace("\n", "\\n")
    n = str(new)[:100].replace("\n", "\\n")
    print(f"  [{note}]\n    - {o}\n    + {n}")
print("payload size:", (B / "vars_theme_upsert.json").stat().st_size)

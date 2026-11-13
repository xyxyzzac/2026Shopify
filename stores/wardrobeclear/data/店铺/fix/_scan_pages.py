import json, re, html, sys

P = r"data\店铺\fix\_live_pages_check.json"
raw = open(P, encoding="utf-8", errors="replace").read()
print("RAW HEAD:", repr(raw[:120]))
print("LEN:", len(raw))

m = re.search(r'\{\s*"data"', raw)
if not m:
    print("no json marker")
    sys.exit(1)
s = m.start()
print("JSON START AT", s, repr(raw[s:s+60]))

try:
    d = json.loads(raw[s:].strip())
except Exception as e:
    print("PARSE FAIL:", e)
    sys.exit(1)

nodes = d["data"]["pages"]["nodes"]
for n in nodes:
    b = n["body"] or ""
    if n["handle"] != "terms-of-service":
        print(f'{n["handle"]}: len={len(b)} published={n["isPublished"]}')
        continue
    print(f'{n["handle"]}: len={len(b)} published={n["isPublished"]}')
    t = re.sub(r"<[^>]+>", " ", b)
    t = html.unescape(t)
    t = re.sub(r"\s+", " ", t).strip()
    for kw in ["Return", "Refund", "PayPal", "USD", "Company", "Shipping"]:
        for mm in re.finditer(kw, t):
            a = max(0, mm.start() - 150)
            print("\n>>>", kw, "\n", t[a:mm.start() + 320])

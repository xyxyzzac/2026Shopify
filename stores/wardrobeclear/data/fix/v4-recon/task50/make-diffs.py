import difflib, os, json
root = r"C:\Users\zachary.liu\Desktop\6\2026shopify"
out = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task50"
files = ["stores/wardrobeclear/产品事实库/_全局事实.md","stores/wardrobeclear/HANDOFF.md","STORES.md","stores/wardrobeclear/data/售后/templates/00-模板使用说明.md","stores/wardrobeclear/data/售后/templates/01-物流查询与催单.md","stores/wardrobeclear/data/售后/退货退款-口径.md","stores/wardrobeclear/报告/售后/SOP.md","stores/wardrobeclear/prompts/1-店铺运营.md"]
summary = []
for rel in files:
    before = os.path.join(out, "before", rel.replace("/", "__").replace("\\","__"))
    # before filename built as rel with / or \ replaced by __
    bpath = os.path.join(out, "before", rel.replace("/", "__"))
    apath = os.path.join(root, rel)
    if not os.path.exists(bpath):
        # try backslash variant
        bpath = os.path.join(out, "before", rel.replace("/", "\\"))
        bpath = bpath.replace("\\", "__")
    a = open(bpath, encoding="utf-8").read().splitlines()
    b = open(apath, encoding="utf-8").read().splitlines()
    d = list(difflib.unified_diff(a, b, fromfile=rel+" (before)", tofile=rel+" (after)", lineterm=""))
    name = rel.replace("/", "__").replace("\\", "__") + ".diff"
    open(os.path.join(out, "diffs", name), "w", encoding="utf-8").write("\n".join(d)+"\n")
    summary.append({"file": rel, "diffLines": len(d)})
print(json.dumps(summary, ensure_ascii=False, indent=1))

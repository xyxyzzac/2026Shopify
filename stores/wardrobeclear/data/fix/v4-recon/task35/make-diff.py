import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task35"
pairs = [("before-terms.html","after-terms.html","terms-of-service"),
         ("before-shipping-policy.html","after-shipping-policy.html","shipping-policy"),
         ("before-sections__footer-group.json","after-sections__footer-group.json","footer-group.json"),
         ("before-templates__product.json","after-templates__product.json","product.json"),
         ("before-templates__cart.json","after-templates__cart.json","cart.json"),
         ("before-templates__index.json","after-templates__index.json","index.json")]
for a,b,label in pairs:
    al = open(base + "/" + a, encoding="utf-8").read().splitlines()
    bl = open(base + "/" + b, encoding="utf-8").read().splitlines()
    outd = "\n".join(difflib.unified_diff(al, bl, fromfile=label+" (before)", tofile=label+" (after)", lineterm=""))
    open(base + "/diff-" + label + ".diff", "w", encoding="utf-8").write(outd + "\n")
    print(label, "diff lines:", len(outd.splitlines()))

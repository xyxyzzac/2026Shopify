import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task33"
pairs = [("readback-shipping-policy.html","v3-after-shipping-policy.html","shipping-policy"),
         ("readback-faq.html","v3-after-faq.html","faq"),
         ("copy-sections__top-bar.liquid","after-sections__top-bar.liquid","top-bar.liquid"),
         ("copy-sections__footer.liquid","after-sections__footer.liquid","footer.liquid"),
         ("copy-sections__header-menu-bottom.liquid","after-sections__header-menu-bottom.liquid","header-menu-bottom.liquid"),
         ("copy-snippets__menu_mobile.liquid","after-snippets__menu_mobile.liquid","menu_mobile.liquid"),
         ("copy-snippets__system-bottom.liquid","after-snippets__system-bottom.liquid","system-bottom.liquid"),
         ("copy-sections__header-group.json","after-sections__header-group.json","header-group.json")]
for a,b,label in pairs:
    al = open(base + "/" + a, encoding="utf-8").read().splitlines()
    bl = open(base + "/" + b, encoding="utf-8").read().splitlines()
    outd = "\n".join(difflib.unified_diff(al, bl, fromfile=label+" (before)", tofile=label+" (after)", lineterm=""))
    open(base + "/v3-diff-" + label + ".diff", "w", encoding="utf-8").write(outd + "\n")
    print(label, "diff lines:", len(outd.splitlines()))

import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task33"
pairs = [("before-snippets__hdt_currency.liquid","after-snippets__hdt_currency.liquid","hdt_currency.liquid"),
         ("before-snippets__popover-currencies.liquid","after-snippets__popover-currencies.liquid","popover-currencies.liquid")]
for a,b,label in pairs:
    al = open(base + "/" + a, encoding="utf-8").read().splitlines()
    bl = open(base + "/" + b, encoding="utf-8").read().splitlines()
    outd = "\n".join(difflib.unified_diff(al, bl, fromfile="copy-before/"+label, tofile="copy-after/"+label, lineterm=""))
    open(base + "/theme-diff-" + label + ".diff", "w", encoding="utf-8").write(outd + "\n")
    print(label, "diff lines:", len(outd.splitlines()))

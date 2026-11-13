import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task28"
pairs = [("before/return-policy.html","after/return-policy.html","return-policy"),
         ("before/shipping-policy.html","after/shipping-policy.html","shipping-policy"),
         ("before/faq.html","after/faq.html","faq"),
         ("before/terms-of-service.html","after/terms-of-service.html","terms-of-service")]
for a,b,label in pairs:
    al = open(base + "/" + a, encoding="utf-8").read().splitlines()
    bl = open(base + "/" + b, encoding="utf-8").read().splitlines()
    out = "\n".join(difflib.unified_diff(al, bl, fromfile=label+" (before)", tofile=label+" (after)", lineterm=""))
    open(base + "/after/" + label + ".diff", "w", encoding="utf-8").write(out + "\n")
    print(label, "diff bytes:", len(out.encode("utf-8")), "lines:", len(out.splitlines()))

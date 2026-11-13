import difflib, io, sys
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task18"
def ud(a, b, label):
    al = open(base + "\\" + a, encoding="utf-8").read().splitlines()
    bl = open(base + "\\" + b, encoding="utf-8").read().splitlines()
    out = list(difflib.unified_diff(al, bl, fromfile=label + " (before)", tofile=label + " (after)", lineterm=""))
    return "\n".join(out)
sp = ud("before-shipping-policy.html", "after-shipping-policy.html", "shipping-policy")
faq = ud("before-faq.html", "after-faq.html", "faq")
open(base + "\\shipping-policy.diff", "w", encoding="utf-8").write(sp + "\n")
open(base + "\\faq.diff", "w", encoding="utf-8").write(faq + "\n")
print("=== shipping-policy.diff ===")
print(sp)
print("\n=== faq.diff ===")
print(faq)

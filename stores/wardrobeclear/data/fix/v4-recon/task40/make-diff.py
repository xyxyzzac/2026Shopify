import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task40"
a = open(base + "/before-TERMS_OF_SERVICE.html", encoding="utf-8").read().splitlines()
b = open(base + "/after-TERMS_OF_SERVICE.html", encoding="utf-8").read().splitlines()
out = "\n".join(difflib.unified_diff(a, b, fromfile="shopPolicy TERMS_OF_SERVICE (before)", tofile="shopPolicy TERMS_OF_SERVICE (after)", lineterm=""))
open(base + "/diff-TERMS_OF_SERVICE.diff", "w", encoding="utf-8").write(out + "\n")
print("diff lines:", len(out.splitlines()))

import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task41"
a = open(base + "/before-terms.html", encoding="utf-8").read().splitlines()
b = open(base + "/after-terms.html", encoding="utf-8").read().splitlines()
out = "\n".join(difflib.unified_diff(a, b, fromfile="terms-of-service (before)", tofile="terms-of-service (after)", lineterm=""))
open(base + "/diff-terms.html.diff", "w", encoding="utf-8").write(out + "\n")
print("terms diff lines:", len(out.splitlines()))

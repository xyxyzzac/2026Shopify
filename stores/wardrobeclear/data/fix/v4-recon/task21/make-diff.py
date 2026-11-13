import difflib
base = r"C:\Users\zachary.liu\Desktop\6\2026shopify\stores\wardrobeclear\data\fix\v4-recon\task21"
a = open(base + "\\before-footer-group.json", encoding="utf-8").read().splitlines()
b = open(base + "\\after-footer-group.json", encoding="utf-8").read().splitlines()
out = "\n".join(difflib.unified_diff(a, b, fromfile="MAIN copyright-2026-11-10 (before)", tofile="company-copyright-2026-11-10 (after)", lineterm=""))
open(base + "\\footer-group.diff", "w", encoding="utf-8").write(out + "\n")
print("diff lines:", len(out.splitlines()))
print(out)

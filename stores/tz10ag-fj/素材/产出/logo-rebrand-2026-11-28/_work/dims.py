import sys, os, json
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
W = r'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\素材\产出\logo-rebrand-2026-11-28\_work'
targets = [
    W + r'\src\motor-scent-desc\desc-03-motor-scent-rev1-f1-v2.webp',
    W + r'\src\camera\c591457a2efd48528c5d71a489b38bd1.png',
    W + r'\src\camera\a3e9072763174509ae2ccee6fc431cb1.png',
    W + r'\src\camera\848d78f52b2343afad0cd419131b3da5.png',
]
for t in targets:
    im = Image.open(t)
    print(os.path.basename(t), im.size, im.mode, im.format)

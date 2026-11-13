# -*- coding: utf-8 -*-
import glob, os
from docx import Document
files = glob.glob(r"C:\Users\zachary.liu\Desktop\6\2026shopify\2026-11-14-*.docx")
print("FILES:", [os.path.basename(f) for f in files])
d = Document(files[0])
print("paras:", len(d.paragraphs), "tables:", len(d.tables))
for p in d.paragraphs[:6]:
    if p.text.strip(): print("P:", p.text[:80])
t = d.tables[1]
print("TABLE1 rows:", len(t.rows), "cols:", len(t.columns))
print("row0:", " | ".join(c.text for c in t.rows[0].cells))
print("row1:", " | ".join(c.text for c in t.rows[1].cells))
# check font on a run
r = d.paragraphs[0].runs[0]
print("font:", r.font.name, r.font.size)

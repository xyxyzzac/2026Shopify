
import os, re, sys
from lxml import html as lh

d = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12'
for f in sorted(os.listdir(d)):
    if not f.endswith('.html'):
        continue
    p = os.path.join(d, f)
    with open(p, 'rb') as fh:
        raw = fh.read()
    doc = lh.fromstring(raw)
    for bad in doc.xpath('//script|//style|//noscript|//svg|//nav|//header|//footer'):
        bad.getparent().remove(bad)
    # main content: prefer .op-page or main
    nodes = doc.xpath('//*[contains(@class,"op-page")]')
    if not nodes:
        nodes = doc.xpath('//main')
    if not nodes:
        nodes = doc.xpath('//body')
    txt = []
    for n in nodes:
        t = n.text_content()
        txt.append(t)
    s = '\n'.join(txt)
    s = s.replace('\xa0', ' ')
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r'\n\s*\n+', '\n', s)
    out = os.path.join(d, f[:-5] + '.txt')
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write(s.strip())
    print(f, '->', len(s.strip()), 'chars')

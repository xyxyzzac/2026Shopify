
import re
from lxml import html as lh
p = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage.html'
doc = lh.fromstring(open(p,'rb').read())
for bad in doc.xpath('//script|//style|//noscript|//svg'):
    bad.getparent().remove(bad)
t = doc.text_content().replace('\xa0',' ')
t = re.sub(r'\s+',' ', t)
# sentences containing ship / € / delivery
for m in re.finditer(r'[^.]{0,120}(?:[Ss]hipping|[Ss]hip|[Dd]elivery|€\s?\d+)[^.]{0,120}', t):
    s = m.group(0).strip()
    if len(s) > 10:
        print('-', s[:240])

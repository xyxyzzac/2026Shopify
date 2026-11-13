
import re
from lxml import html as lh
p = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage.html'
raw = open(p,'rb').read()
doc = lh.fromstring(raw)
for bad in doc.xpath('//script|//style|//noscript|//svg'):
    bad.getparent().remove(bad)
t = doc.text_content().replace('\xa0',' ')
t = re.sub(r'\s+',' ', t)
print('textlen', len(t))
for kw in ['Free','free','shipping','Shipping','delivery','29','3.99','announcement','Announcement']:
    i = t.find(kw)
    print(kw, '->', i, '|', t[max(0,i-80):i+120].strip() if i>=0 else '')
print('--- raw markers ---')
s = raw.decode('utf-8','ignore')
for kw in ['announcement','Free shipping','€29','29.00','3.99','70+']:
    print(kw, s.count(kw))
i = s.find('announcement')
print(re.sub(r'\s+',' ', s[i-200:i+800]) if i>0 else 'no announcement marker')

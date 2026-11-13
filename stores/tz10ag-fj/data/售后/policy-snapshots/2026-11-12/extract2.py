
import os, re
from lxml import html as lh
d = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12'
for name in ['plan-shipping','plan-return','plan-contact']:
    p = os.path.join(d, name + '.html')
    raw = open(p,'rb').read()
    doc = lh.fromstring(raw)
    for bad in doc.xpath('//script|//style|//noscript|//svg|//nav|//header|//footer'):
        bad.getparent().remove(bad)
    nodes = doc.xpath('//*[contains(@class,"op-page")]') or doc.xpath('//main') or doc.xpath('//body')
    s = '\n'.join(n.text_content() for n in nodes).replace('\xa0',' ')
    s = re.sub(r'[ \t]+',' ', s); s = re.sub(r'\n\s*\n+','\n', s).strip()
    open(os.path.join(d, name + '.txt'),'w',encoding='utf-8').write(s)
    s_html = raw.decode('utf-8','ignore')
    print(name, 'textchars=', len(s), '| UnitedStatesInHtml=', s_html.count('United States'), '| Canada=', s_html.count('Canada'), '| 3.99=', s_html.count('3.99'))


import re
p = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage.html'
s = open(p,'rb').read().decode('utf-8','ignore')
for kw in ['announcement','Free shipping','free-shipping','70+','29.00','3.99','shipping-bar','marquee']:
    print(kw, s.count(kw))
print('---- announcement region ----')
for m in re.finditer(r'announcement', s):
    print(re.sub(r'\s+',' ', s[m.start()-150:m.start()+500])[:600])
    print('....')

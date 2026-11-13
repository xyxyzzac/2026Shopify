
import re, io
p = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage.html'
s = open(p,'rb').read().decode('utf-8','ignore')
i = s.find('Free shipping on orders over')
chunk = re.sub(r'<[^>]+>', ' ', s[i:i+400])
chunk = re.sub(r'\s+', ' ', chunk).strip()
out = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage-announce.txt'
with open(out, 'w', encoding='utf-8') as f:
    f.write(chunk + '\n\ncount hidden: ' + str(s.count('hdt-announcement-hidden')) + '\n')
print('ok', len(chunk))

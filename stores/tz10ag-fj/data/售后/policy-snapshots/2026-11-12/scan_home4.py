
import re
p = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12/homepage.html'
s = open(p,'rb').read().decode('utf-8','ignore')
i = s.find('Free shipping on orders over')
print(repr(s[i:i+200]))
print('hidden classes:', s.count('hdt-announcement-hidden'))

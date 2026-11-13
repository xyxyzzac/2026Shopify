
import os, re, json
d = r'stores/tz10ag-fj/data/售后/policy-snapshots/2026-11-12'
keys = ['United States', 'United Kingdom', 'Switzerland', 'Norway', 'Canada', '10\u201315', '10\u201317', '3\u20135', 'EU 27', 'European Union', 'Last updated', 'Business days']
for f in ['shipping-delivery.html', 'policies-shipping.html', 'return-policy.html', 'terms-of-service.html']:
    p = os.path.join(d, f)
    s = open(p, encoding='utf-8', errors='ignore').read()
    print('==', f, len(s))
    for k in keys:
        n = s.count(k)
        if n:
            print('   ', repr(k), n)

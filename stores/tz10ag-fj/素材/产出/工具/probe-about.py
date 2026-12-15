import urllib.request, re, json, sys

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept-Language': 'en'}


def get(u):
    r = urllib.request.Request(u, headers=UA)
    t = urllib.request.urlopen(r, timeout=45)
    return t.status, t.read()


out = {}
for path in ['/pages/about-us', '/pages/about', '/pages/contact', '/pages/about-us-1']:
    try:
        s, b = get('https://glomyx.com' + path)
        h = b.decode('utf-8', 'ignore')
        imgs = re.findall(r'<img[^>]+src="([^"]+)"', h)
        out[path] = {'status': s, 'bytes': len(b), 'img_count': len(imgs), 'imgs': imgs[:10]}
    except Exception as e:
        out[path] = {'err': repr(e)[:160]}

print(json.dumps(out, ensure_ascii=False, indent=1))

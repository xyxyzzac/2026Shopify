import urllib.request, re, json

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept-Language': 'en'}
r = urllib.request.Request('https://glomyx.com/pages/about-us', headers=UA)
b = urllib.request.urlopen(r, timeout=45).read().decode('utf-8', 'ignore')

# 截出 <main> 区域
m = re.search(r'<main[\s\S]*?</main>', b)
main = m.group(0) if m else ''
body_imgs = re.findall(r'<img[^>]+src="([^"]+)"', main)
# 去掉 svg/图标/logo
content_imgs = [u for u in body_imgs if not re.search(r'payment_icons|/flags/|logo-header', u)]
txt = re.sub(r'<script[\s\S]*?</script>', ' ', main)
txt = re.sub(r'<style[\s\S]*?</style>', ' ', txt)
txt = re.sub(r'<[^>]+>', ' ', txt)
txt = re.sub(r'&nbsp;', ' ', txt)
txt = re.sub(r'\s+', ' ', txt).strip()
heads = re.findall(r'<h([1-3])[^>]*>([\s\S]*?)</h\1>', main)
heads = [(h, re.sub(r'<[^>]+>', '', t).strip()) for h, t in heads]
print(json.dumps({
    'main_bytes': len(main),
    'main_img_total': len(body_imgs),
    'content_imgs': content_imgs,
    'text_len': len(txt),
    'text_head': txt[:600],
    'headings': heads[:20],
}, ensure_ascii=False, indent=1))

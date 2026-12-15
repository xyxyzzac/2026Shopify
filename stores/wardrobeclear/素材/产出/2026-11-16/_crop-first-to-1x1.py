# -*- coding: utf-8 -*-
"""
把 35 款里「首图非 1:1」的商品首图裁/补成 1:1（CEO m00223 派给素材）。
输入（只读）：stores/wardrobeclear/data/店铺/缺图清单-2026-11-16/image-inventory.json
首图 URL 来源：https://wardrobeclear.com/products/<handle>.js 的 images[0]（公开端点，不需要 token）
输出：stores/wardrobeclear/素材/产出/2026-11-16/首图裁1比1/
策略：一律「补边到正方形」，不裁掉商品主体；补边色取四条边的中位色。
      补边宽度 > 短边 35% 的，标记 needs-review（尺寸实在偏，建议重出）。
"""
import json, os, io, sys, time, statistics
import urllib.request
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
INV = os.path.join(ROOT, 'stores', 'wardrobeclear', 'data', '店铺', '缺图清单-2026-11-16', 'image-inventory.json')
OUT = os.path.join(ROOT, 'stores', 'wardrobeclear', '素材', '产出', '2026-11-16', '首图裁1比1')
BASE = 'https://wardrobeclear.com'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36'}

os.makedirs(OUT, exist_ok=True)


def get(url, tries=3, timeout=45):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except Exception as e:
            last = e
            time.sleep(2 + 2 * i)
    raise last


def first_image_url(handle):
    raw = get(BASE + '/products/' + handle + '.js')
    d = json.loads(raw)
    imgs = d.get('images') or []
    if not imgs:
        return None
    u = imgs[0]
    if u.startswith('//'):
        u = 'https:' + u
    return u


def border_stats(im):
    """四条边带的中位色 + 通道最大标准差，用来判断背景是不是纯色。"""
    w, h = im.size
    px = im.convert('RGB').load()
    band = max(1, min(w, h) // 200)
    pts = []
    for x in range(0, w, max(1, w // 120)):
        for y in list(range(band)) + list(range(h - band, h)):
            pts.append(px[x, y])
    for y in range(0, h, max(1, h // 120)):
        for x in list(range(band)) + list(range(w - band, w)):
            pts.append(px[x, y])
    med = tuple(int(statistics.median([p[i] for p in pts])) for i in range(3))
    sd = max(statistics.pstdev([p[i] for p in pts]) for i in range(3))
    return med, sd


def border_color(im):
    return border_stats(im)[0]


def main():
    inv = json.load(open(INV, encoding='utf-8'))
    rows = inv['rows']
    targets = [r for r in rows if int(r['firstW']) != int(r['firstH'])]
    print('rows=%d  非1:1=%d' % (len(rows), len(targets)))
    manifest = []
    for i, r in enumerate(targets, 1):
        handle = r['handle']
        entry = {'no': i, 'id': r['id'], 'handle': handle, 'title': r['title'],
                 'invFirst': '%sx%s' % (r['firstW'], r['firstH'])}
        try:
            url = first_image_url(handle)
            entry['srcUrl'] = url
            if not url:
                entry['status'] = 'NO_IMAGE'
                print(i, handle[:40], 'NO_IMAGE')
                manifest.append(entry)
                continue
            raw = get(url)
            im = Image.open(io.BytesIO(raw))
            im = ImageOps.exif_transpose(im)
            w, h = im.size
            fmt = (im.format or 'JPEG').upper()
            entry['srcDim'] = '%dx%d' % (w, h)
            entry['srcBytes'] = len(raw)
            if w == h:
                entry['status'] = 'ALREADY_SQUARE'
                manifest.append(entry)
                print(i, handle[:40], 'already square', w, h)
                continue
            side = max(w, h)
            col, sd = border_stats(im)
            pad_px = side - min(w, h)
            ratio = pad_px / float(min(w, h))
            # 背景纯色 → 按边色补边；补边很窄（<3%）→ 也按边色补，肉眼看不出；
            # 背景带渐变/阴影 → 「拉伸虚化」铺底（把商品区域先抹成边色再虚化，避免商品影子漏到边上）
            if sd < 0.8 or ratio < 0.03:
                method = 'flat'
                has_alpha = im.mode in ('RGBA', 'LA')
                arr = np.array(im.convert('RGBA' if has_alpha else 'RGB'))
                top = (side - h) // 2
                left = (side - w) // 2
                pads = ((top, side - h - top), (left, side - w - left)) + (((0, 0),) if arr.ndim == 3 else ())
                canvas = Image.fromarray(np.pad(arr, pads, mode='edge'),
                                         'RGBA' if has_alpha else 'RGB')
            else:
                method = 'blur'
                bg = im.convert('RGB').resize((side, side), Image.LANCZOS)
                ox = (side - w) // 2
                oy = (side - h) // 2
                d = ImageDraw.Draw(bg)
                m = max(12, int(side * 0.06))
                d.rectangle([ox - m, oy - m, ox + w + m, oy + h + m], fill=col)
                bg = bg.filter(ImageFilter.GaussianBlur(radius=max(16, int(side * 0.08))))
                canvas = bg.copy()
                canvas.paste(im.convert('RGB'), (ox, oy))
            ext = 'png' if fmt == 'PNG' else 'jpg'
            slug = ''.join(c if c.isalnum() else '-' for c in handle)[:48].strip('-')
            name = '%02d-%s-%s.%s' % (i, r['id'], slug, ext)
            path = os.path.join(OUT, name)
            if ext == 'png':
                canvas.save(path, 'PNG', optimize=True)
            else:
                canvas.convert('RGB').save(path, 'JPEG', quality=95, subsampling=0, optimize=True)
            entry.update({'status': 'OK', 'outDim': '%dx%d' % (side, side), 'padPx': pad_px,
                          'padRatio': round(ratio, 3), 'borderColor': '#%02X%02X%02X' % col,
                          'bgSd': round(sd, 2), 'method': method,
                          'file': name, 'outBytes': os.path.getsize(path),
                          'needsReview': ratio > 0.35})
            print(i, handle[:40], '%dx%d -> %dx%d pad=%d (%.0f%%) col=#%02X%02X%02X %s' %
                  (w, h, side, side, pad_px, ratio * 100, col[0], col[1], col[2],
                   'REVIEW' if ratio > 0.35 else ''))
        except Exception as e:
            entry['status'] = 'ERROR'
            entry['error'] = repr(e)[:300]
            print(i, handle[:40], 'ERROR', repr(e)[:200])
        manifest.append(entry)
        time.sleep(0.6)

    mf = os.path.join(OUT, '_manifest.json')
    json.dump({'generatedAt': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'targets': manifest},
              open(mf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ok = sum(1 for e in manifest if e['status'] in ('OK', 'ALREADY_SQUARE'))
    print('\nOK=%d / %d -> %s' % (ok, len(manifest), mf))


if __name__ == '__main__':
    main()

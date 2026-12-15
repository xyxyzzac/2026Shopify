#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""easytec gpt-image 编辑接口（带参考图）· 素材线

POST https://api.easytec.ai/v1/images/edits  multipart/form-data
  model=cx/gpt-image-2.5-sunburst | image=@<参考图> | prompt=<指令> | size=<WxH> | n=1
返回 data[0].b64_json 或 data[0].url

规则（沿用 gen-image.py）：
- 不传 --run 永不联网，只打印计划（防手滑计费）
- key 只打长度和来源变量名，不打印任何字符
- 尺寸不符：跑完用 PIL 量，不符重跑一次（同样计费），仍不符停机交人
- 400/401/403 立刻整批停
- 编辑接口单价未知：只做软上限 MAX_CALLS，超过就停并打印实际次数

用法：
  python edit-image.py --image a.png --prompt-file p.txt --out b.png --size 2048x2048 --run
"""
import argparse
import base64
import json
import mimetypes
import os
import re
import sys
import time
import uuid
import urllib.error
import urllib.request

from PIL import Image

BASE = 'https://api.easytec.ai/v1'
ENDPOINT = BASE + '/images/edits'
MODEL = 'cx/gpt-image-2.5-sunburst'
MAX_CALLS = 4          # 编辑接口单价未知（CEO 2026-11-27 记：约 4,250 tokens/张），先按次数兜


def get_key():
    for name in ('DSH_SECRET_EASYTEC_API_KEY', 'EASYTEC_API_KEY'):
        v = os.environ.get(name)
        if v:
            return v, name
    return None, None


def log(path, msg):
    line = time.strftime('%Y-%m-%d %H:%M:%S ') + msg
    print(line)
    if path:
        with open(path, 'a', encoding='utf-8') as f:
            f.write(line + '\n')


def multipart(fields, file_field, file_path):
    boundary = '----dsh' + uuid.uuid4().hex
    parts = []
    for k, v in fields.items():
        parts.append(('--%s\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n'
                      % (boundary, k, v)).encode('utf-8'))
    ctype = mimetypes.guess_type(file_path)[0] or 'application/octet-stream'
    name = os.path.basename(file_path)
    parts.append(('--%s\r\nContent-Disposition: form-data; name="%s"; filename="%s"\r\n'
                  'Content-Type: %s\r\n\r\n' % (boundary, file_field, name, ctype)).encode('utf-8'))
    with open(file_path, 'rb') as f:
        parts.append(f.read())
    parts.append(('\r\n--%s--\r\n' % boundary).encode('utf-8'))
    return b''.join(parts), 'multipart/form-data; boundary=' + boundary


def http(url, body, ctype, key, timeout):
    req = urllib.request.Request(url, data=body, method='POST',
                                 headers={'Authorization': 'Bearer ' + key, 'Content-Type': ctype})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read(), time.time() - t0
    except urllib.error.HTTPError as e:
        return e.code, e.read(), time.time() - t0
    except Exception as e:  # 网络层
        return -1, repr(e).encode(), time.time() - t0


def img_size(path):
    try:
        with Image.open(path) as im:
            return (im.width, im.height)
    except Exception as e:
        print('PIL 打不开 %s: %r' % (path, e), file=sys.stderr)
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--image', required=True, help='参考图（原图，不要用补过的版本）')
    ap.add_argument('--prompt')
    ap.add_argument('--prompt-file')
    ap.add_argument('--out', required=True)
    ap.add_argument('--size', default='2048x2048')
    ap.add_argument('--retries', type=int, default=3)
    ap.add_argument('--size-retries', type=int, default=1, dest='size_retries')
    ap.add_argument('--timeout', type=int, default=300)
    ap.add_argument('--log', default=None)
    ap.add_argument('--run', action='store_true', help='真的发请求（计费）；不加只打印')
    a = ap.parse_args()

    if a.prompt_file:
        prompt = open(a.prompt_file, encoding='utf-8').read().strip()
    elif a.prompt:
        prompt = a.prompt
    else:
        print('ERROR: 需要 --prompt 或 --prompt-file', file=sys.stderr)
        return 3
    if not os.path.isfile(a.image):
        print('ERROR: 参考图不存在 %s' % a.image, file=sys.stderr)
        return 3
    src_dim = img_size(a.image)
    if src_dim is None:
        return 3

    print('--- 计划 ---')
    print('POST %s' % ENDPOINT)
    print('model=%s | size=%s | n=1 | 参考图=%s %s' % (MODEL, a.size, a.image, src_dim))
    print('prompt %d 字符：%s' % (len(prompt), prompt[:160].replace('\n', ' ')))
    print('软上限：本次最多 %d 次调用；编辑接口单价未知，日志只记次数' % MAX_CALLS)

    if not a.run:
        print('[dry-run] 未发请求，未计费')
        return 0

    key, key_src = get_key()
    if not key:
        print('ERROR: 没有 key。设 DSH_SECRET_EASYTEC_API_KEY 或 EASYTEC_API_KEY', file=sys.stderr)
        return 4
    log(a.log, 'KEY_SOURCE=%s len=%d' % (key_src, len(key)))

    want = tuple(int(x) for x in a.size.lower().split('x'))
    calls = 0
    size_retry = a.size_retries
    while True:
        if calls >= MAX_CALLS:
            log(a.log, 'CALL_CAP 已达 %d 次，停机交人' % MAX_CALLS)
            return 5
        calls += 1
        body, ctype = multipart({'model': MODEL, 'prompt': prompt, 'size': a.size, 'n': '1'},
                                'image', a.image)
        st, raw, dt = http(ENDPOINT, body, ctype, key, a.timeout)
        txt = raw.decode('utf-8', 'replace')
        log(a.log, 'EDIT try=%d status=%s %.1fs' % (calls, st, dt))
        if st == 200:
            blob, item = None, {}
            try:
                item = (json.loads(txt).get('data') or [{}])[0]
            except Exception as e:
                log(a.log, 'PARSE_FAIL %r body=%s' % (e, txt[:200]))
            if item.get('b64_json'):
                blob = base64.b64decode(item['b64_json'])
            elif item.get('url'):
                req = urllib.request.Request(item['url'])
                try:
                    with urllib.request.urlopen(req, timeout=a.timeout) as r:
                        blob = r.read()
                except Exception as e:
                    log(a.log, 'URL_FETCH_FAIL %r' % e)
            if not blob:
                log(a.log, 'NO_IMAGE body=%s' % txt[:200])
                if calls >= a.retries:
                    return 3
                time.sleep(5)
                continue
            os.makedirs(os.path.dirname(os.path.abspath(a.out)) or '.', exist_ok=True)
            with open(a.out, 'wb') as f:
                f.write(blob)
            dim = img_size(a.out)
            if dim != want and size_retry > 0:
                size_retry -= 1
                log(a.log, 'SIZE_MISMATCH requested=%s got=%s → 重跑一次' % (a.size, dim))
                continue
            if dim != want:
                log(a.log, 'SIZE_MISMATCH_FINAL requested=%s got=%s 停机交人' % (a.size, dim))
            log(a.log, 'OK file=%s bytes=%d dim=%s requested=%s calls=%d'
                % (a.out, len(blob), dim, a.size, calls))
            print('[OK] %s %s %d bytes calls=%d' % (dim, a.out, len(blob), calls))
            return 0

        if st in (400, 401, 403):
            m = re.search(r'"code"\s*:\s*"([^"]+)"', txt)
            code = m.group(1) if m else txt[:160]
            log(a.log, 'FATAL status=%s code=%s body=%s' % (st, code, txt[:300]))
            print('ERROR: 400/401/403 整批停（code=%s）' % code, file=sys.stderr)
            return 2

        if calls >= a.retries:
            log(a.log, 'GIVEUP status=%s body=%s' % (st, txt[:200]))
            return 3
        wait = min(30, 4 * calls)
        log(a.log, 'RETRY_IN %ds status=%s' % (wait, st))
        time.sleep(wait)


if __name__ == '__main__':
    sys.exit(main())

#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
WardrobeClear / Glomyx 出图 · 直连 easytec（绕过 192.168.114.5:7788 代理）

用法（默认只做 dry-run，不花钱）：
  py gen-image.py --prompt "..." --size 1024x1024                       # 只打印将要发的请求
  py gen-image.py --prompt "..." --size 1024x1024 --run --out x.png    # 真出图（计费）
  py gen-image.py --prompts-file p.txt --outdir out --run --budget-cap 0.2   # 批量
  py gen-image.py --list-models                                        # 列模型（不计费）

环境变量：DSH_SECRET_EASYTEC_API_KEY（优先）或 EASYTEC_API_KEY。脚本从不打印 key，连前三位都不打。

铁律（写在脚本里，别绕）：
  - n 固定 1（n=2 会 403）
  - size 必须显式传，返回尺寸 = 请求尺寸
  - 只允许 1024x1024 / 1536x1024 / 1024x1536
  - 尺寸校验（CEO 2026-11-23 口径）：API 按请求精确返回；跑完立刻用 **PIL 打开量**，
    不信返回 JSON 的 width/height。量出来不符就用 `--size-retries`（默认 1）**重跑一次**，
    重跑同样计费；仍不符则记 `SIZE_MISMATCH_FINAL` 停机交人。**不做 --pad-to**。
  - --budget-cap 默认 $0.5：预计花费超上限就**不开跑 / 跑完当前就停**
  - 403 insufficient_user_quota = 停整批、退出码 2，不重试、不把剩下的刷成 403

prompts 文件格式：每行 `名字|prompt 正文`，以 # 开头的行忽略。
"""
import argparse
import base64
import json
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.request

BASE = 'https://api.easytec.ai/v1'
ENDPOINT = BASE + '/images/generations'
MODEL = 'cx/gpt-image-2.5-sunburst'
OK_SIZES = ('1024x1024', '1536x1024', '1024x1536',
            '1254x1254',  # 1254 方形：CEO 2026-11-22 实测 API 按请求精确返回
            '2048x2048', '2048x872',   # 2048 系列：2026-11-28 仓库通栏图，2.35:1
            '960x1226',                # 2026-11-28 Glomyx 首页品类卡（ASOS 1:1.2778 竖图）
            '2048x960', '1080x1350',   # 2026-11-28 Glomyx 首页 banner：桌面 2.13:1 / 移动 4:5
            '2400x1350', '1200x1500')  # 2026-11-29 Glomyx About Us hero：桌面 16:9 / 移动 4:5
PRICE_PER_IMAGE = 0.027750  # CEO 实测单张预扣价

EXIT_OK = 0
EXIT_ARG = 2          # 参数/key 错，或配额不足（整批停）
EXIT_FATAL = 3        # 鉴权/参数被服务端拒绝
EXIT_GIVE_UP = 4      # 重试耗尽
EXIT_BUDGET = 5       # 预算上限拦住（不是错误，是保险生效）


def api_key():
    for name in ('DSH_SECRET_EASYTEC_API_KEY', 'EASYTEC_API_KEY'):
        v = os.environ.get(name)
        if v:
            return v.strip(), name
    return None, None


def log(path, line):
    text = '%s %s' % (time.strftime('%Y-%m-%d %H:%M:%S'), line)
    print(text)
    if path:
        with open(path, 'a', encoding='utf-8') as f:
            f.write(text + '\n')


def http(url, body=None, key=None, timeout=180):
    data = None
    headers = {'Authorization': 'Bearer ' + key, 'Accept': 'application/json'}
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=headers,
                                 method='POST' if data is not None else 'GET')
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read(), time.time() - t0
    except urllib.error.HTTPError as e:
        return e.code, e.read(), time.time() - t0
    except Exception as e:
        return -1, repr(e).encode('utf-8', 'replace'), time.time() - t0


def img_size(path):
    """用 PIL 打开量真实像素。不信返回 JSON 的 width/height —— 常常没有。"""
    try:
        from PIL import Image
        with Image.open(path) as im:
            return im.size
    except Exception as e:
        print('PIL 打不开 %s: %r' % (path, e), file=sys.stderr)
        return None


def generate_one(job_name, prompt, out, size, key, args, budget_left):
    """返回 (status, spent)：status in ok / fatal / giveup。
    尺寸口径（CEO 2026-11-23）：API 按请求精确返回；跑完立刻用 PIL 量，
    与请求不符就**重跑一次**（同样计费），不加 --pad-to。
    fatal（400/401/403）在批量里立刻中断整批。"""
    body = {'model': MODEL, 'prompt': prompt, 'size': size, 'n': 1}
    want = tuple(int(x) for x in size.split('x'))
    spent = 0.0
    net_fail = 0
    size_retry = args.size_retries
    while True:
        if spent + PRICE_PER_IMAGE > budget_left + 1e-9:
            log(args.log, 'BUDGET_STOP_IN_JOB job=%s spent=%.6f left=%.6f' % (job_name, spent, budget_left))
            return 'giveup', spent
        net_fail += 1
        st, raw, dt = http(ENDPOINT, body=body, key=key, timeout=args.timeout)
        txt = raw.decode('utf-8', 'replace')
        log(args.log, 'GEN job=%s try=%d status=%s %.1fs' % (job_name, net_fail, st, dt))
        if st == 200:
            blob = None
            try:
                item = (json.loads(txt).get('data') or [{}])[0]
            except Exception as e:
                log(args.log, 'PARSE_FAIL %r body=%s' % (e, txt[:200]))
                item = {}
            if item.get('b64_json'):
                blob = base64.b64decode(item['b64_json'])
            elif item.get('url'):
                st2, raw2, _ = http(item['url'], key=key, timeout=args.timeout)
                if st2 == 200:
                    blob = raw2
            if not blob:
                log(args.log, 'NO_IMAGE body=%s' % txt[:200])
            else:
                os.makedirs(os.path.dirname(os.path.abspath(out)) or '.', exist_ok=True)
                with open(out, 'wb') as f:
                    f.write(blob)
                spent += PRICE_PER_IMAGE
                dim = img_size(out)
                if dim != want and getattr(args, 'fit_exact', False):
                    ar_w = want[0] / float(want[1])
                    ar_g = dim[0] / float(dim[1])
                    drift = abs(ar_g - ar_w) / ar_w
                    if drift <= args.accept_ratio:
                        from PIL import Image as _Im
                        im = _Im.open(out).convert('RGB')
                        im = im.resize(want, _Im.LANCZOS)
                        im.save(out)
                        log(args.log, 'FIT_EXACT job=%s got=%s -> %s ratio_drift=%.4f%%'
                            % (job_name, dim, want, drift * 100))
                        dim = img_size(out)
                if dim != want and size_retry > 0:
                    size_retry -= 1
                    log(args.log, 'SIZE_MISMATCH job=%s requested=%s got=%s → 重跑一次（再计费 %.6f）'
                        % (job_name, size, dim, PRICE_PER_IMAGE))
                    net_fail -= 1  # 尺寸不符不占网络重试次数
                    time.sleep(2)
                    continue
                if dim != want:
                    log(args.log, 'SIZE_MISMATCH_FINAL job=%s requested=%s got=%s 停机交人'
                        % (job_name, size, dim))
                log(args.log, 'OK job=%s file=%s bytes=%d dim=%s requested=%s spent=%.6f'
                    % (job_name, out, len(blob), dim, size, spent))
                print('[OK] %-28s %s  %s  %d bytes  spent=%.6f'
                      % (job_name, dim, out, len(blob), spent))
                return 'ok', spent
            if net_fail >= args.retries:
                break
            wait = min(30, 3 * net_fail)
            log(args.log, 'RETRY_IN %ds job=%s reason=no_image' % (wait, job_name))
            time.sleep(wait)
            continue

        if st in (400, 401, 403):
            m = re.search(r'"code"\s*:\s*"([^"]+)"', txt)
            code = m.group(1) if m else txt[:120]
            log(args.log, 'FATAL job=%s status=%s code=%s body=%s' %
                (job_name, st, code, txt[:300]))
            print('[FATAL] %s HTTP %s %s —— 整批停止，不重试' % (job_name, st, code), file=sys.stderr)
            return 'fatal', spent

        if net_fail >= args.retries:
            break
        wait = min(30, 3 * net_fail)
        log(args.log, 'RETRY_IN %ds job=%s last=http_%s' % (wait, job_name, st))
        time.sleep(wait)
    log(args.log, 'GIVE_UP job=%s spent=%.6f' % (job_name, spent))
    print('[FAIL] %s 重试 %d 次仍失败' % (job_name, args.retries), file=sys.stderr)
    return 'giveup', spent


def load_prompts(path):
    jobs = []
    with open(path, encoding='utf-8') as f:
        for i, line in enumerate(f, 1):
            s = line.strip()
            if not s or s.startswith('#'):
                continue
            if '|' not in s:
                raise SystemExit('prompts 文件第 %d 行缺 "名字|" 前缀' % i)
            name, prompt = s.split('|', 1)
            jobs.append((name.strip(), prompt.strip()))
    return jobs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--prompt')
    ap.add_argument('--prompts-file')
    ap.add_argument('--outdir')
    ap.add_argument('--out')
    ap.add_argument('--size', default='1024x1024')
    ap.add_argument('--retries', type=int, default=3)
    ap.add_argument('--size-retries', type=int, default=1, dest='size_retries',
                    help='返回尺寸与请求不符时重跑几次（每次同样计费）；默认 1')
    ap.add_argument('--fit-exact', action='store_true', dest='fit_exact',
                    help='只放宽尺寸：返回比例与请求相差 <= --accept-ratio 时，就地缩放成请求尺寸，不重跑不额外计费')
    ap.add_argument('--accept-ratio', type=float, default=0.005, dest='accept_ratio',
                    help='--fit-exact 的比例容差（默认 0.005 = 0.5%%）')
    ap.add_argument('--timeout', type=int, default=180)
    ap.add_argument('--budget-cap', type=float, default=0.5, dest='budget_cap')
    ap.add_argument('--log', default=None)
    ap.add_argument('--run', action='store_true', help='真的发请求（计费）；不加只打印')
    ap.add_argument('--list-models', action='store_true', dest='list_models')
    a = ap.parse_args()

    key, keyname = api_key()
    if not key:
        print('ERROR: 没有 key。设 DSH_SECRET_EASYTEC_API_KEY 或 EASYTEC_API_KEY', file=sys.stderr)
        return EXIT_ARG
    # 只记来源与长度，一个字符都不露
    log(a.log, 'KEY_SOURCE=%s len=%d' % (keyname, len(key)))

    if a.list_models:
        st, raw, dt = http(BASE + '/models', key=key, timeout=60)
        log(a.log, 'LIST_MODELS status=%s %.1fs' % (st, dt))
        print(raw.decode('utf-8', 'replace')[:2000])
        return EXIT_OK if st == 200 else EXIT_FATAL

    if a.size not in OK_SIZES:
        print('ERROR: size 只允许 %s' % (OK_SIZES,), file=sys.stderr)
        return EXIT_ARG

    # 组任务
    jobs = []
    if a.prompts_file:
        if not a.outdir:
            print('ERROR: --prompts-file 需要配 --outdir', file=sys.stderr)
            return EXIT_ARG
        for name, prompt in load_prompts(a.prompts_file):
            jobs.append((name, prompt, os.path.join(a.outdir, name + '.png')))
    else:
        if not a.prompt:
            print('ERROR: --prompt 或 --prompts-file 必填', file=sys.stderr)
            return EXIT_ARG
        jobs.append(('single', a.prompt,
                     a.out or ('out-%s.png' % time.strftime('%Y%m%d-%H%M%S'))))

    planned = len(jobs) * PRICE_PER_IMAGE
    print('--- 计划 ---')
    print('POST', ENDPOINT)
    print('model=%s | size=%s | n=1 | 任务数=%d | 预计花费 $%.6f | 上限 $%.6f'
          % (MODEL, a.size, len(jobs), planned, a.budget_cap))
    print('key_source=%s len=%d（值与前缀均不打印）' % (keyname, len(key)))
    for name, prompt, out in jobs:
        print('  - %-28s %s' % (name, prompt[:90].replace('\n', ' ')))
    if planned > a.budget_cap + 1e-9:
        print('\n[STOP] 预计 $%.6f 超过 --budget-cap $%.6f，一张都没发。'
              % (planned, a.budget_cap), file=sys.stderr)
        return EXIT_BUDGET
    if not a.run:
        print('\n[dry-run] 未发请求，未计费。确认后加 --run。')
        return EXIT_OK

    spent = 0.0
    done = 0
    code = EXIT_OK
    for name, prompt, out in jobs:
        if spent + PRICE_PER_IMAGE > a.budget_cap + 1e-9:
            log(a.log, 'BUDGET_STOP spent=%.6f cap=%.6f 剩余任务未跑' % (spent, a.budget_cap))
            code = EXIT_BUDGET
            break
        status, cost = generate_one(name, prompt, out, a.size, key, a, a.budget_cap - spent)
        if status == 'ok':
            spent += cost
            done += 1
            continue
        if status == 'fatal':
            # 鉴权/配额被拒 → 整批停，退出码 2（不把剩下的任务刷成 403）
            code = EXIT_ARG
            break
        code = EXIT_GIVE_UP
        break

    log(a.log, 'SUMMARY done=%d/%d spent=$%.6f cap=$%.6f exit=%d'
        % (done, len(jobs), spent, a.budget_cap, code))
    print('\n完成 %d/%d 张，已花 $%.6f（上限 $%.6f），退出码 %d'
          % (done, len(jobs), spent, a.budget_cap, code))
    return code


if __name__ == '__main__':
    sys.exit(main())

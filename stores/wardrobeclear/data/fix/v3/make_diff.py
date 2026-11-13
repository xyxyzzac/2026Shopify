import io, json, difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
before = (base/'live-faq.before.html').read_text(encoding='utf-8')
after  = (base/'faq-d27.html').read_text(encoding='utf-8')
print('before ends with newline:', repr(before[-5:]))
print('after ends with newline:', repr(after[-5:]))
# normalize trailing newline for section compare
b = before.rstrip('\n'); a = after.rstrip('\n')
def sections(html):
    out = {}
    for p in html.split('<h2>')[1:]:
        title = p.split('</h2>')[0]
        out[title] = '<h2>' + p
    return out
sb, sa = sections(b), sections(a)
changed = [k for k in sb if k in sa and sb[k] != sa[k]]
print('changed sections (normalized):', changed)
print('only-before:', [k for k in sb if k not in sa], 'only-after:', [k for k in sa if k not in sb])
# unified diff line by line
bl = [l + '\n' for l in b.split('\n')]
al = [l + '\n' for l in a.split('\n')]
diff = list(difflib.unified_diff(bl, al, fromfile='live FAQ (D26, 2026-11-09T01:22:52Z)', tofile='FAQ (D27 patch)', n=3))
d = ''.join(diff)
(base/'faq-d27.diff').write_text(d, encoding='utf-8')
print('---DIFF---')
print(d)

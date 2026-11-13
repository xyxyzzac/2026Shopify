import difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
pairs = [
    ('sections/header-group.json', 'sections__header-group.json'),
    ('sections/footer-group.json', 'sections__footer-group.json'),
]
for label, fn in pairs:
    a = (base/'theme-before'/fn).read_text(encoding='utf-8')
    b = (base/'theme-after'/fn).read_text(encoding='utf-8')
    d = list(difflib.unified_diff(a.split('\n'), b.split('\n'), fromfile='before/'+label, tofile='after/'+label, n=2, lineterm=''))
    out = '\n'.join(d)
    (base/('diff-' + fn.replace('__','_') + '.diff')).write_text(out, encoding='utf-8')
    print('===', label, 'diff lines:', len(d), '===')
    print(out[:4000])
    print()

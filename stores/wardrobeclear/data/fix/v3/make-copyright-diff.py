import difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
a=(base/'copyright-main-footer-group.json').read_text(encoding='utf-8')
b=(base/'copyright-new-footer-group.json').read_text(encoding='utf-8')
d=list(difflib.unified_diff(a.split('\n'),b.split('\n'),fromfile='MAIN/sections/footer-group.json',tofile='copyright-copy/sections/footer-group.json',n=3,lineterm=''))
txt='\n'.join(d)
(base/'copyright-footer-diff.diff').write_text(txt,encoding='utf-8')
print('diff lines',len(d))
print(txt)

import difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
for target, before, after in [
    ('sections/header-group.json','main-header-group.json','selector-only-after/sections__header-group.json'),
    ('sections/footer-group.json','main-footer-group.json','selector-only-after/sections__footer-group.json'),
]:
    a=(base/before).read_text(encoding='utf-8'); b=(base/after).read_text(encoding='utf-8')
    d=list(difflib.unified_diff(a.split('\n'),b.split('\n'),fromfile='MAIN/'+target,tofile='selector-only/'+target,n=3,lineterm=''))
    txt='\n'.join(d)
    (base/('selector-only-diff-'+target.replace('/','_')+'.diff')).write_text(txt,encoding='utf-8')
    print('===',target,'diff lines',len(d),'===')
    print(txt[:4000])
    print()

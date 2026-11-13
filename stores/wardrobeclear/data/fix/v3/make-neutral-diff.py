import difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
src = base/'theme-neutral-before'; out = base/'theme-neutral-after'
pairs = [
    ('sections/header-group.json','sections__header-group.json'),
    ('templates/index.json','templates__index.json'),
    ('templates/product.json','templates__product.json'),
    ('templates/cart.json','templates__cart.json'),
    ('templates/product.only_config.json','templates__product.only_config.json'),
]
for target, fn in pairs:
    a=(src/fn).read_text(encoding='utf-8'); b=(out/fn).read_text(encoding='utf-8')
    d=list(difflib.unified_diff(a.split('\n'),b.split('\n'),fromfile='before/'+target,tofile='after/'+target,n=2,lineterm=''))
    txt='\n'.join(d)
    (base/('neutral-diff-'+target.replace('/','_')+'.diff')).write_text(txt,encoding='utf-8')
    print(target,'diff lines',len(d),'| tail:',repr('\n'.join(d[-2:])))

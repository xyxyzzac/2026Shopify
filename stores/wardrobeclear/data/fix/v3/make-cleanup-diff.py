import difflib, pathlib
base = pathlib.Path('stores/wardrobeclear/data/fix/v3')
src = base/'theme-copy-scan'
out = base/'theme-cleanup-after'
for target, srcname in [
    ('templates/product.json','templates__product.json'),
    ('templates/cart.json','templates__cart.json'),
    ('templates/product.only_config.json','templates__product.only_config.json'),
]:
    a=(src/srcname).read_text(encoding='utf-8')
    b=(out/srcname).read_text(encoding='utf-8')
    d=list(difflib.unified_diff(a.split('\n'),b.split('\n'),fromfile='before/'+target,tofile='after/'+target,n=2,lineterm=''))
    txt='\n'.join(d)
    fname='cleanup-diff-'+target.replace('/','_')+'.diff'
    (base/fname).write_text(txt,encoding='utf-8')
    print('===',target,'diff lines',len(d),'->',fname,'===')
    print(txt[:3000])
    print()

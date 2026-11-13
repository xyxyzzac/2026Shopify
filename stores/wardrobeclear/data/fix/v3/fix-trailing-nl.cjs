const fs=require('fs');const path=require('path');
const srcDir='stores/wardrobeclear/data/fix/v3/theme-copy-scan';
const outDir='stores/wardrobeclear/data/fix/v3/theme-cleanup-after';
for(const fn of ['templates__product.json','templates__cart.json','templates__product.only_config.json']){
  const orig=fs.readFileSync(path.join(srcDir,fn),'utf8');
  const m=orig.match(/\n+$/);const trail=m?m[0]:'\n';
  let out=fs.readFileSync(path.join(outDir,fn),'utf8');
  out=out.replace(/\n+$/,'')+trail;
  fs.writeFileSync(path.join(outDir,fn),out,'utf8');
  console.log(fn,'trailing newlines preserved:',JSON.stringify(trail),'chars',out.length);
}

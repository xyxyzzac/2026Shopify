const fs=require('fs');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const b=read('stores/wardrobeclear/data/fix/v3/live-delivery.json');
const a=read('stores/wardrobeclear/data/fix/v3/live-delivery.after.json');
const diffs=[];
function walk(x,y,path){
  if(typeof x!==typeof y){diffs.push(path+' type '+typeof x+' vs '+typeof y);return;}
  if(x===null||y===null){if(x!==y)diffs.push(path+' '+JSON.stringify(x)+' vs '+JSON.stringify(y));return;}
  if(Array.isArray(x)||Array.isArray(y)){
    if(!Array.isArray(x)||!Array.isArray(y)){diffs.push(path+' array mismatch');return;}
    if(x.length!==y.length){diffs.push(path+' length '+x.length+' vs '+y.length);}
    for(let i=0;i<Math.max(x.length,y.length);i++)walk(x[i],y[i],path+'['+i+']');
    return;
  }
  if(typeof x==='object'){
    const keys=new Set([...Object.keys(x),...Object.keys(y)]);
    for(const k of keys)walk(x[k],y[k],path+'.'+k);
    return;
  }
  if(x!==y)diffs.push(path+' '+JSON.stringify(x)+' vs '+JSON.stringify(y));
}
walk(b.data,a.data,'');
console.log('diff count',diffs.length);
for(const d of diffs.slice(0,40))console.log(d);


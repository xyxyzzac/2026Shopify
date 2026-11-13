const fs=require('fs');
const files=[
'stores/wardrobeclear/data/店铺/market-add-result.json',
'stores/wardrobeclear/data/店铺/market-add-ca-result.json',
'stores/wardrobeclear/data/店铺/markets2.json',
'stores/wardrobeclear/data/店铺/markets3.json',
'stores/wardrobeclear/data/店铺/markets4.json',
'stores/wardrobeclear/data/店铺/fix/market_us2.out.json',
'stores/wardrobeclear/data/店铺/fix/markets2.out.json',
'stores/wardrobeclear/data/店铺/fix/markets3.out.json',
'stores/wardrobeclear/data/店铺/fix/status.out.json',
'stores/wardrobeclear/data/店铺/fix/_live_markets.json',
'stores/wardrobeclear/data/店铺/fix/_live_markets_codes.json',
];
function walk(node, out){
  if(!node||typeof node!=='object')return;
  if(Array.isArray(node)){node.forEach(n=>walk(n,out));return;}
  if(node.id==='gid://shopify/Market/65458405609'){out.push({name:node.name,handle:node.handle,regions:node.regions? (node.regions.nodes||[]).length : (node.conditions? ((node.conditions.regionsCondition||{}).regions? (node.conditions.regionsCondition.regions.nodes||[]).length:undefined):undefined)});}
  for(const v of Object.values(node))walk(v,out);
}
for(const f of files){
  try{
    const st=fs.statSync(f);
    const raw=fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
    const j=JSON.parse(raw);
    const out=[];walk(j,out);
    const uniq=[];for(const o of out){const k=JSON.stringify(o);if(!uniq.includes(k))uniq.push(k);}
    console.log(f,'| mtime',st.mtime.toISOString(),'|',uniq.join(' ; ')||'(no market node)');
  }catch(e){console.log(f,'| ERR',e.message);}
}


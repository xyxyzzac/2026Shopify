const fs=require('fs'),path=require('path');
const ROOT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const tok=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':tok.access_token,'Content-Type':'application/json'};
const API='2024-10', SHOP='xhj8pg-ir.myshopify.com';
const rest=async(m,p)=>{const r=await fetch(`https://${SHOP}/admin/api/${API}${p}`,{method:m,headers:H});return {status:r.status,json:await r.json().catch(()=>null)};};
(async()=>{
  const t=await rest('GET','/themes.json');
  console.log('--- 主题清单 ---');
  for(const x of t.json.themes) console.log(`  id=${x.id} role=${x.role} name=${x.name} updated=${x.updated_at}`);
  const cnt=(s,sub)=>s.split(sub).length-1;
  const check=async(id,label)=>{
    const a=await rest('GET',`/themes/${id}/assets.json?asset[key]=${encodeURIComponent('templates/product.json')}`);
    const v=a.json.asset.value;
    console.log(`  ${label}: 5900=${cnt(v,'5900')} 3000=${cnt(v,'3000')} $59=${cnt(v,'$59')} $30=${cnt(v,'$30')}`);
  };
  console.log('--- product.json 对照（live 应仍是 5900=1/$59=1）---');
  await check(190093623529,'live 190093623529');
  await check(190232166633,'copy 190232166633');
  const res=JSON.parse(fs.readFileSync(path.join(ROOT,'stores/wardrobeclear/data/店铺/核验-2026-11-15-D8/d8-apply-result.json'),'utf8'));
  console.log('--- d8-apply-result.json ---');
  console.log('  newThemeId='+res.newThemeId+' role='+res.newThemeRole+' checks='+res.checks.length+' 通过='+res.checks.filter(c=>c.pass).length);
  console.log('  previewUrl='+res.previewUrl);
  console.log('  previewProductUrl='+res.previewProductUrl);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});

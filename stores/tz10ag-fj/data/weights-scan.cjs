const fs=require('fs');
const STORE='tz10ag-fj.myshopify.com', API='2025-07';
const token=JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
async function gql(q,v){const r=await fetch('https://'+STORE+'/admin/api/'+API+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},body:JSON.stringify({query:q,variables:v})});const j=JSON.parse(await r.text());if(j.errors)throw new Error(JSON.stringify(j.errors).slice(0,500));return j.data;}
(async()=>{
  const Q='query($after: String){ productVariants(first: 100, after: $after){ nodes { id sku product { title } inventoryItem { measurement { weight { value unit } } } } pageInfo { hasNextPage endCursor } } }';
  let after=null, all=[], cost=0;
  do { const d=await gql(Q,{after}); const c=d.productVariants; all=all.concat(c.nodes); after=c.pageInfo.hasNextPage?c.pageInfo.endCursor:null; } while(after);
  const zero=all.filter(v=>{const w=v.inventoryItem&&v.inventoryItem.measurement&&v.inventoryItem.measurement.weight; return !w || w.value===0;});
  const units={}; for(const v of all){const w=v.inventoryItem&&v.inventoryItem.measurement&&v.inventoryItem.measurement.weight; const u=w?w.unit:'NULL'; units[u]=(units[u]||0)+1;}
  const nz=all.filter(v=>{const w=v.inventoryItem&&v.inventoryItem.measurement&&v.inventoryItem.measurement.weight; return w && w.value!==0;});
  const out={fetchedAt:new Date().toISOString(), totalVariants:all.length, zeroWeight:zero.length, nonZeroWeight:nz.length, units, nonZeroSamples:nz.slice(0,10), variants:all.map(v=>({id:v.id,sku:v.sku,product:v.product&&v.product.title,weight:v.inventoryItem&&v.inventoryItem.measurement&&v.inventoryItem.measurement.weight?{value:v.inventoryItem.measurement.weight.value,unit:v.inventoryItem.measurement.weight.unit}:null}))};
  fs.writeFileSync('stores/tz10ag-fj/data/weights-all-variants.json', JSON.stringify(out,null,1));
  console.log('TOTAL', out.totalVariants, 'ZERO', out.zeroWeight, 'NONZERO', out.nonZeroWeight, 'UNITS', JSON.stringify(units));
})().catch(e=>{console.error('ERR '+e.message);process.exit(1);});

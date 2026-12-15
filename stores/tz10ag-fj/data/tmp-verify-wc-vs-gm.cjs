const fs=require('fs'),crypto=require('crypto');
const G=JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json','utf8')).access_token;
const W=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const q='query($ids:[ID!]!,$n:[String!]!){ nodes(ids:$ids){ ... on OnlineStoreTheme { id files(first:9, filenames:$n){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } } }';
const strip=(c)=>JSON.parse(c.replace(/^\s*\/\*[\s\S]*?\*\//,''));
async function get(host,tok,id){
 const r=await fetch('https://'+host+'/admin/api/2025-07/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':tok},body:JSON.stringify({query:q,variables:{ids:['gid://shopify/OnlineStoreTheme/'+id],n:['config/settings_data.json','snippets/css-variables.liquid']}})});
 const j=await r.json(); if(j.errors) console.log('ERR '+JSON.stringify(j.errors).slice(0,200)); return j.data.nodes[0].files.nodes;
}
(async()=>{
 const wc=await get('xhj8pg-ir.myshopify.com',W,'190755537129');
 const gm=await get('tz10ag-fj.myshopify.com',G,'189067198552');
 const wcS=strip(wc.find(f=>f.filename.includes('settings_data')).body.content).current;
 const gmS=strip(gm.find(f=>f.filename.includes('settings_data')).body.content).current;
 const wcC=wc.find(f=>f.filename.includes('css-variables')).body.content;
 const gmC=gm.find(f=>f.filename.includes('css-variables')).body.content;
 console.log('css-variables WC='+wcC.length+' GM='+gmC.length+' identical='+(crypto.createHash('sha256').update(wcC).digest('hex')===crypto.createHash('sha256').update(gmC).digest('hex')));
 for(const [n,s] of [['WC',wcS],['GM',gmS]]) console.log(n+' keys='+Object.keys(s).length+' spacing_sections='+s.spacing_sections+' hd_fweight='+s.hd_fweight+' h2='+s.h2_size+' h3='+s.h3_size+' h3mb='+s.h3_size_mb+' h4mb='+s.h4_size_mb+' body_size='+s.body_size+' free_shipping_amount='+s.free_shipping_amount);
 const acc=(o)=>{const v=Object.values(o.color_schemes||{}).map(x=>x.settings&&x.settings.accent_color); return v.length+' schemes, uniq='+JSON.stringify([...new Set(v)]);};
 console.log('WC accent: '+acc(wcS)); console.log('GM accent: '+acc(gmS));
})();

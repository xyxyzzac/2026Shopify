const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../../../..');
const t=JSON.parse(fs.readFileSync(path.join(ROOT,'.tools/secrets/store-token.json'),'utf8'));
const H={'X-Shopify-Access-Token':t.access_token};
const u=`https://xhj8pg-ir.myshopify.com/admin/api/2024-10/themes/190232166633/assets.json?asset[key]=templates/product.json&fields=key,value,size,updated_at`;
(async()=>{
 const r=await fetch(u,{headers:H}); const j=JSON.parse(await r.text()).asset;
 fs.writeFileSync('p0-now-product.json',j.value,'utf8');
 console.log('size',j.size,'bytes',j.value.length,'updated_at',j.updated_at,'lines',j.value.split('\n').length-1);
 const s=j.value;
 console.log('wash-care:',s.indexOf('wash-care'),' shipping-delivery:',s.indexOf('shipping-delivery'),' "page": "return-policy":',s.indexOf('"page": "return-policy"'),' 12-26:',s.indexOf('12-26'),' 5900:',s.indexOf('5900'));
 const o=JSON.parse(s);
 console.log('顶层键:',Object.keys(o).join(','));
 console.log('sections 键:',Object.keys(o.sections||{}).slice(0,20).join(','));
 const m=o.sections&&o.sections.main;
 console.log('sections.main 存在:',!!m,'有 blocks:',!!(m&&m.blocks));
 if(m&&m.blocks){
   console.log('main.blocks 键:',Object.keys(m.blocks).join(','));
   console.log('page_delivery=',m.blocks.product_delivery_return_YGMXYQ.settings.page_delivery);
   console.log('content_devivery=',m.blocks.delivery_return_jwgTaG.settings.content_devivery);
   console.log('content_return=',m.blocks.delivery_return_jwgTaG.settings.content_return);
 }
 const ts=Object.entries(o.sections||{}).find(([k,v])=>v&&v.blocks&&v.blocks.tab_html_fjtD4a);
 console.log('tabs 区键名:',ts?ts[0]:'N/A','block_order:',ts?JSON.stringify(ts[1].block_order):'N/A','page:',ts?ts[1].blocks.tab_html_fjtD4a.settings.page:'N/A');
})();

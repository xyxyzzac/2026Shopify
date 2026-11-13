
const fs=require('fs');
const TOKEN=JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const SHOP='xhj8pg-ir.myshopify.com';const VERSION='2025-07';
const THEME='gid://shopify/OnlineStoreTheme/189961601257';
const names=['sections/header-group.json','sections/footer-group.json','templates/index.json','templates/product.json','templates/cart.json','templates/product.only_config.json'];
async function gql(query,variables){
  const r=await fetch('https://'+SHOP+'/admin/api/'+VERSION+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json','X-Shopify-Access-Token':TOKEN},body:JSON.stringify({query,variables})});
  const t=await r.text(); if(!r.ok) throw new Error('HTTP '+r.status); return JSON.parse(t);
}
(async function(){
  const Q='query T($id: ID!, $filenames: [String!]!) { theme(id: $id) { id name role updatedAt files(filenames: $filenames) { nodes { filename size body { ... on OnlineStoreThemeFileBodyText { content } } } } } }';
  const res=await gql(Q,{id:THEME,filenames:names});
  const t=res.data.theme;
  const files={};for(const n of t.files.nodes)files[n.filename]=n.body.content;
  fs.writeFileSync('stores/wardrobeclear/data/fix/v3/neutral-after-fetched.json',JSON.stringify(t,null,1),'utf8');
  console.log('theme',t.name,t.role,'updatedAt',t.updatedAt);
  const checks=[
    ['paypal',/paypal/gi],['Math.random',/Math\.random/g],['Live view',/Live view/gi],['people viewing',/people are viewing/gi],
    ['HURRY',/HURRY/gi],['Buy 4 Get 1',/Buy 4 Get 1/gi],['NEW10',/NEW10/g],
    ['free standard',/free standard/gi],['12-26',/12[-–]26/g],['3-6 days',/3[-–]6\s*days/gi],
    ['$4.99',/4\.99/g],['$25.00',/25\.00/g],['$9.99',/9\.99/g],['$6.99',/6\.99/g],
    ['use_countdown_cart true',/"use_countdown_cart":\s*true/g],
  ];
  const report={};
  for(const fn of names){
    report[fn]={};
    const txt=files[fn]||'';
    for(const [label,re] of checks){
      const c=(txt.match(re)||[]).length;
      if(c)report[fn][label]=c;
    }
  }
  console.log('banned-string scan:',JSON.stringify(report,null,1));
  // positive checks
  const h=files['sections/header-group.json'];
  const f=files['sections/footer-group.json'];
  const p=files['templates/product.json'];
  const c=files['templates/cart.json'];
  const idx=files['templates/index.json'];
  console.log('\nPOSITIVE:');
  console.log(' selector section:',h.indexOf('top_bar_localization')!==-1);
  console.log(' announcement neutral:',h.indexOf('Free shipping on qualifying orders')!==-1);
  console.log(' footer show_currency false:',/"show_currency":\s*false/.test(f),'| show_language false:',/"show_language":\s*false/.test(f));
  console.log(' icon neutral:',idx.indexOf('Free shipping on qualifying orders')!==-1);
  console.log(' PDP 8-20:',p.indexOf('8–20 business days')!==-1,'| PDP D20 return kept:',p.indexOf('no need to ship anything back')!==-1);
  console.log(' PDP trust svg:',(p.match(/"svg": "visa[^"]*"/)||[''])[0]);
  console.log(' PDP delivery-return page:',(p.match(/"page_delivery": "([^"]+)"/)||[])[1]);
  console.log(' cart countdown false:',/"use_countdown_cart":\s*false/.test(c));
  console.log(' cart img_trust svg:',(c.match(/"svg": "visa[^"]*"/)||[''])[0]);
})();

const fs=require('fs');
(async()=>{
  const r = await fetch('https://tz10ag-fj.myshopify.com', { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await r.text();
  fs.writeFileSync('stores/tz10ag-fj/data/storefront-home.html', html, 'utf8');
  console.log('STATUS', r.status, 'LEN', html.length);
  const cdn = [...new Set((html.match(/https:\/\/cdn\.shopify\.com\/[^"'\\ ]+/g)||[]))].slice(0,20);
  console.log('CDN URLS:', JSON.stringify(cdn, null, 1));
  const logo = [...new Set((html.match(/[^"' ]*shop_images[^"' ]*/g)||[]))].slice(0,10);
  console.log('SHOP_IMAGES refs:', JSON.stringify(logo));
})().catch(e=>{console.error('ERR',e.message);process.exit(1);});

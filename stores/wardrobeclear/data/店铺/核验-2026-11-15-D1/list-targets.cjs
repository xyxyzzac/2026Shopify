const fs=require('fs');
const p='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify\\stores\\wardrobeclear\\data\\店铺\\核验-2026-11-15-D1\\raw-products-2026-11-15.json';
const d=JSON.parse(fs.readFileSync(p,'utf8'));
for(const pr of d.products){
  const vs=pr.variants||[];
  const prices=[...new Set(vs.map(v=>v.price))];
  if(prices.includes('9.90')||prices.includes('19.99')||prices.some(x=>['9.90','19.99','25.60'].includes(x)))
    console.log(pr.handle,'|',pr.title,'| prices='+prices.join('/'),'| variants='+vs.length);
}

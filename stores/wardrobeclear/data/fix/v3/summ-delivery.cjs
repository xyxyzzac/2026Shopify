const fs=require('fs');
const raw=fs.readFileSync('stores/wardrobeclear/data/fix/v3/live-delivery.json','utf8').replace(/^\uFEFF/,'');
let j; try{j=JSON.parse(raw);}catch(e){console.log('PARSE FAIL',e.message);console.log(raw.slice(0,1000));process.exit(0);}
const d=j.data||j;
console.log('shop:',JSON.stringify(d.shop));
for(const p of (d.deliveryProfiles?.nodes||[])){
  console.log('\nPROFILE',p.name,'default',p.default,p.id);
  for(const g of (p.profileLocationGroups||[])){
    for(const z of (g.locationGroupZones?.nodes||[])){
      const cc=(z.zone.countries||[]).map(c=>c.code.countryCode);
      console.log(' ZONE',z.zone.name,'| countries',cc.length,JSON.stringify(cc.slice(0,40)));
      for(const m of (z.methodDefinitions?.nodes||[])){
        const price=m.rateProvider?.price;
        console.log('   METHOD',m.name,'active',m.active,'price',price?price.amount+' '+price.currencyCode:'(none)','conds',JSON.stringify((m.methodConditions||[]).map(c=>({f:c.field,o:c.operator,v:c.conditionCriteria?.amount})))); 
      }
    }
  }
}
if(j.errors) console.log('ERRORS',JSON.stringify(j.errors));

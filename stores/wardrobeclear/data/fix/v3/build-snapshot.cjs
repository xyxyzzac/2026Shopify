const fs=require('fs');
const read=p=>{const raw=fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');return JSON.parse(raw);};
const snap=read('stores/wardrobeclear/data/fix/v3/live-market-snapshot.json');
const geo=read('stores/wardrobeclear/data/fix/v3/live-market-geo.json');
const del=read('stores/wardrobeclear/data/fix/v3/live-delivery.json');
const m=snap.data.markets.nodes[0];
const regions=(m.conditions.regionsCondition.regions.nodes||[]).map(n=>n.code).sort();
const out={
  capturedAt:new Date().toISOString(),
  source:'Admin API GraphQL 2025-07 (read-only)',
  shop:{name:snap.data.shop.name,domain:snap.data.shop.myshopifyDomain,currency:snap.data.shop.currencyCode,shipsToCountries:snap.data.shop.shipsToCountries.slice().sort(),shipsToCountriesCount:snap.data.shop.shipsToCountries.length,shopAddress:geo.data.shop.shopAddress,billingAddress:geo.data.shop.billingAddress},
  backupRegion:geo.data.backupRegion,
  availableBackupRegions:(geo.data.availableBackupRegions||[]).map(r=>r.code),
  primaryMarket:geo.data.primaryMarket,
  markets:[{id:m.id,name:m.name,handle:m.handle,primary:m.primary,status:m.status,enabled:m.enabled,type:m.type,currencySettings:m.currencySettings,conditionTypes:m.conditions.conditionTypes,regionsConditionApplicationLevel:m.conditions?.regionsCondition?.applicationLevel,regions:regions,regionsCount:regions.length,webPresences:m.webPresences.nodes}],
  marketByGeography:Object.fromEntries(Object.entries(geo.data).filter(([k])=>!['shop','backupRegion','availableBackupRegions','primaryMarket','__typename'].includes(k)).map(([k,v])=>[k,v])),
  deliveryProfiles:del.data.deliveryProfiles.nodes.map(p=>({id:p.id,name:p.name,default:p.default,zones:(p.profileLocationGroups||[]).flatMap(g=>(g.locationGroupZones?.nodes||[])).map(z=>({zone:z.zone.name,countries:(z.zone.countries||[]).map(c=>c.code.countryCode),methods:(z.methodDefinitions?.nodes||[]).map(x=>({name:x.name,active:x.active,price:x.rateProvider?.price?.amount,currency:x.rateProvider?.price?.currencyCode,conditions:(x.methodConditions||[]).map(c=>({field:c.field,operator:c.operator,value:c.conditionCriteria?.amount}))}))}))}))
};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/sg-removal-before.json',JSON.stringify(out,null,2));
console.log('saved sg-removal-before.json');
console.log('shipsToCountries',out.shop.shipsToCountriesCount,'regions',regions.length,'backup',out.backupRegion.code,'availBackup',out.availableBackupRegions.length);
console.log('has SG in regions?',regions.includes('SG'),'in shipsTo?',out.shop.shipsToCountries.includes('SG'));

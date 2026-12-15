const fs=require('fs'),path=require('path');
const OUT='C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify\\stores\\wardrobeclear\\data\\店铺\\核验-2026-11-16-D10';
const s=JSON.parse(fs.readFileSync(path.join(OUT,'d10-summary.json'),'utf8'));
console.log('zoneCountryCount='+s.zoneCountryCount+' marketCountryCount='+s.marketCountryCount);
const raw=JSON.parse(fs.readFileSync(path.join(OUT,'admin-delivery-zones-raw.json'),'utf8'));
for(const p of raw.profiles){
  console.log('profile '+p.profile.id+' 「'+p.profile.name+'」 default='+p.profile.default+' zoneCountryCount='+p.profile.zoneCountryCount);
  for(const z of p.zones){
    console.log('  zone「'+z.zoneName+'」 countries='+z.countries.length+' restOfWorld='+z.restOfWorld+' methods='+JSON.stringify(z.methodDefinitions));
    console.log('    '+z.countryNames.join(', '));
  }
}
console.log('\nzone 国家（code/name）:');
console.log(s.zoneCountries.map(c=>c.code+'='+c.name).join(', '));
const mk=JSON.parse(fs.readFileSync(path.join(OUT,'admin-markets-raw.json'),'utf8'));
for(const m of mk.markets) console.log('market '+m.name+' handle='+m.handle+' type='+m.type+' status='+m.status+' primary='+m.primary+' regions='+(m.regions.nodes||[]).length);

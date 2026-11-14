const fs = require('fs');
let s = fs.readFileSync('D:/tiktok-dtc/data/店铺/fix/_live_delivery_codes.json', 'utf8').replace(/^\uFEFF/, '');
const i = s.indexOf('{\r\n  "data"') >= 0 ? s.indexOf('{\r\n  "data"') : s.indexOf('{"data"');
if (i < 0) { console.log('NO DATA'); process.exit(1); }
const j = JSON.parse(s.slice(i));
console.log('shop.currencyCode =', j.data.shop.currencyCode);
console.log('shipsToCountries =', j.data.shop.shipsToCountries.join(','));
for (const p of j.data.deliveryProfiles.nodes) {
  console.log('profile', p.id, 'default=' + p.default);
  for (const g of p.profileLocationGroups) {
    for (const z of g.locationGroupZones.nodes) {
      const cs = z.zone.countries.map(c => c.code.countryCode);
      console.log(' ZONE', z.zone.id, 'countries=' + cs.length, cs.join(','));
      for (const m of z.methodDefinitions.nodes) {
        const price = m.rateProvider && m.rateProvider.price;
        console.log('   ', m.name, 'active=' + m.active, price ? price.amount + ' ' + price.currencyCode : 'no-price',
          'cond=' + m.methodConditions.map(c => `${c.field}${c.operator}${c.conditionCriteria.amount}${c.conditionCriteria.currencyCode}`).join('+'));
      }
    }
  }
}

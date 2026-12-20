// 只读：汇总 deliveryProfiles（zone 国家数 + 费率）与 markets（regions 国家数），并算 market 国家中无费率的数量。
import fs from 'node:fs';
const [delivF, mktF, shopF] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(delivF, 'utf8'));
const m = JSON.parse(fs.readFileSync(mktF, 'utf8'));
const s = shopF ? JSON.parse(fs.readFileSync(shopF, 'utf8')).shop : null;
const zoneCountries = new Set(); let row = false;
for (const p of d.deliveryProfiles.nodes) {
  console.log(`PROFILE ${p.name} default=${p.default} id=${p.id}`);
  for (const g of p.profileLocationGroups) {
    for (const z of g.locationGroupZones.nodes) {
      const cc = z.zone.countries.map(c => c.code.countryCode || (c.code.restOfWorld ? 'REST_OF_WORLD' : '?'));
      cc.forEach(c => { if (c === 'REST_OF_WORLD') row = true; else zoneCountries.add(c); });
      console.log(`  ZONE "${z.zone.name}" countries=${cc.length}: ${cc.join(' ')}`);
      for (const md of z.methodDefinitions.nodes) {
        const price = md.rateProvider?.price ? `${md.rateProvider.price.amount} ${md.rateProvider.price.currencyCode}` : '(non-static)';
        const cond = (md.methodConditions || []).map(c => `${c.field} ${c.operator} ${c.conditionCriteria?.amount ?? ''} ${c.conditionCriteria?.currencyCode ?? ''}`.trim()).join(' & ');
        console.log(`    METHOD "${md.name}" active=${md.active} price=${price} cond=[${cond}] desc=${JSON.stringify(md.description || '')}`);
      }
    }
  }
}
const mktCountries = new Set();
for (const mk of m.markets.nodes) {
  const regs = mk.conditions?.regionsCondition?.regions?.nodes || [];
  regs.forEach(r => r.code && mktCountries.add(r.code));
  console.log(`MARKET "${mk.name}" handle=${mk.handle} status=${mk.status} type=${mk.type} regions=${regs.length}`);
}
const noRate = [...mktCountries].filter(c => !zoneCountries.has(c));
console.log(`SUMMARY zoneCountries=${zoneCountries.size} restOfWorldZone=${row} marketCountries=${mktCountries.size} marketCountriesWithoutZoneRate=${row ? 0 : noRate.length}${s ? ` shipsToCountries=${s.shipsToCountries.length}` : ''}`);

const fs = require('fs');
let s = fs.readFileSync('D:/tiktok-dtc/data/店铺/fix/_live_markets.json', 'utf8').replace(/^\uFEFF/, '');
const i = s.indexOf('{"data"');
if (i < 0) { console.log('NO DATA MARKER'); process.exit(1); }
const j = JSON.parse(s.slice(i));
for (const m of j.data.markets.nodes) {
  const regions = m.regions.nodes.map(r => r.code || r.name).join(',');
  const cur = m.currencySettings && m.currencySettings.baseCurrency && m.currencySettings.baseCurrency.currencyCode;
  console.log(`${m.handle} | enabled=${m.enabled} primary=${m.primary} | regions(${m.regions.nodes.length})=${regions} | baseCurrency=${cur}`);
}

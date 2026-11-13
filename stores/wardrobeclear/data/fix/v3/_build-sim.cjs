const fs = require('fs');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const snap = read('stores/wardrobeclear/data/fix/v3/live-market-snapshot.json');
const geo = read('stores/wardrobeclear/data/fix/v3/live-market-geo.json');
const del = read('stores/wardrobeclear/data/fix/v3/live-delivery.json');
const m = snap.data.markets.nodes[0];
const regions = m.conditions.regionsCondition.regions.nodes.filter(r => r.code !== 'SG');
const out = {
  data: {
    shop: {
      name: snap.data.shop.name,
      currencyCode: snap.data.shop.currencyCode,
      shipsToCountries: snap.data.shop.shipsToCountries.filter(c => c !== 'SG'),
    },
    backupRegion: { code: 'US', name: 'United States' },
    availableBackupRegions: geo.data.availableBackupRegions.filter(r => r.code !== 'SG'),
    markets: {
      nodes: [{
        id: m.id, name: m.name, handle: m.handle, primary: m.primary, status: m.status, type: m.type,
        conditions: {
          conditionTypes: m.conditions.conditionTypes,
          regionsCondition: { applicationLevel: m.conditions.regionsCondition.applicationLevel, regions: { nodes: regions } },
        },
      }],
    },
    deliveryProfiles: del.data.deliveryProfiles,
  },
};
fs.writeFileSync('stores/wardrobeclear/data/fix/v3/_selftest-after-simulated.json', JSON.stringify(out, null, 1));
console.log('simulated after written');

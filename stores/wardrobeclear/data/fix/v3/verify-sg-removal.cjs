const fs = require('fs');
const path = process.argv[2] || 'stores/wardrobeclear/data/fix/v3/sg-removal-after.json';
const raw = fs.readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const j = JSON.parse(raw);
const d = j.data || j;
const EXPECTED = ['AT','BE','BG','CA','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK','US'];
const fails = [];
const ok = [];
function check(cond, label, detail) {
  if (cond) ok.push(label + (detail ? ' (' + detail + ')' : ''));
  else fails.push(label + (detail ? ' -> ' + detail : ''));
}
// 1. shipsToCountries
const ships = (d.shop && d.shop.shipsToCountries) || [];
const shipsSorted = ships.slice().sort();
check(ships.length === 30, 'shipsToCountries = 30 国', '实际 ' + ships.length + ' 国');
check(!ships.includes('SG'), 'shipsToCountries 无 SG');
check(JSON.stringify(shipsSorted) === JSON.stringify(EXPECTED), 'shipsToCountries 恰为 US+CA+GB+EU27', JSON.stringify(shipsSorted));
// 2. market regions
const m = (d.markets && d.markets.nodes && d.markets.nodes[0]) || {};
const regions = (((m.conditions || {}).regionsCondition || {}).regions || {}).nodes || [];
const codes = regions.map(r => r.code).sort();
check(codes.length === 30, 'market 区域 = 30 国', '实际 ' + codes.length);
check(!codes.includes('SG'), 'market 区域无 SG');
check(JSON.stringify(codes) === JSON.stringify(EXPECTED), 'market 区域恰为 US+CA+GB+EU27', JSON.stringify(codes));
check(m.status === 'ACTIVE', 'market status 仍 ACTIVE', String(m.status));
// 3. backup region
const backup = (d.backupRegion && d.backupRegion.code) || (d.backupRegion && d.backupRegion.code);
const backupCode = d.backupRegion && (d.backupRegion.code || '');
check(backupCode === 'US', 'backupRegion = US', String(backupCode));
const avail = (d.availableBackupRegions || []).map(r => r.code).sort();
check(avail.length === 30, 'availableBackupRegions = 30 国', '实际 ' + avail.length);
check(!avail.includes('SG'), 'availableBackupRegions 无 SG');
// 4. delivery profiles unchanged
const profiles = (d.deliveryProfiles && d.deliveryProfiles.nodes) || [];
check(profiles.length === 1, '配送方案仍 1 个', '实际 ' + profiles.length);
const zones = profiles.flatMap(p => (p.profileLocationGroups || []).flatMap(g => (g.locationGroupZones || {}).nodes || []));
const domestic = zones.find(z => z.zone && z.zone.name === 'Domestic');
const intl = zones.find(z => z.zone && z.zone.name === 'International');
if (domestic) {
  const dcc = (domestic.zone.countries || []).map(c => c.code.countryCode);
  check(dcc.length === 1 && dcc[0] === 'SG', 'Domestic SG zone 保留（回滚保险）', JSON.stringify(dcc));
  check((domestic.methodDefinitions.nodes || []).length === 3, 'Domestic 3 条费率保留', String((domestic.methodDefinitions.nodes || []).length));
} else fails.push('Domestic zone 缺失（不应被删除）');
if (intl) {
  const icc = (intl.zone.countries || []).map(c => c.code.countryCode).sort();
  check(icc.length === 30 && !icc.includes('SG'), 'International zone 30 国且无 SG', '实际 ' + icc.length + (icc.includes('SG') ? ' 含SG' : ''));
} else fails.push('International zone 缺失');
// report
for (const l of ok) console.log('PASS  ' + l);
for (const l of fails) console.log('FAIL  ' + l);
console.log('\n' + (fails.length === 0 ? 'ALL PASS' : fails.length + ' FAILED'));
process.exit(fails.length === 0 ? 0 : 1);

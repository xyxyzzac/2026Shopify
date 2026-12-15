const fs = require('fs');
const p = 'stores/tz10ag-fj/data/店铺/g2-camera-2026-11-28/source.json';
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
console.log('KEYS=' + Object.keys(j).join(','));
console.log('--- TEXT ---');
console.log(j.text || '(none)');

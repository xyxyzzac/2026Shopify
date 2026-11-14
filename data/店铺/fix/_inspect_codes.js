const fs = require('fs');
let s = fs.readFileSync('D:/tiktok-dtc/data/店铺/fix/_live_markets_codes.json', 'utf8').replace(/^\uFEFF/, '');
console.log(JSON.stringify(s.slice(0, 200)));
const codes = [...s.matchAll(/"code":\s*"([A-Z]{2})"/g)].map(m => m[1]);
const enabled = [...s.matchAll(/"enabled":\s*(true|false)/g)].map(m => m[1]);
const primary = [...s.matchAll(/"primary":\s*(true|false)/g)].map(m => m[1]);
console.log('codes(' + codes.length + '):', codes.join(','));
console.log('enabled:', enabled.join(','), 'primary:', primary.join(','));

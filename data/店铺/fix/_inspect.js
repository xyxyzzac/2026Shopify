const fs = require('fs');
let s = fs.readFileSync('D:/tiktok-dtc/data/店铺/fix/_live_markets.json', 'utf8');
console.log(JSON.stringify(s.slice(0, 300)));
console.log('len', s.length);
console.log('idx data', s.indexOf('"data"'));
console.log('idx markets', s.indexOf('markets'));
console.log('tail', JSON.stringify(s.slice(-200)));

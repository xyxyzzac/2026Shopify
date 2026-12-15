const fs = require('fs');
const path = require('path');
const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'theme-files-all.json'), 'utf8')).nodes.map((x) => x.filename);
const snips = all.filter((x) => x.startsWith('snippets/'));
console.log('SNIPPETS_COUNT', snips.length);
console.log(snips.join('\n'));
console.log('--- KEYWORD MATCH (any path) ---');
console.log(all.filter((x) => /review|size|chart|sticky|trust|payment|deliver|ship|guarantee|breadcrumb/i.test(x)).join('\n'));

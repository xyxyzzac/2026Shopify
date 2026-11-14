const fs = require('fs');
const path = process.argv[2];
const raw = fs.readFileSync(path, 'utf8');
const m = raw.match(/^(\s*\/\*[\s\S]*?\*\/\r?\n?)/);
const header = m ? m[1] : '';
const body = raw.slice(header.length);
const obj = JSON.parse(body);

const MAP = {
  'Hassle-free returns. 30-day postage paid returns': 'Hassle-free returns within 30 days',
  'Enjoy Free Express Shipping on orders over $30': 'Free standard shipping on orders over S$110'
};

let changed = 0;
for (const key of Object.keys(obj.sections)) {
  if (!/^announcement/.test(key)) continue;
  const blocks = obj.sections[key].blocks || {};
  for (const bk of Object.keys(blocks)) {
    const cur = blocks[bk].settings && blocks[bk].settings.text;
    if (typeof cur !== 'string') continue;
    const clean = cur.replace(/&nbsp;/g, '').trim();
    if (MAP[clean]) {
      blocks[bk].settings.text = MAP[clean];
      console.log('block', bk, '|', clean, '->', MAP[clean]);
      changed++;
    }
  }
}

const newBody = JSON.stringify(obj, null, 2) + '\n';
fs.writeFileSync(path, header + newBody, 'utf8');
console.log('changed blocks:', changed);
console.log('bytes:', body.length, '->', newBody.length);

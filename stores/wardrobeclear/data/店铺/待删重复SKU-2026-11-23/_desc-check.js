const fs = require('fs');
const p = require('path');
const dir = 'stores/wardrobeclear/data/店铺/待删重复SKU-2026-11-23';
const ids = [15454997283049, 15455001116905, 15455000953065];
for (const id of ids) {
  const s = JSON.parse(fs.readFileSync(p.join(dir, 'snapshot-' + id + '.json'), 'utf8'));
  const d = s.description || '';
  const flat = d.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const c4 = (d.match(/4[\s-]?pack/gi) || []).length;
  const cSet = (d.match(/4\s*pieces|set of 4|pack of 4/gi) || []).length;
  console.log('=====', id, '| title:', s.title);
  console.log('  descLen', d.length, '| 4-pack hits', c4, '| set-of-4 hits', cSet);
  console.log('  head:', flat.slice(0, 300));
  console.log('');
}

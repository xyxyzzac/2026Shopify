// DeliveryCountry / DeliveryCountryCodeOrRestOfWorld 的字段
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q) => (await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q }) })).json();
(async () => {
  const r = await g(`{
    dc: __type(name:"DeliveryCountry"){ kind fields{ name type{ kind name ofType{ kind name ofType{ kind name } } } } }
    union: __type(name:"DeliveryCountryCodeOrRestOfWorld"){ kind possibleTypes{ name fields{ name } } }
    dlg: __type(name:"DeliveryLocationGroup"){ fields{ name } }
  }`);
  const show = (label, t) => {
    if (!t) return console.log(label + ': 无');
    if (t.fields) { console.log(label + ' (' + t.kind + '):'); for (const f of t.fields) { let x = f.type, ch = []; while (x) { ch.push(x.kind + (x.name ? ':' + x.name : '')); x = x.ofType; } console.log('  ' + f.name + ' → ' + ch.join(' > ')); } }
    if (t.possibleTypes) { console.log(label + ' 可能类型:'); for (const p of t.possibleTypes) console.log('  ' + p.name + ' fields=' + (p.fields || []).map(f => f.name).join(',')); }
  };
  show('DeliveryCountry', r.data.dc);
  show('DeliveryCountryCodeOrRestOfWorld', r.data.union);
  show('DeliveryLocationGroup', r.data.dlg);
})().catch(e => { console.error('ERR', e.message); process.exit(1); });

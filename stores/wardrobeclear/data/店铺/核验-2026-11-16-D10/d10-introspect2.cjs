// D10 步骤 0b：DeliveryZone.countries / countriesInAnyZone 的深层类型
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const g = async (q) => (await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query: q }) })).json();
(async () => {
  const q = `{
    zone: __type(name:"DeliveryZone"){ fields{ name type{ kind name ofType{ kind name ofType{ kind name ofType{ kind name } } } } } }
    dlg: __type(name:"DeliveryProfileLocationGroup"){ fields{ name type{ kind name ofType{ kind name ofType{ kind name } } } } }
    mrc: __type(name:"MarketRegionConnection"){ fields{ name type{ kind name } } }
  }`;
  const r = await g(q);
  const show = (label, t) => {
    if (!t) return console.log(label + ': 无');
    for (const f of t.fields || []) {
      const chain = [];
      let x = f.type;
      while (x) { chain.push(x.kind + (x.name ? ':' + x.name : '')); x = x.ofType; }
      console.log(label + '.' + f.name + ' → ' + chain.join(' > '));
    }
  };
  show('DeliveryZone', r.data.zone);
  show('DeliveryProfileLocationGroup', r.data.dlg);
  console.log(JSON.stringify(r.errors || null));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });

const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10/graphql.json`;

async function q(query) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': tok }, body: JSON.stringify({ query }) });
  const j = await r.json();
  return j;
}

(async () => {
  const j = await q(`{
    __type(name: "Mutation") {
      fields(includeDeprecated: false) {
        name
        args { name type { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name } } } } } }
      }
    }
  }`);
  const f = j.data.__type.fields.find((x) => x.name === 'collectionReorderProducts');
  console.log('args=' + JSON.stringify(f.args));

  // find input type of moves
  const argMoves = f.args.find((a) => a.name === 'moves');
  let t = argMoves.type; const chain = [];
  while (t) { chain.push(t.kind + ':' + (t.name || '')); t = t.ofType; }
  console.log('moves_chain=' + chain.join(' > '));
  const inputName = chain.map((c) => c.split(':')[1]).filter(Boolean).pop();
  console.log('input_name=' + inputName);

  const j2 = await q(`{ __type(name: "${inputName}") { name kind inputFields { name type { kind name ofType { kind name } } } } }`);
  console.log('input_fields=' + JSON.stringify(j2.data ? j2.data.__type : j2));
})().catch((e) => { console.log('ERR ' + e.message); process.exit(3); });

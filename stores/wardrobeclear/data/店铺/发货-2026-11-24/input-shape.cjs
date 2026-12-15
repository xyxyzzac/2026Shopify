// 只读：解析 lineItemsByFulfillmentOrder 的元素类型名与其字段（写变更单要能给出确切 payload）
const fs = require('fs');
const STORE = 'xhj8pg-ir.myshopify.com';
const API = '2025-07';
const OUTDIR = 'stores/wardrobeclear/data/店铺/发货-2026-11-24';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;

async function gql(query) {
  const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query }),
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  return j;
}

function unwrap(t) {
  const chain = [];
  while (t) {
    if (t.kind === 'NON_NULL' || t.kind === 'LIST') { chain.push(t.kind); t = t.ofType; }
    else { chain.push(t.kind + ':' + t.name); break; }
  }
  return chain;
}

(async () => {
  const j = await gql(`{ fin: __type(name: "FulfillmentInput") { inputFields { name type { kind name ofType { kind name ofType { kind name ofType { kind name ofType { kind name } } } } } } } }`);
  const out = { at: new Date().toISOString(), raw: j };
  const fields = j?.data?.fin?.inputFields || [];
  for (const f of fields) {
    const c = unwrap(f.type);
    out[f.name] = c;
    console.log(f.name, '=>', c.join(' > '));
  }
  const elem = (out.lineItemsByFulfillmentOrder || []).filter((x) => x.startsWith('OBJECT')).map((x) => x.split(':')[1]);
  out.elementType = elem;
  console.log('element type:', elem);
  if (elem[0]) {
    const e = await gql(`{ t: __type(name: "${elem[0]}") { kind inputFields { name type { kind name ofType { kind name ofType { kind name } } } } fields { name } } }`);
    out.elementIntrospection = e;
    const ifs = e?.data?.t?.inputFields || [];
    console.log('fields of', elem[0], ':', ifs.map((f) => `${f.name}: ${unwrap(f.type).join('>')}`).join(' | '));
    const inner = ifs.find((f) => f.name === 'fulfillmentOrderLineItems');
    if (inner) {
      const names = unwrap(inner.type).filter((x) => x.startsWith('OBJECT')).map((x) => x.split(':')[1]);
      if (names[0]) {
        const n = await gql(`{ t: __type(name: "${names[0]}") { inputFields { name type { kind name ofType { kind name } } } } }`);
        out.innerType = n;
        console.log('inner', names[0], ':', (n?.data?.t?.inputFields || []).map((f) => `${f.name}: ${unwrap(f.type).join('>')}`).join(' | '));
      }
    }
  }
  fs.writeFileSync(`${OUTDIR}/input-shape.json`, JSON.stringify(out, null, 1), 'utf8');
})();

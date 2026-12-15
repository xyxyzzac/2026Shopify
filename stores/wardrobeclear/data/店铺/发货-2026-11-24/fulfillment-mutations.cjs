// 只读：列出 fulfillment* 相关 mutation 与其入参（变更单里回滚/改号要写确切名字，不能猜）
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;
const q = `{ m: __type(name: "Mutation") { fields { name args { name type { kind name ofType { kind name ofType { kind name } } } } } } }`;

function typeStr(t) {
  if (!t) return '?';
  if (t.kind === 'NON_NULL') return typeStr(t.ofType) + '!';
  if (t.kind === 'LIST') return '[' + typeStr(t.ofType) + ']';
  return t.name || '?';
}

(async () => {
  const r = await fetch('https://xhj8pg-ir.myshopify.com/admin/api/2025-07/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query: q }),
  });
  const j = await r.json();
  const fields = (j?.data?.m?.fields || []).filter((f) => /fulfillment/i.test(f.name));
  const out = {};
  for (const f of fields) {
    out[f.name] = f.args.map((a) => `${a.name}: ${typeStr(a.type)}`);
    console.log(f.name, '(' + out[f.name].join(', ') + ')');
  }
  fs.writeFileSync('stores/wardrobeclear/data/店铺/发货-2026-11-24/fulfillment-mutations.json', JSON.stringify(out, null, 1), 'utf8');
})();

// D1 变更单取证：只读 introspection，确认本店 API 版本下可用的折扣码变更手段
// 只发 query，不发 mutation。
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const WS = 'C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';
const API = '2024-10';

const Q = `{
  __schema {
    mutationType { fields { name args { name type { name kind ofType { name kind } } } } }
    types { name kind }
  }
}`;

const Q_INPUT = (name) => `{
  __type(name: "${name}") { name kind inputFields { name type { name kind ofType { name kind } } } }
}`;

(async () => {
  const j = JSON.parse(fs.readFileSync(path.join(WS, '.tools/secrets/store-token.json'), 'utf8'));
  const token = j.access_token;
  const url = 'https://xhj8pg-ir.myshopify.com/admin/api/' + API + '/graphql.json';
  const gql = async (query) => {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': String(token) },
      body: JSON.stringify({ query }),
    });
    const text = await r.text();
    let gj; try { gj = JSON.parse(text); } catch (e) { gj = { parseError: e.message, head: text.slice(0, 300) }; }
    return { status: r.status, gj };
  };

  const out = { apiVersion: API, measuredAt: new Date().toISOString() };
  const r1 = await gql(Q);
  out.schemaStatus = r1.status;
  const fields = r1.gj && r1.gj.data && r1.gj.data.__schema ? r1.gj.data.__schema.mutationType.fields : [];
  out.discountMutationFields = fields.filter((f) => /discount/i.test(f.name)).map((f) => ({ name: f.name, args: f.args.map((a) => a.name + ':' + (a.type.name || (a.type.ofType && a.type.ofType.name))) }));
  out.discountTypeNames = (r1.gj && r1.gj.data && r1.gj.data.__schema ? r1.gj.data.__schema.types : []).filter((t) => /Discount/i.test(t.name)).map((t) => t.name);

  for (const tn of ['DiscountCodeBasicInput', 'DiscountCodeFreeShippingInput']) {
    const r = await gql(Q_INPUT(tn));
    const t = r.gj && r.gj.data && r.gj.data.__type;
    out[tn] = t ? { fields: t.inputFields.map((f) => f.name + ':' + (f.type.name || (f.type.ofType && f.type.ofType.name))) } : { status: r.status, errors: r.gj && r.gj.errors };
  }

  fs.writeFileSync(path.join(OUT, 'introspect-discount-mutations.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('status', out.schemaStatus);
  console.log('discount mutations:', out.discountMutationFields.map((f) => f.name).join(', '));
  for (const tn of ['DiscountCodeBasicInput', 'DiscountCodeFreeShippingInput']) {
    console.log(tn, ':', JSON.stringify(out[tn]).slice(0, 600));
  }
})().catch((e) => console.log('ERR', e && e.message));

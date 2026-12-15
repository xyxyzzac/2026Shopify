// D19 只读：WC 政策页原文（shopPolicy），另查 8 语种里的 policy 译文覆盖
const fs = require('fs');
const path = require('path');
const STORE = 'xhj8pg-ir.myshopify.com';
const API = '2025-07';
const OUTDIR = 'stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;

async function gql(query, variables) {
  const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  return { status: r.status, json: j };
}

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const out = { at: new Date().toISOString() };

  // 1) 政策页全文（所有类型，先看有哪些）
  const p = await gql(`{
    shop {
      shopPolicies { type id title body updatedAt url }
      primaryDomain { url }
    }
  }`);
  out.policies = p;
  const pols = p.json?.data?.shop?.shopPolicies || [];
  console.log('policies http', p.status, 'count', pols.length);
  for (const pol of pols) {
    console.log(`${pol.type} | ${pol.title} | updatedAt=${pol.updatedAt} | url=${pol.url} | bodyLen=${pol.body ? pol.body.length : 0}`);
  }

  // 2) 单取 shipping policy
  const sp = await gql(`{ shopPolicy(type: SHIPPING_POLICY) { id title body updatedAt url } }`);
  out.shippingPolicy = sp;
  const body = sp.json?.data?.shopPolicy?.body || '';
  console.log('shippingPolicy http', sp.status, 'bodyLen', body.length);

  fs.writeFileSync(path.join(OUTDIR, 'wc-policies.json'), JSON.stringify(out, null, 1), 'utf8');
  if (body) {
    fs.writeFileSync(path.join(OUTDIR, 'wc-shipping-policy.html'), body, 'utf8');
    console.log('wrote wc-shipping-policy.html bytes', Buffer.byteLength(body, 'utf8'));
    const plain = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    fs.writeFileSync(path.join(OUTDIR, 'wc-shipping-policy.txt'), plain, 'utf8');
    console.log('plain text len', plain.length);
    console.log('---- PLAIN ----');
    console.log(plain);
  }
  if (sp.json?.errors) console.log('ERRORS', JSON.stringify(sp.json.errors).slice(0, 500));
})();

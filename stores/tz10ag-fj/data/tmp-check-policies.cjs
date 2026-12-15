const fs = require('fs');
const crypto = require('crypto');
const t = JSON.parse(fs.readFileSync('.tools/secrets/store-token-glomyx.json', 'utf8'));
const token = t.access_token || t.accessToken;
const shop = t.shop || 'tz10ag-fj.myshopify.com';
const url = `https://${shop}/admin/api/2025-07/graphql.json`;

async function gql(query, variables) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const count = (s, n) => (s || '').split(n).length - 1;

(async () => {
  const d1 = await gql(`{ shop { shopPolicies { id type body } } }`);
  const pol = {};
  for (const p of d1.shop.shopPolicies) pol[p.type] = p.body;
  const d2 = await gql(`{ pages(first: 5, query: "handle:return-policy") { nodes { title handle body } } }`);
  const pg = d2.pages.nodes.find(x => x.handle === 'return-policy') || d2.pages.nodes[0] || null;
  const pageBody = pg ? pg.body : null;

  const out = {
    fetchedAt: new Date().toISOString(),
    refundPolicy: {
      len: (pol.REFUND_POLICY || '').length,
      sha256: crypto.createHash('sha256').update(pol.REFUND_POLICY || '').digest('hex'),
      has30: count(pol.REFUND_POLICY, '30 calendar days'),
      has14: count(pol.REFUND_POLICY, '14 calendar days'),
      has10bd: count(pol.REFUND_POLICY, '10 business days'),
      has57: count(pol.REFUND_POLICY, '5–7'),
      has35: count(pol.REFUND_POLICY, '3–5'),
      hasVoluntary: count(pol.REFUND_POLICY, 'voluntary')
    },
    returnPage: {
      title: pg ? pg.title : null,
      len: (pageBody || '').length,
      sha256: crypto.createHash('sha256').update(pageBody || '').digest('hex'),
      has30: count(pageBody, '30 calendar days'),
      has14: count(pageBody, '14 calendar days'),
      has10bd: count(pageBody, '10 business days'),
      has57: count(pageBody, '5–7'),
      has35: count(pageBody, '3–5'),
      hasVoluntary: count(pageBody, 'voluntary')
    },
    policyTypes: Object.keys(pol)
  };
  fs.writeFileSync('stores/tz10ag-fj/data/tmp-check-policies.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });

/* V5：测 profile 顶层 name 是否可写（区分"整条 mutation 静默失效" vs "仅 zone 更新不支持"） */
const fs = require('fs');
const STORE = 'tz10ag-fj.myshopify.com', API = '2025-07';
const PROFILE = 'gid://shopify/DeliveryProfile/118891413592';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
async function gql(q, v) {
  const r = await fetch('https://' + STORE + '/admin/api/' + API + '/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: q, variables: v }) });
  const j = JSON.parse(await r.text()); if (j.errors) return { gqlErrors: j.errors }; return j.data;
}
const Q = 'query{ deliveryProfiles(first: 5){ nodes { id name default } } }';
(async () => {
  const s0 = await gql(Q); console.log('BEFORE ' + JSON.stringify(s0.deliveryProfiles.nodes));
  const M = 'mutation($id: ID!, $profile: DeliveryProfileInput!){ deliveryProfileUpdate(id: $id, profile: $profile){ profile { id name } userErrors { field message } } }';
  const a = await gql(M, { id: PROFILE, profile: { name: '通用方案 QA' } });
  console.log('MUTATE ' + JSON.stringify(a).slice(0, 500));
  const s1 = await gql(Q); console.log('AFTER ' + JSON.stringify(s1.deliveryProfiles.nodes));
  // 还原
  const b = await gql(M, { id: PROFILE, profile: { name: '通用方案' } });
  const s2 = await gql(Q); console.log('REVERT ' + JSON.stringify(b).slice(0, 300) + ' | FINAL ' + JSON.stringify(s2.deliveryProfiles.nodes));
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });

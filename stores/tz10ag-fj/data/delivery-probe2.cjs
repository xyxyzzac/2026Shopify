/* task-9 可写性实验 第二轮：更多 payload 变体 + method 改名，全部回读验证并还原 */
const fs = require('fs');
const STORE = 'tz10ag-fj.myshopify.com', API = '2025-07';
const PROFILE = 'gid://shopify/DeliveryProfile/118891413592';
const LG = 'gid://shopify/DeliveryLocationGroup/120416600152';
const ZONE = 'gid://shopify/DeliveryZone/517470715992';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
async function gql(q, v) {
  const r = await fetch('https://' + STORE + '/admin/api/' + API + '/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: q, variables: v }) });
  const j = JSON.parse(await r.text()); if (j.errors) return { gqlErrors: j.errors }; return j.data;
}
const Q = 'query{ deliveryProfile(id: "' + PROFILE + '"){ name profileLocationGroups { locationGroup { id } locationGroupZones(first: 20){ nodes { zone { id name countries { code { countryCode } } } methodDefinitions(first: 20){ nodes { id name active rateProvider { ... on DeliveryRateDefinition { id price { amount currencyCode } } } } } } } } } }';
async function snap() {
  const d = await gql(Q); if (d.gqlErrors) return { errors: d.gqlErrors };
  const p = d.deliveryProfile;
  const z = p.profileLocationGroups[0].locationGroupZones.nodes[0];
  return { profileName: p.name, zoneName: z.zone.name, countries: z.zone.countries.map(c => c.code.countryCode), methods: z.methodDefinitions.nodes.map(m => ({ id: m.id, name: m.name, rateId: m.rateProvider && m.rateProvider.id, price: m.rateProvider && m.rateProvider.price && m.rateProvider.price.amount })) };
}
const M = 'mutation($id: ID!, $profile: DeliveryProfileInput!){ deliveryProfileUpdate(id: $id, profile: $profile){ profile { id name } userErrors { field message } } }';
const log = [];
async function attempt(label, profile) {
  const res = await gql(M, { id: PROFILE, profile });
  const s = await snap();
  log.push({ label, profile, response: res, readback: s });
  console.log(label + ' => userErrors=' + (res.gqlErrors ? 'GQL:' + JSON.stringify(res.gqlErrors).slice(0,300) : JSON.stringify(res.deliveryProfileUpdate.userErrors)) + ' | zone=' + s.zoneName + ' | methods=' + JSON.stringify((s.methods||[]).map(m=>m.name+'@'+m.price)));
  return s;
}
(async () => {
  const base = await snap();
  console.log('BASE ' + JSON.stringify(base));

  // V2: zonesToUpdate 带 countries
  await attempt('V2 zonesToUpdate(id,name,countries)', { profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic QA-probe', countries: [{ code: 'US' }] }] }] });
  await attempt('V2 revert', { profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic', countries: [{ code: 'US' }] }] }] });

  // V3: 带 profile name
  await attempt('V3 +profile.name', { name: '通用方案', profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic QA-probe', countries: [{ code: 'US' }] }] }] });
  await attempt('V3 revert', { name: '通用方案', profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic', countries: [{ code: 'US' }] }] }] });

  // V4: 改 method 名（Express -> Express QA -> 回）
  const express = base.methods.find(m => m.name === 'Express');
  if (express) {
    await attempt('V4 methodDefinitionsToUpdate(name=Express QA)', { profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic', countries: [{ code: 'US' }], methodDefinitionsToUpdate: [{ id: express.id, name: 'Express QA', active: true, rateDefinition: { id: express.rateId, price: { amount: '15.0', currencyCode: 'USD' } } }] }] }] });
    await attempt('V4 revert', { profileLocationGroups: [{ id: LG, zonesToUpdate: [{ id: ZONE, name: 'Domestic', countries: [{ code: 'US' }], methodDefinitionsToUpdate: [{ id: express.id, name: 'Express', active: true, rateDefinition: { id: express.rateId, price: { amount: '15.0', currencyCode: 'USD' } } }] }] }] });
  }
  const final = await snap();
  const restored = final.zoneName === 'Domestic' && final.methods.length === base.methods.length && final.methods.every((m,i) => m.name === base.methods[i].name && String(m.price) === String(base.methods[i].price));
  fs.writeFileSync('stores/tz10ag-fj/data/delivery/writability-probe-2.json', JSON.stringify({ testedAt: new Date().toISOString(), base, log, final, writable: log.some(l => l.readback && (String(l.readback.zoneName).includes('QA-probe') || (l.readback.methods||[]).some(m=>m.name.includes('QA')))), restored }, null, 1));
  console.log('FINAL ' + JSON.stringify(final) + ' | restored=' + restored);
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });

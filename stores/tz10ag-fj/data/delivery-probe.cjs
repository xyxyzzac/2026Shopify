/*
 * task-9 步骤1：delivery API 可写性对照实验
 * 只做一件事：把 zone 名 Domestic -> "Domestic QA-probe" -> 改回 Domestic，全程回读验证
 * 不改费率、不改国家、不动 MAIN 以外的任何东西
 */
const fs = require('fs');
const STORE = 'tz10ag-fj.myshopify.com';
const API = '2025-07';
const PROFILE = 'gid://shopify/DeliveryProfile/118891413592';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
async function gql(query, variables) {
  const r = await fetch('https://' + STORE + '/admin/api/' + API + '/graphql.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const j = JSON.parse(await r.text());
  if (j.errors) return { gqlErrors: j.errors };
  return j.data;
}
const Q_PROFILE = 'query($id: ID!){ deliveryProfile(id: $id){ id name default profileLocationGroups { locationGroup { id } locationGroupZones(first: 20){ nodes { zone { id name countries { code { countryCode } } } methodDefinitionCounts { rateDefinitionsCount participantDefinitionsCount } methodDefinitions(first: 20){ nodes { id name active rateProvider { __typename ... on DeliveryRateDefinition { price { amount currencyCode } } } methodConditions { id field operator conditionCriteria { ... on MoneyV2 { amount currencyCode } } } } } } } } } }';
async function readProfile() {
  const d = await gql(Q_PROFILE, { id: PROFILE });
  if (d.gqlErrors) return { errors: d.gqlErrors };
  const zones = d.deliveryProfile.profileLocationGroups.flatMap(g => g.locationGroupZones.nodes);
  return {
    profileId: d.deliveryProfile.id,
    locationGroups: d.deliveryProfile.profileLocationGroups.map(g => g.locationGroup.id),
    zones: zones.map(z => ({ zoneId: z.zone.id, zoneName: z.zone.name, countries: z.zone.countries.map(c => c.code.countryCode), methods: z.methodDefinitions.nodes.map(m => ({ id: m.id, name: m.name, active: m.active, price: m.rateProvider.price ? m.rateProvider.price.amount + ' ' + m.rateProvider.price.currencyCode : null, conditions: (m.methodConditions || []).map(c => ({ field: c.field, operator: c.operator, amount: c.conditionCriteria && c.conditionCriteria.amount, currency: c.conditionCriteria && c.conditionCriteria.currencyCode })) })) })),
    raw: d.deliveryProfile,
  };
}
(async () => {
  fs.mkdirSync('stores/tz10ag-fj/data/delivery', { recursive: true });
  const before = await readProfile();
  fs.writeFileSync('stores/tz10ag-fj/data/delivery/baseline-pre-d27.json', JSON.stringify(before, null, 1));
  console.log('BASELINE zones=' + JSON.stringify(before.zones.map(z => ({ id: z.zoneId, name: z.zoneName, countries: z.countries, methods: z.methods.map(m => m.name + '@' + m.price) }))));
  const lgId = before.locationGroups[0];
  const zone = before.zones[0];

  // 实验 V1：最小 payload（只 id + name）
  const M = 'mutation($id: ID!, $profile: DeliveryProfileInput!){ deliveryProfileUpdate(id: $id, profile: $profile){ profile { id name } userErrors { field message } } }';
  const v1 = await gql(M, { id: PROFILE, profile: { profileLocationGroups: [{ id: lgId, zonesToUpdate: [{ id: zone.zoneId, name: 'Domestic QA-probe' }] }] } });
  console.log('V1 mutation result=' + JSON.stringify(v1).slice(0, 600));
  const afterV1 = await readProfile();
  const nameAfterV1 = afterV1.zones.map(z => z.zoneName).join(',');
  console.log('V1 readback zoneName=' + nameAfterV1 + ' | changed=' + (nameAfterV1.includes('QA-probe')));
  const ratesIntactV1 = JSON.stringify(afterV1.zones.map(z => z.methods.map(m => m.name + '@' + m.price)));
  console.log('V1 readback rates=' + ratesIntactV1);

  // 无论是否成功，尝试改回原名（若已经没变，再试一次等价写法确认）
  const revert = await gql(M, { id: PROFILE, profile: { profileLocationGroups: [{ id: lgId, zonesToUpdate: [{ id: zone.zoneId, name: 'Domestic' }] }] } });
  const afterRevert = await readProfile();
  const nameAfterRevert = afterRevert.zones.map(z => z.zoneName).join(',');
  const ratesAfterRevert = JSON.stringify(afterRevert.zones.map(z => z.methods.map(m => m.name + '@' + m.price)));
  const report = {
    testedAt: new Date().toISOString(),
    baseline: { zones: before.zones.map(z => ({ id: z.zoneId, name: z.zoneName, countries: z.countries, methods: z.methods })) },
    experiment: {
      method: 'deliveryProfileUpdate -> zonesToUpdate(zone.name = "Domestic QA-probe") -> 回读 -> 改回 "Domestic" -> 回读',
      v1: { request: { profileLocationGroups: [{ id: lgId, zonesToUpdate: [{ id: zone.zoneId, name: 'Domestic QA-probe' }] }] }, response: v1, readbackZoneName: nameAfterV1, readbackRates: ratesIntactV1 },
      revert: { response: revert, readbackZoneName: nameAfterRevert, readbackRates: ratesAfterRevert },
    },
    writable: nameAfterV1.includes('QA-probe'),
    restored: nameAfterRevert === 'Domestic',
  };
  fs.writeFileSync('stores/tz10ag-fj/data/delivery/writability-probe.json', JSON.stringify(report, null, 1));
  console.log('RESULT writable=' + report.writable + ' restored=' + report.restored);
  console.log('FINAL zones=' + nameAfterRevert + ' | rates=' + ratesAfterRevert);
})().catch(e => { console.error('ERR ' + e.message); process.exit(1); });

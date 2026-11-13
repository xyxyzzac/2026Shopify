// sample translations + GBP presentment attempt
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables || {} }) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0,300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
(async () => {
  const out = {};
  // 1) theme locale content sample
  const q1 = 'query { translatableResources(first: 5, resourceType: ONLINE_STORE_THEME_LOCALE_CONTENT) { nodes { resourceId translatableContent(first: 3) { key value } translations(locale: "de") { key value } } } }';
  out.themeSample = await gql(q1);
  // 2) product translations sample
  const q2 = 'query { translatableResources(first: 3, resourceType: PRODUCT) { nodes { resourceId translatableContent(first: 5) { key value } translations(locale: "de") { key value } } } }';
  out.productSample = await gql(q2);
  // 3) GBP presentment attempts: market currency settings
  const qMarkets = 'query { markets(first: 10) { nodes { id name handle status primary currencySettings { baseCurrency { currencyCode } localCurrencies } } shop { currencyCode enabledPresentmentCurrencies } } }';
  out.before = await gql(qMarkets);
  const attempts = [];
  // attempt A: International market localCurrencies true
  const intl = out.before.markets.nodes.find(function(m){ return m.handle === 'international'; });
  try {
    const a = await gql('mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name currencySettings { baseCurrency { currencyCode } localCurrencies } } userErrors { field message code } } }', { id: intl.id, input: { currencySettings: { localCurrencies: true } } });
    attempts.push({ attempt: 'intl.localCurrencies=true', result: a.marketUpdate });
  } catch (e) { attempts.push({ attempt: 'intl.localCurrencies=true', error: String(e) }); }
  await sleep(1200);
  // attempt B: US market baseCurrency GBP (should fail / or maybe allowed?) — we test on primary US market? Safer: International market baseCurrency GBP
  try {
    const b = await gql('mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name currencySettings { baseCurrency { currencyCode } localCurrencies } } userErrors { field message code } } }', { id: intl.id, input: { currencySettings: { baseCurrency: 'GBP', localCurrencies: true } } });
    attempts.push({ attempt: 'intl.baseCurrency=GBP', result: b.marketUpdate });
  } catch (e) { attempts.push({ attempt: 'intl.baseCurrency=GBP', error: String(e) }); }
  await sleep(1200);
  out.after = await gql(qMarkets);
  out.attempts = attempts;
  console.log(JSON.stringify(out, null, 1).slice(0, 5000));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-gbp-attempt.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
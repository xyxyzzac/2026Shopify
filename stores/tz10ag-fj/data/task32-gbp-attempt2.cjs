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
  const q1 = 'query { translatableResources(first: 3, resourceType: ONLINE_STORE_THEME_LOCALE_CONTENT) { nodes { resourceId translatableContent { key value } translations(locale: "de") { key value } } } }';
  out.themeSample = await gql(q1);
  const q2 = 'query { translatableResources(first: 3, resourceType: PRODUCT) { nodes { resourceId translatableContent { key value } translations(locale: "de") { key value } } } }';
  out.productSample = await gql(q2);
  const qMarkets = 'query { markets(first: 10) { nodes { id name handle status primary currencySettings { baseCurrency { currencyCode } localCurrencies } } } shop { currencyCode enabledPresentmentCurrencies } }';
  out.before = await gql(qMarkets);
  const intl = out.before.markets.nodes.find(function(m){ return m.handle === 'international'; });
  const attempts = [];
  try {
    const a = await gql('mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name currencySettings { baseCurrency { currencyCode } localCurrencies } } userErrors { field message code } } }', { id: intl.id, input: { currencySettings: { localCurrencies: true } } });
    attempts.push({ attempt: 'intl.localCurrencies=true', result: a.marketUpdate });
  } catch (e) { attempts.push({ attempt: 'intl.localCurrencies=true', error: String(e) }); }
  await sleep(1500);
  try {
    const b = await gql('mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name currencySettings { baseCurrency { currencyCode } localCurrencies } } userErrors { field message code } } }', { id: intl.id, input: { currencySettings: { baseCurrency: 'GBP', localCurrencies: true } } });
    attempts.push({ attempt: 'intl.baseCurrency=GBP', result: b.marketUpdate });
  } catch (e) { attempts.push({ attempt: 'intl.baseCurrency=GBP', error: String(e) }); }
  await sleep(1500);
  out.after = await gql(qMarkets);
  out.attempts = attempts;
  // print compact samples
  const ts = out.themeSample.translatableResources.nodes[0];
  console.log('theme keys:', ts ? ts.translatableContent.length : 0, '| de translations:', ts ? ts.translations.length : 0);
  console.log('theme first 3 de:', JSON.stringify(ts ? ts.translations.slice(0,3) : null));
  const ps = out.productSample.translatableResources.nodes[0];
  console.log('product keys:', ps ? ps.translatableContent.length : 0, '| de translations:', ps ? ps.translations.length : 0);
  console.log('product first 5 keys:', JSON.stringify(ps ? ps.translatableContent.slice(0,5) : null));
  console.log('before presentment:', JSON.stringify(out.before.shop));
  console.log('attempts:', JSON.stringify(attempts, null, 1));
  console.log('after presentment:', JSON.stringify(out.after.shop));
  console.log('after intl currencySettings:', JSON.stringify(out.after.markets.nodes.find(function(m){return m.handle==='international';})));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-gbp-attempt.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables || {} }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
(async () => {
  const out = { at: new Date().toISOString(), steps: [] };
  const mutation = 'mutation($locale: String!, $shopLocale: ShopLocaleInput!) { shopLocaleUpdate(locale: $locale, shopLocale: $shopLocale) { shopLocale { locale name published primary } userErrors { field message } } }';
  for (const loc of ['de','fr','es','it','nl']) {
    const d = await gql(mutation, { locale: loc, shopLocale: { published: false } });
    out.steps.push({ locale: loc, result: d.shopLocaleUpdate });
    console.log(loc, JSON.stringify(d.shopLocaleUpdate));
    await sleep(1200);
  }
  out.after = (await gql('query { shopLocales { locale name primary published } }')).shopLocales;
  console.log('AFTER:', JSON.stringify(out.after));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task35-locales-unpublished.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
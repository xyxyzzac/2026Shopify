// task-32: enable + publish 5 locales, then read back.
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables || {} }) });
  const t = await r.text(); const j = JSON.parse(t);
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 500));
  return j.data;
}
(async () => {
  const out = { enabledAt: new Date().toISOString(), steps: [] };
  const enable = 'mutation($locale: String!) { shopLocaleEnable(locale: $locale) { shopLocale { locale name primary published } userErrors { field message } } }';
  const update = 'mutation($locale: String!, $shopLocale: ShopLocaleInput!) { shopLocaleUpdate(locale: $locale, shopLocale: $shopLocale) { shopLocale { locale name primary published } userErrors { field message } } }';
  for (const loc of ['de','fr','es','it','nl']) {
    try {
      const d = await gql(enable, { locale: loc });
      const rec = { locale: loc, enable: d.shopLocaleEnable };
      await sleep(1500);
      // publish
      const u = await gql(update, { locale: loc, shopLocale: { published: true } });
      rec.update = u.shopLocaleUpdate;
      out.steps.push(rec);
      console.log(JSON.stringify(rec));
    } catch (e) { out.steps.push({ locale: loc, error: String(e) }); console.log(loc, 'ERR', String(e)); }
    await sleep(1500);
  }
  const q = 'query { shopLocales { locale name primary published } }';
  out.after = (await gql(q)).shopLocales;
  console.log('AFTER:', JSON.stringify(out.after));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-locales-enabled.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
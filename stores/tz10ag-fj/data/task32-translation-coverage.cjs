// task-32: measure translation coverage per new locale.
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json', 'utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
const sleep = (ms) => new Promise(function(r){ setTimeout(r, ms); });
async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token }, body: JSON.stringify({ query: query, variables: variables || {} }) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { throw new Error('PARSE ' + t.slice(0, 300)); }
  if (j.errors) throw new Error('GQL ' + JSON.stringify(j.errors).slice(0, 400));
  return j.data;
}
const LOCALES = ['de','fr','es','it','nl'];
const TYPES = ['PRODUCT','PAGE','COLLECTION','SHOP_POLICY','MENU','ONLINE_STORE_THEME_LOCALE_CONTENT'];
const cache = {};
async function fetchType(type) {
  if (cache[type]) return cache[type];
  const all = [];
  let after = null;
  do {
    const q = 'query($t: TranslatableResourceType!, $after: String) { translatableResources(first: 250, after: $after, resourceType: $t) { nodes { resourceId translatableContent { key } } pageInfo { hasNextPage endCursor } } }';
    const d = await gql(q, { t: type, after: after });
    all.push.apply(all, d.translatableResources.nodes);
    after = d.translatableResources.pageInfo.hasNextPage ? d.translatableResources.pageInfo.endCursor : null;
    await sleep(800);
  } while (after);
  cache[type] = all;
  console.log(type + ' resources: ' + all.length);
  return all;
}
(async () => {
  const out = { measuredAt: new Date().toISOString(), locales: {}, resources: {} };
  const resources = {};
  for (const t of TYPES) {
    try { resources[t] = await fetchType(t); } catch (e) { resources[t] = []; console.log('ERR fetch ' + t + ': ' + String(e).slice(0, 120)); }
  }
  for (const t of TYPES) out.resources[t] = resources[t].map(function(n){ return { resourceId: n.resourceId, keys: n.translatableContent.map(function(c){ return c.key; }) }; });
  // translations per locale per type (only when resources exist)
  for (const loc of LOCALES) {
    const rec = { perType: {}, totals: { totalKeys: 0, translatedKeys: 0, resourcesWithAnyTranslation: 0, totalResources: 0 } };
    for (const t of TYPES) {
      const list = resources[t];
      if (!list.length) { rec.perType[t] = { resources: 0, totalKeys: 0, translatedKeys: 0, pct: null }; continue; }
      const ids = list.map(function(n){ return n.resourceId; });
      let translatedByRes = {};
      for (let i = 0; i < ids.length; i += 100) {
        const chunk = ids.slice(i, i + 100);
        const q = 'query($ids: [ID!]!, $loc: String!) { translatableResourcesByIds(first: 100, resourceIds: $ids) { nodes { resourceId translations(locale: $loc) { key } } } }';
        const d = await gql(q, { ids: chunk, loc: loc });
        for (const n of d.translatableResourcesByIds.nodes) translatedByRes[n.resourceId] = n.translations.length;
        await sleep(700);
      }
      let totalKeys = 0, translatedKeys = 0, resWith = 0;
      const keyCount = {};
      for (const n of list) {
        const k = n.translatableContent.length;
        keyCount[n.resourceId] = k;
        totalKeys += k;
        const tr = translatedByRes[n.resourceId] || 0;
        translatedKeys += Math.min(tr, k);
        if (tr > 0) resWith++;
      }
      rec.perType[t] = { resources: list.length, totalKeys: totalKeys, translatedKeys: translatedKeys, pct: totalKeys ? +(translatedKeys / totalKeys * 100).toFixed(1) : null };
      rec.totals.totalKeys += totalKeys;
      rec.totals.translatedKeys += translatedKeys;
      rec.totals.resourcesWithAnyTranslation += resWith;
      rec.totals.totalResources += list.length;
    }
    rec.totals.pct = rec.totals.totalKeys ? +(rec.totals.translatedKeys / rec.totals.totalKeys * 100).toFixed(1) : 0;
    out.locales[loc] = rec;
    console.log('LOCALE ' + loc + ': ' + JSON.stringify(rec.totals) + ' perType=' + JSON.stringify(Object.fromEntries(Object.entries(rec.perType).map(function(e){ return [e[0], e[1].pct + '%(' + e[1].translatedKeys + '/' + e[1].totalKeys + ')']; }))));
  }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task32-translation-coverage.json', JSON.stringify(out, null, 1));
  console.log('SAVED coverage');
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
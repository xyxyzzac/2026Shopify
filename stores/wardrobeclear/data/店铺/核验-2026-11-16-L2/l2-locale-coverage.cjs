// L2 探测 4：副本主题各语种已翻译条数 + 主题内 locale 文件清单（全只读）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const REST = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10';
const COPY = '190232166633';
const LOCALES = ['de', 'fr', 'it', 'es', 'nl', 'pl', 'sv', 'nb', 'en'];

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  return r.json();
}

(async () => {
  const out = { at: new Date().toISOString(), copy: COPY, perLocale: {} };

  const ar = await fetch(`${REST}/themes/${COPY}/assets.json`, { headers: { 'X-Shopify-Access-Token': TOKEN } });
  const aj = await ar.json();
  const keys = (aj.assets || []).map(a => a.key);
  out.localeFiles = keys.filter(k => k.startsWith('locales/'));
  console.log('主题 locales 文件:', out.localeFiles.join(', ') || '(无)');

  const res = `gid://shopify/OnlineStoreThemeLocaleContent/${COPY}`;
  const all = await gql(`{ translatableResource(resourceId: "${res}") { translatableContent { key } } }`);
  const total = all.data.translatableResource.translatableContent.length;
  out.themeStrings = total;
  for (const loc of LOCALES) {
    const q = await gql(`{ translatableResource(resourceId: "${res}") { translations(locale: "${loc}") { key } } }`);
    const n = q.errors ? -1 : q.data.translatableResource.translations.length;
    out.perLocale[loc] = { theme: n };
    console.log(`  ${loc}: 主题串已译 ${n} / ${total}`);
  }

  const samples = {
    product: 'gid://shopify/Product/15454999314665',
    page: 'gid://shopify/Page/167011746025',
  };
  for (const [k, gid] of Object.entries(samples)) {
    const q = await gql(`{ translatableResource(resourceId: "${gid}") { translatableContent { key } } }`);
    const tot = q.data.translatableResource.translatableContent.length;
    out.perLocale[k + 'Total'] = tot;
    for (const loc of LOCALES) {
      const q2 = await gql(`{ translatableResource(resourceId: "${gid}") { translations(locale: "${loc}") { key } } }`);
      out.perLocale[loc][k] = q2.errors ? -1 : q2.data.translatableResource.translations.length;
    }
  }
  console.log('抽样：商品键', out.perLocale.productTotal, '页面键', out.perLocale.pageTotal);
  console.log(JSON.stringify(out.perLocale));

  fs.writeFileSync(path.join(OUT, 'l2-locale-coverage.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('写出 l2-locale-coverage.json');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

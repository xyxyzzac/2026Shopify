// L2 探测 3：翻译工作量实测（全只读）——主题串 / 商品 / 页面 / 政策 / 模板 JSON，按资源类型分项计数
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const COPY = '190232166633';

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  return r.json();
}

// 拉某 resourceType 的全部资源（分页），返回 [{resourceId, keyCount}]
async function allResources(type, keepThemeId) {
  let cursor = null, acc = [];
  for (let i = 0; i < 60; i++) {
    const q = await gql(`query($c: String) { translatableResources(first: 100, after: $c, resourceType: ${type}) {
      nodes { resourceId translatableContent { key } }
      pageInfo { hasNextPage endCursor } } }`, { c: cursor });
    if (q.errors) return { error: q.errors[0].message, acc };
    for (const n of q.data.translatableResources.nodes) {
      if (keepThemeId && !n.resourceId.includes('theme_id=' + keepThemeId) && !n.resourceId.endsWith('/' + keepThemeId)) continue;
      acc.push({ resourceId: n.resourceId, keyCount: n.translatableContent.length });
    }
    if (!q.data.translatableResources.pageInfo.hasNextPage) break;
    cursor = q.data.translatableResources.pageInfo.endCursor;
  }
  return { acc };
}

const out = { at: new Date().toISOString(), copy: COPY };

(async () => {
  // 1. 主题串（locales/en.default.json 的 593 条）——OnlineStoreThemeLocaleContent
  const lc = await allResources('ONLINE_STORE_THEME_LOCALE_CONTENT');
  out.themeLocaleContent = { resources: lc.acc.length, strings: lc.acc.reduce((s, x) => s + x.keyCount, 0), ids: lc.acc.map(x => x.resourceId) };
  console.log('主题语言串资源', out.themeLocaleContent.resources, '串', out.themeLocaleContent.strings);

  // 2. 其他类型逐类计数
  for (const t of ['PRODUCT', 'PAGE', 'SHOP_POLICY', 'SHOP', 'MENU', 'COLLECTION', 'ONLINE_STORE_THEME_SETTINGS_DATA_SECTIONS', 'ONLINE_STORE_THEME_SECTION_GROUP', 'ONLINE_STORE_THEME_JSON_TEMPLATE']) {
    const r = await allResources(t);
    if (r.error) { out[t] = { error: r.error }; console.log(t, 'ERR', r.error); continue; }
    out[t] = { resources: r.acc.length, strings: r.acc.reduce((s, x) => s + x.keyCount, 0) };
    console.log(t, '资源', out[t].resources, '串', out[t].strings);
  }

  // 3. 副本主题语言串的 de 现有译文（应全空）
  const copyLocaleRes = `gid://shopify/OnlineStoreThemeLocaleContent/${COPY}`;
  const q3 = await gql(`{ translatableResource(resourceId: "${copyLocaleRes}") { translatableContent { key } translations(locale: "de") { key value } } }`);
  out.copyLocaleDe = q3.errors ? q3.errors.map(e => e.message) : {
    translatable: q3.data.translatableResource.translatableContent.length,
    deTranslated: q3.data.translatableResource.translations.length,
  };
  console.log('副本主题串 de 译文:', JSON.stringify(out.copyLocaleDe));

  // 4. 政策页可翻译条目（4 类政策的 body 长度 = 工作量）
  const q4 = await gql(`{ shop { shopPolicies { id type body { length } } } }`);
  out.policies = q4.errors ? q4.errors.map(e => e.message) : (q4.data.shop.shopPolicies || []).map(p => ({ type: p.type, chars: p.body ? p.body.length : 0 }));

  // 5. 商品标题正文总字符（翻译量参考）
  const q5 = await gql(`{ products(first: 50) { nodes { id title descriptionHtml } } }`);
  out.products = { count: q5.data.products.nodes.length, titleChars: q5.data.products.nodes.reduce((s, p) => s + p.title.length, 0), bodyChars: q5.data.products.nodes.reduce((s, p) => s + (p.descriptionHtml || '').length, 0) };

  // 6. 页面总字符
  const q6 = await gql(`{ pages(first: 50) { nodes { id handle title body } } }`);
  out.pages = (q6.data.pages.nodes || []).map(p => ({ handle: p.handle, chars: (p.body || '').length }));

  fs.writeFileSync(path.join(OUT, 'l2-workload.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('写出 l2-workload.json');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

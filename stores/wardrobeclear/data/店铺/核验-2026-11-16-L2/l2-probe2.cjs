// L2 探测 2：TranslatableResourceType 枚举真值 + 主题串归属哪个 resourceType + 副本主题可翻译量
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const COPY = '190232166633';

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  return j;
}

const out = {};

(async () => {
  // 1. 枚举真值
  const intro = await gql(`{ __type(name: "TranslatableResourceType") { enumValues { name } } }`);
  out.translatableTypes = (intro.data && intro.data.__type.enumValues || []).map(e => e.name);
  console.log('TranslatableResourceType =', out.translatableTypes.join(', '));

  // 2. 主题 locale 串（locale 内容）按主题 id 取
  for (const t of ['ONLINE_STORE_THEME', 'ONLINE_STORE_THEME_LOCALE_CONTENT']) {
    if (!out.translatableTypes.includes(t)) { console.log(t, '不在枚举里'); continue; }
    const q = await gql(`{ translatableResources(first: 3, resourceType: ${t}) { nodes { resourceId translatableContent { key digest } } } }`);
    out[t] = q.errors ? q.errors.map(e => e.message) : q.data.translatableResources.nodes.map(n => n.resourceId);
    console.log(t, '→', JSON.stringify(out[t]).slice(0, 300));
  }

  // 3. 副本主题 JSON 模板的可翻译条目数（全量翻页）
  let cursor = null, total = 0, resources = 0, sampleKeys = [];
  for (let i = 0; i < 40; i++) {
    const q = await gql(`query($c: String) { translatableResources(first: 100, after: $c, resourceType: ONLINE_STORE_THEME_JSON_TEMPLATE) {
      nodes { resourceId translatableContent { key digest } }
      pageInfo { hasNextPage endCursor } } }`, { c: cursor });
    if (q.errors) { console.log('ERR', q.errors[0].message); break; }
    const nodes = q.data.translatableResources.nodes.filter(n => n.resourceId.includes('theme_id=' + COPY));
    resources += nodes.length;
    for (const n of nodes) { total += n.translatableContent.length; if (sampleKeys.length < 5 && n.translatableContent.length) sampleKeys.push(n.translatableContent[0].key); }
    if (!q.data.translatableResources.pageInfo.hasNextPage) break;
    cursor = q.data.translatableResources.pageInfo.endCursor;
  }
  out.copyJsonTemplate = { resources, strings: total, sampleKeys };
  console.log('副本 JSON 模板可翻译：资源', resources, '串', total);

  // 4. 语言下拉是否已在副本里出现（settings_data 里的开关）
  const asset = await fetch(`https://xhj8pg-ir.myshopify.com/admin/api/2024-10/themes/${COPY}/assets.json?asset[key]=sections/header-group.json`, { headers: { 'X-Shopify-Access-Token': TOKEN } });
  const aj = await asset.json();
  out.headerGroup = aj.asset ? { size: aj.asset.size, updated_at: aj.asset.updated_at } : aj;

  fs.writeFileSync(path.join(OUT, 'l2-probe2.json'), JSON.stringify(out, null, 2), 'utf8');
  console.log('写出 l2-probe2.json');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

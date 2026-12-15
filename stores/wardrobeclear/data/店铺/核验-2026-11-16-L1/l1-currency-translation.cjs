// L1 只读探针 5：货币设置 mutation 的入参类型 + 主题翻译串数量 + 商品/页面/政策可翻译资源计数
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function gql(query, variables) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}/graphql.json`, {
      method: 'POST',
      headers: { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables })
    });
    const t = await r.text();
    if (r.status === 429) { await sleep(2500 * (i + 1)); continue; }
    let j = null; try { j = JSON.parse(t); } catch (e) { }
    return { status: r.status, json: j, raw: t };
  }
  return { status: 429, raw: 'rate limited' };
}

function countLeaves(obj, prefix = '', out = []) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? prefix + '.' + k : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) countLeaves(v, key, out);
    else out.push({ key, value: v });
  }
  return out;
}

(async () => {
  const out = {};

  // 1) marketUpdate 入参类型 + MarketCurrencySettingsUpdateInput
  const mu = await gql(`query { __type(name:"MarketUpdateInput"){ inputFields { name type { kind name ofType { kind name ofType { kind name } } } } } }`);
  out.marketUpdateInput = mu.json;
  const f = mu.json && mu.json.data && mu.json.data.__type && mu.json.data.__type.inputFields;
  console.log('MarketUpdateInput:', f ? f.map(x => x.name).join(', ') : JSON.stringify(mu.json).slice(0, 300));

  const mcs = await gql(`query { t:__type(name:"MarketCurrencySettingsUpdateInput"){ inputFields { name type { kind name ofType { kind name } } } } }`);
  out.marketCurrencySettingsUpdateInput = mcs.json;
  const g = mcs.json && mcs.json.data && mcs.json.data.t && mcs.json.data.t.inputFields;
  console.log('MarketCurrencySettingsUpdateInput:', g ? g.map(x => x.name + ':' + (x.type.name || (x.type.ofType && x.type.ofType.name))).join(', ') : JSON.stringify(mcs.json).slice(0, 300));

  // 2) 枚举
  for (const t of ['MarketCurrencySettingsBaseCurrency', 'CurrencyCode']) {
    const e = await gql(`query($n:String!){ __type(name:$n){ enumValues { name } } }`, { n: t });
    const ev = e.json && e.json.data && e.json.data.__type && e.json.data.__type.enumValues;
    out['enum_' + t] = ev ? ev.map(x => x.name) : (e.json && e.json.errors ? e.json.errors[0].message : null);
    console.log('enum', t, out['enum_' + t] ? (Array.isArray(out['enum_' + t]) ? out['enum_' + t].slice(0, 40).join(',') : out['enum_' + t]) : '');
  }

  // 3) 主题英文翻译串数量
  const locPath = path.join(OUT, 'asset-locales__en.default.json');
  const en = JSON.parse(fs.readFileSync(locPath, 'utf8'));
  const leaves = countLeaves(en);
  out.themeStrings = { total: leaves.length, sample: leaves.slice(0, 5) };
  console.log('theme strings total=', leaves.length);

  // 4) 商品 / 页面 / 政策 计数
  const pc = await gql(`query { productsCount { count } pagesCount { count } }`);
  out.counts = pc.json && pc.json.data;
  console.log('counts:', JSON.stringify(out.counts));

  // 5) 商品里可翻译字段（title/body_html）总量估算：每商品 2 个必翻字段
  const prods = await gql(`query { products(first: 50) { nodes { id title descriptionHtml } } }`);
  const nodes = prods.json && prods.json.data && prods.json.data.products.nodes || [];
  out.productTranslatable = { products: nodes.length, fieldsPerProduct: 2, descriptionsWithHtml: nodes.filter(n => n.descriptionHtml && n.descriptionHtml.length > 0).length };
  console.log('products=', nodes.length, '有描述=', out.productTranslatable.descriptionsWithHtml);

  // 6) 页面清单（哪些页面需要翻译）
  const pages = await gql(`query { pages(first: 20) { nodes { id handle title } } }`);
  out.pages = pages.json && pages.json.data && pages.json.data.pages.nodes;
  console.log('pages=', (out.pages || []).length);

  // 7) 政策页类型
  const policies = await gql(`query { shop { shopPolicies { type id } } }`);
  out.policies = policies.json;
  console.log('shopPolicies:', JSON.stringify(policies.json).slice(0, 400));

  fs.writeFileSync(path.join(OUT, 'l1-currency-translation.json'), JSON.stringify(out, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });

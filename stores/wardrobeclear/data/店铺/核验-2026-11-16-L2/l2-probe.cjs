// L2 语言/货币选择器 + 8 语言翻译 —— 能力探测（全只读）
// 目的：先确认哪些能用 API 做、哪些必须后台点，再出变更单
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = `https://${SHOP}/admin/api/2024-10/graphql.json`;

async function gql(query, variables) {
  const r = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const t = await r.text();
  let j = null;
  try { j = JSON.parse(t); } catch (e) { j = { parseError: t.slice(0, 300) }; }
  return { status: r.status, json: j };
}

const probes = [];

async function run(name, query, variables) {
  const out = await gql(query, variables);
  const errs = out.json && out.json.errors ? out.json.errors.map(e => e.message) : [];
  probes.push({ name, status: out.status, errors: errs, data: out.json && out.json.data ? out.json.data : null });
  console.log(`\n=== ${name} | HTTP ${out.status} ${errs.length ? '| ERR: ' + errs.join(' ; ') : ''}`);
  console.log(JSON.stringify(out.json && out.json.data ? out.json.data : (out.json || {}), null, 1).slice(0, 1400));
}

(async () => {
  await run('A 店铺币种', `{ shop { name currencyCode enabledPresentmentCurrencies } }`);

  await run('B shopLocales（要 read_locales）', `{ shopLocales { locale primary published } }`);

  await run('C 主题串可翻译资源', `{ translatableResources(first: 5, resourceType: ONLINE_STORE_THEME_SECTION) {
      nodes { resourceId translatableContent { key digest } }
    } }`);

  await run('D 主题 JSON 模板可翻译', `{ translatableResources(first: 3, resourceType: ONLINE_STORE_THEME_JSON_TEMPLATE) {
      nodes { resourceId translatableContent { key digest } }
    } }`);

  await run('E 单商品可翻译键 + de 现有译文', `{
    translatableResource(resourceId: "gid://shopify/Product/15454999314665") {
      resourceId
      translatableContent { key digest }
      translations(locale: "de") { key value outdated }
    }
  }`);

  await run('F 商品总可翻译条目数', `{ translatableResources(first: 1, resourceType: PRODUCT) { nodes { resourceId } } }`);

  await run('G Markets 币种设置现状', `{ markets(first: 5) { nodes { id name handle currencySettings { baseCurrency { currencyCode } localCurrencies roundingEnabled } } } }`);

  await run('H 主题清单 role', `{ themes(first: 20) { nodes { id name role createdAt updatedAt } } }`);

  fs.writeFileSync(path.join(OUT, 'l2-probe.json'), JSON.stringify({ at: new Date().toISOString(), probes }, null, 2), 'utf8');
  console.log('\n写出 l2-probe.json');
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

// L1 只读探针 3：语言（shopLocales / locales.json / 翻译资源）+ 货币（Market 币种设置、mutation、主题设置）
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const THEME = 190093623529;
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
async function restGet(p) {
  const r = await fetch(`https://${SHOP}/admin/api/${API}/${p}`, { headers: { 'X-Shopify-Access-Token': TOKEN } });
  const t = await r.text();
  let j = null; try { j = JSON.parse(t); } catch (e) { }
  return { status: r.status, json: j, raw: t };
}

(async () => {
  const out = {};

  // 1) REST locales.json（deprecated，需 read_locales）
  const loc = await restGet('locales.json');
  out.restLocales = { status: loc.status, body: loc.raw.slice(0, 400) };
  console.log('REST locales.json status=', loc.status, loc.raw.slice(0, 200));

  // 2) GraphQL shopLocales
  const sl = await gql(`query { shopLocales { locale primary published } }`);
  out.shopLocales = sl.json;
  console.log('shopLocales:', JSON.stringify(sl.json && sl.json.errors ? sl.json.errors : sl.json).slice(0, 400));

  // 3) introspection：货币 / 市场 / 语言 / 翻译 相关 mutation 与类型
  const names = await gql(`query { __schema { mutationType { fields { name args { name type { kind name ofType { kind name ofType { kind name } } } } } } } }`);
  const allMut = (names.json && names.json.data && names.json.data.__schema.mutationType.fields) || [];
  const pick = allMut.filter(f => /currency|market|locale|translation|localiz|publishable/i.test(f.name));
  out.marketRelatedMutations = pick.map(f => ({ name: f.name, args: f.args.map(a => a.name + ':' + (a.type.name || (a.type.ofType && (a.type.ofType.name || (a.type.ofType.ofType && a.type.ofType.ofType.name))) || '?')) }));
  console.log('相关 mutation 数=', pick.length);
  pick.forEach(f => console.log('  ' + f.name + '(' + f.args.map(a => a.name).join(', ') + ')'));

  // 4) Market.currencySettings 类型字段
  const mk = await gql(`query { __type(name:"MarketCurrencySettings"){ fields { name type { kind name ofType { kind name ofType { kind name } } } } } }`);
  out.marketCurrencySettingsType = mk.json;
  console.log('MarketCurrencySettings:', JSON.stringify(mk.json && mk.json.data && mk.json.data.__type && mk.json.data.__type.fields ? mk.json.data.__type.fields.map(f => f.name) : mk.json).slice(0, 500));

  // 5) 现有 market 的币种设置
  const m = await gql(`query { markets(first:5){ nodes { id name handle status currencySettings { baseCurrency { currencyCode } } } } }`);
  out.markets = m.json;
  console.log('markets:', JSON.stringify(m.json && m.json.data ? m.json.data.markets : m.json).slice(0, 500));

  // 6) 店铺主题设置 config/settings_data.json
  const sd = await restGet(`themes/${THEME}/assets.json?asset%5Bkey%5D=${encodeURIComponent('config/settings_data.json')}`);
  if (sd.status === 200 && sd.json && sd.json.asset) {
    const val = sd.json.asset.value || '';
    fs.writeFileSync(path.join(OUT, 'asset-config__settings_data.json'), val, 'utf8');
    const hits = {};
    for (const key of ['currency_type', 'supported_currencies', 'auto_currency', 'free_ship', 'show_language']) {
      const re = new RegExp('"' + key + '"\\s*:\\s*("[^"]*"|[0-9.]+|true|false)', 'g');
      let mm, arr = [];
      while ((mm = re.exec(val))) arr.push(mm[1]);
      hits[key] = arr;
    }
    out.themeSettings = { bytes: val.length, hits };
    console.log('settings_data hits:', JSON.stringify(hits));
  } else {
    out.themeSettings = { status: sd.status, body: sd.raw.slice(0, 200) };
    console.log('settings_data ERR', sd.status);
  }

  // 7) 翻译：一个商品的可翻译资源（看有没有第二语言）
  const pid = 'gid://shopify/Product/15454999314665';
  const tr = await gql(`query($id:ID!){ translatableResource(resourceId:$id){ resourceId translatableContent { key value digest locale } translations(locale:"de"){ key value } } }`, { id: pid });
  out.translatable = tr.json;
  const tc = tr.json && tr.json.data && tr.json.data.translatableResource;
  console.log('translatableResource keys=', tc && tc.translatableContent ? tc.translatableContent.length : JSON.stringify(tr.json).slice(0, 300));
  if (tc && tc.translatableContent) console.log('  sample keys=', tc.translatableContent.slice(0, 5).map(x => x.key + '@' + x.locale).join(', '));

  fs.writeFileSync(path.join(OUT, 'l1-lang-currency.json'), JSON.stringify(out, null, 2), 'utf8');
})().catch(e => { console.error(e); process.exit(1); });

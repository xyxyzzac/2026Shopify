// L3-b 荷兰语样板：注册标题类短串（products/pages/collections/menus 的 title），单语种单次
// 默认 dry-run；--apply 才写。写完逐条回读。
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const DIR = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const API = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
const APPLY = process.argv.includes('--apply');
const LOC = 'nl';

const src = JSON.parse(fs.readFileSync(path.join(DIR, 'l3-short-strings-source.json'), 'utf8'));
const nl = JSON.parse(fs.readFileSync(path.join(DIR, 'nl-titles.json'), 'utf8'));

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': TOKEN }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

const Q_DIGEST = `query($id: ID!){ translatableResource(resourceId:$id){ translatableContent{ key digest } } }`;
const M_REG = `mutation($id: ID!, $t: [TranslationInput!]!){ translationsRegister(resourceId:$id, translations:$t){ userErrors{ field message } translations{ locale key } } }`;
const Q_READ = `query($id: ID!, $l: String!){ translatableResource(resourceId:$id){ translations(locale:$l){ locale key outdated } } }`;

async function registerOne(resourceId, key, value, label) {
  const d = await gql(Q_DIGEST, { id: resourceId });
  const item = d.translatableResource.translatableContent.find(x => x.key === key);
  if (!item) return { label, resourceId, key, skipped: 'key 不存在' };
  const row = { label, resourceId, key, chars: value.length, digest: item.digest.slice(0, 12) };
  if (!APPLY) { row.wouldRegister = true; return row; }
  const m = await gql(M_REG, { id: resourceId, t: [{ locale: LOC, key, value, translatableContentDigest: item.digest }] });
  row.userErrors = m.translationsRegister.userErrors;
  row.registered = m.translationsRegister.translations.length;
  const rd = await gql(Q_READ, { id: resourceId, l: LOC });
  row.readback = rd.translatableResource.translations.filter(t => t.key === key).length;
  row.outdated = rd.translatableResource.translations.filter(t => t.key === key).map(t => t.outdated);
  return row;
}

(async () => {
  const rows = [];
  // 商品标题
  for (let i = 0; i < src.products.length; i++) {
    const p = src.products[i];
    rows.push(await registerOne(p.id, 'title', nl.products[i], 'product:' + (i + 1)));
  }
  // 页面标题
  for (let i = 0; i < src.pages.length; i++) {
    rows.push(await registerOne(src.pages[i].id, 'title', nl.pages[i], 'page:' + src.pages[i].handle));
  }
  // 集合标题
  for (let i = 0; i < src.collections.length; i++) {
    rows.push(await registerOne(src.collections[i].id, 'title', nl.collections[i], 'collection:' + src.collections[i].title));
  }
  // 菜单标题
  for (let i = 0; i < src.menus.length; i++) {
    rows.push(await registerOne(src.menus[i].id, 'title', nl.menus[i], 'menu:' + src.menus[i].title));
  }

  const out = { at: new Date().toISOString(), locale: LOC, apply: APPLY, total: rows.length, rows };
  fs.writeFileSync(path.join(DIR, APPLY ? 'l3-nl-register-result.json' : 'l3-nl-dryrun.json'), JSON.stringify(out, null, 1), 'utf8');

  const bad = rows.filter(r => r.skipped || (r.userErrors && r.userErrors.length) || (APPLY && r.readback !== 1));
  console.log(`locale=${LOC} 共 ${rows.length} 条 | 失败 ${bad.length}`);
  rows.forEach(r => console.log(`  ${r.label.padEnd(34)} ${r.skipped ? 'SKIP ' + r.skipped : (APPLY ? 'reg=' + r.registered + ' rb=' + r.readback + ' outdated=' + JSON.stringify(r.outdated) + (r.userErrors && r.userErrors.length ? ' ERR=' + JSON.stringify(r.userErrors) : '') : 'dry')}`));
  if (bad.length) process.exit(3);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

// L1 只读探针 1：主题清单 + 主题资产清单 + locales 文件 + 国家/语言/货币选择器候选文件
// 只读：仅 GET /themes.json 与 /themes/<id>/assets.json，不做任何写操作
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';

const tokRaw = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const TOKEN = tokRaw.access_token;
if (!TOKEN) { console.error('no access_token'); process.exit(2); }

function save(name, data) {
  fs.writeFileSync(path.join(OUT, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2), 'utf8');
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function rest(p, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(`https://${SHOP}/admin/api/${API}/${p}`, {
      headers: { 'X-Shopify-Access-Token': TOKEN, 'Accept': 'application/json' }
    });
    const txt = await r.text();
    if (r.status === 429) { await sleep(2000 * (i + 1)); continue; }
    let json = null; try { json = JSON.parse(txt); } catch (e) { }
    return { status: r.status, json, txt, link: r.headers.get('link') };
  }
  return { status: 429, json: null, txt: 'rate limited' };
}

(async () => {
  // 1) 主题清单
  const themes = await rest('themes.json');
  save('l1-themes.json', themes.json || themes.txt);
  console.log('themes status=', themes.status);
  const list = (themes.json && themes.json.themes) || [];
  for (const t of list) console.log(`  id=${t.id} role=${t.role} name=${t.name}`);

  const main = list.find(t => t.role === 'main');
  const themeId = main ? main.id : (list[0] && list[0].id);
  console.log('mainThemeId=', themeId);

  // 2) 全资产 key 清单（分页）
  let all = [];
  let p = `themes/${themeId}/assets.json?fields=key,content_type,size,updated_at`;
  for (let guard = 0; guard < 20; guard++) {
    const r = await rest(p);
    if (!r.json || !r.json.assets) { console.log('assets fetch fail', r.status, String(r.txt).slice(0, 200)); break; }
    all = all.concat(r.json.assets);
    const link = r.link || '';
    const m = /<[^>]*[?&]page_info=([^&>]+)[^>]*>;\s*rel="next"/.exec(link);
    if (!m) break;
    p = `themes/${themeId}/assets.json?fields=key,content_type,size,updated_at&limit=250&page_info=${m[1]}`;
    await sleep(400);
  }
  save('l1-asset-keys.json', all);
  console.log('asset count=', all.length);

  const keys = all.map(a => a.key);
  const localeKeys = keys.filter(k => /^locales\//.test(k) && /\.json$/.test(k));
  save('l1-locale-keys.json', localeKeys);
  console.log('locale files=', localeKeys.length);
  localeKeys.forEach(k => console.log('  ' + k));

  const cand = keys.filter(k =>
    /^snippets\//.test(k) && /(locali|country|currenc|lang|region|market)/i.test(k) ||
    /^sections\//.test(k) && /(header|footer|locali|country|currenc|lang)/i.test(k) ||
    /^layout\//.test(k)
  );
  save('l1-candidate-keys.json', cand);
  console.log('candidate files=', cand.length);
  cand.forEach(k => console.log('  ' + k));
})().catch(e => { console.error(e); process.exit(1); });

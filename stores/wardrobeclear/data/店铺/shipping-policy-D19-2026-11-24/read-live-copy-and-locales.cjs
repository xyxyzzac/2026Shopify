// D19 只读：live 主题与副本主题里的发货文案 + shipping policy 7 门译文的 outdated 状态
const fs = require('fs');
const STORE = 'xhj8pg-ir.myshopify.com';
const API = '2025-07';
const OUTDIR = 'stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json', 'utf8')).access_token;

async function gql(query, variables) {
  const r = await fetch(`https://${STORE}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': token },
    body: JSON.stringify({ query, variables }),
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  return { status: r.status, json: j };
}

const FILES = ['sections/featured-product.liquid', 'blocks/_delivery_return.liquid'];
const TARGETS = [
  { role: 'LIVE', id: 'gid://shopify/OnlineStoreTheme/190093623529' },
  { role: 'COPY-D8', id: 'gid://shopify/OnlineStoreTheme/190232166633' },
];
const SHIPPING_KEYS = ['worldwide', 'ship', 'Ship', 'business day', '10–17', '6.99', 'Express', 'deliver'];

(async () => {
  const out = { at: new Date().toISOString(), reads: {}, policyTranslations: {} };

  // 1) 主题清单全量（确认角色）
  const th = await gql(`{ themes(first: 50) { nodes { id name role updatedAt } } }`);
  out.themes = (th.json?.data?.themes?.nodes || []).map((t) => `${t.role} ${t.id.split('/').pop()} ${t.name}`);
  console.log('themes total', out.themes.length, '| role MAIN:', out.themes.filter((x) => x.startsWith('MAIN')).join(' , ') || '(none in list)');

  // 2) live 与副本的两个文件
  for (const t of TARGETS) {
    const r = await gql(
      `query($id: ID!, $names: [String!]!) { theme(id: $id) { files(filenames: $names) { nodes { filename size updatedAt body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,
      { id: t.id, names: FILES }
    );
    const nodes = r.json?.data?.theme?.files?.nodes || [];
    out.reads[t.role] = { themeId: t.id, status: r.status, errors: r.json?.errors || null, files: [] };
    console.log(`\n== ${t.role} ${t.id}`);
    for (const n of nodes) {
      const content = n.body?.content || '';
      const hits = {};
      for (const kw of SHIPPING_KEYS) {
        const c = (content.match(new RegExp(kw.replace(/[.$–]/g, (m) => '\\' + m), 'g')) || []).length;
        if (c) hits[kw] = c;
      }
      out.reads[t.role].files.push({ filename: n.filename, size: n.size, chars: content.length, updatedAt: n.updatedAt, hits });
      console.log(` ${n.filename} size=${n.size} chars=${content.length} updatedAt=${n.updatedAt}`, JSON.stringify(hits));
      fs.writeFileSync(`${OUTDIR}/${t.role}-${n.filename.replace(/\//g, '_')}`, content, 'utf8');
    }
    if (r.json?.errors) console.log(' ERRORS', JSON.stringify(r.json.errors).slice(0, 400));
  }

  // 3) shipping policy 的 7 门译文状态
  const spId = (JSON.parse(fs.readFileSync(`${OUTDIR}/wc-policies.json`, 'utf8')).policies.json.data.shop.shopPolicies || []).find((p) => p.type === 'SHIPPING_POLICY')?.id;
  const locales = ['de', 'es', 'fr', 'it', 'nl', 'pl', 'sv'];
  for (const loc of locales) {
    const r = await gql(
      `query($id: ID!, $loc: String!) { translatableResource(resourceId: $id) { resourceId translatableContent { key digest } translations(locale: $loc) { key value outdated } } }`,
      { id: spId, loc }
    );
    const tr = r.json?.data?.translatableResource;
    const t0 = (tr?.translations || [])[0];
    out.policyTranslations[loc] = { status: r.status, key: t0?.key || null, hasValue: !!t0?.value, outdated: t0?.outdated ?? null, errors: r.json?.errors || null };
    console.log(`policy ${loc}: key=${t0?.key} has=${!!t0?.value} outdated=${t0?.outdated} status=${r.status}`);
  }

  fs.writeFileSync(`${OUTDIR}/theme-live-copy-and-policy-locales.json`, JSON.stringify(out, null, 1), 'utf8');
})();

// D19 只读：商品页发货文案拷贝（一致性检查点）+ 政策页译文覆盖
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
const KEYWORDS = ['worldwide', 'Worldwide', 'Worldwide shipping', 'business day', '10–17', '10-17', '6.99', '30.00', 'Express', 'countries', 'country', 'ships', 'Ships', 'delivery', 'Delivery'];

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const out = { at: new Date().toISOString() };

  // 主题清单（确认 live 与副本 id）
  const th = await gql(`{ themes(first: 10) { nodes { id name role createdAt updatedAt } } }`);
  out.themes = th;
  console.log('themes:');
  for (const t of th.json?.data?.themes?.nodes || []) console.log(' ', t.role, t.id, t.name, t.updatedAt);

  // 读两个文件的正文（副本 + live 各读一次）
  const themeIds = (th.json?.data?.themes?.nodes || []).map((t) => ({ id: t.id, role: t.role }));
  out.fileReads = {};
  for (const t of themeIds) {
    const q = `query($id: ID!, $names: [String!]!) {
      theme(id: $id) { files(filenames: $names) { nodes { filename size updatedAt body { ... on OnlineStoreThemeFileBodyText { content } } } } }
    }`;
    const r = await gql(q, { id: t.id, names: FILES });
    out.fileReads[t.role] = { themeId: t.id, status: r.status, json: r.json };
    const nodes = r.json?.data?.theme?.files?.nodes || [];
    console.log(`\n== ${t.role} ${t.id} files=${nodes.length}`);
    for (const n of nodes) {
      const content = n.body?.content || '';
      console.log(` ${n.filename} size=${n.size} updatedAt=${n.updatedAt} chars=${content.length}`);
      fs.writeFileSync(`${OUTDIR}/${t.role}-${n.filename.replace(/\//g, '_')}`, content, 'utf8');
      for (const kw of KEYWORDS) {
        const c = (content.match(new RegExp(kw.replace(/[.$–]/g, (m) => '\\' + m), 'g')) || []).length;
        if (c) console.log(`    ${kw}: ${c}`);
      }
    }
    if (r.json?.errors) console.log(' ERRORS', JSON.stringify(r.json.errors).slice(0, 300));
  }

  // 政策页译文覆盖：ShopPolicy 是否可翻译
  const spId = (JSON.parse(fs.readFileSync(`${OUTDIR}/wc-policies.json`, 'utf8')).policies.json.data.shop.shopPolicies || []).find((p) => p.type === 'SHIPPING_POLICY')?.id;
  out.shippingPolicyId = spId;
  if (spId) {
    const q2 = `query($id: ID!) {
      translatableResource(resourceId: $id) {
        resourceId
        translatableContent { key value digest locale }
        translations(locale: "fr") { key value outdated }
      }
    }`;
    const r2 = await gql(q2, { id: spId });
    out.policyTranslatable = r2;
    const tr = r2.json?.data?.translatableResource;
    console.log('\npolicy translatableResource status', r2.status, 'contentKeys', tr?.translatableContent?.length, 'frTranslations', tr?.translations?.length);
    if (r2.json?.errors) console.log(' ERRORS', JSON.stringify(r2.json.errors).slice(0, 300));
  }

  fs.writeFileSync(`${OUTDIR}/theme-and-translation.json`, JSON.stringify(out, null, 1), 'utf8');
})();

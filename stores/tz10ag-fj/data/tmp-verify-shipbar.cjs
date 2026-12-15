// CEO 鍥炶锛歐C 鍏嶈繍闂ㄦ璁剧疆 + Glomyx 棣栭〉绮剧畝/hero 鍙犲瓧/鍊掕鏃?const fs = require('fs');

const STORES = {
  wc: { shop: 'xhj8pg-ir.myshopify.com', tok: '.tools/secrets/store-token.json' },
  gm: { shop: 'tz10ag-fj.myshopify.com', tok: '.tools/secrets/store-token-glomyx.json' },
};

async function gql(shop, T, query, variables) {
  const r = await fetch(`https://${shop}/admin/api/2025-07/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': T },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(shop + ' ' + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

(async () => {
  const out = {};

  // ---- WC ----
  {
    const { shop, tok } = STORES.wc;
    const T = JSON.parse(fs.readFileSync(tok, 'utf8')).access_token;
    const th = await gql(shop, T, `{ themes(first:20){ nodes { id name role } } }`);
    const main = th.themes.nodes.find(t => t.role === 'MAIN');
    const filesList = await gql(shop, T, `query($id: ID!){ theme(id:$id){ files(first:250){ nodes { filename } } }`, { id: main.id });
    const names = filesList.theme.files.nodes.map(f => f.filename);
    const wanted = names.filter(n => n === 'config/settings_data.json' || /cart/i.test(n)).slice(0, 6);
    const body = await gql(shop, T, `query($id: ID!, $names: [String!]!){ theme(id:$id){ files(first: 10, filenames:$names){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`, { id: main.id, names: wanted });
    out.wc = {
      main: { id: main.id, name: main.name },
      themeFileCount: names.length,
      checked: body.theme.files.nodes.map(f => {
        const c = (f.body && f.body.content) || '';
        return {
          filename: f.filename, len: c.length,
          freeShippingAmountHits: (c.match(/free_shipping_amount/g) || []).length,
          freeShipPrHits: (c.match(/free_ship_pr/g) || []).length,
          has3000: c.includes('3000'),
        };
      }),
    };
  }

  // ---- GM ----
  {
    const { shop, tok } = STORES.gm;
    const T = JSON.parse(fs.readFileSync(tok, 'utf8')).access_token;
    const th = await gql(shop, T, `{ themes(first:20){ nodes { id name role } } }`);
    const main = th.themes.nodes.find(t => t.role === 'MAIN');
    const body = await gql(shop, T, `query($id: ID!, $names: [String!]!){ theme(id:$id){ files(first: 10, filenames:$names){ nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } } } } }`,
      { id: main.id, names: ['templates/index.json', 'sections/home-hero-banner.liquid'] });
    out.gm = {
      main: { id: main.id, name: main.name },
      files: body.theme.files.nodes.map(f => {
        const c = (f.body && f.body.content) || '';
        return {
          filename: f.filename, len: c.length,
          catcards: (c.match(/gmx_catcards_a/g) || []).length,
          homeCat: (c.match(/home-cat-/g) || []).length,
          countdownEndSetting: (c.match(/countdown_end/g) || []).length,
          dataEnd: (c.match(/data-end="/g) || []).length,
          endedText: /This Deal Has Ended/.test(c),
          christmasPromotion: (c.match(/Christmas Promotion/g) || []).length,
        };
      }),
    };
  }

  fs.writeFileSync('stores/tz10ag-fj/data/tmp-verify-shipbar.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });

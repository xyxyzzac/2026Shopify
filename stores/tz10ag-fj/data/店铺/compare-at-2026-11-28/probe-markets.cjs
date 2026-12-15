// 查 Glomyx markets / catalogs / priceList，判断 storefront 为何 compare_at_price 为 null
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../../../../..');
const tok = JSON.parse(fs.readFileSync(path.join(root, '.tools/secrets/store-token-glomyx.json'), 'utf8')).access_token;
const SHOP = 'tz10ag-fj.myshopify.com';
const API = `https://${SHOP}/admin/api/2025-10/graphql.json`;

async function gql(query, variables) {
  const r = await fetch(API, { method: 'POST', headers: { 'X-Shopify-Access-Token': tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json();
  if (j.errors) console.log('GQL_ERRORS ' + JSON.stringify(j.errors).slice(0, 400));
  return j;
}

const Q = `
query {
  shop { currencyCode currencyFormats { moneyFormat } }
  markets(first: 5) {
    nodes {
      id name enabled primary
      currencySettings { baseCurrency { currencyCode } }
      catalogs(first: 3) { nodes { id title status priceList { id name currency parent { adjustment { type value } } } } }
    }
  }
  catalogs(first: 5) {
    nodes { id title status priceList { id name currency parent { adjustment { type value } } } }
  }
  product(id: "gid://shopify/Product/15581384867928") {
    id title
    compareAtPriceRange { minVariantCompareAtPrice { amount currencyCode } maxVariantCompareAtPrice { amount currencyCode } }
    variants(first: 5) { nodes { id title price compareAtPrice } }
    publishedAt
  }
}`;

(async () => {
  const j = await gql(Q);
  const d = j.data || {};
  console.log('shop=' + JSON.stringify(d.shop));
  console.log('\nmarkets=' + JSON.stringify(d.markets, null, 1));
  console.log('\ncatalogs=' + JSON.stringify(d.catalogs, null, 1));
  console.log('\nproduct=' + JSON.stringify(d.product, null, 1));
  fs.writeFileSync(path.join(__dirname, 'markets-catalogs.json'), JSON.stringify(j, null, 1), 'utf8');
})();

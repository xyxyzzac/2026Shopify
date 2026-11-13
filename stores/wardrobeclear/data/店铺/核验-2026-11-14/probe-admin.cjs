
const fs = require('fs');
const path = require('path');
const OUT = 'stores/wardrobeclear/data/店铺/核验-2026-11-14';
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token.json','utf8')).access_token;
const store = 'xhj8pg-ir.myshopify.com';
const V = '2025-07';
async function gql(query, variables) {
  const r = await fetch('https://'+store+'/admin/api/'+V+'/graphql.json', {
    method:'POST',
    headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token},
    body: JSON.stringify({query, variables})
  });
  const txt = await r.text();
  let json=null; try{json=JSON.parse(txt);}catch(e){}
  return {status:r.status, json, text:txt};
}
(async()=>{
  const out = {fetchedAt:new Date().toISOString(), apiVersion:V, store};
  const q1 = `
  query ShopCore {
    shop {
      name
      myshopifyDomain
      primaryDomain { host url sslEnabled }
      currencyCode
      currencyFormats { moneyFormat }
      checkoutApiSupported
      plan { displayName partnerDevelopment shopifyPlus }
      paymentSettings {
        currencyCode
        countryCode
        supportedDigitalWallets
        shopifyPaymentsAccountId
      }
      enabledPresentmentCurrencies
      taxesIncluded
      taxShipping
      billingAddress { countryCodeV2 }
      timezoneAbbreviation
    }
  }`;
  out.shopQuery = await gql(q1);

  // introspection of ShopPaymentSettings to prove which fields exist in 2025-07
  const q2 = `
  query IntrospectPayment {
    __type(name:"ShopPaymentSettings") { name fields { name type { name kind ofType { name kind } } } }
  }`;
  out.paymentSettingsType = await gql(q2);

  // does Shop expose any other payment/gateway field?
  const q3 = `
  query IntrospectShopPaymentFields {
    __type(name:"Shop") { fields { name type { name kind } } }
  }`;
  out.shopType = await gql(q3);

  // markets + shipping
  const q4 = `
  query Markets {
    markets(first: 10) { nodes { id name handle enabled primary regions(first:1){ nodes { name } } } }
    deliveryProfiles(first: 5) { nodes { name defaultProfile productsCount { count } profileLocationGroups { locationGroupZones(first: 5) { nodes { zone { name countries { code { countryCode } } } methodDefinitions(first: 10) { nodes { name active rateProvider { __typename ... on DeliveryRateDefinition { price { amount currencyCode } } } } } } } } } } }
  }`;
  out.marketsQuery = await gql(q4);

  // products & inventory
  const q5 = `
  query Products {
    productsCount { count }
    products(first: 10, query: "status:active") {
      nodes { id title status publishedAt totalInventory variants(first:5){ nodes { id sku price inventoryQuantity availableForSale } } }
    }
  }`;
  out.productsQuery = await gql(q5);

  // orders count (should be 0 / not used)
  const q6 = `
  query Orders { ordersCount { count } }`;
  out.ordersQuery = await gql(q6);

  // write raw
  fs.writeFileSync(path.join(OUT,'admin-api-raw.json'), JSON.stringify(out,null,2));

  // summary print
  const d = out.shopQuery.json && out.shopQuery.json.data && out.shopQuery.json.data.shop;
  console.log('HTTP shopQuery:', out.shopQuery.status);
  console.log('SHOP:', JSON.stringify(d,null,2));
  console.log('ERRORS shopQuery:', JSON.stringify(out.shopQuery.json && out.shopQuery.json.errors||null));
  const ps = out.paymentSettingsType.json && out.paymentSettingsType.json.data && out.paymentSettingsType.json.data.__type;
  console.log('SHOP_PAYMENT_SETTINGS FIELDS:', JSON.stringify(ps&&ps.fields));
  const shopFields = out.shopType.json && out.shopType.json.data && out.shopType.json.data.__type && out.shopType.json.data.__type.fields;
  console.log('SHOP fields containing pay/gateway:', JSON.stringify((shopFields||[]).filter(f=>/pay|gateway|checkout/i.test(f.name)).map(f=>f.name)));
  console.log('MARKETS errors:', JSON.stringify(out.marketsQuery.json && out.marketsQuery.json.errors||null));
  console.log('MARKETS:', JSON.stringify(out.marketsQuery.json && out.marketsQuery.json.data && out.marketsQuery.json.data.markets||null));
  console.log('PRODUCTS:', JSON.stringify(out.productsQuery.json && out.productsQuery.json.data||null).slice(0,3000));
  console.log('ORDERS:', JSON.stringify(out.ordersQuery.json && out.ordersQuery.json.data||null));
})().catch(e=>{console.log('ERR',e.stack||e.message);process.exit(1);});

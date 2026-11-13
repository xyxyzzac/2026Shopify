const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,900)); return j.data; }
const EU27 = ['AT','BE','BG','HR','CY','CZ','DE','DK','EE','ES','FI','FR','GR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK'];
const TARGET = EU27.concat(['GB','CH','NO']);
const CURRENT = ['AE','AT','AU','BE','CA','CH','CZ','DE','DK','ES','FI','FR','GB','HK','IE','IL','IT','JP','KR','MY','NL','NO','NZ','PL','PT','SE','SG'];
(async () => {
  const out = {};
  const mk = function(arr){ return { regionsCondition: { regions: arr.map(function(c){ return { countryCode: c }; }), applicationLevel: 'SPECIFIED' } }; };
  const mutation = 'mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name handle status primary conditions { regionsCondition { regions(first: 100) { nodes { __typename ... on MarketRegionCountry { code } } } } } } userErrors { field message code } } }';
  try {
    const d = await gql(mutation, { id: 'gid://shopify/Market/65584988248', input: { conditions: { conditionsToDelete: mk(CURRENT), conditionsToAdd: mk(TARGET) } } });
    out.update = d.marketUpdate; console.log('UPDATE:', JSON.stringify(d.marketUpdate).slice(0,2000));
  } catch(e) { out.update = { error: String(e) }; console.log('UPDATE ERR', String(e).slice(0,1200)); }
  // readback markets
  try {
    const d = await gql('query { markets(first: 20) { nodes { id name handle primary status conditions { regionsCondition { regions(first: 100) { nodes { __typename ... on MarketRegionCountry { code } } } } } } shop { shipsToCountries } }', {});
    out.after = d; console.log('AFTER:', JSON.stringify(d).slice(0,2500));
  } catch(e) { out.after = { error: String(e) }; console.log('READ ERR', String(e).slice(0,600)); }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-market-update2.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
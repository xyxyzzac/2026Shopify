const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,700)); return j.data; }
const EU27 = ['AT','BE','BG','HR','CY','CZ','DE','DK','EE','ES','FI','FR','GR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK'];
const TARGET = EU27.concat(['GB','CH','NO']);
(async () => {
  const out = {};
  const regions = TARGET.map(function(c){ return { countryCode: c }; });
  const mutation = 'mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name handle status conditions { regionsCondition { regions(first: 100) { nodes { __typename ... on MarketRegionCountry { code } } } } } } userErrors { field message code } } }';
  try {
    const d = await gql(mutation, { id: 'gid://shopify/Market/65584988248', input: { conditions: { regionsCondition: { regions: regions, applicationLevel: 'SPECIFIED' } } } });
    out.intlUpdate = d.marketUpdate; console.log('INTL:', JSON.stringify(d.marketUpdate).slice(0,1200));
  } catch(e) { out.intlUpdate = { error: String(e) }; console.log('INTL ERR', String(e).slice(0,800)); }
  // try delete US market
  try {
    const d = await gql('mutation($id: ID!) { marketDelete(id: $id) { deletedId userErrors { field message code } } }', { id: 'gid://shopify/Market/65471905880' });
    out.usDelete = d.marketDelete; console.log('US DELETE:', JSON.stringify(d.marketDelete).slice(0,800));
  } catch(e) { out.usDelete = { error: String(e) }; console.log('US DELETE ERR', String(e).slice(0,800)); }
  // fallback: set US market status DRAFT
  try {
    const d = await gql('mutation($id: ID!, $input: MarketUpdateInput!) { marketUpdate(id: $id, input: $input) { market { id name status } userErrors { field message code } } }', { id: 'gid://shopify/Market/65471905880', input: { status: 'DRAFT' } });
    out.usDraft = d.marketUpdate; console.log('US DRAFT:', JSON.stringify(d.marketUpdate).slice(0,800));
  } catch(e) { out.usDraft = { error: String(e) }; console.log('US DRAFT ERR', String(e).slice(0,800)); }
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task48-market-update.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
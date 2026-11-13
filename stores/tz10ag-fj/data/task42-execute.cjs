const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,600)); return j.data; }
(async () => {
  const out = {};
  const items = [
    { id: 'gid://shopify/MenuItem/671504793688', title: 'Home', type: 'FRONTPAGE', url: '/' },
    { id: 'gid://shopify/MenuItem/671504826456', title: 'Catalog', type: 'CATALOG', url: '/collections/all' },
    { id: 'gid://shopify/MenuItem/671504859224', title: 'Contact Us', type: 'PAGE', resourceId: 'gid://shopify/Page/167995277400', url: '/pages/contact-us' }
  ];
  out.mainMenu = (await gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle title items { id title type url } } userErrors { field message } } }', { id: 'gid://shopify/Menu/276753350744', title: 'Main menu', handle: 'main-menu', items: items })).menuUpdate;
  console.log('MAIN MENU: ' + JSON.stringify(out.mainMenu));
  out.pageDelete = (await gql('mutation($id: ID!) { pageDelete(id: $id) { deletedPageId userErrors { field message } } }', { id: 'gid://shopify/Page/167941177432' })).pageDelete;
  console.log('PAGE DELETE: ' + JSON.stringify(out.pageDelete));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task42-execute.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,600)); return j.data; }
(async () => {
  const out = {};
  // 1) create IPR page
  const ipr = fs.readFileSync('stores/tz10ag-fj/data/pages/task39-ipr/ipr-page.html','utf8');
  out.iprCreate = (await gql('mutation($page: PageCreateInput!) { pageCreate(page: $page) { page { id handle title isPublished } userErrors { field message } } }', { page: { title: 'Intellectual Property Rights', handle: 'intellectual-property-rights', body: ipr, isPublished: true } })).pageCreate;
  console.log('IPR:', JSON.stringify(out.iprCreate));
  // 2) create Contact Information page
  const contact = fs.readFileSync('stores/tz10ag-fj/data/pages/task39-ipr/contact-information.html','utf8');
  out.contactCreate = (await gql('mutation($page: PageCreateInput!) { pageCreate(page: $page) { page { id handle title isPublished } userErrors { field message } } }', { page: { title: 'Contact Information', handle: 'contact-information', body: contact, isPublished: true } })).pageCreate;
  console.log('CONTACT:', JSON.stringify(out.contactCreate));
  // 3) update Terms page
  const terms = fs.readFileSync('stores/tz10ag-fj/data/pages/task39-ipr/terms-after.html','utf8');
  out.termsUpdate = (await gql('mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', { id: 'gid://shopify/Page/168211415128', page: { body: terms } })).pageUpdate;
  console.log('TERMS:', JSON.stringify(out.termsUpdate));
  // 4) footer menu update
  const footerItems = [
    { id: 'gid://shopify/MenuItem/671504891992', title: 'Search', url: '/search' },
    { id: 'gid://shopify/MenuItem/671504990296', title: 'Your Privacy Choices', url: '/pages/data-sharing-opt-out' },
    { title: 'Terms & Conditions', type: 'HTTP', url: '/pages/terms-of-service' },
    { title: 'Intellectual Property Rights', type: 'HTTP', url: '/pages/intellectual-property-rights' },
  ];
  out.footerMenu = (await gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle title items { id title url } } userErrors { field message } } }', { id: 'gid://shopify/Menu/276753383512', title: 'Footer menu', handle: 'footer', items: footerItems })).menuUpdate;
  console.log('FOOTER: ' + JSON.stringify(out.footerMenu));
  // 5) info menu update
  const infoItems = [
    { id: 'gid://shopify/MenuItem/671802589272', title: 'ABOUT US', url: '/pages/about-us' },
    { id: 'gid://shopify/MenuItem/671802622040', title: 'CONTACT US', url: '/pages/contact-us' },
    { id: 'gid://shopify/MenuItem/671802654808', title: 'Privacy Policy', url: '/pages/privacy-policy' },
    { id: 'gid://shopify/MenuItem/671802687576', title: 'Return Policy', url: '/pages/return-policy' },
    { id: 'gid://shopify/MenuItem/671802720344', title: 'SHIPPING & DELIVERY', url: '/pages/shipping-delivery' },
    { title: 'Terms & Conditions', type: 'HTTP', url: '/pages/terms-of-service' },
    { title: 'Intellectual Property Rights', type: 'HTTP', url: '/pages/intellectual-property-rights' },
  ];
  out.infoMenu = (await gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle title items { id title url } } userErrors { field message } } }', { id: 'gid://shopify/Menu/276850245720', title: 'INFO', handle: 'info', items: infoItems })).menuUpdate;
  console.log('INFO: ' + JSON.stringify(out.infoMenu));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task39-execute-results.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
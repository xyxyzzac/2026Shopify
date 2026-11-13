const fs = require('fs');
const token = JSON.parse(fs.readFileSync('.tools/secrets/store-token-eu.json','utf8')).access_token;
const API = 'https://tz10ag-fj.myshopify.com/admin/api/2025-07/graphql.json';
async function gql(q, v) { const r = await fetch(API, { method:'POST', headers:{'Content-Type':'application/json','X-Shopify-Access-Token':token}, body: JSON.stringify({query:q, variables:v}) }); const t = await r.text(); const j = JSON.parse(t); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0,600)); return j.data; }
(async () => {
  const out = {};
  const cu = fs.readFileSync('stores/tz10ag-fj/data/pages/task41-contact/contact-us-after.html','utf8');
  out.contactUsUpdate = (await gql('mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { page { id handle title isPublished } userErrors { field message } } }', { id: 'gid://shopify/Page/167995277400', page: { body: cu } })).pageUpdate;
  console.log('CONTACT US: ' + JSON.stringify(out.contactUsUpdate));
  out.contactInfoDelete = (await gql('mutation($id: ID!) { pageDelete(id: $id) { deletedPageId userErrors { field message } } }', { id: 'gid://shopify/Page/168213086296' })).pageDelete;
  console.log('DELETE: ' + JSON.stringify(out.contactInfoDelete));
  // footer menu: replace Contact Information item with Contact Us
  const footerItems = [
    { id: 'gid://shopify/MenuItem/671504891992', title: 'Search', type: 'SEARCH', url: '/search' },
    { id: 'gid://shopify/MenuItem/671504990296', title: 'Your Privacy Choices', type: 'PAGE', resourceId: 'gid://shopify/Page/167941210200', url: '/pages/data-sharing-opt-out' },
    { id: 'gid://shopify/MenuItem/672824819800', title: 'Terms & Conditions', type: 'PAGE', resourceId: 'gid://shopify/Page/168211415128', url: '/pages/terms-of-service' },
    { id: 'gid://shopify/MenuItem/672824852568', title: 'Intellectual Property Rights', type: 'PAGE', resourceId: 'gid://shopify/Page/168213053528', url: '/pages/intellectual-property-rights' },
    { title: 'Contact Us', type: 'PAGE', resourceId: 'gid://shopify/Page/167995277400', url: '/pages/contact-us' }
  ];
  out.footerMenu = (await gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle title items { id title url } } userErrors { field message } } }', { id: 'gid://shopify/Menu/276753383512', title: 'Footer menu', handle: 'footer', items: footerItems })).menuUpdate;
  console.log('FOOTER: ' + JSON.stringify(out.footerMenu));
  // info menu: drop duplicate Contact Information item (CONTACT US already exists)
  const infoItems = [
    { id: 'gid://shopify/MenuItem/671802589272', title: 'ABOUT US', type: 'PAGE', resourceId: 'gid://shopify/Page/167995179096', url: '/pages/about-us' },
    { id: 'gid://shopify/MenuItem/671802622040', title: 'CONTACT US', type: 'PAGE', resourceId: 'gid://shopify/Page/167995277400', url: '/pages/contact-us' },
    { id: 'gid://shopify/MenuItem/671802654808', title: 'Privacy Policy', type: 'PAGE', resourceId: 'gid://shopify/Page/167995408472', url: '/pages/privacy-policy' },
    { id: 'gid://shopify/MenuItem/671802687576', title: 'Return Policy', type: 'PAGE', resourceId: 'gid://shopify/Page/167995441240', url: '/pages/return-policy' },
    { id: 'gid://shopify/MenuItem/671802720344', title: 'SHIPPING & DELIVERY', type: 'PAGE', resourceId: 'gid://shopify/Page/167995703384', url: '/pages/shipping-delivery' },
    { id: 'gid://shopify/MenuItem/672824885336', title: 'Terms & Conditions', type: 'PAGE', resourceId: 'gid://shopify/Page/168211415128', url: '/pages/terms-of-service' },
    { id: 'gid://shopify/MenuItem/672824918104', title: 'Intellectual Property Rights', type: 'PAGE', resourceId: 'gid://shopify/Page/168213053528', url: '/pages/intellectual-property-rights' }
  ];
  out.infoMenu = (await gql('mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle title items { id title url } } userErrors { field message } } }', { id: 'gid://shopify/Menu/276850245720', title: 'INFO', handle: 'info', items: infoItems })).menuUpdate;
  console.log('INFO: ' + JSON.stringify(out.infoMenu));
  fs.writeFileSync('stores/tz10ag-fj/data/queries/q-task41-results.json', JSON.stringify(out, null, 1));
})().catch(function(e){ console.error('ERR ' + e.message); process.exit(1); });
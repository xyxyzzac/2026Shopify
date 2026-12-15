// D1 admin read-only: discount status + shipping profiles (GraphQL query only, no mutation)
const fs = require('fs');
const path = require('path');
const OUT = __dirname;
const WS = 'C:\\Users\\zachary.liu\\Desktop\\6\\2026shopify';

const Q_DISCOUNTS = `{
  shop { name currencyCode }
  discountNodes(first: 50) {
    nodes {
      id
      discount {
        __typename
        ... on DiscountCodeBasic {
          title status startsAt endsAt usageLimit appliesOncePerCustomer
          codes(first: 10) { nodes { code } }
          minimumRequirement {
            __typename
            ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
            ... on DiscountMinimumQuantity { greaterThanOrEqualToQuantity }
          }
          customerGets {
            value {
              __typename
              ... on DiscountAmount { amount { amount currencyCode } appliesOnEachItem }
              ... on DiscountPercentage { percentage }
            }
            items { __typename ... on AllDiscountItems { allItems } }
          }
        }
        ... on DiscountCodeFreeShipping {
          title status startsAt endsAt usageLimit appliesOncePerCustomer
          codes(first: 10) { nodes { code } }
          minimumRequirement {
            __typename
            ... on DiscountMinimumSubtotal { greaterThanOrEqualToSubtotal { amount currencyCode } }
          }
          maximumShippingPrice { amount currencyCode }
        }
        ... on DiscountCodeBxgy {
          title status startsAt endsAt
          codes(first: 10) { nodes { code } }
        }
      }
    }
  }
}`;

const Q_SHIPPING = `{
  deliveryProfiles(first: 10) {
    nodes {
      id
      name
      default
      profileLocationGroups {
        locationGroupZones(first: 30) {
          nodes {
            zone { id name }
            methodDefinitions(first: 30) {
              nodes {
                id name active
                rateProvider {
                  __typename
                  ... on DeliveryRateDefinition { price { amount currencyCode } }
                }
                methodConditions {
                  __typename
                  ... on DeliveryCondition { field operator }
                }
              }
            }
          }
        }
      }
    }
  }
}`;

(async () => {
  const j = JSON.parse(fs.readFileSync(path.join(WS, '.tools/secrets/store-token.json'), 'utf8'));
  const token = j.access_token;
  const url = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10/graphql.json';
  const results = {};
  for (const [name, query] of [['discounts', Q_DISCOUNTS], ['shipping', Q_SHIPPING]]) {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': String(token) },
      body: JSON.stringify({ query }),
    });
    const text = await r.text();
    fs.writeFileSync(path.join(OUT, 'admin-' + name + '-raw.json'), text, 'utf8');
    let gj;
    try { gj = JSON.parse(text); } catch (e) { gj = { parseError: e.message, head: text.slice(0, 300) }; }
    results[name] = { status: r.status, errors: gj.errors || null, data: gj.data || null };
    console.log('==', name, 'status', r.status, 'errors', JSON.stringify(gj.errors || null).slice(0, 400));
  }
  fs.writeFileSync(path.join(OUT, 'admin-read-summary.json'), JSON.stringify({ measuredAt: new Date().toISOString(), results }, null, 2), 'utf8');

  const dn = (results.discounts.data && results.discounts.data.discountNodes) ? results.discounts.data.discountNodes.nodes : [];
  for (const n of dn) {
    const d = n.discount || {};
    const codes = d.codes ? d.codes.nodes.map((x) => x.code).join(',') : '';
    const minsub = d.minimumRequirement && d.minimumRequirement.greaterThanOrEqualToSubtotal ? JSON.stringify(d.minimumRequirement.greaterThanOrEqualToSubtotal.amount) : '';
    const val = d.customerGets && d.customerGets.value ? (d.customerGets.value.amount ? 'amount ' + d.customerGets.value.amount.amount + ' ' + d.customerGets.value.amount.currencyCode : 'pct ' + d.customerGets.value.percentage) : '';
    console.log([d.__typename, d.title, 'codes=' + codes, 'status=' + d.status, 'from=' + d.startsAt, 'to=' + d.endsAt, 'usageLimit=' + d.usageLimit, 'once=' + d.appliesOncePerCustomer, minsub ? 'minSubtotal=' + minsub : '', val ? 'value=' + val : ''].filter(Boolean).join(' | '));
  }
  const dp = (results.shipping.data && results.shipping.data.deliveryProfiles) ? results.shipping.data.deliveryProfiles.nodes : [];
  for (const p of dp) {
    for (const g of p.profileLocationGroups || []) {
      for (const zc of g.locationGroupZones || []) {
        for (const z of zc.nodes || []) {
          for (const m of (z.methodDefinitions && z.methodDefinitions.nodes) || []) {
            const price = m.rateProvider && m.rateProvider.price ? m.rateProvider.price.amount + ' ' + m.rateProvider.price.currencyCode : (m.rateProvider ? m.rateProvider.__typename : '?');
            const conds = (m.methodConditions || []).map((c) => c.field + ' ' + c.operator + ' ' + (c.criteria && c.criteria.amount ? c.criteria.amount : '')).join(', ');
            console.log(['PROFILE', p.name, 'default=' + p.default, '| ZONE', z.zone && z.zone.name, '| METHOD', m.name, 'active=' + m.active, 'price=' + price].join(' ') + (conds ? ' | cond ' + conds : ''));
          }
        }
      }
    }
  }
})().catch((e) => console.log('ERR', e && e.message));

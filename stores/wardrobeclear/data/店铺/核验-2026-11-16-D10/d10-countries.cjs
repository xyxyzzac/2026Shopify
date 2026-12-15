// D10 只读：WardrobeClear 可配送国家清单
//   ① deliveryProfiles → locationGroupZones → zone.countries（分页拉全）
//   ② markets → regions（MarketRegionCountry：code + name）
//   ③ 三个数：zone 去重国家数 / Markets 去重国家数 / 差集（双向）
// 只读，不改任何东西。
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const SHOP = 'xhj8pg-ir.myshopify.com';
const API = '2024-10';
const tok = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8'));
const H = { 'X-Shopify-Access-Token': tok.access_token, 'Content-Type': 'application/json' };
const GQL = `https://${SHOP}/admin/api/${API}/graphql.json`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function gql(query, variables) {
  for (let a = 1; a <= 5; a++) {
    const r = await fetch(GQL, { method: 'POST', headers: H, body: JSON.stringify({ query, variables: variables || {} }) });
    if (r.status === 429) { await sleep(15000); continue; }
    const j = await r.json();
    if (j.errors) throw new Error('GraphQL errors: ' + JSON.stringify(j.errors).slice(0, 500));
    return j.data;
  }
  throw new Error('重试超限');
}

// zone 国家分页：locationGroupZones 有分页；zone.countries 是 List（一次性返回，无分页游标）
const ZONES_Q = `query($profileId: ID!, $cursor: String) {
  deliveryProfile(id: $profileId) {
    id name default zoneCountryCount
    profileLocationGroups {
      locationGroup { id }
      locationGroupZones(first: 20, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          zone { id name countries { name translatedName code { countryCode restOfWorld } } }
          methodDefinitionCounts { participantDefinitionsCount }
          methodDefinitions(first: 10) { nodes { name active } }
        }
      }
    }
  }
}`;

const MARKETS_Q = `query($cursor: String) {
  markets(first: 25, after: $cursor) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id name handle status type primary
      regions(first: 250) { nodes { ... on MarketRegionCountry { code name } } }
    }
  }
}`;

(async () => {
  // ---------- 1) 配送方案 ----------
  const profs = await gql(`{ deliveryProfiles(first: 10) { nodes { id name default zoneCountryCount } } }`);
  const profiles = profs.deliveryProfiles.nodes;
  console.log('配送方案数 = ' + profiles.length);
  const rawProfiles = [];
  const zoneCountries = new Map(); // code -> Set(zoneName)
  const zoneSummary = [];
  for (const p of profiles) {
    let cursor = null, zones = [], guards = 0;
    do {
      const d = await gql(ZONES_Q, { profileId: p.id, cursor });
      const dp = d.deliveryProfile;
      for (const lg of dp.profileLocationGroups) {
        const zc = lg.locationGroupZones;
        zones.push(...zc.nodes.map(z => ({
          locationGroup: lg.locationGroup && lg.locationGroup.id,
          locations: lg.locationGroup && lg.locationGroup.locations && lg.locationGroup.locations.nodes.map(l => l.name),
          zoneId: z.zone.id, zoneName: z.zone.name,
          countries: z.zone.countries.map(c => (c.code && c.code.countryCode) || 'REST_OF_WORLD'),
          countryNames: z.zone.countries.map(c => c.name).filter(Boolean),
          restOfWorld: z.zone.countries.some(c => c.code && c.code.restOfWorld),
          methodDefinitions: z.methodDefinitions.nodes.map(m => ({ name: m.name, active: m.active })),
          methodCount: z.methodDefinitionCounts.participantDefinitionsCount,
        })));
        cursor = zc.pageInfo.hasNextPage ? zc.pageInfo.endCursor : null;
        if (!zc.pageInfo.hasNextPage) cursor = null;
      }
      if (++guards > 50) throw new Error('zone 分页疑似死循环');
    } while (cursor);
    rawProfiles.push({ profile: p, zones });
    const uniq = new Set();
    for (const z of zones) for (const c of z.countries) uniq.add(c);
    zoneSummary.push({ profileId: p.id, profileName: p.name, default: p.default, zoneCountryCountFromAPI: p.zoneCountryCount, zones: zones.length, uniqueCountries: uniq.size });
    for (const z of zones) for (const c of z.countries) {
      if (!zoneCountries.has(c)) zoneCountries.set(c, new Set());
      zoneCountries.get(c).add(p.name + ' / ' + z.zoneName);
    }
    console.log(`  方案 ${p.id} 「${p.name}」 default=${p.default} zoneCountryCount=${p.zoneCountryCount} 实际 zones=${zones.length} 去重国家=${uniq.size}`);
    for (const z of zones) console.log(`    zone「${z.zoneName}」 国家 ${z.countries.length} 个  method=${z.methodDefinitions.map(m => m.name).join('/') || '(none)'}`);
    await sleep(300);
  }
  fs.writeFileSync(path.join(OUT, 'admin-delivery-zones-raw.json'), JSON.stringify({ at: new Date().toISOString(), profiles: rawProfiles, zoneSummary }, null, 2), 'utf8');

  // ---------- 2) Markets ----------
  const rawMarkets = [];
  let mCursor = null, mGuards = 0;
  do {
    const d = await gql(MARKETS_Q, { cursor: mCursor });
    const m = d.markets;
    rawMarkets.push(...m.nodes);
    mCursor = m.pageInfo.hasNextPage ? m.pageInfo.endCursor : null;
    if (++mGuards > 20) throw new Error('markets 分页疑似死循环');
    await sleep(300);
  } while (mCursor);
  const marketCountries = new Map(); // code -> Set(marketName)
  const marketSummary = [];
  for (const mk of rawMarkets) {
    const codes = (mk.regions.nodes || []).map(r => r.code).filter(Boolean);
    const names = (mk.regions.nodes || []).map(r => r.name).filter(Boolean);
    marketSummary.push({ id: mk.id, name: mk.name, handle: mk.handle, status: mk.status, type: mk.type, primary: mk.primary, regionCount: codes.length });
    for (const c of codes) {
      if (!marketCountries.has(c)) marketCountries.set(c, new Set());
      marketCountries.get(c).add(mk.name);
    }
    console.log(`  market「${mk.name}」 type=${mk.type} status=${mk.status} 国家=${codes.length}${mk.primary ? ' (primary)' : ''}`);
  }
  fs.writeFileSync(path.join(OUT, 'admin-markets-raw.json'), JSON.stringify({ at: new Date().toISOString(), markets: rawMarkets, marketSummary }, null, 2), 'utf8');

  // ---------- 3) 三个数 + 差集 ----------
  const dn = new Intl.DisplayNames(['en'], { type: 'region' });
  const nameOf = c => { try { return dn.of(c); } catch (e) { return c; } };
  const zoneSet = new Set(zoneCountries.keys());
  const marketSet = new Set(marketCountries.keys());
  const onlyZone = [...zoneSet].filter(c => !marketSet.has(c)).sort();
  const onlyMarket = [...marketSet].filter(c => !zoneSet.has(c)).sort();
  const both = [...zoneSet].filter(c => marketSet.has(c)).sort();

  const summary = {
    at: new Date().toISOString(),
    shop: SHOP,
    zoneCountryCount: zoneSet.size,
    marketCountryCount: marketSet.size,
    inBoth: both.length,
    onlyInZone: onlyZone.length,
    onlyInMarket: onlyMarket.length,
    profileZoneCounts: zoneSummary,
    markets: marketSummary,
    onlyInZoneList: onlyZone.map(c => ({ code: c, name: nameOf(c), zones: [...zoneCountries.get(c)] })),
    onlyInMarketList: onlyMarket.map(c => ({ code: c, name: nameOf(c), markets: [...marketCountries.get(c)] })),
    zoneCountries: [...zoneSet].sort().map(c => ({ code: c, name: nameOf(c), zones: [...zoneCountries.get(c)] })),
    marketCountries: [...marketSet].sort().map(c => ({ code: c, name: nameOf(c), markets: [...marketCountries.get(c)] })),
  };
  fs.writeFileSync(path.join(OUT, 'd10-summary.json'), JSON.stringify(summary, null, 2), 'utf8');
  fs.writeFileSync(path.join(OUT, 'd10-table.md'), [
    '| 维度 | 数量 |', '|---|---|',
    `| 配送 zone 去重国家数 | **${zoneSet.size}** |`,
    `| Markets 去重国家数 | **${marketSet.size}** |`,
    `| 两边都有 | ${both.length} |`,
    `| 只在 zone、不在 Markets | ${onlyZone.length} |`,
    `| 只在 Markets、不在 zone | ${onlyMarket.length} |`,
  ].join('\n'), 'utf8');

  console.log('\n=== 三个数 ===');
  console.log('zone 去重国家数 = ' + zoneSet.size);
  console.log('Markets 去重国家数 = ' + marketSet.size);
  console.log('两边都有 = ' + both.length + '  只在 zone = ' + onlyZone.length + '  只在 Markets = ' + onlyMarket.length);
  if (onlyZone.length) console.log('只在 zone: ' + onlyZone.join(','));
  if (onlyMarket.length) console.log('只在 Markets: ' + onlyMarket.join(','));
})().catch(e => { console.error('ERR', e.message); process.exit(1); });

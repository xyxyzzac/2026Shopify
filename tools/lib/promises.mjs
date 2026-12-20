// 两店对客承诺（时效）——日报 collect.mjs 与拒付雷达 tools/risk/radar.mjs 的唯一取值来源。
// 来源：两店线上政策页（Shopify shopPolicies），2026-12-18 23:4x CEO 用 tools/store-query.mjs 只读核实。
// 2026-12-20 01:05 老板确认：统一 2 business days（WardrobeClear 与 Glomyx）
// ⚠️ 政策页一改，必须同步改这里，否则日报和雷达会按旧承诺判断「超时」。

export const STORE_PROMISES = {
  wardrobeclear: {
    label: 'WardrobeClear',
    // 2026-12-20 老板确认：统一 2 business days（付款确认后 → 发货）
    processBizDays: 2,
    // 内部发货 SLA（董事长 2026-11-26）：下单后第 2 个工作日内必须发出；比对客承诺更严，用于提前预警
    shipSlaBizDays: 2,
    // REFUND_POLICY 原文："we will issue your refund within 10 business days"（收到退货后）
    refundBizDays: 10,
  },
  'tz10ag-fj': {
    label: 'Glomyx',
    // 2026-12-20 老板确认：统一 2 business days（与 WardrobeClear 一致）
    processBizDays: 2,
    shipSlaBizDays: 2,
    // REFUND_POLICY 原文："within 10 business days after we receive the returned goods"
    refundBizDays: 10,
  },
};

// 两店政策页是同一张运输时效表：工作日、从发出日起算、不含处理时间
export const TRANSIT_TABLE = [
  { group: 'Europe/UK', min: 9, max: 16 },
  { group: 'Canada/USA', min: 10, max: 17 },
  { group: 'Australia/New Zealand', min: 11, max: 18 },
  { group: 'Rest of world', min: 15, max: 30 },
];

const EUROPE = new Set(('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE '
  + 'GB CH NO IS LI AD AL BA BY FO GI GG IM JE XK MC ME MK MD RS SM UA VA AX SJ').split(' '));
const NORTH_AMERICA = new Set(['US', 'CA', 'PR', 'GU', 'VI', 'AS', 'MP', 'UM']);
const ANZ = new Set(['AU', 'NZ']);

// 按收货国家取承诺的运输时效档
export function transitPromise(countryCode) {
  const c = String(countryCode || '').toUpperCase();
  if (EUROPE.has(c)) return TRANSIT_TABLE[0];
  if (NORTH_AMERICA.has(c)) return TRANSIT_TABLE[1];
  if (ANZ.has(c)) return TRANSIT_TABLE[2];
  if (!c) return { group: 'unknown', min: 9, max: 16 }; // 国家缺失：按最短档预警，宁早勿晚
  return TRANSIT_TABLE[3];
}

// 工作日差（周一至周五，不扣节假日；与日报既有口径一致）
export function bizDaysBetween(a, b) {
  let d = 0;
  const x = new Date(a);
  const end = new Date(b);
  while (x < end) {
    x.setUTCDate(x.getUTCDate() + 1);
    const w = x.getUTCDay();
    if (w !== 0 && w !== 6 && x <= end) d++;
  }
  return d;
}

// 在途时效状态：ok / due（离承诺上限 ≤2 个工作日或刚好到上限）/ overdue（已超过承诺上限）
export function deliveryBand(transitBizDays, max) {
  if (transitBizDays == null) return null;
  if (transitBizDays > max) return 'overdue';
  if (transitBizDays >= max - 2) return 'due';
  return 'ok';
}

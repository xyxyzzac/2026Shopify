
const fs=require("node:fs");
const p="stores/wardrobeclear/data/投放/pixel-event-test/cdp-network-trace.json";
const ev=JSON.parse(fs.readFileSync(p,"utf8"));
const tk=ev.requests.filter(r=>/analytics\.tiktok\.com\/api\/v2\/shopify_pixel/.test(r.url));
const rows=[];
for(const r of tk){
  let d; try{ d=JSON.parse(r.postData);}catch{ continue; }
  const pr=d.properties||{};
  rows.push({
    ts:r.ts, status:r.status, event:d.event, event_id:d.event_id,
    has_value: Object.prototype.hasOwnProperty.call(pr,"value"),
    value: pr.value===undefined?null:pr.value,
    price: pr.price===undefined?null:pr.price,
    currency: pr.currency===undefined?null:pr.currency,
    content_id: pr.content_id===undefined?null:pr.content_id,
    quantity: pr.quantity===undefined?null:pr.quantity,
    page: (d.context&&d.context.page&&d.context.page.url)||null,
    prop_keys: Object.keys(pr),
  });
}
const summary={
  generatedAt:new Date().toISOString(),
  method:"Chrome DevTools Protocol (127.0.0.1:9222) + Network domain + Target.setAutoAttach(flatten) 抓 web pixel worker 请求",
  endpoint:"https://analytics.tiktok.com/api/v2/shopify_pixel",
  pixel_code:"DBS9BFJC77U80KC0LM40",
  checkout_test:{finalUrl:ev.checkout.finalUrl, title:ev.checkout.title, bodyTextLength:ev.checkout.bodyTextLength, note:"真浏览器过了 Cloudflare；locale=en-sg（按 IP 地理定位）"},
  events: rows,
  verdict:{
    Pageview:"properties 为空（正常，无 value 概念）",
    ViewContent:"value 缺失；有 price/currency/content_id/content_type/content_category/brand",
    AddToCart:"value 缺失；有 price/currency/quantity=1/content_id（老板看到的黄条就是这类）",
    InitiateCheckout:"value 存在 = 25.60；另有 currency/quantity/contents[]/customer_type",
    CompletePayment:"测不了（0 单）——需真实/测试订单",
  },
  dedup:{ event_id_present:"是（sh-<shopify event uuid>），LandingPageView 为空", partner:"Shopify" },
  advanced_matching:{
    browser_events_signal_diagnostic_labels:"全部 missing（本机新 profile 未登录，无邮箱/手机）",
    browser_events_external_id:"Shopify unique_token (UUID)，不是邮箱哈希",
    boss_screenshot_external_id:"64 位十六进制 = 邮箱 SHA-256（说明那条事件带上了登录客户的哈希标识，很可能是登录态或服务器通道副本）",
  },
};
fs.writeFileSync("stores/wardrobeclear/data/投放/pixel-event-test/event-test-summary.json", JSON.stringify(summary,null,1));
console.log("wrote event-test-summary.json, events="+rows.length);
console.log(JSON.stringify(rows.map(r=>({event:r.event,has_value:r.has_value,value:r.value,price:r.price,currency:r.currency,qty:r.quantity})),null,1));

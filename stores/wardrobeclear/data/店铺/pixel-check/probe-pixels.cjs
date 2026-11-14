
const fs=require('fs'),path=require('path');
const BASE='https://wardrobeclear.com';
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT='stores/wardrobeclear/data/店铺/pixel-check';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev={fetchedAt:new Date().toISOString(),pages:{}};
const MARKERS={
  tiktok:[/analytics\.tiktok\.com/i,/ttq\.load/i,/ttq\.page/i,/ttq\.track/i,/\bttq\b/i,/TikTok Pixel/i,/sdkid/i],
  meta:[/connect\.facebook\.net/i,/fbq\s*\(/i,/fbevents\.js/i],
  google:[/(?:www\.)?googletagmanager\.com/i,/gtag\s*\(/i,/\bGTM-[A-Z0-9]+/,/\bUA-\d+-\d+/,/\bG-[A-Z0-9]{6,}/,/\bAW-\d+/],
  others:[/klaviyo/i,/hotjar/i,/pinterest/i,/snap\.licdn|sc-static\.net/i,/criteo/i,/taboola/i,/triplewhale/i,/elevar/i,/northbeam/i,/attentive/i,/postscript/i,/recart/i,/okendo/i,/yotpo/i,/stamped\.io/i,/gorgias/i,/judge\.me/i,/loox/i],
  shopify:[/(?:cdn\.shopify\.com\/shopifycloud\/web-pixels|web-pixels-manager)/i,/Shopify\.analytics/i,/trekkie/i,/monorail/i,/webPixels/i,/customer_privacy/i,/content_for_header/i],
};
function scan(html){
  const out={bytes:html.length};
  for(const [k,res] of Object.entries(MARKERS)){
    out[k]=[];
    for(const re of res){
      const m=html.match(re);
      if(m) out[k].push({re:String(re),hit:m[0].slice(0,80)});
    }
  }
  // external script srcs
  const srcs=[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m=>m[1]);
  const hosts={};
  for(const s of srcs){ try{const h=new URL(s.startsWith('//')?'https:'+s:s).host; hosts[h]=(hosts[h]||0)+1;}catch(e){} }
  out.externalScriptHosts=hosts;
  // app pixel style inline script detection
  out.inlineScriptCount=(html.match(/<script(?![^>]*src=)/gi)||[]).length;
  // masked ids
  const ids=[...html.matchAll(/\b(C[A-Z0-9]{8,20})\b/g)].map(m=>m[1]);
  out.tiktokIdLike=[...new Set(ids)].map(x=>x.slice(0,6)+'****');
  return out;
}
async function get(url,opts={}){
  const r=await fetch(url,{redirect:'manual',...opts,headers:{'User-Agent':UA,'Accept':'text/html,*/*;q=0.8','Accept-Language':'en-US,en;q=0.9',...(opts.headers||{})}});
  const text=await r.text();
  const cookies=(r.headers.getSetCookie?r.headers.getSetCookie():[]).map(c=>c.split(';')[0]);
  return {status:r.status,text,cookie:cookies.join('; '),location:r.headers.get('location')};
}
(async()=>{
  // known live product handle from 11-14 probe
  const targets=[
    ['home','/?cb='+Date.now()],
    ['product','/products/homug-mens-tactical-sport-pants-soft-shell-fleece-cargo-trousers-1731407336453673878?cb='+Date.now()],
    ['cart','/cart?cb='+Date.now()],
  ];
  for(const [name,u] of targets){
    const r=await get(BASE+u);
    const info=scan(r.text);
    ev.pages[name]=({url:u,status:r.status,location:r.location,...info});
    fs.writeFileSync(path.join(OUT,name+'.html'),r.text);
    console.log(name,r.status,info.bytes,'bytes | tiktok',info.tiktok.length,'meta',info.meta.length,'google',info.google.length,'others',info.others.length,'shopify',info.shopify.length);
    console.log('  hosts:',Object.keys(info.externalScriptHosts).join(', ')||'(none)');
    if(info.tiktok.length) console.log('  TIKTOK MARKERS:',JSON.stringify(info.tiktok));
    await sleep(12000);
  }
  fs.writeFileSync(path.join(OUT,'pixel-scan.json'),JSON.stringify(ev,null,2));
  console.log('DONE');
})().catch(e=>{console.log('ERR',e.stack||e.message);fs.writeFileSync(path.join(OUT,'pixel-scan-error.json'),JSON.stringify({error:String(e.stack||e.message),ev},null,2));process.exit(1);});

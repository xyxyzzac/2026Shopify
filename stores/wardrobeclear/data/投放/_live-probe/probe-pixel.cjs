
const fs = require("node:fs");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const outDir = "stores/wardrobeclear/data/投放/_live-probe";
fs.mkdirSync(outDir, { recursive: true });

async function get(url, label) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" }, redirect: "follow" });
    const txt = await res.text();
    fs.writeFileSync(outDir + "/" + label + ".html", txt);
    console.log(label + " status=" + res.status + " bytes=" + txt.length + " ms=" + (Date.now()-t0) + " finalURL=" + res.url);
    return txt;
  } catch (e) {
    console.log(label + " ERROR " + e.message);
    return null;
  }
}

function scan(html, label) {
  if (!html) return;
  const pats = {
    "analytics.tiktok.com": /analytics\.tiktok\.com/g,
    "ttq": /\bttq\b/g,
    "ttq.load": /ttq\.load/g,
    "tiktok (any)": /tiktok/gi,
    "web-pixels-manager": /web-pixels-manager/g,
    "web-pixels-manager-setup": /web-pixels-manager-setup/g,
    "shopify-pixel": /shopify-pixel/g,
    "trekkie": /trekkie/gi,
    "googletagmanager": /googletagmanager/gi,
    "klaviyo": /klaviyo/gi,
    "fbq": /\bfbq\b/g,
    "afterpay": /afterpay/gi,
    "shop_pay": /shop_?pay/gi,
    "apple pay": /apple.?pay/gi,
    "google pay": /google.?pay/gi,
    "oceanpayment": /oceanpayment/gi,
    "paypal": /paypal/gi,
    "catch": /catch_?id|catch\.js/gi,
    "cookiebanner/consent": /consent|onetrust|cookiebot/gi,
  };
  console.log("\n-- scan " + label + " --");
  for (const [k, re] of Object.entries(pats)) {
    const m = html.match(re);
    console.log("  " + k + " : " + (m ? m.length : 0));
  }
  // web pixels setup script
  const setupRe = /<script[^>]*id="web-pixels-manager-setup"[^>]*>([\s\S]*?)<\/script>/i;
  const sm = html.match(setupRe);
  if (sm) {
    console.log("  [setup script found] length=" + sm[1].length);
    fs.writeFileSync(outDir + "/" + label + "-web-pixels-setup.js", sm[1]);
    const ids = [...sm[1].matchAll(/"(\d{6,})"/g)].map(x=>x[1]).slice(0,20);
    console.log("  numeric ids in setup: " + JSON.stringify([...new Set(ids)]));
    for (const kw of ["tiktok","TikTok","TIKTOK"]) {
      let i = sm[1].indexOf(kw);
      while (i !== -1) { console.log("  setup ctx: " + sm[1].slice(Math.max(0,i-200), i+300).replace(/\s+/g," ")); i = sm[1].indexOf(kw, i+1); }
    }
  } else {
    console.log("  [setup script NOT found in " + label + "]");
  }
}

(async () => {
  const home = await get("https://wardrobeclear.com/", "home-full");
  scan(home, "home");
  if (home) {
    // find product urls
    const prods = [...new Set([...home.matchAll(/\/products\/[a-z0-9\-]+/gi)].map(x=>x[0]))].slice(0,5);
    console.log("\nproduct urls: " + JSON.stringify(prods));
    if (prods.length) {
      await new Promise(r=>setTimeout(r,1500));
      const p = await get("https://wardrobeclear.com" + prods[0], "product");
      scan(p, "product");
      // look for payment badges
      if (p) {
        const ctx=[];
        for (const kw of ["afterpay","shop pay","apple pay","google pay"]) {
          let i=p.toLowerCase().indexOf(kw);
          if(i!==-1) ctx.push(kw+" :: "+p.slice(Math.max(0,i-100),i+160).replace(/\s+/g," "));
        }
        console.log("\npayment ctx: " + JSON.stringify(ctx,null,1));
      }
    }
  }
})();

const fs = require("fs");
(async () => {
  const url = process.argv[2];
  const out = process.argv[3];
  const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36", "accept-language": "en-US,en;q=0.9" }, redirect: "follow" });
  const txt = await r.text();
  fs.writeFileSync(out, txt, "utf8");
  console.log("status", r.status, "bytes", txt.length, "url", r.url);
})();

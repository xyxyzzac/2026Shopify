const fs = require("fs");
const raw = JSON.parse(fs.readFileSync(".tools/secrets/store-token-glomyx.json", "utf8"));
const token = raw.access_token || raw.token;
const MAIN = "gid://shopify/OnlineStoreTheme/189067198552";
const FILE = "sections/main-product.liquid";
const gql = async (q, v) => {
  const r = await fetch("https://tz10ag-fj.myshopify.com/admin/api/2025-01/graphql.json", {
    method: "POST", headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: v || {} })
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400));
  return j.data;
};
const once = (s, a, b, label) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`[${label}] expected 1, got ${n}`);
  return s.split(a).join(b);
};
(async () => {
  const apply = process.argv.includes("--apply");
  const d = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{filename size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: [FILE] });
  const n = d.theme.files.nodes[0];
  let c = n.body.content;

  // 1) 每个 option 带上该变体的金额文本，供 JS 同步
  c = once(c,
    `<option data-mdid="{{ variant.featured_media.id }}" {% if variant == selected_variant %}selected="selected"{% endif %}{% if variant.available == false %} disabled {% endif %} value="{{ variant.id }}">`,
    `<option data-mdid="{{ variant.featured_media.id }}" data-money="{{ variant.price | money | escape }}" {% if variant == selected_variant %}selected="selected"{% endif %}{% if variant.available == false %} disabled {% endif %} value="{{ variant.id }}">`,
    "option-data-money");

  // 2) 变体下拉后补一个常显价格（吸底条「价格 + 加购」）
  c = once(c,
    `                  </select>
                {%- else -%}`,
    `                  </select>
                  <span class="hdt-sticky-atc__price hdt-money hdt-text-lg" data-sticky-price>{{ selected_variant.price | money }}</span>
                  <script>
                    (function(){
                      var f = document.getElementById({{ product_form_id_sticky | json }});
                      if(!f) return;
                      var sel = f.querySelector('select[name="id"]');
                      var out = f.querySelector('[data-sticky-price]');
                      if(!sel || !out) return;
                      function sync(){ var o = sel.options[sel.selectedIndex]; if(o && o.getAttribute('data-money')) out.textContent = o.getAttribute('data-money'); }
                      sel.addEventListener('change', sync);
                      sync();
                    })();
                  </script>
                {%- else -%}`,
    "sticky-price-span");

  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/main-product.sticky-price.liquid", c);
  console.log(JSON.stringify({ sizeBefore: n.size, charsAfter: c.length, dataMoney: (c.match(/data-money=/g) || []).length, priceSpan: (c.match(/data-sticky-price/g) || []).length }));
  if (!apply) { console.log("DRY-RUN"); return; }
  const r1 = await gql("mutation($themeId:ID!,$files:[OnlineStoreThemeFilesUpsertFileInput!]!){themeFilesUpsert(themeId:$themeId, files:$files){userErrors{field message}}}", { themeId: MAIN, files: [{ filename: FILE, body: { type: "TEXT", value: c } }] });
  console.log("UPSERT", JSON.stringify(r1.themeFilesUpsert));
  const rb = await gql("query($id:ID!,$f:[String!]!){theme(id:$id){files(filenames:$f){nodes{size body{... on OnlineStoreThemeFileBodyText{content}}}}}}", { id: MAIN, f: [FILE] });
  const c2 = rb.theme.files.nodes[0].body.content;
  const res = { size: rb.theme.files.nodes[0].size, dataMoney: (c2.match(/data-money=/g) || []).length, priceSpan: (c2.match(/data-sticky-price/g) || []).length, stickyAtcIf: (c2.match(/section.settings.sticky_atc and product.available/g) || []).length };
  fs.writeFileSync("stores/tz10ag-fj/data/ops-8h/sticky-price-readback.json", JSON.stringify(res, null, 1));
  console.log("READBACK", JSON.stringify(res));
})().catch(e => { console.error("FAIL", e.message); process.exit(1); });

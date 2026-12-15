const fs=require("fs");
const dir="stores/tz10ag-fj/data/cam-1to1/";
let raw=fs.readFileSync(dir+"product.1to1.current.json","utf8").replace(/^\/\*[\s\S]*?\*\/\s*/,"");
const t=JSON.parse(raw);
const g=t.sections["main-product"].blocks["group_product_rjwCiM"].blocks;

const priceLine = `<style>[data-type="_product-price"]{display:none!important}</style>
{%- liquid
  assign v = product.selected_or_first_available_variant
  assign was = 0
  case product.handle
    when 'brightmas-smart-balcony-lights'
      if v.option1 contains '1x1m'
        assign was = 15999
      endif
    when 'glomyx-4k-64mp-flip-screen-digital-camera'
      assign was = 13990
  endcase
-%}
<div class="gmx-price" style="display:flex;align-items:baseline;gap:12px;margin:8px 0 16px">
  <span class="gmx-now" style="font-size:26px;font-weight:700;letter-spacing:-.2px">{{ v.price | money }} EUR</span>
  <span class="gmx-was" style="font-size:18px;color:#9a9a9a;text-decoration:line-through{% if was <= v.price %};display:none{% endif %}">{% if was > v.price %}{{ was | money }} EUR{% endif %}</span>
</div>
<script>
(function(){
  var H = {{ product.handle | json }};
  var MAP = {'brightmas-smart-balcony-lights':{'1x1m':15999},'glomyx-4k-64mp-flip-screen-digital-camera':{'Black':13990,'Pink':13990,'White':13990}};
  function f(c){ return '\u20ac' + (c/100).toFixed(2).replace('.',',') + ' EUR'; }
  function wasFor(h, v){
    var m = MAP[h] || {};
    if(m[v.option1] != null) return m[v.option1];
    if(v.compare_at_price && v.compare_at_price > v.price) return v.compare_at_price;
    return 0;
  }
  fetch('/products/' + H + '.js').then(function(r){ return r.json(); }).then(function(p){
    function upd(){
      var vid = new URLSearchParams(location.search).get('variant');
      var cur = p.variants.filter(function(x){ return String(x.id) === String(vid); })[0] || p.variants[0];
      var n = document.querySelector('.gmx-now'), w = document.querySelector('.gmx-was');
      if(!n || !w || !cur) return;
      n.textContent = f(cur.price);
      var was = wasFor(H, cur);
      if(was > cur.price){ w.textContent = f(was); w.style.display = ''; }
      else { w.style.display = 'none'; }
    }
    upd();
    document.addEventListener('change', upd, true);
    document.addEventListener('click', function(){ setTimeout(upd, 400); }, true);
    setInterval(upd, 900);
  }).catch(function(){});
})();
</script>`;

const promoBar = `<div class="gmx-offer" style="border:1px solid #f3dede;border-radius:10px;padding:12px 14px;margin:2px 0 12px">
  <div style="display:flex;justify-content:space-between;align-items:center">
    <span style="color:#e5484d;font-weight:700;font-size:12px;letter-spacing:.06em">&#9679; AVAILABILITY STATUS</span>
  </div>
  <div style="margin-top:6px;font-size:13px;color:#1a1a1a"><span style="color:#e5484d;font-weight:700">16</span> spots remaining</div>
  <div style="height:4px;background:#f2e6e6;border-radius:3px;margin:7px 0 9px;overflow:hidden">
    <div style="width:78%;height:4px;background:#e5484d;border-radius:3px"></div>
  </div>
  <div style="font-size:12px;color:#6d6d6d">High checkout volume. Final slots are held for a limited time.</div>
</div>`;

const trustRows = `<div class="gmx-trust" style="display:grid;gap:12px;margin-top:16px">
  <div style="display:flex;align-items:center;gap:12px;font-size:14px"><span style="font-size:17px">&#128666;</span><b>Free shipping on orders over &#8364;29 &middot; Ships within 3 business days.</b></div>
  <div style="display:flex;align-items:center;gap:12px;font-size:14px"><span style="font-size:17px">&#127760;</span><b>Worldwide shipping</b></div>
  <div style="display:flex;align-items:center;gap:12px;font-size:14px"><span style="font-size:17px">&#8617;&#65039;</span><b>30-day returns &amp; exchanges</b></div>
  <div style="display:flex;align-items:center;gap:12px;font-size:14px"><span style="font-size:17px">&#128274;</span><b>Secure payments</b></div>
</div>`;

g["custom_liquid_priceLine"].settings.liquid=priceLine;
g["custom_liquid_promoBar"].settings.liquid=promoBar;
g["custom_liquid_trustRows"].settings.liquid=trustRows;

const out=JSON.stringify(t,null,2);
fs.writeFileSync(dir+"product.1to1cam.json",out);
console.log("WROTE",dir+"product.1to1cam.json",out.length,"B");
const checks={
 "order":JSON.stringify(t.order),
 "sections":Object.keys(t.sections).join(","),
 "blockOrder":g["custom_liquid_priceLine"]?"ok":"x",
 "has13990":priceLine.includes("13990"),
 "has14200":priceLine.includes("14200"),
 "promoHad11":promoBar.includes(">11<"),
 "trustOld":trustRows.includes("Shipped with in 24 hours"),
 "buvoraq":out.toLowerCase().includes("buvoraq"),
 "has_desc_section":t.sections["desc"].type
};
console.log(JSON.stringify(checks,null,1));

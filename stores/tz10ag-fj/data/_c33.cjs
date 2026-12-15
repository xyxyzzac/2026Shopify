const fs=require("fs");
const dir="stores/tz10ag-fj/data/cam-1to1/";
const t=JSON.parse(fs.readFileSync(dir+"product.1to1cam.json","utf8"));
const grp=t.sections["main-product"].blocks["group_product_rjwCiM"];
const B=grp.blocks;

// 1) freeShip 单行塞进 priceLine（价格行下面）
let pl=B["custom_liquid_priceLine"].settings.liquid;
if(!pl.includes("gmx-freeship")){
  pl=pl.replace(`</div>\n<script>`, `</div>\n<div class="gmx-freeship" style="font-size:13px;color:#1a1a1a;margin:-4px 0 14px">Free shipping on orders over \u20ac29 &middot; Ships within 3 business days.</div>\n<script>`);
}
B["custom_liquid_priceLine"].settings.liquid=pl;

// 2) trust3 三行（替代原 trustRows 四行）
B["custom_liquid_trust3"]={type:"_custom-liquid",settings:{liquid:`<div class="gmx-trust" style="display:grid;gap:10px;margin:14px 0 18px">
  <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span style="font-size:16px">&#127760;</span><span>Worldwide shipping</span></div>
  <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span style="font-size:16px">&#8617;&#65039;</span><span>30-day returns &amp; exchanges</span></div>
  <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span style="font-size:16px">&#128274;</span><span>Secure payments</span></div>
</div>`}};

// 3) 折叠项两块
const ship=`<div class="gmx-acc" style="margin:18px 0 0;border-top:1px solid #ece7e2">
  <details style="border-bottom:1px solid #ece7e2;padding:14px 0">
    <summary style="cursor:pointer;font-size:14px;font-weight:600;letter-spacing:.02em">Shipping &amp; Returns</summary>
    <div style="font-size:13px;color:#4a4a4a;margin-top:12px;line-height:1.75">
      <p style="margin:0 0 10px"><b>Shipping.</b> Orders of &euro;29.00 or more qualify for free shipping. For orders between &euro;0.01 and &euro;28.99 the shipping charge is &euro;3.99. The final shipping cost is calculated and displayed at checkout before you pay.</p>
      <p style="margin:0 0 10px"><b>Order processing.</b> Orders are processed within 3 business days after payment is confirmed. You will receive a shipping confirmation email with tracking information once your order has been dispatched.</p>
      <p style="margin:0 0 8px"><b>Delivery times</b> (counted from dispatch, estimates, excluding the 3 business days processing time):</p>
      <ul style="margin:0 0 10px;padding-left:18px">
        <li>Europe, UK &mdash; 9&ndash;13 business days</li>
        <li>Canada, USA, EU &mdash; 9&ndash;14 business days</li>
        <li>Australia, New Zealand &mdash; 10&ndash;18 business days</li>
        <li>Mexico, Central America, South America &mdash; 15&ndash;30 business days</li>
        <li>Rest of the world &mdash; 15&ndash;30 business days</li>
      </ul>
      <p style="margin:0 0 10px"><b>Returns.</b> You may request a return or exchange within 30 days after receiving your order. Contact us at support@glomyx.com before sending an item back; eligibility and return-shipping costs are explained in our <a href="/policies/refund-policy" style="color:#1f1f1f;text-decoration:underline">Return Policy</a>.</p>
      <p style="margin:0"><b>Refunds.</b> After we receive and inspect your return, approved refunds are issued within 10 business days after we receive the returned goods. If we approve a refund without requiring you to return the goods, we process it within 5&ndash;7 business days after approval. Your bank may take an additional 3&ndash;5 business days to post the refund to your account.</p>
    </div>
  </details>
  <details style="border-bottom:1px solid #ece7e2;padding:14px 0">
    <summary style="cursor:pointer;font-size:14px;font-weight:600;letter-spacing:.02em">Secure payment</summary>
    <div style="font-size:13px;color:#4a4a4a;margin-top:12px;line-height:1.75">
      <p style="margin:0 0 10px">Payments are processed securely by Oceanpayment. We accept major credit and debit cards, including Visa, Mastercard and American Express, as well as other payment methods shown at checkout.</p>
      <p style="margin:0">All transactions on this site are protected by 256-bit SSL encryption, and your payment details are never stored on our servers.</p>
    </div>
  </details>
</div>`;
B["custom_liquid_details"]={type:"_custom-liquid",settings:{liquid:ship}};

// 4) 删掉旧的四行信任块（内容已被 freeShip + trust3 取代）
delete B["custom_liquid_trustRows"];

// 5) 新顺序
grp.block_order=["product_title_JjxmKw","custom_liquid_priceLine","custom_liquid_trust3","product_variant_picker_RJxUVf","quantity_selector_6zJAfX","product_buy_button_9gRLMx","custom_liquid_promoBar","custom_liquid_details"];

fs.writeFileSync(dir+"product.1to1cam.json",JSON.stringify(t,null,2));
console.log("block_order:",JSON.stringify(grp.block_order));
console.log("blocks:",Object.keys(B).join(","));
console.log("freeShip in priceLine?",pl.includes("gmx-freeship"));
console.log("size",fs.statSync(dir+"product.1to1cam.json").size,"B");

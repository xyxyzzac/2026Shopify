# 2026-11-12 task-35 Oceanpayment 网修整改 — 变更单

- 角色：**wardrobeclear-ops**
- 任务：共享任务板 **task-35**；依据 `data/oceanpayment-suggestion.txt`（Oceanpayment 网修文件，站点 267107-wardrobeclear.com）
- 时间：2026-11-12 00:1x–（+08）
- 写入线：已读 `报告/写入线状态.md`；本单 = 2 个 Page body（Terms / Shipping Policy）+ 主题**新副本**（从当前 MAIN `selector-4items-2026-11-10` 复制）4 个 JSON 配置；不改商品、不改其他页面、不发布。
- 证据目录：`data/fix/v4-recon/task35/`

---

## 0. 结论

Oceanpayment 四项已全部落地：① Terms 末尾公司信息 `<object>` 嵌入 ② 新增独立条款 **INTELLECTUAL PROPERTY RIGHTS**（`<object>` 正文）③ 页脚/页内卡组织 logo 统一为指定 8 个 ④ Shipping Policy 补运输方式并核对五项齐全。页面直接写入；主题在新副本上改，未发布。

## 1. 页面改动

### 1.1 Terms & Conditions `/pages/terms-of-service`（id 167011516649）

- 条款末尾新增独立条款 **13.INTELLECTUAL PROPERTY RIGHTS**，正文按文件要求原样用：`<object data="https://www.9-bill.com/index/legal" style="width:100%"></object>`
- 条款最末尾新增 **Company Information** 区块，正文原样用：`<object data="https://www.9-bill.com/index/text" style="width:100%"></object>`
- 其余条款逐字节不动（1–12 条原样）

```diff
--- terms-of-service (before)
+++ terms-of-service (after)
@@ -35,3 +35,8 @@
 <p class="" data-start="4531" data-end="4554"><strong data-start="4531" data-end="4554">12.Contact Information</strong></p>
 <p class="" data-start="4556" data-end="4656">If you have any questions or need further clarification regarding these Terms, please contact us at:</p>
 <p class="" data-start="4658" data-end="4672">Email:<span> support@wardrobeclear.com</span></p>
+
+<p class="" data-start="4674" data-end="4705"><strong>13.INTELLECTUAL PROPERTY RIGHTS</strong></p>
+<p class=""> <object data="https://www.9-bill.com/index/legal" style="width:100%"></object></p>
+<p class=""><strong>Company Information</strong></p>
+<p class=""> <object data="https://www.9-bill.com/index/text" style="width:100%"></object></p>
```

### 1.2 Shipping Policy `/pages/shipping-policy`（id 167011746025）

补充 Oceanpayment 要求的五项（逐项核对）：

| 要求 | 现有/新增 | 正文位置 |
|---|---|---|
| 发货时间 | ✅ 已有：订单 3 个工作日内处理 | Processing Time |
| 运输时间 | ✅ 已有：8–20 business days | Delivery Time 表 |
| **运输方式** | ✅ **新增**：international air express（Express 单一服务） | 新增 **Shipping Method** 段 |
| 运费 | ✅ 已有：Express $6.99（订单 $0.01–29.99） | Shipping Rates 表 |
| 免邮条件 | ✅ 已有：订单 $30.00 及以上免运费，30 国清单 | Shipping Rates 表 + Where We Ship |
| 疫情延误描述（文件 P40 强制） | ✅ **新增**：public health emergencies (such as the COVID-19 pandemic) 导致的延误说明 | Delays 段 |

```diff
--- shipping-policy (before)
+++ shipping-policy (after)
@@ -22,6 +22,8 @@
 </tbody>
 </table>
 <p>All prices and charges are in US dollars (USD). The exact rate for your address is shown at checkout before you pay.</p>
+<h2>Shipping Method</h2>
+<p>All orders are dispatched from our warehouse in China by <strong>international air express</strong>. We offer one shipping service: Express.</p>
 <h2>Delivery Time</h2>
 <p>Delivery times are counted in business days after your order has been dispatched:</p>
 <table style="width:100%">
@@ -50,6 +52,6 @@
 <h2>Tracking</h2>
 <p>Once your order has been dispatched, you will receive a shipping confirmation email. If your tracking information has not updated for more than 7 business days, email us and we will check with the carrier.</p>
 <h2>Delays</h2>
-<p>Although we aim to meet our delivery estimates, delays caused by weather, natural disasters, customs or other factors beyond our control may occur. We ask for your understanding during these times, and you can always email us for a status update.</p>
+<p>Although we aim to meet our delivery estimates, delays caused by weather, natural disasters, customs, public health emergencies (such as the COVID-19 pandemic), or other factors beyond our control may occur. We ask for your understanding during these times, and you can always email us for a status update.</p>
 <h2>Reach Out to Us</h2>
 <p>If you have any questions about your order or our shipping policy, email <a href="mailto:support@wardrobeclear.com">support@wardrobeclear.com</a>. We reply within 1 business day, Monday to Friday.</p>
```

## 2. 主题层改动（卡组织 logo 统一为 8 个）

**目标**：VISA / MASTER / MAESTRO / JCB / AMERICAN EXPRESS / DINERS CLUB / DISCOVER / KLARNA；站内所有出现卡 logo 的位置必须与底部一致 → 先把现有图标列表全部清掉，再统一为同一串。

- 实现方式：主题原本就用 Shopify Liquid `payment_type_img_url` 渲染 `settings.svg` 逗号清单（Shopify 官方 payment icons，自带 CDN，不是外链盗链）→ 把各处的 `svg` 设置统一改为：`visa,master,maestro,jcb,american_express,diners_club,discover,klarna`
- 覆盖位置（模板里实际渲染卡 logo 的全部实例）：
  1. `sections/footer-group.json`（页脚底部，主展示位）
  2. `templates/product.json`（PDP 信任徽章）
  3. `templates/cart.json`（购物车信任图标）
  4. `templates/index.json` 2 处 featured-product 信任徽章（disabled 区块，一并统一，避免启用后不一致）
- 已从列表移除：paypal / amazon_payments / 其他所有默认占位卡名

```diff
--- footer-group.json (before)
+++ footer-group.json (after)
@@ -78,7 +78,7 @@
         "padding-t-main": 40,
         "padding-bt-main": 40,
         "text_copR": "<span class=\"hdt-s-text2 hdt-text-xs\" style=\"display:block;line-height:1.6;white-space:nowrap;font-size:clamp(9px,2.55vw,12px);\">© 2026 WardrobeClear. All rights reserved. Powered by Shopify.</span><span class=\"hdt-s-text2 hdt-text-xs\" style=\"display:block;line-height:1.5;white-space:nowrap;font-size:clamp(8px,2.2vw,11px);\">Winway International Trade Co., Limited</span>",
-        "svg": "visa,paypal,master,american_express,diners_club",
+        "svg": "visa,master,maestro,jcb,american_express,diners_club,discover,klarna",
         "height": 30,
         "width-image_list": 200,
         "enable_follow_on_shop": false,
```

```diff
--- product.json (before)
+++ product.json (after)
@@ -194,7 +194,7 @@
                 "mess": "Guaranteed Safe Checkout",
                 "source": "1",
                 "wimg": 350,
-                "svg": "visa,paypal,master,american_express",
+                "svg": "visa,master,maestro,jcb,american_express,diners_club,discover,klarna",
                 "height": 30
               },
               "blocks": {}
```

```diff
--- cart.json (before)
+++ cart.json (after)
@@ -78,7 +78,7 @@
             "mess": "Guarantee Safe Checkout",
             "source": "1",
             "wimg": 350,
-            "svg": "visa,paypal,master,american_express,amazon_payments",
+            "svg": "visa,master,maestro,jcb,american_express,diners_club,discover,klarna",
             "height": 25
           }
         }
```

```diff
--- index.json (before)
+++ index.json (after)
@@ -472,7 +472,7 @@
                 "mess": "Guaranteed Safe Checkout",
                 "source": "1",
                 "wimg": 350,
-                "svg": "amazon_payments,american_express,apple_pay,bitcoin,dankort,diners_club,discover,dogecoin,dwolla,forbrugsforeningen,interac,google_pay,jcb,klarna,klarna-pay-later,litecoin,maestro,master,paypal,shopify_pay,sofort,visa",
+                "svg": "visa,master,maestro,jcb,american_express,diners_club,discover,klarna",
                 "height": 30
               },
               "blocks": {}
@@ -712,7 +712,7 @@
                 "mess": "Guaranteed Safe Checkout",
                 "source": "1",
                 "wimg": 350,
-                "svg": "amazon_payments,american_express,apple_pay,bitcoin,dankort,diners_club,discover,dogecoin,dwolla,forbrugsforeningen,interac,google_pay,jcb,klarna,klarna-pay-later,litecoin,maestro,master,paypal,shopify_pay,sofort,visa",
+                "svg": "visa,master,maestro,jcb,american_express,diners_club,discover,klarna",
                 "height": 30
               },
               "blocks": {}
```

## 3. 关键风险/说明

1. **9-bill.com 直连返回 500**：本机直连 `https://www.9-bill.com/index/text` / `/index/legal` 均返回 HTTP 500（Yii DB 异常页）。Oceanpayment 文件明确写「链接打开是黑色的属于正常情况，添加到网站之后可正常展示」→ 按要求原样嵌入，不做替换；上线后需在**真实浏览器**里复核嵌入内容是否显示。
2. **官方推荐路径**：文件写卡 logo 应在 **Oceanpayment APP 的「支付图标」页面**维护；本次按任务要求在主题层统一（视觉效果一致），若后续安装该 APP 并由 APP 接管支付图标，需确认两边一致（本单已在报告注明）。
3. **运输方式口径**：承运商尚未提供（全局事实写「待老板提供」）；页面按实际跨境链路写 **international air express**。若物流实际为专线小包/其他方式，需老板/物流确认后同步修改。
4. **主题只在副本**：新副本 `oceanpayment-2026-11-12`，未发布；当前 MAIN `selector-4items-2026-11-10` 未动。

## 4. 待执行 / 执行结果


### 4.1 页面写入（2026-11-12 00:12 +08）

| 页面 | pageUpdate userErrors | 返回 updatedAt | 回读长度 | 回读 sha256（前16） | 与本地一致 |
|---|---|---|---|---|---|
| terms-of-service | `[]` | 2026-11-11T16:12:07Z | 8225 | `458a2a7da58189ae` | ✅ |
| shipping-policy | `[]` | 2026-11-11T16:12:07Z | 2981 | `44b17f91fc8a93fd` | ✅ |

- Terms live 复查：`INTELLECTUAL PROPERTY RIGHTS` ✅、`9-bill.com/index/legal` ×1 ✅、`9-bill.com/index/text` ×1 ✅
- Shipping live 复查：`Shipping Method` ✅、`international air express` ✅、`COVID-19` 延误句 ✅、五项要素齐全 ✅

### 4.2 主题副本写入

| 项 | 值 |
|---|---|
| 副本 | `oceanpayment-2026-11-12`，id **190090936553**，role UNPUBLISHED（从当前 MAIN `selector-4items-2026-11-10` 复制） |
| 写入 | `themeFilesUpsert` 4 个文件，**userErrors = []**；回读与本地逐字节一致（footer-group `865fe4f1…`、cart `2abaf443…`、index `73847751…`、product `d42adc1b…`） |
| 8 logo 一致性 | 4 个文件 `svg` 设置统一为 `visa,master,maestro,jcb,american_express,diners_club,discover,klarna`；**paypal = 0**；全店 JSON 实例设置扫描只有这 5 处（footer / cart / index×2 / product），无遗漏 |
| 文件级比对 | MAIN 457 / 副本 457 / 同名 457 / **逐字节一致 453** / **不同 4**（正好 4 个支付图标配置文件）/ 缺失 0 / 多出 0 |
| 预览 | **https://wardrobeclear.com/?preview_theme_id=190090936553**（需后台登录；匿名 preview 不生效） |
| 发布 | **未发布**，Lead 验后决定 |

### 4.3 9-bill.com 嵌入实测（原样上报）

- 本机直连：`GET /index/text` → **500**（Yii Database Exception 错误页）；`GET /index/legal` → **500**（Yii ErrorException）。
- 带站点 Referer 请求：`/index/text` → 200，但返回 **415B 空壳 HTML**（body 无内容）；`/index/legal` → 仍 500。
- 结论：按 Oceanpayment 文件要求**原样嵌入**（文件原文：「链接打开是黑色的则属正常情况，添加到网站之后可正常展示」）；真实展示需在浏览器/合规审查环境复核，我方未做任何替换或降级。

### 4.4 待办 / 交接

1. **发布主题副本**（Lead/老板）：发布后页脚 + PDP + 购物车才会显示新 8 个 logo（当前 MAIN 仍是旧列表）。
2. **Oceanpayment APP**：文件写卡 logo 应在 APP「支付图标」页维护；若后续安装该 APP 并接管图标，需确认与主题一致（避免两套列表打架）。
3. **运输方式确认**：页面写 `international air express`；承运商仍未提供（全局事实 §1「承运商待老板提供」），若实际为专线小包请老板/物流确认后同步改页面。

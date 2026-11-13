# 2026-11-12 IPR 独立页面 + Terms 重构 + Footer 菜单 — 变更单

- 角色：**wardrobeclear-ops**
- 任务：Lead 2026-11-12 指派（Oceanpayment 官方手册 dev.oceanpayment.com/docs/saas/website/shopify/legal/ 原文要求 + 老板更正）：IPR 必须为**独立页面**，不是 Terms 里的一节
- 时间：2026-11-12 01:1x–（+08）
- 范围：新建 2 个 Page（Intellectual Property Rights、Contact Information）+ 改 Terms 正文 + Footer/Help 菜单；不改主题、商品、平台政策 body

## 0. 结论

IPR 改为独立页 `/pages/intellectual-property-rights`（body 严格照抄官方 legal object）；Terms 页删除 IPR 章节改为指向新页面的链接、公司信息 object 改官方格式；Footer 菜单加入两个链接（并同步加入实际渲染的 HELP 菜单，使客户可见）；另建 Contact Information 页（含 support 邮箱）。平台政策页 `/policies/terms-of-service` 的 IPR 内联文字保留不动。

## 1. 新建页面

### 1.1 `/pages/intellectual-property-rights`

| 项 | 值 |
|---|---|
| 标题 | Intellectual Property Rights |
| handle | `intellectual-property-rights` |
| 发布 | true |
| body（严格照抄官方，含 type/width 属性） | `<object type="text/x-scriptlet" data="https://www.9-bill.com/index/legal" width="100%"></object>` |

### 1.2 `/pages/contact-information`（Oceanpayment 要求的 Contact Information 页）

| 项 | 值 |
|---|---|
| 标题 | Contact Information |
| handle | `contact-information` |
| 发布 | true |
| body | `<p>If you have any questions about your order, our products or our services, please contact us at <a href="mailto:support@wardrobeclear.com">support@wardrobeclear.com</a>. We reply within 1 business day, Monday to Friday.</p>` |

## 2. Terms 页改动（/pages/terms-of-service）

- 删除 `13.INTELLECTUAL PROPERTY RIGHTS` 整节（标题 + legal object）
- 改为一行指向新页面的链接：`<p>Our Intellectual Property Rights policy is set out on a separate page: <a href="/pages/intellectual-property-rights">Intellectual Property Rights</a>.</p>`
- 公司信息 object 改官方格式：`<object type="text/x-scriptlet" data="https://www.9-bill.com/index/text" width="100%" height="300"></object>`
- 公司名 + 香港地址文字块保留

```diff
--- terms-of-service (before)
+++ terms-of-service (after)
@@ -36,9 +36,8 @@
 <p class="" data-start="4556" data-end="4656">If you have any questions or need further clarification regarding these Terms, please contact us at:</p>
 <p class="" data-start="4658" data-end="4672">Email:<span> support@wardrobeclear.com</span></p>
 
-<p class="" data-start="4674" data-end="4705"><strong>13.INTELLECTUAL PROPERTY RIGHTS</strong></p>
-<p class=""> <object data="https://www.9-bill.com/index/legal" style="width:100%"></object></p>
+<p>Our Intellectual Property Rights policy is set out on a separate page: <a href="/pages/intellectual-property-rights">Intellectual Property Rights</a>.</p>
 <h3>Company Information</h3>
 <p><strong>Winway International Trade Co., Limited</strong><br>
 Unit 903E, 9/F., Cameron Commercial Centre, 458-468 Hennessy Road, Causeway Bay, Hong Kong</p>
-<p class=""> <object data="https://www.9-bill.com/index/text" style="width:100%"></object></p>
+<p><object type="text/x-scriptlet" data="https://www.9-bill.com/index/text" width="100%" height="300"></object></p>
```

## 3. 菜单改动（Online Store → Navigation）

| 菜单 | 改动 |
|---|---|
| **Footer menu**（handle `footer`） | 追加 **Terms & Conditions**（/pages/terms-of-service）+ **Intellectual Property Rights**（/pages/intellectual-property-rights） |
| Help 菜单（handle `help`，当前主题页脚实际渲染的菜单） | 追加 **Intellectual Property Rights**（使客户在页脚 HELP 栏可见；Terms 入口原有 Terms of Service 已存在） |

> 说明：当前主题页脚只渲染 HELP 菜单，不渲染 `footer` 菜单；为满足「两个页面加入 Footer 菜单」同时保证客户可见，Footer 菜单按要求加入两个链接，并额外把 IPR 加入 HELP 菜单。

## 4. 保留 / 未动

- 平台政策页 `/policies/terms-of-service` 的 IPR 内联文字**保留**（该页过滤 object，文字是唯一可见内容）——本单不动其 body
- `/pages/terms-of-service` 里其他条款逐字节不动（diff 仅 IPR 段 + 公司信息 object 格式）
- privacy / refund / shipping 平台政策、主题、商品、订单：未动

## 5. 待执行 / 执行结果

### 5.1 执行（2026-11-12 01:02 +08）

| 操作 | 返回 | userErrors | 备注 |
|---|---|---|---|
| `pageCreate` Intellectual Property Rights | id `gid://shopify/Page/167254360297`，handle `intellectual-property-rights`，isPublished true | `[]` | body 96 字符，官方 legal object 原样 |
| `pageCreate` Contact Information | id `gid://shopify/Page/167254393065`，handle `contact-information`，isPublished true | `[]` | body 225 字符，含 support 邮箱 |
| `pageUpdate` Terms | updatedAt 2026-11-11T17:02:25Z，isPublished true | `[]` | 8,360 → 8,344 字符（IPR 段删除 + 链接 + 官方 object 格式），sha `7ca5cdd2…` |
| `menuUpdate` footer | 4 项：搜索 / Your Privacy Choices / **Terms & Conditions** / **Intellectual Property Rights** | `[]` | 原有 2 项 ID 保留 |
| `menuUpdate` help | 8 项（追加 Intellectual Property Rights） | `[]` | 主题页脚实际渲染 HELP，客户可见 |

### 5.2 回读 / live 验收

| 检查 | 结果 |
|---|---|
| `/pages/intellectual-property-rights` | **200**；HTML 含 `type="text/x-scriptlet"` ×1、`data="https://www.9-bill.com/index/legal"` ×1、`width="100%"` ×1 ✅ |
| `/pages/terms-of-service` | **200**；含 `/pages/intellectual-property-rights` 链接、官方 text object（`type="text/x-scriptlet"` + `data=…/index/text` + `height="300"`）、公司名 + 香港地址；**`13.INTELLECTUAL PROPERTY RIGHTS` = 0、`index/legal` = 0** ✅ |
| `/pages/contact-information` | **200**；`support@wardrobeclear.com` 命中 ✅ |
| Footer 菜单 API | `搜索 / Your Privacy Choices / Terms & Conditions / Intellectual Property Rights` ✅（原 2 项 ID 保留） |
| Help 菜单 API | 原 7 项 + Intellectual Property Rights ✅ |
| 首页 footer 渲染 | `/pages/intellectual-property-rights` 链接 ×1、`/pages/terms-of-service` 链接 ×1 ✅ |
| 平台政策 `/policies/terms-of-service` | body sha `0b0b6fdf…` **未变**（IPR 内联文字保留）✅ |

### 5.3 说明 / 遗留

- `Contact Information` 页已建并 200，但**未加入菜单**（任务只要求 footer 菜单加 Terms/IPR 两条）；如需客户可见，可再决定是否加入 Help 菜单。
- 平台政策页 `/policies/terms-of-service` 的 IPR 内联正文保留（该页过滤 object，文字是唯一可见内容）。
- 主题未动。

---

## 6. 追加：Contact Information 加入菜单（2026-11-12 01:1x，Lead 验收后补）

- **Footer 菜单**追加 **Contact Information**（/pages/contact-information）→ 回读 **5 项**：搜索 / Your Privacy Choices / Terms & Conditions / Intellectual Property Rights / Contact Information；原 4 项 ID 全部保留（新增 item id `gid://shopify/MenuItem/813610565865`）
- 同时把 Contact Information 加入 **Help 菜单**（当前主题页脚实际渲染的菜单）→ 回读 **9 项**（新增 item id `gid://shopify/MenuItem/813610598633`），否则 footer 菜单不被主题渲染，客户仍看不到
- `menuUpdate` 两次 userErrors 均 `[]`
- 验证：首页 footer 出现 `/pages/contact-information` 链接 ×1；`/pages/contact-information` 200 且含 support 邮箱
- 快照：`before-menus-contact.json`、`after-menus-contact.json`

# 变更单：两店 shipping policy 改「worldwide」（D19）

- 变更单编号：CHG-2026-11-24-D19
- 起草：运营（Ops） 2026-11-24
- 性质：**改政策页文案（写店铺 / 后台设置）** → 需 CEO 签、董事长签
- 状态：**草案，未执行**；本单禁止动作：不 `--allow-mutations`、不 theme push、不改任何页面、不动 shipping zone、不碰译文

---

## 0. 先回答那句：WC 现在是否已 worldwide？

**是。WardrobeClear 已经是 worldwide，不需要改。** 政策正文两处都写着 worldwide + 「具体国家以结账页为准」：

> `WardrobeClear ships worldwide from our warehouse in China. Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout.`
> `1. Worldwide Shipping` / `We ship worldwide. The exact list of available destination countries is shown at checkout.`

**Glomyx 不是 worldwide**，现在写的是「只发欧洲（EU 27 + 英国 + 瑞士 + 挪威）」，与后台实际配送范围一致。要改成 worldwide，它才是有风险的那一个（见 §3、§9）。

---

## 1. 两店现状逐字原文（英文）+ 证据

### 1.1 WardrobeClear（Admin API 只读，`shopPolicies`）

- `SHIPPING_POLICY`，后台标题 `发货`，`updatedAt=2026-11-13T00:04:30+08:00`
- HTML 原文：**43 行 / 3020 bytes** → `stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24/wc-shipping-policy.html`
- 纯文本：**52 行 / 2273 bytes** → `…/wc-shipping-policy.txt`
- 关键原文（逐字）：
  - 首段：`WardrobeClear ships worldwide from our warehouse in China. Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout.`
  - §1：`Worldwide Shipping` / `We ship worldwide. The exact list of available destination countries is shown at checkout.`
  - §3 价目表：`USD $6.99 / $30.00`、`EUR €6.49 / €27.49`、`GBP £5.49 / £23.49`、`CAD C$9.49 / C$40.99`
  - §4：`Orders are delivered within 10–17 business days after dispatch.`
- 结论：**已是 worldwide，且已有「以结账页为准」的限定**，与业务口径一致（不写国家数）。

### 1.2 Glomyx（无 token，只读公开页）

- 抓取：`https://glomyx.com/policies/shipping-policy` → **HTTP 200**，最终 URL 同上（`tz10ag-fj.myshopify.com` 同页也会 301 到 glomyx.com）
- HTML：**1590 行 / 163517 bytes** → `stores/tz10ag-fj/data/店铺/shipping-policy-D19-2026-11-24/glomyx-shipping-glomyx.html`
- 纯文本：**76 行 / 3176 bytes** → `…/glomyx-shipping-glomyx.txt`
- 关键原文（逐字）：
  - `Shipping & Delivery` / `Last updated: 12 November 2026`
  - 首段：`We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway. Shipping charges are calculated and displayed at checkout before you pay.`
  - §3 表格：`Europe — EU 27, United Kingdom, Switzerland and Norway` ／ `10–17`
  - §6：`For destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes.`

---

## 2. WardrobeClear：本单不动（建议 0 变更）

| 项 | 结论 |
|---|---|
| 政策正文 | 已是 worldwide，**不改一个字** |
| 8 语种译文 | **0 门需重灌**（源文不改，译文不会过期；实测 7 门 `body` 译文现为 `outdated=false`，见 §4） |
| 主题内文案 | 不需要动（§5） |
| 受影响 path | 无新增 |

> 若董事长仍要求 WC 也「再写一遍 worldwide」，那属于**改源文**，必须同时重灌译文（§4 清单），不是一句话的事——请明确说一句我再走。

---

## 3. Glomyx：拟定新文案（只改「配送范围」表述）

保留不动：`3 business days` 处理时间、`€3.99` 运费、`€29.00` 免运费、`10–17` 工作日、§2/§4/§5/§7/§8 全部。

拟改 **3 处**：

### 3.1 首段（改配送范围 + 加结账页限定）

**旧（逐字）**
```
We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway. Shipping charges are calculated and displayed at checkout before you pay.
```

**新（逐字）**
```
We ship worldwide. Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout. Shipping charges are calculated and displayed at checkout before you pay.
```

> 句式与 WC 现有首段同源，两店口径统一。

### 3.2 §3 表格「Destination」单元格（改范围标签）

- 旧：`Europe — EU 27, United Kingdom, Switzerland and Norway`
- 新：`All destinations available at checkout`
- `Delivery time (business days)` 单元格 `10–17` **不动**

### 3.3 §6 开头限定词（防「全球」与「只谈欧洲」自相矛盾）

- 旧：`For destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes.`
- 新：`For our current destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes.`

---

## 4. 逐字 diff（旧 → 新）

```diff
 Shipping & Delivery
 
 Last updated: 12 November 2026
 
-We currently ship to Europe — the European Union (27 countries), the United Kingdom, Switzerland and Norway. Shipping charges are calculated and displayed at checkout before you pay.
+We ship worldwide. Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout. Shipping charges are calculated and displayed at checkout before you pay.
 
 1. Shipping costs
 ...
 Destination
 Delivery time (business days)
 
-Europe — EU 27, United Kingdom, Switzerland and Norway
+All destinations available at checkout
 10–17
 ...
 6. Customs duties and import taxes
 
-For destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes.
+For our current destinations outside the European Union (the United Kingdom, Switzerland and Norway), your local customs authority may charge import duties or taxes.
```

**净变化**：3 行替换，0 行新增删除，数字与承诺串（`€3.99`、`€29.00`、`10–17`、`3 business days`）全部未动。

### 中英对照（新首段）

| 英文（新） | 中文对照 |
|---|---|
| We ship worldwide. | 我们全球发货。 |
| Wherever you are, we aim to deliver your order with the same care — the exact list of destination countries available is shown at checkout. | 无论您身在何处，我们都以同样的标准配送——具体可发的国家清单以结账页显示为准。 |
| Shipping charges are calculated and displayed at checkout before you pay. | 运费会在付款前的结账页计算并显示。 |

---

## 5. 译文清单（两店分别）

### 5.1 WardrobeClear（源文不改 → 0 门）

实测 shipping policy 的译文状态（`translatableResource(ShopPolicy).translations(locale)`，key 均为 `body`）：

| locale | key | 有译文 | outdated |
|---|---|---|---|
| de | body | 是 | false |
| es | body | 是 | false |
| fr | body | 是 | false |
| it | body | 是 | false |
| nl | body | 是 | false |
| pl | body | 是 | false |
| sv | body | 是 | false |

证据：`stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24/theme-live-copy-and-policy-locales.json`。

**若将来 WC 真要改这一句**，需重灌 **7 门 `body`**（整篇一个 key，不能只换一句）：`de / es / fr / it / nl / pl / sv`，受影响 path `/policies/shipping-policy` 及 `?locale=<locale>` 7 个地址。**其中 de 是否由多语言插件托管的**（你之前提过「6 门 + 德语插件」）需要你确认归属：若 de 由插件写，我用 register 脚本灌了也会被插件覆盖，那条线要单独走。

### 5.2 Glomyx

- 公开页只有英文（本次抓取未见语言切换入口）。
- **但 Glomyx 后台是否已启用多语，我没有 token，读不到 → 未核实，不猜。** 若后台已开语言，改英文源后同 WC 一样要重灌对应语种，由执行时确认。

---

## 6. 商品页标签拷贝一致性检查点（WC）

| 检查点 | 实测 |
|---|---|
| 主题角色 | **`190232166633` = MAIN（= d8-shipping-fix-2026-11-15，已发布）**；老 live `190093623529`（contact-unify-2026-11-12）现为 UNPUBLISHED |
| `blocks/_delivery_return.liquid`（MAIN） | 319 行 / 10140 bytes；含 `ship`×3、`business day`×1、`10–17`×1、`deliver`×10；**无 worldwide、无国家列表** |
| `sections/featured-product.liquid`（MAIN） | 219 行 / 8511 bytes；含 `ship`×1、`business day`×1、`10–17`×1、`deliver`×2；**无 worldwide、无国家列表** |

结论：**政策页改 worldwide 不需要动这两个文件**（它们只讲时效与退换，不讲配送国家范围），两边不冲突。

> ⚠️ 顺带一个要你确认的事实：我们一直把 `190232166633` 当「未发布副本 / 只改它、publish 另批」，**但它现在是 MAIN（线上主题）**。若这是董事长 11-15 批 D8 之后发布的结果，那没问题；若不是，说明有一次未经我方的发布，需要查。**从现在起再改主题必须另建未发布副本**，不能再把它当副本改。

---

## 7. Glomyx 无 token 的执行路径

| 路径 | 怎么做 | 谁做 | 我的回读 |
|---|---|---|---|
| A（推荐，5 分钟） | 后台 Settings → Policies → Shipping policy，按 §3 改 3 处 | 董事长 | 我抓 `glomyx.com/policies/shipping-policy` 逐字比对 §3 三段，落文件 |
| B | 新建 Glomyx custom app，勾 `read_legal_policies` + `write_legal_policies`，token 走安全卡给我 | CEO 指导 + 我执行 | `shopPolicies` 回读 + 公开页回读 |
| C | 若政策页正文其实在主题里（当前是 `op-page` 主题模板渲染） | —— | 我抓到的 HTML 里政策正文由 `shopPolicies` 注入口径决定，仍属后台 Policies；**若 A 改完公开页没变，说明它在主题文件里，改法要换成 theme 副本** |

现况：`store-token-eu.json` 878B / `shpat_88…` / 38 位 → 打 Glomyx 后台 **401**（`{"errors":"[API] Invalid API key or access token …"}`），`.tools/secrets/` 下无任何 glomyx token。证据 `stores/tz10ag-fj/data/店铺/shipping-policy-D19-2026-11-24/token-probe.json`。

---

## 8. 待批准

- [ ] **CEO 签**：☐ 准出 / ☐ 退回（理由：＿＿＿）
- [ ] **董事长签**：☐ 批 / ☐ 不批（理由：＿＿＿）

批的时候请一并明确三件事：
1. WC 是否**维持不改**（我建议不改，已是 worldwide）；
2. Glomyx 走 **②（改文案 + 结账页限定，不动 shipping zone）** 还是 **①（改文案 + 同时开全球配送区）**；
3. Glomyx 用 **A（董事长后台手改）** 还是 **B（给 Glomyx 授权我来改）**。

---

## 9. 风险

| # | 风险 | 说明与处置 |
|---|---|---|
| R1 | **Glomyx 文案说全球、后台只发欧洲** | 美国客户读政策以为能发，结账走不通 → 现成拒付素材。②的代价就是这个；缓解靠结账页限定句。要根除只能走 ①（开全球配送区，属写店铺，另开单） |
| R2 | 政策页与结账页不一致被举报/投诉 | ② 的限定句只写了「以结账页为准」，若董事长要更硬，可加一句「We do not currently ship to the United States.」——**这句要不要加，请董事长定** |
| R3 | WC 被判「没改」 | WC 本来已 worldwide，改反而是倒退；本单以逐字原文为证 |
| R4 | de 译文归属不清 | 若 WC 真要改，先确认 de 是否插件托管，否则重灌被覆盖 |
| R5 | 主题角色异常（MAIN=190232166633） | 见 §6，需 CEO 确认发布来源；未确认前不动任何主题 |

---

### 附：本次取证脚本与证据（全部只读）

| 文件 | 作用 |
|---|---|
| `stores/wardrobeclear/data/店铺/shipping-policy-D19-2026-11-24/read-wc-policy.cjs` | 拉 `shopPolicies` 四类政策 |
| `…/dump-wc-shipping.cjs` → `wc-shipping-policy.html/.txt` | 提取 SHIPPING_POLICY 原文 |
| `…/read-theme-and-translations.cjs` | 主题文件与政策译文首次读取 |
| `…/read-live-copy-and-locales.cjs` → `theme-live-copy-and-policy-locales.json` | MAIN 主题两文件 + 7 门译文状态 |
| `stores/tz10ag-fj/data/店铺/shipping-policy-D19-2026-11-24/fetch-glomyx-policy.cjs` → `glomyx-shipping-glomyx.html/.txt`、`fetch-result.json` | Glomyx 公开页原文 |
| `…/probe-glomyx-token.cjs` → `token-probe.json` | Glomyx token 探测（401） |

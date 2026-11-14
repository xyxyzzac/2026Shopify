# 2026-11-15 TikTok Pixel 状态核验与安装变更单（修订 v2）

> **修订说明（v2，2026-11-15 02:1x）**：v1 仅基于前台 HTML 扫描（未见像素）给出"需安装"结论；**Lead 用老板已登录 Chrome 后台实测后纠正**：TikTok 像素**已经装好并在运行**（官方 TikTok App 安装的像素：服务器 ✅ + 网页 ✅，已优化）。本版结论以后台实测为准：**不执行任何代码粘贴**；原 A/B 代码方案降级为「附录 · 仅未来换像素/自建像素时参考」。
> 任务：task-10（修订）· 执行：wc-ops · 只读：未改 live 主题、未 push/publish、未写店铺、未发信。

## 0. 结论（v2，以此为准）

1. **TikTok 像素已存在并运行中**：Shopify 后台 **Settings → Customer events** 列表里有一行 **TikTok**，状态 **服务器 + 网页**，标注 **「已优化」**；点进详情为 **app 像素**（URL `/settings/customer_events/pixels/app/4383...`），**服务器 / Web 双绿灯 + 已优化（推荐）+「访问已开启：已检测到引荐流量和…」** → 像素在收流量、含 Events API 服务端上报。
2. **后台左侧 TikTok App 已安装**（TikTok Ads Ready），但提示 **「你需要关联 TikTok 用户账号才能投放广告」** → 投放前必须完成账号关联（当前唯一阻断投放的项）。
3. **不要做的**：不贴邮件里的 base code、不在 theme.liquid 手贴、不在 Customer events 新建第二个像素 → 会双计（PageView/CompletePayment 翻倍，广告归因虚高）。
4. **像素 ID：`DBS9BFJC77U80KC0LM40`**（来源：老板 Gmail 该邮件列表摘要；完整代码原文未取到，也不需要）。**待确认**：App 绑定的 pixel 是否就是这个 ID（看一次 Events Manager 即可，见 §3-①/⑤）。
5. 我方前台扫描"HTML 里 0 个 TikTok 脚本"**不是矛盾**，原因见 §2；这也验证了 v1 的边界判断（HTML 不可见 ≠ 没装，后台列表才是权威）。

## 1. 证据（两条独立证据链）

### 1.1 我方前台只读扫描（2026-11-15 01:2x–01:4x，node fetch，12s 间隔）
| 页面 | HTTP | 大小 | TikTok | Meta | Google | 第三方脚本域名 |
|---|---|---|---|---|---|---|
| 首页 `/` | 200 | 231,565 B | **0** | **0** | **0** | `cdn.shopify.com`、`wardrobeclear.com` |
| 购物车 `/cart` | 200 | 184,263 B | **0** | **0** | **0** | 同上 |
| 商品页 | **429**（Cloudflare 挑战 ×3，含冷却重试） | — | — | — | — | —（WAF 拦截，非页面错误） |

平台脚本（正常，非像素）：`web-pixels-manager`、`Shopify.analytics`、`trekkie`、`monorail`、`content_for_header`。
主题层佐证：本地 live 主题快照 `data/店铺/audit-q/theme/layout__theme.liquid` 全文无 `tiktok/ttq/fbq/gtag/gtm`，`{{ content_for_header }}` 后直接 `</head>` → **没有手贴代码**（与扫描一致）。

### 1.2 老板 Chrome 后台实测（Lead 2026-11-15 01:3x，截图存证）
| 文件 | 证明 |
|---|---|
| `01-customer-events-list-tiktok-installed.png` | 客户事件列表：**TikTok** 行，状态 **服务器 + 网页**，数据 **已优化** |
| `02-customer-events-tiktok-row.png` | 同上，行级佐证 |
| `03-tiktok-pixel-detail-server-web-optimized.png` | 像素详情：**TikTok + 服务器 + Web** 双绿灯；**已优化（推荐）**；**访问已开启：已检测到引荐流量和…**；URL 为 `pixels/app/4383...` = **App 像素** |
| `04-tiktok-app-installed.png` | 后台 **TikTok App 已安装**，TikTok Ads Ready；**需关联 TikTok 用户账号才能投放广告** |

证据目录：`stores/wardrobeclear/data/店铺/pixel-check/2026-11-15-browser-evidence/`（4 图 + README）。

## 2. 为什么 HTML 扫描为 0，但像素确实存在（重要，避免误解）

- Shopify 的 **App 像素 / 自定义像素都属于 Web Pixel**，由 `web-pixels-manager` 在浏览器**运行时**注入到沙箱（iframe/web worker）里执行，**不写进 theme.liquid，也不出现在服务端返回的页面 HTML 中**。
- 前台 HTML 扫描只能发现两类东西：① 手贴到 theme.liquid / 主题 section 的 `<script>`；② App embed（会以 script 标签出现在 HTML）。**App 的 Web Pixel 两类都不是** → HTML 里看不到是**正常现象**。
- 所以两条证据同时成立、互不矛盾：**HTML=0 ⇒ 没有手贴代码**；**后台列表有 TikTok（服务器+网页）⇒ App 像素在跑**。
- 判断"有没有装/有没有重复"的权威入口只有一个：**Settings → Customer events 列表**（不是 view-source，不是 Pixel Helper 的 HTML 搜索）。

## 3. 验证清单（每项 1 步，共 4 必做 + 1 可选）

| # | 目的 | 操作（1 步） | 通过标准 |
|---|---|---|---|
| ① | 像素在收事件 | TikTok Ads Manager → **Events Manager → Test Events**，选 pixel `DBS9BFJC77U80KC0LM40`，浏览器打开 wardrobeclear.com 浏览 2–3 个页面 | 实时看到 **PageView / ViewContent**（加购则 AddToCart），有 URL；有真实订单后看 **CompletePayment 的 value 与 currency=USD** |
| ② | 防重复 | Shopify 后台 **Settings → Customer events** 列表 | **TikTok 只有 1 行**，状态 Connected（服务器+网页），没有第二个 TikTok/自定义像素 |
| ③ | 投放必需 | 后台左侧 **TikTok App → 「关联 TikTok 用户账号」→ 完成授权** | App 显示已关联；可创建 campaign / Manage campaigns 可用 |
| ④ | 数据访问已授予 | 客户事件 → TikTok 详情 → 「已优化」卡片 | 显示 Shopify 已智能授予数据访问权限（当前已是「已优化/推荐」；若出现「启用」按钮则点启用） |
| ⑤（可选） | ID 一致性 | Events Manager 或 TikTok App 内查看当前绑定的 pixel ID | 与 `DBS9BFJC77U80KC0LM40` 一致；**若不一致**：以 App 绑定的为准（别为邮件 ID 再装一个） |

## 4. 风险（先验证再决定是否"补装"）

| # | 风险 | 说明 | 处置 |
|---|---|---|---|
| R1 | **双计（最高）** | 若再按邮件在 theme.liquid 或 Customer events 手动加一个 TikTok 像素 → 两个像素同时收 PageView/CompletePayment，广告端归因可能翻倍，优化判断失真 | **不补装**；先按 §3-② 确认只有 1 个 |
| R2 | **ID 不一致** | 若 App 自动建了另一个 pixel（不是 `DBS9BFJC77U80KC0LM40`），广告账户选错 pixel 会"收不到 Shopify 转化" | §3-⑤ 核对；以 App 绑定 pixel 为投放目标 |
| R3 | **账号未关联** | App 提示需关联 TikTok 用户账号；未关联无法投放、无法管理 campaign | §3-③ 老板完成关联 |
| R4 | **数据访问权限** | 「已优化」依赖 Shopify 向 TikTok 授予数据访问；若因合规关闭，server 端事件会减少 | 知悉即可；若要关闭需接受事件量下降 |
| R5 | **币种/金额表述** | 店铺 USD 计价（已核实），CompletePayment 的 value 以 USD 上报；TikTok 报表可能按账户币种展示 | 不是错误；对账时按 USD |

## 5. 需要老板做哪几步

1. **后台 TikTok App → 关联 TikTok 用户账号**（投放必需，1 步）。
2. **Events Manager → Test Events** 确认 `DBS9BFJC77U80KC0LM40` 在收事件（5 分钟，不用真下单）。
3. **Customer events 列表截图**确认只有 1 个 TikTok 像素（防重复）。
4. **不需要转发那封邮件、不需要提供代码；请勿再按邮件贴代码**（像素已在跑）。
5. （可选）重新授权 Admin API token 供后续 API 核验；本任务不需要。
6. 本任务**不需要任何主题改动/发布批准**。

## 6. 附录：将来若需自建/换像素（原 A/B 方案，仅参考，当前不执行）

> ⚠️ 仅在 **TikTok App 被卸载 / 要换新像素 / 要自建服务端事件** 时使用。执行前必须先 **Disconnect 现有 TikTok 像素**，否则双计。

### A · theme.liquid 手贴（旧式）
- 仅 PageView（+ 手写 `ttq.track` 才能加事件）；**收不到 checkout_completed**（结账独立域）；主题更新/换主题即丢；以后装 App 会双计 → **不推荐**。
- 若确要：复制 live 主题为未发布副本 → 改 `layout/theme.liquid`，插入点 = **`</head>` 之前、`{{ content_for_header }}` 之后**（不能移动 content_for_header）→ 粘邮件 base code（含 `<script>`）→ 备份全文 + sha256 → 预览 → 老板发布；回滚 = 发布旧 MAIN 主题。

### B · Customer events 自定义像素（官方推荐路径，需自建）
- Settings → Customer events → Add pixel → 纯 JS 代码（去掉 HTML 标签）→ Connect。
- 官方文档：https://help.shopify.com/en/manual/promoting-marketing/pixels/custom-pixels/manage#add-custom-pixel
- 代码结构（将来用）：
```js
/* 1) 邮件 base SDK 的 JS 部分（去掉 <script> 外壳，删掉自带 ttq.page()） */
!function (w, d, t) { /* …TikTok base SDK 原文… */ ttq.load('<TIKTOK_PIXEL_ID>'); }(window, document, 'ttq');
/* 2) Shopify 事件 -> TikTok */
analytics.subscribe('page_viewed', () => ttq.page());
analytics.subscribe('product_viewed', (e) => ttq.track('ViewContent', { content_id: e.data?.productVariant?.id, content_type: 'product', content_name: e.data?.productVariant?.title, currency: e.data?.productVariant?.price?.currencyCode, value: Number(e.data?.productVariant?.price?.amount) }));
analytics.subscribe('product_added_to_cart', (e) => ttq.track('AddToCart', { content_id: e.data?.cartLine?.merchandise?.id, content_type: 'product', currency: e.data?.cartLine?.cost?.totalAmount?.currencyCode, value: Number(e.data?.cartLine?.cost?.totalAmount?.amount) }));
analytics.subscribe('checkout_started', (e) => ttq.track('InitiateCheckout', { currency: e.data?.checkout?.totalPrice?.currencyCode, value: Number(e.data?.checkout?.totalPrice?.amount) }));
analytics.subscribe('checkout_completed', (e) => ttq.track('CompletePayment', { currency: e.data?.checkout?.totalPrice?.currencyCode, value: Number(e.data?.checkout?.totalPrice?.amount), order_id: e.data?.checkout?.order?.id }));
```

### C · TikTok 官方 App（= **当前已采用**）
- 已装、已建像素（服务器+网页）、已优化；只差关联 TikTok 用户账号。无需任何代码。

## 7. 证据文件
`stores/wardrobeclear/data/店铺/pixel-check/`
- `2026-11-15-browser-evidence/`：**后台权威证据**（README + 4 张截图）
- `pixel-scan.json` / `pixel-scan2.json`：前台 HTML 扫描与商品页 429 记录
- `home.html` / `cart.html` / `product.html`：原始 HTML（可复现 grep）
- `probe-pixels.cjs` / `probe-pixels2.cjs` / `probe-product.cjs`：可复现脚本
- `pixel-summary.json`：结构化汇总（已同步 v2 结论）

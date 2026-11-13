# 4 个 bdzuml handle 改 URL + 自动 301 执行记录（task-27）· 2026-11-10

> 执行人：glowmyx-ops · 执行时间：2026-11-10 18:35–18:45（CST）
> 范围：4 个含 bdzuml 的商品 handle；**未动主题、未动其他 190 个商品、未改价/图/描述**
> 结果：**4/4 改成功；4/4 自动 301 已生成；4/4 旧 URL 实测 301（非 404）；新 URL 实测 200；全站引用自查 = 0**

---

## 0. 一页结论

| 项 | 结果 |
|---|---|
| 方案选择 | **前缀替换** `bdzuml- → glomyx-`（理由见 §1） |
| handle 变更 | 4/4 成功（productUpdate userErrors 全空） |
| **自动 301** | **4/4 由 Shopify 自动生成**（redirectNewHandle:true；redirects 0→4 条） |
| **旧 URL 实际 fetch** | **4/4 返回 301**，Location 精确指向新 URL；**对照：不存在路径返回 404**（证明不是"所有路径都 301"） |
| 新 URL 实际 fetch | 4/4 返回 **200**，页面 title 正确（Glomyx™ Motor Scent / Glomyx Smart LED Balcony Christmas Lights / …） |
| 引用自查 | 主题 459 文件 **0** 引用旧 handle；页面 0；商品描述 0；集合 0 |
| 全店 handle | 194 个；**bdzuml handle = 0**；仅 4 个发生变更（4 removed / 4 added） |
| 商品状态 | 4 个商品仍 ACTIVE；变体数/图片数未变（motor-scent 51变体/17图，app-controlled 3/12，smart 3/3，christmas-light 3/1） |

> ⚠️ 状态说明：执行前店铺为密码页；现在的 **shop.password_enabled=false（已公开）**、主域 **glomyx.com**。因此本次 301 已不只是"预演"，是上线状态下的真实 URL 迁移，必需且已完成。

## 1. 方案选择：为什么用"前缀替换"

| 方案 | 结果 | 评价 |
|---|---|---|
| **A（采用）** `bdzuml-* → glomyx-*` | /products/glomyx-e2-84-a2-motor-scent 等 | ✅ 最小改动（只换第一段）、与商品标题 Glomyx™ 一致、无冲突（预检 4 个新 handle 查询=0） |
| B 去掉品牌前缀，用产品名 | /products/motor-scent、/products/christmas-light… | ❌ 与现有近似商品 URL 语义撞车（已有 smart-animated-christmas-balcony-lights-1、festilume-e2-84-a2-…、motor-scent-1 等重复上架品），会造成更像"多店重复铺货"的 URL 结构；且需更多冲突检查 |

## 2. 变更映射（改前 → 改后）

| # | product id | 旧 handle | 新 handle | 变体数 | 新 onlineStoreUrl |
|---|---|---|---|---|---|
| 1 | Product/15521510031448 | bdzuml-e2-84-a2-motor-scent | **glomyx-e2-84-a2-motor-scent** | 51 | https://glomyx.com/products/glomyx-e2-84-a2-motor-scent |
| 2 | Product/15521513078872 | bdzuml-app-controlled-led-christmas-curtain-lights | **glomyx-app-controlled-led-christmas-curtain-lights** | 3 | …/glomyx-app-controlled-led-christmas-curtain-lights |
| 3 | Product/15521515274328 | bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights | **glomyx-e2-84-a2-smart-animated-christmas-balcony-lights** | 3 | …/glomyx-e2-84-a2-smart-animated-christmas-balcony-lights |
| 4 | Product/15521515405400 | bdzuml-e2-84-a2-christmas-light | **glomyx-e2-84-a2-christmas-light** | 3 | …/glomyx-e2-84-a2-christmas-light |

- 改前快照（handle/title/onlineStoreUrl/**media 列表**）：`data/queries/q-task27-before-snapshot.json`（来自 18:29 baseline，当时 handle 仍为 bdzuml；media 数：motor-scent 17、app-controlled 12、smart 3、christmas-light 1）
- 变更结果：`data/queries/q-task27-change-result.json`

## 3. 301 创建结果（REST /redirects.json 回读）

| redirect id | path（旧） | target（新） |
|---|---|---|
| 612605427800 | /products/bdzuml-e2-84-a2-motor-scent | /products/glomyx-e2-84-a2-motor-scent |
| 612605493336 | /products/bdzuml-app-controlled-led-christmas-curtain-lights | /products/glomyx-app-controlled-led-christmas-curtain-lights |
| 612605526104 | /products/bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights | /products/glomyx-e2-84-a2-smart-animated-christmas-balcony-lights |
| 612605558872 | /products/bdzuml-e2-84-a2-christmas-light | /products/glomyx-e2-84-a2-christmas-light |

- 全部由 `productUpdate(product:{id, handle, redirectNewHandle:true})` **自动生成**；无需手工 POST 补
- redirects 总数：0 → 4

## 4. **旧 URL 实际 fetch 验证**（不是只看列表）

方法：先取 storefront cookie（GET https://glomyx.com/ 200），带 cookie 对旧 URL 做 redirect:manual fetch（避开 bot 限速；无 cookie 时的 429 已重试处理）。

| 旧 URL | 实测状态 | Location | 新 URL 实测 |
|---|---|---|---|
| /products/bdzuml-e2-84-a2-motor-scent | **301** | /products/glomyx-e2-84-a2-motor-scent | 200（title: Glomyx™ Motor Scent） |
| /products/bdzuml-app-controlled-led-christmas-curtain-lights | **301** | /products/glomyx-app-controlled-led-christmas-curtain-lights | 200（title: Glomyx Smart LED Balcony Christmas Lights） |
| /products/bdzuml-e2-84-a2-smart-animated-christmas-balcony-lights | **301** | /products/glomyx-e2-84-a2-smart-animated-christmas-balcony-lights | 200（title: Glomyx™ Smart Animated Christmas Balcony Lights） |
| /products/bdzuml-e2-84-a2-christmas-light | **301** | /products/glomyx-e2-84-a2-christmas-light | 200（title: Glomyx™ Christmas Light） |
| 对照：/products/__no_such_product_xyz__ | **404** | — | —（证明不是所有路径都 301） |
| 旧 URL（myshopify 域） | **301** → https://glomyx.com/products/bdzuml-… | 再链式 301 → 新 URL | — |

- 证据：`data/queries/q-task27-verify.json`（含 control404、每条的 oldStatus/Location/newStatus/title、allPass=true）
- 说明：过程中 Shopify storefront 对无 cookie 的请求有 429 限速（根路径 200、产品路径 429），已用"先取 root cookie + 退避重试"解决；这是**访问方式**问题，不是 redirect 问题（对照 404 可证）

---

## 5. 全店引用自查（改后）

| 位置 | 旧 handle 引用数 |
|---|---|
| 主题（MAIN 459 个文本文件，2026-11-10 最新 dump） | **0** |
| 页面（7 个页面 body） | **0** |
| 商品描述（194 个 descriptionHtml） | **0** |
| 集合（3 个 collection 的 ruleSet/description） | **0** |
| 全店 handle 含 bdzuml | **0**（194 个商品） |

- 证据：`data/queries/q-task27-selfcheck.json`；主题 dump：`data/theme/main-task27-2026-11-10/`
- 导航菜单（menus）本 token 无 navigation scope，无法读取；但菜单一般按产品对象引用而非硬编码 URL（该项标注为不可查）

## 6. 回滚方案

1. 快照：`data/queries/q-task27-before-snapshot.json`（含旧 handle、onlineStoreUrl、media）
2. 改回 handle：`productUpdate(product:{id, handle:旧handle, redirectNewHandle:true})` → 会生成"新→旧"的 301
3. 删除本次产生的 4 条 redirect（避免链）：REST `GET /redirects.json` 找到 id → `DELETE /admin/api/2025-07/redirects.json/{id}`（本 token 有 write_content，GET 已实测可用）
4. 回读：旧 handle 恢复、redirects 按需清空/保留
- 注意：商品 id/变体/图片都不受 handle 影响，回滚只动 handle + redirects

## 7. 遗留 / 建议

1. **GSC / 广告后台无法查**（本环境无权限）→ 建议老板侧确认是否有外部链接指向这 4 个旧 URL；站点已公开，建议监控 404 报告 1–2 周更稳妥。
2. 商品图 2 个瘦身 SKU（glowlume-lights / bdzuml-e2-84-a2-christmas-light）待补拍（task-26 遗留）。
3. 全店 112 张图片文件名仍含 bdzuml（文件名层面，OCR 未命中；task-26 已记录，建议后续单独净化）。
4. 主题 staging 仍为 `glomyx-staging-2026-11-10`（188255174744，UNPUBLISHED）；本次未动主题。

## 8. 证据文件

- `data/queries/q-task27-baseline.json`（18:29 baseline：4 商品改前 handle/title/onlineStoreUrl/media；fetch 部分为 429 限速记录）
- `data/queries/q-task27-before-snapshot.json`（改前快照汇总）
- `data/queries/q-task27-change-result.json`（4 次 mutation 结果 + 每步 redirects 回读）
- `data/queries/q-task27-verify.json`（**实际 fetch 301 证据**，allPass=true）
- `data/queries/q-task27-selfcheck.json`（全站引用自查）
- `data/queries/q-task27-products-all.json` / `q-task27-pages.json` / `q-task27-collections.json` / `data/theme/main-task27-2026-11-10/`（自查原始数据）
- 脚本：`data/task27-change-handles.cjs`、`data/task27-verify.cjs`、`data/task27-verify-retry.cjs`

*本任务按批准执行；主题未动、其他商品未动。*

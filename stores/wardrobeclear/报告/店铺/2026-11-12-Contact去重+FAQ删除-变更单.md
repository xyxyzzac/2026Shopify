# 2026-11-12 Contact 去重 + FAQ 页删除（含 301）— 变更单

- 角色：**wardrobeclear-ops**
- 任务：Lead 2026-11-12 两条指令 —— ① Contact 只留 `/pages/contact-us`、删 `/pages/contact` 并 301；② 删除 FAQ 页、先改引用再删、建 301
- 时间：2026-11-12 01:1x–01:2x（+08）
- 范围：主题副本改链接并发布；页面删除；菜单调整；REST 301。**未动商品/订单/其他页面正文**

## 0. 结论

- Contact 统一：主题 4 处硬编码 `/pages/contact` → `/pages/contact-us`（新副本 `contact-unify-2026-11-12`，id **190093623529**，已发布为 MAIN）；`/pages/contact`（id 166740033769）已删除；301 `/pages/contact` → `/pages/contact-us`。
- FAQ：Help 菜单 FAQ 项已移除；`/pages/faq`（id 166767722729）已删除；301 `/pages/faq` → `/pages/contact-us`。
- 全站引用清理：页面正文 / 主题 / 平台政策 / 商品 / 菜单对 `/pages/faq` 与旧 `/pages/contact` 的引用 = **0**。

## 1. Contact 去重

### 1.1 主题改动（先改副本，再发布）

| 文件 | 改动 |
|---|---|
| `sections/footer-group.json` | `"btn_link": "shopify://pages/contact"` → `shopify://pages/contact-us` |
| `sections/header-group.json` | `note_mobile` 的 `<a href="/pages/contact">Need help?</a>` → `/pages/contact-us` |
| `templates/page.faq-01.json` | `solid_btn_link` `shopify://pages/contact` → `shopify://pages/contact-us` |
| `templates/page.faq-02.json` | `link` `shopify://pages/contact` → `shopify://pages/contact-us` |

- 副本：从 MAIN `oceanpayment-2026-11-12`（190090936553）复制 → `contact-unify-2026-11-12`（**190093623529**）
- `themeFilesUpsert` 4 文件，userErrors=`[]`，回读逐字节一致
- 副本 vs 源 MAIN 文件级差异：**仅这 4 个文件**
- `themePublish` → MAIN，userErrors=`[]`；原 `oceanpayment-2026-11-12` 降为 UNPUBLISHED（可回滚）

### 1.2 删除 + 301

- `pageDelete /pages/contact`（id 166740033769）→ `deletedPageId` 返回，userErrors=`[]`
- REST `POST /redirects.json` → **201**：`/pages/contact` → `/pages/contact-us`（redirect id 611793993961）

## 2. FAQ 页删除

### 2.1 引用扫描（删前）

| 位置 | 引用 |
|---|---|
| Help 菜单 | **FAQ 项**（PAGE `/pages/faq`，resourceId `Page/166767722729`） |
| Footer / 其他菜单 | 无 |
| 页面正文（全部 10 页） | 无 |
| 主题文件（457 个） | **无**（`page.faq-01/02` 模板也不含 `/pages/faq` 链接） |
| 平台政策 body（4 个） | 无 |
| 商品描述（50 个扫描） | 无 |

### 2.2 先改引用

- Help 菜单移除 FAQ 项（8 → **7 项**）；`menuUpdate` userErrors=`[]`
- 主题：**无需改动**（引用扫描为 0；本单主题文件改动全部属于 Contact 链接，见 §1.1）

### 2.3 删除 + 301

- `pageDelete /pages/faq`（id 166767722729）→ `deletedPageId` 返回，userErrors=`[]`
- REST `POST /redirects.json` → **201**：`/pages/faq` → `/pages/contact-us`（redirect id 611794026729）
- 当前 redirects 总数：2（两条均命中）

## 3. 菜单最终状态

| 菜单 | 项 |
|---|---|
| Footer（5） | 搜索 / Your Privacy Choices / Terms & Conditions / Intellectual Property Rights / **Contact Us → /pages/contact-us** |
| Help（7） | About Us / Terms of Service / **Contact Us → /pages/contact-us** / Return Policy / Shipping Policy / Privacy Policy / Intellectual Property Rights（FAQ 已移除） |

> 回答 Lead 的问题：Help 菜单原来的「Contact Us」现指向 **`/pages/contact-us`**（Footer 同样）；每个菜单只有一处 Contact，全站 Contact 唯一落点 = `/pages/contact-us`。

## 4. Live 验证（2026-11-12 01:2x）

| 检查 | 结果 |
|---|---|
| `/pages/contact` | **301** → `/pages/contact-us` ✅ |
| `/pages/faq` | **301** → `/pages/contact-us` ✅ |
| `/pages/contact-us` | **200** ✅ |
| 首页 `/pages/contact` 旧链接 | **0** ✅ |
| 首页 `/pages/contact-us` 链接 | 3（footer/help 等） ✅ |
| 首页 `/pages/faq` 链接 | **0** ✅ |
| 页面正文引用 `/pages/faq` / 旧 `/pages/contact` | 0 / 0 ✅ |
| 主题（当前 MAIN 457 文件）引用 | `/pages/faq` 0、旧 `/pages/contact` 0 ✅ |
| 菜单引用 | `/pages/faq` 0、旧 `/pages/contact` 0 ✅ |
| 平台政策 / 商品描述引用 | 0 / 0 ✅ |
| 剩余页面 | about-us / terms-of-service / return-policy / shipping-policy / privacy-policy / data-sharing-opt-out / intellectual-property-rights / contact-us |

## 5. 产出 / 快照

- 新主题副本 id **190093623529**（MAIN）；原 MAIN `oceanpayment-2026-11-12`（190090936553）UNPUBLISHED 可回滚
- 快照：`data/fix/v4-recon/task44/`（before/after 主题 4 文件、before/after-menus、before-pages、copy-refs-after、theme-faq-refs、cleanup-results.json、live-final.json）

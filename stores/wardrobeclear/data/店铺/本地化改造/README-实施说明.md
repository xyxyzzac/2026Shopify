# 语言与货币自适应 — 主题改动草案（只读产出，未 push）

> 生成：wc-ops 2026-11-14 02:4x，对应 task-7。
> **状态：草案。** 未连接任何主题、未 push、未 publish、未改 live。
> 发布流程（硬性）：复制当前 MAIN 主题 → 未发布副本里改 → 预览 → Lead/老板验收 → 老板发布。
> 前置阻塞：Admin API token 已 401，后台类动作（Markets/语言/重定向开关）只能出步骤，不能执行。

## 文件清单

| 文件 | 作用 | 落到主题哪里 |
|---|---|---|
| 01-hreflang-check.md | hreflang 现状与验收方法（平台自动生成，无需自写） | 无（验收用） |
| 02-language-selector.liquid | 原生语言选择器（English / Deutsch / Français / Español / 日本語） | block/snippet，放进 header top-bar 的 html 区 |
| 03-country-currency-selector.liquid | 用原生 localization 表单替换现在硬编码的 4 项；货币只在多币种真实可用时渲染 | snippets/popover-currencies.liquid + hdt_currency.liquid |
| 04-auto-locale-redirect.js | 浏览器语言检测：只跳一次、尊重手动选择、不跳机器人、不硬 302 | 追加到 assets/custom.js 或独立 asset |
| 05-markets-backend-steps.md | 用户后台操作步骤（Markets/语言/自动重定向） | 无（给老板/Lead） |

## 每个草案的验收点

1. **02**：有 2 个已发布语言后才显示；切换后 URL 变 `/de`，`<html lang="de">`；手动选过之后刷新不再被 JS 抢回。
2. **03**：国家列表 = 结账实际可售国（当前应为 237 国，不再硬编码 4 项）；货币按钮在只有 USD 时**不出现**（或显示 "USD (checkout currency)" 静态标签），绝不展示会变但结账仍扣 USD 的假选项。
3. **04**：首访按浏览器语言跳一次；带 locale 前缀的 URL 不再跳；Googlebot/bingbot/UA 含 bot 不跳；用户点过选择器后 30 天不再自动跳；无 JS 时页面照常可用。
4. 回归：加购/购物车/结账链接不受影响（结账页不注入这些 JS，别动 checkout）。

## 风险

- 自动跳转（302/JS location）对 SEO 有风险：共享域名下的本地化内容官方明确"不被搜索引擎索引"（见报告 §6 链接）。**建议先只上选择器 + hreflang，自动跳转作为一个独立开关，分阶段上。**
- 货币：Oceanpayment 下 Shopify 不支持本地币种（官方限制），任何"欧元价"都只能是近似展示，不能作为结账价。**不要做假的币种切换。**
- 政策页/结账文案翻译必须人工校对（退款、关税、DDP 承诺），机翻一句错 = 拒付风险。

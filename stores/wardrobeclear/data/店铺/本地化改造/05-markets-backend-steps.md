# 后台操作步骤（老板/Lead 执行；Admin API token 401，wc-ops 无法执行）

## A. 让"国家/货币自动适配"真正生效（原生，5 分钟）
1. Shopify 后台 → **Online Store > Preferences** → **Automatic redirection** → 打开 **Country/region** → Save。
2. 效果（官方）：按 IP 解析访客市场，自动展示该市场对应的国家/地区内容。
   - 若市场用**专用域名/子目录**：会 302 到对应 URL，且可被搜索引擎索引；
   - 若市场**共享主域名**：页面内容自动调整，但官方明确**不会被搜索引擎索引**。
   - EU 且访问 ccTLD（.de/.fr）时**不会自动跳转**（合规）。
3. 当前本店：唯一市场 globalexpress（237 国、共享 wardrobeclear.com 域名）→ 只能"共享域名内容调整"模式；货币因网关限制仍是 USD。

## B. 语言（要"自动变成当地语言"，必须先发布语言）
1. 后台 → **Settings > Languages** → **Add language**（de/fr/es/ja 等），为每个语言勾选域名。
2. 安装 **Translate & Adapt**（Shopify 官方免费）→ 机器翻译 + 人工校对。
   - **必须人工校对**：Shipping policy（$6.99/$30/10–17/DDP 关税句）、Refund policy（30 天）、Terms、Contact、公司主体信息、邮件模板。
   - 其余（商品标题/描述/主题字符串）可先机翻后抽查。
3. 发布语言后：URL 自动 `/de` 等、**hreflang 自动生成**、sitemap 自动包含；语言选择器才有可选项。
4. 把语言绑定到市场（Markets → 市场 → Languages），这样自动重定向解析到该市场时会带语言。

## C. 货币（关键：当前网关做不到本地币种）
- 官方限制：本地币种**仅 Adyen / Shopify Payments** 支持；其他第三方网关（含 Oceanpayment）**订单按店铺默认币种 USD 处理**。
  来源：https://help.shopify.com/en/manual/international/pricing/limitations
- 因此"访客自动看到当地货币"**在当前网关下不可实现**，只有两条路：
  1) 换/加 **Shopify Payments**（或 Adyen）后，Settings > Payments 勾选 EUR/CAD/GBP presentment currencies + Markets 每市场设币种；
  2) 维持 Oceanpayment：**只做近似价展示**（页面已写 "approximate / converted at checkout"），结账口径始终 USD；主题里不要把假币种按钮当可用选项（草案 03 已去掉）。
- 价格调价（不换币种）仍可用：Markets → 市场 → 产品与定价 → 百分比调整，按市场调整 USD 价格（不影响结账币种）。

## D. 市场结构建议（等 token 恢复后由 wc-ops 用 API 执行）
- 先只保留 1 个 globalexpress（237 国）直到语言/货币就绪，避免"市场拆散但币种绑不上"的中间态（11-10 已踩过）。
- 语言发布后再按 US / CA / UK / EU27 / JP+其他 拆市场，每市场绑定语言；币种仍只能 USD 直到网关变更。

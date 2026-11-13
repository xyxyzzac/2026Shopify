# 2026-11-12 全球配送：Market 扩全球 + Shipping 政策改 worldwide（含手工 zone 清单）

- 角色：wardrobeclear-ops
- 任务：Lead 2026-11-12 指派（老板决定全球配送）
- 时间：2026-11-12 23:2x–（+08）
- 写入范围：Market regions、/pages/shipping-policy、平台 SHIPPING_POLICY、（如涉及）Terms 交付句；不改商品；配送 zone 只能后台手工（出清单）

## 0. 结论

（待执行后填写）

## 1. Market 扩全球（API）

- 唯一市场：`gid://shopify/Market/65458405609`（globalexpress，primary）
- 现有 regions：30；CountryCode 全集（除 ZZ）：244；待加：214
- 方式：`marketUpdate(conditionsToAdd.regionsCondition.regions=[{countryCode}...])`，分批 ≤50，批间 sleep
- 目标：regions = 244（回读）

## 2. Shipping Policy 重写

- worldwide + 五区域时效表 + 覆盖范围 + 四币种运费表 + “可选国家以结账页为准”
- /pages/shipping-policy 与平台 SHIPPING_POLICY 同步

## 3. 手工清单

- 当前 zone 结构（deliveryProfiles 实测）
- 待加国家分区建议 + 费率建议 + 后台步骤


## 4. 执行结果

### 4.1 Market 扩全球（已完成）

- 唯一市场：`gid://shopify/Market/65458405609`（name `globalexpress`，primary；handle 仍是旧 `sg`，可后续改名）
- 起始 regions **30** → 最终回读 **237**；`shop.shipsToCountries` 同步 **237**
- 全球 CountryCode 全集（除 ZZ 未知）**244**；Shopify 不支持其中 **7 个**（API 报 `UNSUPPORTED_COUNTRY_REGION`）：**BV（Bouvet）、CU（Cuba）、HM（Heard & McDonald）、IR（Iran）、KP（North Korea）、AN（Netherlands Antilles，已废弃）、SY（Syria）** → 237 = 244 − 7，即 Shopify 允许的最大全球覆盖
- 调用方式：`marketUpdate(conditionsToAdd.regionsCondition.regions=[{countryCode}...])`，每批 ≤50；首轮 5 批因「整批原子提交」遇不支持国家全部回滚，改为逐批剔除不支持国家重试，共 8 次成功调用（详细 ops 见 `market-add-results.json` / `market-after.json`）
- 回读校验：missing（非不支持）= **0**

### 4.2 Shipping Policy 改全球（已完成）

| 对象 | 改前 | 改后 | 回读 |
|---|---|---|---|
| `/pages/shipping-policy` body | 4,342 chars | 4,855 chars（平台自动格式化后 4,899，文本一致） | ✅ |
| 平台 `SHIPPING_POLICY` body | 3,394 chars | 3,907 chars | ✅ |
| `/pages/terms-of-service` 交付句 | 含「8–20 business days」 | 改为「Delivery times, shipping rates... are set out in our Shipping Policy」 | ✅ |
| 平台 `TERMS_OF_SERVICE` body | 5,755 chars | 5,688 chars（同步交付句） | ✅ |

Shipping 新版结构：
- **1. Worldwide Shipping**（全球配送 + 可选国家以结账页为准 + 中国仓国际空运）
- **2. Processing Time**（3 business days）
- **3. Shipping Rates**：四币种表 USD $6.99/$30.00、EUR €6.49/€27.49、GBP £5.49/£23.49、CAD C$9.49/C$40.99；approximate + converted at checkout；USD 结算
- **4. Delivery Time by Region（五分法 + 覆盖范围）**：
  | Region | Destinations covered | Delivery time |
  |---|---|---|
  | Europe | UK + 27 EU member states | 10–17 business days |
  | North America | US + Canada | 10–15 business days |
  | Oceania | Australia, New Zealand and Pacific destinations | 12–20 business days |
  | Latin America | Mexico, Central America, Caribbean, South America | 15–30 business days |
  | Rest of the world | All other destinations | 15–30 business days |
- **5. Shipping Method / 6. Tracking / 7. Duties / 8. Delays / 9. Contact** 保留
- 结账 note（原文）：`The exact list of available destination countries is shown at checkout. Availability may vary while our shipping zones are being updated...`

### 4.3 Live 验证（2026-11-12 23:4x，加 cache-buster）

| URL | status | worldwide | 五区域 | four currencies | 旧“30 destinations” |
|---|---|---|---|---|---|
| /pages/shipping-policy | 200 | ✅ | ✅ | $6.99/$30.00/€6.49/£5.49/C$9.49 各 1 | 0 ✅ |
| /policies/shipping-policy | 200 | ✅ | ✅ | 同上各 1 | 0 ✅ |
| /pages/terms-of-service | 200 | —（交付句已改链接） | — | — | 0 ✅ |
| /policies/terms-of-service | 200 | — | — | — | 0 ✅ |

### 4.4 全站 grep

- `30 destinations`：pages / shop policies / products = **0**；theme 457 文件 = **0** ✅
- `30 countries`：**0**；`8–20 business days`：**0** ✅
- 剩余 `27 EU member states` 仅出现在 Shipping 覆盖范围表（作为欧洲区国家说明，属预期保留）

## 5. 手工清单：配送 zone 加全球国家（只能后台操作）

### 5.1 当前 zone 结构（API 实测 before 快照 `delivery-profiles-before.json`）

- Delivery profile：**通用方案**（id `gid://shopify/DeliveryProfile/116452196585`，default=true，zoneCountryCount=31）
- Location group：`gid://shopify/DeliveryLocationGroup/117920563433`

| Zone | 国家数 | 国家 | 费率（API 返回值） |
|---|---|---|---|
| Domestic | 1 | SG | Standard SGD 6.00 / Standard SGD 0.00 / Express SGD 15.00 |
| International | 30 | US, CA, GB + EU27 | Standard SGD 4.99 / Express SGD 25.00 / Standard SGD 0.00 |

> ⚠️ 注意：API 返回的费率是 **SGD 旧值（D26 时期）**，与当前页面 $6.99/满$30 不一致；历史 checkout 探针曾显示 USD $6.99，说明 API 展示可能滞后/序列化差异。**动手前必须在后台 Manage rates 页面核对现行费率**，不要直接照抄本表。

### 5.2 需要新增的国家（按 4 区建议）

已按市场支持的 237 国分区（文件在 `data/fix/v4-recon/task48/`）：

| 分区 | 国家数 | 文件 | 说明 |
|---|---|---|---|
| A 欧洲 | 28 | `zone-A-Europe.txt` | GB + EU27（现有已覆盖） |
| B 北美 | 2 | `zone-B-North-America.txt` | US + CA（现有已覆盖） |
| C 亚太 | 67 | `zone-C-Asia-Pacific.txt` | 亚洲 + 大洋洲 + 中东 |
| D 其他 | 140 | `zone-D-Rest.txt` | 拉美 + 非洲 + 其余 |
| 合计 | **237** | `zone-partition.json` | 与 market regions 完全一致 |

- 现有 2 个 zone 只覆盖 31 国（SG 在 Domestic，其余 30 在 International）；需把 **C(67) + D(140) = 207 国** 补进配送 zone（SG 现有 Domestic 可并入 C 或保留单独）。
- Shopify 不支持的国家（7）：BV / CU / HM / IR / KP / AN / SY — 无法加入 market 或 zone，结账不会出现。

### 5.3 建议费率

**推荐：四区统一沿用 $6.99 / 满 $30 免**（与 Shipping Policy 页面四币种表完全一致，客户不会看到页面/结账不一致；当前无分区域物流成本数据，差异化会制造对账与拒付风险）。

- 每区建两条 rate（币种 USD）：
  1. **Express**：price **$6.99**，条件 order total **$0.01–$29.99**
  2. **Free shipping**：price **$0.00**，条件 order total **≥ $30.00**
- 若老板坚持分区差异化（不建议先做）：可 A/B 保持 $6.99，C/D 加至 $8.99–$9.99；但页面四币种表/政策需同步改成“from $6.99”或分区价，工作量与客诉风险都更高。

### 5.4 后台操作步骤

1. Shopify 后台 → **Settings → Shipping and delivery → 通用方案 → Manage rates**。
2. 先截图/导出当前 zones，核对现行费率（API 可能显示旧 SGD 值）。
3. 新建 4 个 zone（或按需合并）：A Europe / B North America / C Asia-Pacific / D Rest of the world；用 `zone-*.txt` 批量勾选国家（Shopify 后台支持国家搜索多选）。
4. 每个 zone 添加上面两条 rate（Express $6.99；Free $0.00 + 满 $30 条件）。
5. 删除/清空旧 Domestic / International zone 中重复国家，确保 237 国各只归属 1 个 zone（SG 别重复）。
6. Save 后逐国测试 checkout：US / CA / DE / GB / AU / JP / SG / BR / ZA，确认 $6.99 与满 $30 免生效、且无“no shipping methods”。
7. 全部 zone 配好后，把 Shipping Policy 里 “Availability may vary while our shipping zones are being updated” 的提示更新掉（届时可去掉该句或改为“all listed countries available”）。

### 5.5 已知限制

- 结账探针被 Shopify bot protection 拦截（429 “Verifying your connection...”），本次无法用脚本验证新国家 checkout；需人工在无痕浏览器测试。
- Market 已含 237 国，但 zone 未配完前，非 30 国的 checkout 可能无配送方式 → 页面已加“可选国家以结账页为准”声明。
- Market handle 仍是 `sg`（历史遗留），不影响功能；改名可在 Markets 后台做。

---

## 6. 修订（2026-11-13 00:xx）：zone 必须 5 个、delivery time 必做、币种 USD 必做

> 本节的 zone 结构**取代 §5.2/§5.3 的 4 区草案**；旧文件 `zone-*.txt` 已删除，改用 `zone5-*.txt`。

### 6.1 修正后的 5 区（与政策五分法一一对应）

| 分区 | 国家数 | 文件 | **Policy delivery time（必设）** |
|---|---|---|---|
| A 欧洲（UK+EU27） | 28 | `zone5-A-Europe.txt` | **10–17 business days** |
| B 北美（US+CA） | 2 | `zone5-B-North-America.txt` | **10–15 business days** |
| C 大洋洲（AU/NZ+太平洋） | 21 | `zone5-C-Oceania.txt` | **12–20 business days** |
| D 拉丁美洲 | 46 | `zone5-D-Latin-America.txt` | **15–30 business days** |
| E 世界其他（亚洲/非洲/中东/其余） | 140 | `zone5-E-Rest.txt` | **15–30 business days** |
| **合计** | **237** | `zone-partition-5.json` | — |

- 与 market regions 237 完全一致；7 个 Shopify 不支持国家（BV/CU/HM/IR/KP/AN/SY）不在任何 zone。
- SG 现在旧 Domestic zone 里，重建时归入 **E 世界其他**；旧 Domestic/International zone 删除。

### 6.2 ⚠️ 必做 1：每个 zone 的 delivery time（不是可选）

- 后台位置：**Settings → Shipping and delivery → 通用方案 → Manage rates → 每个 zone 的每条 rate → Delivery time（transit/estimated delivery time）**，设置 min/max business days。
- **每个 zone 的两条 rate（Express 和 Free shipping）都要设**，否则客户选到 Free rate 时 checkout 可能不显示/显示旧值。
- 对应关系：
  - A 欧洲 → **10–17**；B 北美 → **10–15**；C 大洋洲 → **12–20**；D 拉美 → **15–30**；E 其他 → **15–30**
- **API 改不了 delivery time**（历史实测 `deliveryProfileUpdate` 静默失效；11-09/11-10 报告多次记录），只能后台手工设置；设完必须逐区 checkout 验证 `delivery_days`。
- 验收：每个区抽 1–2 国 checkout，`delivery_days` 必须等于该区窗口（例：US=[10,15]、DE=[10,17]、AU=[12,20]、BR=[15,30]、JP=[15,30]）。

### 6.3 ⚠️ 必做 2：费率 currency 必须是 USD

- 店铺基础货币/USD；**每条 rate 的金额都要以 USD 新建**：Express **$6.99**（条件 order total $0.01–$29.99）、Free **$0.00**（条件 order total ≥ $30.00）。
- **不要复用现有旧 rate**：Admin API 目前回读的是 **SGD 旧值**（Domestic：Standard 6.00 / Standard 0.00 / Express 15.00；International：Standard 4.99 / Express 25.00 / Standard 0.00），说明老费率仍残留。
- 操作：删旧 rate → 新建 USD rate（或逐条确认币种/金额为 USD 后再改）；保存后 checkout 必须显示 **$6.99 / Free**，不得出现 SGD/S$。
- 验证：checkout 页面金额 USD；四币种展示仍由页面 approximate 表负责（结账实际 USD）。

### 6.4 已知窗口期（必须上报老板）

> **在 zone 配好 + 各 zone delivery time 设置完成之前，页面分区时效（欧洲 10–17 / 北美 10–15 / 大洋洲 12–20 / 拉美 15–30 / 其他 15–30）与结账实际 `delivery_days = [8,20]` 不一致，属于已知窗口期。**

- 窗口期内：不对客户承诺具体到达日（邮件模板已写“不保证具体日期”）；客服按页面区间解释、以结账显示为准。
- 配好后：页面 = 结账（每个 zone 的 delivery time = 政策表），窗口期关闭；届时把 Shipping Policy 的 “Availability may vary while our shipping zones are being updated” 提示更新掉。

### 6.5 修正后的后台步骤（每步含 delivery time + currency）

1. 截图/导出当前 zones（备份）；确认店铺币种 USD。
2. 新建 5 个 zone：A Europe / B North America / C Oceania / D Latin America / E Rest of the world；用 `zone5-*.txt` 批量勾选国家（237 国各只归一个 zone；SG 放 E）。
3. 每个 zone 添加两条 rate，**币种 USD**：Express **$6.99**（$0.01–$29.99）、Free **$0.00**（≥$30.00）。
4. **每个 zone 的每条 rate 设置 Delivery time**：A 10–17 / B 10–15 / C 12–20 / D 15–30 / E 15–30 个工作日。
5. 删除旧 Domestic / International zone 及旧 SGD 费率，确保不残留旧 rate/国家重复。
6. 逐区 checkout 验证（每区 1–2 国）：金额 $6.99 / 满 $30 免、币种 USD、`delivery_days` = 该区窗口。
7. 全部通过后：关闭「已知窗口期」，更新 Shipping Policy 的 availability 提示；报告老板验收。

### 6.6 结论

- 页面/政策已按五分区写好（§4.2），但**结账时效仍未同步**：当前 checkout [8,20] 是旧后台设置 → 需要按 §6.5 手工配 zone + delivery time。
- 页面与结账的一致性**只能靠后台这 5 个 zone 的 delivery time 达成**；API 无法代做。

---

## 7. 终局（2026-11-13 00:1x）：时效统一 10–17，窗口期结束

**背景**：Lead 在 Shopify 后台把市场发货时效改为 **10–17 个工作日**（一个市场只能有一个时效；我们只有一个市场 globalexpress 覆盖 237 国，做不到分区），实测 US / DE → Express $6.99、`delivery_days = [10,17]`。

### 7.1 页面改动

| 对象 | 改前 | 改后 |
|---|---|---|
| `/pages/shipping-policy` body | 4,899 chars（五区域时效表） | **3,956 chars**（平台格式化后 3,976，文本一致） |
| 平台 `SHIPPING_POLICY` body | 3,907 chars | **3,008 chars** |

- 删除：五区域时效表（Europe 10–17 / North America 10–15 / Oceania 12–20 / Latin America 15–30 / Rest 15–30）及分区覆盖描述
- 保留：**Worldwide Shipping**（含“可选国家以结账页为准”）、**Processing Time**（3 business days）、**Shipping Rates 四币种表**（USD $6.99/$30.00、EUR €6.49/€27.49、GBP £5.49/£23.49、CAD C$9.49/C$40.99，approximate/at checkout）、**Shipping Method**、**Tracking**、**Duties and Import Taxes**、**Delays**、**Contact**
- Delivery Time 改为一句原文：**`Orders are delivered within 10–17 business days after dispatch.`**
- 页面「Availability may vary while our shipping zones are being updated」已移除（窗口期结束）

### 7.2 Live 验证（2026-11-13 00:1x，加 cache-buster）

| URL | status | 10–17 | 12–20 | 15–30 | 10–15 | 8–20 | 四币种 | worldwide |
|---|---|---|---|---|---|---|---|---|
| /pages/shipping-policy | 200 | ✅ ×1 | **0** | **0** | **0** | **0** | ✅ 各 1 | ✅ |
| /policies/shipping-policy | 200 | ✅ ×1 | **0** | **0** | **0** | **0** | ✅ 各 1 | ✅ |

- 回读：page 3,976 chars（与提交文本一致，仅 Shopify 表格格式化换行差异）；policy 3,008 chars 逐字节一致
- 全店扫描（pages / shop policies / products）：`12–20 business days` / `15–30 business days` / `10–15 business days` / `8–20 business days` = **0** ✅

### 7.3 手工清单状态（作废说明）

- **§5 / §6 的 zone 分区手工清单作废**：Shopify 新后台运费/时效按**市场**管理，单市场只能一个时效 → 不会再按 zone 分区设置 delivery time；`zone5-*.txt` / `zone-partition-5.json` 仅留档，供以后拆多市场时参考。
- 无需再建 5 个 zone、无需手工设置分区 delivery time；`delivery_days` 已由后台市场设置统一为 **[10,17]**。
- 页面 = 结账（10–17），**窗口期结束**；邮件模板（此前写的 8–20/分区口径）需要在后续统一更新为 10–17（见下）。

### 7.4 遗留 / 待同步

- **售后邮件模板/事实库/HANDOFF 仍是旧时效口径**（8–20 或五分区：欧洲 10–17、北美 10–15 等）——本次只改页面/政策，未动 `data/售后/`、`产品事实库/_全局事实.md`、`HANDOFF.md`（写入线主锁）。建议下一单统一更新为 **10–17 统一口径**（含 00-模板使用说明、01-10 模板、triage-rules、全局事实）。

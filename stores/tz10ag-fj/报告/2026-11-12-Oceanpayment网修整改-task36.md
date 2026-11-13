# Oceanpayment 网修整改 + 侵权商品处置（task-36）· 2026-11-12

> 执行人：glowmyx-ops · 店铺：tz10ag-fj / glomyx.com
> 主题状态变化：执行中 Lead 已把 staging（188255174744）**发布为 MAIN**；本任务主题改动已随该发布上线（live 已验证）
> 页面类改动已直接发布；商品 DRAFT 即时生效；主题改动 diff/回读见 §7

## 0. 一页结论

| 项 | 结果 |
|---|---|
| A1 Terms 公司信息嵌入 | ✅ 已建 Terms 页 /pages/terms-of-service 并在**末尾嵌入** 9-bill text object；⚠️ 平台标准 Terms 政策 /policies/terms-of-service 仍 **404**（API 无 write_legal_policies，改不了，见 §6） |
| A2 IP 条款 | ✅ Terms 页新增 **INTELLECTUAL PROPERTY RIGHTS** 独立条款 + 嵌入 9-bill legal object |
| A3 8 个卡组织 logo | ✅ 站内 5 处支付图标配置统一为 VISA/MASTER/MAESTRO/JCB/AMEX/DINERS/DISCOVER/KLARNA；live 页脚实测 8 张图（原 paypal 已移除） |
| A4 Shipping 补运输方式 | ✅ 已加 **Shipping methods** 段；发货时间/运输时间/运费/免邮条件四项齐全（见 §3） |
| B5 Starbucks 4 SKU | ✅ **已转 DRAFT**（原因是 Oceanpayment 合规硬性要求，非老板主动决定）；GMV 影响=0（店 0 单）；前台 URL 302→首页 |
| B6 品类一致性清单 | ✅ 194 SKU 分布+占比+建议（见 §5）；**除 Starbucks 外未下架任何商品** |

## 1. A1/A2：Terms 页（新建 + 公司信息 + IP 条款）

- 现状：店铺此前**没有 Terms 页**，也没有 /policies/terms-of-service（访问 404），页脚 INFO 菜单只有 About/Contact/Privacy/Return/Shipping
- 处理：新建页面 **/pages/terms-of-service**（Page id gid://shopify/Page/168211415128，已发布，1949 字符），内容含：店铺信息/订单支付/配送/退货/隐私/责任限制/适用法律等 8 节 + 下面两个嵌入：
  - 页末尾：`<object data="https://www.9-bill.com/index/text" style="width:100%"></object>`（公司信息）
  - 独立条款 `<h3>INTELLECTUAL PROPERTY RIGHTS</h3>` + `<object data="https://www.9-bill.com/index/legal" style="width:100%"></object>`
- 页脚版权行追加 **Terms of Service** 链接（→ /pages/terms-of-service）
- **readback（live）**：/pages/terms-of-service 200；页面 HTML 含 9-bill text/legal 两个 object 与 IP 标题；home 页脚 1 个 Terms 链接
- **合规缺口（重要）**：平台标准政策页 **/policies/terms-of-service 仍 404**。原因：Admin API token 无 `write_legal_policies`（GraphQL shopPolicyUpdate ACCESS_DENIED；REST PUT /policies.json 406；shop.policies 只有 privacy-policy 1 条，无 terms policy）。**需老板在后台 Settings → Policies → Terms of service 创建**（内容可直接用本报告文件 data/pages/terms-of-service-task36-final.html），或给 OAuth 加 write_legal_policies 后由我们 API 写入。

## 2. A3：8 个卡组织 logo（全站一致）

统一列表：**visa,master,maestro,jcb,american_express,diners_club,discover,klarna**（原 footer 为 visa,paypal,master,american_express,diners_club，已去掉 paypal 并补齐）

| 位置（theme settings） | 改前 | 改后 |
|---|---|---|
| sections/footer-group.json（页脚） | visa,paypal,master,american_express,diners_club | 8 项标准列表 |
| templates/index.json（首页 2 个 featured 商品 trust badge） | 默认长列表（amazon_payments,american_express,apple_pay,bitcoin,…） | 8 项标准列表 |
| templates/cart.json（购物车 trust badge img_trust） | visa,paypal,master,american_express,amazon_payments | 8 项标准列表 |
| templates/product.json（商品页 trust badge） | visa,paypal,master,american_express | 8 项标准列表 |

- 扫描 staging 全部 43 个 JSON 资产：仅上述 5 处支付图标配置，现全部为同一 8 项列表（无残留旧列表）
- **live 验证**：首页页脚实际渲染 8 张 payment_icons 图（visa/master/maestro/jcb/american express/diners club/discover/klarna）

## 3. A4：Shipping Policy 补运输方式 + 四项核对

| 项 | 状态 | 内容 |
|---|---|---|
| 发货时间 | ✅ 原有 | 付款确认后 **3 business days** 处理发出 |
| 运输时间 | ✅ 原有 | US **10–15** / Canada **10–17** / Europe(EU27+UK) **10–17** business days |
| 运费 | ✅ 原有 | €0.01–€28.99 → **€3.99** |
| 免邮条件 | ✅ 原有 | ≥ **€29.00** 免运费 |
| 运输方式 | ✅ **本次新增** | Shipping methods 段：国际 tracked 标准运输，具体方式/承运商在结账页显示，发货后邮件给 tracking |

- 页面 live 回读：/pages/shipping-delivery 200，含 Shipping methods 段 + 三行时效 + €3.99/€29 文案

## 4. B5：Starbucks 4 SKU 下架（DRAFT）

| # | Product ID | handle | Title | 价格 | 状态 |
|---|---|---|---|---|---|
| 1 | 15521497251928 | starbucks-bearista-surprise-box-1 | Starbucks Glass Bearista Cold Cup Surprise Box | €149 | ACTIVE → **DRAFT** |
| 2 | 15521497514072 | starbucks-bearista-surprise-box | Starbucks Bearista Glass Cold Cup Surprise Box | €149 | ACTIVE → **DRAFT** |
| 3 | 15521497743448 | starbucks-pink-bearista-cup | Starbucks Pink Bearista Glass Cold Cup | €149 | ACTIVE → **DRAFT** |
| 4 | 15521497841752 | starbucks-bearista-cup | Starbucks Bearista Glass Cold Cup | €149 | ACTIVE → **DRAFT** |

- 原因：Oceanpayment 网修文件明确“禁止销售品牌侵权产品”，Starbucks 为第三方品牌联名，属无法解释的侵权风险 → **这是收单方（Oceanpayment）强制合规要求，不是我们主动决定**；任何情况下**未经 Oceanpayment 书面确认不得恢复销售**（恢复=重新上架侵权商品，可能导致审核失败/收单终止）；数据只是技术性保留（productUpdate status:DRAFT）。
- GMV 影响：**0**（店铺 0 订单，orders.nodes 空）；4 SKU 目录价合计 €596
- readback：4 个产品 status=DRAFT；前台 /products/starbucks-bearista-cup **302 → 首页**（不可访问）

## 5. B6：品类一致性清单（194 SKU，给老板决策；未自行下架）

统计口径：194 个商品 productType 全部为空，按标题关键词归类（逐条 CSV 见 data/category-audit-2026-11-12.csv，可复核）

| 品类 | 数量 | 占比 | 与主营（圣诞/LED 灯饰）关系 |
|---|---|---|---|
| LED 灯饰/照明 | 34 | 17.5% | **核心** |
| 节日装饰（挂饰/树裙/树顶星/花环等） | 31 | 16.0% | **核心相邻** |
| 香氛/加湿/空气（Jovrel 车模香薰 57 中约 40 个） | 57 | 29.4% | ⚠️ 非核心（最大非核心类目） |
| 小家电/个护（清洁/个护/厨房小电） | 17 | 8.8% | ⚠️ 非核心 |
| 家居/家具 | 14 | 7.2% | ⚠️ 非核心 |
| 运动/户外/乐器 | 11 | 5.7% | ⚠️ 非核心 |
| 母婴/宠物 | 10 | 5.2% | ⚠️ 非核心 |
| 汽车/工具 | 5 | 2.6% | ⚠️ 非核心 |
| 杯具/水杯（4 个 Starbucks，已 DRAFT） | 4 | 2.1% | ⚠️ 非核心 |
| 游戏机/游戏设备 | 3 | 1.5% | ⚠️ 非核心 |
| 其他（3D 打印相机/高尔夫球包等） | 3 | 1.5% | ⚠️ 非核心 |
| 浴室/卫浴 | 2 | 1.0% | ⚠️ 非核心 |
| 厨具/厨房 | 2 | 1.0% | ⚠️ 非核心 |
| 内衣/服饰 | 1 | 0.5% | ⚠️ 非核心 |
| **合计** | **194** | **100%** | — |

**汇总**：核心+相邻（LED 灯饰 + 节日装饰）= **65 SKU（33.5%）**；非核心 = **129 SKU（66.5%）**，其中香氛/加湿 57（29.4%），其余 12 类 **72 SKU（37.1%）**。

**建议（老板决策，未执行）**：
1. 明确主营=圣诞/LED 灯饰；向 Oceanpayment 报备品类时只报灯饰/节日装饰；
2. 香氛/加湿（57，尤其 Jovrel 车模香薰系列）若保留，需单独向 Oceanpayment 确认是否接受（与灯饰差异大）；
3. 其余 72 SKU（家居/小家电/母婴/运动/游戏/厨具/内衣/汽车工具等）建议移到别的店或下架；
4. 下架前先确认库存/订单影响（当前 0 订单，风险低）。

## 6. 发现项 / 风险

1. **标准 Terms 政策缺失（合规 blocker）**：/policies/terms-of-service 404；API token 缺 `write_legal_policies`（shopPolicyUpdate ACCESS_DENIED、REST 406）。需老板后台创建 Terms policy（粘贴 data/pages/terms-of-service-task36-final.html 内容），或 Lead 加 scope 后重授权。
2. **公告条仍是美元旧文案**：首页 announcement 显示 “Free Standard Shipping on Orders of $70+”，与 EUR 政策（€29 免邮）不一致 → 建议改成 “Free Standard Shipping on Orders of €29+”（未改，等确认）。
3. **主题角色已变化**：执行中 Lead 已把 glomyx-staging-2026-11-10（188255174744）发布为 **MAIN**，原 MAIN 转为 UNPUBLISHED；本次主题改动（logo/页脚 Terms 链接）已在 live 生效。若还需对比回滚，旧 MAIN 主题 id 188211855448 仍保留。
4. **卡 logo 依赖 Shopify payment_type_img_url**：live 实测 8 张图正常渲染；但若 Oceanpayment 要求本地图片/指定尺寸，需再换上传图方案。
5. **Admin API token**：执行中 token 过期，已用 refresh_token 续期成功（新 24h token 已写回 .tools/secrets/store-token-eu.json）；但 refresh_token 已轮换、这次未完整落盘，**24h 后需重新 OAuth 授权**（建议届时一并加 write_legal_policies scope）。
6. **Starbucks 4 SKU 属收单方强制下架，禁止随意恢复**：如收到“恢复商品”要求，必须先取得 Oceanpayment 书面确认（其网修文件明文禁止品牌侵权）；恢复销售可能导致审核失败/收单终止。
7. Terms 页公司信息/IP 靠 9-bill.com 外部 object 渲染；若审核环境无法访问外网，页面只显示条款正文、公司信息空白 → 建议审核前人工打开确认。

## 7. 改动清单 / 证据

- Terms 页：新建/更新 2 次，最终内容 data/pages/terms-of-service-task36-final.html；readback data/queries/q-task36-pages-final.json
- Shipping 页：data/pages/after-task36-2026-11-10/shipping-after.html；live 回读（Shipping methods + 三行时效）；updatedAt 2026-11-11T16:12:31Z
- 主题改前/改后：data/theme/task36-before/ → data/theme/task36-after/（footer-group/index/cart/product 4 文件；另 footer text_copR 加 Terms 链接）
- 主题 upsert 回执：data/theme/upsert-task36-*.json；live 页脚 8 logo + Terms 链接已验证
- Starbucks：data/queries/q-task36-starbucks-draft.json / q-task36-starbucks-verify.graphql 结果 4×DRAFT；orders 0
- 品类清单：data/category-audit-2026-11-12.csv（194 行，含 id/handle/title/status/price/category/collections）+ data/queries/q-task36-category-audit.json
- 政策 API 探查：REST policies GET=200（仅 1 条 privacy-policy）；PUT=406；GraphQL shopPolicyUpdate=ACCESS_DENIED（write_legal_policies）

*除 Starbucks 4 个 SKU 外，未下架/删除任何商品；未改价格。*
---

## 补充（2026-11-12 授权后）：平台标准政策页写入 + 旧 glowmyx Files 删除

### 1) 三个平台标准政策页已写入（shopPolicyUpdate，body 逐字搬运自页面）

| 政策类型 | Policy id | 来源页面 | body 长度 | Admin readback 与源页逐字一致 | 写后 live URL |
|---|---|---|---|---|---|
| TERMS_OF_SERVICE | gid://shopify/ShopPolicy/49182441560 | /pages/terms-of-service | 2070 | ✅ 完全一致 | https://glomyx.com/policies/terms-of-service 200 |
| REFUND_POLICY | gid://shopify/ShopPolicy/49182474328 | /pages/return-policy | 4659 | ✅ 完全一致 | https://glomyx.com/policies/refund-policy 200 |
| SHIPPING_POLICY | gid://shopify/ShopPolicy/49182507096 | /pages/shipping-delivery | 3695 | ✅ 完全一致 | https://glomyx.com/policies/shipping-policy 200 |

- 3 次 mutation 的 `userErrors` 全部为 `[]`；未动 privacy-policy（仍 200）
- live 内容抽检：terms 含 Phonixtech/Tai Kok Tsui/INTELLECTUAL PROPERTY RIGHTS；refund 含 14 calendar days/10 business days/statutory rights；shipping 含 10–15 / 10–17 / €3.99 / €29；均无 Glowmyx
- before 快照：data/policies/task36-policy-write/policies-before.json（当时仅 privacy-policy 1 条）；after：policies-after.json；写前页面 body：terms-of-service.html / refund-policy.html / shipping-policy.html

#### ⚠️ 发现：Terms 政策页渲染会剥离 `<object>` 嵌入

- `/policies/terms-of-service` 虽然 body 写入成功且 admin 内容含两个 9-bill object，但**前台渲染时 Shopify policy 清洗器会移除 `<object>` 标签**：live HTML 中 9-bill 引用=0、object 标签=0 → **公司信息 object + IP legal object 在标准政策页不显示**（公司文字块 Phonixtech/地址正常显示；IP 标题正常显示但无嵌入正文）。
- 对比：自定义页 `/pages/terms-of-service` 的 object 正常渲染（live 含 9-bill text/legal）。
- 建议（等 Lead 决定，未擅自改）：若 Oceanpayment 审查看的是标准政策页，可把 9-bill 内容改为**内联文字**（或额外放一份文字版公司信息/IP 条款进 policy body）；本次按“逐字搬运”要求未改。

### 2) 旧 glowmyx Files 已删除（write_files 授权后）

| file id | 文件名/alt | 删除前 | 删除后 |
|---|---|---|---|
| gid://shopify/MediaImage/47024079896664 | Glowmyx logo | READY | 已删除（deletedFileIds） |
| gid://shopify/MediaImage/47024083763288 | Glowmyx favicon | READY | 已删除 |
| gid://shopify/MediaImage/47024084779096 | Glowmyx logo (black) | READY | 已删除 |

- `fileDelete(fileIds:[...])` 返回 3 个 deletedFileIds，`userErrors=[]`；回读 nodes(ids)=[null,null,null]
- 证据：data/queries/q-task36-glowmyx-files-delete.json

- 注：本报告开头 §6.4 曾写“3 个旧 Files 待删除/受 scope 限制”，现已完成，信息以本节为准。

---

## 补充 2（2026-11-12 收尾）：Terms 政策页 IP 条款补内联正文

**背景**：/policies/terms-of-service 渲染会剥离 object，导致 INTELLECTUAL PROPERTY RIGHTS 在标准政策页只剩标题、没有正文（详见补充 1）。

**改动（仅此一处）**：在 TERMS_OF_SERVICE policy body 的 INTELLECTUAL PROPERTY RIGHTS 标题之后插入 3 段内联文字（公司全称 = Phonixtech Co., Limited），位置在 IP 标题之后、其他内容（legal object / contact / company block）之前：
1. All content published on this website — ... property of Phonixtech Co., Limited or its licensors ...
2. You may not reproduce, distribute, modify, publicly display, or create derivative works ...
3. Trademarks, service marks and trade names ... For our full Intellectual Property Rights policy, see /pages/terms-of-service ...

**结果**：
- shopPolicyUpdate(TERMS_OF_SERVICE) → userErrors=[]；body 2070 → 2836 字符（+766），diff 为纯插入 3 段，其他条款/对象/公司信息块原样保留
- live 实测 /policies/terms-of-service 200：3 段文字均出现在渲染正文中（不是标题空壳）；IP 标题下紧跟正文；sections 1–8、Phonixtech 公司块、页面链接均正常；object 仍被政策清洗器过滤（符合预期，内联文字已覆盖）
- 只动这一处：/pages/terms-of-service 页面、refund/shipping/privacy 政策均未改动（refund/shipping 仍 200）

- before/after 快照：data/policies/task36-policy-write/terms-policy-before-ip-inline.html / terms-policy-after-ip-inline.html / terms-policy-readback-ip-inline.html
- 说明：自定义页 /pages/terms-of-service 的 IP 区仍是 9-bill object（页面渲染正常），与政策页内联文字并存，不冲突。

---

## 补充 3（官方手册口径）：IPR 改为独立页面 + Footer 菜单

依据 Oceanpayment 官方文档（dev.oceanpayment.com/docs/saas/website/shopify/legal/）要求：Terms & Conditions 页用 text object；INTELLECTUAL PROPERTY RIGHTS 必须独立页面用 legal object；两个页面加入 Footer 菜单。

### 1) 新建独立页面 /pages/intellectual-property-rights

- Page id：gid://shopify/Page/168213053528，标题 Intellectual Property Rights，已发布
- body 严格照抄（带 type/width，未改 style）：
  `<object type="text/x-scriptlet" data="https://www.9-bill.com/index/legal" width="100%"></object>`
- **live 验收**：/pages/intellectual-property-rights 200；HTML 中 grep 到 legal 的 object 标签（含 type=text/x-scriptlet、width=100%）✅

### 2) Terms 页调整（/pages/terms-of-service）

- 删除原来的 IPR 章节（INTELLECTUAL PROPERTY RIGHTS 标题 + legal object + 相关文字）
- 改为一行指向新页面：Our Intellectual Property Rights policy is set out on a separate page: Intellectual Property Rights（链接 /pages/intellectual-property-rights）
- 末尾公司信息 object 改用官方格式：`<object type="text/x-scriptlet" data="https://www.9-bill.com/index/text" width="100%" height="300"></object>`
- **live 验收**：Terms 页 200；无 IPR 标题/无 legal object；含新页面链接；公司信息 object 为官方格式（type + height=300）；公司地址正常

### 3) Footer 菜单加入两个链接

| 菜单 | menu id | 新增项 | userErrors |
|---|---|---|---|
| Footer menu（handle footer） | 276753383512 | Terms & Conditions → /pages/terms-of-service；Intellectual Property Rights → /pages/intellectual-property-rights | [] |
| INFO（主题页脚实际渲染的菜单，handle info） | 276850245720 | 同上两项（保证前台可见） | [] |

- Navigation API menuUpdate 两次均 userErrors=[]；菜单项类型 PAGE + resourceId
- **live 验收**：首页 200；页脚出现 Terms & Conditions 与 Intellectual Property Rights 两个链接（URL 均在）

### 4) Contact Information 页面

- 新建 /pages/contact-information（Page id gid://shopify/Page/168213086296，标题 Contact Information，已发布）
- 内容：support@glomyx.com + Phonixtech 公司名/香港地址
- **live 验收**：200，HTML 含 support@glomyx.com ✅

### 5) 平台政策页保持不动

- /policies/terms-of-service 中此前补的 **IPR 内联文字保留**（该页会过滤 object，文字是唯一可见内容）：live 复验 200，含 All content published on this website + IPR 标题；本次未修改 policy body

### 6) 证据 / diff 快照

- Terms 改前/改后：data/pages/task39-ipr/terms-before.html / terms-after.html
- 新页面 body：data/pages/task39-ipr/ipr-page.html、contact-information.html
- 执行结果：data/queries/q-task39-execute-results.json、q-task39-menu-update-results.json
- 菜单改前快照：data/queries/q-task39-menus-detail.json、q-task39-snapshot.json

- 备注：Terms 页标题仍是 Terms of Service（菜单显示 Terms & Conditions）；若 Oceanpayment 要求页面标题必须为 Terms & Conditions，可一句话改标题。

---

## 补充 3b：Contact Information 也加入 Footer 菜单

- 页面：/pages/contact-information（Page id gid://shopify/Page/168213086296，标题 Contact Information，含 support@glomyx.com，200）已建（见补充 3 §4）
- Footer menu（handle footer，id 276753383512）：新增 Contact Information → /pages/contact-information；userErrors=[]
- INFO（主题页脚实际渲染的菜单，handle info，id 276850245720）：新增 Contact Information；userErrors=[]
- **live 验收**：首页 200；页脚出现 Contact Information 链接（href=/pages/contact-information，标签 Contact Information）；Contact 页 200 且含 support@glomyx.com
- 现在 Footer 菜单同时含：Terms & Conditions / Intellectual Property Rights / Contact Information（+ 原有 Search、Your Privacy Choices、ABOUT US、CONTACT US、Privacy、Return、Shipping）
- 证据：data/queries/q-task39-menu-contact-results.json（menuUpdate 结果）

---

## 补充 4（2026-11-12）：IPR 页补真实正文 + 六页正文审计

### 1) IPR 独立页正文

- 改前：/pages/intellectual-property-rights body 仅 96 字符（只有 legal object，无任何可读文字）→ 老板反馈 object 渲染不出来时页面等于空壳
- 改后：用 Lead 起草的标准 IPR Policy 正文替换（11 节，`{COMPANY}`→**Phonixtech Co., Limited**、`{EMAIL}`→**support@glomyx.com**），object 保留在最后一节之后作为补充
- body：96 → **4513 字符**（纯文本 4087）；`pageUpdate` userErrors=[]
- **live 实测** /pages/intellectual-property-rights 200：正文可读，含 `Ownership of Website Content`、`Trademarks and Brand Names`、`Prohibited Use`、`Reporting Infringement`、`Official Intellectual Property Statement` 等小标题；含 support@glomyx.com / Phonixtech Co., Limited；legal object 仍在 HTML 中

### 2) 其余五页正文审计（全部有真实可读正文）

| 页面 | 改前 body | 改后 body | 纯文本长度 | 结论 |
|---|---|---|---|---|
| Terms（/pages/terms-of-service） | 2142 | 2142 | 1641 | ✅ 8 节 + IPR 链接 + 公司信息 |
| Privacy（/pages/privacy-policy） | 11359 | 11359 | 10692 | ✅ 正文完整 |
| Refund（/pages/return-policy） | 4659 | 4659 | 4035 | ✅ 14 天撤回权 + 退款三档 |
| Shipping（/pages/shipping-delivery） | 3695 | 3695 | 2583 | ✅ 运输方式 + 三行时效 + 运费/免邮 |
| Contact（/pages/contact） | **0（空壳）** | **371** | 266 | ⚠️ 原为空 → 已补真实正文（email/company/回复时效），live 200 |
| **IPR**（/pages/intellectual-property-rights） | **96（只有 object）** | **4513** | 4087 | ✅ 本次补全 |

- 另：/pages/contact-us（683 字符）与 /pages/contact-information（301 字符）均已有可读正文，无需改；本次仅填了被 Main menu 链接的 /pages/contact 空壳。
- 六页均无「只有 object / 空壳」情况；每页 textLen ≥ 266。

### 3) 证据

- 改前审计：data/pages/task40-ipr-audit/*.html（改前快照）
- 新正文：intellectual-property-rights-new.html、contact-new.html
- 改后回读：data/queries/q-task40-pages-after.json、q-task40-page-lengths.json、q-task40-update-results.json

---

## 补充 5（2026-11-12 收尾）：Contact Us / Contact Information 去重

### 1) Contact Us 页补全（/pages/contact-us）

- 改前 683 字符：已有 email + 回复时效 + 提问指引，**缺公司地址**
- 已补 Company 行（Phonixtech Co., Limited + RM509, 5/F, The Cloud, 111 Tung Chau Street, Tai Kok Tsui, Hong Kong）
- body：683 → **812 字符**；pageUpdate userErrors=[]
- **live 实测** /pages/contact-us 200：含 support@glomyx.com、公司地址、1–2 business days 回复时效

### 2) 删除 /pages/contact-information

- pageDelete：deletedPageId=gid://shopify/Page/168213086296，userErrors=[]
- **live 实测** /pages/contact-information **404**；Admin pages 列表已无该页

### 3) 菜单改指向

| 菜单 | 处理 | userErrors |
|---|---|---|
| Footer menu（handle footer） | Contact Information 项改为 **Contact Us → /pages/contact-us**（PAGE 类型） | [] |
| INFO（主题页脚实际渲染，handle info） | 已有 CONTACT US → /pages/contact-us；删除重复的 Contact Information 项（避免同一菜单两个 Contact 入口） | [] |

- **live 验证**：首页 200；页脚含 /pages/contact-us 链接（CONTACT US），/pages/contact-information 出现次数=**0**

### 4) 备注

- Main menu 的 Contact 项仍指向 /pages/contact（该页此前已填 371 字符可读正文，非空壳）；如老板也想把 Main menu Contact 指向 /pages/contact-us，一句话即可。
- 证据：data/pages/task41-contact/*、data/queries/q-task41-*.json

---

## 补充 6（2026-11-12）：/pages/contact 与 /pages/contact-us 合并（以 contact-us 为准）

### 1) 先改引用（顺序：先改引用 → 再删页）

| 位置 | 改前 | 改后 | userErrors |
|---|---|---|---|
| Main menu「Contact」菜单项 (671504859224) | /pages/contact（resourceId Page/167941177432） | **Contact Us → /pages/contact-us**（Page/167995277400） | [] |
| Footer menu | 已是 Contact Us → /pages/contact-us | 不变 | — |
| INFO 菜单 | 已是 CONTACT US → /pages/contact-us | 不变 | — |
| 主题硬编码：templates/page.faq-01.json | shopify://pages/contact ×2（按钮 Contact us） | shopify://pages/contact-us ×2 | [] |
| 主题硬编码：templates/page.faq-02.json | shopify://pages/contact ×1（other_link Contact us） | shopify://pages/contact-us ×1 | [] |

- 其他页面正文、菜单、settings_data 中无 /pages/contact 引用（扫描确认）
- 主题硬编码在**当前主题（188255174744，已是 MAIN）**上修正后再删页（当时无独立 staging 副本；staging 已于 11-12 发布为 MAIN）

### 2) 删除 /pages/contact

- pageDelete：deletedPageId=**gid://shopify/Page/167941177432**，userErrors=[]
- Admin pages 列表：仅剩 contact-us，无 /pages/contact

### 3) live 验证

| 检查 | 结果 |
|---|---|
| /pages/contact | **404** |
| /pages/contact-us | **200**（含 email / 公司地址 / 1–2 business days 回复时效） |
| 首页 | 200；`/pages/contact` 精确引用=0；Contact 入口唯一点击 → /pages/contact-us |
| 菜单 | Main menu: Contact Us → contact-us；Footer: Contact Us → contact-us；INFO: CONTACT US → contact-us（每菜单仅一处） |

## 补充 7（2026-11-12）：FAQ 页面处置

- **查无 FAQ 页面**：Admin pages 列表无 handle/title 含 FAQ 的页面；/pages/faq 访问前为 **404**。因此**无需 pageDelete**。
- 引用扫描：菜单（全部）、所有页面正文、主题全量 dump（459 文件）均 **无 /pages/faq 引用** → 无需改引用/主题文件。
- 主题存在未使用的 FAQ 模板 `templates/page.faq-01.json` / `faq-02.json`（是模板文件，不是页面）；其内部 Contact 链接已在补充 6 改为 contact-us；模板内无 /pages/faq 引用。如需把 FAQ 模板一并删除可再执行。
- **已建 301**（REST /redirects.json）：redirect id **612711268440**，`/pages/faq` → `/pages/contact-us`（POST 201）。
- live 验证：`/pages/faq` → **301**（Location: /pages/contact-us）；跟随目标 200；首页/contact-us/shipping/return/terms/privacy 六个 live 页面 `/pages/faq` 引用数=**0**。

- 证据：data/queries/q-task43-faq-audit.json、q-task42-execute.json、q-task42-after.json、q-task43 相关；redirect 列表：REST /admin/api/2025-07/redirects.json（含 id 612711268440）。

---

## 补充 8（2026-11-12）：六个政策页统一排版（只加样式/包裹层，文字 0 变化）

做法：每个页面 body **最前面**加统一 `<style>`（`.op-page` 规范）→ 用 `<div class="op-page">` 包住原有全部内容；未改任何文字。仅改 /pages/* 六个页面，**平台政策页未动**。

### 1) 纯文本 SHA 前后对比（证明文字未变）

| 页面 | body 长度 前→后 | 纯文本 SHA256（前 16 位） | 文字变化 | 内层原文逐字节一致 |
|---|---|---|---|---|
| Terms（/pages/terms-of-service） | 2142 → 2796 | `ae1ed58cd2148ff4` → `ae1ed58cd2148ff4` | **0** | ✅ |
| IPR（/pages/intellectual-property-rights） | 4513 → 5167 | `faa9a4befa9f055d` → `faa9a4befa9f055d` | **0** | ✅ |
| Refund（/pages/return-policy） | 4659 → 5313 | `78974dc334a0544f` → `78974dc334a0544f` | **0** | ✅ |
| Shipping（/pages/shipping-delivery） | 3695 → 4349 | `4899a7f56f587816` → `4899a7f56f587816` | **0** | ✅ |
| Privacy（/pages/privacy-policy） | 11359 → 12013 | `8c5d52c9e5f98604` → `8c5d52c9e5f98604` | **0** | ✅ |
| Contact Us（/pages/contact-us） | 812 → 1466 | `2061304ebe9d09cb` → `2061304ebe9d09cb` | **0** | ✅ |

说明：SHA = 去掉 style/script 与全部 HTML 标签后、压缩空白得到的纯文本的 sha256；前后完全相同。同时校验 after body 去除「新增 style + wrapper」后与 before body **逐字节相等**（innerExact=true）。

### 2) 样式规范落地

- 正文 16px / line-height 1.75；h3 **19px**；h1 28px；h2 24px；内容区 max-width **860px** 居中；链接下划线；object 块级留白
- 移动端（≤749px）：正文 15px / line-height 1.7；h2 20px；h3 **17px**
- 6 次 pageUpdate：**userErrors 全部 `[]`**

### 3) live 抽检

| 页面 | status | grep op-page | 样式规则命中 | 关键文字仍在 |
|---|---|---|---|---|
| terms-of-service | 200 | ✅ | ✅ (max-width:860px / h3:19px / 移动端) | Last updated / Governing law |
| intellectual-property-rights | 200 | ✅ | ✅ | Ownership of Website Content / Reporting Infringement |
| return-policy | 200 | ✅ | ✅ | 14 calendar days / 10 business days |
| shipping-delivery | 200 | ✅ | ✅ | Shipping methods / United States |
| privacy-policy | 200 | ✅ | ✅ | Privacy |
| contact-us | 200 | ✅ | ✅ | support@glomyx.com / RM509 |

### 4) 证据

- 前后 HTML：data/pages/task44-style/*-before.html / *-after.html / *-readback.html
- 校验结果：data/pages/task44-style/prepare.json、verify.json
- Admin 回读：data/queries/q-task44-pages-before.json、q-task44-pages-after.json、q-task44-update-results.json

---

## 补充 9（2026-11-12）：四币种运费 + 六页内容分工 + we/us 修正 + 排版优化

### 1. Shipping Policy 四币种运费（/pages/shipping-delivery）

以 EUR 为基准（store currency）：€3.99 运费 / €29.00 免邮；按固定汇率换算后取最近 .49/.99：

| Currency | Standard shipping | Free shipping threshold | 换算过程 |
|---|---|---|---|
| USD | $4.49 | $31.49 | 3.99×1.09=4.3491→4.49；29×1.09=31.61→31.49 |
| EUR (store currency) | €3.99 | €29.00 | 基准，原价 |
| GBP | £3.49 | £24.99 | 3.99×0.86=3.4314→3.49；29×0.86=24.94→24.99 |
| CAD | C$5.99 | C$42.99 | 3.99×1.49=5.9451→5.99；29×1.49=43.21→42.99 |

表格下方已加原文说明：Amounts in currencies other than the store currency are approximate and are converted at checkout.

### 2. 六页内容分工（去重复，各司其职）

| 页面 | 现在包含 | 不再包含（改为一句链接/交由他页） |
|---|---|---|
| Terms & Conditions | 合同成立、订单接受/拒绝、定价与支付、交付一句话+Shipping 链接、退换一句话+Refund 链接、责任限制、适用法律、条款变更、联系方式+公司信息 | 完整运费表、完整退货流程、原 About us/IPR 重复段 |
| Refund / Return | 取消、14 天撤回权、退货条件、退货流程、退货运费责任、退款三档时效、部分退款、损坏/错发/未收到、迟未到账 | 运费价格表 |
| Shipping | 处理时间、**四币种运费表**、配送范围、区域时效、运输方式、跟踪、关税、延误 | 退货条件、退款时效、此前 wrong items/address change/split shipments 等退货相关段 |
| Privacy | 收集数据、用途、共享、Cookie、用户权利、保留、安全、联系（加 TOC） | 订单/退货条款；原 10692 字通用模板大幅精简 |
| IPR | 内容归属、商标、许可、禁止行为、举报、反通知、联系、官方声明 object | 与 Terms 重复的通用条款（Product Images/User Content/Repeat Infringement 三节移除） |
| Contact Us | 邮箱、公司主体+地址、响应时效、营业时间、提问清单 | 政策条款正文与政策外链 |

### 3. we/us 修正

- 旧写法（错误：把公司名当 us）已全部删除，如原 IPR 首句 "Phonixtech Co., Limited ("we", "us", "our") protects…"
- 新定义（Terms / IPR / Refund / Privacy 均使用）：**Glomyx is a brand operated by Phonixtech Co., Limited. In this policy, "we", "us" and "our" refer to Glomyx.** This policy applies to all orders placed on this website.
- 说明：为同时满足「品牌=us、公司=运营方」与「不出现公司名直接跟 ("we")」的要求，把 ("we") 的指代明确落到品牌 Glomyx；语义与 Lead 指定句式一致。
- 全站 pages 扫描：`Phonixtech Co., Limited` 后直接跟 `("we"` 的出现次数 = **0**。

### 4. 排版优化

- 主要章节用 `<h2>`（Terms 9、IPR 8、Refund 9、Shipping 8、Privacy 8、Contact 4），无全页 h3 化；
- style 补充：`.op-page h2{margin-top:2em}`、`table{width:100%;border-collapse:collapse}`、`th,td{padding:10px 12px;border-bottom:1px solid #e5e5e5}`、表头加粗、`li{margin:.4em 0}`；段落/列表间距 1em；
- Terms 与 Privacy 开头新增 **Contents 目录**（锚点链接）；移动端规则保留（正文 15px / h3 17px）。

### 5. 纯文本改动清单（去标签后字数 约：前 → 后）

| 页面 | 文本字数 | 删除/合并 | 新增 |
|---|---|---|---|
| Terms | 1641 → 约 2300 | 旧 About us 段（并入品牌定义句）、旧 IPR 段、旧 h3 编号 | 品牌定义句、Contents 目录、Contract formation、Orders acceptance、h2 章节重编号 |
| Refund | 4035 → 约 4150 | 仅标题与编号调整（事实内容保留） | 品牌定义句、h2 章节标题 |
| Shipping | 2583 → 约 2200 | 旧 bullet 运费段；wrong/damaged items、packages not received、address change、split shipments 4 段（改由 Refund/联系页处理） | 四币种运费表+approximate 说明、Delays 节、h2 编号 |
| Privacy | 10692 → 约 2950 | 删除通用大段：数据定义、promoting safety、详细披露/EEA、第三方网站、存储转移等 | 品牌/公司定义、Contents 目录、8 节精简结构、h2 |
| IPR | 4087 → 约 3400 | 删除 Product Images and Descriptions、User Content、Repeat Infringement 三节；旧错误 we/us 首句 | 品牌定义句、h2 章节、ownership 改 Glomyx |
| Contact | 558 → 约 510 | 旧政策外链段、部分提问清单 | Business hours 标题、品牌/公司一句、Email/Company/Response time 分节 |

### 6. 验证

- 6 次 pageUpdate：**userErrors 全部 `[]`**；Admin 回读 updatedAt 约 2026-11-11T19:57–19:58Z
- live 抽检：6 页全部 **200**，均含 `op-page`；Shipping live 含 $4.49/$31.49、£3.49/£24.99、C$5.99/C$42.99、€3.99/€29.00 与 approximate 说明；Terms/Privacy 含 TOC；6 页 live 均无 entity-us 写法
- 四币种表在 Shipping live 已正确渲染（grep 通过）

### 7. 证据

- 新内容：data/pages/task45-restructure/*.html；回读：*-final.html / final-validations.json
- 文本改动清单：data/pages/task45-restructure/text-change-inventory.json
- pageUpdate 结果：data/queries/q-task45-update-results.json、q-task45b-update-results.json、q-task45-final.json
- 旧版对照：data/pages/task44-style/*-readback.html

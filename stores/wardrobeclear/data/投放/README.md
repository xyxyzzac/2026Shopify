# 投放数据规范（data/投放/）

本目录所有原始数据都进 **CSV**，一天一个文件。脚本 **tools/roas.mjs** 只读这两个目录，
生成 **报告/投放/** 下的日报。没有真实数据时，用 **data/投放/sample/** 里的样例自检。

---

## 1. 放什么、放哪里

| 数据 | 目录 | 文件名 | 来源 |
|---|---|---|---|
| 广告花费 | data/投放/tiktok/ | YYYY-MM-DD.csv | TikTok 广告后台 → 报表 → 导出 CSV |
| 支付 / 退款 / 拒付 | data/投放/oceanpayment/ | YYYY-MM-DD.csv | Oceanpayment 商户后台 → 数据分析 / 交易明细 → 导出 |
| 样例（自检用） | data/投放/sample/ | tiktok-sample.csv、disputes-sample.csv | 手工构造，数字可手算 |

命名硬规则：

- 文件名就是数据覆盖的日期，**YYYY-MM-DD.csv**，不要加后缀说明（如 -final、-v2）。
- 一天可以覆盖多天数据：脚本按**行内日期**归月，不看文件名。
- 导出时选 **UTF-8**；GBK 需要先转码，否则中文列名会乱码。
- 不要改动表头顺序，也不要插入空列（多余列会被忽略，但会记入告警）。

---

## 2. TikTok 列定义（固定 9 列）

| 列名 | 必填 | 类型 | 说明 |
|---|---|---|---|
| date | ✅ | YYYY-MM-DD | 投放日期 |
| campaign | | 文本 | 广告计划名 |
| adgroup | | 文本 | 广告组名 |
| ad | | 文本 | 素材名 |
| spend | ✅ | 数字 | 当日花费，账户币种 |
| impressions | | 整数 | 展示数 |
| clicks | | 整数 | 点击数 |
| conversions | | 整数 | 转化数（下单口径） |
| conversion_value | | 数字 | **平台自报**转化金额，不是支付侧 GMV |

要点：

- spend 与 conversion_value 一律**纯数字**，不带 $ / ¥ / USD。
- conversion_value 只是平台自己报的数，**不能拿来替代 GMV**。真实 ROAS 的 GMV 必须取支付侧成功交易金额。
- 平台 ROAS 与真实 ROAS 出现 20% 以上差异时，脚本会在「数据质量」里标 ⚠️，说明归因口径不一致，先查再决策。

---

## 3. Oceanpayment 列定义（列名容错）

| 字段 | 必填 | 可识别的列名（不区分大小写 / 中英文 / 下划线） |
|---|---|---|
| 日期 | ✅ | date、日期、交易日期、交易时间、trade_date、transaction_date |
| 订单号 | | order、order_id、order_no、订单号、单号、invoice、trade_no |
| 类型 | 建议 | type、类型、交易类型、拒付类型、record_type、txn_type |
| 金额 | ✅ | amount、金额、交易金额、拒付金额、dispute_amount、gross |
| 手续费 | | fee、手续费、拒付手续费、dispute_fee、handling_fee |
| 卡组织 | | brand、卡组织、卡种、card_brand、card_type、scheme |
| 笔数 | | count、笔数、txn_count、数量、qty |
| 状态 | | status、状态、结果、result、outcome |
| 币种 | | currency、币种、ccy |
| 备注 | | note、备注、memo、remark、说明、原因 |

### 3.1 「类型」取值与去向

| 类型 | 识别关键词 | 计入 |
|---|---|---|
| 成功交易 | 成功、成功交易、支付成功、success、settled、captured | GMV、成功交易笔数（VAMP / ECM / DRR 分母） |
| 退款 | 退款、部分退款、refund、refunded | 退款额（不进拒付） |
| 拒付 | 拒付、退单、争议、chargeback、dispute | 拒付笔数 + 拒付金额 + 拒付手续费（**输赢都计**） |
| 欺诈 | 欺诈、TC40、fraud、盗刷 | 只进 VAMP 分子；金额不重复扣（通常已含在退款里） |
| 调单 / 预警 | 调单、RDR、Ethoca、inquiry、预警 | 只展示，不进任何分子（TC15 未成立） |
| 失败 / 撤销 | 失败、拒绝、decline、void、撤销 | 只展示，不进分母 |

- **缺「类型」列**：全部行按拒付处理，脚本退出码仍是 0，但 ROAS 会因缺 GMV 显示 N/A，并在报告里标红。
- **缺「金额」列**：按 0 计，真实 ROAS 会偏高，报告里有缺列告警。
- **「笔数」**：一笔一行时不用填；一行代表多笔汇总（例如每日汇总行）时必填，否则按 1 笔算。
- 卡组织写 Visa / VISA / 维萨 都识别；Mastercard / MC / 万事达 / Maestro 都归 Mastercard。
- 没写卡组织的行归「未标注」，**不进 VAMP / ECM 分子**，但进 DRR。

---

## 4. 最小样例（可直接照抄）

data/投放/sample/tiktok-sample.csv

    date,campaign,adgroup,ad,spend,impressions,clicks,conversions,conversion_value
    2026-11-03,Prospecting-A,AG-宽腿裤-凉感,AD-01-开箱,1000.00,100000,3000,40,4000.00
    2026-11-03,Prospecting-A,AG-宽腿裤-凉感,AD-02-对比,800.00,80000,2400,32,3200.00
    2026-11-04,Retargeting-B,AG-加购未付,AD-03-五折,900.00,90000,2700,36,3600.00
    2026-11-05,Prospecting-A,AG-工装裤-口袋,AD-04-实拍,700.00,70000,2100,28,2800.00
    2026-11-05,Retargeting-B,AG-加购未付,AD-05-好评,600.00,60000,1800,24,2400.00

data/投放/sample/disputes-sample.csv

    日期,订单号,类型,金额,手续费,卡组织,笔数,状态,备注,币种
    2026-10-15,SUM-2026-10,成功交易,12000.00,0.00,Mastercard,200,已完成,上月成功交易合计-ECM分母,USD
    2026-11-02,SUM-2026-11-VISA,成功交易,14000.00,0.00,Visa,100,已完成,本月Visa成功交易合计,USD
    2026-11-03,SUM-2026-11-MC,成功交易,6000.00,0.00,Mastercard,50,已完成,本月MC成功交易合计,USD
    2026-11-04,WC-10231,退款,1500.00,0.00,Visa,1,已退款,尺码不合-全额退款,USD
    2026-11-05,WC-10244,拒付,450.00,50.00,Visa,2,待申诉,持卡人否认交易-TC15,USD

样例刻意做成「**跑一行、验一行**」：花费 4,000、GMV 20,000、退款 1,500、拒付 450、手续费 50，
真实 ROAS = (20,000 − 1,500 − 450 − 50) / 4,000 = **4.50**。

---

## 5. 三个必须分开算的口径

| 指标 | 公式 | 线 | 触发什么 |
|---|---|---|---|
| 真实 ROAS | (GMV − 退款 − 拒付金额 − 拒付手续费) / 广告花费 | 越高越好 | 北极星指标 |
| 内部 DRR | 当月拒付笔数 / 当月成功交易笔数 | 预警 **3%**，观察 0.8% | 3% 才全员升级；0.8% 只提示 |
| Visa VAMP | (当月 Visa 拒付 + TC40 欺诈) / 当月 Visa 成功交易 | 硬线 **1.5%** | 踩线当天必须动作 |
| MC ECM | 当月 MC 拒付 / **上月** MC 成功交易，分母 ≥100 笔 | 硬线 **1.5%** | 踩线当天必须动作 |

**VAMP 与 ECM 必须分别计算、分别输出，不能合并成一个「拒付率」。** 分子分母的月份和卡组织都不同：
VAMP 分母是当月、含欺诈；ECM 分母是上月、只算拒付。

注意：3% 的 DRR 预警线**高于** 1.5% 的卡组织硬线，所以 DRR 不能当提前预警用，
真正的踩线信号永远先看 VAMP / ECM。

---

## 6. 跑法

    node tools/roas.mjs --tiktok data/投放/tiktok/2026-11-09.csv --disputes data/投放/oceanpayment/2026-11-09.csv --out 报告/投放/2026-11-09-日报.md

| 参数 | 必填 | 说明 |
|---|---|---|
| --tiktok | ✅ | 广告花费 CSV |
| --disputes | ✅ | 支付 / 拒付流水 CSV |
| --out | ✅ | 输出 Markdown 路径，父目录自动创建 |
| --month | | 报告月 YYYY-MM，默认取 TikTok 花费最大的月份 |
| --help | | 打印用法 |

退出码：**0** = 报告已生成（指标为 N/A 也算成功，会在报告里标数据不足）；**1** = 参数或文件错误。

无第三方依赖，只用 node:fs 与 node:path。

自检（随时可跑，不依赖真实数据）：

    node tools/roas.mjs --tiktok data/投放/sample/tiktok-sample.csv --disputes data/投放/sample/disputes-sample.csv --out 报告/投放/样例-2026-11-日报.md

---

## 7. 容错与常见问题

| 现象 | 脚本行为 |
|---|---|
| 列名是中文 / 大小写不一致 / 带空格 | 自动匹配别名 |
| 数字带千分位且没加引号（1,200.00） | 自动拼回，不会算成 1 或 200 |
| 用制表符或分号分隔 | 自动识别分隔符 |
| 文件带 BOM、CRLF 换行 | 自动处理 |
| 日期写成 2026/11/5、2026-11-05 14:22 | 都能解析；解析失败的行走告警并跳过，不中断 |
| 金额写成 (1,200.00) | 按 -1200.00 处理 |
| 当月没有成功交易记录 | GMV / ROAS 一律 N/A（不当成 0），VAMP / ECM / DRR 判「数据不足」 |
| 上月没有 MC 成功交易 | ECM 判「数据不足」，不按 0% 算安全 |

**数字对不上时先查这四件事**：① 报告月选对没有 ② 汇总行的「笔数」填了没有
③ 拒付有没有写在「退款」里（会漏计手续费）④ TikTok 的 conversion_value 有没有被当成 GMV。

口径冲突时，以仓库根目录 **AGENTS.md** 的「北极星指标」为准；本文件只是数据说明。

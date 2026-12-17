# Oceanpayment（钱海支付）调研：拒付风控 / 预警 / 数据接入 / Shopify 集成

> 调研日期：2026-11-08　|　标注【未验证】= 官方未公开或仅第三方来源，需向钱海客户经理/合同确认

---

## 一、拒付率阈值与处罚

### 1.1 钱海自身规则
- **钱海没有公开自己的拒付率上限和罚款表。** ODPM「数据分析」里有「超标拒付处理费（不区分卡种）」和「Visa外超标拒付处理费」两张报表，后者对非 Visa 卡做「ECP率考核」。**具体费率和阈值写在合同里【未验证】。**
  - https://support.oceanpayment.com/docs/odpm-guide/section-guide/data-analysis-manual/
- **ODPM 口径（自查用）：**
  - VAMP 率 = (实际拒付 + 欺诈) / 成功交易，只统计 Visa。
  - 非 MC 卡拒付率 = 当月拒付 / 当月成功交易。
  - MC/Maestro 拒付率 = 当月拒付 / **上月**成功交易。
  - 月度交易报表给出参考拒付率和退款率，分笔数和金额两种。
  - https://support.oceanpayment.com/docs/odpm-guide/section-guide/financial-reconciliation-guide/
- **第三方说法【未验证】：** 争议率超过 1% 会被警告；超过 2% 可能冻结资金 180 天。另有：保证金约 10%、扣留 180 天，费率 3–3.5%，每笔争议费约 $20。
  - 来源：hq.aximora.co、cnsdgy.com、hulinike.com、https://www.10100.com/article/157376624

### 1.2 Visa VAMP（钱海官方转述）
- **公式：** (TC40 欺诈 + TC15 拒付) / TC05 成功交易。按自然月计算，次月通报。
- **商户 Excessive 阈值：**
  - 北美/欧洲/亚太：**2026-04-01 起从 2.2% 降到 1.5%**。
  - 拉美：1.5%。
  - CEMEA：仍为 2.2%，且需同时满足 ≥150 笔、≥$75k。
- **收单行层级：**
  - Early Warning 0.4–0.5%；Above Standard 0.5–0.7%；Excessive ≥0.7%。
  - TC40+TC15 超过 1500 笔才触发收单行层级考核。
  - **收单行整体 ≥0.5% 时，它下面的所有商户都被视为超标。**
- **费用：**
  - 商户 Excessive：每笔 $8（2025-10-01 起）。
  - 收单行 Above Standard：每笔 $4（2026-01-01 起）。
- **Enumeration（卡号枚举）：** 比率 ≥20%，且交易 ≥30 万笔。
- **豁免：**
  - 通过 **RDR 解决的拒付不计入 TC15**。
  - 依据 **CE3.0 申诉成功的欺诈不计入 TC40**。
- 来源：
  - https://support.oceanpayment.com/docs/payment-faq/common-questions/visa-vamp-program/
  - PDF：https://support.oceanpayment.com/assets/files/%E3%80%90Oceanpayment%E3%80%91VAMP%E5%A2%9E%E5%BC%BA%E5%8F%8AVDMP%E5%92%8CVFMP%E9%80%80%E5%87%BA-2025-06-25-2525cef0ccb279d19801559ccda52f05.pdf

### 1.3 Mastercard ECM / HECM / EFM
- **ECM：** 拒付率 ≥1.5% 且 ≥100 笔。
- **HECM：** 拒付率 ≥3% 且 ≥300 笔。
- **分母**为上月成功交易。需要**连续 3 个月**低于阈值才能退出。
- **收单行逾期提交整改报告：** 前 15 天每天 $500，之后每天 $1000。
- **EFM：** 欺诈拒付 ≥$50k、欺诈率 ≥0.5%、交易 ≥1000 笔，且 3DS 占比低。
- **罚款阶梯（第三方 JPMorgan/Braintree 资料）：** 第 2 个月 $1k，第 4–6 个月 $5k/$10k，最高 $100k/$200k。
- 来源：
  - https://support.oceanpayment.com/docs/payment-faq/info-update/mastercard-chargeback-assessment-criteria/
  - https://support.oceanpayment.com/en/assets/files/attachment-06-d40095ba91e39936cbac07855d5de4c7.pdf

### 1.4 Visa MERP（适用于亚太收单，即 HK/SG 通道）
- 2026-04 开始试运行，**2026-10 起正式执行并罚款**。
- 按 URL descriptor 监控，**没有固定阈值**。
- 商户需在 10 个工作日内回应。未回应可能导致：10.5 欺诈拒付、罚款、终止合作、被列入 VMSS。
- https://support.oceanpayment.com/docs/payment-faq/common-questions/understanding-visa-merp/

### 1.5 保证金、冻结与结算（官方）
- **保证金：** 已结算订单会按滚动保证金、固定保证金或押金扣留，结算单上有「保证金」一栏。比例和周期看合同【未验证】。
- **结算条件：** 部分结算模式要求「审单结算 + 上传单号」，即订单要上传物流单号并显示妥投才会结算。
- **调单冻结：** 调单会冻结对应资金；如果没有升级为拒付，一般在交易后 180 天释放。
- **Klarna：** 2024-01-01 起，宽限期订单冻结 120 天。
- **解约：** 最后一笔交易后至少 180 天才做最终结算。
- **拒付处理费：** 无论申诉成功与否，钱海都会代银行收取拒付处理费。
- **申诉材料：** 含个人信息（PII）而未打码时，Visa 罚 €250、MC 罚 €200（技术违规费）。

---

## 二、预警产品

| 产品 | 钱海是否提供 | 要点 |
|---|---|---|
| **Visa RDR** | ✅ ODPM 拒付类型里有「RDR（拒付警报交易）」和「第三方RDR」 | 按规则自动退款；**不计入 VAMP 的 TC15**；RDR 订单不能申诉 |
| **Ethoca（MC）** | ✅ ODPM 拒付类型里有 Ethoca | 在数据分析中与实际拒付分开统计 |
| **Verifi CDRN** | ❓ 钱海文档中没有找到【未验证】 | 可以用第三方工具接入 |
| **Klarna CT** | ✅ | 单独计费 |

- **费用：**
  - 对账下载里有单独的「RDR/Ethoca Service」和「Klarna CT」费用汇总，说明这些是**收费服务**。
  - **单价没有公开【未验证】。**
  - 参考价：chargeback.io 每条 Ethoca 警报 $29，每条 RDR/CDRN 警报 $15。
- **第三方工具：** Shopify 应用 chargeback.io 标明「Works with Oceanpayment」。https://apps.shopify.com/chargeback-io
- **是否计入拒付率：** ODPM 的 VAMP 率只统计「实际拒付」。由此推断 RDR/Ethoca 不计入钱海自算的拒付率，但钱海合同中的超标考核口径【未验证】。
- 来源：https://support.oceanpayment.com/docs/odpm-guide/section-guide/digital-platform-guide-exception-transaction-management/

### 2.1 High Fraud Risk Alert（高欺诈风险警报通知）
- **这是钱海自己的交易后扫描，不是卡组织的警报。**
- **扫描频率：** 每小时一次（另一份手册写的是每天 8:00、17:00、20:00），扫描范围是 720 小时的数据。
- **通知范围：** 近 168 小时内成功或预授权待处理的交易，且未退款、未拒付、未标记欺诈。每笔订单只通知一次。
- **分类：**
  - 高风险：命中黑名单，或一人使用多张卡。
  - 警告：订单金额 ≥$900，或命中自定义规则。
- **处理方式：** 通过邮件通知。预授权交易可以设置自动 void/capture 规则，也可以直接退款。
- 来源：
  - https://support.oceanpayment.com/docs/odpm-guide/section-guide/high-fraud-risk-alert-manual/
  - https://support.oceanpayment.com/en/docs/odpm-guide/section-guide/high-fraud-risk-alert-manual/

### 2.2 欺诈通知（TC40/SAFE）与「退款能否避免计数」
- 钱海提示：收到欺诈通知后不及时退款，拒付概率超过 88%（另一处写 85%），建议「接受退款」。
- **主动退款可以避免拒付（TC15），但 TC40 欺诈记录仍会计入 VAMP。** 这是根据 VAMP 定义推导的；钱海只说明了 CE3.0 申诉成功的情况可以豁免。
- **能避免拒付计数的方式：**
  - RDR 自动解决的拒付不计入 TC15。
  - 收到警报后、拒付发生前退款，不会产生 TC15。
- **拒付撤销：** 15 天内可申请，最多 2 次，5 个工作日内出结果。
  - https://support.oceanpayment.com/en/docs/odpm-guide/section-guide/chargeback-recall-verification-guide/
- **申诉结果：** 申诉成功的结果在月底更新，时间在回复截止日后 120 天内。

---

## 三、程序化获取争议数据

### 3.1 Webhook（业务订单通知）
- **方式：** 以 XML POST 推送到交易请求里传入的 `noticeUrl`。
- **`notice_type` 取值：** `refund`、`partialRefund`、`chargeBack`、`re-presentment`、`retrieval`、`reversal-retrieval`、`fraud`、`ARN`、`highRisk`。
- **主要字段：** `push_status`（0/1/2）、`push_details`、`payment_cpdTime`、`payment_id`、`order_number`。
- **签名：** SHA256(account + terminal + order_number + payment_id + refund_number + push_id + push_status + push_details + secureCode)。
- **响应要求：** 必须原样返回 `receive-ok`。
- **重试：** 共 5 次，分别为立即、+10 分钟、+30 分钟、+60 分钟、+24 小时。
- **网络要求：** 只支持 80/443 端口，不要经过 CDN。
- **出口 IP 白名单：** 153.254.110.82、218.213.69.2、52.77.42.94、52.220.14.99、183.47.51.150、47.76.241.251、203.131.246.62。
- **RDR/Ethoca 警报是否单独推送：没有找到相关文档【未验证】。**
- 来源：
  - https://dev.oceanpayment.com/en/docs/webhook/payments/orders
  - https://dev.oceanpayment.com/en/docs/webhook/payments/introduction/

### 3.2 API
所有接口都需要把服务器 IP 加入白名单。请求为 form-urlencoded，响应为 XML。
- **`/service/BusinessOrdersList`（异常订单列表）**
  - 参数：`order_beginDate`、`order_endDate`、`date_type`（0 = 审核时间，1 = 交易时间，2 = 异常时间）、`pages`、`count`（10/50/100）。
  - 返回类型：退款、部分退款、拒付、再陈述、调单、调单撤销、欺诈。
- **订单状态查询**
  - 返回 `chargeBack_status`、`chargeBackList`、`refund_status`、`refundList`。
  - 每次最多查询 100 笔。
- **退款：** `/service/applyRefund`、`/service/queryRefund`。
- **争议管理 REST（Token 鉴权）**
  - `/dispute-api/v1/dispute/list`
  - `/dispute-api/v1/dispute/{id}`
  - `/dispute-api/v1/dispute/{id}/update`
  - `/files-api/v1/file/upload`
  - 看起来主要用于 Klarna，**是否支持卡类争议【未验证】**。
- 来源：
  - https://dev.oceanpayment.com/docs/orders/business-orders
  - https://dev.oceanpayment.com/docs/orders/parameter
  - https://dev.oceanpayment.com/docs/orders/dispute-management/get-start

### 3.3 SFTP / CSV
- **服务器：** `sftp.oceanpayment.com`，账号需要申请开通。
- **每日文件：**
  - `TRANSACTIONS_DETAILS_yyyyMMdd.csv`（10:00）
  - `SETTLEMENT_DETAILS`（07:00）
  - `RESERVE_DETAILS`
- **月度文件：** `TRANSACTIONS_REPORT`。
- **ODPM 后台导出：** https://odpm.oceanpayment.com
  - 拒付、欺诈、调单、高风险列表都可以导出；交易明细（含拒付类型）可下载 Excel/CSV。
  - 数据分析共 25 个报表维度，包括 VAMP 和超标拒付处理费。
- 来源：https://dev.oceanpayment.com/docs/report/introduction 、https://dev.oceanpayment.com/docs/report/info

---

## 四、Shopify 集成

- **支付模式：**
  - 提供直连和跳转两种模式；同一店铺只能安装一个直连信用卡网关。
  - **不支持多币种结账**（只有 Shopify Payments 和 Adyen 支持）。
  - 默认自动扣款；需要手动 capture 要联系钱海开通。
  - https://dev.oceanpayment.com/docs/saas/payment-installation/
  - https://dev.oceanpayment.com/docs/saas/faq/
- **退款同步：**
  - Shopify 后台发起的退款 → 会同步到钱海（官方说明）。
  - ODPM 后台发起的退款 → 是否回写到 Shopify 订单没有找到说明【未验证，大概率不会】。
- **拒付同步：**
  - 没有找到拒付会回写到 Shopify 订单的说明【未验证，大概率不会】。
  - 钱海不是 Shopify Payments，所以 Shopify Disputes API 不适用。
  - 需要自己通过 Webhook/API 拉取拒付数据，再给 Shopify 订单打标签。
- **Oceanpayment Connect 应用：**
  - 把 Shopify 的物流单号同步到钱海。这关系到「审单结算」能否结算，**强烈建议安装**。
  - 另外支持订单查询、Logo 和页面管理。
  - https://apps.shopify.com/oceanpayment-order-management-1
  - https://dev.oceanpayment.com/docs/saas/order-management/
- **账单描述符（Billing descriptor）：**
  - 文档中没有商户自助设置描述符的功能。
  - 描述符和 ODPM「网站管理」里报备的网站/URL 及收单通道绑定；MERP 也按 URL descriptor 监控。
  - **修改需要联系钱海【未验证】。**

---

## 五、行动建议
1. **向客户经理书面确认：** 合同里的拒付率阈值、超标费率、保证金比例和周期、RDR/Ethoca 单价，以及警报是否有 Webhook 推送。
2. **开通 RDR 和 Ethoca**，以降低 VAMP 的 TC15 和 MC 拒付计数；收到 TC40 欺诈通知后立即退款。
3. **自建监控：** 用 `noticeUrl` Webhook 和每日 SFTP 文件，按 VAMP（Visa 1.5%）和 MC ECM（1.5% / 100 笔，分母为上月交易）两套口径自算拒付率，预警线建议设为 **0.9%**。
4. **安装 Oceanpayment Connect 同步物流单号**，避免结算延迟。
5. **确认描述符**和网站报备一致且容易识别，减少「不认识这笔交易」类拒付；同时关注 HK/SG 通道的 MERP 合规。

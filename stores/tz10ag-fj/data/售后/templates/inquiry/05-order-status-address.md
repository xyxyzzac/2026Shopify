# 05 · 订单状态 / 改地址 / 取消（Order status, address change, cancellation）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.1 · 2026-11-29（处理时间 3 → **2 个工作日**，董事长 2026-11-29）
> 适用场景：客户问"我的订单到哪了 / 改地址 / 想取消"
> 依据页面：`/policies/shipping-policy`（处理 **2 个工作日**、tracking）＋ /pages/return-policy §1（发货前可取消）
> 本模板不新增任何政策页以外的承诺。

## 1. 适用 / 不适用

- 适用：查订单状态、还没收到跟踪号、改地址、发货前取消
- 不适用：已发货后要求改地址（页面不支持改已发订单地址，需要老板定处理方式）、丢件索赔 → 升级
- ⚠️ 本店目前 0 单，且**没有接订单查询系统**：模板里的订单信息必须人工到 Shopify 后台查，不能编

## 2. 英文正文（A：查状态）

**Subject:** Re: Your Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for your message. To check your order and give you a precise answer, could you reply with:

- your order number,
- the email address you used at checkout.

Here is how our orders work: orders are processed within 2 business days after payment is confirmed, and once your order has been dispatched we send you an email with a tracking number. You can also track your package on the carrier's website.

If you already have a tracking number and it has not updated, please reply with the order number and we will help track it.

Best regards,
{{agent_name}}
Glomyx Support
~~~

### B：发货前取消

**Subject:** Re: Cancellation request — Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for reaching out.

You can cancel your order for a full refund (including any shipping paid) at any time before it is shipped. To cancel, reply to this email with your order number {{order_number}} and confirm that you would like to cancel.

Once a cancellation is approved, we refund you within 5–7 business days, and your bank may take an additional 3–5 business days to post the refund to your account. Refunds are issued to the original payment method.

Best regards,
{{agent_name}}
Glomyx Support
~~~

### C：改地址（仅发货前，措辞不外推）

**Subject:** Re: Address change — Glomyx order {{order_number}}

~~~
Hi {{customer_name}},

Thanks for your message. Please reply with your order number {{order_number}} and the full corrected delivery address as soon as possible.

If your order has not been dispatched yet, we will check what we can do. Orders are processed within 2 business days after payment is confirmed, so the sooner you reply, the better the chance we can help before dispatch.

Best regards,
{{agent_name}}
Glomyx Support
~~~

## 3. 依据对照

| 英文承诺 | 政策页原句 |
|---|---|
| 2 个工作日处理 | /pages/shipping-delivery §2："Orders are processed within 2 business days after payment is confirmed." |
| 发货后邮件给 tracking | 同上 §2 + §5 |
| 发货前取消全额退款（含运费） | /pages/return-policy §1："You can cancel your order for a full refund (including any shipping paid) at any time before it is shipped." |
| 取消后退款 5–7 + 银行 3–5 | /pages/return-policy §1："Approved cancellations are refunded within 5–7 business days after approval; your bank may take an additional 3–5 business days to post the refund." |
| 原路退回 | /pages/return-policy §6："Refunds are issued to the original payment method." |

## 4. 不能说的话 / 待确认

- ❌ 不承诺"一定能改地址"——页面未写改地址政策；C 版只写"未发货会看看能做什么"，**[待老板确认] 是否受理改地址**
- ❌ 不承诺发货后改地址（已交接承运商，一般改不了）——遇到就直接升级老板
- ❌ 不编订单状态/物流轨迹（没查后台就不说"已发货"）
- ❌ 不承诺"加急处理""优先发货"——页面无此服务
- ⚠️ 客户已提交取消但订单已发货 → 按退货流程（走 03），不要在邮件里说"能取消"

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | — |
| {{order_number}} | 是 | 没有就先要（A 版就是用来要的） |
| {{agent_name}} | 是 | 署名：白班 `Emma`（08:00–20:00 CST）/ 夜班 `Lucas`（20:00–08:00 CST）；同一线程不换人 |
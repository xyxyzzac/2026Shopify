# 02 · 尺码推荐（Size Recommendation）

> 适用店铺：wardrobeclear.com（英文回复）
> 版本：v1.0 · 2026-11-12
> 适用场景：客户问"我该选哪个码 / 尺码偏大偏小 / 身高体重选什么码"
> 依据：产品事实库尺码数据 + 政策页
> 铁律：**没有经过确认的尺码数据，不得给具体数字/具体码推荐；必须写 [待补]。**

## 1. 当前事实状态（重要）

- 产品事实库所有商品文件的「尺码表（cm/in + 测量方法）」目前均为 **待老板补充**（自动生成事实文件的状态）。
- 产品事实库/_尺码表-男装裤装.md 为**草稿、未上线、未经工厂确认**，文件本身写明：不得引用为 official size chart / true to size，不得直接给客户具体数值。
- 因此：**默认使用下方 A 版（待补版）英文正文，不给具体码数。** 只有老板/工厂确认某商品尺码表后，才可切换到 B 版并填入已确认数值。

## 2. 英文正文

### A 版（默认：无确认尺码数据 → 待补，不推荐具体码）

**Subject:** Re: Size advice for your WardrobeClear order

~~~
Hi {{customer_name}},

Thanks for your message. We want to help you choose the right size, but we do not yet have a confirmed size chart for this item, so we cannot give you an exact size recommendation yet. [待补]

To help our team check for you, could you please share:
- your height and weight;
- your usual size in similar clothing;
- (optional) chest / waist / hip measurements in cm or inches.

We will reply within 1 business day with the next step. If the size turns out not to be right, eligible items can be returned within 30 days under our Return & Refund Policy:
https://wardrobeclear.com/pages/return-policy

Best regards,
WardrobeClear Support Team
~~~

### B 版（仅当该商品已有老板/工厂确认的尺码表后使用）

**Subject:** Re: Size advice for your WardrobeClear order

~~~
Hi {{customer_name}},

Thanks for your message. Based on the measurements you shared and the confirmed size chart for {{item_name}}, we recommend: {{confirmed_size_chart_note}}.

If you would like more detail, please reply and we will be happy to help.

Best regards,
WardrobeClear Support Team
~~~

## 3. 中文注释（依据对照）

| 英文内容 | 依据 |
|---|---|
| 「no confirmed size chart... [待补]」 | 产品事实库各商品文件「尺码表（cm/in + 测量方法）：待老板补充」；_尺码表-男装裤装.md 状态「草稿 · 未上线 · 未经工厂确认」且禁止引用为 official size chart |
| 「We will reply within 1 business day」 | /pages/contact-us#response-time：「We reply within 1 business day, Monday to Friday.」 |
| 30 天可退（尺码不合适可退） | /pages/return-policy#return-window：「You can request a return and refund within **30 days** of receiving your order.」；#return-eligibility（未使用/未穿/原包装/吊牌/订单号） |
| 退货流程链接 | /pages/return-policy#how-to-start-a-return |

## 4. 不能说的话 / 待确认

- **禁止**给具体码数/具体 cm 数值（当前无确认数据）；禁止说 "true to size" / "runs small" / "standard fit"（事实库明确禁止）。
- **禁止**把 _尺码表-男装裤装.md 的推算值当官方数据发给客户。
- **换货**：政策页只写退货退款，**未写换货** → 不要在邮件里承诺"换码/换货"；如客户要换码，按退货退款流程处理或 [待老板确认]。
- [待老板确认] 尺码数据上线时间 / 工厂实际成衣尺寸；确认后由运营更新事实库并启用 B 版。
- [待老板确认] 回复中是否要附产品页尺码图（当前详情页未上线尺码数值）。

## 5. 变量

| 变量 | 含义 |
|---|---|
| {{customer_name}} | 客户名 |
| {{item_name}} | 商品名（订单行项目） |
| {{confirmed_size_chart_note}} | 仅 B 版使用：老板/工厂确认后的尺码结论 |

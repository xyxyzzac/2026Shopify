# 02 · 产品规格 / 尺寸询问（Size & spec inquiry）

> 适用店铺：glomyx.com（英文回复）｜版本：v1.0 · 2026-11-12
> 适用场景：客户问尺寸 / 容量 / 材质 / 功率 / 是否适配 / 几件装
> ⚠️ 本店是**普货/LED**，不是服装：没有"尺码表"，问的通常是商品实际尺寸或参数
> ⚠️ **本店产品事实库目前只有 `产品事实库/_全局事实.md`，没有单品事实文件** → 任何具体尺寸/材质/功率一律**不能凭图臆测**，必须先向 ops 要事实或让客户看商品页

## 1. 适用 / 不适用

- 适用：客户问"这个多高 / 多少厘米 / 什么材质 / 能不能用在 XX"
- 不适用：客户投诉"实物和图片不符" → 走 03（货不对板按退货/退款处理）；尺寸不合想退 → 走 03

## 2. 英文正文（先回问，不报数字）

**Subject:** Re: Product details for your Glomyx enquiry

~~~
Hi {{customer_name}},

Thanks for your message.

To make sure we give you accurate information, could you confirm which product you are asking about? A link to the product page, or the exact product name, is enough.

If your question is about a specific measurement, please tell us which one you need (for example height, width, length or weight), and we will come back to you with the details by email.

You can also find the product description and any listed specifications on the product page itself:
{{product_url}}

We usually reply within 1–2 business days (Monday to Friday).

Best regards,
{{agent_name}}
Glomyx Support
~~~

## 3. 依据对照

| 英文表述 | 依据 |
|---|---|
| 回复时效 1–2 个工作日 | /pages/contact-us："We usually reply within 1–2 business days (Monday to Friday)." |
| 商品页有描述/规格 | 商品页（product page）为唯一商品信息来源；**不得引用外部参数** |
| 不报具体数字 | 本店无单品事实库文件（`产品事实库/` 只有 _全局事实.md）→ 报数字即无依据 |

## 4. 不能说的话 / 待确认

- ❌ 不凭商品图/标题猜尺寸、材质、功率、适配性——**没有事实库依据就是编**
- ❌ 不写"符合 CE/ROHS/UKCA/欧盟标准"——页面与事实库均未验证（GPSR/CE 是这家店的合规缺口，见 _全局事实 待确认）
- ❌ 不承诺"支持定制/刻字"——页面只写定制/个性化商品不适用撤回权，不等于支持定制
- ⚠️ 若客户要的参数在商品页也没有 → 升级 ops 补事实库，回复客户"we are confirming with our team"（[待老板确认] 是否允许这样回）

## 5. 变量

| 变量 | 必填 | 说明 |
|---|---|---|
| {{customer_name}} | 否 | — |
| {{product_url}} | 视情况 | 客户已给商品链接就填；没给就删掉这一段 |
| {{agent_name}} | 是 | 署名：白班 `Emma`（08:00–20:00 CST）/ 夜班 `Lucas`（20:00–08:00 CST）；同一线程不换人 |
# Terms of Service · 4 处替换片段

> 用法：Shopify 后台 → Content → Pages → `Terms of Service` → 用「显示 HTML」编辑，按下方「原文 → 改后」逐段替换。其余段落不动。
> 为什么只改 4 处：其余条款（§2 资格、§3 账号、§7–§12）与当前实际经营没有冲突。

---

## T1 · §1 Introduction：法务主体空白

**原文**

```
These Terms of Service are entered into between you and (“Company”), doing business under the brand name “wardrobeclear”.
```

**改后**（如老板给了注册全称，把 `WardrobeClear` 换成完整法定名称；**不要带方括号上线**）

```
These Terms of Service are entered into between you and WardrobeClear ("we", "us", "our"), doing business under the brand name "wardrobeclear".
```

---

## T2 · §4 Payment：承诺了没有的支付方式

**原文**

```
We accept a variety of payment methods, including credit/debit cards, PayPal, and other available payment systems. By placing an order, you authorize us to charge your selected payment method for the total purchase amount, including taxes and shipping fees.
```

**改后**

```
The payment methods available to you are shown at checkout. By placing an order, you authorize us to charge your selected payment method for the total amount shown at checkout, including taxes and shipping fees.
```

> 背景：实际只有 Oceanpayment，PayPal 未开通；页脚还挂着 PayPal 图标（见执行清单第 6 步）。

---

## T3 · §4 Pricing：币种写全，避免误读

**原文**

```
All prices on our website are listed in USD, and include applicable taxes unless otherwise stated. Shipping costs will be calculated during checkout.
```

**改后**

```
All prices on our website are listed in US dollars (USD), and include applicable duties and taxes unless otherwise stated. Shipping costs are calculated at checkout.
```

> 说明：`shop.taxesIncluded=true`，所以「含税」这句是成立的，不要改成「税费另计」。

---

## T4 · §6 Returns and Refunds：仍要求客户承担退回运费

**原文**

```
Refer to our Return Policy for details on conditions for returns and refunds. Refunds will be processed to the original payment method, and you are responsible for return shipping unless the return is due to a defect or error on our part.
```

**改后**

```
Refer to our Refund Policy for details on how refunds work. We do not require you to ship anything back, and we do not charge return shipping. Approved refunds are processed to the original payment method within 5–7 business days, plus 3–5 business days for your bank to post the credit.
```

> 依据：老板 2026-11-09 定稿 D20「取消所有退货的说辞」。原文与 D20 正面冲突，客户一引用就能证明我们前后矛盾。

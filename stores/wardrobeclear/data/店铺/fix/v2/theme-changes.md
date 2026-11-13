# 主题改动 · 5 处（USD 口径定稿版）

> 目标主题：**副本人 `fix-2026-11-09` #189961601257**（未发布）。线上是 `fix-2026-11-08` #189955801321。
> 规则：只改副本 → 预览 → **老板点发布**（AGENTS.md 安全红线）。改完线上报告里搜索的 5 个旧串必须命中 0。

---

## 1. 公告栏 block 1（退货 → 退款）

- **文件**：`sections/header-group.json`
- **字段**：`sections.announcement_bar_eyVba7.blocks.announcement_6cA3VC.settings.text`
- **现值**：`Hassle-free returns. 30-day postage paid returns`（2026-11-08 快照）／线上已是 `Hassle-free returns within 30 days`
- **改为**：

```
&nbsp;Hassle-free refunds within 30 days
```

- **理由**：D20 取消退货，页面上不能再说 `returns`；`refunds` 与政策页一致。

---

## 2. 公告栏 block 2（Express 从不免邮）

- **字段**：`sections.announcement_bar_eyVba7.blocks.announcement_9LAmMD.settings.text`
- **现值**：`&nbsp;Enjoy Free Express Shipping on orders over $30`
- **改为**：

```
&nbsp;Free standard shipping over $30 to US, CA, UK &amp; EU
```

- **理由**：老板定的是 Standard 满 $30 免、Express 25 不免。写 Express 免邮 = 客户结账看到 $25 直接判「骗人」。带上国家范围是为了避开新加坡 $110 门槛的差异。

---

## 3. 首页图标条（$30 那句）

- **文件**：`templates/index.json`
- **字段**：`sections.icon_box_dcE8bR.blocks.text_bHiXMW.settings.text`
- **现值**：`<p>Free shipping over order $30</p>`
- **改为**：

```
<p>Free standard shipping over $30</p>
```

- **理由**：`Free shipping` 会被理解成「所有运费免」，实际 Express 不免。

---

## 4. PDP 免邮进度条（$59 门槛）

- **文件**：`templates/product.json`
- **字段**：`sections.<产品组>.blocks.custom_liquid_WpKrUN.settings.liquid`
- **现值**：`{% assign free_shipping_threshold = 5900 %}` + 文案 `Free shipping on orders over $59!`
- **改为**（整段 custom_liquid）：

```liquid
<div class="hdt-product-info__item" data-type="custom_liquid">
  <div class="shipping-container">
    {% assign free_shipping_threshold = 3000 %}
    {% assign amount_remaining = free_shipping_threshold | minus: cart.total_price %}
    {% assign progress_percentage = cart.total_price | times: 100.0 | divided_by: free_shipping_threshold | at_most: 100 %}

    <div class="progress-bar">
      <div class="progress-fill" style="width: {{ progress_percentage }}%;">
        <span class="progress-text">
          {% if amount_remaining > 0 %}
            {{ amount_remaining | money }} away from free standard shipping
          {% else %}
            You've unlocked free standard shipping!
          {% endif %}
        </span>
      </div>
    </div>

    {% if amount_remaining <= 0 %}
      <div class="shipping-message eligible">
        You've qualified for free standard shipping.
      </div>
    {% else %}
      <div class="shipping-message not-eligible">
        Free standard shipping on orders over $30!
      </div>
    {% endif %}
  </div>
</div>
```

- **理由**：`5900` 是 $59，后台任何地方都没有这个门槛，纯模板残留，会把客户往多买推；真实门槛 $30.00 = `3000`。
- **注意**：新加坡门槛是 $110，进度条对小部分 SG 访客仍不准（SG 基本无流量，不为此加判断逻辑）。

---

## 5. PDP 配送/退货说明块（关税句与 DDP 正面冲突）

- **文件**：`templates/product.json`
- **字段**：
  - `sections.<产品组>.blocks.delivery_return_jwgTaG.settings.content_devivery`
  - `sections.<产品组>.blocks.delivery_return_jwgTaG.settings.content_return`
- **现值**：
  - `content_devivery`: `<p>Estimate delivery times:<strong> 12-26 days</strong> (International),<strong> 3-6 days</strong> (United States).</p>`
  - `content_return`: `<p>Return within <strong>30 days</strong> of purchase. Duties & taxes are non-refundable.</p>`
- **改为**：
  - `content_devivery`:

```
<p>Estimated delivery: <strong>10–17 business days</strong> (US), <strong>12–20</strong> (Canada), <strong>8–12</strong> (UK), <strong>9–17</strong> (EU).</p>
```

  - `content_return`:

```
<p>Refund within <strong>30 days</strong> of delivery — no need to ship anything back. Duties and import taxes are covered by us.</p>
```

- **理由**：`Duties & taxes are non-refundable` 与 Shipping Policy「关税我们付、可按结账价退」正面矛盾，且这块在 PDP 上**线上直接可见**（没有 `disabled` 字段且在 `block_order` 里）。旧的 `12-26 / 3-6` 天与全局事实（美国 10–17 个工作日、欧盟 8–17）也不一致。

---

## 发布后回查（必须命中 0）

```
Enjoy Free Express Shipping
Free shipping over order $30
free_shipping_threshold = 5900
Duties & taxes are non-refundable
12-26 days
Hassle-free returns
```

---

## 执行方式

- 有 CLI（`tools\cli` 已装）：`theme pull` → 改这 5 处 → `theme push --theme 189961601257`（**不发布**）→ 给预览链接。
- 无 CLI：后台 → Online Store → Themes → `fix-2026-11-09` → Customize，按上面 5 条逐个改，Save 后 Preview。

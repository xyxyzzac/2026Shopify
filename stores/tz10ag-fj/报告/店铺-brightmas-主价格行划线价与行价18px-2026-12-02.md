# Glomyx brightmas 商品页：主价格行划线价根因 + 「多买一件」行价 18px

- 执行：运营，2026-12-02 01:5x–02:1x
- 范围：只写未发布副本 `189225238616`（`gmx-brightmas-1to1-2026-12-01`）的 `templates/product.1to1.json` 一个文件
- 未做：未推 MAIN、未整本发布、未改价格数据、未改折扣、合计行与行内划线价未动（合计/行内划线价是上一轮已上线的）

## 结论摘要

| 项 | 状态 | 一句话 |
|---|---|---|
| A 行价 18px | ✅ 已写入副本并回读 | `.p-now` 由继承 14px 改为显式 18px，1440/390 实测 18px、不换行、两价不重叠 |
| B 主价格行划线价（EU 访客） | ⚠️ 主题改不了 | 不是 CSS/JS 问题：Shopify 对 EEA 访客在服务端就不下发 `compare_at_price`（Liquid 与 `.js` 都是 null），开关在后台 Markets 里，API 无此字段 |
| MAIN | 未动 | `189172285528` 仍 51,341 字节、sha `0e12df3f682363cd`、行价 14px |

## A｜「多买一件」框行价 14px → 18px

源页 kavloxel 的 `.bundle-product-item-price` 是 `font-size:18px`，我方这块一直是 14px（上一轮只把划线价照源页做成 12px）。

改了两处（都在 `custom_liquid_bundle` 块的 `<style>` 里，锚点各命中 1 次）：

```
- .gmx-bundle-price{display:flex;align-items:center;justify-content:flex-end;font-size:14px;
+ .gmx-bundle-price{display:flex;align-items:center;justify-content:flex-end;font-size:18px;
- .gmx-bundle-price .p-now{margin-right:6px}
+ .gmx-bundle-price .p-now{font-size:18px;margin-right:6px}
```

整块视觉没动：标题 16px、选项按钮 11px、合计行 14px、划线价 12px 全部原样。**建议**：源页整块是 18px（标题与选项也更大），要不要连着放大整块，等 CEO/董事长定，我没擅自动。

### 回读（Admin GraphQL，`themeFilesUpsert` + 2.5 秒后重读）

```
BEFORE size=51341 sha=0e12df3f682363cd byteLen=51341
anchor counts a1=1 a2=1
NEXT size=51356 delta=15
UPSERT {"upsertedThemeFiles":[{"filename":"templates/product.1to1.json","size":"51356"}],"userErrors":[]}
AFTER size=51356 sha=1d9a9696b670e690 exactEqual=true fs18=true pnow18=true patchCount=1
```

两个主题对照（证明 MAIN 没被碰）：

```
MAIN 189172285528 name="gmx-fontsize-fix-2026-11-30" role=MAIN size=51341 bytes=51341 sha=0e12df3f682363cd rowPrice18=false rowPrice14=true
COPY 189225238616 name="gmx-brightmas-1to1-2026-12-01" role=UNPUBLISHED size=51356 bytes=51356 sha=1d9a9696b670e690 rowPrice18=true rowPrice14=false
```

文件级校验（本机字节数 + sha256 前 16 位）：

```
tpl-before-18px.json  bytes=51341 sha16=0e12df3f682363cd
tpl-after-18px.json   bytes=51356 sha16=1d9a9696b670e690
tpl-readback-18px.json bytes=51356 sha16=1d9a9696b670e690
```

（第一次写用的是「整份 JSON 重新序列化」，字节数掉到 50,993、回读 `exactEqual=false`；改成在原始文本上做两处字符串替换后，回读 `exactEqual=true`、delta 正好 +15 字节。）

### 字号与包围盒（3 次采样，取稳定值）

1440（样本 2、3 一致；样本 1 是懒加载时序，`scrollW` 1544 属已知假阳性）：

| 行 | 行价 rect [x1,y1,x2,y2] | 划线价 rect | x 间距 | y 重叠 | 行价字号 |
|---|---|---|---|---|---|
| 1 | 1284 / 793.7 / 1342.8 / 824.3 | 1348.8 / 799.4 / 1390 / 818.6 | 6.0 | 19.2 | 18px |
| 2 | 1284 / 887.8 / 1342.8 / 918.4 | 1348.8 / 893.5 / 1390 / 912.7 | 6.0 | 19.2 | 18px |

390（3 次采样完全一致，`scrollW 390 == innerW 390`）：

| 行 | 行价 rect | 划线价 rect | x 间距 | y 重叠 | 行价字号 |
|---|---|---|---|---|---|
| 1 | 74 / 1373.6 / 132.8 / 1403.3 | 138.8 / 1378.8 / 180 / 1398 | 6.0 | 19.2 | 18px |
| 2 | 74 / 1529.1 / 132.8 / 1558.8 | 138.8 / 1534.4 / 180 / 1553.6 | 6.0 | 19.2 | 18px |

行价行高（1440）21 → 30.6px（18px × line-height 1.7），单行未换行；`x 不相交、y 相交`两条都满足。

### 截图

| 文件（`stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/`） | 尺寸 |
|---|---|
| `before2-bundle-1440.png` | 654×404（行价 14px） |
| `after3-bundle-1440.png` | 639×400（行价 18px） |
| `before2-bundle-390.png` | 374×538（行价 14px） |
| `after3-bundle-390.png` | 358×536（行价 18px） |

## B｜主价格行划线价对欧盟访客不显示

### 根因（一句）

**Shopify 对 EEA 访客在服务端就把 `compare_at_price` 抹成 null**（后台 Markets 里「Hide compare-at price」默认开启），所以我们的 `custom_liquid_priceLine` 首帧 `{% unless v.compare_at_price > v.price %}` 直接渲染成 `display:none`，JS 再读 `/products/*.js` 也拿到 `null`，继续隐藏——不是 CSS 写死隐藏、不是 `wasFor()` 通配键那类 JS bug。

### 分层证据（同一套模板、同一 URL，只改国家上下文）

| 上下文 | 变体 | 售价 | 划线价 | `.gmx-was` display |
|---|---|---|---|---|
| AT（EEA，默认访客） | 1 Metres (S) | €29,99 | （空） | none |
| GB | 1 Metres (S) | €29,99 | **€99,00** | block |
| AT | 2 Metres (M) | €35,99 | （空） | none |
| GB | 2 Metres (M) | €35,99 | **€119,00** | block |
| AT | 3 Metres (L) | €39,99 | （空） | none |
| GB | 3 Metres (L) | €39,99 | **€129,00** | block |
| AT | 4 Metres (XL) | €45,99 | （空） | none |
| GB | 4 Metres (XL) | €45,99 | **€139,00** | block |

服务端渲染的 HTML（AT 首帧）：

```html
<div class="gmx-price" style="display:flex;align-items:baseline;gap:12px;margin:8px 0 16px;white-space:nowrap">
  <span class="gmx-now" style="font-size:26px;font-weight:700;letter-spacing:-.2px;color:#141414">€29,99</span>
  <span class="gmx-was" style="font-size:18px;color:#9a9a9a;text-decoration:line-through;display:none"></span>
</div>
```

`/products/brightmas-smart-balcony-lights.js` 同一时刻返回：

```
AT: [{"id":68123671887960,"title":"1 Metres (S)","price":2999,"compare_at_price":null}, … 四条全 null]
GB: [{…"compare_at_price":9900},{…11900},{…12900},{…13900}]
```

Admin 侧是有的、也确实是 99/119/129/139（上一轮改价时回读过）。所以问题不在数据、不在模板，在平台按市场屏蔽。

### 为什么主题里改不出来

- Admin GraphQL 全量 introspection 里没有这个开关：`Market` 的字段只有 `assignedCustomization, catalogs, catalogsCount, conditions, createdAt, currencySettings, handle, id, metafield, metafields, name, priceInclusions, status, type, webPresences`；`Shop` 的字段里也没有；只有 `ProductVariant.compareAtPrice`（后台看得到、前台拿不到）和 `PriceListAdjustmentSettings.compareAtMode`（目录价调整用）。
- 主题里能拿到的所有划线价入口（Liquid `variant.compare_at_price`、`/products/*.js`）在 EEA 上下文都是 null；`ProductVariantContextualPricing.compareAtPrice` 也只服务 Admin。
- 因此只能用下面两条路之一，都超出「只改主题」的范围。

### 两条可选修法（都需批准，我没做）

1. **关掉平台的 EEA 屏蔽（推荐，零代码）**
   后台 → Markets → 选包含 EEA 国家的市场（我们只有 `International`，含 AT 等 30 国，`primary=true`）→ **More Settings** → **Compare-at price** → 取消勾选 **Hide compare-at** → Save。
   依据：Shopify 帮助中心《European Price Indication Directive》「Use international sales tools to control compare-at prices」一节。
   效果：开关一关，我们的模板不需要改，四个档会分别显示 €99,00 / €119,00 / €129,00 / €139,00（GB 上下文已经证明代码是对的）。
   代价：这是 Omnibus 价格指示指令相关的合规开关，等于对 EEA 访客展示「原价」，按群规则只上报、等董事长批准，我不自行操作（也点不了，API 没这个字段）。
2. **用 metafield 兜底**（不想动全局开关时）：给 4 个变体各写一个 `custom.compare_at_price`，模板在 `variant.compare_at_price` 为空时读它。
   代价：要写商品数据（需批准）+ 以后每次改价要同步维护 + 本质仍是绕过平台默认的 EEA 屏蔽。

## 附带发现（未修，只报告）

副本页 1440 宽度下，**3 次采样里有 1 次**出现横向溢出：`scrollW 1544`、`scrollX 104`，越界元素是一张 1536px 宽的图片（`brightmas-smart-balcony-lights-pos3.png` 等，在相册滑块容器里瞬时未被裁切）。另外 2 次采样 `scrollW 1440 / scrollX 0`；线上 MAIN 同页 1 次采样为 0。判定为懒加载/滑块布局时序问题，与本轮只改字号无关，未动。若要彻底修，得给这些图加 `max-width:100%;height:auto` 或修滑块宽度计算，需另开一条。

## 未验证 / 未做

- **EU 访客仍看不到划线价**（本轮没有关平台开关，也没有写 metafield）——等 CEO/董事长定走哪条路。
- MAIN 未推（按 CEO 指令：先改副本给他看）。所以线上正式页行价还是 14px。
- 1680 / 1920 未测（本轮 CEO 只要 1440 与 390）。
- 购物车实收未重跑：本轮只改展示字号，价格、折扣、bundle 折扣公式都没动。
- 截图时 Shopify 预览工具条（Hide bar / Exit preview）会压住页面底部，属预览环境，不是页面元素；390 那张是在点掉 cookie 弹窗后拍的。

## 交付文件

| 文件 | 说明 |
|---|---|
| `stores/tz10ag-fj/data/店铺/gmx-1to1-balcony-2026-12-01/tpl-before-18px.json` | 改前副本模板（51,341B） |
| `…/tpl-after-18px.json`、`…/tpl-readback-18px.json` | 改后写入内容与回读（51,356B，sha 一致） |
| `…/before2-bundle-1440.png`、`…/after3-bundle-1440.png`、`…/before2-bundle-390.png`、`…/after3-bundle-390.png` | 改前/改后截图 |
| `…/after3-measure-stable.json` | 3 次采样字号与包围盒原始数据 |
| `…/priceline-variants-1202.json` | 四变体在 GB/AT 下的售价/划线价/display 原文 |
| `…/priceline-probe-1202.json` | 首轮分层取证（服务端 HTML + `.js` 载荷） |
| `.tools/_gm-rowprice-18b.cjs` | 行价 18px 补丁（文本级替换 + 回读，`--apply`） |
| `.tools/_gm-priceline-peek.cjs` | 读副本模板、导出 priceLine/bundle 原文 |
| `.tools/_gm-priceline-probe.cjs`、`.tools/_gm-priceline-variants.cjs` | 主价格行分层取证（AT vs GB） |
| `.tools/_gm-market-introspect.cjs` | 市场与字段 introspection |
| `.tools/_gm-shoot-el.cjs`、`.tools/_gm-shoot-bundle.cjs`、`.tools/_gm-measure-stable.cjs` | 截图与稳定采样 |
| `.tools/_gm-overflow-3x.cjs`、`.tools/_gm-overflow-real.cjs`、`.tools/_gm-overflow-full.cjs` | 横向溢出排查 |
| `stores/wardrobeclear/报告/写入线状态.md` | 本轮开工前已登记（第 89 行），收工补记见文件末尾 |

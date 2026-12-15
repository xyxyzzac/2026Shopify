# G4 变更单 · Motor-Scent 颜色名去商标（22 个 optionValue）

- 变更单号：G4-2026-11-28
- 店铺：tz10ag-fj（glomyx.com）
- 提出：CEO（m00287）裁定用 **9 类通用词**，仍要先出单、不许直接动后台
- 执行人：运营
- 状态：**草案 · 未执行**。后台一个字段没改，商品 `ACTIVE` 状态未动
- 报批方式：本单与「标题统一 + 重复 listing 去重」合并成一批，CEO 转董事长，两票到齐才执行
- 只读基线：`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/motorscent-variants-before.json`（2026-11-28 02:1x CST 拉取）
- 机器可读方案：`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/ms-rename-plan.json`（含正反向 payload 与自检结果）

---

## 0. 一句话结论

22 个颜色值全部含品牌/车队/车型代号，改成 9 类通用车身词（Coupe / Sports Coupe / Muscle Coupe / Supercar / Racing / Estate / Sedan / SUV / Pickup）；**新值两两唯一、与其它值也不撞**，所以 **22 个变体一个都不合并**，用 `productOptionUpdate` + `variantStrategy: LEAVE_AS_IS` 按 optionValue id 改名，变体 id、价格、图片、条码、库存策略全部不动。

## 1. 现状基线（Admin API 实读，非猜测）

| 项 | 值 |
|---|---|
| 商品 | `gid://shopify/Product/15581340008536`，handle `glomyx-motor-scent`，标题 `Glomyx™Motor-Scent` |
| 状态 | `ACTIVE`（本单不改状态） |
| 选项 | 1 个：`Color`，`gid://shopify/ProductOption/18073319899224`，position 1 |
| 选项值 | **22 个**（全部 `hasVariants=true`） |
| 变体 | **22 个**，单价全部 `29.99`（EUR），`compareAtPrice` 全空 |
| 条码 | **22 个全为空**（`barcode: null`） |
| 变体图 | **22 个全无**（`image: null`）——这是色块显示灰色的原因，另案（修法 B） |
| 库存策略 | 22 个全 `CONTINUE` |
| SKU | 22 个都有，**22 个全部带商标词**（SKU 就是旧颜色名生成的，如 `MS-BLACK-911-GT3-RS`、`MS-RED-BULL-F1`），见 §8.4 |

## 2. 22 个值改名对照（旧 → 新 → 变体）

| # | 旧值（现后台原文） | 新值 | optionValueId | variantId | 价 | 条码 | 变体图 | 现 SKU |
|---|---|---|---|---|---|---|---|---|
| 1 | `Black 911 GT3 RS` | `Black Coupe` | 15521030701144 | 68351468863576 | 29.99 | 空 | 无 | `MS-BLACK-911-GT3-RS` |
| 2 | `Olive Green 911 GT3 RS` | `Olive Green Coupe` | 15521030733912 | 68351485149272 | 29.99 | 空 | 无 | `MS-OLIVE-GREEN-911-GT3-RS` |
| 3 | `Pink 911 GT3 RS` | `Pink Coupe` | 15521030766680 | 68351485182040 | 29.99 | 空 | 无 | `MS-PINK-911-GT3-RS` |
| 4 | `Black RS6 Avant` | `Black Estate` | 15521030799448 | 68351485214808 | 29.99 | 空 | 无 | `MS-BLACK-RS6-AVANT` |
| 5 | `Grey RS6 Avant` | `Grey Estate` | 15521030832216 | 68351485247576 | 29.99 | 空 | 无 | `MS-GREY-RS6-AVANT` |
| 6 | `British Green R8 V10 GT RWD` | `British Green Sports Coupe` | 15521030864984 | 68351485280344 | 29.99 | 空 | 无 | `MS-BRITISH-GREEN-R8-V10-G` |
| 7 | `Red R8 V10 GT RWD` | `Red Sports Coupe` | 15521030897752 | 68351485313112 | 29.99 | 空 | 无 | `MS-RED-R8-V10-GT-RWD` |
| 8 | `Grey Audi R8` | `Grey Sports Coupe` | 15521030930520 | 68351485345880 | 29.99 | 空 | 无 | `MS-GREY-AUDI-R8` |
| 9 | `Red Bull F1` | `Red Racing` | 15521030963288 | 68351485378648 | 29.99 | 空 | 无 | `MS-RED-BULL-F1` |
| 10 | `Green M4` | `Green Sports Coupe` | 15521030996056 | 68351485411416 | 29.99 | 空 | 无 | `MS-GREEN-M4` |
| 11 | `Orange Raptor` | `Orange Pickup` | 15521031028824 | 68351485444184 | 29.99 | 空 | 无 | `MS-ORANGE-RAPTOR` |
| 12 | `Blue Raptor` | `Blue Pickup` | 15521031061592 | 68351485476952 | 29.99 | 空 | 无 | `MS-BLUE-RAPTOR` |
| 13 | `Red Raptor` | `Red Pickup` | 15521031094360 | 68351485509720 | 29.99 | 空 | 无 | `MS-RED-RAPTOR` |
| 14 | `Green Aventador SVJ` | `Green Supercar` | 15521031127128 | 68351485542488 | 29.99 | 空 | 无 | `MS-GREEN-AVENTADOR-SVJ` |
| 15 | `Orange Aventador SVJ` | `Orange Supercar` | 15521031159896 | 68351485575256 | 29.99 | 空 | 无 | `MS-ORANGE-AVENTADOR-SVJ` |
| 16 | `Black C63 AMG` | `Black Sedan` | 15521031192664 | 68351485608024 | 29.99 | 空 | 无 | `MS-BLACK-C63-AMG` |
| 17 | `Black G-Wagon` | `Black SUV` | 15521031225432 | 68351485640792 | 29.99 | 空 | 无 | `MS-BLACK-G-WAGON` |
| 18 | `Silver AMG GT Black Series` | `Silver Sports Coupe` | 15521031258200 | 68351485673560 | 29.99 | 空 | 无 | `MS-SILVER-AMG-GT-BLACK-SE` |
| 19 | `Black Corvette Z06` | `Black Muscle Coupe` | 15521031290968 | 68351485706328 | 29.99 | 空 | 无 | `MS-BLACK-CORVETTE-Z06` |
| 20 | `Purple Hellcat` | `Purple Muscle Coupe` | 15521031323736 | 68351485739096 | 29.99 | 空 | 无 | `MS-PURPLE-HELLCAT` |
| 21 | `Black Ram TRX` | `Black Pickup` | 15521031356504 | 68351485771864 | 29.99 | 空 | 无 | `MS-BLACK-RAM-TRX` |
| 22 | `Grey Shelby GT500` | `Grey Muscle Coupe` | 15521031389272 | 68351485804632 | 29.99 | 空 | 无 | `MS-GREY-SHELBY-GT500` |

- 9 类通用词只用这 9 个：`Coupe` / `Sports Coupe` / `Muscle Coupe` / `Supercar` / `Racing` / `Estate` / `Sedan` / `SUV` / `Pickup`
- 表里两列 id 省了前缀，完整写法：`optionValueId` = `gid://shopify/ProductOptionValue/<数字>`，`variantId` = `gid://shopify/ProductVariant/<数字>`；§4 的 payload 里是完整 gid，可直接用
- 颜色前缀（Black / Grey / Olive Green / Pink / British Green / Red / Green / Orange / Blue / Silver / Purple）**全部原样保留**
- 变体映射依据：`selectedOptions` 里 `Color` 的值，一一对上，脚本已断言 22 行无缺

## 3. 撞名检查（脚本自检，全过）

```
PRODUCT gid://shopify/Product/15581340008536  OPTION gid://shopify/ProductOption/18073319899224  VALUES 22
UNIQUE_NEW_NAMES true of 22        # 22 个新值两两不同
ERRORS none                        # 无 NO_MAPPING / NO_VARIANT_FOR_VALUE / COLLISION / BRAND_TOKEN_LEFT / BAD_CLASS_SUFFIX
PRICE_SET ["29.99"]                # 改名前 22 个变体同价，改后不涉及
BARCODES_NULL true                 # 条码本来就全空
IMAGES_NULL true                   # 变体图本来就全无
```

- 反向也查了：没有任何一个新值与「仍保留的旧值」重名——因为 22 个值全部参与改名，不存在残留
- 若当初按 4 类（Coupe/Sedan/SUV/Pickup）会撞 3 组（Black Coupe ×2、Grey Coupe ×2、Black Sedan ×2），那会逼出变体合并 22→19；本次 9 类已避开，见 `2026-11-28-Motor-Scent-22色名分类表.md`

## 4. 拟用 mutation（一次提交 22 个值）

```graphql
mutation productOptionUpdate(
  $productId: ID!
  $option: OptionUpdateInput!
  $optionValuesToUpdate: [OptionValueUpdateInput!]
  $variantStrategy: ProductOptionUpdateVariantStrategy
) {
  productOptionUpdate(
    productId: $productId
    option: $option
    optionValuesToUpdate: $optionValuesToUpdate
    variantStrategy: $variantStrategy
  ) {
    product { id updatedAt options { id name optionValues { id name hasVariants } } }
    userErrors { field message code }
  }
}
```

变量（`LEAVE_AS_IS` 是本次的关键）：

```json
{
  "productId": "gid://shopify/Product/15581340008536",
  "option": {
    "id": "gid://shopify/ProductOption/18073319899224"
  },
  "optionValuesToUpdate": [
    {
      "id": "gid://shopify/ProductOptionValue/15521030701144",
      "name": "Black Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030733912",
      "name": "Olive Green Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030766680",
      "name": "Pink Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030799448",
      "name": "Black Estate"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030832216",
      "name": "Grey Estate"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030864984",
      "name": "British Green Sports Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030897752",
      "name": "Red Sports Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030930520",
      "name": "Grey Sports Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030963288",
      "name": "Red Racing"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030996056",
      "name": "Green Sports Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031028824",
      "name": "Orange Pickup"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031061592",
      "name": "Blue Pickup"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031094360",
      "name": "Red Pickup"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031127128",
      "name": "Green Supercar"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031159896",
      "name": "Orange Supercar"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031192664",
      "name": "Black Sedan"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031225432",
      "name": "Black SUV"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031258200",
      "name": "Silver Sports Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031290968",
      "name": "Black Muscle Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031323736",
      "name": "Purple Muscle Coupe"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031356504",
      "name": "Black Pickup"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031389272",
      "name": "Grey Muscle Coupe"
    }
  ],
  "variantStrategy": "LEAVE_AS_IS"
}
```

**为什么用 `LEAVE_AS_IS`**：`productOptionUpdate` 的 variantStrategy 决定改名后变体怎么处理。`LEAVE_AS_IS` = 变体保持原样（按 optionValue id 继续挂在同一个值上），**不会重建变体、不会改变体 id、不会动价/图/库存**。若用另一个枚举 `MANAGE`，Shopify 会按新值重新管理变体组合，变体 id 可能变化、历史订单引用会断——本单不用。

- 已用 introspection 核过 2025-01 的接口形状（只读，快照 `ms-rename-introspection.json`）：mutation `productOptionUpdate` 存在，参数 `productId: ID!`、`option: OptionUpdateInput!`、`optionValuesToUpdate: [OptionValueUpdateInput!]`、`optionValuesToDelete: [ID!]`、`variantStrategy: ProductOptionUpdateVariantStrategy`；payload 只有 `product` + `userErrors`；枚举值就是 `LEAVE_AS_IS` / `MANAGE`；`OptionValueUpdateInput` 字段 `id: ID`、`name: String`。本单 payload 与之一致
- `option` 只传 `id`，**不改选项名**（仍是 `Color`）、不改 position
- 不传 `optionValuesToAdd` / `optionValuesToDelete`：22 个值原地改名，数量不变
- 一次提交 22 条，避免中途半改；`userErrors` 必须为空才算成功

## 5. 改完回读方案（逐变体，22 条）

1. 重新拉 `productByHandle("glomyx-motor-scent")`：`options[0].optionValues` 必须 **22 条**、名字逐字等于 §2 的「新值」、顺序不变；`variantsCount.count` 必须仍是 **22**
2. 重新拉 `variants(first:50)`：把 22 个 `variantId` 与改名前快照**逐个比对**，断言：
   - `id` 集合完全相同（22/22，无新增无消失）
   - `selectedOptions[Color].value` = 对应新值
   - `price` 仍 `29.99`、`compareAtPrice` 仍空、`barcode` 仍空、`image` 仍空、`inventoryPolicy` 仍 `CONTINUE`、`sku` 不变
3. 商品层：`status=ACTIVE`、`handle=glomyx-motor-scent`、`title` 未变（标题另批）
4. 前台抽查：`https://glomyx.com/products/glomyx-motor-scent` 颜色选项渲染 22 个新名、加购能落进对应变体（用 GB/CH 视角，EU 有比较价差异与本单无关）
5. 证据落盘：`ms-rename-readback.json` + 前后 diff 表，贴给 CEO

## 6. 回滚方案

改名是可逆的：`productOptionUpdate` 用同一批 optionValue id 把名字写回原名（payload 已生成在 `ms-rename-plan.json` 的 `reverse`）：

```json
{
  "productId": "gid://shopify/Product/15581340008536",
  "option": {
    "id": "gid://shopify/ProductOption/18073319899224"
  },
  "optionValuesToUpdate": [
    {
      "id": "gid://shopify/ProductOptionValue/15521030701144",
      "name": "Black 911 GT3 RS"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030733912",
      "name": "Olive Green 911 GT3 RS"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030766680",
      "name": "Pink 911 GT3 RS"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030799448",
      "name": "Black RS6 Avant"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030832216",
      "name": "Grey RS6 Avant"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030864984",
      "name": "British Green R8 V10 GT RWD"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030897752",
      "name": "Red R8 V10 GT RWD"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030930520",
      "name": "Grey Audi R8"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030963288",
      "name": "Red Bull F1"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521030996056",
      "name": "Green M4"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031028824",
      "name": "Orange Raptor"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031061592",
      "name": "Blue Raptor"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031094360",
      "name": "Red Raptor"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031127128",
      "name": "Green Aventador SVJ"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031159896",
      "name": "Orange Aventador SVJ"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031192664",
      "name": "Black C63 AMG"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031225432",
      "name": "Black G-Wagon"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031258200",
      "name": "Silver AMG GT Black Series"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031290968",
      "name": "Black Corvette Z06"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031323736",
      "name": "Purple Hellcat"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031356504",
      "name": "Black Ram TRX"
    },
    {
      "id": "gid://shopify/ProductOptionValue/15521031389272",
      "name": "Grey Shelby GT500"
    }
  ],
  "variantStrategy": "LEAVE_AS_IS"
}
```

- 回滚只改名、不碰变体，所以回滚同样安全，22 个变体 id 不变
- 触发回滚的条件：`userErrors` 非空、回读任一条不符、前台选项渲染异常、有变体丢失
- 改名前快照：`stores/tz10ag-fj/data/店铺/前台bug-2026-11-28/motorscent-variants-before.json`（可离线重建原名列表）

## 7. 执行前置条件

1. **两票齐**：CEO + 董事长（董事长点头前不执行，CEO 已明确）
2. 本单与「标题统一 + 重复 listing 去重」同批——若重复 listing 最终合并/下线，**在保留的那个商品上执行本单**，变体 id 会不同，届时先重拉快照再重跑 `gm-ms-rename-plan.cjs` 生成新对照表
3. token：G2 上架已用过 `productCreate` / `productVariantsBulkUpdate`，`write_products` 在 scope 内；若 `productOptionUpdate` 被拒（提示 scope），重铸后重试
4. 执行前再跑一次只读快照，确认 22 个值/22 变体/29.99 未被别人改动

## 8. 连带影响与风险（都需 CEO/董事长知情）

1. **前台颜色筛选与 collection 条件**：若某个 collection 用了「Color = 某旧值」作为条件，改名后该条件会失效。改前先导出一次现有 collection 条件（本单未做导出，执行前补），改后逐条核对。
2. **订单历史**：历史订单里的颜色名保留旧值（订单快照不可改），客服口径需要一张「旧名 → 新名」对照（就是 §2 这张表），避免售后对不上号。
3. **SEO/缓存**：选项值不出现在 URL，不影响索引；但 Google 缓存的富媒体价格/变体信息会滞后几天，无实际风险。
4. **SKU 也带商标词（22/22）**：如 `MS-BLACK-911-GT3-RS`、`MS-GREY-SHELBY-GT500`。SKU 不进前台页面，但会出现在 Admin、导出表、部分 JSON-LD/feeds 配置里。**本单不动 SKU**（CEO 只批了 optionValue 改名，且要求「条码不变」）；建议同批另加一个小动作把 SKU 改成 `MS-BLK-CPE` 这类中性编码 —— 要 CEO 单独点头。
5. **色块仍是灰的**：本单只改名字。要真色块得走修法 B（配色值 swatch 或绑变体图，22 个变体图目前全空），另案。
6. **标题 `Glomyx™ Motor-Scent` 的 ™ 空格**：同批处理，不在本单（见 G1 变更单 §19）。

## 9. 未做声明

- 未调用任何写接口；本单只有只读拉取（`productByHandle`）
- 未改标题、未改 SKU、未改价、未动图片、未动库存、未发布任何东西
- 未导出 collection 条件（执行前置第 1 条，执行前补）

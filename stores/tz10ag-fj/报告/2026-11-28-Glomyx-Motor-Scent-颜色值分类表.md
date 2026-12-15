# Glomyx Motor-Scent 22 个颜色值分类表（供 CEO 与董事长定色名用）

- 商品：`Glomyx™Motor-Scent`，`gid://shopify/Product/15581340008536`，22 个变体，选项只有 `Color`（22 值）
- 数据来源：Admin API 只读查询（`.tools/gm-colors22.cjs`，2026-11-28），逐值原样摘录，未改写
- 用途：色板重命名（改选项值）前的分类底稿。**本文只是分类与建议，未改任何变体、未改主题、未改标题**
- 相关：`stores/tz10ag-fj/变更单/2026-11-28-G1-免运门槛与颜色小图修复.md` §14/§16；买盒标题 `Glomyx™Motor-Scent` 的 `™` 后缺空格，等标题统一改时一起修

## 一、结论先说

1. **22 个值里没有一个可以原样保留。** 每个值都带真实品牌名、车队名或具体车型代号，没有一个是 `Coupe / Sedan / SUV / Pickup` 这类通用车身形式。
2. 涉及第三方：保时捷（911 GT3 RS ×3）、奥迪（RS6 Avant ×2、R8 ×3）、BMW（M4）、福特（Raptor ×3、Shelby GT500）、兰博基尼（Aventador SVJ ×2）、奔驰（C63 AMG、G-Wagon、AMG GT Black Series）、雪佛兰（Corvette Z06）、道奇（Hellcat）、Ram（TRX）、另有 **Red Bull F1**（车队名，商业标识）。
3. 若按「颜色 + 通用车型」替换，会产生**重名**（见第四节），选项值必须唯一，所以还要定一套去重规则。这条只在改选项值时才会撞上，先记在这里。

## 二、分类表（22 行）

「颜色」列为值里的颜色词；「车型成分」列为值里的车型/品牌成分；判定一律为「必须替换」，逐条注明成分类型。

| # | 现值（原样） | 颜色 | 车型成分 | 成分类型 | 判定 | 替换建议（颜色 + 通用车型） |
|---|---|---|---|---|---|---|
| 1 | Black 911 GT3 RS | Black | 911 GT3 RS | 保时捷具体车型代号 | 必须替换 | Black Coupe |
| 2 | Olive Green 911 GT3 RS | Olive Green | 911 GT3 RS | 保时捷具体车型代号 | 必须替换 | Olive Green Coupe |
| 3 | Pink 911 GT3 RS | Pink | 911 GT3 RS | 保时捷具体车型代号 | 必须替换 | Pink Coupe |
| 4 | Black RS6 Avant | Black | RS6 Avant | 奥迪具体车型代号 | 必须替换 | Black Estate |
| 5 | Grey RS6 Avant | Grey | RS6 Avant | 奥迪具体车型代号 | 必须替换 | Grey Estate |
| 6 | British Green R8 V10 GT RWD | British Green | R8 V10 GT RWD | 奥迪车型 + 具体动力配置 | 必须替换 | British Green Coupe |
| 7 | Red R8 V10 GT RWD | Red | R8 V10 GT RWD | 奥迪车型 + 具体动力配置 | 必须替换 | Red Coupe |
| 8 | Grey Audi R8 | Grey | Audi R8 | **品牌名** + 车型 | 必须替换 | Grey Coupe |
| 9 | Red Bull F1 | Red | Red Bull F1 | **车队名/商业标识** + 赛事类别 | 必须替换 | Red Race Car（或 Red Open-Wheel，二选一，见第五节） |
| 10 | Green M4 | Green | M4 | BMW 车型代号 | 必须替换 | Green Coupe |
| 11 | Orange Raptor | Orange | Raptor | 福特车型名（商标化） | 必须替换 | Orange Pickup |
| 12 | Blue Raptor | Blue | Raptor | 福特车型名（商标化） | 必须替换 | Blue Pickup |
| 13 | Red Raptor | Red | Raptor | 福特车型名（商标化） | 必须替换 | Red Pickup |
| 14 | Green Aventador SVJ | Green | Aventador SVJ | 兰博基尼具体车型代号 | 必须替换 | Green Coupe |
| 15 | Orange Aventador SVJ | Orange | Aventador SVJ | 兰博基尼具体车型代号 | 必须替换 | Orange Coupe |
| 16 | Black C63 AMG | Black | C63 AMG | 奔驰车型 + **AMG 子品牌** | 必须替换 | Black Sedan |
| 17 | Black G-Wagon | Black | G-Wagon | 奔驰 G-Class 俗称 | 必须替换 | Black SUV |
| 18 | Silver AMG GT Black Series | Silver | AMG GT Black Series | **AMG 子品牌** + 车型 + 版本名 | 必须替换 | Silver Coupe |
| 19 | Black Corvette Z06 | Black | Corvette Z06 | 雪佛兰车型代号 | 必须替换 | Black Coupe |
| 20 | Purple Hellcat | Purple | Hellcat | 道奇车型名 | 必须替换 | Purple Sedan |
| 21 | Black Ram TRX | Black | Ram TRX | **品牌名** + 车型代号 | 必须替换 | Black Pickup |
| 22 | Grey Shelby GT500 | Grey | Shelby GT500 | Shelby/Ford 车型代号 | 必须替换 | Grey Coupe |

统计：必须替换 22 / 可保留 0；其中带明确品牌名 3 个（#8 Audi、#21 Ram、#9 Red Bull），子品牌 2 个（#16 C63 **AMG**、#18 **AMG** GT），车队名 1 个（#9）。

## 三、按品牌归组（便于一次谈完）

| 品牌/主体 | 涉及值编号 | 个数 |
|---|---|---|
| 保时捷 911 GT3 RS | 1, 2, 3 | 3 |
| 奥迪（RS6 Avant / R8 系列） | 4, 5, 6, 7, 8 | 5 |
| BMW M4 | 10 | 1 |
| 福特 Raptor + Shelby GT500 | 11, 12, 13, 22 | 4 |
| 兰博基尼 Aventador SVJ | 14, 15 | 2 |
| 奔驰（C63 AMG / G-Wagon / AMG GT） | 16, 17, 18 | 3 |
| 雪佛兰 Corvette Z06 | 19 | 1 |
| 道奇 Hellcat | 20 | 1 |
| Ram TRX | 21 | 1 |
| Red Bull（车队名） | 9 | 1 |

## 四、替换后会重名（必须定去重规则）

按第二节建议直译成「颜色 + 通用车型」时：

- **Black Coupe 撞 2 次**：#1（911）与 #19（Corvette）
- **Grey Coupe 撞 2 次**：#8（Audi R8）与 #22（Shelby）
- **Green Coupe 撞 3 次**：#10（M4）、#14（Aventador）；#6 是 `British Green`，颜色词不同但同族

可选去重规则（三选一，须 CEO/董事长定）：

- **A（推荐）换同义车身词区分**：Coupe / Sport Coupe / Fastback / Grand Tourer / Supercar / Estate / Sedan / SUV / Pickup / Race Car。例：#1 `Black Coupe`、#19 `Black Fastback`、#8 `Grey Coupe`、#22 `Grey Grand Tourer`、#10 `Green Coupe`、#14 `Green Supercar`。
- **B 颜色词细分**：同色系改用 `Jet Black` / `Charcoal`、`Silver` / `Grey`、`Green` / `Olive Green`，避免同颜色词重复。
- **C 加序号**：`Black Coupe 1` / `Black Coupe 2`。可读性最差，不建议。

## 五、需要董事长/CEO 拍的三件事

1. **Red Bull F1（#9）**：换成 `Red Race Car` 还是 `Red Open-Wheel`，还是整条变体并入其它颜色（会少一个 SKU）。
2. **车身词表**：确认用第四节 A 方案那一组词，还是另行指定（这组词会同时用于 22 个值）。
3. **重名去重规则**：A / B / C 选一个。

## 六、边界声明（本次没做的事）

- 未改任何变体、未改选项值、未改主题文件、未改商品标题、未发布。
- 未碰 Motor-Scent 的 40 个重复 listing（CEO 说与标题问题一起定）。
- 未给 22 个值配色值 swatch（真色块小单要等色名定稿后再出方案）。

# brightmas 仓库清仓图 · BDZUML → GLOMYX 整幅重绘（2026-11-28）

> 任务：CEO 2026-11-28 派活（董事长点名这张图）
> 原图：`https://img-va.myshopline.com/image/store/1789023882548/sasdfsafddf.png?w=2048&h=2048`（2048×2048 RGBA，7,313,859B）
> 描述里的位置：`stores/tz10ag-fj/data/desc-1to1/brightmas-description-final.html:126`
> 通道：easytec **编辑接口** `POST /v1/images/edits`（带参考图 multipart），模型 `cx/gpt-image-2.5-sunburst`
> 脚本：`stores/wardrobeclear/素材/产出/工具/edit-image.py`（新建；与 gen-image.py 同一套门：不传 `--run` 不联网、400/401/403 整批停、跑完用 PIL 量尺寸、key 只打长度）
> prompt：`prompt-warehouse.txt`（2,033 字符）｜日志：`_gen-warehouse.log`

## 1. 交付文件

| 文件 | 像素 | 字节 |
|---|---|---|
| `warehouse-GLOMYX-A-2048.jpg` | 2048×2048 | 1,277,383 |
| `warehouse-GLOMYX-B-2048.jpg` | 2048×2048 | 1,213,998 |
| `contactsheet-warehouse.png`（A 左 B 右，各 1200 + 24px 白） | 2424×1200 | 4,959,597 |

原始输出留档：`cand-A.png`（6,238,597B）、`cand-B.png`（10,599,979B），都是接口原样返回、2048×2048。
两张 JPG 都是 q90 + optimize + `subsampling=0`，长边 2048。

## 2. 成本与耗时

| | size 请求 | 返回 | 耗时 | 调用次数 |
|---|---|---|---|---|
| A | 2048x2048 | 2048×2048 精确 | 75.6s | 1 |
| B | 2048x2048 | 2048×2048 精确 | 94.2s | 1 |

合计 2 次调用、0 重试、0 尺寸重跑。**编辑接口单价未知**（CEO 11-27 记：约 4,250 tokens/张），脚本只做次数软上限 `MAX_CALLS=4`，日志只记次数不记金额。余额够不够，请 CEO 按 token 口径核。

## 3. 逐张 QC

两张都做到的：
- 两块招牌字母 **GLOMYX** 拼写正确（G-L-O-M-Y-X 全大写），斜体粗黑 + 左侧斜线速度条，字体风格与原图一致；上白板、下蓝板颜色正确；招牌大小/位置/透视与原图一致；
- **没有补丁、没有糊块、没有边缘亮一档**，招牌边缘与墙面光影连续；
- 场景保留：WAREHOUSE CLEARANCE 红横幅、LOW PRICE / CLEAR STOCK 黄牌、FURNITURE / OUTDOOR 边牌、两侧橙色货架+纸箱、锅具陈列台、绿色圆顶帐篷、两辆购物车、两个走远的顾客、抛光水泥地反光、顶部钢桁架与灯带。

| | A | B |
|---|---|---|
| GLOMYX 字样 | 正确、笔画干净 | 正确、笔画干净 |
| 招牌边缘 | 连续无接缝 | 连续无接缝 |
| 小黄牌上的微缩文字 | 不可读（原图也不可读） | 同左 |
| 地面反光 | 稍暖 | 更冷更干净 |
| 购物车/顾客位置 | 与 B 略有差异 | 与 A 略有差异 |
| 额外文字/水印 | 0 | 0 |

**两张都能用；我倾向 B**（地面与货架的红/黄配色更接近原图，购物车位置也更靠近原构图）。

## 4. 必须说明的三点

1. **这是整幅重绘，不是局部修字**，按要求做的。所以画面内容与原图**不是像素级一致**：购物车位置、个别纸箱堆法、两个顾客的姿态有差异；招牌上的字是重画的。若要求「只换字、其他一模一样」，那不是我这条通道能做的，得走 PS 抠字重排。
2. 我 prompt 里把 FURNITURE 边牌写成 green，**原图实际是红色**；模型按原图保留了红色 —— 是我 prompt 描述错，不是图错，已在此更正。
3. 接口没有透明底、也不保证同款细节稳定；这两张的招牌是唯一被改动的文字区域，其余文字（圣诞款式图里那些标签）在其他图里，见第 5 节。

## 5. 顺带扫描：描述图里还有没有别的 BDZUML

扫了 brightmas 描述相关三份 HTML 的全部图片（去重 8 张，另 2 张是同一张图的 cdn 版）：

| # | 尺寸 | 来源 | 内容 | BDZUML |
|---|---|---|---|---|
| 01 | 352×332 | img-va.myshopline.com | 情侣阳台圣诞灯自拍 | 无 |
| 02 | 334×316 | img-va.myshopline.com | 女士阳台圣诞灯自拍 | 无 |
| 03 | 332×308 | img-va.myshopline.com | 小孩+狗看阳台圣诞灯 | 无 |
| 04 | 1000×1000 | img-va.myshopline.com | 9 宫格款式图（CHRISTMAS CLASSICS / SNOW SCENES / REINDEER & ANIMALS / FESTIVE MESSAGES / COLORFUL PATTERNS / FAMILY FAVOURITES / OTHER HOLIDAY THEMES / AMBIENT LIGHTING / CUSTOM DESIGNS + 「100s OF DESIGNS」） | 无 |
| 05 | 1000×1000 | img-va.myshopline.com | 阳台雪景 + Grinch 灯画 | 无 |
| 06 | 2048×2048 | img-va.myshopline.com | **仓库清仓图（本次重绘目标）** | **有，2 处** |
| 07 | 1254×1254 | img-va.myshopline.com | Emma 客服照（与 `emma-original.png` 同一文件，2,162,563B） | 无 |

文字层面：`brightmas-description-final.html` 里 `bdzuml` 命中 **0** 次；9 份 desc-1to1 HTML 全部命中 0。
结论：**这套描述图里只有仓库那一张带 BDZUML**，其余干净。

另外两条顺手记的（不动手，只报）：
- `brightmas-description-support.html` 已经把 8 张图全部换成 `cdn.shopify.com` 自己图床了，其中仓库图是 `x-08` 那张 2048 的 cdn 版；所以这张重绘一旦批准，**换图就是换一个 URL**，不用再传新图。
- 那张 9 宫格（04）和阳台 Grinch 图（05）里有圣诞老人 / 驯鹿 / 雪宝 / Grinch 这些第三方形象，属于商标/版权面的事，按董事长「不必顾虑」的口径我没动，只报位置。

## 6. 下一步

- CEO 1:1 过 → 拿去给董事长定 A 或 B。
- 定了之后：我出最终 URL 交给 运营 换进描述（写描述属运营范围）；上传 Files 由 运营 做，我不动店铺。

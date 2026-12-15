# 出图工具（直连 easytec）

目录：`stores/wardrobeclear/素材/产出/工具/`

| 文件 | 作用 |
|---|---|
| `gen-image.py` | 出图脚本，直连 `api.easytec.ai`，默认 dry-run 不花钱 |
| `prompt-templates-5.md` | 5 条 prompt 模板（白底/场景/细节/对比/尺码）+ 硬规则 |
| `_gen.log` | 每次调用的日志（时间、状态码、耗时、尺寸、错误码），**不含 key** |

## 怎么用

```powershell
$py = "C:\Users\zachary.liu\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
$tool = "stores\wardrobeclear\素材\产出\工具\gen-image.py"

# 1) 先 dry-run：只打印将要发的请求，不花钱、不联网
& $py $tool --prompt "..." --size 1024x1024

# 2) 确认后再真跑（计费 $0.027750/张）
& $py $tool --prompt "..." --size 1024x1024 --run --out "stores\wardrobeclear\素材\产出\2026-11-23\x.png"

# 3) 查模型（不计费）
& $py $tool --list-models
```

`PYTHONIOENCODING=utf-8` 可让中文在控制台正常显示（否则只是显示乱码，文件内容没问题）。

## 参数规则（脚本里已经强制）

- `n` 固定 1——实测 `n=2` 直接 403。
- `size` 只允许 `1024x1024` / `1536x1024` / `1024x1536`，必须显式传；直连返回尺寸 = 请求尺寸。
- 不传 `--run` 就永远不发请求。防手滑。
- key 只从环境变量读：`DSH_SECRET_EASYTEC_API_KEY`（优先）或 `EASYTEC_API_KEY`；日志只记 `KEY_FROM` 和长度，**从不打印值**。

## 重试与失败

| 情况 | 处理 |
|---|---|
| 5xx / 超时 / 连接重置 | 重试，间隔 3s、6s、9s（最多 `--retries`，默认 3） |
| 429 | 同上重试 |
| 400 / 401 / 403 | **不重试**，直接退出码 3。403 基本是 `insufficient_user_quota` |
| 返回解析不出图 | 记 `NO_IMAGE`，按可重试处理 |

退出码：`0` 成功 / `2` 参数或 key 错 / `3` 鉴权或配额 / `4` 重试耗尽。

## 红线（别绕）

1. 商品主图位不许用 AI 图（AI 编细节＝货不对板＝拒付）。
2. 广告素材仍冻结，要用于投放需 CEO 放行。
3. 图里不许有文字/logo/数字，文字全部后期叠。
4. 不许画事实库没有的细节（羊毛、口袋、纽扣、内衬）。

## 成本

单张 $0.027750。两店首轮 35 SKU × 5 张 ≈ $4.86；含 30% 返工 ≈ $6.33。CEO 建议充 $20（≈721 张）。

# 两店运营工作流

## 每班和每周

- 10:00 / 22:00 沿用 ShopReport-1000 / ShopReport-2200。标准 collect 成功落盘后，在本地写入桌面日报前，独立生成 `.tools/ops/latest.md`、`history/<UTC时间>.md` 和 `review.json`。定时工作流通过只读接口查询会话汇总，失败则回退本地数据；不调用外部模型。历史快照回放不刷新正式面板。若时间戳没更新，先核对 Windows 任务和 `.tools/logs/daily-report.log` 的 BEGIN/DONE，切勿把旧数字当新数字。
- 客服先查 C、身份不符及重复催件，再查 B；用邮箱已发件和本机落档核对实际线程。订单匹配不唯一时只看 UID，未核实前不要披露订单。已发信不等于已解决。邮件回看 14 天、订单 55 天；长期未结案需单独跟踪。运输无妥投回传不等于丢件。退款、发信、发货变更均须逐项批准。
- 每周按店核对月累计、前三个售后原因、两周漏斗。先解决履约/商品描述矛盾，再选一个变量做实验。复核包只含订单参考、风险标签与汇总，不含正文，不能替代读原信。唯一模型为 GPT-6.3 Astra。`node tools/astra.mjs daily-report` 可在 CLI 登录后手动复核经批准的汇总。定时任务不调用模型。
- 原定时任务沿用同一入口，已改为本地核算。采集不完整时不推进时间窗。若面板不完整，在确认缺口后用 `node tools/report/collect.mjs --hours 24` 补采，再回放打印出的 OUT 文件。此命令读取邮箱与 Shopify，不发信、不更新成功水位。缺口大于 24h 时相应加长。勿同时运行多个采集。

## 汇总输入（不要提交到 Git）

每店单独目录 `.tools/ops/wardrobeclear/` 或 `.tools/ops/tz10ag-fj/`。UTF-8 JSON。以下是格式示例，不是实际数据；禁止直接当生产输入。店铺、日期和数字必须来自已核对的数据源。

`payment.json`：北京时间本月初截至 asOf，成功交易按支付成功月去重，拒付按实际立案月去重，含最终胜诉，不含仅退款、调单及未转拒付的预警。无完整账单不要写 complete=true。超过 36 小时、跨月、分母为零均未知。不是 VAMP/ECM。

```json
{"store":"wardrobeclear","month":"2026-12","asOf":"2026-12-21T09:00:00+08:00","success":1000,"disputes":8,"complete":true}
```

`funnel.json`：以北京时间昨天为最后一天，current 和 previous 分别为最近和之前连续 7 个完整自然日。四项都是会话数，paid 是完成结账的会话，不是订单数。跨时区不可直接拼接。低样本标记仅为运营提醒，不代表统计显著性。

```json
{"store":"wardrobeclear","days":7,"end":"2026-12-20","current":{"sessions":500,"cart":75,"checkout":35,"paid":15},"previous":{"sessions":500,"cart":65,"checkout":32,"paid":14}}
```

离线回放不查询 ShopifyQL。若获授权，可对同日采集文件单独执行 `node tools/report/brief.mjs <raw.json> .tools/ops/online.md .tools/ops/online.json` 验证两店报表。权限、接口字段或查询不可用时回退本地汇总；尚未用线上成功结果验证字段。钱海原生导出尚未映射，需去标识样本与对账。不要发送凭证。

## 验收与回退

```powershell
node --test tools/report/ops.test.mjs
$raw = Get-ChildItem .tools/reports-raw -Filter '20*.json' | Sort-Object Name | Select-Object -Last 1
node tools/report/workflow.mjs --replay $raw.FullName
node tools/report/experiment.mjs
```

- 回放不联网、不更新桌面和水位；读取当前本地已发落档中不晚于快照的记录，不能恢复当时缺失的数据。结果保存在 `.tools/ops/preview/`。独立本地正式模式 `--local-report 0 <桌面目录>` 会写桌面与水位，已由原定时入口调用，不可并跑。它仅在两店数据完整且写入成功后推进水位；2 表示不完整，1 表示执行失败。
- `experiment.mjs` 默认读 `theme-live-check/templates/product.json`，也可传入更新后的本地模板。仅将价格移到标题后，不改价格、促销或其他块。旧快照中的实时活动、免邮和退货承诺需先核实，不能整份覆盖线上。仅在已批准的未发布副本上对照；390/1440 宽度验证价格、变体、缺货按钮、折扣、购物车及快捷支付。随机稳定分流，主指标完成结账会话率，护栏为退款、拒付、支付失败；预定样本量和观察期，异常立即停止，不能用简单周环比判胜。未实测不得发布。
- 变更前备份在 `.tools/ops/backup-20261221/`，原路径分隔符以双下划线代替。回退前先比对后续编辑，再逐文件恢复，不执行整库重置。面板及备份只留本机；旧已入库 CSV 不会因为新导出路径而从历史消失。
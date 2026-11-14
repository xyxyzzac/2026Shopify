# 2026-11-15 TikTok App 设置与去重核对（task-12）· 状态：**未完成，环境阻塞**

> 目标（task-12）：① TikTok App 数据共享/事件设置里有没有「发送价值 / Send value」开关；② 客户事件列表确认 TikTok 像素只有 1 行、服务器+网页+已优化；③ 像素详情里 App 绑定的 pixel ID 是否 = DBS9BFJC77U80KC0LM40。
> 本轮结果：**三项均未能由我重新核实**。不是没做，是这台机器上的浏览器自动化被环境卡住（详见 §2）。已停手，避免干扰正在进行的支付/折扣测试。

## 0. 三问现状（诚实版）

| # | 问题 | 我的核实结果 | 现有旁证 |
|---|---|---|---|
| ① | App 数据共享/事件设置有无「发送价值/Send value」开关，当前状态 | **未核实**（打不开 App「设置」页） | 无 |
| ② | 客户事件列表 TikTok 是否只有 1 行、仍 服务器+网页+已优化 | **本轮未重新核实** | Lead 2026-11-15 01:26–01:35 截图：仅 1 行 TikTok，服务器+网页，已优化（见 2026-11-15-browser-evidence/01-03*.png） |
| ③ | App 绑定 pixel ID 是否 = DBS9BFJC77U80KC0LM40 | **未核实**（详情页未打开） | Lead 截图 03 的 URL 为 .../settings/customer_events/pixels/app/4383...（确认是 **App 像素**，但 ID 被截断，页面未显示完整 ID） |

## 1. 已拿到的页面证据（本轮截图）

| 截图 | 内容 |
|---|---|
| 00-initial.png | 桌面初始状态（前台是飞书，Chrome 在后台） |
| 01-tiktok-app-shot.png | 窗口已聚焦到 Chrome 的 TikTok App 页（但被飞书遮挡） |
| 03-foreground2.png | **TikTok App 页面**：URL /store/xhj8pg-ir/apps/tiktok-ads-2/shopify_app?...，App 内有 **概览 / Ads / 设置 / 帮助中心** 四个 tab（「设置」就是查 Send value 的入口） |
| 04-current.png | 数分钟后同一窗口变成 **市场 → Express（market 65458405609）** |
| 10/11/12/16*.png | 同一窗口又变成 **折扣** 页（CT1FXZS2Y90X → Z5R6MG3DZC4G，生效时间 11-15 01:45） |
| 13-ctrlL-test.png | DSH 窗口在前台遮住 Chrome（按键被 DSH 吃掉） |

→ 说明：**该 Chrome 正被人工/其他会话用于折扣与支付测试**，页面在 01:40–02:00 之间反复变化。

## 2. 为什么没做成（自动化环境实测记录）

| 尝试 | 结果 |
|---|---|
| Chrome PID 17112 窗口枚举（P/Invoke EnumWindows） | ✅ 找到 2 个窗口：wardrobeclear · TikTok · Shopify、xyxyzzac/2026Shopify（窗口在，可截图） |
| CDP 调试端口 | ❌ 无（任务已知；未发现 DevToolsActivePort/调试端口） |
| UIA（UI Automation）读页面 | ❌ 只能拿到窗口根元素 + Chrome Legacy Window，**DOM 元素 0 个**（Chrome 未启无障碍模式） |
| SwitchToThisWindow / SetForegroundWindow / ShowWindow | ⚠️ 短暂生效，但 1s 内前台被 **DSH（Shopify CEO — DeepSeek Harness）** 抢回 |
| UIAutomationElement.SetFocus() | ❌ 报 "Target element cannot receive focus" |
| 最小化 DSH 窗口后再聚焦 Chrome | ⚠️ 聚焦成功一次，但 10s 内 DSH 恢复前台；SendKeys 未送达 Chrome（窗口标题始终停在折扣页） |
| chrome.exe --new-window <url> | ❌ 新窗口未出现（同 profile 运行中，URL 未落到新窗口）；且原窗口被人工导航到折扣页 |
| 截图 CopyFromScreen | ✅ 可用（1440×960），但只能看到前台窗口 |

**结论**：当前条件下**不能可靠驱动这个 Chrome**；强行注入按键会打断董事长正在进行的折扣/支付测试（有未保存表单被覆盖的风险），所以按“只读、不干扰”原则停手。

## 3. 两条可行路径（请 Lead 选）

1. **给我一个安静窗口（推荐）**：董事长停手 2–3 分钟，我按顺序做：设置→客户事件（截图②）→ 点 TikTok 行 → 详情看 ID（③）→ 应用→TikTok→设置 找 Send value（①）；只读、不点保存/断开/连接。
2. **Lead 代做/或让董事长点 3 下**（每项 ≤30 秒）：
   - ① 后台 → 应用 → TikTok → **设置** → 找「数据共享 / Data sharing / 事件 / Events」区块 → 看有无「发送价值 / Send value / 价值优化」开关（**只看，不要开**）；
   - ② 设置 → 客户事件 → 列表应只有 1 行 TikTok（服务器+网页+已优化）；
   - ③ 设置 → 客户事件 → 点 TikTok 那行 → 详情页可见像素/账号信息（若页面不显示 ID，就记录 URL 里的 app id 并说明）。
3. 若允许重启 Chrome 加 --remote-debugging-port=9222（需重登后台，风险高）——不推荐。

## 4. 现在的后台风险提示（顺带）

- 客户事件列表如出现**第二行** TikTok（例如 App 像素 + 手工 custom pixel 双装），会双计 → 必须先看②。
- 「发送价值 / Send value」如果被**误开**，TikTok 会按订单价值优化投放，前提是 value 正确；当前 0 元测试单 value=0，不建议开。

## 5. 证据目录

stores/wardrobeclear/data/店铺/pixel-check/2026-11-15-app-settings-check/（本轮截图 + 自动化脚本 _enum2.ps1、_uia.ps1、_drive.ps1 等，可复现）

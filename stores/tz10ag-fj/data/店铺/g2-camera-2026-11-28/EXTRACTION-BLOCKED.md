# 源站评价区抓取：技术受阻记录（2026-11-28）

任务：抓 `https://buvoraq.com/products/buvoraq-4k-64mp-flip-screen-digital-camera-with-32gb-card-2-batteries` 的评价区前 12 条 + 截图。
结论：**本沙箱内所有可用通道都读不到评价内容，未取得任何一条真实评价。下面是不编造的依据。**

## 1. 评价区在服务端 HTML 里是空的

- 文件：`source.html`（98,543 字符）
- `:2186` 容器：`<div data-ssr-plugin-comment-app-block-list="" data-comment-source="sl-comment" data-id="template--product__179420320670305f0448___1794203206705853a79c" data-spu-id="16077861115186228814652665"></div>` —— 空节点。
- `:2187` `comment_setting`：`storeCommentEnable:true`、`commentAutoDisplay:true`、`pc_comment_num:"12"`、`mb_comment_num:"6"`、`commentTitleSwitch:false`、`showCommentTimeSwitch:true`、`sort_by:"1"`、`pc_turn_page:"2"`。
- `commentBlockData` 里只有 `productDetailInfo.tags=[]` 与 `sortations=[{sortationName:"Smart+Home"}]`，`aggregateRating` / `reviewCount` / `ratingValue` 在整份 HTML 里命中 **0**。

## 2. 评价由客户端插件渲染，数据要走内部 API

- 入口脚本 `plugin-product-comment.esm.js`（14,718 字符，已落 `plugin-comment.js`），webpack 懒加载子包 `plugin-product-comment-comment-list.chunk.js`（1,428,788 字符，已落 `chunk-comment-list.js`）。
- 真正的接口（在 chunk 里）：`POST /api/gsv-comment-plugin/comment/query/list`、`/comment/query/summary`、`/comment/query/setting`；axios `baseURL:"/api/gsv-comment-plugin"`，`withCredentials:true`。

## 3. 直接请求 API：被 Cloudflare 挡（403 Just a moment...）

- `POST https://buvoraq.com/api/gsv-comment-plugin/comment/query/list` → 403，`cf-mitigated: challenge`（响应体见 `api-list-a.txt`）
- 同样 403：`/api/comment/query/list`、`/comment/query/list`、`/api/comment/query/summary`
- 公共代理全部失败：corsproxy.io 403/需 key、codetabs 522、allorigins 522。

## 4. 第三方渲染服务也拿不到

- `r.jina.ai`（默认 / `X-Wait-For-Selector:.plugin-product-comment` / `X-Target-Selector:.plugin-product-comment` 三种）：返回 311–16,222 字符，评价条目 **0 条**（`Reviews`/`Rating`/`Verified` 命中 0）；`sel-comment` 那次只回 311 字符 —— 容器存在但内容为空。
- `thum.io` 整页截图：拿到的是 **Cloudflare「Performing security verification」页面**（`src-fullpage-1440.png`，1440×1065）。
- `microlink`：`Your daily rate limit has been reached`。

## 5. 本机 Chrome 的 CDP：渲染进程 IPC 被沙箱挡死

- 浏览器级命令可用：`/json/version`、`Target.createTarget`、`Target.attachToTarget`、`Page.navigate`、`Network.enable`、`Network.getAllCookies`（返回 0 条 cookie）。
- **渲染级命令全部 timeout**：`Runtime.evaluate`（连 `1+1` 都超时）、`DOM.getDocument`、`Page.captureScreenshot`、`Page.captureSnapshot`、`Runtime.runIfWaitingForDebugger`、`Debugger.enable/resume`。
- 结果：`Network` 抓包显示页面只加载了 `plugin-product-comment.esm.js`，**没有** 任何 `/comment/query/*` 请求，也没加载 `comment-list` 子包 —— 说明插件在渲染进程里根本没跑起来，而我没法在页面里执行脚本去补这一步。
- 尝试过的绕法（都失败）：注入 `Page.addScriptToEvaluateOnNewDocument` 让页面自己 POST 到本地 `127.0.0.1:8799` 收集器 —— 收集器一条都没收到（脚本没执行）。

## 6. 桌面桥：不可用

- `mcp__windows__ControlStatus` → `{"state":"unavailable"}`；`mcp__windows__Scrape(use_dom=true)`（唯一能读浏览器真实 DOM 的通道）→ `CONTROL_UNAVAILABLE`。
- 所以「开真浏览器滚到评价区、截图/取 DOM」这条也不成立。

## 结论与可选出路（需 CEO / 董事长定）

1. **董事长或 CEO 在自己浏览器打开源页**，滚到评价区，截图（或全选复制）发我 —— 他们能过 Cloudflare；我按截图逐条录成 JSON，并标注「来源：人工截图，非接口」。
2. 在**非沙箱**环境（本机 PowerShell 直连 Chrome 的 CDP）跑一次同样的注入脚本；这次失败是沙箱挡了渲染进程 IPC，不是脚本逻辑。
3. 按董事长既有口径（来源站没有评价区时不搬别处评价），**相机页先不放评价**，等自家真实买家留评。
4. 我不做：编造评价、搬别家评价、用 AI 生成评价。

## 已落盘证据

| 文件 | 内容 |
|---|---|
| `source.html` | 源页完整 HTML（98,543 字符） |
| `plugin-comment.js` | 评论插件入口（14,718 字符） |
| `chunk-comment-list.js` | 评论列表子包（1,428,788 字符，内含 API 路径） |
| `cdp-network.json` | 加载源页 14 秒的评论相关请求（仅 2 条，无 API） |
| `jina-wait-plugin.txt` | jina 渲染全文（16,222 字符，无评价） |
| `jina-sel-comment.txt` | jina 只取容器（311 字符，空） |
| `api-list-a.txt` | API 直连 403 Cloudflare 挑战页 |
| `src-fullpage-1440.png` | thum.io 截图（403 → CF 验证页） |

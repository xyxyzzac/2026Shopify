# TikTok Pixel 浏览器实测证据（2026-11-15 01:3x）

来源：老板个人 Chrome（已登录 Shopify 后台 admin.shopify.com/store/xhj8pg-ir）

| 文件 | 证明什么 |
|---|---|
| 01-customer-events-list-tiktok-installed.jpg | 设置 → 客户事件 列表里已有 **TikTok** 像素，状态 **服务器 + 网页**，已优化 |
| 02-customer-events-tiktok-row.jpg | 同上，TikTok 行 |
| 03-tiktok-pixel-detail-server-web-optimized.jpg | 点进 TikTok 像素详情：**服务器 / Web 两个绿灯 + 「已优化」+ 「访问已开启：已检测到引荐流量和…」** |
| 04-tiktok-app-installed.jpg | 后台「TikTok」App 已安装（TikTok Ads Ready，需关联 TikTok 用户账号才能投放） |

## 结论
- **TikTok 像素已由官方 App 安装并运行中（Web + 服务器/Events API）**，页面 HTML 里搜不到是正常现象（App 像素由 web-pixels-manager 运行时注入）。
- **不要再手贴邮件里的代码**：会生成第二个像素 → PageView/CompletePayment 双计 → 广告归因虚高。
- 邮件里的像素 ID：**DBS9BFJC77U80KC0LM40**（从老板 Gmail 该邮件列表摘要读到，未取到完整代码原文）。待确认：App 绑定的 pixel 是否就是这个 ID（TikTok Events Manager 或 App 内看一次即可）。

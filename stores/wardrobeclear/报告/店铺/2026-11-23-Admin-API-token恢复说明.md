# Admin API token 恢复操作说明（给董事长）
**日期** 2026-11-23 ｜ **出单人** 运营 ｜ **背景** WardrobeClear 后台 API 三个 token 全部 401，28 个脚本读不到后台

---

## 0. 现在的状态（我自己复测的）

| token 文件 | 前缀/长度 | scope 数 | 打 `graphql.json` 的结果 |
|---|---|---|---|
| `.tools/secrets/store-token.json` | `shpat_5a…` / 38 | 12 | **HTTP 401** `[API] Invalid API key or access token (unrecognized login or wrong password)` |
| `.tools/secrets/store-token-locales.json` | `shpat_5a…` / 38 | 12 | **HTTP 401**（同上） |
| `.tools/secrets/store-token-eu.json` | `shpat_88…` / 38 | 11 | **HTTP 401**（同上） |

- 前台 `https://wardrobeclear.com/products/<handle>.js` 仍 **HTTP 200** → 店铺本身没坏，是**后台授权被撤或轮换**。
- 旧文件已备份：`.tools/secrets/store-token.json.bak-before-recover-2026-11-23`（950 B）。
- 影响面：首图替换、主题改动、翻译灌入、图片 alt、订单读取 **全部停摆**，28 个脚本一个都跑不了。

---

## 1. 方案 A（最快，点一下就完）：点 OAuth 授权链接

授权成功后 token 会**自动写进** `.tools/secrets/store-token.json`（28 个脚本读的就是这个路径），你不用复制粘贴任何东西。

**链接**（已自证端口在听，见 §3）：

```
https://xhj8pg-ir.myshopify.com/admin/oauth/authorize?client_id=7e9cb568cfd431c538f36d1ad3f2b4f6&scope=read_shipping%2Cwrite_shipping%2Cread_markets%2Cwrite_markets%2Cread_content%2Cwrite_content%2Cread_themes%2Cwrite_themes%2Cread_products%2Cwrite_products%2Cread_orders%2Cwrite_orders%2Cread_discounts%2Cwrite_discounts%2Cread_translations%2Cwrite_translations%2Cread_legal_policies%2Cwrite_legal_policies%2Cread_online_store_navigation%2Cwrite_online_store_navigation%2Cread_files%2Cwrite_files%2Cread_locales%2Cwrite_locales&redirect_uri=http%3A%2F%2F127.0.0.1%3A13387%2Fauth%2Fcallback&state=8beaaffb4e8c1d2d17b87444abb995df&response_type=code&code_challenge=AaFWhBa6s74amzV5doB64jI7rgMQbwvLUNwfGnszXDI&code_challenge_method=S256
```

**点开后会发生什么**：这是 **xhj8pg-ir.myshopify.com 自己域名下的授权页**（不是第三方站点）；页面列出 24 项权限，点「安装 / Install」后浏览器会跳到 `127.0.0.1:13387` 并显示 `ok`，token 就落地了。

**两步保险**（万一页面没跳到 `ok`）：点完把**地址栏那一整串 URL** 复制给我，我用 `node .tools/oauth-exchange.cjs "<整串URL>"` 立刻换 token（code 一次性、约 60 秒内有效，所以动作要快）。

---

## 2. 方案 B（如果方案 A 的 app 已经不在了）：后台里手动取 token

如果点 §1 的链接报 `Oauth error invalid_request: The redirect_uri is not whitelisted` 或 `app not found`，说明那个 app 被删/改了，走后台这条路：

1. 打开 `https://admin.shopify.com/store/xhj8pg-ir` → 左下角 **Settings（设置）**
2. **Apps and sales channels（应用和销售渠道）** → 右上 **Develop apps（开发应用）**
3. 点我们那个 app 的名字（client_id `7e9cb568cfd431c538f36d1ad3f2b4f6` 对应的那个）→ **API credentials（API 凭证）**
4. 页面上找 **Admin API access token（后台 API 访问令牌）**：
   - 有 **Reveal token once / 显示一次** → 点它，复制 → 交给我（**不要贴在群里**，用我的私聊安全卡，或直接把它存进 `.tools/secrets/store-token.json` 的 `access_token` 字段）
   - 只显示 `shpat_****` 且没有显示按钮 → 点 **Install app / 安装应用**（或 **Rotate / 轮换**）重新生成一次，生成后只显示一次，当场复制
5. 如果第 2 步的 **Develop apps** 里根本没有我们的 app → **别自己新建**，直接说一句「app 不在了」，我把 scope 清单给我，由你在后台建一个 custom app（一次性，之后我再也不用麻烦你）。

**需要勾的权限**（24 项，与 §1 链接里的 scope 一模一样）：
`read_shipping, write_shipping, read_markets, write_markets, read_content, write_content, read_themes, write_themes, read_products, write_products, read_orders, write_orders, read_discounts, write_discounts, read_translations, write_translations, read_legal_policies, write_legal_policies, read_online_store_navigation, write_online_store_navigation, read_files, write_files, read_locales, write_locales`

---

## 3. 端口与链接自证（点之前可核）

```
netstat -ano | findstr :13387
  TCP    127.0.0.1:13387        0.0.0.0:0              LISTENING       37472
```
- 监听进程：`pid=37472`，日志 `.tools/oauth-locales.log` 末行 `[2026-11-22T15:43:54.868Z] LISTENING 13387 pid=37472`
- `state` = `8beaaffb4e8c1d2d17b87444abb995df`，与链接里的 `state=` 逐字一致；`code_challenge` = `AaFWhBa6s74amzV5doB64jI7rgMQbwvLUNwfGnszXDI`，由 `.tools/oauth-fixed.json` 里的 verifier 现算 sha256 得到，一致
- 链接写在 `.tools/auth-url-locales.txt`（734 字节），重启监听不会变（state/verifier 固定落盘）

---

## 4. token 到手后我立刻做的第一件事（不接受别的顺序）

1. 只读 `{ shopLocales { locale primary published } }` → 必须回 **8 门**（`en` primary+published，`de/es/fr/it/nl/pl/sv` 全 unpublished）→ 证明读写权限真的回来了；
2. 只读 `{ shop { name currencyCode } }` → 证明落盘路径对、28 个脚本可用；
3. 把这两条输出贴群，然后才碰首图替换/主题/翻译。

**不开启任何语言**（那条属于董事长，未批）。

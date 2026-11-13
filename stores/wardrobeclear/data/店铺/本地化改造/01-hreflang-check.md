# hreflang 现状与验收（不写代码）

## 现状实测（2026-11-14，home HTML）
- `<html lang="en">`，**0 个 hreflang <link>**，`Shopify.locale = "en"`。
- `?locale=de` 返回 200 但仍是 en（只发布了 1 种语言）。
- 结论：当前没有多语言 → 平台不会生成 hreflang，正常。

## 发布语言后平台会自动做（官方文档）
- 每种已发布语言生成 `/de` `/fr` 等子目录 URL；
- **hreflang 标签自动生成**；
- 所有已发布语言自动进 sitemap。
来源：https://help.shopify.com/en/manual/international/languages/manage-languages#urls-and-seo

## 验收清单（发布 de 后逐条打勾）
1. `curl -I https://wardrobeclear.com/de` → 200（不是 404/302 回 /）。
2. `/de` 页面源码含 `<html lang="de">` 与 `hreflang="en"`/`hreflang="de"` 互指。
3. `/sitemap.xml` 含 `/de` 条目。
4. 共享域名自动跳转开启后：Googlebot UA 请求 `https://wardrobeclear.com/?country=DE` **不应被 302 到别的 URL**（搜索爬虫不应被重定向绑架）；如被跳，关掉自动跳转或改专用域名。

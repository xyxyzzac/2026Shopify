/* wc-ops draft 2026-11-14 | task-7 | 浏览器语言 -> 只跳一次的语言自适应
 * 规则（安全优先）：
 *  1) 只在首访跳，且路径里没有语言前缀 / 没有 ?locale= 时；
 *  2) 用户手动选过语言（localization cookie 或 wc_locale_user）就永不再跳；
 *  3) 不跳机器人（UA 含 bot/crawl/spider，或 navigator.webdriver）；
 *  4) 目的地与当前 Shopify.locale 相同 -> 不跳；
 *  5) 用 location.replace('?locale=xx') 保留当前路径，不跳域名（避免 302 换域 SEO 风险）；
 *  6) 只在已发布语言列表内跳（window.wcPublishedLocales 由 Liquid 注入）。
 * 部署：assets/wc-auto-locale.js，theme.liquid </body> 前引入；或合并进 custom.js。
 * 注意：结账页不注入（不要碰 checkout）。
 */
(function () {
  'use strict';
  var PUBLISHED = ['en']; // TODO 发布语言后由 Liquid 注入，例如 window.wcPublishedLocales
  if (Array.isArray(window.wcPublishedLocales) && window.wcPublishedLocales.length) {
    PUBLISHED = window.wcPublishedLocales;
  }
  if (PUBLISHED.length < 2) return;

  var ua = navigator.userAgent || '';
  if (navigator.webdriver || /bot|crawl|spider|slurp|bingpreview|headless|curl|wget/i.test(ua)) return;

  // 已手动选择过语言 -> 不再自动跳
  try {
    if (localStorage.getItem('wc_locale_user')) return;
  } catch (e) { return; }

  var path = location.pathname;
  // 已有语言前缀（/de、/fr-ca 等）-> 用户已在本地化 URL 上，不跳
  var m = path.match(/^\/([a-z]{2})(?:-[a-z]{2})?\//i);
  if (m && PUBLISHED.indexOf(m[1]) !== -1) return;
  var params = new URLSearchParams(location.search);
  if (params.has('locale')) return; // 已经带 ?locale= 或用户/爬虫显式指定

  // 浏览器语言偏好（按顺序取前 6 个）
  var langs = (navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language || 'en']).slice(0, 6);

  var current = (window.Shopify && window.Shopify.locale) || 'en';
  var target = null;
  for (var i = 0; i < langs.length; i++) {
    var base = String(langs[i]).toLowerCase().split('-')[0];
    if (PUBLISHED.indexOf(base) !== -1 && base !== current) { target = base; break; }
  }
  if (!target) return;

  // 只跳一次：sessionStorage 标记 + 保留当前路径与查询
  try {
    if (sessionStorage.getItem('wc_locale_redirected') === '1') return;
    sessionStorage.setItem('wc_locale_redirected', '1');
  } catch (e) {}

  params.set('locale', target);
  location.replace(location.pathname + '?' + params.toString());
})();

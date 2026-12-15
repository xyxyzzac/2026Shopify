// L2 语言+货币双下拉：改副本主题 190232166633 的两个 snippet（默认 dry-run，--apply 才写）
// 只改：snippets/hdt_currency.liquid（currency_type=="1" 分支）、snippets/popover-currencies.liquid（同分支）
// 保留原文件的 else 分支（currency_type=="2"）一字不动
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../../..');
const OUT = __dirname;
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, '.tools/secrets/store-token.json'), 'utf8')).access_token;
const REST = 'https://xhj8pg-ir.myshopify.com/admin/api/2024-10';
const THEME = process.env.L2_THEME || '190232166633';
const APPLY = process.argv.includes('--apply');
const H = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };

function must(cond, msg) { if (!cond) { console.error('断言失败: ' + msg); process.exit(2); } }

async function getAsset(key) {
  const r = await fetch(`${REST}/themes/${THEME}/assets.json?asset[key]=${encodeURIComponent(key)}`, { headers: H });
  const j = await r.json();
  must(j.asset && typeof j.asset.value === 'string', `${key} 读不到: ` + JSON.stringify(j).slice(0, 200));
  return j.asset.value;
}
async function putAsset(key, value) {
  const r = await fetch(`${REST}/themes/${THEME}/assets.json`, { method: 'PUT', headers: H, body: JSON.stringify({ asset: { key, value } }) });
  const j = await r.json();
  return { status: r.status, j };
}

// ---------- 新内容：顶部两个按钮（语言 + 货币），不再有国家按钮 ----------
const NEW_CURRENCY_HEAD = `{%- assign flag_currency = true -%}
{%- if settings.currency_type == "1" -%}
  <div class="hdt-loc-group" data-type="1">
    {%- if localization.available_languages.size > 1 -%}
    <button class="hdt-loc-btn hdt-loc-btn--lang" aria-controls="popover-languages" aria-haspopup="dialog" aria-label="Language">
      <span data-name-current-language>{{ localization.language.endonym_name | default: localization.language.iso_code }}</span>
      <svg class="hdt-icon-select-arrow hdt-inline-block" role="presentation" viewBox="0 0 19 12" width="10"><polyline fill="none" stroke="currentColor" points="17 2 9.5 10 2 2" fill-rule="evenodd" stroke-width="2" stroke-linecap="square"></polyline></svg>
    </button>
    {%- endif -%}
    {%- assign cur_seen = '' -%}
    {%- for c in localization.available_countries -%}
      {%- assign cc = c.currency.iso_code -%}
      {%- unless cur_seen contains cc -%}{%- assign cur_seen = cur_seen | append: cc | append: ',' -%}{%- endunless -%}
    {%- endfor -%}
    {%- if cur_seen != '' and localization.available_countries.size > 1 -%}
    <button class="hdt-loc-btn hdt-loc-btn--currency" aria-controls="popover-currency" aria-haspopup="dialog" aria-label="Currency" title="Currency">
      <span data-name-current-currency>{{ cart.currency.iso_code }}</span>
      <svg class="hdt-icon-select-arrow hdt-inline-block" role="presentation" viewBox="0 0 19 12" width="10"><polyline fill="none" stroke="currentColor" points="17 2 9.5 10 2 2" fill-rule="evenodd" stroke-width="2" stroke-linecap="square"></polyline></svg>
    </button>
    {%- endif -%}
  </div>
  <style>
    .hdt-top-bar__cur .hdt-loc-group{display:inline-flex;align-items:center;vertical-align:middle;gap:0}
    .hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn{display:inline-flex;align-items:center;gap:.5rem;background:transparent;border:0;padding:0;color:rgb(var(--color-foreground));font-size:var(--text-base);line-height:normal;white-space:nowrap;cursor:pointer}
    .hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn+.hdt-loc-btn{margin-inline-start:1.2rem;padding-inline-start:1.2rem;border-inline-start:.1rem solid rgb(var(--color-line-border))}
    .hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn svg{width:1rem;height:auto;margin-inline-start:.4rem}
    .hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn--currency{letter-spacing:.02em}
    @media (max-width:767px){.hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn{font-size:1.2rem}.hdt-top-bar__cur .hdt-loc-group .hdt-loc-btn+.hdt-loc-btn{margin-inline-start:.8rem;padding-inline-start:.8rem}}
  </style>
`;

// ---------- 新内容：两个弹层（语言列表动态、货币只放 USD/EUR/GBP 里实际可用的） ----------
const NEW_POPOVERS = `{%- assign flag_currency = true -%}
{%- if settings.currency_type == "1" -%}
  {%- assign cur_seen = '' -%}
  {%- for c in localization.available_countries -%}
    {%- assign cc = c.currency.iso_code -%}
    {%- unless cur_seen contains cc -%}{%- assign cur_seen = cur_seen | append: cc | append: ',' -%}{%- endunless -%}
  {%- endfor -%}
  <hdt-popover class="hdt-popover-currencies hdt-popover hdt-dropdown hdt-hidden hdt-text-start hdt-current-scrollbar hdt-flag-size-sm" id="popover-languages" placement="bottom" color-scheme="{{ settings.color_scheme_dialog }}" config='{ "closeRichlistSelect": true }'>
    <style>
      .hdt-fixed-localization{min-width:208px;padding:8px 0}
      .hdt-fixed-localization a,.hdt-fixed-localization button{display:flex;align-items:center;gap:8px;padding:8px 16px;font-size:13px;line-height:1.4;color:inherit;text-decoration:none;white-space:nowrap;background:transparent;border:0;width:100%;text-align:start;cursor:pointer}
      .hdt-fixed-localization a:hover,.hdt-fixed-localization button:hover{background:rgb(var(--color-foreground) / .06)}
      .hdt-fixed-localization a[aria-current="true"],.hdt-fixed-localization button[aria-current="true"]{font-weight:600}
      .hdt-fixed-localization a img{width:18px;height:auto;flex:none}
      .hdt-fixed-localization--currency{min-width:184px}
      @media (max-width:767px){.hdt-fixed-localization{min-width:200px}.hdt-fixed-localization a,.hdt-fixed-localization button{padding:10px 16px;font-size:13px}}
    </style>
    <form method="post" action="/localization" accept-charset="UTF-8">
      <input type="hidden" name="form_type" value="localization">
      <input type="hidden" name="utf8" value="✓">
      <input type="hidden" name="_method" value="put">
      <input type="hidden" name="return_to" value="{{ request.path }}">
      <input type="hidden" name="country_code" value="{{ localization.country.iso_code }}">
      <input type="hidden" name="currency_code" value="{{ cart.currency.iso_code }}">
      <div class="hdt-fixed-localization" role="listbox" aria-label="Language">
        {%- for language in localization.available_languages -%}
          <button type="submit" name="language_code" value="{{ language.iso_code }}" role="option" aria-current="{% if language.iso_code == localization.language.iso_code %}true{% else %}false{% endif %}">
            <span>{{ language.endonym_name | default: language.iso_code }} ({{ language.iso_code | upcase }})</span>
          </button>
        {%- endfor -%}
      </div>
    </form>
  </hdt-popover>

  <hdt-popover class="hdt-popover-currency hdt-popover hdt-dropdown hdt-hidden hdt-text-start hdt-current-scrollbar" id="popover-currency" placement="bottom" color-scheme="{{ settings.color_scheme_dialog }}" config='{ "closeRichlistSelect": true }'>
    <form method="post" action="/localization" accept-charset="UTF-8">
      <input type="hidden" name="form_type" value="localization">
      <input type="hidden" name="utf8" value="✓">
      <input type="hidden" name="_method" value="put">
      <input type="hidden" name="return_to" value="{{ request.path }}">
      <input type="hidden" name="country_code" value="{{ localization.country.iso_code }}">
      <input type="hidden" name="language_code" value="{{ localization.language.iso_code }}">
      <div class="hdt-fixed-localization hdt-fixed-localization--currency" role="listbox" aria-label="Currency">
        {%- if cur_seen contains 'USD' -%}<button type="submit" name="currency_code" value="USD" role="option" aria-current="{% if cart.currency.iso_code == 'USD' %}true{% else %}false{% endif %}"><span>USD · US Dollar</span></button>{%- endif -%}
        {%- if cur_seen contains 'EUR' -%}<button type="submit" name="currency_code" value="EUR" role="option" aria-current="{% if cart.currency.iso_code == 'EUR' %}true{% else %}false{% endif %}"><span>EUR · Euro</span></button>{%- endif -%}
        {%- if cur_seen contains 'GBP' -%}<button type="submit" name="currency_code" value="GBP" role="option" aria-current="{% if cart.currency.iso_code == 'GBP' %}true{% else %}false{% endif %}"><span>GBP · British Pound</span></button>{%- endif -%}
      </div>
    </form>
  </hdt-popover>
`;

(async () => {
  const log = { at: new Date().toISOString(), theme: THEME, apply: APPLY, files: [] };

  // ---- 文件 1：snippets/hdt_currency.liquid
  const curKey = 'snippets/hdt_currency.liquid';
  const curBefore = await getAsset(curKey);
  const curLines = curBefore.split('\n');
  must(curLines[0].includes('assign flag_currency'), 'hdt_currency 首行不是 flag_currency');
  // 分界必须取「supported_currencies 那段之前最近的 else」，不能取文件里第一个 else（is_eu 分支里也有 else）
  const curSup = curLines.findIndex(l => l.includes('assign supported_codes = settings.supported_currencies'));
  must(curSup > 20, 'hdt_currency 找不到 supported_codes 行');
  let elseIdx = -1;
  for (let i = curSup; i >= 0; i--) { if (curLines[i].trim() === '{%- else -%}') { elseIdx = i; break; } }
  must(elseIdx > 10, 'hdt_currency 找不到 if/else 分界');
  const curAfter = NEW_CURRENCY_HEAD + curLines.slice(elseIdx).join('\n');

  // 断言：新头里没有国家下拉残留；else 分支原样保留
  must(!/\?country=/.test(curAfter), 'hdt_currency 仍有 ?country=');
  must(curAfter.includes('popover-languages') && curAfter.includes('popover-currency'), 'hdt_currency 缺少两个 aria-controls');
  must(!curAfter.includes('popover-countries'), 'hdt_currency 仍有 popover-countries');
  must(curAfter.includes(curLines.slice(elseIdx).join('\n').slice(0, 80)), 'hdt_currency else 分支未原样保留');

  // ---- 文件 2：snippets/popover-currencies.liquid
  const popKey = 'snippets/popover-currencies.liquid';
  const popBefore = await getAsset(popKey);
  const popLines = popBefore.split('\n');
  const popSup = popLines.findIndex(l => l.includes('assign supported_codes = settings.supported_currencies'));
  must(popSup > 20, 'popover-currencies 找不到 supported_codes 行');
  let popElse = -1;
  for (let i = popSup; i >= 0; i--) { if (popLines[i].trim() === '{%- else -%}') { popElse = i; break; } }
  must(popElse > 20, 'popover-currencies 找不到 if/else 分界');
  const popTail = popLines.slice(popElse).join('\n');
  const popAfter = NEW_POPOVERS + popTail;

  must(!/\?country=/.test(popAfter), 'popover-currencies 仍有 ?country=');
  must(popAfter.includes('name="language_code"') && popAfter.includes('name="currency_code"'), '弹层缺 language_code / currency_code 提交字段');
  must(popAfter.includes('localization.available_languages'), '语言未用 available_languages 动态渲染');
  must(!popAfter.includes('id="popover-countries"'), '仍有国家弹层');
  must(popTail.slice(0, 60) === popLines.slice(popElse).join('\n').slice(0, 60), 'else 分支未原样保留');

  log.files.push({ key: curKey, beforeBytes: Buffer.byteLength(curBefore), beforeLines: curLines.length, afterBytes: Buffer.byteLength(curAfter), afterLines: curAfter.split('\n').length });
  log.files.push({ key: popKey, beforeBytes: Buffer.byteLength(popBefore), beforeLines: popLines.length, afterBytes: Buffer.byteLength(popAfter), afterLines: popAfter.split('\n').length });

  for (const f of log.files) console.log(`${f.key}: ${f.beforeLines}行/${f.beforeBytes}B → ${f.afterLines}行/${f.afterBytes}B`);

  if (!APPLY) {
    fs.writeFileSync(path.join(OUT, 'l2-dryrun.json'), JSON.stringify(log, null, 2), 'utf8');
    console.log('\n[dry-run] 未写店。加 --apply 才写。');
    return;
  }

  // 备份 + 写入
  fs.writeFileSync(path.join(OUT, 'backup-hdt_currency.before.liquid'), curBefore, 'utf8');
  fs.writeFileSync(path.join(OUT, 'backup-popover-currencies.before.liquid'), popBefore, 'utf8');

  const r1 = await putAsset(curKey, curAfter);
  must(r1.status === 200 && !r1.j.errors, `写 ${curKey} 失败: ` + JSON.stringify(r1).slice(0, 300));
  const r2 = await putAsset(popKey, popAfter);
  must(r2.status === 200 && !r2.j.errors, `写 ${popKey} 失败: ` + JSON.stringify(r2).slice(0, 300));

  // 回读
  const rb1 = await getAsset(curKey);
  const rb2 = await getAsset(popKey);
  const checks = [
    ['hdt_currency 含 popover-languages', rb1.includes('popover-languages')],
    ['hdt_currency 含 popover-currency', rb1.includes('popover-currency')],
    ['hdt_currency 无 popover-countries', !rb1.includes('popover-countries')],
    ['hdt_currency 无 ?country=', !/\?country=/.test(rb1)],
    ['popover 含 language_code 字段', rb2.includes('name="language_code"')],
    ['popover 含 currency_code 字段', rb2.includes('name="currency_code"')],
    ['popover 用 available_languages 动态', rb2.includes('localization.available_languages')],
    ['popover 无 ?country=', !/\?country=/.test(rb2)],
    ['popover 无 popover-countries', !rb2.includes('id="popover-countries"')],
    ['else 分支保留（currency_type=="2"）', rb1.includes('supported_currencies') && rb2.includes('supported_currencies')],
  ];
  log.readback = checks.map(([label, pass]) => ({ label, pass }));
  const allPass = checks.every(([, p]) => p);
  log.allPass = allPass;

  for (const [l, p] of checks) console.log(`${p ? 'OK ' : 'FAIL'} ${l}`);
  fs.writeFileSync(path.join(OUT, 'l2-apply-result.json'), JSON.stringify(log, null, 2), 'utf8');
  console.log('\n' + (allPass ? '全部回读通过' : '有回读失败') + '；结果写 l2-apply-result.json');
  if (!allPass) process.exit(3);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });

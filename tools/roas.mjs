#!/usr/bin/env node
/**
 * tools/roas.mjs — WardrobeClear 投放日报：真实 ROAS + 拒付双口径
 *
 * 用法:
 *   node tools/roas.mjs --tiktok <csv> --disputes <csv> --out <md> [--month YYYY-MM]
 *
 * 依赖: 仅 node:fs 与 node:path，无第三方包。
 *
 * 口径（唯一权威，不得修改）:
 *   真实 ROAS = (GMV - 退款 - 拒付金额 - 拒付手续费) / 广告花费
 *   内部 DRR 预警线 3%（观察线 0.8%，仅提示，不升级）
 *   Visa VAMP = (拒付 + TC40 欺诈) / 当月成功交易      硬线 1.5%
 *   Mastercard ECM = 当月拒付 / 上月成功交易            硬线 1.5% 且 >= 100 笔
 *   VAMP 与 ECM 必须分别计算、分别输出，不得合并。
 *
 * 退出码: 0 = 生成成功（即使指标为 N/A，也会在报告里标注数据不足）；1 = 参数或文件错误。
 */

import fs from "node:fs";
import path from "node:path";

/* ------------------------------------------------------------------ *
 * 1. 阈值（写死，改这里等于改口径）
 * ------------------------------------------------------------------ */

const THRESHOLDS = Object.freeze({
  DRR_WARN: 0.03,
  DRR_OBSERVE: 0.008,
  VAMP_LINE: 0.015,
  ECM_LINE: 0.015,
  ECM_MIN_TXN: 100,
});

const USAGE = [
  "用法:",
  "  node tools/roas.mjs --tiktok <csv> --disputes <csv> --out <md> [--month YYYY-MM]",
  "",
  "参数:",
  "  --tiktok    TikTok 投放明细 CSV（必填，列: date,campaign,adgroup,ad,spend,...）",
  "  --disputes  Oceanpayment 支付/拒付流水 CSV（必填，列名容错）",
  "  --out       输出 Markdown 报告路径（必填，父目录会自动创建）",
  "  --month     报告月 YYYY-MM（可选，默认取 TikTok 花费最大的月份）",
  "  --help      打印本帮助",
].join("\n");

/* ------------------------------------------------------------------ *
 * 2. 通用工具
 * ------------------------------------------------------------------ */

class UsageError extends Error {}

const pad2 = (n) => String(n).padStart(2, "0");

function round2(n) {
  if (!Number.isFinite(n)) return n;
  const s = n < 0 ? -1 : 1;
  return (s * Math.round(Math.abs(n) * 100 + Number.EPSILON)) / 100;
}

function group3(intStr) {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function fmtMoney(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "N/A";
  const v = round2(n);
  const neg = v < 0;
  const parts = Math.abs(v).toFixed(2).split(".");
  return (neg ? "-" : "") + group3(parts[0]) + "." + parts[1];
}

function fmtInt(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "N/A";
  return group3(String(Math.round(n)));
}

function fmtPct(x, digits) {
  if (x === null || x === undefined || !Number.isFinite(x)) return "N/A";
  return (x * 100).toFixed(digits === undefined ? 2 : digits) + "%";
}

function fmtRatio(x) {
  if (x === null || x === undefined || !Number.isFinite(x)) return "N/A";
  return x.toFixed(2);
}

function safeDiv(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  return a / b;
}

function sumLine(values, fmtFn, max) {
  const cap = max === undefined ? 8 : max;
  if (!values.length) return "0.00";
  const shown = values.slice(0, cap).map(fmtFn === undefined ? fmtMoney : fmtFn);
  const more = values.length > cap ? " + ...（共 " + values.length + " 项）" : "";
  return shown.join(" + ") + more;
}

function sumEq(values) {
  const total = round2(values.reduce((s, v) => s + v, 0));
  if (values.length <= 1) return fmtMoney(total);
  return sumLine(values) + " = " + fmtMoney(total);
}

function str(v) {
  return v === undefined || v === null ? "" : String(v).trim();
}

function normKey(s) {
  return str(s)
    .replace(/^\uFEFF/, "")
    .toLowerCase()
    .replace(/[\s_\-./\\（）()【】\[\]"'“”‘’]/g, "");
}

/* ------------------------------------------------------------------ *
 * 3. CSV 解析（带引号、CRLF、BOM、分隔符自动识别、裸千分位修复）
 * ------------------------------------------------------------------ */

function detectDelimiter(text) {
  const line = text.split(/\r?\n/).find((l) => l.trim() !== "") || "";
  const counts = [
    [",", (line.match(/,/g) || []).length],
    ["\t", (line.match(/\t/g) || []).length],
    [";", (line.match(/;/g) || []).length],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ",";
}

function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const delim = detectDelimiter(src);
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
      continue;
    }
    if (c === '"') {
      inQuotes = true;
    } else if (c === delim) {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => str(c) !== ""));
}

/**
 * 裸千分位修复: 未加引号的 1,200.00 会被拆成 "1" 与 "200.00"，这里按原位拼回。
 * 仅在「列数多于表头」时调用，避免误伤正常数据。
 */
function repairWideRow(cells) {
  const out = [];
  for (const c of cells) {
    const prev = out.length ? out[out.length - 1] : undefined;
    if (prev !== undefined && /^-?\d+$/.test(prev) && /^\d{3}(\.\d+)?$/.test(c)) {
      out[out.length - 1] = prev + "," + c;
      continue;
    }
    out.push(c);
  }
  return out;
}

function readCsvFile(file) {
  const abs = path.resolve(file);
  if (!fs.existsSync(abs)) throw new UsageError("找不到文件: " + file);
  const st = fs.statSync(abs);
  if (!st.isFile()) throw new UsageError("不是普通文件: " + file);
  if (st.size === 0) throw new UsageError("文件为空: " + file);

  let text;
  try {
    text = fs.readFileSync(abs, "utf8");
  } catch (e) {
    throw new UsageError("读取失败: " + file + " (" + e.message + ")");
  }

  const table = parseCsv(text);
  if (table.length < 2) throw new UsageError("CSV 至少需要「表头 + 1 行数据」: " + file);

  const header = table[0];
  const rows = [];
  const warnings = [];

  for (let i = 1; i < table.length; i++) {
    let cells = table[i];
    if (cells.length > header.length) cells = repairWideRow(cells);
    if (cells.length > header.length) {
      warnings.push("第 " + (i + 1) + " 行列数(" + cells.length + ")多于表头(" + header.length + ")，多余列已忽略");
      cells = cells.slice(0, header.length);
    }
    while (cells.length < header.length) cells.push("");
    rows.push(cells);
  }

  return { header, rows, warnings, abs };
}

/* ------------------------------------------------------------------ *
 * 4. 列名映射（别名容错）
 * ------------------------------------------------------------------ */

function buildColumnMap(header, spec) {
  const norm = header.map(normKey);
  const map = {};
  const used = new Set();

  for (const field of Object.keys(spec)) {
    for (let i = 0; i < norm.length; i++) {
      if (used.has(i)) continue;
      const aliases = spec[field].map(normKey);
      if (aliases.indexOf(norm[i]) !== -1) {
        map[field] = i;
        used.add(i);
        break;
      }
    }
  }

  for (const field of Object.keys(spec)) {
    if (map[field] !== undefined) continue;
    for (let i = 0; i < norm.length; i++) {
      if (used.has(i)) continue;
      const aliases = spec[field].map(normKey);
      const hit = aliases.some((a) => a.length >= 2 && norm[i].indexOf(a) !== -1);
      if (hit) {
        map[field] = i;
        used.add(i);
        break;
      }
    }
  }
  return map;
}

const TIKTOK_SPEC = {
  date: ["date", "日期", "day", "stat_date", "统计日期"],
  campaign: ["campaign", "campaign_name", "广告计划", "计划", "campaignname"],
  adgroup: ["adgroup", "ad_group", "adgroup_name", "广告组", "组", "adgroupname"],
  ad: ["ad", "ad_name", "素材", "广告", "adname"],
  spend: ["spend", "花费", "消耗", "cost", "广告花费", "amount_spent"],
  impressions: ["impressions", "展示", "曝光", "展示数", "曝光量"],
  clicks: ["clicks", "点击", "点击数"],
  conversions: ["conversions", "转化", "转化数", "订单数", "conversion"],
  conversion_value: ["conversion_value", "转化金额", "gmv", "成交金额", "conversionvalue", "revenue", "销售额"],
  currency: ["currency", "币种", "货币", "ccy"],
};

const DISPUTE_SPEC = {
  date: ["date", "日期", "交易日期", "交易时间", "时间", "trade_date", "transaction_date", "created_at", "支付时间", "拒付日期", "dispute_date", "order_date", "day", "日"],
  order: ["order", "order_id", "order_no", "订单号", "订单编号", "单号", "invoice", "reference", "ref", "trade_no", "交易号"],
  brand: ["brand", "卡组织", "卡种", "card_brand", "card_type", "scheme", "卡类型", "network", "通道", "支付方式"],
  type: ["type", "类型", "交易类型", "拒付类型", "record_type", "txn_type", "kind", "事件", "类别", "category"],
  amount: ["amount", "金额", "交易金额", "拒付金额", "支付金额", "dispute_amount", "chargeback_amount", "value", "总额", "total", "gross"],
  fee: ["fee", "手续费", "拒付手续费", "dispute_fee", "chargeback_fee", "费用", "handling_fee", "处理费"],
  count: ["count", "笔数", "txn_count", "cnt", "数量", "qty", "transactions", "交易笔数"],
  status: ["status", "状态", "结果", "result", "outcome", "处理结果", "拒付状态"],
  currency: ["currency", "币种", "货币", "ccy"],
  note: ["note", "备注", "memo", "remark", "说明", "原因", "reason", "reason_code", "拒付原因"],
};

/* ------------------------------------------------------------------ *
 * 5. 值解析
 * ------------------------------------------------------------------ */

function toNumber(v) {
  if (v === undefined || v === null) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = str(v);
  if (!s) return null;
  let negParen = false;
  if (/^\(.*\)$/.test(s)) {
    negParen = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[¥￥$€£\s,]/g, "").replace(/USD|CNY|RMB/gi, "");
  if (!s || s === "-" || s === "--") return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negParen ? -n : n;
}

/**
 * 支持: 2026-11-05 / 2026/11/5 / 2026.11.05 / 2026年11月5日 / 20261105 /
 *       2026-11-05 14:22:03 / 2026-11（只到月）/ 11/05/2026
 * 返回 { iso: "YYYY-MM-DD", month: "YYYY-MM" } 或 null
 */
function parseDate(v) {
  const s = str(v);
  if (!s) return null;

  const mk = (y, m, d) => {
    if (!(y >= 1970 && y <= 2999)) return null;
    if (!(m >= 1 && m <= 12)) return null;
    if (!(d >= 1 && d <= 31)) return null;
    return { iso: y + "-" + pad2(m) + "-" + pad2(d), month: y + "-" + pad2(m) };
  };

  let m = s.match(/^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/);
  if (m) return mk(Number(m[1]), Number(m[2]), Number(m[3]));

  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return mk(Number(m[1]), Number(m[2]), Number(m[3]));

  m = s.match(/^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*月?$/);
  if (m) return mk(Number(m[1]), Number(m[2]), 1);

  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const y = Number(m[3]);
    if (a > 12 && b <= 12) return mk(y, b, a); // DD/MM/YYYY
    return mk(y, a, b); // MM/DD/YYYY（默认美式）
  }
  return null;
}

function prevMonthOf(ym) {
  const parts = ym.split("-");
  const y = Number(parts[0]);
  const mo = Number(parts[1]);
  const d = new Date(Date.UTC(y, mo - 2, 1));
  return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1);
}

/* ------------------------------------------------------------------ *
 * 6. 类型 / 卡组织归类
 * ------------------------------------------------------------------ */

const TYPE_RULES = [
  ["fraud", ["欺诈", "诈骗", "盗刷", "tc40", "fraud", "风险交易", "安全交易", "风险"]],
  ["refund", ["退款", "已退款", "部分退款", "refund", "refunded", "partialrefund", "returntocustomer"]],
  ["alert", ["调单", "拒付预警", "预警", "警报", "inquiry", "retrieval", "rdr", "ethoca", "alert", "cdrn", "prechargeback"]],
  ["dispute", ["拒付", "退单", "争议", "chargeback", "dispute", "reversal", "cb"]],
  ["success", ["成功", "成功交易", "交易成功", "支付成功", "扣款成功", "已支付", "success", "succeeded", "successful", "paid", "captured", "settled", "settle", "approved", "approve", "capture"]],
  ["fail", ["失败", "授权失败", "拒绝", "decline", "declined", "failed", "fail", "void", "取消", "撤销", "expired", "cancelled", "canceled"]],
];

function matchRules(value, rules) {
  const v = normKey(value);
  if (!v) return null;
  for (const rule of rules) {
    const hit = rule[1].some((alias) => {
      const a = normKey(alias);
      if (!a) return false;
      if (a.length <= 2) return v === a;
      return v.indexOf(a) !== -1;
    });
    if (hit) return rule[0];
  }
  return null;
}

const BRAND_RULES = [
  ["visa", ["visa", "维萨", "vbv", "visacredit", "visadebit"]],
  ["mastercard", ["mastercard", "master", "mc", "万事达", "maestro"]],
  ["amex", ["amex", "americanexpress", "运通"]],
  ["discover", ["discover"]],
  ["unionpay", ["unionpay", "银联", "chinunionpay"]],
  ["jcb", ["jcb"]],
];

const BRAND_LABEL = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  unionpay: "UnionPay",
  jcb: "JCB",
  unknown: "未标注",
};

function brandLabel(key) {
  return BRAND_LABEL[key] || key;
}

/* ------------------------------------------------------------------ *
 * 7. 读取 TikTok / 支付流水
 * ------------------------------------------------------------------ */

function loadTiktok(file) {
  const parsed = readCsvFile(file);
  const map = buildColumnMap(parsed.header, TIKTOK_SPEC);
  if (map.date === undefined) throw new UsageError("TikTok 文件缺少日期列（date / 日期）: " + file);
  if (map.spend === undefined) throw new UsageError("TikTok 文件缺少花费列（spend / 花费）: " + file);

  const warnings = parsed.warnings.slice();
  const rows = [];

  parsed.rows.forEach((cells, idx) => {
    const lineNo = idx + 2;
    const d = parseDate(cells[map.date]);
    if (!d) {
      warnings.push("TikTok 第 " + lineNo + " 行日期无法解析（" + str(cells[map.date]) + "），已跳过");
      return;
    }
    const spend = toNumber(cells[map.spend]);
    if (spend === null) {
      warnings.push("TikTok 第 " + lineNo + " 行花费无法解析（" + str(cells[map.spend]) + "），已跳过");
      return;
    }
    const pick = (idx2) => (idx2 === undefined ? 0 : toNumber(cells[idx2]) || 0);
    rows.push({
      line: lineNo,
      iso: d.iso,
      month: d.month,
      campaign: str(cells[map.campaign]) || "（未命名）",
      adgroup: str(cells[map.adgroup]),
      ad: str(cells[map.ad]),
      spend,
      impressions: pick(map.impressions),
      clicks: pick(map.clicks),
      conversions: pick(map.conversions),
      conversionValue: pick(map.conversion_value),
    });
  });

  if (!rows.length) throw new UsageError("TikTok 文件没有可用数据行: " + file);
  return { rows, warnings, header: parsed.header, meta: { file, rawRows: parsed.rows.length } };
}

function loadDisputes(file) {
  const parsed = readCsvFile(file);
  const map = buildColumnMap(parsed.header, DISPUTE_SPEC);
  if (map.date === undefined) throw new UsageError("支付文件缺少日期列（日期 / date）: " + file);

  const warnings = parsed.warnings.slice();
  const missing = [];
  if (map.type === undefined) missing.push("类型");
  if (map.amount === undefined) missing.push("金额");
  if (map.fee === undefined) missing.push("手续费");
  if (map.brand === undefined) missing.push("卡组织");

  if (missing.length) {
    warnings.push("支付文件缺列: " + missing.join("、") + "（缺「类型」= 全部行按拒付处理；缺「金额/手续费」= 按 0 计，真实 ROAS 会偏高）");
  }

  const rows = [];
  parsed.rows.forEach((cells, idx) => {
    const lineNo = idx + 2;
    const d = parseDate(cells[map.date]);
    if (!d) {
      warnings.push("支付第 " + lineNo + " 行日期无法解析（" + str(cells[map.date]) + "），已跳过");
      return;
    }
    const rawType = map.type === undefined ? "拒付" : str(cells[map.type]);
    const type = map.type === undefined ? "dispute" : matchRules(rawType, TYPE_RULES) || "unknown";
    const amount = map.amount === undefined ? 0 : toNumber(cells[map.amount]) || 0;
    const fee = map.fee === undefined ? 0 : toNumber(cells[map.fee]) || 0;
    const brandRaw = map.brand === undefined ? "" : str(cells[map.brand]);
    const brand = matchRules(brandRaw, BRAND_RULES) || "unknown";
    let count = 1;
    if (map.count !== undefined) {
      const c = toNumber(cells[map.count]);
      count = c === null || c <= 0 ? 1 : c;
    }
    rows.push({
      line: lineNo,
      iso: d.iso,
      month: d.month,
      order: map.order === undefined ? "" : str(cells[map.order]),
      brand,
      brandRaw,
      type,
      rawType,
      amount,
      fee,
      count,
      status: map.status === undefined ? "" : str(cells[map.status]),
      note: map.note === undefined ? "" : str(cells[map.note]),
    });
  });

  if (!rows.length) throw new UsageError("支付文件没有可用数据行: " + file);
  return { rows, warnings, header: parsed.header, missing, meta: { file, rawRows: parsed.rows.length } };
}

/* ------------------------------------------------------------------ *
 * 8. 按月汇总
 * ------------------------------------------------------------------ */

function emptyMonthAgg() {
  return {
    gmv: 0,
    refund: 0,
    disputeAmount: 0,
    disputeFee: 0,
    fraudAmount: 0,
    successCount: 0,
    disputeCount: 0,
    refundCount: 0,
    fraudCount: 0,
    alertCount: 0,
    unknownCount: 0,
    failCount: 0,
    brands: {},
    lists: { success: [], refund: [], dispute: [], fee: [] },
    brandRawSet: {},
  };
}

function aggMonth(rows) {
  const out = emptyMonthAgg();
  const bucket = (b) => {
    if (!out.brands[b]) {
      out.brands[b] = {
        successCount: 0,
        successAmount: 0,
        disputeCount: 0,
        disputeAmount: 0,
        disputeFee: 0,
        fraudCount: 0,
        refundCount: 0,
      };
    }
    return out.brands[b];
  };

  for (const r of rows) {
    const b = bucket(r.brand);
    if (r.type === "success") {
      out.successCount += r.count;
      out.gmv += r.amount;
      b.successCount += r.count;
      b.successAmount += r.amount;
      out.lists.success.push(r.amount);
    } else if (r.type === "refund") {
      out.refundCount += r.count;
      out.refund += r.amount;
      b.refundCount += r.count;
      out.lists.refund.push(r.amount);
    } else if (r.type === "dispute") {
      out.disputeCount += r.count;
      out.disputeAmount += r.amount;
      out.disputeFee += r.fee;
      b.disputeCount += r.count;
      b.disputeAmount += r.amount;
      b.disputeFee += r.fee;
      out.lists.dispute.push(r.amount);
      out.lists.fee.push(r.fee);
    } else if (r.type === "fraud") {
      out.fraudCount += r.count;
      out.fraudAmount += r.amount;
      b.fraudCount += r.count;
    } else if (r.type === "alert") {
      out.alertCount += r.count;
    } else if (r.type === "fail") {
      out.failCount += r.count;
    } else {
      out.unknownCount += r.count;
    }
  }

  out.gmv = round2(out.gmv);
  out.refund = round2(out.refund);
  out.disputeAmount = round2(out.disputeAmount);
  out.disputeFee = round2(out.disputeFee);
  out.fraudAmount = round2(out.fraudAmount);
  for (const k of Object.keys(out.brands)) {
    const b = out.brands[k];
    b.successAmount = round2(b.successAmount);
    b.disputeAmount = round2(b.disputeAmount);
    b.disputeFee = round2(b.disputeFee);
  }
  return out;
}

function brandAgg(agg, name) {
  return (
    agg.brands[name] || {
      successCount: 0,
      successAmount: 0,
      disputeCount: 0,
      disputeAmount: 0,
      disputeFee: 0,
      fraudCount: 0,
      refundCount: 0,
    }
  );
}

/* ------------------------------------------------------------------ *
 * 9. 状态判定
 * ------------------------------------------------------------------ */

function drrStatus(rate) {
  if (rate === null) return "na";
  if (rate >= THRESHOLDS.DRR_WARN) return "warn";
  if (rate >= THRESHOLDS.DRR_OBSERVE) return "observe";
  return "ok";
}

function vampStatus(rate) {
  if (rate === null) return "na";
  return rate >= THRESHOLDS.VAMP_LINE ? "warn" : "ok";
}

function ecmStatus(rate, denom) {
  if (rate === null || denom < THRESHOLDS.ECM_MIN_TXN) return "na";
  return rate >= THRESHOLDS.ECM_LINE ? "warn" : "ok";
}

const SEVERITY = { ok: 0, na: 0, observe: 1, warn: 2 };
const STATUS_ICON = { ok: "🟢", observe: "🟡", warn: "🔴", na: "⚪" };
const STATUS_TEXT = { ok: "正常", observe: "观察", warn: "预警", na: "数据不足" };

function statusCell(status, extra) {
  const icon = STATUS_ICON[status] || "⚪";
  const text = STATUS_TEXT[status] || "未知";
  return icon + " " + text + (extra ? "（" + extra + "）" : "");
}

function overallStatus(list) {
  let best = "ok";
  let sawNa = false;
  let any = false;
  for (const s of list) {
    if (s === "na") {
      sawNa = true;
      continue;
    }
    any = true;
    if (SEVERITY[s] > SEVERITY[best]) best = s;
  }
  if (!any && sawNa) return "na";
  return best;
}

/* ------------------------------------------------------------------ *
 * 10. Markdown 组装
 * ------------------------------------------------------------------ */

function table(header, rows) {
  const lines = [];
  lines.push("| " + header.join(" | ") + " |");
  lines.push("|" + header.map(() => "---").join("|") + "|");
  for (const r of rows) lines.push("| " + r.join(" | ") + " |");
  return lines.join("\n");
}

function codeBlock(lines) {
  return lines.map((l) => "    " + l).join("\n");
}

function nowStamp() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    pad2(d.getMonth() + 1) +
    "-" +
    pad2(d.getDate()) +
    " " +
    pad2(d.getHours()) +
    ":" +
    pad2(d.getMinutes())
  );
}

/* ------------------------------------------------------------------ *
 * 11. 报告生成
 * ------------------------------------------------------------------ */

function buildReport(ctx) {
  const { tiktok, ledger, reportMonth, argvLine, opts } = ctx;
  const prevMonth = prevMonthOf(reportMonth);

  const cur = aggMonth(ledger.rows.filter((r) => r.month === reportMonth));
  const prev = aggMonth(ledger.rows.filter((r) => r.month === prevMonth));

  const tiktokRows = tiktok.rows.filter((r) => r.month === reportMonth);
  const excludedTiktokMonths = Array.from(new Set(tiktok.rows.filter((r) => r.month !== reportMonth).map((r) => r.month))).sort();

  let spend = 0;
  let impressions = 0;
  let clicks = 0;
  let conversions = 0;
  let platformValue = 0;
  const campaignMap = new Map();
  for (const r of tiktokRows) {
    spend += r.spend;
    impressions += r.impressions;
    clicks += r.clicks;
    conversions += r.conversions;
    platformValue += r.conversionValue;
    const key = r.campaign;
    const c = campaignMap.get(key) || { spend: 0, value: 0, conversions: 0, clicks: 0, impressions: 0 };
    c.spend += r.spend;
    c.value += r.conversionValue;
    c.conversions += r.conversions;
    c.clicks += r.clicks;
    c.impressions += r.impressions;
    campaignMap.set(key, c);
  }
  spend = round2(spend);
  platformValue = round2(platformValue);

  // ---- 核心指标 ----
  const netRevenue = round2(cur.gmv - cur.refund - cur.disputeAmount - cur.disputeFee);
  // 本期没有任何「成功交易」记录时，GMV 是缺失而不是 0，ROAS 一律判 N/A，避免给出负值假象
  const hasGmv = cur.successCount > 0;
  const roasPlatform = safeDiv(platformValue, spend);
  const roasNominal = hasGmv ? safeDiv(cur.gmv, spend) : null;
  const roasReal = hasGmv ? safeDiv(netRevenue, spend) : null;
  const roasAfterRefund = hasGmv ? safeDiv(round2(cur.gmv - cur.refund), spend) : null;
  const refundRate = safeDiv(cur.refund, cur.gmv);
  const disputeRateAmount = safeDiv(cur.disputeAmount, cur.gmv);
  const netMargin = safeDiv(netRevenue, cur.gmv);

  // ---- Visa VAMP ----
  const visa = brandAgg(cur, "visa");
  const vampNum = visa.disputeCount + visa.fraudCount;
  const vampDen = visa.successCount;
  const vamp = safeDiv(vampNum, vampDen);
  const vampState = vampStatus(vamp);

  // ---- Mastercard ECM ----
  const mcCur = brandAgg(cur, "mastercard");
  const mcPrev = brandAgg(prev, "mastercard");
  const ecmNum = mcCur.disputeCount;
  const ecmDen = mcPrev.successCount;
  const ecm = safeDiv(ecmNum, ecmDen);
  const ecmEligible = ecmDen >= THRESHOLDS.ECM_MIN_TXN;
  const ecmState = ecmStatus(ecm, ecmDen);

  // ---- 内部 DRR ----
  const drr = safeDiv(cur.disputeCount, cur.successCount);
  const drrState = drrStatus(drr);

  const overall = overallStatus([vampState, ecmState, drrState]);

  // ---- 数据一致性 ----
  const cvDelta = round2(platformValue - cur.gmv);
  const cvDeltaRate = safeDiv(cvDelta, cur.gmv);
  const cvFlag = cvDeltaRate !== null && Math.abs(cvDeltaRate) >= 0.2;

  // ---- 文案 ----
  const L = [];
  const push = (...xs) => {
    for (const x of xs) L.push(x);
  };

  push("# 投放日报 · 真实 ROAS + 拒付双口径", "");

  const headline =
    overall === "warn"
      ? "卡组织硬线已踩线，优先级高于一切投放优化。"
      : overall === "observe"
      ? "内部 DRR 进入观察区，仅提示、不升级。"
      : overall === "na"
      ? "关键分母缺失，指标无法判定，先修数据。"
      : "三条线均在安全区。";

  push("> **结论：** " + statusCell(overall) + " — " + headline, "");

  push(
    table(
      ["项目", "内容"],
      [
        ["报告月", reportMonth],
        ["生成时间", nowStamp()],
        ["广告数据", opts.tiktokLabel],
        ["支付数据", opts.disputesLabel],
        ["上月（ECM 分母月）", prevMonth],
        ["口径版本", "DRR 3% 预警 / 0.8% 观察 · VAMP 1.5% · ECM 1.5% 且 ≥100 笔"],
      ]
    ),
    ""
  );

  /* ---------- 一、三种 ROAS ---------- */
  push("## 一、三种 ROAS", "");
  push(
    "| # | ROAS 口径 | 公式 | 分子 | 花费 | 结果 | 与真实 ROAS 差 |",
    "|---|---|---|---|---|---|---|",
    "| 1 | 平台 ROAS | 平台自报转化金额 ÷ 花费 | " +
      fmtMoney(platformValue) +
      " | " +
      fmtMoney(spend) +
      " | **" +
      fmtRatio(roasPlatform) +
      "** | " +
      (roasPlatform !== null && roasReal !== null ? (roasPlatform - roasReal >= 0 ? "+" : "") + fmtRatio(roasPlatform - roasReal) : "N/A") +
      " |",
    "| 2 | 名义 ROAS（GMV） | GMV ÷ 花费 | " +
      fmtMoney(cur.gmv) +
      " | " +
      fmtMoney(spend) +
      " | **" +
      fmtRatio(roasNominal) +
      "** | " +
      (roasNominal !== null && roasReal !== null ? (roasNominal - roasReal >= 0 ? "+" : "") + fmtRatio(roasNominal - roasReal) : "N/A") +
      " |",
    "| 3 | **真实 ROAS（北极星）** | (GMV − 退款 − 拒付金额 − 拒付手续费) ÷ 花费 | " +
      fmtMoney(netRevenue) +
      " | " +
      fmtMoney(spend) +
      " | **" +
      fmtRatio(roasReal) +
      "** | —（基准） |",
    ""
  );
  push(
    "> 辅助口径：扣退款后 ROAS = (GMV − 退款) ÷ 花费 = " +
      fmtMoney(round2(cur.gmv - cur.refund)) +
      " ÷ " +
      fmtMoney(spend) +
      " = " +
      fmtRatio(roasAfterRefund) +
      "。再扣掉拒付金额与拒付手续费才是真实 ROAS。",
    ""
  );

  /* ---------- 二、收入漏斗 ---------- */
  push("## 二、收入漏斗（报告月）", "");
  push(
    table(
      ["项目", "金额", "占 GMV", "说明"],
      [
        ["GMV（成功交易金额）", fmtMoney(cur.gmv), "100.00%", "支付侧成功交易合计"],
        ["− 退款", fmtMoney(cur.refund), fmtPct(safeDiv(cur.refund, cur.gmv)), "退款率 " + fmtPct(refundRate)],
        ["− 拒付金额", fmtMoney(cur.disputeAmount), fmtPct(disputeRateAmount), "全部拒付，含已赢回"],
        ["− 拒付手续费", fmtMoney(cur.disputeFee), fmtPct(safeDiv(cur.disputeFee, cur.gmv)), "无论输赢都收"],
        ["**= 净收入**", "**" + fmtMoney(netRevenue) + "**", "**" + fmtPct(netMargin) + "**", "真实 ROAS 的分子"],
        ["广告花费", fmtMoney(spend), "—", "不进漏斗，作分母"],
      ]
    ),
    ""
  );
  push(
    "- 退款率 = " + fmtMoney(cur.refund) + " ÷ " + fmtMoney(cur.gmv) + " = **" + fmtPct(refundRate) + "**",
    "- 拒付金额率 = " + fmtMoney(cur.disputeAmount) + " ÷ " + fmtMoney(cur.gmv) + " = **" + fmtPct(disputeRateAmount) + "**",
    ""
  );

  /* ---------- 三、拒付双口径 ---------- */
  push("## 三、拒付双口径（分别计算，禁止合并）", "");
  push("### 3.1 Visa VAMP（当月）", "");
  push(
    table(
      ["项目", "数值", "备注"],
      [
        ["Visa 当月拒付笔数", fmtInt(visa.disputeCount), "当月口径"],
        ["Visa 当月 TC40 欺诈笔数", fmtInt(visa.fraudCount), "欺诈计入 VAMP 分子"],
        ["分子 = 拒付 + 欺诈", fmtInt(vampNum), "—"],
        ["分母 = Visa 当月成功交易笔数", fmtInt(vampDen), "—"],
        ["VAMP = 分子 ÷ 分母", "**" + fmtPct(vamp) + "**", "硬线 " + fmtPct(THRESHOLDS.VAMP_LINE)],
        ["状态", statusCell(vampState), vampState === "warn" ? "已超硬线，立即降拒付" : "线内"],
      ]
    ),
    ""
  );
  push("### 3.2 Mastercard ECM（当月拒付 ÷ 上月成功交易）", "");
  push(
    table(
      ["项目", "数值", "备注"],
      [
        ["Mastercard 当月拒付笔数", fmtInt(ecmNum), "分子只看当月"],
        ["Mastercard " + prevMonth + " 成功交易笔数", fmtInt(ecmDen), "分母用上月（跨月）"],
        ["分母是否 ≥" + THRESHOLDS.ECM_MIN_TXN + " 笔", ecmEligible ? "是（参与考核）" : "否（不考核）", "卡组织门槛"],
        ["ECM = 分子 ÷ 分母", "**" + fmtPct(ecm) + "**", "硬线 " + fmtPct(THRESHOLDS.ECM_LINE)],
        ["状态", statusCell(ecmState, ecmEligible ? "" : "交易 <" + THRESHOLDS.ECM_MIN_TXN + " 笔"), ecmEligible ? (ecmState === "warn" ? "已超硬线，立即降拒付" : "线内") : "分母不足，暂不判定"],
      ]
    ),
    ""
  );
  push(
    "> **两套口径不可互换：** VAMP 分子含 TC40 欺诈、分母取当月、只算 Visa；ECM 分子只含拒付、分母取**上月**、只算 Mastercard，且分母不足 100 笔不考核。任何一天都必须分别看两张表。",
    ""
  );

  /* ---------- 四、内部 DRR ---------- */
  push("## 四、内部 DRR（唯一预警线 " + fmtPct(THRESHOLDS.DRR_WARN) + "）", "");
  push(
    table(
      ["项目", "数值", "说明"],
      [
        ["当月拒付笔数", fmtInt(cur.disputeCount), "含已赢回的拒付"],
        ["当月成功交易笔数", fmtInt(cur.successCount), "全部卡组织合计"],
        ["DRR = 拒付 ÷ 成功交易", "**" + fmtPct(drr) + "**", "笔数口径"],
        ["预警线", fmtPct(THRESHOLDS.DRR_WARN), "到达即全员降拒付"],
        ["观察线", fmtPct(THRESHOLDS.DRR_OBSERVE), "仅提示，不升级"],
        ["状态", statusCell(drrState), drrState === "warn" ? "已触发升级" : drrState === "observe" ? "观察区，先查原因" : "线内"],
      ]
    ),
    ""
  );
  push(
    "> 预警线 3% 高于卡组织硬线 1.5%，所以 DRR 只能当「内部升级动作」的扳机，不能当提前预警——真正的踩线信号以第三章 VAMP / ECM 为准。",
    ""
  );

  /* ---------- 五、预警状态汇总 ---------- */
  push("## 五、预警状态汇总", "");
  push(
    table(
      ["口径", "当期值", "线", "状态", "动作"],
      [
        [
          "Visa VAMP",
          fmtPct(vamp),
          "≥ " + fmtPct(THRESHOLDS.VAMP_LINE),
          statusCell(vampState),
          vampState === "warn" ? "立即降拒付：停高危素材/地区，查 3DS 与描述符" : "维持",
        ],
        [
          "Mastercard ECM",
          fmtPct(ecm),
          "≥ " + fmtPct(THRESHOLDS.ECM_LINE) + " 且 ≥" + THRESHOLDS.ECM_MIN_TXN + " 笔",
          statusCell(ecmState, ecmEligible ? "" : "交易 <" + THRESHOLDS.ECM_MIN_TXN + " 笔"),
          ecmState === "warn" ? "立即降拒付：同上" : ecmEligible ? "维持" : "累计到 " + THRESHOLDS.ECM_MIN_TXN + " 笔再看",
        ],
        [
          "内部 DRR",
          fmtPct(drr),
          "≥ " + fmtPct(THRESHOLDS.DRR_WARN) + "（观察 " + fmtPct(THRESHOLDS.DRR_OBSERVE) + "）",
          statusCell(drrState),
          drrState === "warn" ? "全员以降拒付为第一优先级" : drrState === "observe" ? "仅提示，不升级" : "维持",
        ],
      ]
    ),
    ""
  );
  push(
    "**本期总状态：** " + statusCell(overall),
    "",
    "- 卡组织硬线（VAMP / ECM）任一条踩线 → 当天必须动作，不看 DRR。",
    "- DRR 到 3% → 内部全员升级；0.8%–3% → 只在日报提示。",
    ""
  );

  /* ---------- 六、花费结构 ---------- */
  push("## 六、广告效率与花费结构", "");
  const ctr = safeDiv(clicks, impressions);
  const cpc = safeDiv(spend, clicks);
  const cpa = safeDiv(spend, conversions);
  push(
    table(
      ["指标", "数值"],
      [
        ["花费", fmtMoney(spend)],
        ["展示", fmtInt(impressions)],
        ["点击", fmtInt(clicks)],
        ["CTR", fmtPct(ctr)],
        ["CPC", fmtMoney(cpc)],
        ["转化数", fmtInt(conversions)],
        ["CPA", fmtMoney(cpa)],
        ["平台自报客单价", fmtMoney(safeDiv(platformValue, conversions))],
      ]
    ),
    ""
  );
  const camps = Array.from(campaignMap.entries())
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.spend - a.spend);
  if (camps.length) {
    push(
      table(
        ["campaign", "花费", "花费占比", "平台转化金额", "平台 ROAS", "转化数", "CPA"],
        camps.map((c) => [
          c.name,
          fmtMoney(c.spend),
          fmtPct(safeDiv(c.spend, spend)),
          fmtMoney(c.value),
          fmtRatio(safeDiv(c.value, c.spend)),
          fmtInt(c.conversions),
          fmtMoney(safeDiv(c.spend, c.conversions)),
        ])
      ),
      ""
    );
  }
  if (excludedTiktokMonths.length) {
    push("> 注意：TikTok 文件里还有 " + excludedTiktokMonths.join("、") + " 的数据，未计入本期花费（本期 = " + reportMonth + "）。", "");
  }

  /* ---------- 七、数据质量 ---------- */
  push("## 七、数据质量与未计入", "");
  const qRows = [];
  qRows.push(["广告行数（本期）", fmtInt(tiktokRows.length) + " / " + fmtInt(tiktok.rows.length)]);
  const curPayRows = ledger.rows.filter((r) => r.month === reportMonth).length;
  qRows.push(["支付行数（本期）", fmtInt(curPayRows) + " / " + fmtInt(ledger.rows.length) + (curPayRows === 0 ? " ⚠️ 本期无支付记录，GMV/ROAS 会失真" : "")]);
  if (cur.successCount === 0) qRows.push(["本期成功交易", "0 笔 ⚠️ VAMP / ECM / DRR 分母为 0，指标无法判定"]);
  qRows.push([
    "平台转化金额 vs 支付侧 GMV",
    fmtMoney(platformValue) + " vs " + fmtMoney(cur.gmv) + "（差 " + (cvDelta >= 0 ? "+" : "") + fmtMoney(cvDelta) + " / " + fmtPct(cvDeltaRate) + "）" + (cvFlag ? " ⚠️ 差异 >20%，两个数不能混用" : ""),
  ]);
  qRows.push(["调单/预警（RDR、Ethoca）笔数", fmtInt(cur.alertCount) + "（不计入 VAMP / ECM / DRR）"]);
  qRows.push(["TC40 欺诈笔数", fmtInt(cur.fraudCount) + "（计入 VAMP 分子；金额不重复进净收入）"]);
  qRows.push(["未识别类型笔数", fmtInt(cur.unknownCount) + "（已剔除，请检查「类型」列取值）"]);
  qRows.push(["失败/撤销交易笔数", fmtInt(cur.failCount) + "（不计入分母）"]);
  if (ledger.missing.length) qRows.push(["支付文件缺列", ledger.missing.join("、")]);
  push(table(["检查项", "结果"], qRows), "");

  const warnList = tiktok.warnings.concat(ledger.warnings);
  if (warnList.length) {
    push("**解析告警（前 20 条）**", "");
    push(codeBlock(warnList.slice(0, 20)), "");
    if (warnList.length > 20) push("> 共 " + warnList.length + " 条，已省略 " + (warnList.length - 20) + " 条。", "");
  } else {
    push("**解析告警：** 无。", "");
  }

  /* ---------- 八、验算 ---------- */
  push("## 八、验算（人工可复核）", "");
  const calc = [];
  calc.push("1) 广告花费 = " + sumEq(tiktokRows.map((r) => r.spend)));
  calc.push("2) 平台转化金额 = " + sumEq(tiktokRows.map((r) => r.conversionValue)));
  calc.push("3) 平台 ROAS = " + fmtMoney(platformValue) + " / " + fmtMoney(spend) + " = " + fmtRatio(roasPlatform));
  calc.push("4) GMV = " + sumEq(cur.lists.success));
  calc.push("5) 退款 = " + sumEq(cur.lists.refund) + "；退款率 = " + fmtMoney(cur.refund) + " / " + fmtMoney(cur.gmv) + " = " + fmtPct(refundRate));
  calc.push("6) 拒付金额 = " + sumEq(cur.lists.dispute) + "；占 GMV = " + fmtPct(disputeRateAmount));
  calc.push("7) 拒付手续费 = " + sumEq(cur.lists.fee));
  calc.push("8) 净收入 = " + fmtMoney(cur.gmv) + " - " + fmtMoney(cur.refund) + " - " + fmtMoney(cur.disputeAmount) + " - " + fmtMoney(cur.disputeFee) + " = " + fmtMoney(netRevenue));
  calc.push("9) 真实 ROAS = " + fmtMoney(netRevenue) + " / " + fmtMoney(spend) + " = " + fmtRatio(roasReal));
  calc.push("10) 名义 ROAS = " + fmtMoney(cur.gmv) + " / " + fmtMoney(spend) + " = " + fmtRatio(roasNominal));
  calc.push("11) VAMP = (Visa 拒付 " + fmtInt(visa.disputeCount) + " + Visa 欺诈 " + fmtInt(visa.fraudCount) + ") / Visa 当月成功交易 " + fmtInt(vampDen) + " = " + (vampNum === 0 ? "0.00%" : fmtInt(vampNum) + " / " + fmtInt(vampDen) + " = " + fmtPct(vamp)));
  calc.push("12) ECM = Mastercard 当月拒付 " + fmtInt(ecmNum) + " / Mastercard 上月(" + prevMonth + ")成功交易 " + fmtInt(ecmDen) + " = " + fmtPct(ecm) + (ecmEligible ? "" : "（分母 <" + THRESHOLDS.ECM_MIN_TXN + "，不考核）"));
  calc.push("13) DRR = 当月拒付 " + fmtInt(cur.disputeCount) + " / 当月成功交易 " + fmtInt(cur.successCount) + " = " + fmtPct(drr));
  push(codeBlock(calc), "");

  /* ---------- 九、口径 ---------- */
  push("## 九、口径与公式（固定，不可改）", "");
  push(
    codeBlock([
      "真实 ROAS = (GMV - 退款 - 拒付金额 - 拒付手续费) / 广告花费",
      "内部 DRR  = 当月拒付笔数 / 当月成功交易笔数        预警线 3%，观察线 0.8%（仅提示）",
      "Visa VAMP = (当月拒付笔数 + 当月 TC40 欺诈笔数) / 当月 Visa 成功交易笔数    硬线 1.5%",
      "MC   ECM  = 当月 Mastercard 拒付笔数 / 上月 Mastercard 成功交易笔数        硬线 1.5% 且 分母 >= 100 笔",
    ]),
    "",
    "- 拒付无论输赢都计入（已赢回的拒付同样算）。",
    "- 能退款就别让客户去发卡行：退款只扣本金，拒付要额外扣手续费并推高 VAMP / ECM。",
    "- 调单、RDR、Ethoca 预警不计入 TC15，故不进 VAMP / ECM / DRR 分子。",
    "- 欺诈（TC40）金额通常已含在退款里，为避免重复扣减，只单独展示、不进净收入。",
    ""
  );

  push("---", "");
  push("复现命令：", "");
  push(codeBlock([argvLine]), "");

  return L.join("\n");
}

/* ------------------------------------------------------------------ *
 * 12. 入口
 * ------------------------------------------------------------------ */

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h") {
      out.help = true;
      continue;
    }
    if (a.indexOf("--") !== 0) {
      out._.push(a);
      continue;
    }
    const eq = a.indexOf("=");
    if (eq !== -1) {
      out[a.slice(2, eq)] = a.slice(eq + 1);
      continue;
    }
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next !== undefined && next.indexOf("--") !== 0) {
      out[key] = next;
      i++;
    } else {
      out[key] = true;
    }
  }
  return out;
}

function requireValue(args, key) {
  const v = args[key];
  if (v === undefined || v === true || str(v) === "") throw new UsageError("缺少参数 --" + key + " <路径>");
  return str(v);
}

function pickReportMonth(rows) {
  const byMonth = new Map();
  for (const r of rows) byMonth.set(r.month, (byMonth.get(r.month) || 0) + r.spend);
  let best = null;
  let bestSpend = -1;
  for (const [m, s] of byMonth.entries()) {
    if (s > bestSpend || (s === bestSpend && best !== null && m > best)) {
      best = m;
      bestSpend = s;
    }
  }
  return best;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(USAGE);
    return 0;
  }

  const tiktokPath = requireValue(args, "tiktok");
  const disputesPath = requireValue(args, "disputes");
  const outPath = requireValue(args, "out");

  let month = null;
  if (args.month !== undefined && args.month !== true) {
    month = str(args.month);
    if (!/^\d{4}-\d{2}$/.test(month)) throw new UsageError("--month 格式应为 YYYY-MM，收到: " + month);
  }

  const tiktok = loadTiktok(tiktokPath);
  const ledger = loadDisputes(disputesPath);
  const reportMonth = month || pickReportMonth(tiktok.rows);
  if (!reportMonth) throw new UsageError("无法从 TikTok 数据推断报告月，请显式传 --month YYYY-MM");

  const argvLine = "node tools/roas.mjs --tiktok " + tiktokPath + " --disputes " + disputesPath + " --out " + outPath;

  const md = buildReport({
    tiktok,
    ledger,
    reportMonth,
    argvLine,
    opts: {
      tiktokLabel: tiktokPath + "（" + tiktok.rows.length + " 行可用）",
      disputesLabel: disputesPath + "（" + ledger.rows.length + " 行可用）",
    },
  });

  const outAbs = path.resolve(outPath);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, md, "utf8");

  // 控制台摘要（ASCII 安全，便于 Windows 终端阅读）
  const cur = aggMonth(ledger.rows.filter((r) => r.month === reportMonth));
  const prev = aggMonth(ledger.rows.filter((r) => r.month === prevMonthOf(reportMonth)));
  const tRows = tiktok.rows.filter((r) => r.month === reportMonth);
  const spend = round2(tRows.reduce((s, r) => s + r.spend, 0));
  const net = round2(cur.gmv - cur.refund - cur.disputeAmount - cur.disputeFee);
  const hasGmv = cur.successCount > 0;
  const visa = brandAgg(cur, "visa");
  const mcCur = brandAgg(cur, "mastercard");
  const mcPrev = brandAgg(prev, "mastercard");
  const vamp = safeDiv(visa.disputeCount + visa.fraudCount, visa.successCount);
  const ecm = safeDiv(mcCur.disputeCount, mcPrev.successCount);
  const drr = safeDiv(cur.disputeCount, cur.successCount);

  console.log("[roas] month=" + reportMonth + " rows(tiktok)=" + tiktok.rows.length + " rows(pay)=" + ledger.rows.length);
  console.log("[roas] spend=" + fmtMoney(spend) + " gmv=" + fmtMoney(cur.gmv) + " refund=" + fmtMoney(cur.refund) + " dispute=" + fmtMoney(cur.disputeAmount) + " fee=" + fmtMoney(cur.disputeFee) + " net=" + fmtMoney(net));
  console.log("[roas] ROAS platform=" + fmtRatio(safeDiv(tRows.reduce((s, r) => s + r.conversionValue, 0), spend)) + " nominal=" + fmtRatio(hasGmv ? safeDiv(cur.gmv, spend) : null) + " real=" + fmtRatio(hasGmv ? safeDiv(net, spend) : null) + (hasGmv ? "" : " (no payment records for month)"));
  console.log("[roas] refundRate=" + fmtPct(safeDiv(cur.refund, cur.gmv)) + " DRR=" + fmtPct(drr) + "(" + drrStatus(drr) + ") VAMP=" + fmtPct(vamp) + "(" + vampStatus(vamp) + ") ECM=" + fmtPct(ecm) + "(" + ecmStatus(ecm, mcPrev.successCount) + ")");
  if (tiktok.warnings.length + ledger.warnings.length > 0) {
    console.log("[roas] warnings=" + (tiktok.warnings.length + ledger.warnings.length) + " (see report section 7)");
  }
  console.log("[roas] wrote " + outAbs);
  return 0;
}

try {
  process.exitCode = main();
} catch (e) {
  if (e instanceof UsageError) {
    console.error("[roas] 错误: " + e.message);
    console.error("");
    console.error(USAGE);
    process.exitCode = 1;
  } else {
    console.error("[roas] 未预期错误: " + (e && e.stack ? e.stack : e));
    process.exitCode = 1;
  }
}

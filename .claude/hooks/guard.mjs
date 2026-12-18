#!/usr/bin/env node
// PreToolUse 守卫：把 AGENTS.md「安全红线」和原 OpenCode 权限规则落成强制检查。
// 输入：Claude Code 通过 stdin 传入的 JSON（tool_name / tool_input / agent_type 等）。
// 输出：需要拦截时打印 hookSpecificOutput（deny 或 ask）；放行时不输出、exit 0。
import fs from 'node:fs';
import path from 'node:path';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }

const tool = input.tool_name || '';
const ti = input.tool_input || {};
const agent = String(input.agent_type || input.agent_name || 'main').toLowerCase();
const root = path.resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || '.');

function decide(decision, reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason },
  }));
  process.exit(0);
}

const rel = (p) => path.relative(root, path.resolve(root, p || '')).replace(/\\/g, '/');

// ---------- Bash ----------
if (tool === 'Bash' || tool === 'PowerShell') {
  const cmd = String(ti.command || '');

  if (agent === 'qc-reviewer' || agent === 'triage') {
    decide('deny', `${agent} 不允许执行命令（原 OpenCode 规则：shell deny）`);
  }
  // 永远禁止
  if (/\bshopify\s+theme\s+delete\b/i.test(cmd)) decide('deny', '安全红线：禁止删除主题');
  if (/\b(productDelete|productVariantsBulkDelete|productSetDelete|collectionDelete)\b/.test(cmd)) {
    decide('deny', '安全红线：禁止删除商品/系列');
  }
  if (/\.tools[\\/]+secrets/i.test(cmd) && /\b(rm|del|Remove-Item|mv|move|cp|copy|cat|type|Get-Content|scp|curl)\b/i.test(cmd)) {
    decide('deny', '禁止用命令直接读取、复制或删除 .tools/secrets 下的凭据文件；脚本内部读取不受影响');
  }
  // 分析员只读
  if (agent === 'analytics' && /--allow-mutations\b|\bmutation\b/i.test(cmd)) {
    decide('deny', 'analytics 只读不改：禁止店铺写入');
  }
  // 需要老板当轮批准
  if (/--allow-mutations\b/.test(cmd)) decide('ask', '店铺写入（--allow-mutations）需要老板批准');
  if (/\bshopify\s+theme\s+(push|publish)\b/i.test(cmd)) decide('ask', '主题 push/publish 需要老板批准');
  if (/\bmail\.mjs\s+send\b|mail-send\.cjs|\bsendMail\b/i.test(cmd) && !/--dry-run\b|\bdry-run\b/i.test(cmd)) {
    decide('ask', '对外发邮件需要老板当轮批准（只发他看过的那一版）');
  }
  process.exit(0);
}

// ---------- 文件写入 ----------
if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
  const p = rel(ti.file_path || ti.notebook_path || ti.path);
  if (p.startsWith('..')) decide('ask', `写入项目目录之外的文件：${p}`);
  if (/^\.tools\/secrets\//.test(p)) decide('deny', '禁止修改 .tools/secrets 下的凭据文件');
  if (agent === 'analytics' && !/^stores\/[^/]+\/报告\//.test(p) && !/^(stores\/[^/]+\/)?data\//.test(p)) {
    decide('deny', `analytics 只能写报告（stores/<商店>/报告/）和数据整理结果（data/），不能写：${p}`);
  }
  if (agent === 'triage' && !/^(stores\/[^/]+\/)?data\//.test(p)) {
    decide('deny', `triage 只能写 data/ 或 stores/<商店>/data/ 下的文件，不能写：${p}`);
  }
  if (agent === 'qc-reviewer' && !/(^|\/)qc\.md$/.test(p)) {
    decide('deny', `qc-reviewer 只能写 qc.md，不能写：${p}`);
  }
  process.exit(0);
}

process.exit(0);

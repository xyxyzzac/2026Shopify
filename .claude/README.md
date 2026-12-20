# .claude/ — Claude Code 配置（本项目 AI 团队）

本目录存放 Claude Code 的团队配置、安全钩子、技能。**不要手动改 `settings.json`**，配置由 CEO 维护。

---

## 一、目录结构

```
.claude/
├── settings.json         # 主会话配置（agent=ceo, model=opus-5-5, 权限与钩子）
├── agents/               # 8 个子代理定义（ceo / store-ops / creative / support / analytics / qc-reviewer / triage / daily-report）
├── hooks/                # 安全钩子（guard.mjs 强制执行红线）
└── skills/               # 技能包（shopify / refunds-and-disputes / ad-conversion-tracking 等）
```

---

## 二、团队角色（所有角色 Claude Opus 5.5）

| 子代理 | 文件 | 模型 effort | 职责 | 写权限（guard.mjs 未强制） |
|---|---|---|---|---|
| **ceo** | `agents/ceo.md` | opus-5-5 xhigh | 主会话，总调度 | 全局（遵守红线） |
| **store-ops** | `agents/store-ops.md` | opus-5-5 xhigh | 店铺诊断与修复 | `stores/*/报告/`、`stores/*/变更单/` |
| **creative** | `agents/creative.md` | opus-5-5 xhigh | 广告素材端到端 | `stores/*/素材/产出/` |
| **support** | `agents/support.md` | opus-5-5 xhigh | 售后邮件、拒付风险清单 | `stores/*/data/售后/`、`stores/*/报告/售后/` |
| **analytics** | `agents/analytics.md` | opus-5-5 xhigh | 真实 ROAS、拒付率（只读） | `stores/*/报告/投放/`、`stores/*/data/投放/scripts/` |
| **qc-reviewer** | `agents/qc-reviewer.md` | opus-5-5 high | 独立质检（只读 + 写 qc.md） | `**/qc.md` |
| **triage** | `agents/triage.md` | opus-5-5 high | 批量数据处理（不执行命令） | `stores/*/data/` |
| **daily-report** | `agents/daily-report.md` | opus-5-5 xhigh | 每日汇报（10:00 / 22:00） | `docs/每日汇报/` |

---

## 三、安全红线（guard.mjs 强制执行）

### 3.1 需要老板批准（ask）
- 任何带 `--allow-mutations` 的 Shopify 写入
- `shopify theme push / publish`
- `node tools/mail.mjs send`（发邮件）

### 3.2 永远禁止（deny）
- `shopify theme delete`
- 删除商品 / 系列（`productDelete` / `collectionDelete`）
- 分析员（analytics）修改任何东西
- qc-reviewer / triage 执行命令

### 3.3 文件写入权限
- `.tools/secrets/` 禁止 Read / Edit / Write
- analytics 只能写 `stores/*/报告/` 和 `data/`
- triage 只能写 `data/` 或 `stores/*/data/`
- qc-reviewer 只能写 `qc.md`

---

## 四、技能包（.claude/skills/）

> **注意**：技能包由项目维护者或 Anthropic Claude Code 官方更新，非 Anthropic 外部推送。已安装技能见 `skills/` 子目录。

| 技能 | 来源 | 用途 |
|---|---|---|
| **shopify** | Claude Code 官方技能 | Shopify Admin API / Liquid / GraphQL 文档查询 |
| **refunds-and-disputes** | Claude Code 官方 | 拒付与退款处理流程 |
| **ad-conversion-tracking** | Claude Code 官方 | 像素与 Events API 审计 |
| **product-page-conversion-review-ecommerce** | Claude Code 官方 | 商品页转化审计 |

---

## 五、变更记录

- 2026-12-18 21:43 迁移到 Claude Code + Claude Opus 5.5（主会话 xhigh effort）
- 2026-12-19 00:40 CEO 整理：索引化 `.claude/` 目录、明确写权限边界、补充技能说明。
- 2026-12-20 00:50 CEO 纠正：写权限表不由 guard.mjs 强制（guard 只管 agent 身份与命令模式，不管文件路径）；effort 由各 agent 定义自己的 frontmatter；技能来源非 Anthropic 外部推送。

---

**维护原则**：
- 子代理定义改动需 CEO 审核（影响全员行为）
- guard.mjs 红线只加不减（老板批准才能放宽）
- 技能包更新由项目维护者管理；已安装技能见 `skills/` 目录

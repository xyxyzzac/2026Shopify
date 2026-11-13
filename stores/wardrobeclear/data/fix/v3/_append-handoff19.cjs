const fs=require('fs');
const p='stores/wardrobeclear/HANDOFF.md';
let t=fs.readFileSync(p,'utf8');
t=t.replace(/\n+$/,'');
fs.writeFileSync(p, t + "\n\n---\n\n## 19. 2026-11-09 21:34 D30 · 市场移除新加坡（已执行）\n\n| # | 口径 | 值 | 落地状态 |\n|---|---|---|---|\n| D30 | 市场 | 移除 SG（老板：只做美加英欧）。执行顺序：① `backupRegionUpdate` SG→US；② `marketUpdate` 从 `Market/65458405609` 的 regions 删除 SG | ✅ **已执行（21:34）**：`shipsToCountries` **31→30**、market 区域 **31→30**、backup=US、`availableBackupRegions` 30；两步 `userErrors` 均空；回读校验 **14/14 PASS** |\n\n- 现状：可售 **30 国** = US + CA + GB + EU27（无 SG）。Domestic SG zone 的 3 条费率**刻意保留**作回滚保险（SG 不在活跃市场 → checkout 已阻断，费率下不了单）。\n- 执行记录/验收：`报告/店铺/2026-11-09-移除新加坡-执行记录.md`；变更单：`报告/店铺/2026-11-09-移除新加坡-变更单.md`。\n- **§19.2 ⚠️ 未解：market 显示名** 现为 `globalexpress`（handle 仍 `sg`）；今日早间快照（06:50）为「新加坡」。仓库内**无任何改名 mutation / 报告留痕**，非本次 D30 改动；**来源不明、待确认**，未擅自改回。详见执行记录末尾。\n", 'utf8');
const check=fs.readFileSync(p,'utf8');
console.log('appended; new chars',check.length,'| ends with §19:',check.includes('## 19. 2026-11-09 21:34 D30'));

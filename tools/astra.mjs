// 本项目专用 Codex 启动器；不修改全局模型。默认只读，不将客户原始数据作为启动输入。
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const args=process.argv.slice(2);
const role=args.find(x=>!x.startsWith('--'))||'ceo';
if(!['ceo','analytics','store-ops','support','triage','daily-report','creative','qc-reviewer'].includes(role))throw Error('角色无效');
const file=`.codex/agents/${role}.toml`;
const model=readFileSync(file,'utf8').match(/^model = "(gpt-6\.3-astra)"$/m)?.[1];
if(!model)throw Error('Astra 角色配置不一致');
const run=a=>spawnSync('codex',a,{cwd:root,stdio:'inherit'}).status??1;
console.log(`${role} / ${model}`);
if(args.includes('--check')){
  run(['--version']);process.exitCode=run(['login','status']);
}else{
  process.exitCode=run(['-C',root,'-m',model,'-s','read-only',`先阅读 AGENTS.md 和 ${file} 的 developer_instructions，以 ${role} 身份工作。先等待用户任务，不自行运行其他代理或写入。`]);
}

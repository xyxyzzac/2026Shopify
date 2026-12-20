// 只读：列出 pages（handle/发布/更新/字节/sha），并把每页转纯文本写到 outdir/page-<handle>.txt
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [inp, outdir] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(inp, 'utf8'));
const h2t = html => html.replace(/<\s*(script|style)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '').replace(/<\s*br\s*\/?>/gi, '\n')
  .replace(/<\s*\/(p|div|h[1-6]|li|tr|table|ul|ol|section|summary|details)\s*>/gi, '\n').replace(/<\s*(td|th)[^>]*>/gi, ' | ').replace(/<\s*li[^>]*>/gi, '- ')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
  .replace(/&rsquo;/g, '’').replace(/&euro;/g, '€').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
for (const p of d.pages.nodes) {
  const t = h2t(p.body || ''); fs.writeFileSync(path.join(outdir, `page-${p.handle}.txt`), t, 'utf8');
  const sha = crypto.createHash('sha256').update(p.body || '', 'utf8').digest('hex').slice(0, 16);
  console.log(`${p.handle}\tpub=${p.isPublished}\tupd=${p.updatedAt}\tbytes=${Buffer.byteLength(p.body || '')}\tsha16=${sha}\ttitle=${p.title}`);
}

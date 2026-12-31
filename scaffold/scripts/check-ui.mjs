#!/usr/bin/env node
// UI 对照 rubric 校验：读 ui-review.json（逐条打分 + 证据句），检查是否有锚定证据、是否越界
// 用法: node scripts/check-ui.mjs --file ui-review.json [--json]
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const file = get('--file', 'ui-review.json');
const asJson = args.includes('--json');
const rubricFile = get('--rubric', 'schemas/ui-rubric.json');

if (!existsSync(file)) { console.error(`missing ${file}`); process.exit(2); }
const review = JSON.parse(readFileSync(file, 'utf8'));
const rubric = existsSync(rubricFile) ? JSON.parse(readFileSync(rubricFile, 'utf8')) : null;

const errors = [];
const warnings = [];

const items = review.items || [];
if (!items.length) errors.push('ui-review 没有任何 rubric item');

for (const it of items) {
  const def = rubric?.items.find((r) => r.id === it.id);
  if (!def) { warnings.push(`未知 rubric 项: ${it.id}`); continue; }
  if (!Number.isInteger(it.score) || it.score < 0 || it.score > def.score_max) {
    errors.push(`${it.id} 分数必须是 0..${def.score_max} 的整数`);
  }
  if (!it.evidence || String(it.evidence).trim().length < 10) {
    errors.push(`${it.id} 缺少证据句（需"屏幕/区域 + 观察 + 后果"，≥10 字）`);
  }
  if (/\b(good|fine|looks good|ok|正常|没问题|符合预期)\b/i.test(String(it.evidence)) && String(it.evidence).length < 20) {
    warnings.push(`${it.id} 证据句太笼统（可能是"看起来没问题"）`);
  }
}

// G0 前置闸：没通过就别打分
if (review.g0 && review.g0.pass === false) {
  warnings.push('G0 未通过：整体应为 BLOCKED，不进入逐条评分');
}

const report = { file, ok: errors.length === 0, errors, warnings };
if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log(errors.length ? 'FAIL' : 'OK', errors.join(' ; '));
  for (const w of warnings) console.log('warn:', w);
}
process.exit(errors.length ? 1 : 0);

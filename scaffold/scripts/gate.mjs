#!/usr/bin/env node
// 机械门禁：读 verdict.json，非 PASS 退出非 0
// 用法: node scripts/gate.mjs --verdict verdict.json [--json]
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const verdictFile = get('--verdict', '.acceptance/changes/order-drawer-refresh/verdict.json');
const asJson = args.includes('--json');

if (!existsSync(verdictFile)) {
  console.error(`verdict not found: ${verdictFile}`);
  process.exit(3);
}
const v = JSON.parse(readFileSync(verdictFile, 'utf8'));

const errors = [];
if (!v.commit) errors.push('缺少 commit');
if (!v.acceptanceHash) errors.push('缺少 acceptanceHash');
if (!Array.isArray(v.items) || v.items.length === 0) errors.push('缺少 items');

const p0 = (v.items || []).filter((i) => i.priority === 'P0');
const p0Fail = p0.filter((i) => i.status === 'FAIL');
const p0Blocked = p0.filter((i) => i.status === 'BLOCKED');
const p0Escalated = p0.filter((i) => i.status === 'ESCALATED' || i.escalated === true);
const p0Waived = p0.filter((i) => i.status === 'WAIVED');
if (p0Waived.length) errors.push(`P0 不允许 WAIVED: ${p0Waived.map((i) => i.id).join(',')}`);

// 每条 PASS 必须有证据指针 + actual
for (const i of v.items || []) {
  if (i.status === 'PASS' && (!Array.isArray(i.evidence) || i.evidence.length === 0)) {
    errors.push(`${i.id} 判 PASS 但没有证据指针`);
  }
  if (i.status === 'PASS' && (!i.actual || String(i.actual).trim().length < 2)) {
    errors.push(`${i.id} 判 PASS 但没有 actual 观测值`);
  }
}

let exitCode = 0;
let conclusion = v.conclusion;
if (p0Fail.length) { conclusion = 'FAIL'; exitCode = 1; }
else if (p0Blocked.length || p0Escalated.length) { conclusion = 'BLOCKED'; exitCode = 1; }
else if (errors.length) { conclusion = 'INVALID'; exitCode = 2; }
else if (conclusion !== 'PASS') { conclusion = 'BLOCKED'; exitCode = 1; }

const report = {
  verdict: verdictFile,
  conclusion,
  exitCode,
  p0Fail: p0Fail.map((i) => i.id),
  p0Blocked: p0Blocked.map((i) => i.id),
  p0Escalated: p0Escalated.map((i) => i.id),
  errors,
};
if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log(`conclusion: ${conclusion} (${exitCode === 0 ? 'PASS' : exitCode === 1 ? '阻断' : '格式错误'})`);
  if (report.p0Fail.length) console.log('P0 FAIL:', report.p0Fail.join(', '));
  if (report.p0Blocked.length) console.log('P0 BLOCKED:', report.p0Blocked.join(', '));
  if (report.p0Escalated.length) console.log('P0 ESCALATED:', report.p0Escalated.join(', '));
  if (errors.length) console.log('errors:', errors.join(' ; '));
}
process.exit(exitCode);

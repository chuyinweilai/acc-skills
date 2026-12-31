#!/usr/bin/env node
// 合并双模型裁决 -> 单一 verdict.json（03 协议 + 双模型）
// 用法: node scripts/merge-verdicts.mjs --a verdict-a.json --b verdict-b.json -o verdict.json [--json]
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const aFile = get('--a'); const bFile = get('--b'); const outFile = get('-o', 'verdict.json');

if (!aFile || !bFile) { console.error('usage: --a verdict-a.json --b verdict-b.json -o verdict.json'); process.exit(2); }

const va = JSON.parse(readFileSync(aFile, 'utf8'));
const vb = JSON.parse(readFileSync(bFile, 'utf8'));

const rank = { PASS: 0, WAIVED: 1, BLOCKED: 2, FAIL: 3, ESCALATED: 4 };

function mergeOne(vaItem, vbItem) {
  const sa = vaItem.status, sb = vbItem.status;
  if (sa === 'PASS' && sb === 'PASS') return { status: 'PASS', escalated: false };
  if (sa === 'FAIL' || sb === 'FAIL') return { status: 'FAIL', escalated: false };
  if (sa === 'BLOCKED' || sb === 'BLOCKED') return { status: 'BLOCKED', escalated: false };
  if (sa === 'WAIVED' && sb === 'WAIVED') return { status: 'WAIVED', escalated: false };
  // PASS vs WAIVED / 其他不一致
  return { status: 'ESCALATED', escalated: true, reason: `V-A=${sa}, V-B=${sb}` };
}

const items = [];
for (const a of va.items) {
  const b = vb.items.find((x) => x.id === a.id);
  if (!b) { items.push({ ...a, verdicts: { 'V-A': a.status, 'V-B': 'MISSING' }, status: 'BLOCKED', escalated: true, reason: 'B 模型缺该条' }); continue; }
  const m = mergeOne(a, b);
  const merged = { ...a, verdicts: { 'V-A': a.status, 'V-B': b.status }, status: m.status };
  if (m.escalated) { merged.escalated = true; merged.reason = m.reason; }
  if (m.status !== 'PASS') merged.verdicts = { 'V-A': a.status, 'V-B': b.status };
  items.push(merged);
}

// 整体结论按 P0 规则
let conclusion = 'PASS';
const p0 = items.filter((i) => i.priority === 'P0');
if (p0.some((i) => i.status === 'FAIL')) conclusion = 'FAIL';
else if (p0.some((i) => i.status === 'BLOCKED' || i.status === 'ESCALATED')) conclusion = 'BLOCKED';
else if (items.some((i) => i.status === 'FAIL')) conclusion = 'FAIL';

const out = {
  changeId: va.changeId || vb.changeId,
  commit: va.commit,
  acceptanceVersion: va.acceptanceVersion,
  acceptanceHash: va.acceptanceHash,
  verifiers: [
    { id: 'V-A', model: va.model || 'A', context: 'fresh' },
    { id: 'V-B', model: vb.model || 'B', context: 'fresh' },
  ],
  items,
  escalated: items.filter((i) => i.escalated).map((i) => ({ id: i.id, priority: i.priority, reason: i.reason })),
  summary: {
    pass: items.filter((i) => i.status === 'PASS').length,
    fail: items.filter((i) => i.status === 'FAIL').length,
    blocked: items.filter((i) => i.status === 'BLOCKED').length,
    escalated: items.filter((i) => i.escalated).length,
    waived: items.filter((i) => i.status === 'WAIVED').length,
  },
  conclusion,
};
writeFileSync(outFile, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ conclusion, summary: out.summary, escalated: out.escalated }, null, 2));

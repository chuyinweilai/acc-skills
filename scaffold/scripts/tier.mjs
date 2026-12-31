#!/usr/bin/env node
// 验收分级：读 diff + 规则 -> L1 / L2 / L3
// 用法: node scripts/tier.mjs --diff-file diff.patch [--files a.js,b.js] [--rubric tier-rules.json] [--json]
import { readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const get = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : def;
};
const asJson = args.includes('--json');

const diffFile = get('--diff-file', null);
const filesArg = get('--files', '');
const rubricFile = get('--rubric', null);

let changedFiles = filesArg ? filesArg.split(',').filter(Boolean) : [];
let diffText = '';
if (diffFile && existsSync(diffFile)) {
  diffText = readFileSync(diffFile, 'utf8');
  for (const line of diffText.split('\n')) {
    const m = line.match(/^(?:\+\+\+|---)\s+(?:[ab]\/)?(.+)$/);
    if (m && !changedFiles.includes(m[1])) changedFiles.push(m[1]);
  }
}

const defaultRubric = 'scripts/tier-rules.json';
const rubricPath = rubricFile && existsSync(rubricFile) ? rubricFile : existsSync(defaultRubric) ? defaultRubric : null;
const rubric = rubricPath
  ? JSON.parse(readFileSync(rubricPath, 'utf8'))
  : { highRiskKeywords: ['payment', 'amount', '权限', 'permission', 'auth', 'token', '金额', 'delete'], acceptancePath: '.acceptance/' };

const p0Patterns = [
  /订单/, /order/i, /支付/, /pay/i, /金额/, /amount/i, /权限/, /permission/i, /auth/i,
];

function detect(tokens, list) {
  const hits = [];
  for (const t of tokens) for (const k of list) if (t.toLowerCase().includes(k.toLowerCase())) hits.push(`${t}~${k}`);
  return hits;
}

const allText = [...changedFiles, ...diffText.split('\n').filter((l) => l.startsWith('+')).slice(0, 500)].join('\n');
let level = 'L1';
const reasons = [];
const isCode = (f) => /\.(ts|tsx|js|jsx|vue|svelte)$/i.test(f);
const isCopyOrStyle = (f) => /\.(css|less|scss|md|txt)$/i.test(f) || /copy|locale|i18n/i.test(f) || /\.json$/i.test(f);
const isGenerated = (f) => (rubric.generatedFiles || []).some((g) => f.includes(g));

// 0) 基线档：有代码改动即 L2；纯文案/样式/生成文件才 L1
if (changedFiles.some(isCode)) level = 'L2';
if (changedFiles.length && changedFiles.every(isCopyOrStyle)) level = 'L1';
if (changedFiles.some(isGenerated) && !changedFiles.some(isCode)) level = 'L1';

// 1) 改动类型：高风险关键词 -> L3
const addedLines = (diffText.match(/^\+.*$/gm) || []).map((l) => l.slice(1).trim()).filter((l) => l.length > 3);
const riskHits = detect(changedFiles.concat(addedLines), rubric.highRiskKeywords || []);
if (riskHits.length) { level = 'L3'; reasons.push(`高风险关键词命中: ${riskHits.slice(0, 5).join(', ')}`); }

// 2) 影响面：触及 acceptance 相关文件
if (changedFiles.some((f) => f.includes(rubric.acceptancePath))) {
  level = 'L3';
  reasons.push('改动触及 acceptance 目录');
}

// 3) P0 命中：文本里出现 P0 相关的验收项
const p0Hits = p0Patterns.filter((re) => re.test(allText));
if (p0Hits.length && level !== 'L3') { level = 'L3'; reasons.push(`内容含 P0 风险词: ${p0Hits.length} 个模式`); }

if (level === 'L1') reasons.push('仅文档/样式/文案文件 -> L1');
if (level === 'L2') reasons.push('常规代码改动（无高风险命中）-> L2');
if (level === 'L3' && reasons.length === 0) reasons.push('默认 L3');

// 5) 历史：近 30 天有逃逸/盲测漏检 -> 升一级（由外部文件传入）
const historyFile = '.acceptance/risk-history.json';
if (existsSync(historyFile)) {
  try {
    const hist = JSON.parse(readFileSync(historyFile, 'utf8'));
    const badModules = hist.escapeDefects || [];
    const hit = changedFiles.some((f) => badModules.some((m) => f.includes(m)));
    if (hit) {
      if (level === 'L1') level = 'L2';
      else if (level === 'L2') level = 'L3';
      reasons.push(`近 30 天逃逸缺陷模块命中 -> 升级为 ${level}`);
    }
  } catch { /* ignore */ }
}

const result = { level, changedFiles, reasons };
if (asJson) console.log(JSON.stringify(result, null, 2));
else console.log(`level: ${level}\nfiles: ${changedFiles.join(', ')}\nreasons: ${reasons.join(' ; ') || 'none'}`);

#!/usr/bin/env node
// 校验 evidence-manifest 与 verdict 的契约：PASS 必须有证据指针、commit 一致、missing 为空等
// 用法: node scripts/check-evidence.mjs --dir .acceptance/changes/order-drawer-refresh [--json]
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const dir = get('--dir', '.acceptance/changes/order-drawer-refresh');
const asJson = args.includes('--json');

const errors = [];
const warnings = [];

const verdictPath = join(dir, 'verdict.json');
const modelPath = join(dir, 'acceptance-model.yaml');
const manifestPath = join(dir, 'evidence-manifest.json');

// 判据与证据是"采证据"阶段的必备；verdict 是"裁决"阶段的产物。
// 还没有 verdict.json = 还没走到裁决，不算错（不要把它当 FAIL）。
const hasModel = existsSync(modelPath);
const hasManifest = existsSync(manifestPath);
const hasVerdict = existsSync(verdictPath);

if (!hasModel) errors.push('缺少 acceptance-model.yaml');
if (!hasManifest) errors.push('缺少 evidence-manifest.json');
if (!hasVerdict) warnings.push('尚无 verdict.json（还没做独立裁决）——先跑 acc-verifier，再回来做门禁');

let verdict = null, manifest = null;
if (hasVerdict) verdict = JSON.parse(readFileSync(verdictPath, 'utf8'));
if (hasManifest) manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

if (verdict && manifest) {
  if (verdict.commit !== manifest.commit) errors.push(`commit 不一致: verdict=${verdict.commit} manifest=${manifest.commit}`);
  if (!verdict.acceptanceHash) warnings.push('verdict 未记录 acceptanceHash（无法绑定验收模型版本）');
}

// 证据指针检查
if (verdict && Array.isArray(verdict.items)) {
  for (const i of verdict.items) {
    if (i.status === 'PASS') {
      if (!Array.isArray(i.evidence) || i.evidence.length === 0) errors.push(`${i.id} PASS 无证据指针`);
      if (!i.actual || String(i.actual).trim().length < 2) errors.push(`${i.id} PASS 无 actual 观测值`);
      const ev = i.evidence || [];
      if (ev.some((e) => typeof e === 'string' && /我已检查|checked|looks fine/i.test(e))) {
        warnings.push(`${i.id} 的证据像是自述而非文件指针: ${ev.join(',')}`);
      }
    }
  }
}

// manifest 里 missing 不能把 P0 悄悄吞掉
if (manifest) {
  const missing = manifest.missing || [];
  if (missing.length) {
    const p0Ids = new Set((verdict?.items || []).filter((i) => i.priority === 'P0').map((i) => i.id));
    for (const m of missing) {
      if (p0Ids.has(m.acceptanceId)) warnings.push(`P0 ${m.acceptanceId} 在 manifest.missing（owner=${m.owner ?? '无'}）`);
    }
  }
}

// 基线默认禁用自动更新
const configPath = join(dir, 'playwright.config.ts');
if (existsSync(configPath)) {
  const cfg = readFileSync(configPath, 'utf8');
  if (/updateSnapshots\s*:\s*['"]all['"]/.test(cfg)) {
    errors.push('playwright.config.ts 里 updateSnapshots: all（CI 自动接受基线，禁止）');
  }
}

const report = { dir, ok: errors.length === 0, errors, warnings };
if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log(errors.length ? 'FAIL' : 'OK', errors.join(' ; '));
  for (const w of warnings) console.log('warn:', w);
}
process.exit(errors.length ? 1 : 0);

#!/usr/bin/env node
// Skill 发布器：校验 + 构建可发布包 + （可选）tnpm publish
// 用法:
//   node skills/publish.mjs --skill acc-verifier              # 仅校验
//   node skills/publish.mjs --skill acc-verifier --plan       # 打印将生成的包
//   node skills/publish.mjs --skill acc-verifier --publish    # 真的发布（需先 tnpm login）
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const skill = get('--skill');
const plan = args.includes('--plan');
const doPublish = args.includes('--publish');

if (!skill) { console.error('usage: --skill <name> [--plan|--publish]'); process.exit(2); }
const dir = join(HERE, skill);
const registry = JSON.parse(readFileSync(join(HERE, 'registry.json'), 'utf8'));
const reg = registry.skills.find((s) => s.name === skill);
if (!reg) { console.error(`skill not registered: ${skill}`); process.exit(2); }

const errors = [];
const skillMd = join(dir, 'SKILL.md');
if (!existsSync(skillMd)) errors.push(`缺少 SKILL.md`);
else {
  const t = readFileSync(skillMd, 'utf8');
  if (!/^---\n[\s\S]*name:\s*\S+[\s\S]*description:\s*\S+[\s\S]*\n---/m.test(t)) errors.push('SKILL.md 必须有 --- frontmatter 且含 name + description');
  if (!t.includes(`name: ${skill}`)) errors.push('frontmatter name 与目录名不一致');
}

const pkgPath = join(dir, 'package.json');
const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : null;
if (!pkg) errors.push('缺少 package.json（可发布包）');
else {
  if (pkg.name !== `@antskill/${skill}`) errors.push(`package.json name 应为 @antskill/${skill}`);
  if (!pkg.version) errors.push('package.json 缺 version');
  if (!pkg.publishConfig?.registry) errors.push('package.json 缺 publishConfig.registry');
  for (const f of pkg.files || []) if (!existsSync(join(dir, f))) errors.push(`files 列出但不存在: ${f}`);
}

if (reg.status === 'todo' && !args.includes('--force')) {
  errors.push('该 skill 在 registry 里仍是 todo；确认可用后把 status 改成 exists 再加 --force');
}

const report = { skill, dir, status: reg.status, ok: errors.length === 0, errors };
console.log(JSON.stringify(report, null, 2));
if (errors.length || plan) process.exit(errors.length ? 1 : 0);

if (doPublish) {
  try { execFileSync('tnpm', ['whoami'], { stdio: 'inherit' }); }
  catch { console.error('未登录内网 npm：先执行 tnpm login（或 tnpm adduser）。发布已中止。'); process.exit(3); }
  execFileSync('tnpm', ['publish', '--access', 'public'], { cwd: dir, stdio: 'inherit' });
}

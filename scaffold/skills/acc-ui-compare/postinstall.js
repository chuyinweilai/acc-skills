#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

// 读取 .claude-skill.json 配置
const configPath = path.join(__dirname, '.claude-skill.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const homeDir = os.homedir();

// 安装到各个目标位置
config.targets.forEach(target => {
  const targetDir = path.join(homeDir, target.path, config.name);

  try {
    // 创建目标目录
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // 复制文件
    Object.entries(config.files).forEach(([src, dest]) => {
      const sourcePath = path.join(__dirname, src);
      const destPath = path.join(targetDir, dest);

      if (fs.existsSync(sourcePath)) {
        const stat = fs.statSync(sourcePath);

        if (stat.isDirectory()) {
          // 复制目录
          copyDir(sourcePath, destPath);
        } else {
          // 复制文件
          fs.mkdirSync(path.dirname(destPath), { recursive: true });
          fs.copyFileSync(sourcePath, destPath);
        }
        console.log(`✓ Installed ${src} to ${destPath}`);
      }
    });

    console.log(`✓ Skill installed to ${targetDir}`);
  } catch (err) {
    console.error(`✗ Failed to install to ${targetDir}:`, err.message);
  }
});

// 递归复制目录
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('\n@antskill/acc-ui-compare installed successfully!');
console.log('You can now ask the agent to run acc-ui-compare for an independent acceptance verdict.');

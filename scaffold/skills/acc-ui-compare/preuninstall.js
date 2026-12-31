#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');

// 读取 .claude-skill.json 配置
const configPath = path.join(__dirname, '.claude-skill.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const homeDir = os.homedir();

// 从各个目标位置卸载
config.targets.forEach(target => {
  const targetDir = path.join(homeDir, target.path, config.name);

  try {
    if (fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
      console.log(`✓ Uninstalled from ${targetDir}`);
    }
  } catch (err) {
    console.error(`✗ Failed to uninstall from ${targetDir}:`, err.message);
  }
});

console.log('\n@antskill/acc-ui-compare uninstalled successfully!');

# tools — 发布到 GitHub 的工具

## gh_push.py

把本目录（`docs/` + `scaffold/` + `tools/`）推送到 GitHub 仓库的指定分支。

**为什么不用 `git push`**：这台云服务器上 `github.com` 主站不通（DNS/超时），
只有 `api.github.com` 可用。所以走 GitHub Git Data API（blobs → tree → commit → ref），
效果等价于一次 `git push` 的强制覆盖提交。

### 用法

```bash
cd ~/workspace/ai-acceptance

# 日常更新 → 推到迭代分支 dev（默认）
GH_TOKEN=<token> python3 tools/gh_push.py "fix: 修订 03 裁决协议"

# 只改文档也一样
GH_TOKEN=<token> python3 tools/gh_push.py "docs: 更新 09 登记表"

# 正式发布 → main
GH_TOKEN=<token> GH_BRANCH=main python3 tools/gh_push.py "release: v1.1"
```

### 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `GH_TOKEN` | 必填 | GitHub fine-grained token（Contents / Administration 读写） |
| `GH_OWNER` | `chuyinweilai` | 仓库 owner |
| `GH_REPO` | `acc-skills` | 仓库名 |
| `GH_BRANCH` | `dev` | 目标分支；`main` 只用于正式发布 |
| `GH_ROOT` | `.` | 要推送的目录 |
| `GH_MSG` | 第一个参数 | 提交说明 |
| `GH_BASE` | 远端分支头 | 指定 base 提交（一般不用） |

### 注意

- token 只用于本次命令，**不要写进仓库/脚本**；建议放 shell 历史之外的地方（或每次会话临时给）。
- 脚本会跳过 `node_modules/`、`*.tgz`。
- 推送是**覆盖式**（以本地目录为准），本地删过的文件不会自动从远端删（Git Data API 的
  `base_tree` 只增改）。要删文件需在脚本里处理，目前未做。

## 运行时 token 怎么办

本机不保存 token 明文。需要推送时，在会话里临时给：

```bash
GH_TOKEN=github_pat_xxx python3 tools/gh_push.py "说明"
```

> token 已出现在对话记录里，建议用完后轮换（GitHub → Settings → Developer settings → Fine-grained tokens）。

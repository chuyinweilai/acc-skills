#!/usr/bin/env python3
"""把当前工作目录（默认 ai-acceptance 仓库根）推送到 GitHub 仓库指定分支。

为什么不用 git push：这台云服务器上 github.com 主站不通（DNS 失败/超时），
只有 api.github.com 可用；所以走 Git Data API（blobs -> tree -> commit -> ref）。

用法（在 ai-acceptance 目录下）：
    GH_TOKEN=<token> python3 tools/gh_push.py "提交说明"
    GH_TOKEN=<token> GH_BRANCH=dev python3 tools/gh_push.py "只改文档"
    GH_TOKEN=<token> GH_BRANCH=main python3 tools/gh_push.py "发布到 main"

环境变量：
    GH_TOKEN   必填，GitHub fine-grained token（Contents/Administration 读写）
    GH_OWNER   默认 chuyinweilai
    GH_REPO    默认 acc-skills
    GH_BRANCH  默认 dev（迭代分支）；main 只在正式发布时用
    GH_ROOT    要推送的目录，默认当前目录
    GH_MSG     提交说明（也可用第一个命令行参数）
    GH_BASE    指定 base 提交（默认取远端分支头）
"""
import base64
import json
import os
import sys
import urllib.request

TOKEN = os.environ.get("GH_TOKEN", "")
OWNER = os.environ.get("GH_OWNER", "chuyinweilai")
REPO = os.environ.get("GH_REPO", "acc-skills")
BRANCH = os.environ.get("GH_BRANCH", "dev")
ROOT = os.environ.get("GH_ROOT", ".")
API = "https://api.github.com"


def req(method, url, data=None):
    body = json.dumps(data).encode() if data is not None else None
    r = urllib.request.Request(url, data=body, method=method)
    r.add_header("Authorization", f"Bearer {TOKEN}")
    r.add_header("Accept", "application/vnd.github+json")
    if body:
        r.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(r, timeout=60) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode())
        except Exception:
            return e.code, {"message": str(e)}


def main():
    if not TOKEN:
        print("GH_TOKEN 未设置", file=sys.stderr)
        sys.exit(2)
    msg = os.environ.get("GH_MSG") or (sys.argv[1] if len(sys.argv) > 1 else "chore: update")

    st, ref = req("GET", f"{API}/repos/{OWNER}/{REPO}/git/ref/heads/{BRANCH}")
    if st != 200:
        print(f"分支不存在或无权访问: {BRANCH} ({st}) {ref}", file=sys.stderr)
        sys.exit(1)
    head = ref["object"]["sha"]
    if os.environ.get("GH_BASE"):
        head = os.environ["GH_BASE"]
    st, cm = req("GET", f"{API}/repos/{OWNER}/{REPO}/git/commits/{head}")
    base_tree = cm["tree"]["sha"]

    files = []
    for dp, _, fn in os.walk(ROOT):
        if "/.git" in dp or dp.startswith("./.git"):
            continue
        for f in fn:
            p = os.path.join(dp, f)
            rel = os.path.relpath(p, ROOT).replace(os.sep, "/")
            if rel.startswith("node_modules/") or rel.endswith(".tgz") or "/node_modules/" in rel:
                continue
            files.append((rel, p))
    files.sort()

    tree = []
    for rel, p in files:
        with open(p, "rb") as f:
            c = f.read()
        st, b = req("POST", f"{API}/repos/{OWNER}/{REPO}/git/blobs",
                    {"content": base64.b64encode(c).decode(), "encoding": "base64"})
        if st not in (200, 201):
            print(f"blob 失败 {rel}: {st} {b}", file=sys.stderr)
            sys.exit(1)
        tree.append({"path": rel, "mode": "100644", "type": "blob", "sha": b["sha"]})

    st, t = req("POST", f"{API}/repos/{OWNER}/{REPO}/git/trees",
                {"base_tree": base_tree, "tree": tree})
    if st not in (200, 201):
        print(f"tree 失败: {st} {t}", file=sys.stderr)
        sys.exit(1)

    st, c = req("POST", f"{API}/repos/{OWNER}/{REPO}/git/commits",
                {"message": msg, "tree": t["sha"], "parents": [head]})
    if st not in (200, 201):
        print(f"commit 失败: {st} {c}", file=sys.stderr)
        sys.exit(1)

    st, r = req("PATCH", f"{API}/repos/{OWNER}/{REPO}/git/refs/heads/{BRANCH}",
                {"sha": c["sha"], "force": True})
    if st not in (200, 201):
        print(f"更新分支失败: {st} {r}", file=sys.stderr)
        sys.exit(1)

    print(f"pushed {len(tree)} files -> {OWNER}/{REPO}:{BRANCH}")
    print(f"commit: {c['sha']}")
    print(f"url:    https://github.com/{OWNER}/{REPO}/tree/{BRANCH}")


if __name__ == "__main__":
    main()

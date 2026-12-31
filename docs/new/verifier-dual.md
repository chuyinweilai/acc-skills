# 双模型裁决协议（Dual Verifier）

> 所属方案：[AI 验收方案](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) · 环节 ③ 补充
> 目标读者：验收 Agent 设计者、QA、前端负责人
> 定位：同模型新上下文能降低误差相关性但不能消除——用**两个不同模型各自独立裁决**，不一致就升级给人

## 1\. 为什么加一层

03 的 fresh context 解决的是"同一会话延续自己判断"。但同一个模型的新上下文，**共享同一套训练偏差**（对"没看到问题"的倾向、对某个 UI 形态的默认理解）。两块面包同一批面粉，不会因为换了一块就变得不一样。

**双模型 = 用两个不同模型的独立裁决做交叉验证。** 它不能保证"绝对正确"，但能把"一个模型系统性看漏"的概率显著压低。

> 前提不变：新上下文、只给原始输入、逐条裁决。双模型是在这之上的**再加一层**，不是替代。

## 2\. 规则（硬）

1. **两个模型互不可见**：V-A、V-B 各自独立跑，不得看到对方输出，不得看对方的 prompt。
2. **输入完全相同**：冻结验收模型 + PRD 原文 + 候选 commit + 原始证据，**都不给 Builder 的总结**。
3. **按 03 协议各自逐条给 PASS / FAIL / BLOCKED / WAIVED**，含证据指针与 actual。
4. **不一致就升级**：任何一条 P0，只要 A 与 B 结论不同 → 不进 CI 判决，**升级给人**（验收人按清单裁一条）。
5. **都过才算过**：一条 P0 要 A、B 都给 PASS 才 PASS；任一给 FAIL 即 FAIL（不允许"多数通过"）。
6. **P0 → 双模型**；P1/P2 可单模型（双模型的成本只花在 P0 上）。
7. 任一模型说 **BLOCKED** → 该项 BLOCKED（不因为另一个说 PASS 就放行）。

## 3\. 一致性矩阵（P0 每条）

| V-A | V-B | 处理 |
| --- | --- | --- |
| PASS | PASS | **PASS**（若两者证据指向同一 actual 值） |
| FAIL | FAIL | **FAIL**（退 Builder） |
| FAIL | PASS | **升级给人**；人判 FAIL 或 PASS，并写理由 |
| PASS | FAIL | **升级给人**；同上 |
| PASS | BLOCKED | **BLOCKED**（等补证据） |
| FAIL | BLOCKED | 按 FAIL 处理（更严） |
| BLOCKED | BLOCKED | **BLOCKED**（有 owner 补） |

> 规则：**不一致 = 不自动放行**，绝不用"多数表决"覆盖一个确定的 FAIL。

## 4\. 选型

| 维度 | 要求 |
| --- | --- |
| 模型来源 | 尽量不同厂商 / 不同训练血脉；至少"不同模型版本" |
| 位置 | V-A = 主（团队默认模型）；V-B = 备选（另一家厂商） |
| 成本 | 只在 P0 上跑双；P1/P2 单模型 |
| 排序 | 两个独立 job / 独立 context；互相看不到 |

**不建议**同一模型的两个不同 prompt 当"双模型"——那只是 prompt 多样，不是模型多样。

## 5\. 输出结构

合并后的 `verdict.json` 增加 `verifiers` 与 `disagreements`：

```json
{
  "changeId": "order-drawer-refresh",
  "commit": "9f2c1ab",
  "acceptanceVersion": "v1",
  "acceptanceHash": "sha256:abcd1234",
  "verifiers": [
    { "id": "V-A", "model": "glm-4.6",  "context": "fresh", "runAt": "..." },
    { "id": "V-B", "model": "claude-4.5", "context": "fresh", "runAt": "..." }
  ],
  "items": [
    { "id": "ACC-DRAWER-01", "priority": "P0",
      "verdicts": { "V-A": "PASS", "V-B": "PASS" },
      "status": "PASS",
      "evidence": ["evidence/screenshots/drawer-open.png"],
      "actual": "dialog 可见；heading count=1；URL=/orders?orderId=ORD-1001" },
    { "id": "ACC-DRAWER-02", "priority": "P0",
      "verdicts": { "V-A": "PASS", "V-B": "FAIL" },
      "status": "ESCALATED",
      "disagreement": "V-A 认为标题高度 40px 合格；V-B 读到 44px 超出容差",
      "escalatedTo": "@qa-owner" }
  ],
  "conclusion": "BLOCKED",
  "escalations": [ { "id": "ACC-DRAWER-02", "owner": "@qa-owner" } ]
}
```

> `ESCALATED` 是双模型新增的第五种状态（只在裁决层内部出现）；对外整体结论仍按 03 的 PASS/FAIL/BLOCKED 计算——**ESCALATED 视为 BLOCKED 直到人裁完**。

## 6\. 什么时候用双模型

- **用**：所有 P0（每次 L2 / L3 验收）
- **可以不用**：P1/P2（单模型即可）、L1 轻量验收（单模型 + 人抽）
- **升级为必须**：涉及资金 / 权限 / 不可恢复操作（这些无论什么级别都双模型）

## 7\. 成本与提效

- 双模型只加 **P0 的那部分**推理成本（通常 3–7 条），不是全量翻倍
- 不一致升级给人，**人只看不一致项**，不是全量重看
- 不一致率本身是个指标：**每周 P0 不一致条数 / P0 总数**，太高说明验收项写得不清楚（该回 01），太低说明双模型没起作用（换模型）

## 8\. 反模式

| 做法 | 后果 |
| --- | --- |
| 两个模型互相看对方结果 | 退化成互相附和，失去独立性 |
| 不一致时取"多数"或"更宽松" | 覆盖了确定的 FAIL |
| 双模型都用同一家的两个版本 | 误差相关性还在，只是换了个名字 |
| 把双模型当"双重保险"就不看证据了 | 证据还是 ground truth，模型只是裁决 |
| 不一致项不升级，直接让 CI 按 PASS 放行 | 把分歧静默吞掉 |

## 9\. 完成定义（DoD）

- [ ] 每次 L2/L3 验收的 P0 都有 V-A / V-B 两份独立 verdict
- [ ] 两个模型的结论互不可见（独立 job / 独立 context）
- [ ] 所有不一致的 P0 都升级到人，并有人判结论
- [ ] `verdict.json` 里 `verifiers` 与 `disagreements` 字段齐备
- [ ] 不一致率在月度报告里有趋势
- [ ] P0 的 `status` 只有 `PASS` 当且仅当 A、B 都给 PASS

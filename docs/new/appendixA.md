# 附录 A 两周试点落地计划（Pilot）

> 所属方案：[AI 验收方案](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) · 实施附录  
> 目标读者：试点负责人、QA、前端

## 1\. 试点目标

用两个星期、一个真实 change，跑通一条完整链路：

> 冻结验收模型 → 真浏览器采集证据 → 独立上下文裁决 → 盲测校准 → 一个能阻断的门禁

用数据回答三个问题：

1. 独立验收能不能拦住我们平时会漏的问题？
2. 它会不会误杀正常版本，成本能不能接受？
3. 值不值得从下一个迭代开始常规使用？

**不要**在第一周就改造全团队流程。先在一个变更上跑出可信的数字。

## 1.5 试点期的新增动作（配合分级与双模型）

- **Day 1**：分级机就位——按 [04 验收分级与触发策略](https://yuque.antfin.com/cx385918/iqbrme/vux0x6u78qmdgfhh) 的规则把本次 change 判为 L1/L2/L3；试点本身默认 **L3**。
- **Day 3**：独立裁决跑**双模型**（见 [双模型裁决协议](https://yuque.antfin.com/cx385918/iqbrme/ichpxi7ed749dung)），记录不一致条数；不一致的 P0 升级给人。
- **Day 4–5**：人工验收按 [验收清单](https://yuque.antfin.com/cx385918/iqbrme/dvse0ow35q9i29zb) 走一遍（A–F），记录人工分钟。
- **Day 6**：验收模型需求变更走 [变更与冻结轻量流程](https://yuque.antfin.com/cx385918/iqbrme/taciwtbix0ae8edq) 的 5 步；确认 5 分钟内能走完。
- **Day 8**：记录一行成本（级别、机器分钟、人工分钟、拦截数），用于第 6 节记录表新增两列。
- **Day 9**：试点结论里增加一项："若按分级规则，全月有多少 change 可降到 L2/L1、能省多少人工分钟"。

### 试点记录表新增字段

| 字段 | 说明 |
| --- | --- |
| 验收级别 | L1 / L2 / L3 |
| 人工分钟 | 按清单走的实际分钟 |
| P0 不一致条数 | 双模型分歧条数 |
| 机器分钟 | Playwright + 裁决耗时 |

## 2\. 试点前要准备的

<table>
<tr>
<td>
<p>准备</p>
</td>
<td>
<p>说明</p>
</td>
<td>
<p>负责人</p>
</td>
</tr>
<tr>
<td>
<p>一个合适的 change</p>
</td>
<td>
<p>有 PRD、有可运行环境；最好含 1–2 个 UI 状态</p>
</td>
<td>
<p>试点 owner</p>
</td>
</tr>
<tr>
<td>
<p>验收 owner</p>
</td>
<td>
<p>能说&quot;什么算对&quot;的人（QA / 需求方）</p>
</td>
<td>
<p>—</p>
</td>
</tr>
<tr>
<td>
<p>设计基准（如有 UI）</p>
</td>
<td>
<p>Figma 节点 / 截图；没有就先用「无视觉基准 → BLOCKED」</p>
</td>
<td>
<p>UED / 产品</p>
</td>
</tr>
<tr>
<td>
<p>可登录的环境</p>
</td>
<td>
<p>人先登录，能保存 storageState</p>
</td>
<td>
<p>前端</p>
</td>
</tr>
<tr>
<td>
<p>测试数据 / fixture</p>
</td>
<td>
<p>空态、正常态、失败态等最小数据</p>
</td>
<td>
<p>QA</p>
</td>
</tr>
<tr>
<td>
<p>记录表</p>
</td>
<td>
<p>见第 6 节</p>
</td>
<td>
<p>试点 owner</p>
</td>
</tr>
</table>

## 3\. 第一周（Day 1–5）

### Day 1 — 冻结 3–5 条 P0 验收项

+ 从 PRD 抽出可观察的验收点（走 01 环节）。
+ 每条：条件 + 触发 + 可观察期望 + requiredEvidence + 来源。
+ 至少一条反向 / 边界；把模糊词全部改掉。
+ owner 审阅，记录 frozen 版本与 hash。
+ 产出：`acceptance-model.yaml`（v1）+ PR 模板里的 acceptance 区块。

### Day 2 — 采集第一批证据

+ 写 2–3 条 Playwright P0 用例（可先用探索工具找路径，再写成脚本）。
+ 采截图（关键状态，带上下文）、trace、network、console。
+ 由人查看并批准第一版视觉基线（如适用）。
+ 产出：evidence 包 + `evidence-manifest.json`。

### Day 3 — 跑一次独立裁决

+ 开<strong>新的</strong>会话 / 子代理，只给验收模型 + 证据 + 候选 commit，不给生成者摘要。
+ 按 03 协议输出 verdict.json（PASS / FAIL / BLOCKED / WAIVED）。
+ 人工抽查每一条 PASS 是否真的有证据。
+ 产出：verdict.json + 一句整体结论。

### Day 4 — 第一次盲测

+ 造 10 条样本：3–5 条缺陷（至少 1 条 P0）+ 3–5 条正确对照。
+ 隐藏答案，独立 context 盲跑。
+ 记录漏检 / 误报 / BLOCKED；把漏检归类（缺验收项 / 缺证据 / 裁决错）。
+ 产出：盲测报告（分子 / 分母 / 置信区间）。

### Day 5 — 复盘、修正、再测

+ 按盲测结果改：补验收项、补证据、改裁决规则。
+ 改完重跑同一盲测集，对照前后数字。
+ 决定是否进第二周（如果 P0 没有全拦，先补，不要扩面）。

## 4\. 第二周（Day 6–10）

+ 把 verdict 接到 CI：required check 失败即阻断。
+ 在 1–2 个新的 change 上复用（建立模板：acceptance 模板、verdict schema、evidence 目录）。
+ 加一轮扩面盲测（n≥20，含 P0 ≥3）并记录。
+ 采一次基线指标（见第 6 节）。
+ 写试点结论：go / no-go / 需要再一轮。

## 5\. 成功标准（Go / No-Go）

**Go（建议扩大试点）**

+ 盲测 ≥20 条，P0 拦截 100%，整体漏检 ≤10%；
+ 无 P0 证据缺失；BLOCKED 都能说清 owner；
+ 平均验收时延可接受（先记实际值，不预设）；
+ 至少一个真实缺陷被独立裁决拦在合并前。

**No-Go / 暂停扩面**

+ P0 仍有漏检 → 先补验收项 / 证据，不扩面；
+ 误报率 &gt;30% 且解释不了 → 先修环境 / 基线稳定性；
+ 大量 BLOCKED → 缺 fixture / 基准 / 环境，先补基础设施；
+ 只能靠人工最后把关，AI 结论没有参考价值 → 回到 01/02 检查判据与证据。

**注意**：无论 go 还是 no-go，都**不要把失败归因成"该换模型"**。先看是判据缺了、证据缺了，还是裁决规则错了。

## 6\. 试点记录表（建议原样建 Sheet）

<table>
<tr>
<td>
<p>字段</p>
</td>
<td>
<p>说明</p>
</td>
</tr>
<tr>
<td>
<p>changeId</p>
</td>
<td>
<p>本次试点变更</p>
</td>
</tr>
<tr>
<td>
<p>验收项数 / P0 数</p>
</td>
<td>
<p>冻结版本</p>
</td>
</tr>
<tr>
<td>
<p>证据条数 / 缺失条数</p>
</td>
<td>
<p>manifest</p>
</td>
</tr>
<tr>
<td>
<p>verdict</p>
</td>
<td>
<p>PASS / FAIL / BLOCKED</p>
</td>
</tr>
<tr>
<td>
<p>盲测 n / 缺陷数 / P0 数</p>
</td>
<td>
<p>样本构成</p>
</td>
</tr>
<tr>
<td>
<p>漏检数（FAR）</p>
</td>
<td>
<p>缺陷被判 PASS 的数量</p>
</td>
</tr>
<tr>
<td>
<p>P0 拦截数</p>
</td>
<td>
<p>P0 拦截 / P0 总数</p>
</td>
</tr>
<tr>
<td>
<p>误报数（FRR）</p>
</td>
<td>
<p>正常样本被误判</p>
</td>
</tr>
<tr>
<td>
<p>BLOCKED 数</p>
</td>
<td>
<p>原因分布</p>
</td>
</tr>
<tr>
<td>
<p>人工抽查通过率</p>
</td>
<td>
<p>抽查 3 条 PASS</p>
</td>
</tr>
<tr>
<td>
<p>平均耗时</p>
</td>
<td>
<p>从提交到 verdict</p>
</td>
</tr>
<tr>
<td>
<p>结论</p>
</td>
<td>
<p>go / no-go</p>
</td>
</tr>
</table>

## 7\. 风险与应对

<table>
<tr>
<td>
<p>风险</p>
</td>
<td>
<p>应对</p>
</td>
</tr>
<tr>
<td>
<p>SSO 登录自动化不了</p>
</td>
<td>
<p>人登录一次，保存 storageState；不存密码</p>
</td>
</tr>
<tr>
<td>
<p>环境不稳、截图抖动</p>
</td>
<td>
<p>固定视口 / 字体 / 动画；隔离动态内容；flaky 不算证据</p>
</td>
</tr>
<tr>
<td>
<p>基线找不到</p>
</td>
<td>
<p>视觉项写 BLOCKED；先补设计基准，不要用&quot;看起来像&quot;凑</p>
</td>
</tr>
<tr>
<td>
<p>团队觉得多了一层流程</p>
</td>
<td>
<p>试点只做 3–5 条 P0；展示一次&quot;拦下真缺陷&quot;的案例</p>
</td>
</tr>
<tr>
<td>
<p>数据有写入</p>
</td>
<td>
<p>用测试数据，记录原状态，事后回滚并核对</p>
</td>
</tr>
<tr>
<td>
<p>盲测样本不足</p>
</td>
<td>
<p>先用 10 条做 smoke；宣称达标前补到 20–30</p>
</td>
</tr>
<tr>
<td>
<p>AI 还是判&quot;都通过&quot;</p>
</td>
<td>
<p>检查：是不是同 context、有没有给原始证据、有没有按 04 做盲测</p>
</td>
</tr>
</table>

## 8\. 试点交付物清单

- [ ] 冻结的 `acceptance-model.yaml`（+ sha256）
- [ ] Playwright P0 用例与证据包（截图、trace、network、console）
- [ ] `evidence-manifest.json`
- [ ] `verdict.json`（独立 context）
- [ ] 盲测报告（含分母、置信区间、P0 拦截）
- [ ] CI gate 截图 / 记录（至少一次失败被阻断）
- [ ] 试点记录表与 go / no-go 结论
- [ ] 一页复盘：哪里缺、下一步做什么

## 9\. 接下来：常规化

试点成功后，再把这些固定下来：

+ 模板：验收模型、PR 模板、verdict schema
+ 角色：谁当验收 owner，谁做盲测答案保管人
+ 节奏：每周盲测抽检、每月校准、季度复盘
+ 工具：Playwright 证据底座、视觉回归服务、a11y、变异测试
+ 反馈：逃逸缺陷如何回流成新的验收项 / 盲测样本

---

[← 返回大纲](https://yuque.antfin.com/cx385918/iqbrme/mvmx6wfxi7digof2) ｜ [上一篇：06 度量、复盘与持续改进（Metrics）](https://yuque.antfin.com/cx385918/iqbrme/xif6ggbozva00p29) ｜ [下一篇：附录 B 工具选型与参考（Tooling &amp; References）](https://yuque.antfin.com/cx385918/iqbrme/nfpkekxkgbxuc8t6)
# AI 验收方案 · 大纲

> 版本 v1.4 ｜ 2026-12-31  
> 主题：AI 写代码之后，怎么做「不是自己批自己」的前端验收  
> v1.1 变更：补人工验收清单、验收分级与触发策略、轻量变更流程、双模型裁决、Skill 整合、Figma 校准借鉴  
> v1.4 变更：skill 升到 0.1.0（新增 acc-model / acc-review）、输入材料与产出物清单

## 一句话

**先别换模型，先换验收结构**：判据独立 + 证据独立 + 裁决独立，再用盲测校准验收器自己的判断。

## 1\. 问题是什么

过去：测试负责测试用例和 UI 验收。现在：代码是 AI 写的，用例是 AI 写的，验收也是 AI 做的——同一个上下文，自己批自己。

+ 判据从实现反推："符合预期"没有可判定的含义；
+ 证据是 AI 的完成摘要、单测、一张截图；
+ 裁决是同一个会话的延续，会沿用生成时的假设和盲区；
+ 换模型换的是脑子；不换证据，补不出没采集过的页面状态。

## 2\. 三条底线

<table>
<tr>
<td>
<p>独立</p>
</td>
<td>
<p>要做什么</p>
</td>
<td>
<p>不要做什么</p>
</td>
</tr>
<tr>
<td>
<p>判据独立</p>
</td>
<td>
<p>PRD → 验收项，编码前冻结，owner 不是实现者</p>
</td>
<td>
<p>用实现反推验收；失败后改判据</p>
</td>
</tr>
<tr>
<td>
<p>证据独立</p>
</td>
<td>
<p>真实浏览器：截图、trace、network、console、几何测量、axe</p>
</td>
<td>
<p>用代码阅读 / 单测 / AI 自述当最终证据</p>
</td>
</tr>
<tr>
<td>
<p>裁决独立</p>
</td>
<td>
<p>新上下文的 Verifier 逐条判 PASS / FAIL / BLOCKED / WAIVED</p>
</td>
<td>
<p>同会话自评；只给一句&quot;整体通过&quot;</p>
</td>
</tr>
</table>

## 3\. 端到端流程

```latex
PRD ─→ ① 验收标准冻结 ─→ 开发 ─→ ② 证据采集 ─→ ③ 独立裁决 ─→ ⑤ CI 门禁 ─→ 合并
                                                    ↑                ↑
                                      ④ 盲测校准 ──┘                │
                                      ⑥ 度量、复盘、持续改进（持续）  │
                                                                     └─ 人工验收清单（按分级）
```

> **不是每个 PR 都走全流程**：按风险分 L1/L2/L3 决定"验多深"，全量 P0 只在上线前 / 里程碑 / 大改 / 每周触发。见 [04 验收分级与触发策略](https://yuque.antfin.com/cx385918/iqbrme/vux0x6u78qmdgfhh)。

## 4\. 文档地图

### 六个环节

<table>
<colgroup>
<col width="187" />
<col width="187" />
<col width="187" />
<col width="187" />
</colgroup>
<tr>
<td>
<p>#</p>
</td>
<td>
<p>文档</p>
</td>
<td>
<p>回答的问题</p>
</td>
<td>
<p>核心产物</p>
</td>
</tr>
<tr>
<td>
<p>01</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/hgakdyxa805n6crk">验收标准前置与冻结</a></p>
</td>
<td>
<p>什么叫&quot;对了&quot;？谁定的？</p>
</td>
<td>
<p><code>acceptance-model.yaml</code>、冻结记录、PR 的 acceptance 区</p>
</td>
</tr>
<tr>
<td>
<p>02</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/fqaq41kla46glu4m">运行时证据采集</a></p>
</td>
<td>
<p>用什么证明？怎么采？</p>
</td>
<td>
<p>Playwright P0 用例、截图基线、trace / network / console、evidence-manifest</p>
</td>
</tr>
<tr>
<td>
<p>03</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/asxvkxgx1idweqlp">独立裁决协议</a></p>
</td>
<td>
<p>谁判？怎么判才可信？</p>
</td>
<td>
<p>verdict.json、四种状态语义、Verifier 提示词、反「橡皮图章」机制</p>
</td>
</tr>
<tr>
<td>
<p>04</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/uytuo370vgzeuo0p">验收器盲测与校准</a></p>
</td>
<td>
<p>验收器自己及格吗？</p>
</td>
<td>
<p>盲测集、漏检率、P0 拦截率、变异测试</p>
</td>
</tr>
<tr>
<td>
<p>05</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/okpat0sg7tilocby">CI 门禁与流程编排</a></p>
</td>
<td>
<p>没过会怎样？</p>
</td>
<td>
<p>五道门（G0–G4）、required check、CODEOWNERS、豁免、失败路由</p>
</td>
</tr>
<tr>
<td>
<p>06</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/xif6ggbozva00p29">度量、复盘与持续改进</a></p>
</td>
<td>
<p>怎么知道在变好？</p>
</td>
<td>
<p>指标定义、周 / 月节奏、缺陷回流、成熟度分级</p>
</td>
</tr>
</table>

### 两个附录

<table>
<tr>
<td>
<p>#</p>
</td>
<td>
<p>文档</p>
</td>
<td>
<p>用途</p>
</td>
</tr>
<tr>
<td>
<p>A</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/zg4lwasuuuxryiru">两周试点落地计划</a></p>
</td>
<td>
<p>Day 1–10 的具体行动、成功标准、记录表</p>
</td>
</tr>
<tr>
<td>
<p>B</p>
</td>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/nfpkekxkgbxuc8t6">工具选型与参考</a></p>
</td>
<td>
<p>工具怎么选、参考阅读、术语表、FAQ</p>
</td>
</tr>
</table>

**阅读顺序**：想看全貌 → 本页 + 01 + 03；准备开工 → 01 → 02 → 03 → 04 → 05；明天就试 → 直接看附录 A。

### v1.1 新增（补强）

<table>
<tr>
<td>
<p>文档</p>
</td>
<td>
<p>解决什么</p>
</td>
<td>
<p>谁看</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/dvse0ow35q9i29zb">验收清单（Checklist）</a></p>
</td>
<td>
<p>人工验收有人员——一份可勾选的清单，A 先决 → B 证据可信度 → C 逐条 P0 → D 原始证据 → E 机器判不了项 → F 结论</p>
</td>
<td>
<p>验收人（QA / 需求方 / UED）</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/vux0x6u78qmdgfhh">验收分级与触发策略（Tiering）</a></p>
</td>
<td>
<p>不是每个 PR 都跑全流程：L1/L2/L3 风险分级、只验变更影响面、全流程次数与成本口径</p>
</td>
<td>
<p>负责人 / DevOps</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/taciwtbix0ae8edq">变更与冻结轻量流程（Change Flow）</a></p>
</td>
<td>
<p>需求边做边变是常态：5 步、5 分钟内走完的变更流程，门禁不丢</p>
</td>
<td>
<p>需求方 / QA / 前端</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/ichpxi7ed749dung">双模型裁决协议（Dual Verifier）</a></p>
</td>
<td>
<p>P0 用两个不同模型独立裁决，不一致就升级给人</p>
</td>
<td>
<p>验收 Agent 设计者</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/kqikbnw7ey75iv5n">验收 Skill 整合方案（Skill Integration）</a></p>
</td>
<td>
<p>一个入口 skill + 一个裁决 skill + 一个 gate 脚本；现有三个 skill 的归并</p>
</td>
<td>
<p>前端 / 使用者</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/pcri3v2554ygsmhl">UI 对照校准与线索（Figma 做法借鉴）</a></p>
</td>
<td>
<p>G0 前置闸 + 锚定 rubric + 结构证据 + 多judge/多次 + 缺陷注入：把"像不像"拆成可查的失败模式</p>
</td>
<td>
<p>QA / UED / 验收 Agent 设计者</p>
</td>
</tr>
<tr>
<td>
<p><a href="https://yuque.antfin.com/cx385918/iqbrme/maczofx9fz0ntaiq">09 环节 · Skill 登记表（Skill Registry）</a></p>
</td>
<td>
<p>每个环节用什么 skill、缺哪个、谁做、什么顺序：6 环节总表 + 逐个登记 + 建 skill 顺序</p>
</td>
<td>
<p>前端 / QA / 验收 Agent 设计者</p>
</td>
</tr>
</table>


## 5\. 三个角色，一条边界

<table>
<tr>
<td>
<p>角色</p>
</td>
<td>
<p>职责</p>
</td>
<td>
<p>不能做</p>
</td>
</tr>
<tr>
<td>
<p>Builder（实现）</p>
</td>
<td>
<p>写代码，提交候选 commit 与证据</p>
</td>
<td>
<p>不能给最终 PASS；不能改冻结的验收项</p>
</td>
</tr>
<tr>
<td>
<p>Verifier（新上下文）</p>
</td>
<td>
<p>按冻结的验收模型逐条裁决</p>
</td>
<td>
<p>不改代码 / 判据 / 基线</p>
</td>
</tr>
<tr>
<td>
<p>Gate + Human</p>
</td>
<td>
<p>CI 按 verdict 机械门禁；UED / QA 批准基线、设计意图与有限豁免</p>
</td>
<td>
<p>不能豁免 P0</p>
</td>
</tr>
</table>

> AI 只做取证员和初判员，不做最终签发人；设计意图与基线的批准权留给人。

## 6\. 最少看这几个数

<table>
<tr>
<td>
<p>指标</p>
</td>
<td>
<p>起步目标</p>
</td>
<td>
<p>说明</p>
</td>
</tr>
<tr>
<td>
<p>P0 盲测拦截率</p>
</td>
<td>
<p>100%</p>
</td>
<td>
<p>有一条漏 = 不达标</p>
</td>
</tr>
<tr>
<td>
<p>整体漏检率（FAR）</p>
</td>
<td>
<p>≤10%</p>
</td>
<td>
<p>缺陷样本被误判 PASS 的比例</p>
</td>
</tr>
<tr>
<td>
<p>P0 证据覆盖率</p>
</td>
<td>
<p>100%</p>
</td>
<td>
<p>有确定性证据的 P0 占比</p>
</td>
</tr>
<tr>
<td>
<p>误报率（FRR）</p>
</td>
<td>
<p>≤15%</p>
</td>
<td>
<p>太高会被绕过</p>
</td>
</tr>
<tr>
<td>
<p>缺陷逃逸（P0）</p>
</td>
<td>
<p>0</p>
</td>
<td>
<p>上线后发现的 P0 缺陷</p>
</td>
</tr>
</table>

## 7\. 如果明天只做三件事

1. 拿一个最近的 diff：从 PRD 冻结 3–5 条 P0 验收项（每条带可观察期望 + 证据类型）。
2. 用 Playwright 真跑一遍，留截图基线与 trace；AI 的每条 PASS 都要附证据链接。
3. 做一次 10 条样本的盲测（3–5 条故意有缺陷），先量出漏检率，再谈日常使用。

## 8\. 常见误区（先打预防针）

+ <strong>&quot;换个更强的模型就好了&quot;</strong> → 同一份证据下，换模型只换推理路径。
+ <strong>&quot;再写一个更严的 skill 就好了&quot;</strong> → prompt / skill 改不了"自己批自己"的结构。
+ <strong>&quot;AI 判 PASS 了&quot;</strong> → 没有证据指针的 PASS 无效。
+ <strong>&quot;测试全绿&quot;</strong> → 单测只证明逻辑；真实画面、交互、边界要另外证。
+ <strong>&quot;截图 diff 没变&quot;</strong> → 只说明和基线一样，不说明对；新基线必须人批。
+ <strong>&quot;BLOCKED 先算通过吧&quot;</strong> → 不可以；BLOCKED 就是没过，等 owner 补。

## 9\. 已有资产与依据

+ 团队文档：[PRD 驱动的 AI 测分、回归测试与验收工作流](https://yuque.antfin.com/cx385918/iqbrme/ynwqnh0739zg3utb)、[PC 中后台 AI 验收 Skill 重设计](https://yuque.antfin.com/cx385918/iqbrme/upv1wbnd6bdsufgn)
+ 内部 skill：`fe-visual-acceptance`、`ai-regression-acceptance`
+ 外部关键依据（预印本已核实，保留引用）：
    - [Independent Verification as a Measurable Property of AI Coding Pipelines](https://zenodo.org/records/21721312)（预印本，已核实）
    - [Limits of Self-Correction in LLMs](https://www.preprints.org/manuscript/202601.0892/v2)
    - [AI 写的代码，为什么不能只交给另一个 AI 审](https://cloud.tencent.cn/developer/article/2716623)
    - [Anthropic: How Anthropic's engineers turn ideas into AI agents](https://claude.com/resources/articles/how-anthropics-engineers-turn-ideas-into-ai-agents)
    - 其余见 [附录 B](https://yuque.antfin.com/cx385918/iqbrme/nfpkekxkgbxuc8t6)

## 10\. 版本

<table>
<tr>
<td>
<p>版本</p>
</td>
<td>
<p>日期</p>
</td>
<td>
<p>备注</p>
</td>
</tr>
<tr>
<td>
<p>v1.0</p>
</td>
<td>
<p>2026-12-31</p>
</td>
<td>
<p>首版：6 个环节 + 2 个附录</p>
</td>
</tr>
<tr>
<td>
<p>v1.1</p>
</td>
<td>
<p>2026-12-31</p>
</td>
<td>
<p>补强：人工验收清单、分级与触发、轻量变更、双模型、Skill 整合</p>
</td>
</tr>
<tr>
<td>
<p>v1.2</p>
</td>
<td>
<p>2026-12-31</p>
</td>
<td>
<p>Figma 校准做法借鉴：G0 闸、锚定 rubric、结构证据、多judge</p>
</td>
</tr>
<tr>
<td>
<p>v1.3</p>
</td>
<td>
<p>2026-12-31</p>
</td>
<td>
<p>新增 09 Skill 登记表；预印本引用已核实保留</p>
</td>
</tr>
</table>
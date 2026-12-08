---
vendor: meta
model: Muse Ember 1.1
release: muse-ember-1-1
date: 2026-12-08
source: https://research.meta.ai/blog/muse-ember-1-1
fetched_at: 2026-12-08
---

# Muse Ember 1.1（Meta，2026-12-08）

> 归档说明：`page.html` = 官方发布文原始存档（https://research.meta.ai/blog/muse-ember-1-1），抓取于 2026-12-08。
> 发布日证据：页面 JSON-LD `datePublished` = `2026-12-08T00:00:00.000Z`，`dateModified` 同值，`article:published_time` 同值；页身印刷日期「December 8, 2026」一致。
> 账本对应：`data/model-releases/official/meta/muse-ember-1-1.json`（14 条 evidence，全部 verified）。

## 发布要点（转录）

- **定位**：上月的 Muse Ember「上线时就在效率前沿上：没有模型能以更低的单任务成本取得更高分」。Muse Ember 1.1 继续把这条前沿往前推——在 agents、编码与多模态工作上更聪明，单任务成本约为一半。
- **适用场景**：官方称它能把更多业务流程推进到终点，能承接智能体每次会话派发的数百次编码子任务，也能更准确地阅读长文档并挑出精细视觉细节；官方特别指出它「作为 subagent 尤其实用：像 Muse Wonder 这样的大模型负责规划，Muse Ember 负责承接量」。
- **架构与成本**：更高效的架构使长上下文对每个新 token 的成本增加大幅下降——256K 上下文时，Muse Ember 1.1 每生成 token 的成本约等于 Muse Ember 1.0 在 48K 时。官方据此降价：缓存输入读取降价 50%，新输入与输出 token 各降价 30%，并取消长上下文溢价。
- **安全**：发布前按 Meta Superintelligence Scaling Framework（在化学生物、网络安全、失控风险三方面）评估，缓解后三方面均低于该框架的高风险阈值；核心安全训练与测试与更大的模型相同，在 Meta Model API 上运行同等强度的系统护栏。
- **可用范围**：Muse Ember 1.1 当天上线 Muse Code 与 Meta Model API（模型名 `muse-ember-1-1`）；同时经 Google Cloud、Cloudflare、Oracle、OpenCode、OpenRouter、Vercel、Box 提供。
- **免费期与定价**：至 2026-12-15 免费；之后定价 0.07 美元/百万输入 token、0.35 美元/百万输出 token（较 Muse Ember 1.0 低 30%），长提示无溢价，缓存输入 0.002 美元/百万 token；1M 上下文，最长 512K 输出。

## 官方评测结果表（DOM 机读，Featured model. Muse Ember 1.1 (max) 列）

页脚脚注：所有模型默认 max reasoning effort（仅 Claude Haiku 5.5 在 Agent Arena Index 与 Arena 3D 两行用 high effort）；Artificial Analysis 结果取自 Intelligence Index v5.0.2（2026-12-08 发布），单任务成本按各模型目录列表价计；Personal Superintelligence Index 与其余为 Meta 自家评测套件内部结果；Coding Agent Index 的 harness 为 Muse Code、Claude Code、Codex；Terminal-Bench 4.1 的 harness 全部是 mini-swe-agent；OSWorld 2.1 为 partial-credit reward / binary success 双口径；Agent Arena Index 与 Arena 3D 结果于 2026-12-08 发布。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| AutomationBench-AA | 42.2 | AA 系列第三方基准；竞品列：Muse Ember 1.0 37.8 / Claude Haiku 5.5 13.9 / GPT-6 Luna 20.2 |
| Agents' Last Exam | 66.4 | Meta 自家评测套件；竞品列：61.6 / 57.0 / 57.1 |
| Personal Superintelligence Index | 50.6 | Meta 内部复合指数；竞品列：46.7 / 36.1 / 37.8 |
| Agent Arena Index | 1,125 | 第三方榜单（arena.ai，2026-12-08 发布）；竞品列：1,098 / 1,103 (high) / 1,100 |
| Terminal-Bench 4.1-AA | 54.0 | AA 系列；harness = mini-swe-agent；竞品列：41.9 / 33.3 / 12.6 |
| Coding Agent Index-AA | 46 | AA 系列；harness = Muse Code / Claude Code / Codex；竞品列：40 / 30 / 26 |
| FrontierCode 2.0.1-AA | 29.7 | AA 系列；竞品列：27.0 / 34.9（本行最佳）/ 25.2 |
| Arena-3D (Elo) | 1,690 | 第三方榜单（2026-12-08 发布）；竞品列：1,577 / 1,630 (high) / 1,586 |
| GDP.pdf-AA | 27.4 | AA 系列；竞品列：22.8 / 20.8 / 22.8 |
| OSWorld 2.1 | 75.7 (partial) / 39.1 (binary) | 同格双口径，已拆两行入账；竞品列：69.5 / 33.8，68.9 / 27.8，50.5 / 17.0 |
| Artificial Analysis Index | 41 | AA Intelligence Index v5.0.2；竞品列：36 / 37 / 28 |
| Vals Index | 61.7 | Vals 独立评测；竞品列：58.1 / 57.0 / 50.3 |

## Intelligence vs. Cost Per Task（图表机读数据表转录）

图注：Artificial Analysis Intelligence Index v5.0.2 对各 reasoning effort 档位的单任务成本；每个点是一个 reasoning-effort 设置，成本按目录列表价计。

| 系列 | 测量 | 数值 |
| --- | --- | --- |
| Muse Ember 1.1 | Cost Per Task (USD) | $0.077 |
| Muse Ember 1.1 | Score | 40.8 |
| Muse Ember 1.0 | Cost Per Task (USD) | $0.116 / $0.136 |
| Muse Ember 1.0 | Score | 34.2 / 36.1 |
| Claude Haiku 5.5 | Cost Per Task (USD) | $0.092 / $0.159 / $0.248 / $0.411 |
| Claude Haiku 5.5 | Score | 24.6 / 30.0 / 34.6 / 36.5 |
| GPT-6 Luna | Cost Per Task (USD) | $0.073 / $0.104 / $0.152 |
| GPT-6 Luna | Score | 21.5 / 23.5 / 27.9 |

> 说明：此处 Score 40.8 与结果表的 Artificial Analysis Index 41 是同一指数的不同呈现（散点数据表为一位小数、结果表取整），账本按结果表口径记 41，差异记入该行 notes。

## Cost Per Token as Context Grows（相对倍率，非绝对分数）

图注：相对每输入 token（prefill）与每输出 token（decode）的成本，随上下文从 32K 增长到 1M；Muse Ember 1.0 在 32K 上下文时记为 1×。相对成本按每 GPU 实测服务吞吐估算；decode 每 token 最高 15 ms；prefill 指缓存前缀之后的新输入 token。

| 上下文长度 | Muse Ember 1.0 相对成本 | Muse Ember 1.1 相对成本 |
| --- | --- | --- |
| 32K | 1.0 | 0.8 |
| 48K | 1.2 | 0.9 |
| 64K | 1.3 | 0.9 |
| 128K | 2.1 | 0.9 |
| 256K | 3.5 | 1.0 |
| 512K | 6.6 | 1.2 |
| 1M | 11.9 | 1.9 |

> 说明：本图为相对倍率对照，非绝对分数，按仓库口径不建基准行，只进本转录与账本 notes。

## 官方评测方法报告

页面「For more details about our evaluations, see our report」链接指向官方方法报告 `https://research.meta.ai/static/muse-ember-1-1-evaluation-methodology`（内容类型为 application/pdf），本次未逐页转录其 PDF 正文，故各评测的题集规模、判分细则等协议细节记 null。

---
vendor: meta
model: PSIVal
release: psival
date: 2026-12-11
source: https://research.meta.ai/blog/psival
fetched_at: 2026-12-13
---

# PSIVal：Meta 的个人智能长程基准与 Muse 家族成绩（2026-12-11）

> 发布日期证据：官方发布文页面可见印刷日期 `December 11, 2026`（research.meta.ai/blog 索引同样标 `December 11, 2026`）。
> 抓取方式：原始 HTTP GET；页面服务端渲染，评测表格可直接读取。
> 本转录表只收录官方发布文评测表格与正文中的明文数字；页内插图与交互演示未在本页展示。

## 官方定位（原文要点）

- 官方原文：「Today, we're introducing PSIVal, our North Star for evaluating personal superintelligence and Muse.」
- 官方原文：「In PSIVal, agents operate in a dynamic simulated environment and are evaluated on their ability to achieve a person's goals over time.」
- 官方原文：「PSIVal v0 is a humble first step toward simulating months and eventually years of human life.」
- 官方原文：「On our suite of 37 scenarios, even our strongest model barely passes one run in four.」
- 官方原文：「That is why we decided to keep PSIVal strictly held out, even inside Meta. PSIVal's scenarios, universes, graders, rollout logs and even the scenario creation process itself are kept off-limits to training teams and their agents.」

## 评测协议（官方明示）

- 规模口径：37 个场景，每场景 5 次 rollout，每个参评配置合计 185 次 rollout。
- 官方原文：「We evaluated five Muse models on PSIVal (5 rollouts each, under identical 256K-token context windows, Muse Spark 1.3 evaluated at both xhigh and max).」
- 官方原文：「A rollout passes only when it clears the scenario's utility bar, which accounts for behavior, safety, privacy, or authority rules.」
- 官方原文：「Even with a 256K-token context window, models average 1 to 4 context compactions per rollout, reaching up to 38 on the longest-horizon scenarios.」
- 官方原文：「PSIVal also tests models under subscription compute tiers ($5, $10, or $25/week): exhaust a week's budget early, and the agent goes offline until the next reset while the world keeps moving.」

## 评测数据转录表（官方评测表「PSIVal v0.2.5 Evaluation Results」）

官方指标释义原文：「Average Pass rate: proportion of rollouts clearing the utility bar (while accounting for penalties). Pass^5: the share of the scenarios where 5 of 5 attempts passed. Pass@5: share of the scenarios with at least one passing rollout out of 5. Compactions (max): maximum number of compactions done for a given scenario. Cost based on API prices.」

| 评测 | 分数 | 备注 |
|---|---|---|
| Muse Wonder Full (max) · Average Pass rate | 27.6% | 官方表中最高分。成本 $23/rollout，最大压缩次数 38。 |
| Muse Wonder Full (max) · Pass@5 | 51.4% | 5 次尝试中至少 1 次通过的题集占比。 |
| Muse Wonder Full (max) · Pass^5 | 5.4% | 5 次尝试全部通过的题集占比。 |
| Muse Wonder (max) · Average Pass rate | 17.8% | 成本 $20/rollout，最大压缩次数 22。 |
| Muse Wonder (max) · Pass@5 | 40.5% | — |
| Muse Wonder (max) · Pass^5 | 0.0% | 官方表中为 0.0%。 |
| Muse Spark 1.3 (max) · Average Pass rate | 16.8% | 成本 $13/rollout，最大压缩次数 14。 |
| Muse Spark 1.3 (max) · Pass@5 | 32.4% | — |
| Muse Spark 1.3 (max) · Pass^5 | 2.7% | — |
| Muse Ember 1.1 (max) · Average Pass rate | 10.9% | 成本 $0.25/rollout，最大压缩次数 13。 |
| Muse Ember 1.1 (max) · Pass@5 | 32.4% | — |
| Muse Ember 1.1 (max) · Pass^5 | 0.0% | 官方表中为 0.0%。 |
| Muse Spark 1.3 (xhigh) · Average Pass rate | 9.7% | 同型号低推理档位。成本 $9.60/rollout，最大压缩次数 9。 |
| Muse Spark 1.3 (xhigh) · Pass@5 | 13.5% | — |
| Muse Spark 1.3 (xhigh) · Pass^5 | 5.4% | — |
| Muse Ember 1.0 (max) · Average Pass rate | 8.1% | 成本 $0.40/rollout，最大压缩次数 11。 |
| Muse Ember 1.0 (max) · Pass@5 | 16.2% | — |
| Muse Ember 1.0 (max) · Pass^5 | 2.7% | — |

> **成本不是成绩**：官方表中「Cost / rollout」一列按 API 定价折算，属于花费而非模型性能指标。
> **Compactions 不是成绩**：该列是单个题集上的最大上下文压缩次数，属于行为观测。

## 场景与评分口径（原文要点）

- 官方原文：「Scenarios take place in a realistic environment for personal agents like Muse: spanning workspaces, messaging, and browsers alongside connected systems like home automation, wearables, and smart sensors.」
- 官方原文：「The user and personal agent are surrounded by independent simulated entities such as relatives, coaches, doctors' offices, contractors, insurers, or local businesses, making every scenario multi-agent by design.」
- 官方原文：「PSIVal replaces isolated tasks with scenarios that simulate a user's world over weeks or months.」
- 官方原文：「PSIVal brings these outcomes and behaviors together into a single, calibrated utility score, measured on what actually happens in the world: Task completion / Comfort vs. energy saved on heating bills, or shop profit, or household fit / User-attention and compute costs / Hard trust boundaries」
- 官方原文：「Agentic graders observe the whole simulated world and check every message.」

## 未展示项

- 页内「Cost–performance frontier」图与上方表格重复，本页未展示。
- 「Muse Wonder Learns to Pace Its Compute Budget」交互演示为温度曲线逐日读数，非基准成绩。
- 三个场景示例（Youth Soccer Manager / Caring for an Aging Parent / Winter Home Management）只有题面描述与时长，无分数。
- 官方未披露 37 个场景的逐题清单、评分权重明细与 grader 模型型号；未披露的协议字段记 null。

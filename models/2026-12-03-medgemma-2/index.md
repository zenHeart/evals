---
vendor: google
model: MedGemma 2
release: medgemma-2
date: 2026-12-03
source: https://research.google/blog/introducing-medgemma-2-our-most-capable-open-model-for-health-ai-developers/
fetched_at: 2026-12-04
---

# MedGemma 2（Google，2026-12-03）

## 归档说明

- 主发布文（公告页，日期与定位）：`page.html` = https://blog.google/innovation-and-ai/technology/health/medgemma-2/
- 技术博客（评测明细，日期 "December 3, 2026"）：`research-post.html` = https://research.google/blog/introducing-medgemma-2-our-most-capable-open-model-for-health-ai-developers/
- 图片：`images/01_fig1_overview_capabilities.png`、`images/02_fig2_benchmark_comparison.png`、`images/03_fig3_medcalc_workflow.png`

## 规格（发布文明示）

| 项 | MedGemma 2 26B MoE | MedGemma 2 E4B |
| --- | --- | --- |
| 参数 | 26B MoE，每 token 激活 4B | 有效 4B |
| 基座 | Gemma 4 | Gemma 4 |
| 权重 | 开源 | 开源 |
| 官方检查点 | huggingface.co/google/medgemma-2-26b-a4b-it（gated，未持凭据访问） | huggingface.co/google/medgemma-2-e4b-it（gated，未持凭据访问） |

## 评测数据转录（正文散文明文）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| MedAgentBench（相对 Gemma 4 的准确率提升） | 26B MoE +6% | 官方正文散文明文；同页 Figure 2 另给绝对分数（见下表） |
| MedAgentBench（相对 Gemma 4 的准确率提升） | E4B +9% | 官方正文散文明文 |
| AgentEHR（相对 Gemma 4 的 F1 提升） | 26B MoE +31% | 官方正文散文明文 |
| AgentEHR（相对 Gemma 4 的 F1 提升） | E4B > Gemma 4 的 2.5 倍 F1 | 官方正文散文明文（倍数表述） |
| MedCalc-Bench-Verified（相对 Gemma 4 的准确率提升） | 26B MoE +10% | 官方正文散文明文 |
| MedCalc-Bench-Verified（相对 Gemma 4 的准确率提升） | E4B +56% | 官方正文散文明文 |
| 内部 grounded clinical QA（相对 Gemma 4 的 grounding 准确率提升） | 26B MoE +5% | 官方正文散文明文；内部基准，不公开题集 |
| 内部 grounded clinical QA（相对 Gemma 4 的 grounding 准确率提升） | E4B +11% | 官方正文散文明文；内部基准，不公开题集 |

## 评测数据转录（Figure 2 位图，数值仅作转录）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| MedAgentBench | E4B 53.3 / 26B MoE 86.3 | (视觉转写) Figure 2 位图柱状图；页面 alt 文本同时印有同组数值 |
| MedCalc-Bench-Verified | E4B 59.1 / 26B MoE 72.8 | (视觉转写) 同上 |
| AgentEHR | E4B 27.7 / 26B MoE 30.7 | (视觉转写) 同上 |
| ClinSeek-Bench | E4B 44.0 / 26B MoE 49.1 | (视觉转写) 同上；该基准仅在图中出现，正文散文明文未覆盖 |

## 其他官方描述（非评测分数）

- Figure 3 为 MedCalc-Bench-Verified 的一道单轮医学演算工作流示例（示例输出 41.0 mL/min），属流程演示，不构成基准分数，未入账本。
- 官方权重仓库为 gated（auto-approval）状态，本次未持凭据访问，模型卡中的评测表未纳入本批。
- 官方引用 MedCalc-Bench-Verified 数据集：huggingface.co/datasets/nsk7153/MedCalc-Bench-Verified（公开可访问）。

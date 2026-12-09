---
vendor: tencent
model: InteractiveCoder-4B / InteractiveCoder-9B
release: interactivecoder
date: 2026-11-25
source: https://arxiv.org/abs/2611.34292
fetched_at: 2026-12-09
---

# InteractiveCoder-4B / InteractiveCoder-9B（腾讯官方技术报告 + 官方代码仓 证据归档）

发布日期证据链（`date_precision=day`）：

1. 官方技术报告 **arXiv:2611.34292**《WebVibe: Multimodal Interactive Website Generation via Reverse Synthesis and Visual Self-Distillation》v1 提交时间 `published` = **2026-11-25T12:46:28Z**（arXiv API 实取）。
2. 官方 GitHub 仓 `github.com/Tencent/WebVibe` 创建于 **2026-12-04**（GitHub API 实取），论文 v2 日期亦为 2026-12-04。

取论文首次公开日 **2026-11-25** 为发布日（官方 README 与仓内代码为同一发布的一体两面，不构成两次独立发布）。

## 模型与训练（官方明示）

- **InteractiveCoder-4B** / **InteractiveCoder-9B** 分别由 **Qwen3.5-4B** / **Qwen3.5-9B** 初始化（论文 §5）。
- Stage 1：在 **WebVibe-32K**（31,542 个经无头浏览器回放验证的多页交互站点，覆盖 92 个域）上全参微调 **2 个 epoch**（视觉编码器冻结）。
- Stage 2：用 **Interactive-SDPO**（GRPO 门控执行奖励 + 权重共享自教师 + 状态转场蒙太奇）在合同校验过的提示上训练，**视觉奖励裁判为 Qwen3.8-27B**；论文 §5.2 说明 GRPO 与三种 SDPO 变体均自 SFT 起点跑 **100 个 RL step**。
- 推理形态：**one-shot 单次前向**输出整站代码，无多轮智能体循环、无工具调用；论文对全部 one-shot 模型统一施加 **65,536 token** 输出预算。
- 官方 README 标注数据集「Coming soon」；官方 HuggingFace 组织未检索到 InteractiveCoder 权重仓，官方仓只提供 SFT / RL 训练脚本与依赖清单。

## Table 2 · Vision2Web L2（公开基准，官方技术报告表 2）

同表列口径：**FS** = Functional Score（功能分）、**VS** = Visual Score（视觉分）、**Avg** = (FS+VS)/2、**DSR** = Deployment Success Rate（部署成功率）。Agent 列为多轮 agent + Claude Code harness（读数取自 Vision2Web 官方论文），One-shot 列为单次生成。

| 模型 | FS | VS | Avg | DSR |
|---|---|---|---|---|
| Claude-Opus-4.8（Agent + Claude Code） | 65.9 | 59.1 | 62.5 | 98.5 |
| GPT-5.4（Agent + Claude Code） | 55.2 | 30.8 | 43.0 | 98.5 |
| Gemini-3-Pro（Agent + Claude Code） | 14.6 | 13.3 | 14.0 | 65.2 |
| Kimi-K2.5（Agent + Claude Code） | 61.0 | 35.1 | 48.1 | 92.4 |
| Step-3.7-Flash（Agent + Claude Code） | 47.3 | 22.1 | 34.7 | 95.5 |
| Seed-1.8（Agent + Claude Code） | 13.3 | 7.0 | 10.2 | 36.4 |
| Qwen3.5-397B-A17B（Agent + Claude Code） | 67.1 | 35.6 | 51.4 | 100.0 |
| Qwen3.8-27B（Agent + Claude Code） | 45.7 | 36.4 | 41.1 | 48.5 |
| Qwen3-VL-32B-Instruct（Agent + Claude Code） | 0.0 | 0.0 | 0.0 | 0.0 |
| MiMo-V2.6-Flash（One-shot） | 54.3 | 45.0 | 49.7 | 100.0 |
| Qwen3.8-Flash-Next（One-shot） | 51.1 | 41.9 | 46.5 | 100.0 |
| Qwen3.8-27B（One-shot） | 45.3 | 36.3 | 40.8 | 92.4 |
| Qwen3.5-9B（One-shot，自研基座） | 20.2 | 22.2 | 21.2 | 95.5 |
| Qwen3.5-4B（One-shot，自研基座） | 12.9 | 14.1 | 13.5 | 97.0 |
| **InteractiveCoder-4B** | **51.1** | **35.5** | **43.3** | **93.9** |
| vs. Qwen3.5-4B（Baseline） | +38.2 | +21.4 | +29.8 | — |
| **InteractiveCoder-9B** | **55.2** | **41.3** | **48.2** | **95.5** |
| vs. Qwen3.5-9B（Baseline） | +35.0 | +19.1 | +27.0 | — |

> Avg 复算：9B (55.2+41.3)/2 = 48.25 → 48.2；4B (51.1+35.5)/2 = 43.3 ✓

## Table 3 · WebVibeBench（腾讯自建基准，官方技术报告表 3，one-shot）

同表列口径：**Gate** = 渲染门控率、**FF** = 功能回放分、**VV** = 视觉相似分、**Score** = 综合分。

| 模型 | Gate | FF | VV | Score |
|---|---|---|---|---|
| GLM-5.3-Flash | 92.5 | 47.40 | 50.83 | 49.11 |
| Qwen3.8-Flash-Next | 90.5 | 41.97 | 53.94 | 47.95 |
| Gemini-3.1-Pro-Preview | 97.5 | 35.41 | 45.93 | 40.67 |
| DeepSeek-V4.1-Flash | 96.0 | 38.10 | 42.66 | 40.40 |
| GPT-6 Luna | 85.0 | 32.18 | 42.09 | 37.14 |
| GPT-5.6 Luna | 92.0 | 22.43 | 32.92 | 27.68 |
| Qwen3.8-27B | 61.0 | 27.97 | 34.05 | 31.01 |
| Qwen3.5-9B（自研基座） | 53.5 | 8.78 | 12.77 | 10.77 |
| Qwen3.5-4B（自研基座） | 47.5 | 7.42 | 10.41 | 8.92 |
| **InteractiveCoder-4B** | **95.5** | **67.26** | **78.53** | **72.89** |
| vs. Qwen3.5-4B（Baseline） | +48.0 | +59.84 | +68.12 | +63.97 |
| **InteractiveCoder-9B** | **97.0** | **72.00** | **82.75** | **77.38** |
| vs. Qwen3.5-9B（Baseline） | +43.5 | +63.22 | +69.98 | +66.61 |

> Score 复算：9B (72.00+82.75)/2 = 77.375 → 77.38；4B (67.26+78.53)/2 = 72.895 → 72.89 ✓
> 论文式 (4) 的门控奖励写作 g(Y)·(0.5·F+0.5·V)，而表 3 的 Score 列是 **未门控** 的算术平均，Gate 另列 —— Score 与 Gate 不可互相推导。

## Table 4 · 训练阶段消融（9B 链路，官方技术报告表 4）

| 方法 | FS | VS | Avg | FF | VV | Score |
|---|---|---|---|---|---|---|
| Qwen3.5-4B · Zero-shot | 12.93 | 14.05 | 13.49 | 7.42 | 10.41 | 8.92 |
| Qwen3.5-4B · + SFT | 21.41 | 18.83 | 20.12 | 57.76 | 71.99 | 64.87 |
| **InteractiveCoder-4B** | 51.11 | 35.52 | 43.31 | 67.26 | 78.53 | 72.89 |
| Qwen3.5-9B · Zero-shot | 20.20 | 22.19 | 21.20 | 8.78 | 12.77 | 10.77 |
| Qwen3.5-9B · + SFT | 34.34 | 21.18 | 27.76 | 62.35 | 77.07 | 69.71 |
| Qwen3.5-9B · + GRPO | 43.39 | 36.15 | 39.77 | 64.17 | 78.97 | 71.57 |
| Qwen3.5-9B · + SDPO w/ text trace | 46.67 | 36.22 | 41.45 | 64.54 | 78.56 | 71.55 |
| Qwen3.5-9B · + SDPO w/ trace + static view | 49.71 | 37.02 | 43.36 | 63.93 | 78.49 | 71.21 |
| Qwen3.5-9B · + SDPO w/ trace + montage MM | 50.51 | 38.61 | 44.56 | 66.16 | 81.31 | 73.74 |
| **InteractiveC-9B** | 55.15 | 41.29 | 48.22 | 72.00 | 82.75 | 77.38 |

> 消融行是**训练中间阶段**，不是发布的模型本身，故账本只按最终模型建行（14 条），中间阶段读数只留在本转录表与批次报告。

## Table 5 · SFT 语料规模与来源对比（9B，官方技术报告表 5）

| 训练语料 | Gate | FF | VV | Score |
|---|---|---|---|---|
| Zero-shot（Qwen3.5-9B） | 53.5 | 8.78 | 12.77 | 10.77 |
| WebSight（10K，1 epoch） | 72.0 | 27.35 | 33.92 | 30.64 |
| WebVibe（未做回放验证） | 76.5 | 40.12 | 54.07 | 47.10 |
| WebVibe-32K · SFT 5K（1 epoch） | 72.5 | 43.30 | 52.36 | 47.83 |
| WebVibe-32K · SFT 10K（1 epoch） | 82.0 | 48.29 | 60.86 | 54.58 |
| WebVibe-32K · SFT 20K（1 epoch） | 84.5 | 53.26 | 66.50 | 59.88 |
| WebVibe-32K · SFT 32K（1 epoch） | 87.0 | 56.17 | 68.71 | 62.44 |
| WebVibe-32K · SFT 32K（2 epochs） | 94.5 | 62.35 | 77.07 | 69.71 |

## 论文正文结论摘录（原文对照）

- §5.1：「one-shot InteractiveCoder-9B (48.2 Avg) matches the 1T-parameter Kimi-K2.5 agent (48.1 Avg) and surpasses GPT-5.4 (43.0 Avg) because execution-grounded training internalizes cross-page and in-page interactions.」
- §5.1：「InteractiveCoder-9B achieves the highest overall score (77.38), lifting its base model by +66.61 points. Compact InteractiveCoder-4B ranks second overall at 72.89 (+63.97 over base). Both models surpass the strongest frontier baselines, GLM-5.3-Flash (49.11) and Qwen3.8-Flash-Next (47.95), by +23.78 to +29.43 points.」
- 摘要：「matches a 1T-parameter coding agent in a single pass with 111× fewer total parameters and 78× fewer tokens」；官方 README 补：单次生成约 61K tokens。

## 官方来源

- 技术报告：https://arxiv.org/abs/2611.34292 （`page.html` 为 arXiv 官方 HTML 渲染版全文存档）
- 官方代码仓：https://github.com/Tencent/WebVibe （`github-readme.md` 为官方 README 原文存档）
- 官方仓库图示：`images/teaser.png`（WebVibe 官方 repo 的 asset/teaser.png 原图）

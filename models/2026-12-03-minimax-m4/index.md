---
vendor: minimax
model: MiniMax M4
release: minimax-m4
date: 2026-12-03
source: https://www.minimax.io/blog/m4
fetched_at: 2026-12-04
---

# MiniMax M4（MiniMax，2026-12-03）

## 归档说明

- 发布博客：`page.html` = https://www.minimax.io/blog/m4（正文不打印日期）
- 官方技术报告：`docs/MiniMax_M4_Technical_Report.pdf`（含 Table 2 机读表，第 55 页）
- 官方技术仓 README：`repo-readme.md` = https://github.com/MiniMax-AI/MiniMax-M4
- 官方模型发布日志快照：`docs-models-release-notes.html` = https://platform.minimax.io/docs/release-notes/models
- 图片：`images/01_bench-overview.jpg`、`images/02_bench-merged.png`、`images/03_throughput-950dt.jpg`、`images/04_pricing.jpg`、`images/05_repo_figure_agentic-benchmarks.png`、`images/06_filecdn-chart.png`

## 规格（发布文明示）

| 项 | 值 |
| --- | --- |
| 参数 | 2.74T 总参数，每 token 激活 66B（MoE） |
| 上下文 | 1M tokens |
| 架构 | 68 层注意力；MSA2 把每 token KV cache 降低 4 倍 |
| 吞吐 | MSA2 使 prefill 吞吐 +4.48×、decode 吞吐 +8× |
| RL 算力 | 约占预训练算力 20%，计划提升到 50% |
| 专家模型 | 训练覆盖 28 个领域的专家模型 |
| 定价 | 输入 $0.80/M、输出 $3.10/M、缓存输入 $0.05/M tokens |
| 权重状态 | 官方称将在内部与第三方安全评测完成后、数周内开放；截至 2026-12-04 HF MiniMaxAI 组织下暂无 M4 仓库 |
| 安全 | 公开版削弱了部分网络攻击能力，Cyber 专版另行提供 |

## 评测数据转录（官方技术报告 Table 2，30 项基准）

| Benchmark | MiniMax-M4 | Kimi K3.1 Pro | DeepSeek-V4.1-Flash-1017 | GLM-5.3 | Claude Fable 5.2 | Claude Opus 5.5 | GPT-6.2 Sol | Gemini 4 Neon |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FrontierCode-AA 2.0 | 33.0 | 25.5 | 28.2 | 21.6 | 48.8 | 46.9 | 44.4 | 44.4 |
| Terminal Bench 4.1 | 56.6 | 68.2 | 32.3 | 40.9 | 61.6 | 59.1 | 60.1 | 65.2 |
| SWE-Marathon v1.2 | 44.0 | 39.2 | 29.2 | 32.9 | 73.3 | 72.5 | 69.2 | 58.3 |
| SWE-SWEEP | 3.9 | 2.9 | 1.6 | 1.0 | 12.3 | 3.6 | 11.6 | 12.8 |
| Frontier SWE-v2 | 38.8 | 34.4 | 33.9 | 30.2 | 69.9 | 62.3 | — | 62.4 |
| ProgramBench | 40.0 | 31.5 | 29.1 | 19.0 | 63.5 | 65.0 | — | — |
| NL2Repo-Pro Bench | 44.3 | 40.3 | 37.7 | 30.6 | — | 61.7 | — | — |
| Vibe Code Bench v1.1.1 | 76.4 | 71.5 | 74.6 | 66.3 | 83.5 | 78.5 | 79.5 | 80.2 |
| Code++ (Internal) | 50.3 | 46.5 | 38.3 | 26.8 | — | 86.5 | 79.8 | 82.3 |
| Code Arena (WebDev Overall) | 1725.0 | 1682.0 | 1661.0 | 1623.0 | 1819.0 | 1818.0 | 1752.0 | 1759.0 |
| DesignArena (HTML) | 1440.0 | 1402.0 | 1361.0 | 1335.0 | 1460.0 | 1445.0 | 1466.0 | 1437.0 |
| PMPP-Hard | 85.5 | 86.9 | 85.5 | 81.1 | — | 86.9 | — | 85.5 |
| Terminal Bench Science | 42.9 | 38.1 | 12.9 | 8.1 | 74.6 | 58.7 | 68.0 | 70.5 |
| FrontierCS 2 (FCI) | 46.6 | 32.0 | 26.1 | 34.0 | — | 53.0 | 52.5 | 56.3 |
| FrontierRSI v1.1 | 15.8 | 13.7 | — | — | 28.1 | 31.1 | 19.5 | 32.5 |
| Posttrain Bench v1.2 | 38.2 | 36.5 | 30.5 | 34.5 | 44.6 | 43.8 | — | 40.6 |
| RSI-Infra Bench | 22.5 | 10.0 | 14.2 | 13.8 | — | 40.0 | 22.2 | 43.2 |
| Agent Arena | 1194.0 | 1146.0 | 1104.0 | 1098.0 | 1433.0 | 1350.0 | 1217.0 | 1313.0 |
| Vals Index v2.2 | 61.7 | 60.9 | 59.7 | 58.4 | 70.1 | 68.7 | 65.1 | 69.2 |
| GDPx v1.0 | 5.3 | 6.3 | 5.4 | 2.8 | 16.4 | 11.9 | 11.5 | 10.1 |
| OSWorld v2.1 | 80.0 | 79.6 | 69.3 | — | 89.3 | 81.8 | — | — |
| Analog Design Bench | 88.7 | 88.0 | 77.3 | 32.7 | 96.0 | 97.3 | 100.0 | 98.7 |
| Razavi-Bench | 94.3 | 84.8 | 77.3 | — | 95.8 | 97.7 | 92.7 | 97.5 |
| Finance Agent v2 | 66.7 | 61.5 | 62.9 | 65.0 | 69.5 | 67.9 | 58.9 | 68.6 |
| Vals Finance Index | 63.7 | 56.0 | 60.9 | 61.4 | 63.6 | 65.3 | 56.7 | 68.3 |
| Frontier Finance | 64.1 | 56.8 | 57.4 | — | — | 57.2 | 47.0 | 66.6 |
| Banker Tool Bench | 75.5 | 74.5 | 74.8 | — | — | 79.0 | 73.3 | 79.0 |
| EMB | 72.8 | 70.0 | 69.2 | 69.1 | 77.4 | 75.8 | 74.3 | 76.5 |
| Tax Agent Bench | 44.5 | 24.9 | 44.4 | 43.3 | 32.1 | 44.5 | 24.8 | 54.9 |
| YC-Bench (Net Worth, USD) | 2.9M | 2.4M | 1.7M | 1.6M | 3.5M | 2.9M | 1.4M | 3.4M |

报告 Notes 原文要点：加粗为整体 SOTA、下划线为开源 SOTA（PDF 文本层无法区分标记，故不据此声明 SOTA）；分数四舍五入到 0.1；「—」表示未提供或未报告；YC-Bench 报告净资产（美元），M 表示百万；任务类结果混合了内部评测、第三方评测与公开榜单读数（报告 Appendix B 逐项说明）；默认采样配置 temperature 1.0 / top_p 0.95，Table 2 的 M4 结果以 Max reasoning effort 报告。

## 其他官方描述（非评测分数）

- 华为 950DT 上以 100 TPS 输出速度时，吞吐为 Kimi K3.1（NVIDIA GB300）的 3 倍——竞品读数引自 SemiAnalysis，属官方转述。
- 约 15% 的总研发算力用于利用早期 M4 版本。

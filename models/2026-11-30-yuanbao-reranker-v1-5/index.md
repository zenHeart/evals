---
vendor: tencent
model: Yuanbao-Reranker v1.5（2B / 0.4B）
release: yuanbao-reranker-v1-5
date: "2026-11-30"
source: https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B
fetched_at: "2026-12-03"
---

# Yuanbao-Reranker v1.5（官方归档转录）

发布日期证据（三处官方元数据同向，无印日正文）：官方 Hugging Face 模型仓 `tencent/Tencent-Yuanbao-Reranker-v1.5-2B` 与 `tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B` 的 `createdAt` 均为 **2026-11-30T06:18:00Z**；官方 GitHub 仓 `Tencent/Tencent-Yuanbao-Reranker-v1.5` 的 `created_at` 为 **2026-11-30T03:40:14Z**、`pushed_at` 为 2026-11-30T11:53:51Z。两份模型卡的 README 均**不印发布日期**（HF `dates` 为空），故发布日取自官方仓元数据。

来源：
- https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B
- https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B
- https://github.com/Tencent/Tencent-Yuanbao-Reranker-v1.5

## 官方定位

腾讯元宝搜索团队（Yuanbao Search, Tencent Inc.）发布的**紧凑型稠密 pointwise 重排模型**，由已训练的 Yuanbao-Reranker v1 检查点沿**三个轴同时做结构化剪枝**得到，再用带排序感知的目标在**源深度**上恢复排序质量：

| 项 | 2B 检查点 | 0.4B 检查点 |
|---|---|---|
| 参数量 | **2.370B**（tied embedding 只计一次） | **0.410B**（tied embedding 只计一次） |
| 源模型 | Yuanbao-Reranker v1，4.022B，36 层 | Yuanbao-Reranker v1，0.596B，28 层 |
| FFN intermediate size | 9728 → **8192** | 3072 → **2560** |
| 注意力头 | Q32/KV8 → **Q24/KV6**（`G = 4` 保持） | 16 / 8（不变） |
| 层数 | 36 → **24**（取连续前缀，丢弃后缀） | 28 → **18**（取连续前缀，丢弃后缀） |
| hidden size / head dim | 2560 / 128（不变） | 1024 / 128（不变） |
| 词表 | 151,669 | 151,669 |
| 精度 | bfloat16 | bfloat16 |
| 权重文件 | 4.41 GiB | 0.76 GiB |

- 2B：保留源模型 **58.93%** 参数，线性 FLOPs **54.55%**，decoder FLOPs（T = 2048）**54.20%**。相对同尺寸「只剪 FFN 与层」的 2.527B 目标，剪头再省 **6.2%** 参数，代价 **0.55** 平均分。
- 0.4B：decoder FLOPs（T = 2048）保留源的 **59.21%**，参数保留 **68.84%**。
- 两者都是**纯稠密 Qwen3 架构**——无 mask、无稀疏 kernel、无自定义代码，可直接走标准 `transformers` 路径加载，部署在任何 Qwen3 兼容栈上。
- 打分是 pointwise：每次前向只判一个候选，读末位 logits 的 `sigmoid(z_yes - z_no)`；批量时必须**左 padding**，否则读到的是 pad token 的 logits。
- 提示模板沿用 **Yuanbao-Reranker v1 版式**（不是 Qwen3 版式）：`system\n…\nuser\n: {instruction}\n: {query}\n: {document}\nassistant\n` + 四个换行的 cue；用 Qwen3 模板会静默改变 token 序列与得分。

## 官方评测协议（五面板）

| 项 | 官方口径 |
|---|---|
| 协议来源 | Five-panel protocol from Yuanbao-Reranker v1 |
| 候选来源 | rerank 由 **Qwen3-Embedding-0.6B** 检索出的 **Top-100** 候选 |
| 评测框架 | **MTEB v1.38.9** |
| 推理精度 | **FP16** |
| 主指标 | **nDCG@10 × 100** |
| 五个面板 | CMTEB-R、MMTEB-R、BEIR、MLDR、MTEB-Code |

## 官方读数（模型卡 Markdown 真表，逐格机读）

### 2B 检查点（自身参考行）

| 面板 | CMTEB-R | MMTEB-R | BEIR | MLDR | MTEB-Code | Avg. |
|---|---:|---:|---:|---:|---:|---:|
| Yuanbao-Reranker v1.5 2B | **77.05** | **72.27** | **62.73** | **67.61** | **78.28** | **71.59** |

同表竞品与消融行：Yuanbao-Reranker v1 4B（4.022B）78.31 / 74.08 / 64.74 / 70.04 / 80.98 / 73.63（Δ +2.04）；Yuanbao-Reranker v1.5 I+L only（2.527B）77.23 / 72.54 / 62.91 / 68.86 / 79.15 / 72.14（+0.55）；Qwen3-Reranker-4B（4.022B）76.05 / 71.29 / 63.66 / 69.35 / 80.33 / 72.13（+0.54）；Qwen3-Reranker-4B I+L 同 2.527B 形状 77.28 / 72.13 / 62.72 / 68.27 / 79.41 / 71.96（+0.37）；Qwen3-Reranker-4B I+H+L 同 2.370B 形状 75.70 / 70.84 / 61.82 / 68.02 / 76.95 / 70.67（−0.92）。

### 0.4B 检查点（自身参考行）

| 面板 | CMTEB-R | MMTEB-R | BEIR | MLDR | MTEB-Code | Avg. |
|---|---:|---:|---:|---:|---:|---:|
| Yuanbao-Reranker v1.5 0.4B | **75.32** | **69.42** | **59.53** | **68.05** | **75.19** | **69.50** |

同表竞品与消融行：Yuanbao-Reranker v1 0.6B（0.596B）75.60 / 70.49 / 61.30 / 68.94 / 78.44 / 70.96（Δ +1.46）；Qwen3-Reranker-0.6B（0.596B）71.43 / 65.61 / 59.61 / 66.89 / 73.03 / 67.32（−2.18）；Qwen3-Reranker-0.6B I+L 同 0.410B 形状 74.33 / 68.88 / 59.15 / 67.75 / 75.37 / 69.10（−0.40）；Qwen3-Reranker-0.6B I+H+L 0.382B 73.65 / 67.74 / 58.56 / 67.85 / 72.48 / 68.06（−1.44）。

### 两处官方来源互证

官方 GitHub 仓 README 的「Results」主表用剪枝配方标签命名同一行，数值与模型卡完全一致：

| 官方 GitHub 行 | Params (B) | CMT | MMT | BEIR | MLDR | Code | Avg. | Δ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Yuanbao-Reranker-4B · I+H+L: Q24/KV6 | 2.370 | 77.05 | 72.27 | 62.73 | 67.61 | 78.28 | 71.59 | −2.04 |
| Yuanbao-Reranker-0.6B · I+L: I2560, L18 | 0.410 | 75.32 | 69.42 | 59.53 | 68.05 | 75.19 | 69.50 | −1.46 |

## 官方部署基准（GitHub README「Deployment Benchmark」）

`yuanbao_reranker.latency` 报 `gpu_ms`（CUPTI kernel time）与 `wall_ms`（eager 端到端），分三层：定长前向、真实 100 候选查询、连续批处理。设置：Qwen3-0.6B / Qwen3-4B 目标，单卡单模型，BF16，PyTorch eager + SDPA。

定长前向（每文档聚合加速器 kernel 时间）：

| Tokens | 候选批 | Base (ms) | I+L (ms) | 加速比 |
|---:|---:|---:|---:|---:|
| 512 | 1 | 14.07 | 9.98 | 1.41 |
| 2048 | 32 | 42.43 | 30.87 | 1.37 |
| 8192 | 32 | 233.0 | 164.2 | 1.42 |

FiQA2018 真实 100 候选查询端到端（中位毫秒）：

| 源 | 候选批 | Base | I+L | I+H+L | I+L 加速 | I+H+L 加速 |
|---|---:|---:|---:|---:|---:|---:|
| Qwen3-0.6B | 1 | 2648.9 | 1925.0 | 1870.5 | 1.38 | 1.42 |
| Qwen3-0.6B | 8 | 1429.1 | 1039.0 | 940.7 | 1.38 | 1.52 |
| Qwen3-4B | 1 | 4258.3 | 3008.5 | 2861.8 | 1.42 | 1.49 |
| Qwen3-4B | 8 | 5133.7 | 3463.6 | 3204.6 | 1.48 | 1.60 |

官方三条解读：加速比更贴近**参数比（1.45×）**而不是解析 FLOP 比（1.69×），缺口是算术强度损失；**批处理并非单调**（0.6B 在候选批 8 最快、4B 在批 1 最快）；**剪头组并不总是降延迟**（4B 上 I+H+L 比 I+L 多 1.05–1.12× kernel-time 加速，但 ArguAna 批 1 时两者中位数 2238.1 / 2246.3 ms 不可区分）。

> 这些延迟基准跑在 **Qwen3 同形状目标**上（模型卡亦说明「延迟是在同形状的 Qwen3 目标上测的，不是本检查点」），且官方明确「速度比不能当作剪枝收益」，故延迟与加速比属工程参考读数，**不建基准行**。

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| 延迟表（gpu_ms / wall_ms / 加速比） | 延迟与吞吐类读数，不是基准得分；按口径只归档备查 |
| 0.382B / 0.552B / 0.438B / 1.713B 等**消融目标**的五行读数 | 那是剪枝流水线的中间产物（Qwen3 / mxbai / Gemma 目标），不是本次发布的两个检查点；官方也说明 base 行是「已发布分数、未在本协议下重跑」，Δ 混有恢复训练效应，不构成模型发布读数 |
| Prefix supervision 对照表与组件消融表 | 同上，是方法学消融，不是发布模型的评测结果 |
| Δ 列 | 是相对自家参考行的差值，不是基准绝对分 |
| 官方注意事项：每个目标只跑一次恢复训练，无种子方差或显著性估计，零点几分级差异在run-to-run 波动内 | 留档说明（见 release notes） |

## 归档文件

| 文件 | 说明 |
|---|---|
| `page.html` | 官方 Hugging Face 模型卡原文（2B 检查点 README.md 原文） |
| `model-card-0-4b.html` | 官方 Hugging Face 模型卡原文（0.4B 检查点 README.md 原文） |
| `repo-readme.html` | 官方 GitHub 仓 README 原文（剪枝 / 恢复流程、Results 主表、部署基准） |

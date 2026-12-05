---
vendor: qwen
model: Qwen4-35B-A3B
release: qwen4-35b-a3b
date: 2026-12-04
source: https://huggingface.co/Qwen/Qwen4-35B-A3B
fetched_at: 2026-12-04
---

# Qwen4-35B-A3B（通义千问 Qwen4 开源系列首个开放权重模型）

官方发布载体是 **Hugging Face 官方模型卡**（`Qwen` 组织）+ **官方 GitHub 仓 `QwenLM/Qwen4`**。
官方 GitHub README 的 Release Timeline 印有明文发布日期：

> `- 2026-12-04: Qwen4-35B-A3B is now available on [Hugging Face Hub](…) and [ModelScope](…)`

发布日期取 **2026-12-04**（官方仓印刷日期，date_precision=day）。Hugging Face 仓库 `created_at=2026-12-03`
是权重入库时刻，早于公开可用时刻，**不作为发布日期**。

> 说明：本批该发布的所有评测数值**只存在于一张官方图片**（`images/01_bench-score.png`）里，正文与 DOM 无明文数字。
> 按红线「图表图片行永不自动翻 verified」，账本 12 行 evidence 一律 `value:null` +
> `score_status:"not_extracted"` + `status:"pending"`；图片读数只作**视觉转写**写进各行 notes，
> 并已用两轮独立视觉复核确认读数一致。人工读图确认后可翻 verified。

## 一、发布内容

- 定位：Qwen4 架构的**开放权重**模型，是 Qwen4 系列旗舰 Qwen4-Max（闭源，服务端）之后放出的开源系列首个模型。
- 架构：因果语言模型 + 视觉编码器（image-text-to-text）；混合线性注意力与稀疏注意力。
- 参数：**35B 总参数 / 3B 激活**，另加 20B n-gram embedding 与 2B MTP；40 层，hidden 2048。
- 上下文：**原生 1,048,576 tokens**（模型卡同时写「native 1,000,000-token context window」）。
- 采样建议（模型卡给出）：思考模式 `temperature=1.0, top_p=0.95, top_k=20, min_p=0.0`；
  非思考模式 `temperature=0.7, top_p=0.80, top_k=20, min_p=0.0, presence_penalty=1.5`。
- 推理控制：`reasoning_effort` 支持 `xhigh / high（默认）/ low / off`，`preserve_thinking` 默认开启。
- 许可：Apache-2.0；同步发布 Qwen4-35B-A3B-FP8 量化权重（2026-12-03 入库）。

## 二、评测数据转录（图表视觉转写，数值未入库）

来源：`images/01_bench-score.png`（官方模型卡内嵌评测总表，官方 GitHub README 同图）。
表格结构：行 = 基准名，列 = 模型名（Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini）。

下表**仅为视觉转写**（两轮独立视觉复核一致），按图行规则**不作为已核验数值入库**：

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| DeepSWE v1.1 | 61.8（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 58.7 / Qwen3.8-27B 42.2 / Inkling2 Mini 48.2 |
| Terminal Bench 4.1 | 21.2（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 24.2 / Qwen3.8-27B 5.6 / Inkling2 Mini 5.6 |
| FrontierCode-AA 2.0 | 16.1（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 27.1 / Qwen3.8-27B 14.9 / Inkling2 Mini 15.1 |
| NL2Repo | 51.7（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 48.1 / Qwen3.8-27B 42.3 / Inkling2 Mini 41.8 |
| Work360 | 42.9（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 43.7 / Qwen3.8-27B 37.1 / Inkling2 Mini 30.4 |
| APEX Agents v1.1 | 59.0（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 61.0 / Qwen3.8-27B 47.5 / Inkling2 Mini 50.9 |
| AA-Briefcase v1.1（Elo） | 1486（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 1567 / Qwen3.8-27B 1391 / Inkling2 Mini 1263 |
| AutomationBench-AA | 57.9（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 55.9 / Qwen3.8-27B 48.2 / Inkling2 Mini 41.8 |
| HealthBench Professional | 47.4（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 34.8 / Qwen3.8-27B 29.8 / Inkling2 Mini 45.7 |
| GPQA | 86.9（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 91.7 / Qwen3.8-27B 89.2 / Inkling2 Mini 86.9 |
| Chartography | 27.8（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 24.6 / Qwen3.8-27B 27.8 / Inkling2 Mini 22.1 |
| VideoIndex | 52.9（视觉转写） | 同表竞品列：Qwen3.8-Flash-Next 51.4 / Qwen3.8-27B 51.9 / Inkling2 Mini 44.0 |

官方模型卡脚注（原文要点）：

1. Terminal Bench 4.1、FrontierCode-AA 2.0、AA-Briefcase v1.1、AutomationBench-AA 四项分数**引自
   Artificial Analysis**；
2. APEX-Agents v1.1 分数**引自 Mercor 榜单**；
3. Work360 是官方自建的、用于评估模型在**工业与专业工作流**上能力的基准；
4. Chartography 一项本方模型的分数取 `min_pixels=4096×32×32`。

## 三、协议与限制

- 官方未披露评测的 harness、工具集、shots、运行次数与判分方式，账本 protocol 12 键全空，
  `comparison_scope` 统一记 `only_same_protocol`。
- 上表分数来源含第三方榜单转述（Artificial Analysis / Mercor），相关行的 `attribution_type` 记
  `third_party_reported`，其余记 `vendor_reported`。
- Work360、VideoIndex 在本仓尚无独立 benchmark 实体（官方未给出足以成文的完整定义），
  按账本规则先铸 id，由账本自动生成兜底详情页。
- 模型卡未给 API 定价，`pricing` 置 null；官方 API 托管版为 Qwen Cloud 的 `qwen4-35b-a3b`。

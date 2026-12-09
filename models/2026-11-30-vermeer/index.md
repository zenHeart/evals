---
vendor: microsoft
model: Vermeer-L-CA / Vermeer-L-esm6B-multiscale
release: vermeer
date: 2026-11-30
source: https://github.com/microsoft/Vermeer
fetched_at: 2026-12-09
---

# Vermeer-L-CA / Vermeer-L-esm6B-multiscale（微软官方代码仓 + 官方模型仓 证据归档）

## 窗口内事件（2026-11-30）

微软官方 GitHub 仓 `github.com/microsoft/Vermeer` 当日两次 README 提交：

| 时间（UTC） | 提交 | 内容 |
|---|---|---|
| 2026-11-30 18:33 | `63b925a2` Update README | 删除「LLM Agent Integration」小节（-55 行） |
| 2026-11-30 21:06 | `4a00f6ae` update README | 「Model Weights」表由直指单个 `.ckpt` 改为指向官方 HuggingFace 仓树；**新增 vermeer_L_CA 与 vermeer_L_esm6B_multiscale 两行**；补写「后者用 ESM-C 6B 嵌入做条件、训练含多尺度与单细胞裁剪，其余 checkpoint 用 ESM-C 600M、在全视野上训练」；删除无对应 HF 仓的 `vermeer_XL_CA` 行 |

官方 HuggingFace 组织 microsoft 上两个新仓的 `createdAt`：`vermeer-L-CA` = **2026-11-30T20:09:33Z**、`vermeer-L-esm6B-multiscale` = **2026-11-30T20:10:35Z**，与提交时间互证。

## 模型族完整时间线（官方 HF 仓 createdAt 实取）

| checkpoint | 参数量 | HF createdAt | 是否在本轮窗口 |
|---|---|---|---|
| vermeer-B | 112M | 2026-04-06 | 否（早于窗口，留待存量审计） |
| vermeer-L | 344M | 2026-05-26 | 否 |
| vermeer-L-AP | 344M | 2026-05-26 | 否 |
| vermeer-XL | 777M | 2026-05-26 | 否 |
| **vermeer-L-CA** | **344M** | **2026-11-30** | **是** |
| **vermeer-L-esm6B-multiscale** | **345M** | **2026-11-30** | **是** |

官方 GitHub 仓创建于 **2026-06-04**；官方 README 的权重表共列六个 checkpoint。

## 官方规格（vermeer_config.json 实取）

| 字段 | vermeer-L-CA | vermeer-L-esm6B-multiscale |
|---|---|---|
| gpt_model | GPT-L | GPT-L |
| model_type | ca_esm_embed_mean_pool | ca_esm_embed_mean_pool |
| esm_model | esmc_600m | esmc_6b |
| esm_dim | 1152 | 2560 |
| vocab_size | 16384 | 16384 |
| n_max_channels | 4 | 4 |
| block_size_per_channel | 256 | 256 |
| cls_token_num | 1 | 1 |
| image_size | 256 | 256 |
| downsample_size | 16 | 16 |
| training.steps | 115000 | 115000 |
| loss_applied_to | all channels | protein channel only |
| channel_augment | true | false |
| min_channels | 4 | 2 |

## 任务定位（官方 README 原文口径）

Vermeer 把自然图像上的自回归生成建模扩展到多通道显微镜图像：在 Human Protein Atlas 上训练，用蛋白序列的蛋白语言模型特征（ESM-C 嵌入）作为条件信息。给定前三个参考通道（细胞核、微管、内质网）与目标蛋白质的 ESM-C 嵌入，模型生成对应的荧光蛋白通道（虚拟染色）；官方仓的 `tutorial.ipynb` 演示该任务。Tokenizer 取自 LlamaGen 的 `vq_ds16_c2i.pt`。

## 评测数值：本轮无（据实留空）

- 官方 README 明写评测指标（FID、均方误差等）见其 preprint，**该 preprint 本轮未公开**：arXiv 题名检索（ti:"Vermeer"）只返回 2016 年的同名无关论文；bioRxiv 2026-11-01 ~ 2026-12-09 全窗口无相关论文。
- 两个新仓的 `README.md` 返回 **404（无模型卡正文）**；`vermeer-B` 的 README 只有 4 行许可声明（MIT）。
- 官方仓 README 无任何评测结果表，官方 `microsoft.ai` 三个 sitemap 亦无 vermeer 条目。

故本条 `benchmark_evidence` 为空、release 级 `status: pending`；官方一旦公开评测数值，按 pending → verified 既有路径补录。

## 官方来源

- 官方代码仓：https://github.com/microsoft/Vermeer （`github-readme.md` 为官方 README 原文存档）
- 官方模型仓：https://huggingface.co/microsoft/vermeer-L-CA 、https://huggingface.co/microsoft/vermeer-L-esm6B-multiscale
- 官方 checkpoint 配置：`vermeer-config-l-ca.json`、`vermeer-config-l-esm6b-multiscale.json`
- 官方示意图：`images/unseen_protein_generation_w_attention.gif`（官方 repo assets/ 原图）

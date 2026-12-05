---
vendor: microsoft
model: Sico-GUI
release: sico-gui
date: 2026-12-04
source: https://huggingface.co/microsoft/Sico-GUI-9B
fetched_at: 2026-12-04
---

# Sico-GUI（微软 Sico 项目 GUI agent 家族）

官方发布载体是 **Hugging Face 官方模型卡**（`microsoft` 组织），不是博客文章：模型卡正文以表格形式印出发布日期
「**Release date | 4 December 2026**」，并给出 0.8B / 2B / 4B / 9B 四个尺寸的完整家族评测表。
官方 GitHub 仓 `microsoft/Sico` 与配套论文 `docs/papers/sico-gui.pdf` 一并归档。

> 说明：本仓账本只收录「官方一级来源」可核的评测数值。Sico-GUI 的 AndroidWorld 成绩在模型卡里是
> **Markdown 表格（DOM 明文）**，可直接机读转录，故记为 verified；`images/tsr_loop1_7.png`
> （Sico-GUI-9B 七轮训练各 checkpoint 的成功率折线）只有图片形态，按图行规则不转录数值、不入库。

## 一、发布内容

- 定位：Sico 项目在 GUI 领域验证「数据—模型协同进化」（Data–Model Co-Evolution）闭环后放出的 **Sico-GUI 家族**，
  四个尺寸：**0.8B / 2B / 4B / 9B**。
- Sico-GUI-9B 是面向 **Android** 的多模态 GUI agent：看截图代替用户操作，输出 tap / type / scroll /
  navigate / answer 等结构化动作。
- 基座：Sico-GUI-9B 由 **Qwen3.5-9B** 微调而来，经过 **7 轮** 数据—模型协同进化。
- 许可：MIT；模型卡声明上下文长度 **262,144 tokens**。
- 训练：2026 年 10 月—11 月；算力 8 × NVIDIA H20，7 轮合计 4.5 天。
- 推理栈：vLLM 0.24.0 + Transformers 5.12.1（模型卡声明「所有报告结果均用该组合」）。

## 二、评测数据转录

来源：`repo-readme.md` 的「Evaluation」小节，Markdown 表格 DOM 明文。

主表：**AndroidWorld**（Google 开源 Android 手机 agent 考场，116 个任务）任务成功率（%）。
官方说明：Sico-GUI 列为最终 checkpoint **三次评测运行的均值**，Base 列亦为三次运行均值。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| AndroidWorld（116 任务）· Sico-GUI-0.8B | 29.0% | 官方表 Qwen3.5 基座列 12.4%，Δ +16.7 |
| AndroidWorld（116 任务）· Sico-GUI-2B | 41.1% | 官方表 Qwen3.5 基座列 12.1%，Δ +29.0 |
| AndroidWorld（116 任务）· Sico-GUI-4B | 54.3% | 官方表 Qwen3.5 基座列 37.4%，Δ +17.0 |
| AndroidWorld（116 任务）· Sico-GUI-9B | 61.5% | 官方表 Qwen3.5 基座列 45.4%，Δ +16.1 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：Qwen3.5 基座 0.8B 12.4 / 2B 12.1 / 4B 37.4 / 9B 45.4。

### 未转录区块

- `images/tsr_loop1_7.png`：Sico-GUI-9B 在 AndroidWorld 上七轮训练各 checkpoint 的成功率折线图，
  **只有图片形态**，本批不转录数值、不建 evidence 行（红线：图表图片行不自动翻 verified）。
- `images/data_model_coevolution.png`：数据—模型协同进化流程示意，无评测数值。

## 三、协议与限制

- 模型卡未披露 AndroidWorld 评测的 harness、工具集、shots、采样参数与判分细节，账本 protocol 12 键全空。
- 官方明确给出「三次运行取均值」的聚合口径，账本 `protocol.aggregation` 记 `mean over 3 runs`。
- 模型卡未给 API 定价，`pricing` 置 null。
- 四个尺寸共用同一张家族表，但只有 9B 型号卡印出参数量与上下文长度；其余三个尺寸的上下文长度官方未逐型号明示，
  账本相应字段置 null。

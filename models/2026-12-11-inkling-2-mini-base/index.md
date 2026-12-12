---
vendor: thinking-machines
model: Inkling 2 Mini Base
release: inkling-2-mini-base
date: 2026-12-11
source: https://thinkingmachines.ai/news/inkling-2-mini-base/
fetched_at: 2026-12-12
---

# Inkling 2 Mini Base（Thinking Machines Lab 官方发布文证据归档）

发布日期证据链：发布文页面印刷「Dec 11, 2026」，且 `<meta itemprop="datePublished" content="2026-12-11T00:00:00+00:00">`；官方模型卡 `https://thinkingmachines.ai/model-card/inkling-2-mini-base/` 的「Date of release」印「Dec 11, 2026」。两源互证，`date_precision=day`。

- 发布文：https://thinkingmachines.ai/news/inkling-2-mini-base/ （`page.html`，Astro 服务端渲染 HTML，原始字节未改动存档）
- 模型卡：https://thinkingmachines.ai/model-card/inkling-2-mini-base/ （`model-card.html`）
- 权重：https://huggingface.co/thinkingmachines/Inkling-2-Mini-Base （Apache 2.0，HF createdAt 2026-12-09，早于发布日，仅作旁证）
- 发现渠道：官方 news 索引 https://thinkingmachines.ai/news/ （窗口内新增条目）与官方 sitemap https://thinkingmachines.ai/sitemap.xml 的 model-card 条目

## 官方定位（原文要点）

- 发布文标题「Inkling 2 Mini Base」，首句定位「we are releasing Inkling 2 Mini Base to facilitate open research into model character and alignment」；官方称它「is the base checkpoint from which Inkling 2 Mini was post-trained」。
- 官方明确它不是助手：基座模型「simply produce a continuation of the text they are prompted with, one token at a time」，不按助手方式应答，也不把回答与思维链草稿分开。
- 官方自述用途定位：「meant for fine-tuning and research experiments rather than out-of-the-box chat」；目标是为「character training」「midtraining and post-training science」「base-model exploration」等研究方向提供一个「small but capable base model」。
- 官方点明基座模型的分布特性：基座模型「behaves more like autocomplete than a chatbot」，被问「What is the capital of France?」时可能续写出选项列表、多选练习或问答网页，而不是答「Paris」。

## 架构与规格（模型卡 §2 / 发布文 About 节）

- 与 Inkling 2 Mini 同架构：26.4B 总参、**每 token 3.4B 激活**，三层循环下**三轮合计 5.4B 激活**（发布文原话：「It uses 3.4B active parameters per token, with 5.4B total active across the three passes」；模型卡补充「each extra pass adds about 1.0B」）。
- 24 层 decoder-only transformer，稀疏 MoE 前馈层；中间 12 层每 token 跑 3 遍且共享权重（24 层权重 → 每 token 48 次层应用）；每层每 token 从 128 个专家中路由 8 个；注意力为 local 与 global 混合层；原生多模态（视觉 transformer 编码图像，图像与文本投影到同一隐空间联合处理）。
- 数值格式：NVFP4 与 MXFP8；单 checkpoint 约 20GB。
- **上下文窗口 512K tokens**（模型卡原文「trained with a context window of up to 512K tokens」）——注意与后训练的 Inkling 2 Mini（1M）不同，官方此处只印 512K。
- 输入：文本（UTF-8）+ 图像（任意像素图，每边 40px–4096px）；输出：文本。
- 权重许可：Apache 2.0；Tinker 平台提供 LoRA 微调与原始补全采样（`/v1/completions`）。

## 训练与 checkpoint 位置（发布文 About 节）

- 训练阶段分三段：**Pretraining**（原始网页与多模态数据上做下一 token 预测，产出基座模型）→ **SFT / midtraining**（对话与 agentic 轨迹上做下一 token 预测）→ **RL**（在自己 rollout 上做奖励式训练）。
- 官方说明本 checkpoint 的确切位置：预训练后**剪掉了三分之二的专家**，丢失容量用 healing 阶段从更大的内部基座模型蒸馏补回；**Inkling 2 Mini Base 是 healing 结束时的 checkpoint**。
- 官方交代这一点的后果：因为多了剪枝与蒸馏这一步，模型的 token 概率分布**部分反映那位更大教师模型**、不只是预训练数据；但因未做后训练，行为仍保持多样性——能适配不同 prompt、对同一 prompt 的重复采样给出不同回答，而不是塌缩到固定吸引子。
- 训练数据：涵盖文本、图像、视频等广泛内容类型；来源为公开来源、第三方采购、内部生成或合成/增强； curation 含清洗、去重与质量过滤。

## 评测（模型卡 §5 Evaluations —— 官方明示不发布）

官方原文：**「We do not publish a standalone benchmark suite for Inkling 2 Mini Base, as this release is intended as a raw research and fine-tuning checkpoint rather than an out-of-the-box assistant. For downstream post-trained evaluations of this architecture and lineage, see the Inkling 2 Mini model card.」**

- 因此本档 **benchmark_evidence 为空**，不建任何评测行（无官方可机读数值，也不建 `not_extracted` 占位行）。
- 官方把该架构与血统的后训练评测指向 Inkling 2 Mini 模型卡（已建档为 `thinking-machines/inkling-2-mini`，2026-11-20），本档不重复收录其数值。

## 安全（模型卡 §6）

- 官方明示：基座 checkpoint **未经过安全后训练**，是纯下一 token 预测器，会按预训练数据的模式续写敏感、有害或成人/角色扮演类 prompt，而不是拒答。
- 危险能力（CBRN、网络、失控）：官方以**已发布的 Inkling 2 Mini** 在后训练诱使与「拒答抑制（helpful-only）」变体上的评估为界——即便去掉全部安全措施，Inkling 2 Mini 也**实质低于前沿阈值**、相对开放权重生态无实质增量风险；因 Inkling 2 Mini Base 早于全部 SFT / 推理诱使 / RL，其危险能力**受该评估上界约束**。
- 日常交互与角色扮演：与 Inkling 2 Mini 不同，本 checkpoint **没有内置对话护栏**（对自伤、谄媚、敏感人际互动均无防护），开箱不表现为对话助手，需要刻意提示或微调后才能用于聊天/角色扮演场景。

## 取数说明与局限

- 页面与模型卡均**无 `<table>` 计数、无 `<img>` 计数**（插图为内联 SVG），因此本页无任何图表数值可转录，也不存在「图表行 pending」的争议面。
- 官方未印 API 每百万 tokens 定价（仅说明可在 Tinker 上做 LoRA 微调与原始补全采样），账本 `pricing` 记 null。
- 官方未印推理延迟或吞吐实测值（模型卡只给所需硬件：1× NVIDIA DGX Spark，并建议 32GB 以上显存），账本不填相关字段。
- 官方未披露该 checkpoint 的训练 token 总量、预训练数据配比、剪枝前的原始专家数等中间量，只印「剪掉三分之二专家 + healing 蒸馏」这一处置方式。
- 512K 上下文与 1M 的差异（后训练的 Inkling 2 Mini 为 1M）按官方原样记录，不做调和。
- HF 仓库创建日 2026-12-09 早于发布日 2026-12-11，仅作旁证；发布日期一律以官方页面印刷日期为准。

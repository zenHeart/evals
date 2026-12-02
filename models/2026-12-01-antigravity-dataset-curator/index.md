---
vendor: google
model: Dataset Curator for Antigravity（技能包，非模型）
release: antigravity-dataset-curator
date: "2026-12-01"
source: https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity/
fetched_at: "2026-12-02"
---

# Dataset Curator for Antigravity（官方归档转录）

发布日期证据：官方页 JSON-LD `datePublished` = **2026-12-01T17:00:00+00:00**，页面印刷日期行「**December 1, 2026**」；官方白皮书 PDF 首页页眉亦印 **2026-12-01**。两者同日 → 取 `release_date=2026-12-01`。

来源：https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity/
白皮书：https://storage.googleapis.com/deepmind-media/papers/google_deepmind_science_accurate_scientific_dataset_curation_with_gemini.pdf

## 官方定位

Google DeepMind 在 Antigravity 智能体平台内发布 **Dataset Curator** 技能包（含交互式 **Curated Dataset Viewer**），把「散落在论文正文、图、表与 Excel 附件里的科学测量值」整理成带溯源校验的结构化数据集。工作流为四段：

1. **Schema 协同设计**——科学家与智能体共同确定目标 JSON schema（测什么、单位、实验条件、本体映射）。
2. **全文与附件抓取**——开放获取的原文与附件在线抓取，或由用户上传。
3. **并行子智能体抽取**——按论文批次派发子智能体，每个子智能体同时产出归一化数值与其**逐字原文串**、页码、表/图或单元格坐标。
4. **溯源校验**——内置校验确定性地检查每条抽取项是否与其指派的源文本或图相符；在 Curated Dataset Viewer 里点击任一单元格可跳转到源 PDF/附件并高亮对应包围盒。

官方同时发布 **Citation Checker** 技能，做两段审计：**Reference Existence Check**（把每条参考文献与 CrossRef、OpenAlex、常规网页搜索的最相近结果比对）与 **entailment** 审计（检查被引论断是否真被该文献支持）。

**这是一个技能发布，不是一个新模型发布**——本档收录的是「官方用该技能评测了哪些模型、在什么协议下、读数是多少」，模型本身早已建档。

## 官方明示的评测协议

| 项 | 官方口径 |
|---|---|
| 基准数量 | **12 个人工策展基准**，来自自然科学、物理与社会科学 |
| 论文总量 | **1,036 篇**（开放获取） |
| 真值行总量 | **56,714 行**（GT Rows） |
| 判分 | 对定量与类别型真值字段**程序化**计算 precision、recall 与 **F1**，**不使用 LLM 自动评分**（官方原句「without LLM auto-raters」） |
| 两种模式 | 单篇策展（single-paper）与多论文批处理（multi-paper batch）；**总体口径为多论文批处理的 mean F1** |
| 每篇成本 | 按每条智能体轨迹实际消耗的输入、prompt cache 读写、reasoning/thinking 与输出 token 计，按 **2026-12-01 的标准非促销公开 API 价**折算（如 Gemini 4 Carbon / Argon 每百万输入/输出 token $4/$20，Gemini 3.8 Flash $1.50/$7.50，不计临时性发布折扣） |
| 成本边界 | **只覆盖模型 API 调用**，不含智能体框架软件（Google Antigravity、Claude Code、OpenAI Codex）、容器/算力开销与自动评测打分 |
| 批量评测 | 每条轨迹**一次处理一篇**论文，再把得分聚合；批量评测则是把每个基准的完整论文列表一次性提交 |
| thinking 档位 | 统一 **high** |

### 官方 harness 版本表（白皮书 Table 2）

| Model | Harness | Harness Version |
|---|---|---|
| Gemini 3.5 Flash | Antigravity SDK | v0.1.20 |
| Gemini 3.8 Flash | Antigravity SDK | v0.1.20 |
| Gemini 4 Hydrogen | Antigravity SDK | v0.1.20 |
| Gemini 4 Argon | Antigravity SDK | v0.1.20 |
| Gemini 4 Neon | Antigravity SDK | v0.1.20 |
| Gemini 4 Carbon | Antigravity SDK | v0.1.20 |
| Claude Fable 5.2 | Claude Code | v2.1.296 |
| GPT-6.2 Astra | Codex | v0.154.0 |

## 官方基准清单（白皮书 Table 1，逐格转录）

> **可机读性说明**：该表为白皮书 PDF 文本层的真表，**可逐格转录**。表中 Papers 列标注 `capped` 的基准，官方说明「Datasets with more than 200 open-access papers are capped at the first 200 papers」。

| Dataset | Domain | Papers | GT Rows |
|---|---|---|---:|
| DeNovoDB | Biology | 193 | 2,602 |
| EnzymeKinetics | Biochemistry | 142 | 1,155 |
| PlantNLR | Biology | 395 | 2,440 |
| ForestCarbon | Ecology | 44 | 440 |
| WaterDemandElasticity | Economics | 32 | 148 |
| LaborSkillSubstitution | Economics | 29 | 383 |
| MeOxNanoparticles | Materials Science/Chemistry | 12 | 156 |
| IonicLiquids | Chemistry | 49 | 1,331 |
| CrystallographyCOD | Chemistry/Crystallography | 200 (capped) | 706 |
| Superconductor² | Physics/MaterialsScience | 70 | 143 |
| NASAExoplanet | Astronomy/Astrophysics | 200 (capped) | 10,312 |
| ERAAgriculture | Agricultural Science | 200 (capped) | 9,286 |
| **Total** | | **1,036** | **56,714** |

## 官方精度读数（白皮书正文 + 发布文正文）

### 多论文批处理平均 F1（12 基准、1,036 篇）

| Model | Harness | 官方口径 | 单值 | 备注 |
|---|---|---|---|---|
| Gemini 4 Carbon | Antigravity SDK v0.1.20 | **0.65 F1** | 单值 | 发布文正文明文；白皮书按模型对给出 0.65–0.68 区间 |
| Gemini 4 Neon | Antigravity SDK v0.1.20 | **0.63 F1**（带技能）/ **0.61 F1**（不带技能） | 单值 | 白皮书正文括号内明文 |
| Gemini 4 Argon | Antigravity SDK v0.1.20 | **0.57 F1**（带技能）/ **0.62 F1**（不带技能） | 单值 | 白皮书正文括号内明文 |
| Gemini 3.8 Flash | Antigravity SDK v0.1.20 | **0.44 F1** | 单值 | 白皮书与 Gemini 4 Hydrogen 并列 |
| Gemini 4 Hydrogen | Antigravity SDK v0.1.20 | **0.44 F1** | 单值 | 同上 |
| Gemini 3.5 Flash | Antigravity SDK v0.1.20 | 0.12–0.13 F1 | 区间 | 白皮书按模型对给出区间，未给单点 |
| Claude Fable 5.2 | Claude Code v2.1.296 | 0.65–0.68 F1 | 区间 | 与 Carbon 并列为「top overall accuracy」的模型对 |
| GPT-6.2 Astra | Codex v0.154.0 | 0.59–0.60 F1 | 区间 | 官方称 Neon 「exceeding GPT-6.2 Astra」 |

### 每篇成本与 token 消耗

| Model | 每篇成本（美元） | 每篇 token |
|---|---|---|
| Gemini 4 Carbon | 发布文 **~$1.05**；白皮书 $1.05–$1.19 | 1.31M–1.65M |
| Gemini 4 Neon | 发布文 **~$0.38**；白皮书 $0.22–$0.38 | 0.34M–0.63M |
| Claude Fable 5.2 | $1.30–$1.71 | 0.86M–1.00M |
| GPT-6.2 Astra | $0.34–$0.71 | 0.19M–0.39M |
| Gemini 4 Argon | $0.42–$0.66 | — |
| Gemini 3.8 Flash / Gemini 4 Hydrogen（Flash 档） | $0.06–$0.16 | Gemini 3.8 Flash 0.64M–0.69M |

### 单基准读数（安全拒答恢复）

官方原文：「two models triggered baseline safety refusals on benign scientific benchmarks without the skill — **Gemini 4 Neon on PlantNLR** and **GPT-6.2 Astra on IonicLiquids** — whereas structured task framing with the curator skill avoided both refusals (**recovering 0.82 and 0.61 F1**, respectively)」。两值为单值。

### 单篇与批处理的差距（官方口径）

「The gap between single-paper and batch curation has narrowed from **over 40%** in Gemini 3.5 Flash to roughly **20%** in the Flash-tier models, **10% or less** in Gemini 4 Neon and Argon, and roughly **5% or less** in Gemini 4 Carbon, Claude Fable 5.2, and GPT-6.2 Astra」。均为近似/上界表述，不建单值行。

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| Gemini 3.5 Flash 的 0.12–0.13 F1、Claude Fable 5.2 的 0.65–0.68 F1、GPT-6.2 Astra 的 0.59–0.60 F1 | 官方按**模型对**给出区间，未给单点；建行时 `value` 记 null、`score_status` 记 `not_extracted`，`display` 保留原文区间 |
| 全部「每篇成本区间」与「每篇 token 区间」 | 同上，按模型对给出区间；仅发布文明文给出单值近似者（Carbon ~$1.05、Neon ~$0.38）建单值行 |
| 单篇与批处理差距（over 40% / roughly 20% / 10% or less / roughly 5% or less） | 近似与上界混合的定性口径，未给分档单值 |
| Table 1 的 Papers / GT Rows | 基准**规模**描述，不是模型得分 |
| 合作方引语（RefPlantNLR 891 receptors / 85% expansion、FoodSeq 22,262 records / 7,663 new species、SharkipediaBenchmark 0.944 recall on 26 development papers） | 合作方的**使用侧引语**，非官方评测读数；其中 0.944 recall 为合作方自述的试点评测，不是本次 12 基准结果，不建行 |
| 白皮书里的 Figure 3A/3B/3C 逐基准柱值 | 发布页与白皮书的图表均为**位图**（发布页 51 张 `<img>`，无 `data-value` 属性），逐基准柱值**不可机读**；只有正文明文数值与 Table 1 可逐格转录，故本批**不建逐基准柱值行** |
| 白皮书里「ground truth had a typo or mistake，we did so [manually correct]」 | 定性说明，无量化读数 |

## 归档文件

| 文件 | 说明 |
|---|---|
| `page.html` | 官方发布文全文（含 JSON-LD 日期与性能段落） |
| `whitepaper.pdf` | 官方白皮书 PDF（文本层完整，Table 1 / Table 2 可逐格转录） |

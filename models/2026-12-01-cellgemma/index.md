---
vendor: google
model: CellGemma
release: cellgemma
date: "2026-12-01"
source: https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/
fetched_at: "2026-12-02"
---

# CellGemma（官方归档转录）

发布日期证据：官方博客文章页印刷日期行「**Dec 01, 2026**」。Google 官方 RSS（`blog.google/rss/`）与 Google AI RSS 同条目的 `pubDate` 为 **Tue, 01 Dec 2026 16:00:00 GMT**，两者同日 → 取 `release_date=2026-12-01`。

来源：https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/

## 官方定位

CellGemma 是 Google DeepMind 基于 **Gemma 4 E4B** 架构的开源（**Apache 2.0**）单细胞扰动响应预测模型。输入「细胞基线表达（按表达量排序的前 1000 个基因）+ 扰动信息（药物名/SMILES/浓度、CRISPR 靶点、细胞因子）+ 全数据集均值位移基线」，输出**相对均值位移基线的残差差异表达基因排序**（`+GENE` 上调 / `-GENE` 下调）。官方把它拆成两段：Stage 1 `CellGemma`（扩展了基因原生词表的 decoder-only 语言模型）输出排序基因列表，Stage 2 `ExpressionDecoder`（按数据集定制的轻量 MLP）把排序列表映射成连续的扰动后表达量与 log-fold change。

官方强调的三点设计取舍：

1. **整基因词表**——给 CellGemma 接近 **20,000 个专用 token**，每个人类蛋白编码基因当作单个整体而不是拆成子词。
2. **内建生物上下文**——化学药物读分子结构，基因与细胞因子靶点读局部蛋白网络。
3. **只预测真实变化**——不浪费容量去预测上千个不变的背景基因或与药物无关的通用应激响应。

## 官方规格（来自官方 HF 模型卡）

| 项 | 官方口径 |
|---|---|
| 基座架构 | Gemma 4 E4B（Dense） |
| 总参数量 | 8B（含 embedding） |
| 有效参数量 | 4.5B（PLE：每层给每个 token 一张小 embedding 表，只做快速查表） |
| 层数 | 42 |
| 滑窗 | 512 tokens |
| 上下文长度 | 16K tokens |
| 词表大小 | 282K（在基座词表上扩展 20K 人类蛋白编码基因符号） |
| 支持模态 | Text |
| 输出 | 排序后的残差 DEG（`+GENE` / `-GENE`） |
| 许可 | Apache 2.0 |
| 训练数据规模 | 超过 **564 million** 个 cell states（scBaseCount、HCA、CellxGene 的非扰动单细胞 RNA-seq；任务含 cell type annotation） |

官方声明模型规模为去年 27B 模型的**六分之一**，但「captures nearly 50% more true biological signal than a simple statistical average」——这句是官方正文的近似表述，未给出可逐格复核的数值，故只作口径记录、不建行。

官方另说明：单个 CellGemma checkpoint 覆盖全部数据集与扰动类型，**只有 ExpressionDecoder 是数据集专属的**；官方仓库随附 10 个数据集的预训练 decoder：`tahoe, l1000, emeraldbay, sciplex`（小分子）、`nadig/replogle, vcc, norman`（CRISPR）、`parse, dong, tisch`（细胞因子与临床）。

## 官方评测口径

- 评测基准：**10 个扰动基准、32 个留出泛化切分**（含未见扰动、未见药物作用机制、未见供体、未见细胞系、未见组合）。
- 指标：**Pearson Δ**（模型卡原句「the metric is Pearson Δ」），表内同时给出 **CellGemma** 与 **Mean Shift Baseline** 两列，均带 ± 误差。
- 官方正文结论：「CellGemma is **the only model in our study to beat the population average across all 32 benchmark evaluations**」——即 32 个切分上全部优于均值位移基线。

## 官方真表逐行转录（32 行，Pearson Δ）

下表逐格转录自官方 HF 模型卡 `google/cellgemma-e4b` 的 Markdown 真表（`huggingface.co/google/cellgemma-e4b/raw/main/README.md`），**可逐格机读，非位图目测**。

| Dataset | Split | CellGemma | Mean Shift Baseline |
|---|---|---|---|
| Tahoe | Unseen Pert./Cell | 0.76 ± 0.01 | 0.56 ± 0.02 |
| Tahoe | Unseen Perturbation | 0.56 ± 0.02 | 0.26 ± 0.02 |
| Tahoe | Unseen Mechanism | 0.56 ± 0.01 | 0.30 ± 0.02 |
| Tahoe | Unseen Cell Line | 0.73 ± 0.01 | 0.59 ± 0.02 |
| EmeraldBay | Unseen Pert./Cell | 0.48 ± 0.02 | 0.30 ± 0.02 |
| EmeraldBay | Unseen Perturbation | 0.25 ± 0.01 | 0.05 ± 0.01 |
| EmeraldBay | Unseen Mechanism | 0.34 ± 0.02 | 0.08 ± 0.01 |
| EmeraldBay | Unseen Cell Line | 0.43 ± 0.02 | 0.25 ± 0.02 |
| SciPlex | Unseen Pert./Cell | 0.23 ± 0.02 | 0.09 ± 0.02 |
| SciPlex | Unseen Perturbation | 0.28 ± 0.02 | 0.10 ± 0.01 |
| SciPlex | Unseen Mechanism | 0.24 ± 0.04 | 0.11 ± 0.03 |
| L1000 | Unseen Pert./Cell | 0.38 ± 0.01 | 0.28 ± 0.01 |
| L1000 | Unseen Perturbation | 0.34 ± 0.01 | 0.18 ± 0.01 |
| L1000 | Unseen Cell Line | 0.15 ± 0.01 | 0.13 ± 0.01 |
| Parse | Unseen Pert./Cell | 0.30 ± 0.01 | 0.20 ± 0.01 |
| Parse | Unseen Perturbation | 0.16 ± 0.01 | 0.06 ± 0.01 |
| Parse | Unseen Donor | 0.20 ± 0.02 | 0.16 ± 0.01 |
| Parse | Unseen Cell Type | 0.29 ± 0.02 | 0.21 ± 0.02 |
| Dong | Unseen Pert./Cell | 0.56 ± 0.10 | 0.39 ± 0.11 |
| Dong | Unseen Perturbation | 0.47 ± 0.06 | 0.36 ± 0.06 |
| Dong | Unseen Donor | 0.58 ± 0.05 | 0.47 ± 0.06 |
| Dong | Unseen Cell Type | 0.53 ± 0.06 | 0.50 ± 0.06 |
| Nadig/Replogle HepG2 | Unseen Perturbation | 0.57 ± 0.01 | 0.44 ± 0.01 |
| Nadig/Replogle Jurkat | Unseen Perturbation | 0.45 ± 0.02 | 0.35 ± 0.01 |
| Nadig/Replogle K562 | Unseen Perturbation | 0.45 ± 0.02 | 0.34 ± 0.01 |
| Nadig/Replogle RPE1 | Unseen Perturbation | 0.61 ± 0.02 | 0.54 ± 0.02 |
| VCC | Unseen Perturbation | 0.16 ± 0.02 | 0.11 ± 0.01 |
| Norman | Both Genes Seen | 0.74 ± 0.02 | 0.53 ± 0.05 |
| Norman | One Gene Seen | 0.49 ± 0.02 | 0.46 ± 0.02 |
| Norman | Both Genes Unseen | 0.55 ± 0.03 | 0.48 ± 0.05 |
| TISCH | Within-Study | 0.53 ± 0.01 | 0.22 ± 0.01 |
| TISCH | Cross-Study | 0.28 ± 0.02 | 0.05 ± 0.01 |

自洽检查：32 行中 CellGemma 均严格高于同切分 Mean Shift Baseline，与官方「32 个评测全部优于总体平均」的表述一致；最小优势出现在 L1000 / Unseen Cell Line（0.15 vs 0.13），最大优势出现在 TISCH / Cross-Study（0.28 vs 0.05）。

## 官方实验室验证（个案结果，非基准读数）

- 问题设定：能否让抗原表达低/阴性的肿瘤细胞对**同抗原 CAR T 细胞**增敏（靶点 **GPNMB**）。
- 规模：用 CellGemma 跑了**超过一百万次虚拟模拟**，覆盖近 **20,000** 个人类基因的基因组级筛选与 **15,000** 个化合物的化学筛选。
- 结果：CellGemma 排序出的候选药物中，有若干在 GPNMB 低表达或不表达的甲状腺癌细胞系中成功提高了 GPNMB 蛋白表达；**先用这些药物预处理肿瘤细胞再与人类 GPNMB CAR T 细胞共培养，可清除肿瘤细胞，而仅用 CAR T 细胞不能**。
- 官方对局限的表述：该实验室概念验证说明 CellGemma「could help support disease modeling research and identify new treatment pathways」，未声称已达成临床疗效。

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| 「captures nearly 50% more true biological signal than a simple statistical average」 | 官方正文的**近似概括表述**，未给出可逐格复核的量与口径 |
| 「over a million virtual simulations」「nearly 20,000 genes」「15,000 drugs」 | 筛选**规模**描述，不是评测读数 |
| GPNMB 表达提升、肿瘤细胞被清除 | **实验室个案结果**，官方未给对照组数值，也不属基准读数 |
| 「the only model in our study to beat the population average across all 32 benchmark evaluations」 | 官方结论表述；其支撑数据即上方 32 行真表，已逐行建行 |

## 归档文件

| 文件 | 说明 |
|---|---|
| `page.html` | 官方博客文章页全文（含印刷日期行） |
| `model-card.md` | 官方 HF 模型卡 `google/cellgemma-e4b` 的 README 原文（含 32 行可机读 Markdown 真表与规格表） |

---
vendor: openai
model: GPT‑6.2 Astra
release: gpt-6-2-astra-and-sol
date: 2026-12-10
source: https://openai.com/index/reconstructing-molecular-structures-with-ai
fetched_at: 2026-12-11
---

# CryoAnalysisBench 与 GPT‑6.2 Astra 的冷冻电镜成绩（2026-12-10）

> 发布日期证据：页面正文印刷日期 `December 10, 2026`；OpenAI 官方 RSS `https://openai.com/news/rss.xml` 中该条 `<pubDate>Thu, 10 Dec 2026 08:00:00 GMT</pubDate>`。两者一致。
> 抓取方式：原始 HTTP GET（页面服务端渲染，正文与明文数字直接可读）。本转录表**只收录正文散文中出现的明文数字**，未对任何位图做视觉转写。

## 基准构成（官方口径）

- 官方原文：「we built CryoAnalysisBench with Ligo Biosciences: a benchmark of 100 tasks that span map reconstruction, atomic model building, and local resolution improvement.」
- 官方原文：「CryoAnalysisBench evaluates the agents’ outputs against expert-produced structures across a diverse set of molecular complexes.」
- 官方原文：「GPT‑6.2 Astra can reconstruct density maps from raw microscope movies and build atomic models from supplied maps and protein sequences.」

## 评测数据转录表（只转录正文明文数字）

| 评测 | 分数 | 备注 |
|---|---|---|
| CryoAnalysisBench — apoferritin 重建分辨率 | 1.50 Å | 官方正文明文：「It reached 1.50 Å for apoferritin, 1.76 Å for β-galactosidase and 2.03 Å for the 20S proteasome.」Å 越低越好（分辨率越高）。 |
| CryoAnalysisBench — β-galactosidase 重建分辨率 | 1.76 Å | 同一句明文。 |
| CryoAnalysisBench — 20S proteasome 重建分辨率 | 2.03 Å | 同一句明文。另有一句佐证「from raw microscope movies of the 20S proteasome to a 2.2 Å map that matches the experts’ resolution」，其中 2.2 Å 指**单条轨迹**达到的分辨率，与本行 2.03 Å 口径不同，两值不互相覆盖。 |
| CryoAnalysisBench — 150 kDa influenza hemagglutinin trimer 重建分辨率 | 3.17 Å | 官方正文明文：「Astra also reconstructed more challenging targets, reaching 3.17 Å for the 150 kDa influenza hemagglutinin trimer and 3.09 Å for the 110 kDa nitrite reductase.」 |
| CryoAnalysisBench — 110 kDa nitrite reductase 重建分辨率 | 3.09 Å | 同一句明文。 |
| CryoAnalysisBench — 校正后 half-map 分辨率与沉积分辨率之差 | ≤0.1 Å（三个标准靶标） | 官方正文明文：「On three standard specimens, Astra’s corrected half-map resolutions were within 0.1 Å of the deposited resolutions.」原文未点名这三个靶标。 |
| CryoAnalysisBench — 主链与沉积结构吻合的复合物占比 | >80%（Cα lDDT ≥ 0.85） | 官方正文明文：「In over 80% of the complexes, its backbone closely matched the deposited structure (Cα lDDT of at least 0.85).」原文为「over 80%」，非精确值。 |

## 未转录 / 未收录项（按纪律挂起）

- **MAVS CARD filament 4.16 Å**：官方原文「The 4.16 Å value for MAVS CARD filament is measured against the deposited map at FSC 0.5.」——该值是在 **FSC 0.5 阈值下对沉积图测得**，与上表其余「重建分辨率」行的量纲不同（FSC 阈值不同），本批不建行，列为待人工核验。
- **GPT‑6.2 Sol 的 half-map 分辨率对照**：官方页图注说明图中含 Astra 与 Sol 的对照，但数值仅存在于图表位图中，本批不做视觉转写 → 不为 Sol 建行。
- **「Reward on every map task」与「Time」图表**：内嵌 vega-lite 载荷存在逐任务数据，但本批未做机器读数转写 → 不建行。
- **页内全部位图**：未做任何视觉转写。

## 协议隔离（重要）

- 官方原文：「Rather than relying on established cryo-EM software, Astra developed its own computational methods, writing code and using intermediate results to guide its analysis.」
- 官方原文：「In runs without specialized cryo-EM packages such as RELION, it wrote the software it needed for motion correction, classification and reconstruction.」
- 官方原文：「GPT‑6.2 Astra approached or matched the performance of experts without relying on specialized software such as RELION or Coot」
- → 这些运行属**自定义 Agentic 脚手架**（自主编写动校正、颗粒拾取分类、密度精修代码，以中间结果驱动决策）。账本 `protocol.harness` 记 `Codex`，`comparison_scope` 记 `only_same_protocol`，与依赖 RELION / Coot 的标准单轮基线**不可直接比较**。

## 规格边界

官方页面**未印**参数量、上下文窗口长度与定价 → 账本对应字段一律记 `null`。
官方页面**未披露**各靶标原始数据量、重复跑次数，以及分辨率计算所用 FSC 阈值（MAVS CARD 一处除外）→ 协议字段除 `harness` 外一律记 `null`。

## 数据发布（非基准成绩）

官方原文：「With EMBL’s European Bioinformatics Institute (EMBL‑EBI), we are releasing more than 150 million kinase signaling predictions across six species — humans and five model organisms — in the AlphaFold Database」——此句属**数据发布**（对应 AlphaFold Kinome），与本页基准成绩无关，不建行。

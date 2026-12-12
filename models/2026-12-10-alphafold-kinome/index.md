---
vendor: google
model: AlphaFold Kinome
release: alphafold-kinome
date: 2026-12-10
source: https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell/
fetched_at: 2026-12-11
---

# AlphaFold Kinome：激酶信号通路预测模型（DeepMind，2026-12-10）

> 发布日期证据：页面正文印刷日期 `December 10, 2026`；DeepMind 官方 RSS `https://deepmind.google/blog/rss.xml` 中该条 `<pubDate>Thu, 10 Dec 2026 13:59:25 +0000</pubDate>`；页面 JSON-LD `datePublished` = `2026-12-10T14:00:00+00:00`（`dateModified` = `2026-12-10T19:12:15.600943+00:00`）。三者一致。
> 抓取方式：原始 HTTP GET（页面服务端渲染，正文与评测数字均为明文散句，无需 JS 渲染即含完整正文）。本转录表**只收录正文散文中出现的明文数字**，未对任何位图做视觉转写。

## 官方定位（原文要点）

- 官方原文：「Today, we are introducing AlphaFold Kinome, our new molecular biology model that reveals life's cellular messaging networks.」
- 官方原文：「Built on AlphaFold 3, AlphaFold Kinome predicts how a cell's signaling enzymes — called kinases, and collectively known as the kinome — flip the molecular switches that coordinate its responses」
- 官方原文：「With EMBL's European Bioinformatics Institute (EMBL-EBI), we are releasing more than 150 million kinase signaling predictions across six species — humans and five model organisms — in the AlphaFold Database」
- 官方原文：「AlphaFold Kinome outperforms both wet-lab peptide screens and leading sequence-based models.」

## 评测数据转录表（只转录正文明文数字）

| 评测 | 分数 | 备注 |
|---|---|---|
| 激酶排序：真值激酶在预测榜中的名次（人源未见位点，对全部 372 个活性人源丝氨酸/苏氨酸激酶） | top 12 predictions | 官方正文明文：「a known kinase typically appears in the top 12 predictions for tested sites, compared to the top 33 for wet-lab peptide screens.」对照口径为湿实验肽段筛选的 top 33（仅记 notes，不另建行）。 |
| 站点信任分层：落入最高四个可信层的人源蛋白位点占比 | 约 80%（roughly 80%） | 官方正文明文：「The model's top four trusted tiers contain roughly 80% of catalogued human protein sites.」**近似值，非精确值**。 |
| 站点信任分层（Very High 层）：真值激酶的位次中位数 | median rank 5 | 官方正文明文：「In the human Very High trust tier, the true kinase reaches a median rank of 5, approaching ground-truth accuracy.」 |
| 零样本泛化：酵母激酶排序的真值激酶位次中位数 | median rank 4（109 个活性酵母激酶） | 官方正文明文。 |

## 发布前知识缺口（不是模型成绩）

- 已知磷酸位点中「此前未知由哪个激酶翻转开关」的比例为 **>95%**。官方原文：「for more than 95% of known protein phosphate sites across species, scientists still do not know which kinase flips the switch.」该数字描述模型发布前既有的知识缺口，账本对应 evidence 已改为 `null + not_reported`，不参与性能排序或聚合。

## 未转录 / 未收录项（按纪律挂起）

- **站点信任分（site trust score）**：官方说明「Site trust score estimates how many true kinase partners appear in a protein site's top 10 most likely kinases, sorting it into five tiers, from Very Low to Very High」——这是**随排名一同给出的置信度分**，不是绝对基准分 → 只进正文转录与账本 notes，不建行。
- **配对相互作用概率（pairwise interaction probability）**：同上，属置信度分 → 不建行。
- **五个信任层的名称**：官方只印出最高一层「Very High」，其余四层名称未印 → 不推断、不补写。
- **150 million 条激酶信号预测 / 六个物种 / EMBL-EBI / AlphaFold Database**：属**数据发布**，不是基准成绩 → 只进正文转录与账本 notes，不建行。
- **页内图表位图**：未做任何视觉转写。

## 规格边界

官方页面**未印**参数量、上下文窗口长度与定价 → 账本对应字段一律记 `null`。
官方页面**未披露**评测题集规模细节、模型权重是否开放、是否可本地复现 → 协议字段除 `harness` 外一律记 `null`。

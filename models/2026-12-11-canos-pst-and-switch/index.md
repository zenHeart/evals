---
vendor: google
model: CANOS-PST / CANOS-Switch
release: canos-pst-and-switch
date: 2026-12-11
source: https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/
fetched_at: 2026-12-13
---

# CANOS-PST 与 CANOS-Switch：电网拥塞缓解模型（2026-12-11）

> 发布日期证据：页面封面印刷日期 `December 11, 2026`；页面 JSON-LD `datePublished` = `2026-12-11T15:00:00+00:00`。两者一致。
> 抓取方式：原始 HTTP GET（页面服务端渲染，正文为明文散句，无 DOM 评测表、无图表数据载荷，数值逐句可核）。
> 配套论文：CANOS-PST = arXiv:2612.08029；CANOS-Switch = arXiv:2612.11860（均由本页按钮链出）。

## 官方定位（原文要点）

- 官方原文：「Today, we introduce two new machine learning models, CANOS-PST and CANOS-Switch, that could help grid operators relieve power congestion in a fraction of the time traditional tools take.」
- 官方原文：「CANOS-PST and CANOS-Switch are physics-constrained models that can solve these optimization problems fast enough for real-world grid scales.」
- 官方原文：「They then predict physically valid grid control settings — PST settings for CANOS-PST, and open or closed substation switches for CANOS-Switch — by pairing a graph neural network and an embedded differentiable power flow solver, which means they can accurately model and predict how power flows across a network.」
- 官方原文：「CANOS-PST and CANOS-Switch are part of our growing family of machine learning tools for power grids and build on our CANOS model, which optimizes generator dispatch to lower costs.」

## 评测数据转录表（正文散文明文数字）

| 评测 | 分数 | 备注 |
|---|---|---|
| CANOS-PST：线路过载总量削减比例（合成网络，>1000 座变电站、数千条线路、29 台相移变压器） | 31% | 官方原文：「On a synthetic network with over a thousand substations, thousands of lines, and 29 PSTs, CANOS-PST cut total line overloads by 31%, matching a traditional optimizer but 2–3 orders of magnitude faster.」 |
| CANOS-Switch：线路过载总量削减比例（同类网络，15 个开关） | 21% | 官方原文：「On a similar network with 15 switches, CANOS-Switch cuts overloads by 21% — more than double a fast approximate solver (10%) and on par with a slower, accurate optimizer (20%) — at similar speedups.」 |

> **对照值**：快速近似求解器 10%、较慢的精确优化器 20% 是对照方法的读数，不是本模型的成绩。
> **速度不是成绩**：快 2–3 个数量级（CANOS-PST）与「同量级提速」（CANOS-Switch）是耗时对比，不是模型成绩。

## 评测集与协议（原文要点）

- 官方原文：「We tested both models on synthetic datasets modeled on realistic U.S. transmission networks and data from the ARPA-E Grid Optimization Competition.」
- 官方原文：「Both models take a snapshot of the grid as input, with features like overall layout and the demand and generation at particular points.」
- 官方原文：「Both models take a snapshot of the grid as input ... They then predict physically valid grid control settings」——输出为物理可行的控制设定（PST 档位 / 开关开闭）。
- 论文侧协议（arXiv 摘要原文）：CANOS-PST「incorporates a differentiable power flow solver that enforces AC power balance by construction」；CANOS-Switch「compare it to baselines on 37-, 617-, and 2000-bus synthetic networks」，「outperforms a DC-then-AC baseline on congestion reduction, solve time, and convergence rates, and is comparable to MINLP on congestion reduction, while being more than four orders of magnitude faster」。
- 官方原文：「There is still significant work to move from research to live grid operations.」

## 未展示项

- 页内位图与配图（网格拓扑示意图、控制示意）无评测数值，未做视觉转写。
- 官方未披露逐题过载条数、绝对过载量、求解耗时绝对值与网络生成参数，协议字段除 harness 外记 null。
- 「CANOS-PST cut total line overloads by 31%」是相对削减比例，不是绝对过载数；读分时须按此理解。

---
vendor: mistral
model: Crashtral
release: mistral-crash-dynamics
date: 2026-12-03
source: https://mistral.ai/news/mistral-crash-dynamics/
fetched_at: 2026-12-04
---

# Mistral Crash Dynamics / Crashtral（Mistral，2026-12-03）

## 归档说明

- 发布文：`page.html` = https://mistral.ai/news/mistral-crash-dynamics/
- 官方 RSS：`rss.xml` = https://mistral.ai/rss.xml（对应条目 pubDate=Thu, 03 Dec 2026 12:00:09 GMT）
- 图片：`images/chart-01.png`（页头缩略图）；正文 8 个图表画布的位图由页面「Download PNG/SVG」导出生成，未提供稳定直链，故未单独落盘，图表数据以 `page.html` 内的机读属性为准

## 规格与官方事实

| 项 | 值 |
| --- | --- |
| 变体 | Crashtral S 29M / Crashtral M 358M / Crashtral L 1.5B |
| 定位 | 车辆碰撞仿真（crash dynamics）专用代理模型，开源发布 |
| 数据效率 | 相对从头训练少用约 18 倍仿真 |
| 泛化 | 未见过的卡车车型上 44 次仿真对比 specialist 方案的 108 次 |
| OLC | 在约 19 倍更少仿真的情况下把 OLC 控制在参考值 1 g 以内 |

## 评测数据转录（图表机读值，data-series / data-category / data-value / data-display）

### data-series="Crashtral S (29M)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.93 | 0.93 | — |

### data-series="Eight specialists S (29M)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.86 | 0.86 | — |

### data-series="Crashtral M (358M)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.83 | 0.83 | — |

### data-series="Eight specialists M (358M)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.83 | 0.83 | — |

### data-series="Crashtral L (1.5B)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.81 | 0.81 | — |

### data-series="Eight specialists L (1.5B)"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.83 | 0.83 | — |

### data-series="Displacement"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 2.68 | 2.7% | — |

### data-series="Plastic strain"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 4.81 | 4.8% | — |

### data-series="von Mises stress"（1 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 0.49 | 0.5% | — |

### data-series="Crashtral"（3 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| Crashtral S | 7.11 | 7.1 | — |
| Crashtral S | 7.11 | 7.1 | — |
| Crashtral S | 7.11 | 7.1 | — |

### data-series="Previous best (baselines)"（3 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 8.48 | 8.5 | — |
| — | 8.48 | 8.5 | — |
| — | 8.48 | 8.5 | — |

### data-series="Same family"（18 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 10.26 | 10.3 | — |
| — | 10.13 | 10.1 | — |
| — | 9.63 | 9.6 | — |
| — | 9.64 | 9.6 | — |
| — | 9.36 | 9.4 | — |
| — | 8.48 | 8.5 | — |
| — | 10.26 | 10.3 | — |
| — | 10.13 | 10.1 | — |
| — | 9.63 | 9.6 | — |
| — | 9.64 | 9.6 | — |
| — | 9.36 | 9.4 | — |
| — | 8.48 | 8.5 | — |
| — | 10.26 | 10.3 | — |
| — | 9.63 | 9.6 | — |
| — | 9.64 | 9.6 | — |
| — | 10.13 | 10.1 | — |
| — | 9.36 | 9.4 | — |
| — | 8.48 | 8.5 | — |

### data-series="Other baseline"（3 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| — | 9.94 | 9.9 | — |
| — | 9.94 | 9.9 | — |
| — | 9.94 | 9.9 | — |

### data-series="(无 series 标签)"（18 个 mark）

| category | value | display | mark 文本 |
| --- | --- | --- | --- |
| Crashtral | 0.7 | 0.70 (+0.05 / −0.04) | — |
| SMART | 0.82 | 0.82 ± 0.05 | — |
| Transolver-3 | 0.93 | 0.93 ± 0.06 | — |
| CrashSolver | 0.94 | 0.94 (+0.06 / −0.05) | — |
| Transolver++ | 0.97 | 0.97 (+0.06 / −0.07) | — |
| Transolver | 0.99 | 0.99 (+0.07 / −0.06) | — |
| Crashtral | 5.65 | 5.65 (+0.32 / −0.30) | — |
| SMART | 7.37 | 7.37 (+0.40 / −0.38) | — |
| Transolver++ | 8.43 | 8.43 (+0.42 / −0.39) | — |
| Transolver-3 | 8.78 | 8.78 ± 0.41 | — |
| Transolver | 8.81 | 8.81 (+0.38 / −0.39) | — |
| CrashSolver | 9.03 | 9.03 ± 0.41 | — |
| Crashtral | 0.36 | 0.36 ± 0.02 | — |
| SMART | 0.45 | 0.45 (+0.02 / −0.03) | — |
| CrashSolver | 0.45 | 0.45 (+0.03 / −0.02) | — |
| Transolver-3 | 0.46 | 0.46 (+0.02 / −0.03) | — |
| Transolver++ | 0.46 | 0.46 (+0.03 / −0.02) | — |
| Transolver | 0.47 | 0.47 (+0.02 / −0.03) | — |

## 说明

- 前三组带明确 `data-series` 指标名（Displacement / Plastic strain / von Mises stress）的读数已入库为 verified，与官方正文「2.7% for displacement and 4.8% for plastic strain, and on par for stress」交叉印证。
- 「Crashtral S / M / L」三组为「相对 specialist 的位移误差比」，1.0 为持平、越低越好，已入库为 verified。
- 无 series 标签的三组为「Armadillo 架构 vs SMART / Transolver-3 / CrashSolver / Transolver++ / Transolver」的对照，其横轴指标名在可提取文本中不可确定，按门禁置 pending，数值仅转录在此待人工核对。

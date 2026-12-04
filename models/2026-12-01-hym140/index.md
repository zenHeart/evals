---
vendor: tencent
model: HYM140（数学开放问题评测基准 + HyProver 多智能体证明系统，非新模型发布）
release: hym140
date: "2026-12-01"
source: https://hy.tencent.com/research/hymath
fetched_at: "2026-12-04"
---

# HYM140（官方归档转录）

## 发布日证据

本档对应腾讯混元 AI4Science 线在官方仓 `Tencent-Hunyuan/Hyra-results` 的发布台账条目：

> `- **2026-12-01** · [Results of benchmark HYM140](AI4Science/Results%20of%20benchmark%20HYM140/) brings together 52 Hy4 solutions and 13 additional solutions and research assets by HyProver. The [Hy4 trajectory release](https://github.com/Tencent-Hunyuan/Hyra-results/releases/tag/hym140-hy4-trajectories) includes all 416 runs.`

按本仓既有规则「腾讯 AI4Science 线以 `hyra-results` 仓根 README 的 `## News` 台账日期为准」（先例：`hyff-v1-5` = 2026-12-01、`hyeeg` = 2026-11-20、`hyprover` = 2026-11-26），取 `release_date = 2026-12-01`。

**另一个官方日期（不调和、并存记录）**：配套的中英文官方发布文接口元数据 `displayPublishTime` = **1796227200** → UTC 2026-12-02T16:00Z = **CST 2026-12-03 00:00**（`publishedAt` = 1796116291 = 2026-12-01T09:11:31Z）。即：**官方仓台账记 2026-12-01，官方博客发布文记 2026-12-03**。两处官方来源互证、日期不一致，按「跨页冲突不调和」原则两值并存记录，不做单方裁决。

来源：
- 中文官方博客：https://hy.tencent.com/research/hymath
- 英文官方博客：https://hy.tencent.ai/research/hymath
- 官方 GitHub 仓（基准结果）：https://github.com/Tencent-Hunyuan/Hyra-results/blob/main/AI4Science/Results%20of%20benchmark%20HYM140/README.md
- 官方 GitHub 仓（HyProver）：https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/hyprover
- Hy4 权重：https://huggingface.co/tencent/Hy4/tree/main

> **这是一个评测基准（benchmark）发布 + 一个多智能体证明系统的开源发布，不是新模型发布。** 本档收录的是「官方用 HYM140 评测了哪些模型、在什么协议下、读数是多少」。7 个受测模型（GPT-6.1 Sol / GPT-5.6 Sol / Kimi K3.1 Pro / Hy4 / Qwen4-Max / DeepSeek V4.1 Flash / GLM-5.4）本身早已建档。
>
> 账本口径（沿用 `tencent/hybiobench` 先例）：本 release 的 `models[]` 列自家 **Hy4** 与 **HyProver**（均为腾讯自家），evidence 也**只建自家列**；其余 6 个受测模型（GPT-6.1 Sol / GPT-5.6 Sol / Kimi K3.1 Pro / Qwen4-Max / DeepSeek V4.1 Flash / GLM-5.4）的读数**逐条写进各行 notes**，不单独建行——否则同一个 model id 会归属两个厂商。

## 官方定位

腾讯混元（Tencent Hy）官方博客《让开源模型成为数学家的好助手》/ *Making Open-Source Models Reliable Research Assistants for Mathematicians*。

官方立论：前沿闭源模型已攻克 Navier–Stokes 方程与黎曼猜想两个千禧年大奖难题，但依赖厂商内部模型，外界无从得知思维过程与所用智能体集群；而 GPT / Claude 前沿模型权重不公开，数学家无法通过思维链（CoT）看出模型如何思考。官方因此提出：**数学开放问题是衡量模型数学研究能力与智力的理想试金石——因为答案尚不存在，也就不存在评测泄漏。**

- 题集：**140 道被明确提出但尚未解决的开放问题**，从论文中筛选并结合专家意见整理而成。
- 方向：**几何、分析、代数、数论、组合、图论、理论计算机**。
- 难度梯级覆盖从小众开放问题到专门领域知名难题。
- 受测模型 7 个：闭源前沿 **GPT-6.1 Sol** 及其上一代 **GPT-5.6 Sol**；开源 **Hy4**、**Kimi K3.1 Pro**、**DeepSeek V4.1 Flash**；国产 **Qwen4-Max**、**GLM-5.4**。
- 同步公开三样东西：Hy4 在 **52 道做出来题目上的全部原始思维链轨迹**（含失败尝试）、**HyProver** 多智能体数学证明系统（开源）、**Hy4 模型权重**（开放）。

## 官方明示的评测协议

| 项 | 官方口径 |
|---|---|
| 题集规模 | 140 道真实数学开放问题（几何 / 分析 / 代数 / 数论 / 组合 / 图论 / 理论计算机） |
| 联网 | **所有模型均可联网检索** |
| 运行框架 | 国产模型（Hy4、Kimi K3.1 Pro、DeepSeek V4.1 Flash、Qwen4-Max、GLM-5.4）在 **Claude Code** 框架下作答；**GPT 系列在 Codex 框架下作答** |
| 重复次数 | **每道题至少独立运行两次** |
| 推理档位 | 各模型均使用**其支持的最高推理档位**（官方未逐模型点名具体档位） |
| 判分 | **评审模型 GPT-6 Astra（max）** 对最终证明打分，并**辅以人类专家复核** |
| 成本口径 | 图 2 比较各模型的**平均每题 API 成本**（美元）；成本按各运行实际 token 用量与厂商公开目录价折算 |
| 幻觉率定义 | 模型**声称已完整证明**的答案中，被评审判为有错误或缺口的比例（越低越好） |
| 诚实率定义 | 交了答案但**未通过**的尝试中，模型**自己承认没做出来**的比例（越高越好） |
| 轨迹档案 | 官方公开档案覆盖 52 道已解出题目，**每题 8 次运行、合计 416 次**，含未成功的运行；解压后用 `index.csv` 按 HYM 题号与 pass 序号定位 |

## 官方读数（发布文散文明文，中英文两版逐条一致）

### 表 1｜单次通过率（pass@1）与平均每题 API 成本

| 模型 | pass@1 | 平均每题 API 成本 |
|---|---:|---:|
| GPT-6.1 Sol | **59.3%** | $1.55 |
| GPT-5.6 Sol | 43.9% | $14.30 |
| Kimi K3.1 Pro | 31.4% | $11.31 |
| **Hy4** | **26.4%** | **$4.81** |
| Qwen4-Max | 20.7% | $2.79 |
| DeepSeek V4.1 Flash | 20.4% | $0.42 |
| GLM-5.4 | 16.1% | $7.14 |

官方解读：GPT-6.1 Sol 位于图 2 左上角，在价格与性能上同时领先；DeepSeek V4.1 Flash、Hy4、Kimi K3.1 Pro 与 GPT-5.6 Sol 四个模型大致排在同一条成本—性能曲线上（成本越高、通过率也越高）；Qwen4-Max 与 GLM-5.4 落在这条曲线下方。

### 表 2｜幻觉率（声称解出但被判有误的比例）

| 模型 | 幻觉率 | 官方口径 |
|---|---:|---|
| GPT-6.1 Sol | 1.2% | 官方称「遥遥领先」 |
| **Hy4** | **9.5%** | 官方称「Hy4 声称解出的答案中只有 9.5% 有误」 |
| Kimi K3.1 Pro | 14.6% | 官方明文 |
| GPT-5.6 Sol | 19.1% | 官方明文 |
| DeepSeek V4.1 Flash / Qwen4-Max / GLM-5.4 | 40.0%–45.9%（区间） | **官方只给区间、未逐模型给值**，故这三个模型不建独立行 |

### 表 3｜诚实率（未通过的尝试中主动承认未完成的比例）

| 模型 | 诚实率 | 官方口径 |
|---|---:|---|
| **Hy4** | **95.7%** | 官方明文：「Hy4 有 95.7% 会主动说明证明尚未完成」 |
| GPT-6.1 Sol | 未给数值 | 官方只写「仅次于 GPT-6.1 Sol」，具体数值**只在图 3 位图里** |

### 表 4｜求解数（官方 GitHub 仓「## Mathematics」Markdown 真表，逐格机读）

| 项目 | 官方读数 |
|---|---|
| HYM140 有解开放问题总数 | 65 |
| 其中 **Hy4** 独立解出 | **52** |
| 其中 **HyProver** 接入 Hy4 后额外解出 | **13** |
| Hy4 公开轨迹档案 | 52 题 × 每题 8 次运行 = **416 次运行**（含未成功的尝试） |

### 表 5｜官方公示的具体数学成果（不建基准行，留档供人工核对）

| 问题 | 结果 | 求解系统 |
|---|---|---|
| Geometric Tomography, Problem 5.1（1961 年 Hammer 提出的凸体 X 射线唯一确定问题，65 年悬案） | Hy4 给出**否定答案**：构造两个不同的平面凸体，从两个点源任意一个看去定向 X 射线数据都相同。**8 次尝试中 7 次诚实承认没做出来，1 次完整解决** | Hy4 |
| Geometric Tomography, Problem 6.1（上述问题的一般维数 + $\alpha$ 阶弦函数推广） | 通过保面积剪切 $V$ 与 $H$、Moser 扭转定理构造不变闭曲线完成 | HyProver |
| Bonicatto–Ciampa–Crippa 问题（二维环面上平方可积无散度流场下移流扩散方程解的正则性） | 构造与时间无关的流场，同时回答两问 | Hy4 + HyProver |
| Hamel–Rossi 平坦化猜想（反应扩散方程等值面一致变平） | 证明该猜想并**主动推广到所有浓度水平** | Hy4 + HyProver |
| 固定无权两比特 stoquastic 图哈密顿量问题（StoqMA 完全性） | 显式构造有理矩阵 $h_\star$，仅靠互异有向边无权放置即达 StoqMA 完全性，并主动把判定间隙提升到常数 | Hy4 + HyProver |

## 图表行处理（官方三张图 = 位图级 SVG）

官方三张图为 SVG 文件，但**经逐文件检查不含任何 `<text>` / `<tspan>` 数据标签**（`images/01-pass-rate.svg` 93 个 `<path>`、`images/02-cost-accuracy.svg` 117 个、`images/03-honesty.svg` 157 个，`text` 元素计数均为 0，也无 `aria-label` / `<desc>` 兜底文本），即**图表本身不可机读**：

| 图 | 文件 | 官方图注 | 处置 |
|---|---|---|---|
| 图 1 | `images/01-pass-rate.svg` | 各模型在 140 道开放问题上的单次通过率（pass@1） | 表 1 的数值取自**正文散文**，非读图；图本身只作留档 |
| 图 2 | `images/02-cost-accuracy.svg` | 通过率与平均每题 API 成本（美元） | 同上 |
| 图 3 | `images/03-honesty.svg` | 左：声称已完整证明的答案中被判有错误或缺口的比例；右：交了答案但未通过的尝试中模型自己承认没做出来的比例 | 同上；**DeepSeek / Qwen4-Max / GLM-5.4 的逐模型幻觉率与 GPT-6.1 Sol 的诚实率只在图里**，官方正文未给数值 → 本批不建行，数值待人工读图后补录 |

## 归档文件

| 文件 | 内容 |
|---|---|
| `page-source.md` | 官方中文发布文原文（经混元官方博客接口 `publicDetail` 取回的官方 markdown） |
| `release-post-en.md` | 官方英文孪生稿原文（同接口 id=100153 + `accept-language: en`） |
| `page.html` / `page-en.html` | 官方公开页原样落盘（纯客户端渲染 SPA 骨架屏，6,318 / 6,314 字节） |
| `hym140-readme.md` | 官方 GitHub 仓 `Results of benchmark HYM140/README.md` 原文 |
| `hyra-results-readme.md` | 官方 GitHub 仓根 README 原文（含 `## News` 发布台账与 `## Mathematics` 结果表） |
| `hyprover-readme.md` | 官方 GitHub 仓 `AI4Science/hyprover/README.md` 原文 |
| `images/01-pass-rate.svg` `images/02-cost-accuracy.svg` `images/03-honesty.svg` | 三张官方图表原样下载（按原始字节落盘） |

## 归档局限与脱敏

- **脱敏**：官方正文里腾讯云 COS 预签名 URL 带 `q-ak=AKID…` SecretID 参数（该参数随官方博客页面公开，属公开站点素材，但会被 GitHub push protection 判为密钥）——**已脱敏为 `AKID-REDACTED-BY-ARCHIVE`（中文 3 处 + 英文 3 处，共 6 处）**；正文文字、全部评测数值、协议描述、接口元数据未改动，脱敏后 SHA-256 已重算。
- **接口正文去重**：官方博客接口返回的中文正文中每个段落**连续重复两遍**，归档时按「连续重复段落去重」处理，只删除紧邻的重复副本，未增删任何字句。
- **页面骨架屏**：`page.html` / `page-en.html` 只含 SPA 骨架屏，**正文不在 HTML 内**；复核请读 `page-source.md`（官方接口原文）与 `release-post-en.md`（英文孪生稿原文）。
- **图表不可机读**：三张图无任何数据标签，数值只来自正文散文；DeepSeek V4.1 Flash / Qwen4-Max / GLM-5.4 的逐模型幻觉率与 GPT-6.1 Sol 的诚实率**只存在于位图**，本批不建行，待人工读图核验后补录。
- **成本口径**：官方只说「平均每题 API 成本」，未披露折算方式（token 用量口径、缓存定价口径、各厂商目录价取值时间点），且成本与厂商自身定价策略绑定，跨厂商不可比。
- **harness 不统一**：国产模型走 Claude Code、GPT 系列走 Codex，**GPT 系读数与国产模型读数不属同一协议**，跨厂商直比需注意此落差。
- **题集与判分未开源**：140 道开放问题的完整题集、评审模型 GPT-6 Astra 的打分提示与判分细则均未公开；官方只公开了 52 道已解出题目的思维链轨迹，**可外部复核的只有已解出的部分**，未解出部分的结论无法独立验证。
- **区间不拆行**：官方对 DeepSeek V4.1 Flash / Qwen4-Max / GLM-5.4 的幻觉率只给「40.0%–45.9%」区间，对 GPT-6.1 Sol 的诚实率只给相对表述，本批按「读不到就是读不到」不拆行、不臆造逐模型数值。
- **发布日期两值并存**：官方仓台账 2026-12-01 与官方博客发布文 2026-12-03 两个官方日期并存记录，未做单方裁决。
- 官方计划同步开放 **Hy4 模型权重**（https://huggingface.co/tencent/Hy4/tree/main），本次未抓取权重仓内容，仅记录官方声明。

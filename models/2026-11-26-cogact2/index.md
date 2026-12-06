---
vendor: microsoft
model: CogACT2
release: cogact2
date: 2026-11-26
source: https://github.com/microsoft/CogACT2
fetched_at: 2026-12-06
---

# CogACT2（微软 2.4B 视觉-语言-动作模型）

官方发布载体是 **官方 GitHub 仓** `microsoft/CogACT2`（README 的「🚩 News」小节印日期）
与 **官方技术报告** arXiv:2611.37948，权重以 **Hugging Face 官方组织模型卡**（`microsoft`）
分四个基准分别发布。发布文与论文表格均已归档于本目录。

> 说明：本仓账本只收录「官方一级来源」可核的评测数值。arXiv HTML 版论文的结果表是
> **DOM 真表格**（LaTeXML 渲染为 `ltx_tabular` 文本，逐格可机读），故记 verified；
> `images/teaser.png`（官方仓概览图）只有图片形态，不转录数值、不建 evidence 行。

## 一、发布内容

- 定位：一个**刻意从简**的通才机器人操作 VLA（Vision-Language-Action）模型——只把「预训练视觉语言模型」
  与「动作 Transformer」拼在一起，总参数量仅 **2.4B**。
- 监督扩增：提出 **ImageAct**——用场景几何把静态图像转成机器人运动目标，从而把单帧图像也变成可学习的监督信号。
- 动作统一：把异构机器人演示的动作统一到**相机坐标系**下（多阶段相机—机器人位姿标定流程）。
- 权重发布形式：官方按基准分别放出四个微调 checkpoint（官方仓 README「Benchmark Evaluation」表）：
  | 官方 HF checkpoint | 对应基准 |
  | --- | --- |
  | `microsoft/CogACT2-LIBERO` | LIBERO / LIBERO-Pro / LIBERO-plus |
  | `microsoft/CogACT2-RoboTwin-CleanRandom` | RoboTwin / RoboTwin-Instr |
  | `microsoft/CogACT2-RoboTwin-Clean` | RoboTwin |
  | `microsoft/CogACT2-RoboDojo` | RoboDojo |
- 后端：官方 checkpoint 的 `config.yaml` 印出 VLM 编码器为 `Qwen35VLEncoder`，`model_name_or_path` 为
  `Alibaba-DAMO-Academy/RynnBrain1.1-2B`；动作头为 `flow_matching`（DiT-L）、`rotation_type: 6d`、
  `action_chunk_size: 37`。
- 许可：MIT（官方仓 LICENCE.txt）。
- 未发布项（官方 README「Planned Releases」明列）：**预训练主干模型与微调代码**（计划 2026-12）、
  ImageAct 代码与数据、机器人相机标定数据与脚本——本批只发布**核心代码、微调模型与评测流水线**。

## 二、评测数据转录

来源：`page.html`（arXiv HTML 全文，DOI 10.48550/arXiv.2611.37948）的 Table 3 / 4 / 5 / 6 / 9 / 10，
均为 DOM 真表格，逐格机读。指标一律为**任务成功率（success rate, %）**。

### Table 3 — LIBERO 基准系列（平均成功率 %）

官方说明：自家模型在每个基准上**评测五次**（表中给出 ± 标准差）；`∗` 标记表示无具身预训练的模型。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| LIBERO（Ours） | 99.4% | 官方表「Ours」行，2.4B，99.4 ± 0.15 |
| LIBERO-Plus（Ours） | 94.6% | 官方表「Ours」行，94.6 ± 0.24 |
| LIBERO-Pro（Ours） | 63.2% | 官方表「Ours」行，63.2 ± 0.25 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：
π₀.₅ 96.9 / 84.4 / 58.6；X-VLA 98.1 / — / 45.8；Spatial Forcing — / — / 45.1；Motus 97.7 / — / —；
Cosmos Policy 98.5 / 82.2 / 50.5；LingBot-VA 98.5 / 73.6 / —；VLA-JEPA 97.2 / 79.5 / 51.0；
ABot-M0 98.6 / 80.5 / —；SimVLA 98.6 / — / 48.6；Fast-WAM 97.6 / — / 41.6；GR00T-N1.7 97.0 / — / —；
MolmoAct2 97.2 / — / —；Qwen-RobotManip 99.1 / 89.0 / —；ImageWAM 98.4 / 83.1 / —；
InternVLA-A1.5 — / 84.8 / 55.4；4D-WAM 98.6 / 71.0 / 49.7；Flex-π 98.5 / 88.6 / 50.6；
VLAct — / 82.6 / —；OpenWAM-α 99.3 / 69.2 / 56.3；InternW0 98.6 / — / —；InternW0-Δ — / 92.8 / —；
UniWAM 99.2 / 92.6 / —。

### Table 4 — RoboTwin 2.0 基准（成功率 %）

官方分别报「仅用 clean 场景训练」与「clean+random 混合训练」两种设置下的
Cln.（clean 场景）/ Rnd.（random 场景）/ Avg.（平均）三列。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| RoboTwin 2.0 · 仅 clean 训练 · 平均 | 82.2% | 官方表「Ours」行，Clean-only train. 的 Avg. 列 |
| RoboTwin 2.0 · clean+random 训练 · 平均 | 95.3% | 官方表「Ours」行，Clean+random 的 Avg. 列 |
| RoboTwin 2.0 · 仅 clean 训练 · clean 场景 | 90.4% | 同表 Cln. 列 |
| RoboTwin 2.0 · 仅 clean 训练 · random 场景 | 74.0% | 同表 Rnd. 列 |
| RoboTwin 2.0 · clean+random 训练 · clean 场景 | 95.9% | 同表 Cln. 列 |
| RoboTwin 2.0 · clean+random 训练 · random 场景 | 94.8% | 同表 Rnd. 列 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：π₀.₅ 60.5 / 79.8；X-VLA 44.5 / —；
Spatial Forcing 52.0 / —；Motus — / 87.8；LingBot-VLA — / 87.6；LingBot-VA — / 92.2；ABot-M0 53.4 / 85.6；
Fast-WAM 39.9 / 91.8；GR00T-N1.7 32.2 / —；X-WAM 47.9 / —；Being-H0.7 — / 89.9；AHA-WAM 33.8 / 92.8；
Hy-Embodied-0.5 — / 90.5；Qwen-RobotManip 77.1 / 93.9；ABot-M0.5 — / 94.1；LingBot-VA 2.0 — / 93.6；
4D-WAM 61.7 / —；GigaBrain-0.7-Base 67.4 / —；VLAct — / 91.7；OpenWAM-α 69.0 / 93.6；InternW0 — / 93.1；
InternW0-Δ 81.0 / —；UniWAM 71.7 / —。

### Table 5 — RoboDojo 基准（成功率 % 与 progress-based 分数）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| RoboDojo · 成功率（SR） | 26.53% | 官方表「Ours」行 SR 列，2.4B |
| RoboDojo · progress-based 分数 | 32.24 | 同表 Score 列，与 SR 是两套量纲，分两行建档 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：π₀.₅ 6.93 / 11.44；
LingBot-VLA 2.96 / 5.50；Xiaomi-Robotics-0 4.18 / 6.93；StarVLA-OFT 4.82 / 8.18；X-WAM 3.83 / 7.69；
GalaxeaVLA G0.5 14.88 / 20.23；Hy-Embodied-0.5 8.80 / 13.07；InternVLA-A1.5 7.14 / 11.15；
DM0.5 19.34 / 24.90；VLAct 7.58 / 10.65；OpenWAM-α 11.92 / 17.18；InternW0-Δ 23.91 / 30.77；
VPP2 19.1 / 32.26。

### Table 6 — RoboTwin-Instr 基准（成功率 %，官方新提出的指令理解基准）

官方说明：本表使用**clean+random 混合训练**设置的模型来评测，按指令类型拆分
Verb / Noun / Attr. / Arm / Seq. / Spat. 六类并给平均值。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| RoboTwin-Instr · 平均 | 61.2% | 官方表「Ours」行 Avg. 列 |
| RoboTwin-Instr · Verb | 100.0% | 同表 Verb 列 |
| RoboTwin-Instr · Noun | 82.5% | 同表 Noun 列 |
| RoboTwin-Instr · Attr. | 63.1% | 同表 Attr. 列 |
| RoboTwin-Instr · Arm | 72.5% | 同表 Arm 列 |
| RoboTwin-Instr · Seq. | 10.8% | 同表 Seq. 列 |
| RoboTwin-Instr · Spat. | 38.3% | 同表 Spat. 列 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：Motus 53.1；LingBot-VLA 31.6；
LingBot-VA 56.3；Fast-WAM 51.7；X-WAM 42.3；Hy-Embodied-0.5 38.9；DM0.5 50.1；VLAct 57.5。

### Table 9 — 真机 AGIBOT G1 端到端成功率（%）

官方说明：分 Seen / Unseen 两组场景；Pick / Place 等为**阶段成功率**（以能进入该阶段为条件），
**E2E** 为各阶段成功率之积。表中每格为多次试验的成功率（百分数）。

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| AGIBOT G1 · Pick–Place · Seen · E2E | 93.3% | 官方表「Ours」行 Seen 列 E2E |
| AGIBOT G1 · Pick–Place · Unseen · E2E | 60.0% | Unseen 列 E2E |
| AGIBOT G1 · Pick–Pass–Place · Seen · E2E | 90.0% | Seen 列 E2E |
| AGIBOT G1 · Pick–Pass–Place · Unseen · E2E | 46.7% | Unseen 列 E2E |
| AGIBOT G1 · Pour Water · E2E | 80.0% | Pour Water 段 E2E |
| AGIBOT G1 · Pour Tea · E2E | 93.3% | Pour Tea 段 E2E |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：π₀.₅ Pick–Place Seen E2E 33.3 / Unseen 20.0；
Pick–Pass–Place Seen 13.3 / Unseen 0.0；Pour Water 13.3 / Pour Tea 6.7。StarVLA-π：73.3 / 26.7 / 60.0 / 13.3 / 20.0 / 33.3。
InternW0-Δ：83.3 / 20.0 / 30.0 / 26.7 / 60.0 / 66.7。消融行 Ours–no pretrain：66.7 / 46.7 / 66.7 / 26.7 / 66.7 / 73.3。

### Table 10 — 真机 AGIBOT G2 与 WUJI-1 灵巧手任务端到端成功率（%）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| AGIBOT G2 · Laundry unloading | 100.0% | 官方表「Ours」行 |
| AGIBOT G2 · Workpiece loading | 86.7% | 同表 Workpiece loading 列 |
| WUJI-1 灵巧手 · Bottle-cap unscrewing | 53.3% | 同表 WUJI-1 Hand 段 |
| WUJI-1 灵巧手 · Playing-card pickup | 60.0% | 同表 WUJI-1 Hand 段 |

竞品列读数（官方自述对比，归属 `vendor_reported`，不单独建行）：π₀.₅ 60.9 / 73.3 / 0.0 / 0.0；
InternW0-Δ 82.6 / 83.3 / 0.0 / 26.7。消融行 Ours–no pretrain：100.0 / 83.3 / 0.0 / 0.0。

### 未转录区块

- `images/teaser.png`：官方仓概览图（训练数据、模型架构、基准结果三联图），**只有图片形态**，
  本批不转录数值、不建 evidence 行（红线：图表图片行不自动翻 verified）。
- 论文附录 A3（LIBERO 微调模型的零样本迁移）与 Table 12（CFG 消融）为附录/消融表，
  非自家模型的基准成绩，本批不建行；附录数值仍可在 `page.html` 中核对。

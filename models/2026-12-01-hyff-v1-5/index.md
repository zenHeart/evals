---
vendor: tencent
model: HyFF V1.5 (Mol-Flash / Mol-Pro / Mat-Flash / Mat-Pro)
release: hyff-v1-5
date: "2026-12-01"
source: https://raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/AI4Science/hyff/README.md
fetched_at: "2026-12-02"
---

# HyFF V1.5（官方归档转录）

发布日期证据：官方仓库根 README 的「**## News**」发布台账记 **2026-12-01 · HyFF V1.5**——「Flash and Pro force fields for molecules and inorganic materials. Mol-Pro-V1.5 reaches a force MAE of 4.57 meV/Å at 15.5× the speed of DPA4-Pro. On Matbench Discovery, Mat-Pro-V1.5 matches the top published model (CPS 0.938, self-evaluated) at 76× its MD speed.」

> 台账口径说明：按本仓既定的发现通道约定，**官方仓根 README 的「## News」台账日期即发布日**；对应的 GitHub Release（`hyff-v0.2.0`，持有全部 11 个模型权重）的 `published_at` 是权重资产上传时刻，可能更晚，两者都记入 notes。

来源：https://raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/AI4Science/hyff/README.md
台账：https://raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/README.md

## 官方定位

HyFF V1.5 是腾讯混元 Hyra 科学线 HyFF 力场的第二个版本，在 HyFF V1 的五个分子模型（`presto`、`vivace`、`moderato`、`andante`、`largo`）之外，**新增四个主力模型**与**两个 OMat24 专用 checkpoint**：

| 模型 | 领域 | 版本 | 参数 | 训练数据 |
|---|---|---|---|---|
| `mol-flash` | 分子 | V1.5 | 3.69 M | OMol25 |
| `mol-pro` | 分子 | V1.5 | 24.4 M | OMol25 |
| `mat-flash` | 无机材料 | V1.5 | 2.97 M | OMat24、MPtrj、sAlex、MDR Phonon PBE（元素 H–Pu） |
| `mat-pro` | 无机材料 | V1.5 | 24.4 M | 同上 |
| `mat-flash-omat` | 无机材料（Stage-1 预训练 checkpoint） | V1.5 | 2.97 M | OMat24 |
| `mat-pro-omat` | 无机材料（Stage-1 预训练 checkpoint） | V1.5 | 24.4 M | OMat24 |

技术报告中的正式命名为 **Mol-Flash-V1.5 / Mol-Pro-V1.5 / Mat-Flash-V1.5 / Mat-Pro-V1.5**。全部 11 个模型（含 V1 的 5 个）可通过同一 Python API 与 CLI 按名选用。模型权重不在 Python 包内，作为 `hyff-v0.2.0` release 的资产发布。

架构差异（官方原文）：`mat-flash` 与 `mol-flash` 用四个 tabulated-spline Cartesian blocks（C³ 连续切换，材料另加 ZBL 短程排斥）做亚毫秒级 MD；`mat-pro` 与 `mol-pro` 用紧凑的 **24.4 M 参数、六层、$l_{max}=5, m_{max}=2$** SO(3)/SO(2) 架构，带对偶球面网格 FFN 与物理长程相互作用（周期性晶体用 Ewald/SPME，分子用电荷平衡、偶极与色散）。

## 官方明示的评测与硬件口径

- **硬件与软件**：全部结果记录于 **NVIDIA H20（sm_90）**，Python 3.12、torch 2.7.1（CUDA 12.x）、triton 3.3.1；其它 GPU 未测试。
- **分子精度口径**：完整 OMol25 验证集（**2,762,021** 个结构），FP32，**atom-weighted energy MAE**（$\sum|\Delta E_i|/\sum N_i$）。
- **分子速度口径**：2,586 原子溶剂化体系的分子动力学，单卡 H20，含邻居表重建；`presto`–`largo` 为 chorismate in water、1 fs NVE 带键约束，`mol-flash` 与 `mol-pro` 为同组成但无约束、0.5 fs NVE（`examples/relaxed-water2586.npz`）；该无约束体系上 `presto` 为 0.562 ms/step、`largo` 为 120.2 ms/step。
- **材料口径**：Matbench Discovery 协议、FP32，覆盖全部 **256,963** 次 WBM 晶体弛豫（**215,488** 个唯一原型）与 **103** 次 PhononDB 热导计算（$\kappa_{103}$）；几何项用 `pymatgen` `StructureMatcher` 打分。
- **重要限定**：官方原句「the models **have not yet been submitted to the leaderboard**」——Matbench Discovery 结果为**官方自评**。
- **OMat24 checkpoint 口径**：OMat24 完整验证集（**1,025,361** 个结构、19.23 M 原子），FP32，见技术报告附录 B。
- **MD 速度口径**（材料）：不受约束 0.5 fs NVE，单卡 H20。

## 官方真表逐行转录（3 张表）

下表逐格转录自官方仓 `AI4Science/hyff/README.md` 的「**## Recorded results**」Markdown 真表，**可逐格机读，非位图目测**。

### 表 1 — Molecules (OMol25)

| Model | Version | Parameters | Active per atom | ms/step | ns/day | Force MAE (meV/Å) | Energy MAE (meV/atom) | Download |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `presto` | V1 | 2.31 M | 0.05 M | 0.71 | 121 | 47.7 | 5.78 | 9.3 MB |
| `vivace` | V1 | 6.66 M | 0.16 M | 1.27 | 68 | 33.5 | 4.36 | 26.7 MB |
| `moderato` | V1 | 34.8 M | 0.83 M | 4.04 | 21 | 16.5 | 1.36 | 139 MB |
| `andante` | V1 | 175 M | 5.0 M | 29.5 | 2.9 | 7.65 | 0.620 | 700 MB |
| `largo` | V1 | 1.20 B | 34 M | 123 | 0.70 | 5.79 | 0.364 | 4.81 GB |
| `mol-flash` | V1.5 | 3.69 M | 0.19 M | 0.518 | 83.4 | 39.5 | 3.86 | 14.8 MB |
| `mol-pro` | V1.5 | 24.4 M | 24.4 M | 77.0 | 0.56 | 4.57 | 0.357 | 97.5 MB |

### 表 2 — Materials (Matbench Discovery)

| Model | Version | Parameters | WBM F1 (unique) | WBM MAE (meV/atom) | $\kappa_{103}$ SRME | CPS (full / card) | Si-2048 (ms/step) | Quat-2160 (ms/step) | Download |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `mat-flash` | V1.5 | 2.97 M | 0.843 | 28 | 0.5135 | 0.79172 / 0.79190 | 0.398 (`108 ns/d`) | 0.516 (`84 ns/d`) | 11.9 MB |
| `mat-pro` | V1.5 | 24.4 M | 0.941 | 16 | 0.0800 | 0.93760 / 0.93778 | 42.0 (`1.03 ns/d`) | 50.1 (`0.86 ns/d`) | 97.5 MB |

### 表 3 — OMat24 预训练 checkpoint

| Model | Parameters | Energy MAE (meV/atom) | Force MAE (meV/Å) | Force cosine | Stress MAE (meV/Å³, 9-comp / 6-comp) | Download |
|---|---:|---:|---:|---:|---:|---:|
| `mat-flash-omat` | 2.97 M | 20.55 | 97.05 | 0.9628 | 3.62 / 4.68 (0.580 / 0.749 GPa) | 11.9 MB |
| `mat-pro-omat` | 24.4 M | 12.26 | 46.06 | 0.9859 | 2.53 / 3.39 (0.405 / 0.543 GPa) | 97.5 MB |

## 官方正文中的对比与倍率结论（逐句转录）

| 结论 | 官方原句口径 | 本批处置 |
|---|---|---|
| 帧加权口径的 OMol25 能量 MAE | 「under the frame-weighted OMol25 Table 18 convention, `mol-pro` reaches **0.588**, `largo` **0.633**, and `mol-flash` **5.19** meV/atom」 | 与表 1 的 atom-weighted 口径**不同**，另建变体行；`largo` 属 V1 模型，不计入本发布 |
| 与外部基线的力误差/速度 | 「`mol-pro` reaches **4.57 meV/Å** force MAE and **0.357 meV/atom** energy MAE (vs. **4.96** and **0.380** for DPA4-Pro) at **15.5×** its speed」 | 倍率 15.5× 建行；DPA4-Pro 的对侧数值记 notes |
| 与 V1 `andante` 的外部基线 | 「`andante` matches UMA-S-1.2 force error (7.65 vs. 7.55 meV/Å) at 29× its speed」 | `andante` 属 V1 模型，本发布不建行 |
| 与 Matbench Discovery 榜首模型 | 「the best published model, `DPA-4.1-Max-OAM-PFT`, reaches **0.93747** full / **0.93766** card (published 0.93757 / 0.93776), so `mat-pro` is **on par with it**」 | 官方自评对标值记 notes；`mat-pro` 自身 CPS 建行 |
| MD 速度倍率 | 「`DPA-4.1-Max` runs Si-2048 in **3,183 ms/step** in its fastest (TF32) configuration, **76×** slower than `mat-pro`; with FP32-accurate arithmetic on both, **3,538** vs. **52.2** ms/step (**68×**)」 | 两个倍率各建一行 |
| `DPA-4.1C-Air` 对比 | 「`DPA-4.1C-Air` runs in **0.859 ms/step** at **0.75071** CPS, **2.2×** slower than `mat-flash`」 | 倍率与对侧数值记 notes（`DPA-4.1C-Air` 非本发布模型） |
| 台账 headline | 「Mol-Pro-V1.5 reaches a force MAE of 4.57 meV/Å at 15.5× the speed of DPA4-Pro. On Matbench Discovery, Mat-Pro-V1.5 matches the top published model (CPS **0.938**, self-evaluated) at **76×** its MD speed.」 | CPS 0.938 是表 2 中 0.93760 的四舍五入表述，建行时以**表 2 精确值**为准，notes 记台账口径 |

## 与既有 HyFF V1 档案的差异说明

既有档案 `tencent/hyff.json`（发布日 2026-11-02，HyFF V1 五个模型）已收录 V1 五档的 OMol25 力/能量 MAE 与 MD 速度。本批**不修改**该文件的任何既有行；此处仅记录官方 README 当前表格与既有档案之间的差异，供人工复核：

| 模型 | 指标 | 既有档案（2026-11-02 口径） | 本次 README 表格 | 差异 |
|---|---|---|---|---|
| `largo` | ms/step | 125 | 123 | 官方表格值随重测变动 |
| `largo` | ns/day | 0.69 | 0.70 | 同上 |
| `presto` / `vivace` / `moderato` / `andante` | 全部指标 | — | 与既有档案一致 | 无差异 |

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| `presto`–`largo`（V1 五档）的力/能量 MAE 与 MD 速度 | 属 **HyFF V1** 发布（2026-11-02），既有档案已收录；本批只追加 V1.5 新模型的读数 |
| 帧加权口径的 `largo` 0.633 meV/atom | 同上，属 V1 模型 |
| `andante` vs UMA-S-1.2 的 29× 速度倍率 | `andante` 属 V1 模型，本发布未新增该模型的读数 |
| `DPA-4.1-Max-OAM-PFT` 的 CPS 0.93747 / 0.93766、`DPA4-Pro` 的 4.96 / 0.380、`DPA-4.1-Max` 的 3,183 / 3,538 ms/step、`DPA-4.1C-Air` 的 0.859 ms/step / 0.75071 CPS | **外部基线模型**的读数，非本发布模型；记入相关行的 notes，不单独建行 |
| Parameters / Active per atom / Download 体积 | 模型**规格**，写入 `models[].params`，非评测读数 |
| 2,762,021 结构、1,025,361 结构、256,963 弛豫、215,488 原型、103 PhononDB 计算 | 评测**规模**描述，不是模型得分 |
| 技术报告《HyFF: Atomic Foundation Models on the Speed–Accuracy Frontier》 | 未归档的技术报告 PDF；官方仓 README 已给出本文全部真表读数，未据报告外推任何数值 |

## 归档文件

| 文件 | 说明 |
|---|---|
| `README.md` | 官方仓 `AI4Science/hyff/README.md` 原文（含 3 张可机读 Markdown 真表与全部评测口径） |
| `repo-news.md` | 官方仓根 README 原文（「## News」发布台账与模型家族表） |

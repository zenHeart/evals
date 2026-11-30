---
vendor: doubao
model: Seed Audio 1.5
release: seed-audio-1-5
date: 2026-11-30
source: https://seed.bytedance.com/zh/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production
fetched_at: 2026-12-01
---

# 从音频创作走向专业生产｜Seed Audio 1.5 正式发布（字节跳动 Seed 官方归档）

发布日期证据：官方发布文与官方模型卡均印有「日期 **2026-11-30** / November 30, 2026」（分类：语音智能 / Audio），中英两版一致。

- 发布文（中文）：https://seed.bytedance.com/zh/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production
- 发布文（英文）：https://seed.bytedance.com/en/blog/introducing-seed-audio-1-5-audio-creation-for-professional-production
- 模型卡：https://seed.bytedance.com/en/seedaudio1_5
- 归档：`page.html` = 发布文中文版，`page.en.html` = 发布文英文版，`model-card.html` = 官方模型卡

## 发布内容

> 今天，我们正式发布新一代音频创作模型 Seed Audio 1.5。

三项核心能力升级（发布文原文小标题）：

> **Create audio with text, audio, and video references.** Seed Audio 1.5 can now use video to generate a complete soundtrack that matches the visuals. Creators can combine text, audio, and video references as needed. The model also supports video dubbing in 30+ languages.

> **Separate audio into individual tracks for post-production.** Seed Audio 1.5 can output voices, sound effects as separate tracks, with further separation by speaker or sound category. It extracts the requested sounds while reducing leakage from other audio elements, making the output easier to edit in post-production.

> **Generate up to six minutes of audio with precise timing control.** Seed Audio 1.5 extends the maximum duration of a single generation from two minutes to six. Timestamp controls now cover music, sound effects, and ambience as well as dialogue, giving creators finer control over longer audio productions.

## 读数来源口径（本档关键）

官方**模型卡**把 5 组评测图表以**结构化 JSON** 内联在 DOM 中（页面内 `window._ROUTER_DATA` 的 `Blog.AxisBenchmarkChart` 组件，每个 panel 携带 `categories` / `series[].data` 数值数组与 `valueAxis.name` 量纲名），**不是位图目测**。因此本档全部 evidence 均按「DOM 机读行」记为 verified，且为**精确值**。

发布文散文里的「可用率超过 96%」「各任务可用率均超过 85%，优良率均超过 73%」是**下界**表述，与模型卡精确值逐条自洽，互为交叉校验：

| 发布文下界表述 | 模型卡精确值 | 是否自洽 |
|---|---|---|
| 纯人声分轨可用率超过 96% | 96.91% | ✅ |
| 各任务可用率均超过 85% | 85.1% ~ 91.5% | ✅ |
| 各任务优良率均超过 73% | 73.25% ~ 83.5% | ✅ |

## 评测数据转录表：模型卡结构化图表精确值

### 1. 视频参考生成可用率（Availability Rate %）

| 任务 | 中文 | 英文 | 多语种 |
|---|---:|---:|---:|
| TV2A（文本-视频到音频） | 99.02% | 98.68% | 72.38% |
| TAV2A（文本-音频-视频到音频） | 98.55% | 98.28% | 71.44% |

### 2. 音频生成质量 CMOS（Seed Audio 1.5 − 1.0，正值代表 1.5 更受偏好）

| 任务 | 中文 | 英文 | 多语种 |
|---|---:|---:|---:|
| T2A（文本到音频） | +0.47 | +0.21 | +0.39 |
| TA2A（文本-音频到音频） | +0.44 | +0.41 | +0.43 |

### 3. 多语种生成 CMOS（Seed Audio 1.5 − 1.0，13 个高优语种）

| 语种 | 指令遵循度 | 人声自然度 |
|---|---:|---:|
| 阿拉伯语（AR） | +2.17 | +2.26 |
| 德语（DE） | +0.66 | +0.93 |
| 法语（FR） | +0.70 | +0.96 |
| 西班牙语-西班牙（ES-ES） | +1.06 | +1.00 |
| 葡萄牙语-葡萄牙（PT-PT） | +0.89 | +1.36 |
| 葡萄牙语-巴西（PT-BR） | +0.76 | +1.10 |
| 西班牙语-墨西哥（ES-MX） | +0.53 | +0.17 |
| 印尼语（ID） | +0.73 | +0.50 |
| 马来语（MS） | +0.24 | +0.20 |
| 泰语（TH） | +0.90 | +0.67 |
| 越南语（VI） | +0.70 | +0.83 |
| 韩语（KO） | +0.73 | +0.57 |
| 日语（JA） | +0.20 | +0.33 |

### 4. 视频翻配 MOS（0–2 分）

| 方向 | 维度 | Seed Audio 1.5 | 同表竞品 11Labs |
|---|---|---:|---:|
| 英文 → 多语种 | 总体 | 1.73 | 1.49 |
| 英文 → 多语种 | 翻译质量 | 1.70 | 1.42 |
| 英文 → 多语种 | 音频质量 | 1.54 | 1.23 |
| 英文 → 多语种 | 音画同步 | 1.99 | 1.84 |
| 中文 → 多语种 | 总体 | 1.73 | 1.53 |
| 中文 → 多语种 | 翻译质量 | 1.66 | 1.48 |
| 中文 → 多语种 | 音频质量 | 1.51 | 1.26 |
| 中文 → 多语种 | 音画同步 | 1.99 | 1.85 |

### 5. 音频分轨可用率 / 优良率

| 场景 | 指标 | Seed Audio 1.5 | 同表竞品 |
|---|---|---:|---|
| 纯人声分轨 | 可用率 | 96.91% | 11Labs 84.57%；Adobe 83.95% |
| 纯人声分轨 | 优良率 | 76.54% | 11Labs 41.36%；Adobe 42.59% |
| 通用音频分轨（人声 + 音乐 + 音效） | 可用率 | 89.65% | SAM Audio 54.18%；FishAudio 18.18% |
| 通用音频分轨（人声 + 音乐 + 音效） | 优良率 | 77.27% | SAM Audio 17.22%；FishAudio 7.58% |

### 6. 时间戳控制可用率 / 优良率

| 指标 | T2A | TA2A | TV2A | TAV2A |
|---|---:|---:|---:|---:|
| 可用率 | 88.15% | 85.10% | 91.50% | 88.00% |
| 优良率 | 79.25% | 73.25% | 83.50% | 74.00% |

**评测设置（发布文明示）**：官方为**主观评测**，覆盖「全模态参考、视频翻配、音频分轨输出以及时间戳控制能力」四类任务。T2A = text-to-audio，TA2A = text-audio-to-audio，TV2A = text-video-to-audio，TAV2A = text-audio-video-to-audio。

## 图片归档（位图；同源数值已由模型卡结构化 JSON 覆盖）

5 张评测位图仍按原样归档，作为视觉复核依据。**这些图的数值不是「未转录」**：同一批数值已由官方模型卡的结构化 JSON 精确给出，账本采用 JSON 值而非目测读数。

| 文件 | 图注 | 对应模型卡面板 |
|---|---|---|
| `images/01.png` | (a) Seed Audio 1.5 在 TV2A 与 TAV2A 任务中的可用率；(b) 与 Seed Audio 1.0 在 T2A 与 TA2A 任务中表现对比 | 面板 1（可用率 / CMOS） |
| `images/02.png` | 与 Seed Audio 1.0 在多语种生成任务上表现对比 | 面板 2（13 语种 CMOS） |
| `images/03.png` | 在视频翻配任务上与其他模型主观评测结果 | 面板 3（翻配 MOS） |
| `images/04.png` | 在音频分轨任务上与其他模型主观评测结果 | 面板 4（分轨可用率 / 优良率） |
| `images/05.png` | 时间戳控制能力在不同任务中的主观评测结果 | 面板 5（时间戳可用率 / 优良率） |

## 非评测内容（不入 evidence）

- 「支持视频翻配 30 多个语种」——**能力描述**（语种覆盖），非评测分。
- 「单次生成从 2 分钟扩展至 6 分钟」——**能力描述**（时长上限），非评测分。
- 「在 13 个高优语种上均有提升，在指令遵循与人声自然度上表现出稳定的增长趋势」——发布文未印出数值；数值由模型卡结构化 JSON 给出，已按逐语种建行。
- 「在视频翻配任务上，在翻译质量、音频质量、音画同步方面均表现出明显优势」——竞品分值由模型卡同表给出，按抽取口径只写入对应行 notes，不另建行。

## 限制

- 「可用率」「优良率」「CMOS」「翻配 MOS」均为**字节自建人评口径**，题集、样本量、评审人数与判分细则官方均未公开，**不可与其他厂商横比**。
- CMOS 系列是**相对上一代 Seed Audio 1.0 的偏好差值**，不是绝对质量分，只与同厂上一代可比。
- 视频翻配与音频分轨的竞品列分值（11Labs / Adobe / SAM Audio / FishAudio）按抽取口径记入对应行 notes，不另建独立行。
- 官方未披露评测用的 prompt、推理档位、temperature / top_p 与判分实现细节，账本 `protocol` 相关字段一律记 `null`。
- 模型卡 JSON 中的 `valueAxis` 区间（如时间戳面板的 65–95%）是绘图坐标范围，不是读数口径，读数一律取 `series.data` 原值。

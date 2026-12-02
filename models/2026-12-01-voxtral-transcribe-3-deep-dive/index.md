---
vendor: mistral
model: Voxtral Transcribe 3（深潜技术文）
release: voxtral-3
date: "2026-12-01"
source: https://mistral.ai/news/voxtral-transcribe-3-tech-deep-dive/
fetched_at: "2026-12-02"
---

# Voxtral Transcribe 3: Under the hood.（官方归档转录）

发布日期证据：官方页 JSON-LD `datePublished` = **2026-12-01T12:00:23.000Z**，页面印刷日期行「**December 1, 2026**」→ `release_date=2026-12-01`。

> **本档性质**：这是 **Voxtral 3 家族（2026-10-20 发布）的技术深潜文**，**不是新模型发布**。账本里 `mistral/voxtral-3` 的 18 条既有证据一条未改；本档只追加深潜文里**账本此前没有的拆分维度**（cpWER 逐语料、DER 逐语料、μ-Bench 逐语言）以及一条新的 Voxtral 离线基线读数。

来源：https://mistral.ai/news/voxtral-transcribe-3-tech-deep-dive/

## 可机读性说明（重要）

本篇共 11 个 `<figure>`，其中 **7 张是内嵌 SVG 图表，数值以 DOM 属性 `data-series` / `data-category` / `data-value` / `data-display` 逐条内嵌**（共 112 个 `chart-mark-group`），**可逐条机读，不是位图目测**。另有 1 张「Voxtral Transcribe 3 — multilingual FLEURS benchmark」为**不可机读**的 SVG（`<text>` 0 个，仅 6 个 `aria-label`），其逐语言读数无法提取，本批不建行。另有 2 张 DOM 表（语料构成表、EOT 阈值配置表）可逐格读取。

## 图表清单与读数

| # | 图 | 标题 | marks | 可机读 | 处置 |
|---|---|---|---:|---|---|
| 1 | 图 2 | FLEURS 45 Forced vs Inferred | 14 | 是 | 见下「FLEURS 45」 |
| 2 | 图 4 | Diarization（**DER**，绝对值） | 10 | 是 | 逐语料建行 |
| 3 | 图 5 | Diarization（**cpWER**，AISHELL-4 按 cpCER） | 24 | 是 | 逐语料建行 |
| 4 | 图 6 | Artificial Analysis Benchmark（WER 指数榜） | 37 | 是 | **不建行**（见「未建行项」） |
| 5 | 图 7 | Earnings-22（10 分钟片段）—— 上下文偏置 | 8 | 是 | 竞品列不建行（见「未建行项」） |
| 6 | 图 8 | μ-Bench: Previous Context（**UER**） | 10 | 是 | 逐语言建行 |
| 7 | 图 9 | FLEURS 35 | 9 | 是 | 仅新增 1 条 Voxtral 离线基线行 |

## 图 2 — FLEURS 45 Forced vs Inferred（macro-average WER，45 语种交集）

官方图注：「Macro-average WER over the intersection of 45 languages in the FLEURS benchmark supported by all seven models. WER is used for all languages except Japanese, Korean, Thai, and Chinese, which use CER. Lower is better. Forced = language specified; Inferred = language auto-detected.」

| Model | Forced | Inferred |
|---|---:|---:|
| Voxtral Small Transcribe 3 | 4.0% | 4.1% |
| Microsoft AI Transcribe 2 | 4.0% | 4.1% |
| Voxtral Mini Transcribe 3 | 4.5% | 4.6% |
| Gemini 3.5 Transcribe | 4.5% | 6.1% |
| Scribe v2 | 4.9% | 4.9% |
| GPT Transcribe | 5.6% | 6.3% |
| Whisper large-v3 | 14.9% | 16.0% |

## 图 4 — Diarization：DER 逐语料（绝对值，非增量）

官方图注：「Segments are absolute DER values, not increments. Axis starts at 15%, so bar length is not proportional to the error rate. Voxtral Small Transcribe 3 • Merged (max_gap=2.0) vs Raw」

| Corpus | Raw | Merged (max_gap=2.0) |
|---|---:|---:|
| AMI-IHM | 31.1% | 24.9% |
| AMI-SDM | 34.7% | 29.5% |
| Switchboard | 28.6% | 20.5% |
| Switchboard CallHome | 23.1% | 20.8% |
| AISHELL-4 | 21.6% | 20.7% |

## 图 5 — Diarization：cpWER 逐语料

官方图注：「† AISHELL-4 is scored by characters (cpCER). Lower is better.」

| Model | AMI-IHM | AMI-SDM | Switchboard | Switchboard CallHome | AISHELL-4† | Average |
|---|---:|---:|---:|---:|---:|---:|
| Voxtral Small Transcribe 3 | 20.8% | 26.0% | 6.6% | 12.3% | 26.4% | 18.4% |
| Pyannote Precision-3 | 19.1% | 23.4% | 11.8% | 13.7% | 27.1% | 19.0% |
| Microsoft AI Transcribe 2 | 18.1% | 31.8% | 8.6% | 10.7% | 32.4% | 20.3% |
| Scribe v2 | 27.0% | 37.4% | 9.1% | 10.8% | 30.7% | 23.0% |

官方语料表（同篇 DOM 表 1）：

| Corpus | Speaker Counts | Acoustic Conditions | Language |
|---|---|---|---|
| AMI-IHM | 3-4 | Headset Mics | English |
| AMI-SDM | 3-4 | Far-field | English |
| Switchboard | 2 | Telephone | English |
| Switchboard CallHome | 2 | Telephone | English |
| AISHELL-4 | 4-8 | Far-field | Mandarin Chinese |

## 图 8 — μ-Bench: Previous Context：UER 逐语言

官方正文：「Sierra's Mu-Bench is a transcription benchmark in which users interact with an AI banking agent. The user audio is recorded from users' own telephones… To illustrate the performance of previous utterances, we augment Mu-Bench to provide the agent question and previous turns as context to the user audio. Figure below shows the **Utterance Error Rate (UER) — defined as the percentage of utterance for which the semantic meaning is altered** — both with and without context. Providing previous utterances significantly improves the semantic accuracy of **Voxtral Small Transcribe 3** across languages, most notably in Turkish, Vietnamese and Chinese.」

官方图注：「Context = gold transcripts of the previous turns of the call. The utterance language is given in both runs. Scored with the μ-Bench scorer and prompts (**LLM-judged utterance errors; judge: GPT-4.1**). † Chinese is scored per character.」

| Language | Without context | With previous-utterance context |
|---|---:|---:|
| English (en-US) | 4.0% | 3.8% |
| Spanish (es-MX) | 12.1% | 11.4% |
| Turkish (tr-TR) | 19.1% | 14.1% |
| Vietnamese (vi-VN) | 26.5% | 18.8% |
| Chinese (zh-CN)† | 35.7% | 23.3% |

## 图 9 — FLEURS 35（macro-average WER，35 语种）

官方图注：「Macro-average WER over 35 languages from the FLEURS benchmark. WER is used for all languages except Japanese and Korean, which use CER. Lower is better. \*Voxtral Mini Transcribe 3 is an offline baseline. The remaining models are realtime.」

| Model | WER |
|---|---:|
| Voxtral Mini Transcribe 3\*（离线基线） | 4.0% |
| Gemini 3.5 Realtime Transcribe | 4.2% |
| Voxtral Mini Realtime 3 · 2400 ms | 5.7% |
| Microsoft AI Transcribe 2 Streaming | 5.8% |
| Voxtral Mini Realtime 3 · 960 ms | 6.0% |
| Voxtral Mini Realtime 3 · 480 ms | 6.4% |
| Voxtral Mini Realtime 3 · 240 ms | 7.4% |
| GPT Live Transcribe | 8.4% |
| Scribe v2 Realtime | 8.7% |

## 图 7 — Earnings-22 上下文偏置（Key-phrase recall）

官方正文：「With context, the KPR increases from 81.4 to 94.6%. We note that the ground-truth transcriptions in Earnings 22 are noisy… In the computation of the KPR, this leads to unavoidable false negatives in the denominator. This imposes an upper limit on KPR, such that a score of 100% is impossible.」官方图注：「Context = list of key phrases (names, companies, financial terms) plus distractors, given with the audio.」

| Model | With key-phrase context | Without context |
|---|---:|---:|
| Voxtral Small Transcribe 3 | 94.6% | 81.4% |
| Scribe v2 | 88.0% | 74.5% |
| Voxtral Mini Transcribe 2 | 87.3% | 80.9% |
| Gemini 3.5 Transcribe | 94.3% | 84.0% |

## 端到端轮次检测（EOT）阈值配置表（同篇 DOM 表 2）

| Setting | Default | What it does | Move it when |
|---|---|---|---|
| `start_threshold` | 0.5 | 判断用户是否开始/恢复说话的阈值 | 背景噪声导致轮次容易误触发时调高 |
| `eager_end_threshold` | 0.5 | 判断用户可能已停止说话（触发 eager end）的阈值 | eager end 触发过频时调低 |
| `end_threshold` | 0.33 | 判断用户已停止说话（结束轮次）的阈值 | 调低可减少打断用户，回复随之变晚 |
| `min_silence_ms` | 500 | 轮次可以结束前的最小静音时长 | 轮次过早结束时调大，回复随之变晚 |
| `end_timeout_ms` | 3000 | 轮次强制结束前的最大等待时长 | 调小可更严格地限制最长等待 |

> 该表是**产品配置默认值**，不是评测读数，不建行。

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| 图 6（Artificial Analysis WER 指数）全部 37 行 | 这是**第三方指数榜**（Artificial Analysis，as of 2026-10-20），账本里 Voxtral 的两行（Small 2.1、Mini 2.2）已在 2026-10-20 的发布文中收录；榜上多数条目（Fun-Realtime-ASR-preview、Solaria-3、Grok Voice Transcribe 2.0 等）不是本站已建档模型，本批不扩展第三方指数榜的竞品维度 |
| 图 7 的竞品列（Scribe v2 / Voxtral Mini Transcribe 2 / Gemini 3.5 Transcribe） | key-phrase recall 的**粒度账本已有**（带/不带上下文两行），本批只追加**账本此前没有的拆分维度**，不新增竞品维度 |
| 图 2 的竞品列（Microsoft AI Transcribe 2 / Gemini 3.5 Transcribe / Scribe v2 / GPT Transcribe / Whisper large-v3） | FLEURS 45 forced/inferred 粒度账本已有，同上不新增竞品维度 |
| 图 9 的竞品列（Gemini 3.5 Realtime / Microsoft AI Transcribe 2 Streaming / GPT Live Transcribe / Scribe v2 Realtime） | FLEURS 35 的实时窗口粒度账本已有；只追加 Voxtral 自身的**离线基线**读数 |
| 「Voxtral Transcribe 3 — multilingual FLEURS benchmark」图（逐语言热力图） | 该图为**不可机读 SVG**（`<text>` 0 个、无 `aria-label` 数值），逐语言读数无法提取 |
| EOT 阈值表（0.5 / 0.33 / 500 ms / 3000 ms） | **产品配置默认值**，非评测读数 |
| Earnings-22 真值「noisy」导致 KPR 存在上限 | 定性说明，无量化读数 |

## 归档文件

| 文件 | 说明 |
|---|---|
| `page.html` | 官方技术深潜文全文（7 张内嵌 SVG 图表含 112 个可机读 `chart-mark-group`、2 张 DOM 表、JSON-LD 日期） |

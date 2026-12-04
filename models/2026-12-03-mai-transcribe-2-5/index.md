---
vendor: microsoft
model: MAI Transcribe 2.5
release: mai-transcribe-2-5
date: 2026-12-03
source: https://microsoft.ai/news/mai-transcribe-2-5/
fetched_at: 2026-12-04
---

# MAI Transcribe 2.5（Microsoft，2026-12-03）

## 归档说明

- 发布文：`page.html` = https://microsoft.ai/news/mai-transcribe-2-5/（`<time datetime="2026-12-03T12:02:08-05:00">Dec 3, 2026</time>`，JSON-LD datePublished=2026-12-03T17:02:08+00:00）
- 6 个 `<block-widget>` 图表已从发布文 base64 模板解码为可读 HTML，落盘 `charts/`（01~06），其中 David AI 系列是真 `<table>`，可逐格核对
- 模型页：https://microsoft.ai/models/mai-transcribe-2-5/

## 规格与正文事实

| 项 | 值 |
| --- | --- |
| 定价 | $0.10 / 小时音频（非每百万 tokens，故账本 pricing 置 null） |
| 关键词 | 最多 10,000 |
| 语言 | 支持 65 种；FLEURS 覆盖 64 种 |
| 速度 | 1 小时音频 6 秒内处理完 |
| 准确率 | FLEURS 64 语种平均 WER 4.5%；WildASR 2.8%；Artificial Analysis 词错率指数 1.95% |
| 会议音频 | 复杂会议场景词错率降低 66% |
| 速度对比 | 比 Scribe v3 快 7.5×、比 GPT-Transcribe 快 8.7×、比 Gemini 3.5 Transcribe 快 3.7× |

## 评测数据转录（图表无障碍描述，官方 DOM 明文）

| 图表 | 说明 | 数值 |
| --- | --- | --- |
| block-widget 01 | Artificial Analysis：WER 指数 vs 速度因子（18 个转写模型） | MAI Transcribe 2.5 词错率指数 1.95%（并列最低）、速度因子 425.7（最高）；最优点象限（speed > 250 且 error < 2.25%）内仅 MAI Transcribe 2 与 2.5 |
| block-widget 02 | FLEURS 64 语种词错率 | MAI Transcribe 2.5 最低 4.5% |
| block-widget 03 | David AI 多语种榜：逐语种转写错误率 | MAI Transcribe 2.5 在 21 个语种上平均错误率最低（见下表） |
| block-widget 04 | David AI 榜：cpWER 与说话人分离误差率 | MAI Transcribe 2.5 在 cpWER 上领先，在 DER 上属最低一档（见下表） |
| block-widget 05 | 说话人分离误差率：2.5 vs 2（三个基准） | MAI Transcribe 2.5 在三个基准上均更低（数值在图表 JS 数据内，未逐格转录） |
| block-widget 06 | WildASR 词错率 | MAI Transcribe 2.5 最低 2.8% |

## 评测数据转录（DOM 表格，逐格）

### Table: transcription error rate by language on David AI’s multilingual leaderboard. MAI Transcribe 2.5 has the lowest average error rate across 21 languages.

来源文件：`charts/03_davidai-multilingual-wer-table.html`

| Model | Avg. rank | Mean | AR | BN | DE | EN | ES | FR | HI | ID | IT | JA | KO | MR | PT | RU | TA | TE | TH | TL | TR | VI | ZH |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  | WER | WER | WER | WER | WER | WER | WER | WER | WER | CER | CER | WER | WER | WER | WER | WER | CER | WER | WER | WER | CER |
| MAI Transcribe 2.5 | 1.05 | 7.45 | 7.58 | 13.70 | 4.64 | 3.01 | 3.59 | 5.21 | 5.32 | 7.30 | 5.28 | 4.55 | 2.95 | 8.58 | 5.04 | 6.87 | 22.62 | 22.93 | 4.19 | 9.47 | 5.02 | 5.31 | 3.20 |
| MAI Transcribe 2 | 2.38 | 9.50 | 9.59 | 15.99 | 6.39 | 4.20 | 4.92 | 7.25 | 8.76 | 8.91 | 7.09 | 5.64 | 4.10 | 11.63 | 6.07 | 8.09 | 25.62 | 28.83 | 5.33 | 12.52 | 6.95 | 7.02 | 4.60 |
| Scribe v3 | 5.67 | 14.02 | 22.65 | 18.82 | 7.68 | 3.22 | 5.08 | 12.28 | 15.60 | 15.47 | 9.92 | 6.53 | 5.11 | 21.55 | 8.26 | 16.59 | 35.73 | 44.53 | 7.04 | 14.72 | 10.76 | 8.37 | 4.59 |
| Scribe v2 | 6.05 | 14.26 | 19.23 | 19.80 | 7.44 | 2.75 | 5.22 | 12.61 | 17.85 | 14.98 | 9.85 | 7.01 | 6.19 | 22.13 | 8.27 | 15.94 | 40.93 | 44.27 | 7.23 | 16.74 | 7.27 | 9.34 | 4.36 |
| Nemotron 3.5 Transcribe | 6.95 | 14.72 | 15.58 | 22.56 | 8.59 | 4.93 | 5.39 | 12.35 | 11.17 | 18.06 | 9.18 | 7.33 | 5.04 | 19.76 | 8.78 | 12.88 | 39.23 | 35.32 | 7.69 | 30.18 | 13.03 | 15.30 | 6.84 |
| Grok Voice Transcribe 2.0 | 8.19 | 9.36 | 16.21 | — not supported | 7.99 | 3.91 | 5.66 | 11.20 | 11.15 | 11.32 | 10.45 | 6.48 | 4.43 | — not supported | 8.07 | 10.34 | — not supported | — not supported | 7.03 | 15.73 | 14.35 | 9.05 | 5.72 |
| Azure LLM Speech | 8.52 | 14.72 | 18.72 | — not supported | 9.01 | 4.20 | 8.27 | 15.71 | 13.10 | 14.60 | 10.66 | 8.69 | 5.81 | 19.60 | 8.34 | 14.26 | 43.34 | 39.20 | 11.62 | 16.06 | 12.99 | 11.74 | 8.58 |
| Gemini 3.5 Transcribe | 8.71 | 13.76 | 23.40 | 18.34 | 10.95 | 4.81 | 7.16 | 13.19 | 15.71 | 14.33 | 11.16 | 7.55 | 5.77 | 18.20 | 8.78 | 14.28 | — not supported | 37.97 | 10.06 | 17.90 | 14.82 | 11.11 | 9.70 |
| Muse Voice Transcribe 1.0 | 10.10 | 15.42 | 20.55 | 17.06 | 14.26 | 5.87 | 10.43 | 18.09 | 11.63 | 15.32 | 12.94 | 7.59 | 5.81 | 19.61 | 12.39 | — not supported | 32.70 | 46.66 | 8.86 | 17.25 | 14.49 | 11.51 | 5.38 |
| Voxtral Small Transcribe 3.0 | 10.52 | 26.08 | 26.35 | 66.79 | 9.88 | 3.70 | 7.86 | 14.34 | 89.09 | 17.84 | 10.94 | 9.78 | 7.08 | 35.55 | 11.51 | 14.08 | 29.97 | 35.31 | 10.89 | 75.93 | 48.60 | 14.17 | 7.93 |
| GPT-Transcribe | 10.52 | 16.16 | 22.20 | 24.23 | 13.90 | 5.79 | 10.06 | 15.82 | 13.22 | 15.79 | 12.78 | 8.10 | 6.98 | 20.97 | 11.22 | 15.65 | 33.25 | 39.41 | 10.40 | 20.79 | 16.97 | 14.14 | 7.79 |

### Table with two tabs: cpWER and diarization error rate by language on David AI’s leaderboard. MAI Transcribe 2.5 leads on cpWER and is among the lowest on diarization error rate.

来源文件：`charts/04_davidai-cpwer-and-der-tables.html`

| Model | Mean cpWER (%) |
| --- | --- |
| MAI Transcribe 2.5 | 9.60 |
| MAI Transcribe 2 | 11.60 |
| Scribe v2 | 22.14 |
| Nemotron 3.5 Transcribe | 23.02 |
| Scribe v3 | 23.18 |
| Muse Voice Transcribe 1.0 | 23.60 |
| Grok Voice Transcribe 2.0 | 25.15 |
| Gemini 3.5 Transcribe | 26.01 |
| Voxtral Mini Transcribe 3.0 | 27.06 |
| Voxtral Small Transcribe 3.0 | 27.70 |
| Azure LLM Speech | 28.39 |
| Voxtral Mini Transcribe 2.0 | 30.03 |
| AssemblyAI STT 3.7 | 30.73 |
| Reson8 Rumble-2 | 36.72 |
| gpt-4o-transcribe-diarize | 42.26 |

### Table with two tabs: cpWER and diarization error rate by language on David AI’s leaderboard. MAI Transcribe 2.5 leads on cpWER and is among the lowest on diarization error rate.

来源文件：`charts/04_davidai-cpwer-and-der-tables.html`

| Model | Avg. rank | Overall | AR | BN | DE | EN | ES | FR | HI | ID | IT | JA | KO | MR | PT | RU | TA | TE | TH | TL | TR | VI | ZH |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Nemotron 3.5 Transcribe | 2.00 | 18.45 | 17.43 | 15.48 | 14.60 | 16.59 | 17.84 | 18.13 | 17.29 | 21.18 | 21.95 | 22.20 | 19.35 | 18.33 | 15.76 | 17.17 | 14.86 | 17.53 | 12.08 | 21.76 | 17.83 | 29.06 | 22.89 |
| Nemotron 3 Diarization | 2.43 | 18.38 | 17.44 | 15.53 | 14.62 | 16.54 | 17.87 | 18.16 | 17.32 | 21.19 | 21.94 | 22.20 | 19.32 | 18.40 | 15.75 | 17.21 | 14.88 | 17.10 | 12.30 | 21.76 | 17.85 | 27.35 | 23.02 |
| MAI Transcribe 2.5 | 4.62 | 21.23 | 20.94 | 18.81 | 18.99 | 20.41 | 22.02 | 21.38 | 19.73 | 24.28 | 22.34 | 24.61 | 25.27 | 19.96 | 21.15 | 22.55 | 19.10 | 22.18 | 18.05 | 21.95 | 19.75 | 23.32 | 19.64 |
| Scribe v2 | 5.81 | 23.37 | 20.72 | 23.31 | 20.65 | 20.82 | 20.07 | 23.31 | 23.96 | 25.25 | 20.13 | 36.04 | 33.05 | 20.83 | 20.39 | 20.79 | 18.90 | 22.26 | 26.32 | 21.40 | 18.66 | 23.32 | 29.37 |
| Scribe v3 | 5.95 | 23.39 | 21.71 | 22.93 | 20.88 | 20.67 | 20.15 | 23.71 | 23.07 | 23.78 | 20.47 | 34.88 | 33.24 | 20.83 | 20.67 | 20.93 | 18.43 | 23.92 | 26.13 | 20.99 | 19.22 | 23.04 | 30.38 |
| MAI Transcribe 2 | 6.38 | 22.85 | 20.81 | 20.06 | 20.93 | 22.41 | 22.05 | 22.97 | 20.11 | 24.39 | 20.49 | 31.36 | 29.50 | 21.09 | 22.22 | 22.41 | 17.38 | 23.15 | 27.37 | 22.06 | 20.64 | 23.69 | 23.90 |
| Grok Voice Transcribe 2.0 | 9.67 | 24.69 | 21.52 | — not supported | 23.12 | 22.25 | 20.60 | 25.26 | 18.79 | 23.60 | 19.74 | 47.49 | 29.56 | — not supported | 24.20 | 22.01 | — not supported | — not supported | 36.65 | 19.87 | 19.83 | 22.44 | 19.56 |
| Gemini 3.5 Transcribe | 12.48 | 28.76 | 29.24 | 25.13 | 27.49 | 26.99 | 30.59 | 30.80 | 29.21 | 29.40 | 23.90 | 36.40 | 33.89 | 26.39 | 23.24 | 26.00 | — not supported | 26.80 | 29.23 | 30.51 | 24.90 | 32.93 | 32.29 |
| Voxtral Mini Transcribe 3.0 | 13.43 | 30.73 | 32.33 | 26.01 | 28.56 | 30.68 | 30.88 | 31.12 | 31.54 | 32.24 | 28.85 | 41.40 | 37.37 | 28.16 | 28.84 | 29.73 | 22.33 | 28.40 | 32.86 | 30.17 | 26.26 | 32.50 | 34.84 |
| Azure LLM Speech | 13.57 | 30.95 | 28.28 | — not supported | 27.65 | 28.40 | 29.43 | 28.39 | 27.02 | 32.48 | 30.04 | 40.50 | 39.54 | 31.82 | 31.70 | 31.61 | 27.43 | 33.93 | 31.22 | 28.25 | 25.57 | 32.35 | 32.51 |
| Voxtral Small Transcribe 3.0 | 14.00 | 30.91 | 33.81 | 25.54 | 28.82 | 31.00 | 31.15 | 31.48 | 31.81 | 32.61 | 29.65 | 40.98 | 37.49 | 27.72 | 28.93 | 30.00 | 22.50 | 28.23 | 31.05 | 30.26 | 26.18 | 32.68 | 37.53 |
| Muse Voice Transcribe 1.0 | 17.10 | 35.91 | 32.89 | 29.28 | 34.92 | 38.42 | 38.26 | 38.72 | 32.74 | 37.77 | 34.46 | 41.32 | 42.08 | 33.92 | 38.53 | — not supported | 28.94 | 33.59 | 33.08 | 39.15 | 32.42 | 41.35 | 36.94 |
| AssemblyAI STT 3.7 | 17.43 | 36.37 | 33.88 | — not supported | 28.33 | 26.23 | 26.60 | 28.73 | 60.88 | — not supported | 25.15 | 42.22 | 41.46 | 52.56 | 31.24 | 37.14 | — not supported | — not supported | — not supported | — not supported | 32.53 | 40.94 | 35.48 |
| Reson8 Rumble-2 | 17.48 | 39.79 | 38.64 | 51.30 | 32.49 | 35.89 | 37.11 | 36.61 | 51.43 | 37.41 | 35.90 | 41.36 | 40.00 | 49.71 | 36.18 | 36.26 | 50.28 | — not supported | 39.54 | 37.23 | 30.20 | 40.34 | 36.37 |
| gpt-4o-transcribe-diarize | 18.14 | 37.55 | 32.80 | 31.47 | 37.93 | 39.79 | 39.59 | 38.99 | 33.95 | 40.20 | 35.40 | 43.90 | 42.64 | 34.79 | 40.54 | 40.28 | 30.55 | 37.55 | 37.55 | 39.98 | 32.82 | 41.11 | 37.35 |
| Voxtral Mini Transcribe 2.0 | 18.14 | 33.14 | 37.91 | — not supported | 28.88 | 31.20 | 31.63 | 31.91 | 33.08 | — not supported | 31.49 | 41.39 | 37.28 | — not supported | 29.63 | 30.17 | — not supported | — not supported | — not supported | — not supported | — not supported | — not supported | 32.28 |


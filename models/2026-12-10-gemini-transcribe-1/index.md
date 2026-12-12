---
vendor: google
model: Gemini Transcribe Live 1 / Gemini Transcribe 1
release: gemini-transcribe-1-and-live-1
date: 2026-12-10
source: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/
fetched_at: 2026-12-11
---

# Gemini Transcribe Live 1 与 Gemini Transcribe 1（2026-12-10）

> 发布文发布日期证据：页面正文印刷日期 `Dec 10, 2026`；Google 官方 RSS `https://blog.google/rss/` 中该条 `<pubDate>Thu, 10 Dec 2026 17:00:00 +0000</pubDate>`；DeepMind 官方 RSS 同步收录 `Thu, 10 Dec 2026 17:06:40 +0000`。三者一致。
> 抓取方式：原始 HTTP GET（页面服务端渲染，正文与明文数字直接可读，无需 JS 渲染）。本转录表**只收录正文散文中出现的明文数字**，未对任何位图做视觉转写。

## 官方定位（原文要点）

- 官方原文：「We're launching Gemini Transcribe Live 1 and Gemini Transcribe 1, our latest speech-to-text models built for real-time streaming and long-form batch audio.」
- 官方原文：「these are our first Gemini Audio models to use a new naming system, marking a new era of audio models」
- 官方原文：「Gemini Transcribe Live 1: Built for real-time streaming cascaded voice agents and live phone calls (8kHz telephony), and stronger recognition for short, noisy spoken replies and alphanumerics.」
- 官方原文：「Gemini Transcribe 1: Built for batch transcription on audio up to 8 hours long, offering word-level timestamps and recognition of up to 8 speakers on recordings under 15 minutes.」
- 官方原文：「let you add up to 1,000 custom terms to capture specialized vocabulary correctly」
- 官方原文：「Developers and businesses can access both new audio models today in Google AI Studio and Gemini.」

## 评测数据转录表（只转录正文明文数字）

| 评测 | 分数 | 备注 |
|---|---|---|
| Artificial Analysis — 流式 WER（Gemini Transcribe Live 1） | 2.6% | 官方正文明文；同时给出总体排名「#3 overall」。第三方榜（Artificial Analysis）成绩。原文未给语料集构成与聚合方式。 |
| Artificial Analysis — 非流式 WER（Gemini Transcribe 1） | 2.2% | 官方正文明文；原文括注「down from 2.6%」，指上一代 Gemini 3.5 Transcribe 的非流式 WER 为 2.6%（该对照值仅记 notes，不另建行）。第三方榜成绩。 |
| Voice Arena — 流式 WER 与实体准确率排名（Gemini Transcribe Live 1） | #1（两项并列第一） | 官方正文明文名次；原文另称其预录档「#3 for pre-recorded audio」但未给预录绝对 WER，故本批不另建行，记入 notes。第三方榜成绩。 |
| FLEURS — 低错率语言数（Gemini Transcribe Live 1） | 25 种主要语言中 19 种 WER/CER 低于 5% | 官方正文明文；该句同时覆盖两个模型，本行只登 Live 1 一侧。原文写「WER/CER」并列，与 FLEURS 实体自身的纯 CER 口径不完全可比。 |
| FLEURS — 低错率语言数（Gemini Transcribe 1） | 25 种主要语言中 19 种 WER/CER 低于 5% | 官方正文明文；本行只登 Transcribe 1 一侧。原文未给各语言明细。 |

## 未转录 / 未收录项（按纪律挂起）

- **Simple Voice Queries（SVQ）流式基准**：官方原文只作定性表述「On the Simple Voice Queries (SVQ) streaming benchmark across 12 locales, it leads across competitors」，无任何绝对数值 → 不建行。
- **Voice Arena 预录档「#3」**：缺绝对 WER，且与流式档为不同口径 → 记入流式行 notes，不另建行。
- **「processing pre-recorded audio ~30% faster than Gemini 3.5 Transcribe」**：相对速度陈述，非绝对分数，且对照模型不属本 release → 只记 notes，不建行。
- **七种口音的 Voice Arena 表现**：原文称「achieves top performance in WER and entity accuracy across all seven evaluated accents」，未给逐口音数值 → 不建行。
- **页内图表位图**：未做任何视觉转写，数值一律不读图。

## 规格边界

官方页面**未印**参数量、上下文窗口长度与定价 → 账本对应字段一律记 `null`。
官方页面**未披露** WER 的语料集构成、音频时长分布、聚合方式，以及 Voice Arena 的参赛模型集合 → 协议字段全部记 `null`。

## 对照参考

上一代模型：Gemini 3.5 Transcribe Live / Gemini 3.5 Transcribe（仅在正文对照语境中被提及，未建档）。

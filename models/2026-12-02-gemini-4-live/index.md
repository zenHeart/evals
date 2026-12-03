---
vendor: google
model: Gemini 4 Live / Gemini 4 Live Translate
release: gemini-4-live
date: "2026-12-02"
source: https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/
fetched_at: "2026-12-03"
---

# Gemini 4 Live / Gemini 4 Live Translate（官方归档转录）

发布日期证据（三源互证）：官方发布页 JSON-LD `datePublished` = **2026-12-02T17:00:00+00:00**、`dateModified` = 2026-12-02T18:29:42.507842+00:00；页面印刷日期行「**Dec 02, 2026**」；Google AI Studio 官方 API changelog 有「## December 2, 2026 — **Gemini 4 Live (`gemini-4-live`)**: Released on the Gemini Live API」。

> 深 mind RSS 对同一条目给出的 `pubDate` 是 2026-11-18 21:35:43 UTC（与 Gemini 4 Neon 同一秒），属 RSS 时间戳异常，**不采信**；以页面 JSON-LD + 页面印刷日 + 官方 API changelog 三源互证取 2026-12-02。

来源：https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/
（`https://deepmind.google/blog/introducing-gemini-4-live-and-gemini-4-live-translate/` 301 至同一篇 blog.google 文章，归档只保留一份 HTML）

官方方法论 PDF：
- Gemini 4 Live：https://deepmind.google/models/evals-methodology/gemini-4-live/
- Gemini 4 Live Translate：https://deepmind.google/models/evals-methodology/gemini-4-live-translate/

官方规格页：
- https://ai.google.dev/gemini-api/docs/models/gemini-4-live
- https://ai.google.dev/gemini-api/docs/models/gemini-4-live-translate

## 官方定位

Google DeepMind 同日发布两个 Live API 模型：

| 模型 | model code | 定位 | 输入 | 输出 | token 上限（输入 / 输出） |
|---|---|---|---|---|---|
| Gemini 4 Live | `gemini-4-live` | 低延迟实时语音对话 + 主动视频（proactive video） | 文本 / 图像 / 音频 / 视频 | 文本 + 音频 | **131,072 / 65,536** |
| Gemini 4 Live Translate | `gemini-4-live-translate` | 实时语音到语音翻译 | 音频 | 音频 + 文本 | **16,384 / 32,768** |

- `gemini-4-live` **同时取代** `gemini-3-8-live` 与 `gemini-3-8-live-extended-thinking`（单一端点，token 价不变，付费档 TPM 上限提高）。
- `thinking_level` 可配（`MINIMAL` / `LOW` / `MEDIUM` / `HIGH`）；官方明确 **`thinking_budget` 与 `XHIGH` 不支持**。省略 `thinking_level` 或设 `MINIMAL` 即为快速默认模式。
- 支持能力：Live API、Function calling、Grounding with Google Search、Thinking（可配）；**不支持**：Code execution、File search、Image generation、Structured outputs、Batch API、Flex inference、Priority inference、Grounding with Google Maps。
- 覆盖 **70+ 语言**、**2,000+ 预设音色**（`GET /v1beta/voices?type=prebuilt`），支持音色复刻（Tier 3 项目）。
- Gemini 4 Live Translate 覆盖 **70+ 语言 / 4,900+ 语言对**，初等等待时间降到 2 秒以内（官方称相比 Gemini 3.5 Live Translate 近乎减半）。

## 官方定价（每百万 token，美元）

| 模型 | 档位 | 输入 | 输出 |
|---|---|---|---|
| Gemini 4 Live | Free Tier | 免费 | 免费 |
| Gemini 4 Live | Paid | 文本 **$0.75** / 音频 **$3.00**（或 $0.005/min）/ 图像·视频 **$1.00**（或 $0.002/min） | 文本 **$4.50** / 音频 **$12.00**（或 $0.018/min） |
| Gemini 4 Live Translate | Free Tier | 免费 | 免费 |
| Gemini 4 Live Translate | Paid | 音频 **$3.50**（或 $0.0053/min） | 音频 **$21.00**（或 $0.0315/min） |

Grounding with Google Search：每月 5,000 次免费搜索请求（Gemini 3 及更新型号共享），此后 $14 / 1,000 次（每天上限 1,500 次）。

## 官方明示的评测协议

来源为两份官方方法论 PDF（`evals-methodology-gemini-4-live.pdf` 第 2 页、`evals-methodology-gemini-4-live-translate.pdf` 第 2–3 页）。

### Gemini 4 Live

| 项 | 官方口径 |
|---|---|
| 检查点 | production checkpoints（生产检查点） |
| 采样 | default sampling settings（官方默认采样设置） |
| 生成次数 | single-attempt generation（**pass@1**，单次尝试） |
| 评测范围 | 声学质量、指令遵循、延迟、多语言广度；受控听者面板与盲测比较竞技场 |
| 基准 1 | **Artificial Analysis Evaluations**：衡量语音到语音模型的推理质量、对话动态、生成时间与价格 |
| 基准 2 | **OmniInteract**：衡量用户—智能体对话中的视频主动性；在 production API 上按论文协议与官方评分流程评测，竞品分取自 OmniInteract 原论文 |
| 基准 3 | **ProactiveVideoQA**：衡量多领域的主动视频理解；评测 WEB 与 EGO 子集（占全集 **82.7%** 的 turns），其余子集因合规限制省略；文本提示合成音频以模拟视听流输入，跑在 production API 上，竞品分取各自博客 |

### Gemini 4 Live Translate

| 项 | 官方口径 |
|---|---|
| 实现 | 开源基准的**内部实现**（internal implementations），输出由 Gemini Live API 生成 |
| 对照组 | 上一代 Gemini 3.5 Live Translate + 三个竞品实时翻译模型：OpenAI GPT Realtime Translate、GPT Live 1、Qwen 3.8 LiveTranslate |
| 样本量 | 每个模型 **1,500 段语音**，来自 FLORAS（Chen et al., 2024）、ACL 60/60（Salesky et al., 2023）、MCIF（Papi et al., 2026） |
| 语言对 | **12 组**：英→阿、 英→捷、 英→印地、 英→日、 英→韩、 英→葡、中→英、法→英、德→英、印尼→英、俄→英、西→英 |
| 三个维度 | 翻译质量（Translation Quality）、语音质量（Voice Quality）、流式延迟（Streaming Latency） |
| 翻译质量 | **S2S AutoMQM** —— 基于错误的自动指标，识别并归类翻译错误给出细粒度质量分 |
| 语音质量 | **UTMOSv2 MOS**（↑ 声学自然度）、**WavLM Similarity**（↑ 与源语音的说话人相似度）、**WavLM Consistency**（↑ 相邻分块间平均说话人相似度，用于检测声音漂移） |
| 流式延迟 | **Start offset**（↓，输入语音起始到输出语音起始的时间，标准 VAD 测得）、**Word-level latency**（↓，源词结束到对应译词开始的平均时间，用 **S2S ASR-StreamYAAL** 测） |

## 官方读数（正文明文，可机读）

| 模型 | 评测 | 官方明文值 | 口径 |
|---|---|---|---|
| Gemini 4 Live | Tau Voice v2 | **79.6%** | high thinking 档 |
| Gemini 3.8 Live（上一代对照） | Tau Voice v2 | **65.1%** | 同句明文对照 |
| Gemini 4 Live | Time to First Audio | **0.39 秒** | 官方称比 Gemini 3.8 Live 快「more than 3x」 |
| Gemini 4 Live Translate | 初始翻译等待时间 | 「over three seconds → under two seconds」 | 区间表述，无单值 |

> Tau Voice v2 的图注写明「**AA reported**」（Artificial Analysis 报出），正文的 79.6% 与该图一致；方法论 PDF 把 Tau Voice 归在「Artificial Analysis Evaluations」条目下。

## 官方评测图（位图，逐格视觉转写值只进 notes，不翻 verified）

| 图 | 官方读数（视觉转写） | 备注 |
|---|---|---|
| `images/tau-voice-v2-accuracy.webp` | Tau Voice V2 Accuracy：Gemini 4 Live (High) **79.6**｜Phonic 11 (High) 87.1｜Phonic 1 (High) 85.6｜GPT-Live-1 Astra (Med) 80.4｜GPT-Live-1 Sol (Low) 74.7｜Grok Voice 3.0 66.9｜Gemini 3.8 Live Extended Thinking (High) 65.1 | 「AA reported · Higher is better」；与正文 79.6 / 65.1 一致 |
| `images/aa-time-to-first-audio.webp` | AA Time to First Audio（Seconds on Big Bench Audio · Lower is better）：Gemini 4 Live (High) **0.39**｜Raon Speech Chat (Krafton) 0.04｜Deepslate Opal 0.44｜Eleven Realtime v1 Max 0.57｜Phonic 1 0.61｜Eleven Realtime v1 Mini 0.62｜Gemini 2.5 Flash Dialog 0.63｜Qwen3.5 Omni Flash 0.79｜GPT Realtime Mini (Oct'25) 0.81｜Grok Voice 3.0 0.81｜Gemini 3.1 Flash Live 0.96｜Gemini 3.8 Live 1.18｜GPT-Real time-21 1.21｜GPT-Live-1-Sol 1.24｜GPT-Live-1-Astra 1.34｜Gemini 3.8 Live Extended Thinking 1.35 | 延迟读数 |
| `images/aa-speech-reasoning-vs-speed.webp` | AA Speech Reasoning vs. Speed（Big Bench Audio accuracy · Left is faster）：Gemini 4 Live (High) 约 **98.5%**（散点约 0.39 秒）｜Phonic 1 约 99%｜Eleven v1 Max 约 99%｜Grok 3.0 约 99%｜DeepSlate Opal 约 85%｜GPT-RT-21 约 97%｜Gemini Live 3.8 约 92%｜Gemini 3.8 Live Extended Thinking 约 97%｜OAI Astra 约 91%｜OAI Sol 约 89%｜Gemini 3.1 Flash Live (Minimal) 约 71%｜Gemini 2.5 Flash 约 69% | 散点图无数值标签，读数为目测估算 |
| `images/omni-interact.webp` | OmniInteract（Streaming audio-visual interaction across 250 videos，1Q1A + 1QnA，纵轴 Global IA-QTF1）：Gemini 4 Live (High, Google DeepMind) **0.620**｜MiniCPM-o 4.5 (OpenBMB) 0.368｜AURA (CUHK MMLab) 0.363｜Qwen3.5-Omni Flash RT (Alibaba) 0.323 | 竞品分取自 OmniInteract 原论文 |
| `images/proactive-video-qa.webp` | ProactiveVideoQA（Real-time proactive video question answering，纵轴 PAUC@0.5）：Gemini 4 Live (High, Google DeepMind) **49.8**｜TML-Interaction-Small (Thinking Machines) 33.5｜Higgs Realtime Duplex (Boson AI) 31.9 | 竞品分取自各自博客 |
| `images/translate-overall-metrics.webp` | 翻译三维总表：S2S AutoMQM Gemini 4 Live Translate **0.64**（Gemini 3.5 Live Translate 0.54｜Qwen 3.8 LiveTranslate 0.66｜OpenAI GPT-Live-1 0.63｜OpenAI GPT-Realtime-Translate 0.53）；UTMOSv2 **3.08**（2.93｜3.23｜2.88｜2.72）；WavLM Similarity **0.24**（0.20｜0.03｜0.06｜0.12）；WavLM Consistency **0.70**（0.70｜0.70｜0.58｜0.49）；Start Offset (s) **1.83**（3.20｜3.41｜6.23｜2.72）；S2S YAAL (s) **4.81**（4.00｜6.96｜7.24｜4.43） | 表内加粗标出各列最优 |
| `images/translate-quality-vs-start-offset.webp` | 翻译质量 vs 初始等待时间（Pareto）：Gemini 4 Live Translate (1.83s, 0.64)｜Qwen 3.8 LiveTranslate (3.41s, 0.66)｜Gemini 3.5 Live Translate (3.20s, 0.54)｜OpenAI GPT-Realtime-Translate (2.72s, 0.53)｜OpenAI GPT-Live-1 (6.23s, 0.63) | 与上表同源数值 |
| `images/translate-quality-vs-streaming-lag.webp` | 翻译质量 vs 持续流式滞后（Pareto），数值同上一张表 | 与上表同源数值 |

## 未建行项与理由

| 官方数值 | 不建行的理由 |
|---|---|
| Time to First Audio 0.39 秒、初始翻译等待时间「>3s → <2s」 | 延迟 / 成本类读数，不是基准得分；按口径并入 release notes 与 `bigbench-audio` 行的 notes，不单列基准行 |
| AA Speech Reasoning vs. Speed 散点图 | 散点图无数值标签，自家读数只能目测估算（约 98.5%），不可机读；仅作 `bigbench-audio` 的 pending 行存在，视觉估读写进 notes |
| 「more than 3x faster」「70+ languages」「2,000+ voices」「1,500 segments / 12 language pairs」「4,900+ language pairs」「82.7% of turns」 | 相对论断或规模描述，不是基准绝对分 |
| Gemini 4 Live Translate 的 12 组语言对逐对明细 | 官方只给汇总表，未给逐对数值 |
| 竞品列（Phonic 11 / Phonic 1 / GPT-Live-1 Astra / GPT-Live-1 Sol / Grok Voice 3.0 / MiniCPM-o 4.5 / AURA / Qwen3.5-Omni Flash RT / TML-Interaction-Small / Higgs Realtime Duplex / Qwen 3.8 LiveTranslate / GPT-Realtime-Translate / GPT-Live-1） | 官方未把它们作为独立模型发布，账本只收自家模型列；竞品数值只写进同图自家行的 notes |
| 方法论 PDF 第 3–6 页的结果图 | 位图，与发布文中的图同源，不重复建行 |

## 归档文件

| 文件 | 说明 |
|---|---|
| `page.html` | 官方发布文全文（blog.google 规范页，含 JSON-LD 日期与性能段落） |
| `evals-methodology-gemini-4-live.pdf` | Gemini 4 Live 官方方法论 PDF（6 页，文本层可读） |
| `evals-methodology-gemini-4-live-translate.pdf` | Gemini 4 Live Translate 官方方法论 PDF（文本层可读） |
| `model-spec-gemini-4-live.html` | AI Studio 官方模型规格页（token 上限、能力徽章、定价） |
| `model-spec-gemini-4-live-translate.html` | AI Studio 官方模型规格页（token 上限、能力徽章、定价） |
| `images/*.webp` | 8 张官方评测位图（AA 三张、Tau Voice、翻译总表与两张 Pareto、OmniInteract、ProactiveVideoQA） |

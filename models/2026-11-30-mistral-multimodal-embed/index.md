---
vendor: mistral
model: Mistral Multimodal Embed (Clipstral)
release: mistral-multimodal-embed
date: 2026-11-30
source: https://mistral.ai/news/mistral-multimodal-embed/
fetched_at: 2026-12-01
---

# Mistral Multimodal Embed（Clipstral）官方发布归档

发布日期证据：官方发布页本身不印日期（`dateModified` 是全站重建戳），日期取自 **Mistral 官方 RSS** 同条目 `pubDate` = `Mon, 30 Nov 2026 12:00:18 GMT`，并与官方 HF 模型卡仓创建日（2026-11-18）、官方 GitHub 仓互相印证。

- 发布文：https://mistral.ai/news/mistral-multimodal-embed/
- 官方模型卡：https://huggingface.co/mistralai/Mistral-Multimodal-Embed-1B
- 官方代码仓：https://github.com/mistralai/mistral-multimodal-embed
- 技术报告：https://www.alphaxiv.org/abs/2611.clipstral-mistral-multimodal-embed-1b
- 归档：`page.html` = 官方发布页（服务端渲染，含 20 张内联图表）、`model-card.html` = 官方 HF 模型卡、`images/chart-01.svg` ~ `images/chart-20.svg` = 页面内联图表 SVG 原样导出

## 读数来源口径（本档关键）

官方发布页把 **20 张评测图表以内联 SVG + DOM 数据属性**渲染在 HTML 里：

```
<div data-chart-canvas>
  <svg class="chart-svg">
    <g data-marks>
      <g class="chart-mark-group" data-series="Clipstral" data-value="80.23" data-display="80.2%"> …
```

数值本身就在 DOM 的 `data-value` / `data-display` 属性里，**不是位图目测**。因此本档 16 条 evidence 全部按「DOM 机读行」记为 verified 精确值。

## 模型规格（官方 DOM 表逐行转录）

| 项目 | 值 |
|---|---|
| Type | Image–video–text dual encoder (contrastive embedding model) |
| Parameters | 1.24B (vision 409M, video encoder 50M, text 783M) |
| Embedding size | 1024 |
| Inputs | Images at native resolution and aspect ratio; video clips (16 frames); text of any length in many languages |
| Tasks | Text-to-image/video retrieval and the reverse, zero-shot classification, deduplication and curation |
| Deployment | Open weights, on-premise or VPC |
| Licence | Apache 2.0 |

文本编码器使用 131k 词表多语 tokenizer，无固定上下文长度（官方模型卡）。

## 评测协议（官方模型卡原文口径）

> We compared Clipstral with 13 open-weight encoders up to 4B parameters, plus Qwen3-VL-Embedding-8B as a larger reference, under one zero-shot protocol: **37 benchmarks (6 image retrieval, 18 image classification, 5 video retrieval, 8 video classification)**, each model evaluated at **224, 336, 672 and 1036 px with three input transforms**, keeping its **best score per dataset** (best over resolutions and transforms). Retrieval is **recall at rank 1 (R@1), averaged over both directions**; classification is **top-1 accuracy**.

发布文同一口径写作「we compare Clipstral with **14** open-weight encoders」——模型卡写法是「13 个 ≤4B 模型 + Qwen3-VL-Embedding-8B 作为更大参照」，两处计数方式不同，非数值冲突。

## 评测数据转录表（20 张图表全量）

### 图表 #1 — Image retrieval

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 80.2% | **本档读数** |
| Qwen3-VL-Emb-2B · 2.13B | 77.5% | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B · 2.13B | 74.4% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 75.8% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 73.8% | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H · 1.37B | 75.6% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG · 3.63B | 75.5% | 同图竞品列（记入对应行 notes） |

### 图表 #2 — Image classification

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 79.2% | **本档读数** |
| PE-Core-G · 2.42B | 81.6% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG · 3.63B | 79.1% | 同图竞品列（记入对应行 notes） |
| PE-Core-L · 0.67B | 78.8% | 同图竞品列（记入对应行 notes） |
| SigLIP2-g · 1.87B | 78.4% | 同图竞品列（记入对应行 notes） |

### 图表 #3 — Video retrieval

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 64.0% | **本档读数** |
| Qwen3-VL-Emb-2B · 2.13B | 61.9% | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B · 2.13B | 61.2% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 61.0% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 59.4% | 同图竞品列（记入对应行 notes） |
| PE-Core-G · 2.42B | 60.9% | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L · 0.58B | 58.5% | 同图竞品列（记入对应行 notes） |

### 图表 #4 — Video classification

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 57.0% | **本档读数** |
| Qwen3-VL-Emb-2B · 2.13B | 57.8% | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B · 2.13B | 54.7% | 同图竞品列（记入对应行 notes） |
| PE-Core-G · 2.42B | 55.1% | 同图竞品列（记入对应行 notes） |
| PE-Core-L · 0.67B | 52.5% | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L · 0.58B | 51.5% | 同图竞品列（记入对应行 notes） |

### 图表 #5 — Image retrieval: score vs model size

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 0.44 · 75.75 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 0.49 · 60.05 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 0.67 · 67.85 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 1.14 · 73.09 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 1.15 · 75.13 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 1.37 · 75.58 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 1.53 · 62.28 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 1.86 · 73.95 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 1.87 · 73.37 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 2.13 · 77.54 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 2.42 · 71.00 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 3.63 · 75.53 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 8.14 · 82.66 | 同图竞品列（记入对应行 notes） |
| Clipstral | 1.24 · 80.23 | **本档读数** |

### 图表 #6 — Image classification: score vs model size

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 0.44 · 69.00 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 0.49 · 67.39 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 0.67 · 78.80 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 1.14 · 77.88 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 1.15 · 76.11 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 1.37 · 77.33 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 1.53 · 69.71 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 1.86 · 76.23 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 1.87 · 78.44 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 2.13 · 69.51 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 2.42 · 81.58 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 3.63 · 79.06 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 8.14 · 72.87 | 同图竞品列（记入对应行 notes） |
| Clipstral | 1.24 · 79.16 | **本档读数** |

### 图表 #7 — Video retrieval: score vs model size

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 0.44 · 61.02 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 0.49 · 43.58 | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 0.58 · 58.55 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 0.67 · 55.37 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 1.14 · 46.73 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 1.15 · 46.45 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 1.37 · 47.50 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 1.53 · 47.41 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 1.86 · 46.02 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 1.87 · 47.43 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 2.13 · 61.94 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 2.42 · 60.87 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 3.63 · 46.65 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 8.14 · 66.24 | 同图竞品列（记入对应行 notes） |
| Clipstral | 1.24 · 64.03 | **本档读数** |

### 图表 #8 — Video classification: score vs model size

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 0.44 · 49.86 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 0.49 · 39.16 | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 0.58 · 51.46 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 0.67 · 52.51 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 1.14 · 49.31 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 1.15 · 46.78 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 1.37 · 47.59 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 1.53 · 41.22 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 1.86 · 48.08 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 1.87 · 50.01 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 2.13 · 57.82 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 2.42 · 55.06 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 3.63 · 49.69 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 8.14 · 61.71 | 同图竞品列（记入对应行 notes） |
| Clipstral | 1.24 · 56.96 | **本档读数** |

### 图表 #9 — Long context

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 71.2 | **本档读数** |
| Qwen3-VL-Embedding-2B · 2.13B | 69.8 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 69.7 | 同图竞品列（记入对应行 notes） |
| PE-Core-G · 2.42B | 64.5 | 同图竞品列（记入对应行 notes） |
| PE-Core-L · 0.67B | 54.8 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g · 1.53B | 54.7 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H · 1.37B | 52.8 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m · 1.15B | 52.2 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG · 3.63B | 51.6 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H · 1.86B | 51.2 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L · 0.49B | 50.7 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g · 1.87B | 49.9 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m · 1.14B | 48.4 | 同图竞品列（记入对应行 notes） |

### 图表 #10 — All 36 languages

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 59.7 | **本档读数** |
| MetaCLIP 2-bigG · 3.63B | 56.6 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Embedding-2B · 2.13B | 55.0 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 53.7 | 同图竞品列（记入对应行 notes） |
| PE-Core-G · 2.42B | 14.8 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L · 0.49B | 5.2 | 同图竞品列（记入对应行 notes） |

### 图表 #11 — Other 35 languages

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral · 1.24B | 59.7 | **本档读数** |
| MetaCLIP 2-bigG · 3.63B | 56.7 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Embedding-2B · 2.13B | 54.9 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 53.6 | 同图竞品列（记入对应行 notes） |
| PE-Core-G · 2.42B | 13.7 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L · 0.49B | 3.7 | 同图竞品列（记入对应行 notes） |

### 图表 #12 — English

| 模型 | 读数 | 备注 |
|---|---:|---|
| TIPSv2-L · 0.49B | 60.1 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Embedding-2B · 2.13B | 59.1 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 · 0.44B | 58.5 | 同图竞品列（记入对应行 notes） |
| Clipstral · 1.24B | 57.8 | **本档读数** |
| PE-Core-G · 2.42B | 56.3 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG · 3.63B | 51.1 | 同图竞品列（记入对应行 notes） |

### 图表 #13 — Image retrieval

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral | 79.62% | **本档读数** |
| Qwen3-VL-Emb-2B | 77.35% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 | 75.54% | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 75.51% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 72.92% | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 69.98% | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 69.01% | 同图竞品列（记入对应行 notes） |

### 图表 #14 — Image classification

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral | 77.85% | **本档读数** |
| PE-Core-G | 78.86% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 73.93% | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 74.11% | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 77.26% | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 69.28% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 | 68.73% | 同图竞品列（记入对应行 notes） |

### 图表 #15 — Video retrieval

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral | 62.89% | **本档读数** |
| EmbeddingGemma 2 | 59.84% | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 57.81% | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 60.10% | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 47.26% | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 47.38% | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 42.92% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 44.62% | 同图竞品列（记入对应行 notes） |

### 图表 #16 — Video classification

| 模型 | 读数 | 备注 |
|---|---:|---|
| Clipstral | 54.73% | **本档读数** |
| Qwen3-VL-Emb-2B | 56.53% | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 52.01% | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 42.07% | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 44.14% | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 | 49.64% | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 46.28% | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 47.50% | 同图竞品列（记入对应行 notes） |

### 图表 #17 — Image retrieval: score vs encoding latency

| 模型 | 读数 | 备注 |
|---|---:|---|
| TIPSv2-L | 3.0 · 60.07 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 3.1 · 67.85 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 3.5 · 74.20 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 4.0 · 74.94 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 4.9 · 72.93 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 5.2 · 72.64 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 5.5 · 73.60 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 | 8.8 · 73.31 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 9.6 · 70.74 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 10.5 · 75.93 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 19.8 · 75.33 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 24.6 · 80.59 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 40.2 · 61.97 | 同图竞品列（记入对应行 notes） |
| Clipstral | 4.8 · 79.76 | **本档读数** |

### 图表 #18 — Image classification: score vs encoding latency

| 模型 | 读数 | 备注 |
|---|---:|---|
| TIPSv2-L | 3.0 · 67.50 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 3.1 · 78.63 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 3.5 · 75.41 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 4.0 · 76.76 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 4.9 · 77.55 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 5.2 · 73.43 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 5.5 · 78.81 | 同图竞品列（记入对应行 notes） |
| EmbeddingGemma 2 | 8.8 · 65.15 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 9.6 · 81.62 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 10.5 · 78.92 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 19.8 · 68.30 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 24.6 · 71.10 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 40.2 · 69.78 | 同图竞品列（记入对应行 notes） |
| Clipstral | 4.8 · 78.83 | **本档读数** |

### 图表 #19 — Video retrieval: score vs encoding latency

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 22.5 · 60.46 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 25.5 · 43.83 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 28.8 · 55.30 | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 28.9 · 57.56 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 30.2 · 46.00 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 31.5 · 46.65 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 39.0 · 58.97 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 41.1 · 47.02 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 49.7 · 44.62 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 63.0 · 47.01 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 81.1 · 64.93 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 106.6 · 47.59 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 131.0 · 46.91 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 133.2 · 61.10 | 同图竞品列（记入对应行 notes） |
| Clipstral | 34.1 · 63.95 | **本档读数** |

### 图表 #20 — Video classification: score vs encoding latency

| 模型 | 读数 | 备注 |
|---|---:|---|
| EmbeddingGemma 2 | 22.5 · 48.43 | 同图竞品列（记入对应行 notes） |
| TIPSv2-L | 25.5 · 39.53 | 同图竞品列（记入对应行 notes） |
| PE-Core-L | 28.8 · 52.17 | 同图竞品列（记入对应行 notes） |
| VideoPrism-LvT-L | 28.9 · 50.69 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-So400m | 30.2 · 46.31 | 同图竞品列（记入对应行 notes） |
| SigLIP2-So400m | 31.5 · 49.12 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-2B | 39.0 · 57.55 | 同图竞品列（记入对应行 notes） |
| C-RADIOv4-H | 41.1 · 47.17 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-H | 49.7 · 46.30 | 同图竞品列（记入对应行 notes） |
| SigLIP2-g | 63.0 · 49.79 | 同图竞品列（记入对应行 notes） |
| Qwen3-VL-Emb-8B | 81.1 · 60.88 | 同图竞品列（记入对应行 notes） |
| TIPSv2-g | 106.6 · 41.28 | 同图竞品列（记入对应行 notes） |
| MetaCLIP 2-bigG | 131.0 · 49.74 | 同图竞品列（记入对应行 notes） |
| PE-Core-G | 133.2 · 55.44 | 同图竞品列（记入对应行 notes） |
| Clipstral | 34.1 · 57.31 | **本档读数** |

## 图表 → 账本行映射

| 图表 | 账本行 |
|---|---|
| #1–#4 | 图像/视频检索与分类的**任务组均值**（最佳分辨率口径），4 条 |
| #5–#8 | 同 4 项指标的**模型规模 Pareto**（数值与 #1–#4 同源，仅 x 轴换成参数量），不另建行 |
| #9 | 长上下文检索套件（DOCCI / ActivityNet / PVD / DiDeMo）均值，1 条 |
| #10–#12 | XM3600 多语图文检索（全部 36 语言 / 其余 35 种非英语 / 英语），3 条 |
| #13–#16 | 固定 **1036 px** 输入分辨率下的同 4 项任务组指标，4 条 |
| #17–#20 | 固定 **448 px** 输入分辨率 + batch-1 编码延迟条件下的同 4 项任务组指标，4 条 |

## 限制披露

- 「任务组均值」「长上下文检索套件」是 Mistral 自建聚合口径，基准明细未逐项公开，**不可与其他厂商的单点基准横比**。
- XM3600 官方只印汇总值，**未公开逐语言明细**。
- #13–#16 是固定 1036 px 条件、#17–#20 是固定 448 px + 编码延迟条件，与 #1–#4 的「最佳分辨率」口径**不同，不可混用**。
- 编码延迟为**单张 NVIDIA H200、batch-1、视频 16 帧**口径，延迟轴为对数刻度。
- 官方未披露评测用 transform 的具体定义、judge 实现与具体数据集名单，账本 protocol 相关字段除 aggregation 外一律记 null。

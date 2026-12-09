---
vendor: google
model: Nano Banana 3
release: nano-banana-3
date: 2026-12-08
source: https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/
fetched_at: 2026-12-08
---

# Nano Banana 3（Google，2026-12-08）

> 归档说明：`page.html` = 官方发布文原始存档（https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/），抓取于 2026-12-08。
> 发布日证据：页面 JSON-LD `datePublished` = `2026-12-08T17:00:00+00:00`，`dateModified` = `2026-12-08T18:57:28.179257+00:00`，`article:published_time` = `2026-12-08`，页身印刷日期「Dec 08, 2026」一致。
> 第二来源：Google DeepMind 官方模型页 https://deepmind.google/models/nano-banana/nano-banana-3（2026-12-08 抓取），与发布文同构互证。
> 账本对应：`data/model-releases/official/google/nano-banana-3.json`（无 evidence 行，release 级 status = pending）。

## 发布要点（转录）

- **定位**：官方称 Nano Banana 3 是「迄今最好、最精确的图像模型」（our best and most precise image model yet），专为对视觉创作提供精确控制而设计。发布文明确它直接回应了过去一年用户的头号反馈，引入更细粒度的控件、透明背景、可靠的角色一致性与高质量多轮编辑。
- **核心能力**：
  - **一键分离任意对象**：用空间理解从点击、涂鸦或文字描述中识别并隔离物体像素边界，只改一处而不动画面其余部分。
  - **把图像拆成图层**：把平面图拆成背景、物体与文字多个图层，并补全每层被遮挡的内容，可只编辑其中一层。
  - **颜色与字体控制**：按具体 hex 值给对象重新着色，或按字体名重排文字样式。
  - **透明背景**：生成贴纸、图标与透明背景素材，或把主体从既有图像中剥离。
  - **可编辑文字与场景感知特效**：在 API 或 Google Flow 中请求 SVG 输出，把静态图层升级为可实时编辑的文字与随场景变化的效果（阴影动态偏移、标签贴合曲面、倒影随水面等背景元素变化）。
- **改进项**：多轮一致性（逐步精修时其余构图保持不变）、主体一致性（跨场景保持角色与产品可辨）、文字渲染与本地化（清晰可读、可翻译图中文字）、画质与放大（原生 1K/2K 输出，可放大至 4K 与 8K）、品牌与风格控制（多参考图保持同一设计系统）、真实世界知识（基于 Gemini 模型的世界知识与网络搜索）、多种宽高比适配。
- **生态**：集成正在向 Adobe、Figma Weave、Comfy、Unreal Engine 等平台铺开；官方与 Zaha Hadid Architects、Temi Coker 等创作者合作。
- **来源标识**：官方称每张由 Nano Banana 3 生成或编辑的图像都带不可见的 **SynthID 水印**与 **C2PA Content Credentials**，可在 Gemini app、Google Search、Gemini in Chrome 检查来源，或上传到 SynthID Detector。
- **可用范围**：当天起全球逐步铺开——消费者侧在 Google Search、Gemini app、Google Pics、Docs/Slides/Drive；创作者侧在 Google Flow、Adobe、Comfy、Figma Weave 等；开发者侧在 Google Antigravity、Gemini API 付费层、Google AI Studio；企业侧为 Gemini for business。

## 官方评测数据

**本页未报告任何评测数值**：DOM 内无任何 `<table>`；正文与图注均无 Elo、榜单名、百分比分数或评测名称；三张 `<figure>` 均为交互演示（drag / layers / brand 三个 storage.googleapis.com 嵌入页）与能力示意截图，无数值坐标轴。故账本 `benchmark_evidence` 为空，release 级 `status` 取 `pending`（与既有 nano-banana-2 同口径：pending = 占位发布，尚未收录可机读评测）。

## 规格（官方明示）

| 项 | 官方明示内容 |
| --- | --- |
| 输出分辨率 | 原生 1K 与 2K；可放大至 4K 与 8K（DeepMind 模型页同述 2K / 4K / 8K） |
| API 模型名 | 发布文与模型页均未公布 |
| 定价 | 发布文与模型页均未公布 |
| 参数量 / 上下文长度 | 官方未明示 |

> 按账本契约「协议字段与规格字段只记页面明示值」，未明示一律记 null，不由二手页面或历史版本推断补齐。

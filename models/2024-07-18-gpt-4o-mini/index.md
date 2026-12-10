---
vendor: OpenAI
model: GPT-4o mini
release: gpt-4o-mini
date: 2024-07-18
source: https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/
fetched_at: 2026-12-10
---

# GPT-4o mini: advancing cost-efficient intelligence（OpenAI，2024-07-18）

> 本归档是 **存量补录** 的取数依据：2026-11-30 的 provenance audit 因「来源 locator 为空」把本 release 的评测行整体降级为 `pending` 并清空了数值。2024-07-18 本批重新实取官方发布页正文，逐条核回绝对分值并补齐 locator。
> 取数通道：Node fetch（undici）+ macOS Chrome 141 User-Agent 静态 GET 官方发布页，归档 page.html 原始字节；页面为服务端渲染 HTML，正文散文明文可机读。页面内 <table> 计数为 0、<img> 计数为 0（配图由 Next.js RSC 以 CSS 背景图承载），故本目录不设 images/。

## 官方给出的评测读数（正文明文，逐条转录）

| 评测 | 分数 | 备注 |
|---|---|---|
| MMLU | 82.0% | 正文两处印数（导语「scores 82% on MMLU」与「Reasoning tasks」小节「scoring 82.0% on MMLU」），取小数位更明确的一处；同句竞品 Gemini Flash 77.9%、Claude Haiku 73.8%。 |
| MGSM | 87.0% | 正文「MGSM … GPT-4o mini scored 87.0%」；同句竞品 Gemini Flash 75.5%、Claude Haiku 71.7%。 |
| HumanEval | 87.2% | 正文「GPT-4o mini scored 87.2% on HumanEval」；同句竞品 Gemini Flash 71.5%、Claude Haiku 75.9%。 |

## 仍维持 pending 的行（本批不转写）

| 评测 | 官方是否明文 | 原因 |
|---|---|---|
| MATH | 否 | 官方对比图内才印绝对分值，该图由 Next.js RSC 以 CSS 背景图承载，静态 HTML 内既无 <img> 也无可机读数据载荷（vegaLiteSpec 计数 0）；按「图表图片行永不自动翻 verified」维持 pending，不做视觉转写。 |
| GPQA | 否 | 同上，数值只存在于官方对比图内，静态不可机读，维持 pending。 |

## 口径与限制

- 页面正文只明文印出 MMLU / MGSM / HumanEval 三项的绝对分值；MATH 与 GPQA 两项的绝对分值在官方对比图内（该图由 RSC 以 CSS 背景图承载，静态 HTML 内既无 <img> 也无可机读数据载荷），按「图表图片行永不自动翻 verified」维持 pending，不做视觉转写。
- 正文给出的竞品同句读数（Gemini Flash / Claude Haiku）写进各行 notes，不另建行——竞品不在本 release 的 models[] 内。
- MMLU 82% 与 82.0% 两处印数出自同页两段正文（导语与「Reasoning tasks」小节），取小数位更明确的一处。

## 文件清单

- `page.html` —— 官方发布页原始 HTML 存档（366843 字节，sha256 `308f3f94b34b18ee1f2f7e968b8bef99abdf3d6fc15a6ae139d5ba115dded311`）
- `index.md` —— 本文件
- `manifest.json` —— 归档清单与哈希

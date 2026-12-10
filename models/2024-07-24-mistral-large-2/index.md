---
vendor: Mistral
model: Mistral Large 2 (123B)
release: mistral-large-2
date: 2024-07-24
source: https://mistral.ai/news/mistral-large-2407/
fetched_at: 2026-12-10
---

# Mistral Large 2（Mistral，2024-07-24）

> 本归档是 **存量补录** 的取数依据：2026-11-30 的 provenance audit 因「来源 locator 为空」把本 release 的评测行整体降级为 `pending` 并清空了数值。2024-07-24 本批重新实取官方发布页正文，逐条核回绝对分值并补齐 locator。
> 取数通道：Node fetch（undici）+ macOS Chrome 141 User-Agent 静态 GET 官方发布页，归档 page.html 原始字节；页面为服务端渲染 HTML，正文散文明文可机读。页面配图 13 张（12 张 WebP + 1 张 GIF），已按魔数校验后原样下载归档 12 张于 images/（GIF 为装饰性素材，magic 校验不通过，未归档）。

## 官方给出的评测读数（正文明文，逐条转录）

| 评测 | 分数 | 备注 |
|---|---|---|
| MMLU | 84.0% | 正文「In particular, on MMLU, the pretrained version achieves an accuracy of 84.0%」——官方明示为预训练版本（pretrained），非微调后的 API 版本；MMLU 的 shot 设置只出现在配图内、未机器可读，故不记 shot 数。 |

## 仍维持 pending 的行（本批不转写）

| 评测 | 官方是否明文 | 原因 |
|---|---|---|
| HumanEval | 否 | 绝对分值只存在于官方配图内（MultiPL-E 配图）；配图为位图级 WebP，无印刷数据标签可机读，按「图表图片行永不自动翻 verified」维持 pending；原图已归档于 images/ 待人工读图。 |
| GSM8K | 否 | 绝对分值只存在于官方配图内（GSM8K 8-shot 配图）；位图级，维持 pending，原图已归档待读图。 |
| MATH | 否 | 绝对分值只存在于官方配图内（MATH 0-shot, no CoT 配图）；位图级，维持 pending，原图已归档待读图。 |

## 口径与限制

- 正文只印出 MMLU 一项的绝对分值（84.0%，官方明示是「the pretrained version」即预训练版本，非微调后的 API 版本）；HumanEval / GSM8K / MATH 三项的绝对分值只存在于官方配图内，故维持 pending。
- 官方正文写明了 GSM8K 为 8-shot、MATH 为 0-shot（no CoT），但未印 MMLU 的 shot 数；MMLU 的 shot 设置只出现在配图内，未机器可读，故账本不记 shot 数。
- 官方在图注中声明所有模型经同一评测流水线评测（MultiPL-E 的 "paper" 行除外）。

## 文件清单

- `page.html` —— 官方发布页原始 HTML 存档（174646 字节，sha256 `a6d2a84e4ad5d943a989c7c086ee2b4029efccebf101db4d2b3bd0e6c14723f0`）
- `images/figure-01.webp` —— 官方发布页顶部主视觉图（非评测图）
- `images/figure-02.webp` —— 官方发布页配图（正文第一组，非评测表）
- `images/figure-03.webp` —— 评测配图：Performance accuracy on code generation benchmarks（所有模型经同一评测流水线）——含 HumanEval 等代码生成基准的绝对分值
- `images/figure-04.webp` —— 评测配图：Performance accuracy on MultiPL-E（所有模型经同一评测流水线，paper 行除外）
- `images/figure-05.webp` —— 评测配图：Performance accuracy on GSM8K (8-shot) and MATH (0-shot, no CoT) generation benchmarks——含 GSM8K / MATH 的绝对分值
- `images/figure-06.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-07.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-08.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-09.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-10.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-11.webp` —— 官方发布页配图（Instruction following & Alignment 小节）
- `images/figure-12.png` —— 官方评测配图（原 URL：https://mistral.ai/images/footer/gradient.png）
- `index.md` —— 本文件
- `manifest.json` —— 归档清单与哈希

---
vendor: openai
model: GPT-6.3 Astra
release: gpt-6-3-astra
date: 2026-12-11
source: https://openai.com/index/introducing-gpt-6-3-astra/
fetched_at: 2026-12-12
---

# Introducing GPT-6.3 Astra（2026-12-11）

> 发布日期证据：OpenAI 官方 RSS（https://openai.com/news/rss.xml）该条目 <pubDate>Fri, 11 Dec 2026 19:00:00 GMT</pubDate>。
> 抓取方式：原始 HTTP GET（页面服务端渲染，正文与表格数字均在 DOM 明文，未使用 JS 渲染、未做 OCR）。
> 本转录表**只转录正文散句与 DOM 表格中可直接读到的数字**；页内位图未下载、未做任何视觉转写。

## 官方定位（原文摘录）

- 「We're introducing GPT-6.3 Astra, our new flagship model for your hardest work. It's smarter, faster, and a better collaborator.」
- 「GPT-6.3 Astra sets a new frontier across coding, visual design, and professional work.」
- 「On Terminal-Bench 4.1, GPT-6.3 Astra scores higher than both Gemini 4 Neon and Claude Fable 5.2, at one-tenth of Fable's cost per task.」
- 「And for the first time, Astra can perceive motion and sound directly.」（原生音视频感知）
- 「In the API, prices per million tokens are unchanged from GPT-6.2 Astra ($8 for input, $0.40 for cached input, and $40 for output, all per million tokens).」
- API 模型名：`gpt-6.3-astra`；ChatGPT 与 Codex 同步上线；并新增 persistent mode（Codex 与 Responses API）。

## 评测数据转录表（DOM 表格与正文散句明文）

| 评测 | 数值 | 出处与口径说明 |
|---|---|---|
| Terminal-Bench 4.1 | 无绝对值（官方只给相对结论） | 正文散句：高于 Gemini 4 Neon 与 Claude Fable 5.2，单任务成本约为 Fable 的十分之一。 |
| KernelGen 1P（persistent mode） | 76.5% | 正文散句：「On our KernelGen 1P benchmark, which tests the ability to write correct, high-performance kernels for custom AI hardware, it scored 76.5%, up from 60.8% at max effort.」 |
| KernelGen 1P（max effort） | 60.8% | 同一句明文（persistent mode 的对照口径）。 |
| 开放式数学研究题（persistent mode，最多 24 小时/题） | 78.5% | 正文散句：「Given up to 24 hours per problem, GPT-6.3 Astra in persistent mode scored 78.5% on a set of difficult mathematical research problems that were open when first posed, up from 67.3% at max effort.」 |
| 同一数学研究题（max effort） | 67.3% | 同一句明文。 |
| DOM 表格「Professional work」 | 71.7%（GPT-6.3 Astra 列） | 页面 DOM 表格行标签为 OpenAI 内部评测类目名（Professional work / General capabilities / Agentic coding / Scientific research / Multi-step legal tasks / Deal analysis / Business data analysis），每格给出四个模型的得分与单任务成本。 |
| DOM 表格「General capabilities」 | 64.8（GPT-6.3 Astra 列） | 同上。 |
| DOM 表格「Agentic coding」 | 67.3% / 48.8% / 89.6%（GPT-6.3 Astra 列，三处不同表格语境） | 同上；页面同名的 Agentic coding 出现在多张表里，档位与口径不同，不得互相覆盖。 |
| DOM 表格「Scientific research」 | 78.9% | 同上。 |
| DOM 表格「Multi-step legal tasks」 | 17.5% | 同上。 |
| DOM 表格「Deal analysis」 | 64.7% | 同上。 |
| DOM 表格「Business data analysis」 | 51.0% | 同上。 |
| 网站前端设计偏好 | 855 个网站提示中约 4/5 场对比更受偏好 | 正文散句：「Across 855 website prompts, reviewers preferred the sites built by GPT-6.3 Astra over those built by GPT-6.2 Astra in nearly four out of five comparisons.」（相对偏好，非绝对基准分） |
| 语音发音二选一 | 215 段中 204 段与人类判断一致；30 段电话压缩音频全对 | 正文散句（客户案例段）。 |

## 未转录 / 未收录项（按纪律挂起）

- **DOM 表格里的竞品列**（Claude Opus 5.5 / Claude Fable 5.2 / Gemini 4 Neon 的得分与成本）：按「只取自家模型列、竞品进 notes」的口径，本批不建独立行，也不做跨模型排行表。
- **OpenAI 内部评测类目**（Professional work / General capabilities / Agentic coding / Scientific research / Multi-step legal tasks / Deal analysis / Business data analysis）：官方未公开定义、题量与判分方式，仓内无对应 benchmark 实体；本批不臆造 id，故表内数字只在本转录表留档，不建 evidence 行，列为待人工核验。
- **KernelGen 1P** 与**开放式数学研究题**：同样缺公开定义与既有实体，本批不建行，列为待人工核验。
- **「one-tenth of Fable's cost」「four out of five」「nearly half the tokens」等相对表述**：相对口径不建行。
- **页内全部位图**：未做任何视觉转写。
- **Preparedness Framework 段落**：只给定性结论（「performed similarly to GPT-6.2 Astra on most of our alignment evaluations」「more likely to continue past warnings」），无绝对读数，不建行。

## 协议隔离（重要）

- persistent mode 与 max effort 是**两种不同协议**：前者给单题最多 24 小时的独立工作时间（可超过一天），后者是官方 5 档推理强度的最高档。二者数值不可混表比较。
- 表格里的「单任务成本」是**任务级美元成本**，不是每百万 token 价格；两者不要混读。
- 官方未公开这些内部评测的题量、重复次数、判分方式与推理档位，账本协议字段除注明 persistent mode 外一律记 null。

---
vendor: Anthropic
model: Claude 2
release: claude-2
date: 2023-07-11
source: https://www.anthropic.com/news/claude-2
fetched_at: 2026-12-10
---

# Claude 2（Anthropic，2023-07-11）

> 本归档是 **存量补录** 的取数依据：2026-11-30 的 provenance audit 因「来源 locator 为空」把本 release 的评测行整体降级为 `pending` 并清空了数值。2023-07-11 本批重新实取官方发布页正文，逐条核回绝对分值并补齐 locator。
> 取数通道：Node fetch（undici）+ macOS Chrome 141 User-Agent 静态 GET 官方发布页，归档 page.html 原始字节；页面为服务端渲染 HTML，正文散文明文可机读。页面内 <table> 计数为 0、<img> 计数为 0，故本目录不设 images/。

## 官方给出的评测读数（正文明文，逐条转录）

| 评测 | 分数 | 备注 |
|---|---|---|
| HumanEval | 71.2% | 官方原句「Claude 2 scored a 71.2% up from 56.0% on the Codex HumanEval」（上一代 Claude 56.0% 记入 notes）。 |
| GSM8K | 88.0% | 官方原句「On GSM8k … Claude 2 scored 88.0% up from 85.2%」（上一代 Claude 85.2% 记入 notes）。 |

## 口径与限制

- 官方正文只印出 HumanEval 与 GSM8K 两项的绝对分值（同句给出上一代 Claude 的对比分），无其它可机读评测读数。
- 官方原句把基准写作「the Codex HumanEval」，本归档照录原名，账本按站内既有 benchmark id 记为 humaneval。
- 正文给出的上一代对比分（HumanEval 56.0%、GSM8K 85.2%）写进各行 notes，不另建行。

## 文件清单

- `page.html` —— 官方发布页原始 HTML 存档（152413 字节，sha256 `3737ac148a6cffc904fc2bed4c3840843665b24093d30da7142b488936d064d5`）
- `index.md` —— 本文件
- `manifest.json` —— 归档清单与哈希

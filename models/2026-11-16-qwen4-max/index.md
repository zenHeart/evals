---
vendor: qwen
model: Qwen4-Max
release: qwen4-max
date: 2026-11-16
source: https://qwen.ai/blog?id=qwen4-max
fetched_at: 2026-12-01
---

# Qwen4-Max：新同事，已就位（阿里千问官方发布归档）

发布日期证据：官方研究索引 `https://qwen.ai/research` 首条卡片标注「Release 2026/11/16」，官方账号 @Alibaba_Qwen 同日发布同题公告，官方发布文页尾 BibTeX 标注 month = Nov, year = 2026。官方发布页正文本身不印日期。

> 更早批次曾把「Qwen4 架构预览（结构预告非模型发布）」列为跳过项——**本档是补录**：官方已于窗口内正式发布 Qwen4-Max，而非架构预告。

- 发布文：https://qwen.ai/blog?id=qwen4-max
- 归档：`page.html` = 渲染后 DOM（qwen.ai 全站为纯客户端渲染，静态 GET 只有 89 KB 壳）、`images/` = 正文内容图 8 张

## 模型规格（官方发布文明示）

| 项目 | 值 |
|---|---|
| 主干参数 | 2.4T（每 token 激活 71B） |
| N-gram Embedding 参数 | 328B |
| 上下文窗口 | 1M tokens |
| 模态 | 文本输入、图像输入；原生视觉 |
| 架构 | GDN + Qwen Sparse Attention（QSA）、Gated Residual（GR）、N-gram Embedding 三项稀疏 MoE 升级 |
| 定价 | 官方页文只说「全面下调了 API 定价，尤其大幅降低了缓存命中价格」，**未印出每百万 token 单价** |
| 开源 | Qwen4 系列小尺寸模型将陆续开源；Max 本体未公布权重下载地址 |

## 评测数据转录表

### 一、正文散文可机读数值（verified）

| 评测 | 分数 | 备注 |
|---|---:|---|
| Work360 行业基准 | 52.69 | 阿里自建行业基准（26 个一级领域 / 182 个二级 / 721 个三级细分领域）；上一代 Qwen3.8-Max 为 47.74 分（同厂上一代，仅备注）；官方另述 Xhigh / High 两档 token 消耗分别减少约 24% / 35%，单任务平均费用 26.58 元 → 11.16 元（−58%） |
| Last Secure Code Bench · 函数级功能与安全双通过率 | 31.8% | 上一代 Qwen3.8-Max 为 22.0%（仅备注）；官方评测说明：AA-Briefcase v1.1 与 AutomationBench-AA 分数引用自 Artificial Analysis |
| Last Secure Code Bench · 函数/文件/仓库三粒度同时生成安全代码比例 | 14.7% | 上一代为 8%（仅备注）；官方称「接近翻倍」 |

### 二、综合性能对比图（位图，pending，暂无数值）

官方「编程、办公及长程任务综合性能对比」以位图发布（`images/01-comprehensive-performance-comparison.png`，5400×3600），页面正文未印出图内任何数值。以下 9 行按口径记 **pending、value = null**，读数待人工读图补全：

| 评测 | 数值 | 备注 |
|---|---:|---|
| JobBench | — | 官方评测说明：分数基于更新后的数据集与评测代码得到 |
| APEX-Agents v1.1 | — | 分数引用自 Mercor 排行榜 |
| AA-Briefcase v1.1 | — | 分数引用自 Artificial Analysis |
| AutomationBench-AA | — | 分数引用自 Artificial Analysis |
| CodeArena | — | 分数引用自 Arena |
| AgentArena | — | 分数引用自 Arena |
| HLAB-Vals-1.1 | — | 分数引用自 Vals Index |
| Agents' Last Exam v1.1 | — | 分数引用自 Agents' Last Exam |
| ChartoGraphy | — | Qwen4-Max 与 Qwen3.8-Max-0902 的分数在 `min_pixels` = 4096×32×32 时测得 |

### 三、只给相对结论、未给绝对分值（不建行）

- 预训练内部评测（知识 / 代码 / 问答 / STEM 四类）：Qwen4-Max-Base 的 BPB 在 5 个参评模型中最低，较 Qwen3.8-Max-Base 下降约 5–13%，每 token 激活参数减少约 25%——无绝对分值。
- 云资源调度：数据标注场景模型调用调度费用较基线降低 10.42%、GPU 在线分配整机空闲容量时长提升 4.62%、CPU 离线重调度求解速度提升超 14.61 倍——属业务部署指标，非模型评测分值。
- 安全章节定性结论：规避注入、内存安全与越权访问等核心风险表现突出、可显著减少默认生成代码的漏洞——官方未给数值。

## 限制披露

- Work360 与 Last Secure Code Bench 均为阿里内部 / 自建评测，题集与判分细则不对外公开，**不可与其他厂商横比**。
- 综合性能对比图为位图，图内数值一律不靠视觉转写提升为 verified。
- 官方页文未印出 API 单价，本档 pricing 记 null。

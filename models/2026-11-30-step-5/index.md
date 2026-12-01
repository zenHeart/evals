---
vendor: stepfun
model: Step 5
release: step-5
date: 2026-11-30
source: https://www.stepfun.com/step-5
fetched_at: 2026-12-01
---

# Step 5（阶跃星辰官方发布归档）

发布日期证据（多源互证）：官方发布页正文首句「今天，我们正式发布 Step 5。」但不印日期；OpenRouter `stepfun/step-5` created = 2026-11-30T06:15:25Z；Wayback 首次收录官方文档页 = 20261130162556；多家中文媒体 11-30 当日报道；官方社交账号 11-30 预热贴。据此判定 **2026-11-30**。

- 发布页：https://www.stepfun.com/step-5
- 官方模型文档（规格）：https://platform.stepfun.com/docs/zh/guides/models/step-5
- 归档：`page.html` = 渲染后 DOM（该页为纯客户端渲染 SPA，静态 GET 只有 3290 字节站壳）、`docs-model-step-5.md` = 官方平台文档原文、`images/` = 页面全部内容图（15 张评测图 + 主视觉与演示图）

## 模型规格（官方平台文档）

| 规格 | Step 5 |
|---|---|
| 模型 ID | `step-5` |
| 上下文窗口 | 1M tokens |
| 输入类型 | 文本、图片、视频 |
| 输出类型 | 文本 |
| 最大输出 | 64k tokens |
| 推理强度 | `low` / `medium` / `high` / `xhigh` / `max` |
| 提示缓存 | 支持 |
| 结构化输出 | JSON Mode 与 JSON Schema |
| 定价 | 与 Step 5 Preview 同价（官方定价页）：输入 7 元、缓存命中 0.70 元、输出 20 元（每百万 tokens） |

## 评测数据转录表（官方明文散文口径，逐条转录）

| 评测 | 分数 | 备注 |
|---|---:|---|
| 智能与效率同步提升 · aa-intelligence-index | 40 | Artificial Analysis Intelligence Index 上，Step 5 的得分从 Step 5 Preview 的 29 分提升至 40 分 |
| Coding · terminalbench（4.1） | 44.4% | Terminal-Bench 4.1 的任务成功率从 33.8% 提升至 44.4%，输出 Token 减少 63%，平均单任务 API 成本从 8.69 美元降至 5.30 美元，降幅达 39% |
| Coding · frontier-code（2.0-AA） | 25.1% | FrontierCode-AA 2.0 的成绩从 11.6% 提升至 25.1%，输出 Token 减少 44% |
| Coding · swe-sweep | 3.88% | SWE-Sweep 的任务解决率从 0.64% 提升至 3.88%，输出 Token 减少 41% |
| Coding · deepswe | 74.8% | DeepSWE 的成绩从 62.0% 提升至 74.8%，输出 Token 减少 45% |
| Coding · internal-software-engineering | 63.8% | 在内部软件工程评测中，Step 5 的平均成绩从 Step 5 Preview 的 53.8% 提升至 63.8%，输出 Token 减少 48% |
| Coding · coding-agent-harness-average（12 个 Coding Agent Harness 平均） | 69.2% | 我们还在 Step Code、DSH、ZCode、Pi、OpenCode、mini-swe-agent、Claude Code、Codex、Oh My Pi、Trae CLI、Qoder CLI 和 CodeBuddy CLI 共 12 个 Coding Agent Harness 中进行了评测。相比 Step 5 Preview，Step 5 在全部 12 个 Harness 中的表现均有提升，平均任务通过率从 59.8% 提升至 69.2% |
| 专业工作 · aa-briefcase（v1.1） | 1,479 | 在评估专业工作成果的 AA-Briefcase v1.1 上，Step 5 的 Elo 评分从 1,421 提升至 1,479，单任务平均输出 Token 减少 47% |
| 专业工作 · automationbench（AA） | 65.5% | 在多步骤办公任务评测 AutomationBench-AA 上，Step 5 的任务完成度评分从 Step 5 Preview 的 51.0% 提升至 65.5%，单任务平均输出 Token 减少 35% |
| 专业工作 · office-core | 65.8 | Step 5 在 Office Core 上取得 65.8 分（满分 100 分），相比 Step 5 Preview 提升近 10 分 |
| 专业工作 · deskwork-arena（胜率） | 68% | 在涵盖 103 项办公任务的盲评中，Step 5 的胜率为 68%，平局率为 25.2% |
| 专业工作 · deskwork-arena（平局率） | 25.2% | 在涵盖 103 项办公任务的盲评中，Step 5 的胜率为 68%，平局率为 25.2% |
| 科学研究 · terminal-bench-science（0.1） | 22.9% | 在 Terminal-Bench-Science 0.1 上，Pass@1 从 Step 5 Preview 的 2.4% 提升至 22.9%，单任务平均输出 Token 减少 59% |
| 网络安全 · sec-bench-pro | 64.48% | SEC-bench Pro 考察模型在复杂软件系统中复现已披露漏洞的能力。相比 Step 5 Preview，Step 5 的准确率从 19.67% 提升至 64.48%，单任务平均输出 Token 减少 37.5% |
| 网络安全 · exploitgym（等效生成时间 6 小时） | 19.91% | 在 869 项计划评测任务中，当等效生成时间为 6 小时时，Step 5 的端到端任务成功率达到 19.91%，Step 5 Preview 为 5.64% |
| 网络安全 · exploitbench | 65.24% | ExploitBench 考察模型在 V8 引擎漏洞验证任务中的表现，并根据各阶段关键目标的完成情况计分。Step 5 的成绩从 Step 5 Preview 的 34.70% 提升至 65.24%，单任务平均输出 Token 减少 45% |
| AI 模型研发 · frontier-ai-rnd-benchmark | 49.4% | Step 5 在这项评测中取得 49.4% 的成绩，相比 Step 5 Preview 的 33.3% 有明显提升。单任务平均 Token 消耗从 81.78 万降至 22.59 万，降幅达 72%。在参评模型中，仅 GPT-6.2 Sol 和 GPT-6.2 Astra 的 Token 消耗更低 |
| AI 模型研发 · frontier-autodata-bench（微调后平均评测成绩（用 Step 5 自动合成数据微调 Qwen-3.5-35B-A3B-Base）） | 43.2% | 在实验中，Step 5 自动构建训练环境并生成训练轨迹。使用这些数据对 Qwen-3.5-35B-A3B-Base 进行微调后，模型的平均评测成绩从 39.2% 提升至 43.2% |
| AI 模型研发 · frontier-autodata-bench（归一化评分（基座模型 ↔ 研究人员调优指令模型之间）） | 25% | 以基座模型和研究人员调优的指令模型为参照，归一化评分达到 25% |
| AI 模型研发 · terminalbench（4.0（12 项机器学习任务子集）） | 63.9% | 在 Terminal-Bench 4.0 的 12 项机器学习任务中，Step 5 取得 63.9% 的成绩，是 Step 5 Preview（30.8%）的两倍以上，接近 GPT-6.2 Sol 的 65.0% |
| AI 模型研发 · rsi-bench（39 项任务子集） | 10.7% | 在 RSI Bench 的 39 项任务子集中，Step 5 取得 10.7% 的成绩，在更加开放的科研任务上仍有较大的提升空间 |
| AI 模型研发 · terminalbench（4.0 机器学习任务子集）· GPT-6.2 Sol | 65.0% | 竞品独立明文引用（comparison_cited）：官方散文中直接印出 GPT-6.2 Sol 的分数 |

## 官方配套图（按页面出现顺序归档）

| 文件 | 图注 |
|---|---|
| `images/intro-intelligence-tokens.webp` | AA Intelligence Index 与单任务输出 Token 对比 |
| `images/coding-terminal-bench.webp` | Terminal-Bench 4.1 成绩与输出 Token 对比 |
| `images/coding-frontier-code.webp` | FrontierCode-AA 2.0 成绩与输出 Token 对比 |
| `images/coding-swe-sweep.webp` | SWE-Sweep 成绩与输出 Token 对比 |
| `images/coding-deepswe.webp` | DeepSWE 成绩与输出 Token 对比 |
| `images/knowledge-aa-briefcase.webp` | AA-Briefcase v1.1 成绩与输出 Token 对比 |
| `images/knowledge-automation-bench.webp` | AutomationBench-AA 成绩与输出 Token 对比 |
| `images/knowledge-office-core.webp` | Office Core 成绩与输出 Token 对比 |
| `images/knowledge-deskwork-arena.webp` | DeskWork Arena 头对头对比 |
| `images/science-terminal-bench.webp` | Terminal-Bench-Science 0.1 成绩与输出 Token 对比 |
| `images/cyber-sec-bench-pro.webp` | SEC-bench Pro 准确率与输出 Token 对比 |
| `images/cyber-exploitgym.webp` | ExploitGym 成功率与等效生成时间 |
| `images/cyber-exploitbench.webp` | ExploitBench 成绩与输出 Token 对比 |
| `images/ai-frontier-rd.webp` | Frontier AI R&D Benchmark 成绩与 Token 效率 |
| `images/ai-rsi-benchmarks.webp` | RSI Bench 评测结果 |

## 限制披露

- **6 项为阶跃内部评测**（内部软件工程评测、12 个 Coding Agent Harness 均值、Office Core、DeskWork Arena、Frontier AI R&D Benchmark、Frontier AutoData Bench）：题集与判分细则不对外公开，官方声明将开源但截至抓取尚未发布，**不可与其他厂商横比**。
- ExploitGym 的「等效生成时间」由输出 Token 总量与输出速率**估算**，非实测墙钟耗时。
- AA Intelligence Index 未标注版本；AA-Briefcase v1.1 为 **Elo** 量纲；Terminal-Bench 4.0 仅覆盖 **12 项机器学习任务子集**，非全量。
- 官方未披露多数评测的 harness、推理强度与跑次数，账本 protocol 相关字段一律记 null（仅 ExploitBench 的 AutoNudge / 300 Turns 由官方图注明示）。

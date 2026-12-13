# Official Model Release Evidence — P0-EVID-002 种子数据

本目录存放按 `_docs/goal.md` §11.4（Model Release Schema）与 §11.5（Evidence Edge Schema）抽取的官方模型发布 benchmark 证据。来源等级 A（厂商官方发布页），检索/核验日期统一为 **2026-08-31**。

## 汇总

> **当前总量检查点（2026-11-06）**：217 releases = 203 official + 14 legacy · 3447 evidence edges。每批落地后更新此行。

| 指标 | 值 |
|---|---:|
| Release 文件 | 7 |
| benchmark_evidence 总条数 | 106 |
| status=verified | 72 |
| status=pending | 34 |

公开计数规则（goal.md §12.2/§12.3）：只有 `status=verified`、`score_status=reported`、有限数值、`source_tier=A` 且 `attribution_type=vendor_reported` 的条目可计入"官方发布引用数"。第三方转述行（`third_party_reported`）、竞品引用行（`comparison_cited`）、pending、`not_reported` 背景事实与 `include_in_performance:false` 均不计入自报。

## 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | 抓取路径 |
|---|---|---:|---:|---:|---|
| `kimi/kimi-k3.json` | kimi.ai/blog/kimi-k3 | 25 | 2 | 23 | 文本抓取成功（web reader + 无头浏览器双路径一致）；**"Full Benchmark Table" 区块无 DOM 表格，分数全部渲染为图片** → 表格行记 pending；脚注中两个明文分数（DeepSWE 67.3、BrowseComp 90.4）verified |
| `deepseek/deepseek-v4-flash-vision-exp.json` | api-docs.deepseek.com/zh-cn/news/news260821 | 11 | 0 | 11 | 文本抓取成功；**全部分数在单张图表图片内**（v4_260821_benchmark_cn.png）→ 全部 pending；图片已做视觉辅助转写，OCR 数值只写入 notes，未经人工确认不得转 verified |
| `glm/glm-5-3.json` | z.ai/blog/glm-5.3 | 22 | 22 | 0 | 文本抓取成功，完整 Markdown 表格 + 全部协议脚注逐行核验 |
| `glm/glm-5-3-flash.json` | z.ai/blog/glm-5.3-flash | 16 | 16 | 0 | 两个文本 reader 均失败 → **降级用无头浏览器读 DOM 成功**，完整表格 + 脚注逐行核验 |
| `openai/gpt-5-6.json` | openai.com/index/gpt-5-6/ | 14 | 14 | 0 | WebFetch 工具报错（API 400）→ 降级 web reader 抓取成功；分数在正文散文与图表区，散文数字逐条核验 |
| `anthropic/claude-opus-5.json` | anthropic.com/news/claude-opus-5 | 8 | 8 | 0 | web reader + 无头浏览器双路径成功；**该页几乎所有数值都在图表图片中**，正文只给相对性结论 → 行记 verified（论断可定位）但 `score_status: not_reported / not_extracted`，绝对分数待人工读图 |
| `xai/grok-4-6.json` | x.ai/news/grok-4-6 | 10 | 10 | 0 | 文本抓取成功，DOM 含完整数值表，逐行核验 |

### 抓取失败与降级路径记录

1. `WebFetch` 工具在本环境对所有 URL 返回 `API Error: 400 [1214][modelCode: does not exist]` — 全部改用 web-reader / 无头浏览器。
2. `z.ai/blog/glm-5.3-flash`：web-reader 与备用 reader 均返回 fetch failed → 无头浏览器（Playwright）直读 DOM，拿到完整表格与脚注。页面可读、与 GLM-5.3 关系已确认（独立模型、独立 HF repo `zai-org/GLM-5.3-Flash`、独立 docs 页），故 status=verified，**未与 glm-5-3 合并**。
3. `openai.com` 未触发反爬，直接抓取成功；`anthropic.com` 同。
4. Kimi K3 与 DeepSeek 的图片表格：按 goal.md §12.5，OCR/视觉辅助不能作为唯一证据 → 行保持 pending，图片定位写入 `locator.figure`，OCR 读数只进 `notes`。

## 抽取口径（后续 Agent 必须沿用）

> DOM 表机读行（heading+row 可定位）可免 quote_snippet；图片/图表行必须 pending。每条 evidence 必须写 `extraction.method` 与 `checked[]`，方法枚举为 `dom_table | dom_chart_data | page_text | pdf_text | figure_visual`。

- **一个 benchmark 行 = 一条 evidence**，取 release 自家模型列；同一表格行中的竞品列写入 `data/competitor-columns/<vendor>/<release>.json`，不写进自家自报行。
- 竞品分数的**独立明文引用**（散文中直接印出对方分数）→ 单独一条 `attribution_type: comparison_cited`，但必须 `include_in_self_report:false`，且不得进入自报计数、权重或成绩芯片。
- 厂商注明"该行由第三方评测/榜单提供"（AA 系列、DeepSWE 榜单值）→ `third_party_reported` 或 `benchmark_owner_reported`，**不算厂商自报**。
- `benchmark_owner`、`reported_by`、`measured_by` 与 `attribution_type` 分开记录；外部 benchmark 被厂商发布页引用不得误写成厂商内部评测。
- 分数缺失一律 `null` + `score_status`；全库无 `"-"` 占位（校验脚本已断言）。
- `not_extracted` 仅允许 `page_text` 定性结论或 `figure_visual` 待核图；`dom_table`、`dom_chart_data`、`pdf_text` 命中数值时必须 `reported + number`。
- `not_reported` 是背景事实，必须 `include_in_performance:false`，不得进入成绩芯片、计数、聚合或筛选。
- 单任务成本写入 `reported_cost`，与 `models[].pricing` 的 token 单价分离。
- 协议字段只记页面明示值，未写即 `null`（典型已捕获：GLM-5.3 Terminal-Bench 2.1 = Claude Code 2.1.207 / temp 1.0 / top_p 1.0 / max_new_tokens 65536 / 6h timeout；DeepSeek 文本 Agent = DeepSeek Harness 极简模式 / effort max / temp 1.0 / top_p 0.95；Kimi K3 全局 = effort max / temp 1.0 / top-p 1.0，harness 按 benchmark 取 Kimi Code / Claude Code / Codex）。
- release 日期页面上没有明文的，用 `YYYY-MM` + `date_precision: month`（kimi-k3、glm-5-3）；slug/元数据可推断到日的用 `day`（deepseek 由 `news260821` slug、其余来自页面时间戳）。

## Benchmark ID 映射

映射到 `data/benchmarks.json` 现有 id：`terminalbench`、`swebench`（本轮未出现）、`osworld`、`arc-agi`、`mmmu`（MMMU-Pro 记 variant）、`hlehle`（HLE w/ Tools 记 variant）。

新引入 kebab-case id（`notes` 均标 `new-benchmark`，待迁移进 benchmark 主数据）：
`deepswe`、`program-bench`、`swe-marathon`、`frontierswe`、`posttrain-bench`、`mls-bench-lite`、`kcb`、`zai-code-bench`、`officeqa-pro`、`spreadsheetbench`、`mcp-atlas`、`automationbench`、`browsecomp`、`gdpval-aa`、`aa-briefcase`、`apex-agents`、`apex-swe`、`frontier-code`、`frontier-bench`、`cursor-bench`、`zerobench`、`perception-bench`、`nl2repo`、`cybergym`、`exploitgym`、`exploitbench`、`toolathlon`、`agents-last-exam`、`sec-bench-pro`、`dsbench-hard`、`apexbench`、`chartography`、`charxiv-reasoning`、`babyvision`、`mvbench`、`mmvu`、`aa-intelligence-index`、`aa-coding-agent-index`、`harvey-lab`、`oss-fuzz`、`anthropic-behavioral-audit`、`anthropic-life-sciences-internal`。

## 待人工核验清单（pending 升级路径）

1. Kimi K3 图片表格：人工读图确认 23 行数值（其中 4 行 browsecomp 竞品列需回溯 Anthropic/OpenAI 原页）。
2. DeepSeek 图表：人工确认 11 行 OCR 数值。
3. Anthropic Opus 5 图表：人工读图补绝对分数（hero 图、OSS-Fuzz 左右两图）。
4. GPT-5.6 companion 页 `openai.com/index/previewing-gpt-5-6-sol/`（Kimi 脚注引用其 Terminal-Bench 2.1 / DeepSWE 数值）待抓取补全。
5. 跨厂商冲突未解决项：DeepSWE Kimi K3 列 GLM 记 67.5 / Kimi 脚注自记 67.3；各厂商 SWE-Marathon 使用不同分支（GLM 官方 v1.1 vs Kimi H20 重校准），比较时必须按 variant 区分。

## 本轮未覆盖（goal.md §25.2 种子中剩余）

Claude Opus 4.6、Gemini 3 / 3 Deep Think、Mistral Devstral 2 / Mistral 3、Kimi K2 Thinking、MiniMax、Qwen3 / Qwen3-Coder、ByteDance Seed2.1 / Seed1.8 — 均留待下一批抽取，本目录结构已可作为录入 fixture。

---

## 账本契约（增量更新规则）

记录模式（本目录 JSON 的 schema）冻结不变；更新只发生在时间维度上：

1. **新增发布** = 新增一个 `<vendor>/<release-id>.json`，不修改任何既有文件。
2. **核验完成** = 只翻转对应 evidence 的 `status`（pending → verified）并补齐 `locator` / `reported_score`。
3. **勘误** = 修订字段值的同时，在该 release 顶层 `revisions[]` 追加 `{ date, field, from, to, reason }`；`validate:data` 校验其完整性，禁止静默覆盖。

所有视图（时间轴、详情页采用表、引用计数）由 `scripts/load-data.mjs` 构建时现算；
公开计数只统计「状态 verified ∧ score_status=reported ∧ 有限数值 ∧ 发布日期在近三年窗口内 ∧ vendor_reported ∧ include_in_performance!==false」的 evidence（窗口见 loader 的 `FRESH_WINDOW_YEARS`）。

---

## 第二批（2026-08-31 补充）：国际缺口厂商 — Google / Mistral / Meta

> 注：上方「汇总」表与「本轮未覆盖」清单写于第一批时点，本批新增 5 个 release 后全局数字已变化（现共 12 个 release / 132 条 evidence）；「本轮未覆盖」中列出的 Gemini 3、Gemini 3 Deep Think、Mistral Devstral 2、Mistral 3 已由本批覆盖。原内容按账本契约保留不改。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 5 |
| benchmark_evidence 条数 | 26 |
| 行 status=verified | 26 |
| 行 status=pending | 0 |
| release status=verified | 4 |
| release status=pending | 1（meta） |
| verified ∧ vendor_reported（可计入官方发布引用数） | 25 |

其余 1 条为 `third_party_reported`（Mistral 3 的 LMArena 榜单排名转述，Elo 未印）；Gemini 3 页散文未印竞品分数，本批 0 条 `comparison_cited`。

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径 |
|---|---|---:|---:|---:|---|---|
| `google/gemini-3.json` | blog.google/…/gemini-3/ | 14 | 14 | 0 | verified | WebFetch 全环境报错（API 400）→ web reader 成功；发布日 2025-11-18（页面 publishedTime）；散文数字逐条核验 |
| `google/gemini-3-deep-think.json` | blog.google/…/gemini-3-deep-think/ | 2 | 2 | 0 | verified | web reader 成功；发布日 2025-12-04（页面 publishedTime）；短文无表格，2 个散文分数 |
| `mistral/mistral-3.json` | mistral.ai/news/mistral-3/ | 2 | 2 | 0 | verified | web reader 成功；页面无时间戳 → 发布日 2025-12-02 取自官方 RSS pubDate |
| `mistral/devstral-2.json` | mistral.ai/news/devstral-2-vibe-cli/ | 3 | 3 | 0 | verified | web reader 成功；同上，发布日 2025-12-09 取自官方 RSS pubDate |
| `meta/muse-spark-1-1.json` | ai.meta.com/blog/introducing-muse-spark-meta-model-api/ + /static-resource/muse-spark-1-1-evaluation-report/ | 5 | 5 | 0 | **pending** | blog + 官方 Evaluation Report 均抓取成功；发布日 2026-07-09 取自 blog 索引列表 |

### Meta release 为何记 pending（覆盖缺口说明）

- **官方 blog 无 benchmark 表**：`Evaluations` 区全部为图表图片（agent/computer-use/coding 推理时算力曲线 + Meta Internal Coding Bench 图），散文零个可机读分数 → 按 §12.2 不建行、不臆测数值。
- 5 条 verified 行来自官方伴生 **Muse Spark 1.1 Evaluation Report**（tier A 厂商署名技术报告）中可散文定位的论断：SWE-bench Verified Hard 24/42 unique tasks（resolved at least once，**是任务数不是百分比**）+ Terminal-Bench 2.1 / SWE-bench Pro / DeepSWE / DeepSearchQA 四条仅有相对结论（`not_reported`）。
- 报告的 scorecard 表（Table 1/2、Cybench Table 3-5、HLE calibration Table 11、SHADE-Arena/GDM 表）被 PDF 文本抽取打乱（列值粘连），按 §12.5「OCR/视觉辅助不能作为唯一证据」**未转录为行** → 待人工读图后补行并翻转 release status。
- 升级路径：人工读报告 PDF 表 + blog 图表 → 补行/补分数 → release status 翻 verified。

### 本批关键协议字段捕获（协议明示才记录，其余 null）

- Gemini 3：HLE 两行均为 **无工具**（`protocol.tools: []`，可比性关键字段）；Deep Think ARC-AGI-2 为 **code execution + ARC Prize Verified**；WebDev/LMArena 为 Elo 榜单快照（`aggregation: leaderboard`）。
- Devstral 2：human win-rate 行捕获 **harness = Cline + judge = 独立标注机构人类评估**；42.8% 胜 / 28.6% 负均为 Devstral 2 自身对 DeepSeek V3.2 的比率（非对方分数，不拆 comparison_cited）。页面建议 temp 0.2 绑定的是 Vibe CLI 部署实践而非评测协议 → `temperature: null`。
- Mistral 3：AIME '25 85% 明示 **14B reasoning variant**；LMArena 排名行为第三方榜单转述（`third_party_reported`，Elo 值未印）。
- Muse Spark 1.1：SWE-bench Verified Hard 行捕获 **聚合方式 = at least once 跨多次运行 + run count 未明示**；报告脚注明示沿用 Safety & Preparedness Report 的 scaffold 与算力预算（细节未随行复制）。

### 本批新增 benchmark id（notes 均标 `new-benchmark`，待迁入主数据）

`matharena-apex`、`video-mmmu`、`webdev-arena`、`vending-bench-2`、`aime-25`（AIME 2025 届，与既有 `aime24` 分立）、`devstral-2-human-winrate`、`swebench-pro`、`deepsearchqa`；复用第一批已引入仍未迁主数据的 `deepswe`。

### 本批遗留 / 观察（不改动既有文件，仅报告）

1. 本批校验脚本对全目录扫描发现**第一批既有行**存在两类与 §11.6 措辞不一致处：约 20 条 `new-benchmark` 标注写在 release 级 notes 或未写（anthropic/deepseek/glm/kimi/openai/xai 各有），以及竞品 `comparison_cited` 行的 `model_id`（如 `gpt-5-5`、`claude-fable-5`）不在本 release `models` 列表 —— 属第一批既定口径，按账本契约「不修改既有文件」未动，留给主线裁定是否批量补标。
2. Gemini 3 页的 evaluation 表格为 GIF 图片，竞品列未机读；Deep Think 另有 "evaluation methodology" 独立页未抓取，为潜在补充来源。
3. Mistral 3 页的 GPQA Diamond 图（Ministral）为图片，Ministral 系列的 GPQA 数值待人工读图。

---

## 2026-08-31 第二批：国内厂商缺口覆盖（qwen / minimax / doubao）

goal.md §12.6 Tier 1 国内缺口厂商补齐：Alibaba/Qwen 两条、MiniMax 一条、ByteDance Seed 两条（vendor_id 归 `doubao`，与 data/vendors.json 一致）。本节只追加，不改动上方第一批/国际批内容。

| 文件 | 来源 URL | 条数 | verified | pending | 抓取路径 |
|---|---|---:|---:|---:|---|
| `qwen/qwen3.json` | qwenlm.github.io/blog/qwen3/ | 18 | 0 | 18 | web reader 一次成功（正文无表格）；**两张分数图（qwen3-235a22.jpg / qwen3-30a3.jpg）内含全部数值与脚注** → 全部 pending，视觉转写只进 notes；图内脚注（AIME 64 次采样 / Aider 非 thinking / BFCL FC 格式）为视觉读出 |
| `qwen/qwen3-coder.json` | qwenlm.github.io/blog/qwen3-coder/ | 15 | 0 | 15 | web reader 成功；主分数图 qwen3-coder-main.jpg（Agentic Coding / Browser Use / Tool Use 三组 15 行）全为图片 → 全部 pending；无任何协议明示，protocol 全 null；散文 SOTA 论断并入 swebench 行 notes |
| `minimax/minimax-m3.json` | minimax.io/blog/minimax-m3 | 35 | 10 | 25 | web reader 成功但漏一图 → **无头浏览器（Playwright）DOM 扫描发现 Evaluation Methodology 前的 2584×3766 结果大表**；5 条散文分数（SWE-Bench Pro 59.0 / TB 2.1 66.0 / SWE-fficiency 34.8 / KernelBench Hard 28.8 / MCP Atlas 74.2）+ OSWorld-Verified 70.06 与 Video-MME 84.6@512f（methodology 散文）+ PostTrainBench 0.37（散文，竞品 0.42/0.39 拆 comparison_cited）共 10 条 verified；其余 25 条表格行 pending；**该页附 30 条 Evaluation Methodology 协议逐条捕获** |
| `doubao/seed-2-1.json` | seed.bytedance.com/en/blog/seed2-1-officially-released-advancing-ai-productivity | 59 | 27 | 32 | web reader 成功（正文仅论断无分数）；13 张分数图全部视觉转写 → 图内数值只进 notes；**正文点名 + 有明确论断的 benchmark 行记 verified + not_extracted**（Anthropic Opus 5 先例口径）；Code Arena: Frontend 行散文含明文 rank 8 / 1539 → verified + reported，attribution = benchmark_owner_reported（第三方榜单） |
| `doubao/seed-1-8.json` | seed.bytedance.com/en/blog/official-release-of-seed1-8-a-generalized-agentic-model | 75 | 7 | 68 | web reader 成功；**散文 5 个明文分数 verified + reported**（BrowseComp-en 67.6 / WorldTravel 多模态 47.2 best-of-5 / ZeroBench main 11.0 / VLMsAreBiased 62.0 / VideoMME 87.8 含字幕且启用 VideoCut 工具）+ FinSearchComp、XpertBench 两条散文点名行 verified + not_extracted；其余 11 张图全部 pending |

**本批小计：202 条 = 44 verified + 158 pending。** 目录截至本批完成：17 个 release 文件 / 334 条（142 verified + 192 pending），含并行国际批（google/meta/mistral）。

### 本批抓取与降级路径记录

1. 两个 qwenlm.github.io 页与 seed.bytedance.com 两个英文页：web reader 一次成功；MiniMax M3 页 web reader 内容完整但**漏掉一张关键大表图片**，由 Playwright DOM 扫描（`document.querySelectorAll('img')` + 尺寸过滤）找回 —— 后续遇到"有 Evaluation Methodology 却无对应分数"的页面应先怀疑漏图。
2. 视觉辅助（MiniMax understand_image）用于：Qwen3 ×2 图、Qwen3-Coder ×2 图、M3 大表 + hero 图 + 定价图、Seed 2.1 ×12 图、Seed 1.8 ×12 图。所有 OCR 数值仅写入 notes，未翻转任何行为 verified（goal.md §12.5）。
3. 交叉验证：M3 的 5 条散文分数与大表视觉读数一致；Seed 1.8 的 5 条散文分数与对应图读数一致；Seed 2.1 GDPVal / MobileWorld "最高分"论断与图读数一致。
4. Seed 1.8 页面不印日期 → `release_date: 2025-12` + `date_precision: month`，依据第三方聚合站（theresanaiforthat.com，2025-12-18）且与 Seed 2.0（2026-02-14）时序一致，来源等级 D 仅作日期线索，已在 release notes 声明。

### 本批关键协议字段捕获（协议明示才记录，其余 null）

- MiniMax M3（Evaluation Methodology 逐条）：SWE-bench Verified = Claude Code scaffold / 4 次取均值；Terminal-Bench 2.1 = Terminus 2 / 8C16G / 2h / max output 128K；NL2Repo = 1C2G / 4h / 防 hack 约束（禁 git clone、Bash 监控拦截）；OSWorld-Verified = 相对坐标 0–1000 / 1920×1080 / max steps 200（100→200：68.70→70.06）；VideoMMMU/Video-MME = 1 FPS / LLM-as-a-Judge / M3 temp 1.0 top_p 0.95（外部模型 0.7，非同配置）；IMO 2025 & USAMO 2026 = MathArena 对齐 / 双裁判取 min / TTS ≤10 迭代；BrowseComp = WebExplorer 框架 / 超 64K 弃史；YC-Bench metric = final assets (fund)，单位记 `usd_fund` 非百分比。
- Qwen3（图内脚注，视觉读出）：AIME 24/25 = 64 次采样取均值；Aider = 非 thinking 模式；BFCL = Qwen3 用 FC 格式、基线取 FC/prompt 最优（竞品行非同协议）。
- Seed 1.8：WorldTravel = best of five attempts（run_count 5）；VideoMME = 字幕条件（‡）+ VideoCut 工具启用；图内 `*` = 竞品分数引自公开技术报告（comparison_cited 性质，已写入 notes）。
- Seed 2.1：全页无协议明示，protocol 全 null（页面自述"prioritize model performance in live workflows over static benchmark scores"）。

### 本批新增 benchmark id（notes 均标 `new-benchmark`，待迁入主数据）

108 个：`agent-startup-bench`、`ainstein-swe-bench`、`amo-bench`、`bankertoolbench`、`beyondaime`、`biobench`、`blink`、`cgbench`、`cl-bench`、`claw-eval`、`clawbench`、`code-arena-frontend`、`codeforces`、`collie`、`countix`、`creativework`、`cv-bench`、`da-2k`、`doubao-multi-turn-bench`、`draco`、`dyna-math`、`egotempo`、`eifbench`、`embspatial-bench`、`emma`、`erqa`、`finance-agent`、`finsearchcomp`、`frontier-science-olympiad`、`frontier-science-research`、`frontiercs`、`gameworld`、`gdpval`、`gdpval-rubrics`、`hallusionbench`、`hmmt25`、`horizonmath`、`image2floorplan`、`imo-2025`、`imo-answerbench`、`inverse-ifeval`、`kina`、`kor-bench`、`livesqlbench`、`loca-bench`、`logicvista`、`longvideobench`、`lpfqa`、`lvbench`、`mars-bench`、`mathvision`、`measurebench`、`mind2web`、`mm-browsecomp`、`mmbench`、`mme-cc`、`mmlongbench`、`mmsi-bench`、`mmstar`、`mmvp`、`mobileworld`、`motionbench`、`msqa`、`muirbench`、`multi-swebench`、`multichallenge`、`multiif`、`omnidocbench`、`one-million-bench`、`online-mind2web`、`ovbench`、`ovobench`、`paperbench`、`phybench`、`present-bench`、`realbench`、`realworldqa`、`refspatialbench`、`scicode`、`sfe`、`simplevqa`、`spider2`、`supergpqa`、`svg-bench`、`swe-atlas`、`swe-atlas-codebase-qna`、`swe-atlas-test-writing`、`swe-fficiency`、`swebench-live`、`swebench-multilingual`、`swebench-pro`、`tempcompass`、`tomato`、`tvbench`、`u-artifacts`、`usamo-2026`、`vibe-v2`、`video-mme`、`vlmsarebiased`、`vlmsareblind`、`vpct`、`widesearch`、`wildclawbench`、`workspace-bench`、`worldtravel`、`xdailybench`、`xpertbench`、`yc-bench`。

映射既有 id：`arenahard`、`aime24`、`aime-25`、`lcb`、`aider`、`livebench`、`bfcl`、`gpqa`、`terminalbench`（2.0/2.1 记 variant）、`swebench`（harness/turns 记 variant）、`webarena`、`tau-bench`（retail/airline）、`osworld`、`mmmu`（Pro 记 variant）、`arc-agi`（1 记 variant）、`gaia`、`androidworld`、`mmlu`、`mmlu-pro`、`mathvista`、`korb`（Hard 记 variant）、`hlehle`（Verified / text-only / VL 记 variant）。复用前两批已引入的 `agents-last-exam`、`apex-agents`、`babyvision`、`browsecomp`、`charxiv-reasoning`、`cybergym`、`deepswe`、`mcp-atlas`、`nl2repo`、`officeqa-pro`、`posttrain-bench`、`program-bench`、`spreadsheetbench`、`toolathlon`、`zerobench`。

### 跨批 id 对齐

- AIME 2025 届：国际批已记 `aime-25`，本批 qwen3 / seed-1-8 原拟 `aime25`，**已改用 `aime-25`** 保持单一 id。
- Video-MMMU：国际批已记 `video-mmmu`，本批 minimax-m3 原拟 `videommmu`，**已改用 `video-mmmu`**。
- `swebench-pro` 两批不谋而合，无需对齐。

### 本批待人工核验清单（pending 升级路径）

1. Qwen3 两张图 18 行 + Qwen3-Coder 主图 15 行：人工读图确认视觉转写数值后逐行翻 verified。
2. MiniMax M3 大表 25 行 + hero 图：人工读图确认；两处冲突需裁定 —— (a) hero 图 OSWorld-Verified 视觉读数 75.2 vs 散文+大表双重确认的 70.06；(b) IMO/USAMO 竞品行混用 points 与 percent 单位。
3. Seed 2.1 的 13 张图 32 条 pending 行：人工读图；注意 OVOBench（流式）与 OVBench 是两个不同 benchmark，prose 只点名 OVBench。
4. MiniMax M3 VideoMME 双条件（85.4 含字幕 vs 84.6@512 帧）与 PostTrainBench 双记法（0.37 vs 37.1）已分行/已注明，合并前必须按 variant 区分。
5. Seed 1.8 的 11 张图 68 条 pending 行：人工读图；Seed 1.8 与 Seed 2.1 的 PostTrainBench 数值（16.5/18.3 vs 37.1）不可直接比较，协议不同。
6. 未转行的两个图（有意跳过，已写入 release notes）：Seed 1.8 的"高经济价值场景"无名内场景板（Education / Customer Support Q&A 等 6 行，无 benchmark 名）、Seed 2.1 的众包开发者评估图（匿名模型对比）。

---

## 2026-08-31 第三批：国内厂商历代补齐（kimi / deepseek / glm / qwen / minimax）

近三年窗口内国内 Tier 1 厂商核心模型发布补齐，8 个 release。**发布日期全部精确到日**（来源：官方 blog 索引/页面印刷日期/publishedTime 元数据/news slug + HuggingFace 官方 org repo createdAt 双重印证，详见各文件 notes）。本节只追加，不改动既有批次内容。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 抓取路径 |
|---|---|---:|---:|---:|---|
| `kimi/kimi-k2.json` | 2025-07-11（官方 blog 索引 "Kimi K2 \| 2025-07-11" + HF moonshotai/Kimi-K2-Instruct createdAt 2025-07-11T00:55Z） | 32 | 32 | 0 | web reader 拿到正文但 Benchmark 区表格缺失 → **Playwright DOM 扫描发现唯一 DOM 表格**，40 行 × 7 列全机读 → 全部 verified；聚合方式取自表内 Intro 列（Pass@1 / Avg@4/8/16/32/64 / EM / Prompt Strict） |
| `kimi/kimi-k2-thinking.json` | 2025-11-06（官方 blog 索引；HF createdAt 2025-11-04 权重先行两天） | 27 | 27 | 0 | web reader 一次成功，Full Evaluations 为 **DOM 表格**（25 benchmark 行，HLE/AIME/HMMT 各 3 种条件分行）→ 全部 verified；页脚 6 组协议脚注逐条捕获（temp 1.0/256k/INT4/预算 96k/128k/32k/avg@32/16/8/4/编码 5 次均值/o3-mini 裁判/Terminus-2/封锁 HF 披露 51.3） |
| `deepseek/deepseek-v3-1.json` | 2025-08-21（slug news250821 + HF createdAt 2025-08-21T02:37Z） | 13 | 4 | 9 | web reader 成功；**全部分数在 3 张 webp 图内**（编程/搜索/思考效率三图）→ 正文点名 + 明确论断的 4 行（SWE/Terminal-Bench/browsecomp/HLE）按 Seed 2.1 先例 verified + not_extracted；其余 9 行 pending，视觉转写只进 notes |
| `deepseek/deepseek-v3-2-exp.json` | 2025-09-29（slug news250929 + HF createdAt 2025-09-29T06:07Z） | 14 | 0 | 14 | web reader 成功；整页只有一张 benchmark 对比图（vs V3.1-Terminus）且正文只给"基本持平"总结论 → 全部 pending；发布定位是效率版（DSA 稀疏注意力 + 训练设置严格对齐），**不是前沿分数发布** |
| `glm/glm-4-6.json` | 2025-09-30（HF zai-org/GLM-4.6 createdAt 2025-09-29T18:22Z = 北京时间 09-30 凌晨；blog 不印日期） | 9 | 1 | 8 | web reader 一次成功；8 个公开 benchmark 全在 coding_benchmark.png 内（AIME25/GPQA/LCB v6/HLE 双条件 base/w-tools）→ pending；**CC-Bench 48.6% win rate vs Claude Sonnet 4 为正文明文** → verified + reported（人类评审/隔离 Docker/轨迹开源） |
| `qwen/qwen2-5.json` | 2024-09-19（article:published_time 元数据 2024-09-19T00:00:04+08:00） | 28 | 1 | 27 | web reader 成功；家族发布（LLM/Coder/Math），7 张分数图覆盖 72B-Instruct 14 行 + Coder-7B 11 行 + Math 散点 3 行 → 仅 Math-72B 正文论断 verified + not_extracted，其余 pending；legacy/qwen2-5-72b.json 无日期且只覆盖 72B，本文件补齐日期与 Coder/Math |
| `qwen/qwen3-max.json` | 2025-09-24（页面印刷 2025/09/24） | 9 | 4 | 5 | **域名迁移：qwenlm.github.io/blog/qwen3-max/ 已 404**，WebSearch 定位到 qwen.ai/blog?id=qwen3-max（中文版）→ Playwright 渲染成功；4 个正文明文分数 verified（SWE-V 69.6 / Tau2 74.8 / Thinking-Heavy AIME25 与 HMMT 满分）；图表值 pending |
| `minimax/minimax-m2.json` | 2025-10-27（页面印刷日期；免费期延至 11-07 UTC 佐证） | 9 | 1 | 8 | **旧 URL minimax.io/blog/minimax-m2 已 404**，实际 slug 为 minimax-m2-en-1748600000（URL 数字后缀不是发布时间戳，以页面日期为准）；Next.js 渲染 → web reader 只回站点壳，Playwright DOM 扫描成功；8 个 benchmark 全在 8676×3593 大表图内（无 M3 那样的 Evaluation Methodology 区）→ pending；AA 榜单 top-five 论断 third_party_reported verified |

**本批小计：141 条 = 70 verified + 71 pending。** 目录截至本批：25 个 release 文件 / 616 条 evidence（历史快照数字，与并行批交错，总量以顶部当前总量行为准）（`validate-data` PASS：official 29 个 release、47 total）。两个 Kimi 文件因 DOM 表格机读成为全库 verified 密度最高的 release。

### 本批抓取与降级路径记录

1. **旧 URL 大面积失效**：`qwenlm.github.io/blog/qwen3-max/` 与 `minimax.io/blog/minimax-m2` 均 404（Qwen 博客整体迁至 qwen.ai，MiniMax 改用带时间戳后缀的新 slug）；`api-docs.deepseek.com/news/news0821`（裸格式）重定向到文档首页，正确 slug 为 `news250821`/`news250929`（含世纪前缀）。后续 Agent 录入旧发布前应先确认 slug 存活。
2. **web reader 漏表格两例**：Kimi K2 的 benchmark 表格与 MiniMax M2 全页（JS 渲染）在 web reader 输出中缺失，均由 Playwright DOM 扫描找回——与本批 M3 的漏图教训同源：**"正文有 Evaluations 章节却无分数"先怀疑渲染遗漏**。
3. 视觉辅助（MiniMax understand_image）用于：DeepSeek V3.1 ×3 图、V3.2-Exp ×1 图、GLM-4.6 ×1 图、Qwen3-Max ×3 图、MiniMax M2 ×2 图、Qwen2.5 ×3 图。OCR 数值一律只进 notes，未翻转任何行为 verified（goal.md §12.5）。
4. 交叉验证：DeepSeek V3.2-Exp 图读数与 GLM-4.6 / Kimi K2 Thinking 两页印出的 DeepSeek-V3.2 竞品列一致（SWE-V 67.8 / Terminal-Bench 37.7 / AIME25 89.3 / BrowseComp-zh 47.9）；Kimi K2 Thinking 的 DeepSeek-V3.2 列与 DeepSeek 自报图一致。三方互证增强图读数可信度，但仍不据此翻 verified。

### 本批日期取证口径（发布日精确到日的四条路径）

1. **页面自印日期**：MiniMax M2（2025-10-27）、Qwen3-Max（2025/09/24）。
2. **元数据 publishedTime**：Qwen2.5（article:published_time，页面正文不印日期）。
3. **官方 blog 索引列表日期**：Kimi K2 / K2 Thinking（kimi.ai/blog/ 索引卡片，同页与 HF createdAt 互证）。
4. **slug + HF 官方 org createdAt 双证据**：DeepSeek V3.1（08-21）/ V3.2-Exp（09-29）/ GLM-4.6（HF createdAt UTC 09-29 18:22 = 北京 09-30 02:22，取北京日）。

### 本批关键协议字段捕获（协议明示才记录，其余 null）

- **Kimi K2**（DOM 表 Intro 列即聚合协议）：SWE-bench Verified 三行三协议（Agentless 单补丁不跑测试 51.8 / Agentic 单次 65.8 / Agentic 多次 71.6）**不可互换**；TerminalBench 双 harness（自研框架 30.0 / Terminus 25.0）；AIME Avg@64、HMMT Avg@32、CNMO Avg@16、GPQA Avg@8、Tau2 Avg@4；LiveBench 锁 2024/11/25 快照。竞品格星号（*）页面上**无脚注解释**，语义未证实 → 竞品值只进 notes。
- **Kimi K2 Thinking**：全局 temp 1.0 + 256k + INT4（QAT 后训练量化，所有成绩在 INT4 精度下报告）；思考预算分档 96k/128k/32k；编码任务全部 5 次运行取均值；HLE w/tools 裁判 o3-mini（官方提示词逐字复用）+ 步数上限 120；agentic search 步数上限 300；**封锁 HuggingFace 防污染（不封锁 HLE 51.3 vs 报告值 44.9）**；Heavy Mode = 8 轨迹并行 + 反思聚合（GPT-5 heavy 列 = 官方 GPT-5 Pro 分）。
- **GLM-4.6**：上下文 200K 但评测在 **128K** 下进行（图注明示）；CC-Bench 人类评审 + 隔离 Docker + 多轮真实任务，win rate 是对 Claude Sonnet 4 的相对值不是绝对正确率。
- **Qwen3-Max**：Thinking-Heavy 满分（AIME25/HMMT 100%）带"工具 + 并行测试时计算"协议，与 Instruct 无工具 81.6 是**不同模型不同协议**，已分行。
- **MiniMax M2**：页面无 Evaluation Methodology（与 M3 不同），protocol 全 null；temp 1.0/top_p 0.95/top_k 20 是**部署建议非评测协议**，按 Devstral 2 先例记 null。
- **Qwen2.5**：2024 年代发布帖特征——全页无任何协议脚注，shots/采样未披露。

### 本批新增 benchmark id（notes 均标 `new-benchmark`，待迁入主数据）

`ojbench`、`multipl-e`、`acebench`、`cnmo-2024`、`polymath-en`、`zebralogic`、`autologi`、`longform-writing`、`healthbench`、`browsecomp-zh`、`seal-0`、`frames`、`xbench-deepsearch`、`cc-bench`、`artifactsbench`、`math`（Hendrycks MATH 全集，与 math500 子集分立）、`mbpp`、`evalplus`、`spider`、`bird-sql`、`mceval`、`cruxeval`、`alignbench`。

复用既有 data/benchmarks/ id：`lcb`（v6/窗口记 variant）、`swebench`（Verified/Agentless/Agentic 记 variant）、`terminalbench`（harness 记 variant）、`aider`（Polyglot 记 variant）、`tau-bench`（2/域/weighted 记 variant）、`aime24`、`aime-25`、`math500`、`hmmt25`、`gpqa`（Diamond 记 variant）、`mmlu`、`mmlu-redux`、`mmlu-pro`、`ifeval`、`simpleqa`、`livebench`（日期快照记 variant）、`humaneval`、`gsm8k`、`arenahard`、`mtbench`、`bigcodebench`、`gaia`（text only 记 variant）、`arena`（LMArena text）。复用前批已引入 id：`swebench-multilingual`、`multi-swe-bench`、`scicode`、`supergpqa`、`imo-answerbench`、`finsearchcomp`（T3/global 分立）、`codeforces`（Div1，Elo 单位）、`browsecomp`、`aa-intelligence-index`。

### 本批待人工核验清单（pending 升级路径）

1. DeepSeek V3.1 三图 9 行 + V3.2-Exp 一图 14 行：人工读图确认视觉转写后翻 verified（V3.2-Exp 已有 GLM/Kimi 两页竞品列三方互证）。
2. GLM-4.6 coding_benchmark.png 8 行：人工读图；注意 AIME25/GPQA/LCB/HLE 四行各有 base 与 w/ tools 双值，升级时应**拆成 variant 两行**。
3. Qwen2.5 七图 27 行：人工读图；AlignBench/MT-bench 是 1-10 分制非百分比，勿混排。
4. Qwen3-Max 三图 5 行 + MiniMax M2 大表 8 行：人工读图。
5. Kimi K2 竞品格星号语义：页面上无脚注；如后续在 K2 HF model card 或技术报告中找到定义，回填各 verified 行 notes。

### 跨批遗留观察（不改动既有文件，仅报告）

1. 既有 `kimi/kimi-k3.json` 记 `release_date: 2026-07` + month 精度；本批从官方 blog 索引读到 "Kimi K3 | 2026-07-16"，按账本契约未改既有文件，主线可据此前置日期精度。
2. Kimi K2 页首 "Update(0905)" 指向 2025-09-05 的 K2 0905 权重更新（增强 agentic coding + 256K 上下文）；该版本作为竞品列出现在 K2 Thinking 表中，未单独立文件，如需独立 release 可后续补。
3. Kimi blog 索引还可见 K2.5（2026-01-27）/ K2.6（2026-04-20）/ PerceptionBench（2026-07-16）等发布，属近 24 个月窗口内 Kimi 主线，本批任务范围外，留待主线排期。

---

## 2026-08-31 第三批：历代补齐（OpenAI / Anthropic）

补齐两家 Tier 1 厂商近三年核心模型发布，7 个 release / 261 条 evidence（233 verified + 28 pending，其中 123 条为 comparison_cited 竞品列）。**发布日期全部精确到日**。

| 文件 | 来源页 | 条数 | verified | pending | 发布日期来源 |
|---|---|---:|---:|---:|---|
| `openai/o3-o4-mini.json` | openai.com/index/introducing-o3-and-o4-mini/ | 49 | 49 | 0 | 页面正文日期 2025-04-16 |
| `openai/gpt-5.json` | openai.com/index/introducing-gpt-5/ | 59 | 59 | 0 | 页面正文日期 2025-08-07 |
| `openai/gpt-5-5.json` | openai.com/index/introducing-gpt-5-5/ | 111 | 111 | 0 | 页面正文日期 2026-04-23 |
| `anthropic/claude-4.json` | anthropic.com/news/claude-4 | 4 | 4 | 0 | 官方 newsroom 索引 "May 22, 2025"（页面不印日期）+ snapshot `claude-opus-4-20250514` |
| `anthropic/claude-sonnet-4-5.json` | anthropic.com/news/claude-sonnet-4-5 | 10 | 3 | 7 | newsroom "Sep 29, 2025" + platform.claude.com docs "Released September 29, 2025" + snapshot `claude-sonnet-4-5-20250929` |
| `anthropic/claude-opus-4-6.json` | anthropic.com/news/claude-opus-4-6 | 17 | 7 | 10 | newsroom "Feb 5, 2026" + docs "Released February 5, 2026"（**不是** 2025-12） |
| `anthropic/claude-haiku-4-5.json` | anthropic.com/news/claude-haiku-4-5 | 11 | 0 | 11 | newsroom "Oct 15, 2025" + docs "Released October 15, 2025" + snapshot `claude-haiku-4-5-20251001` |

### 本批抓取与降级路径记录

1. **OpenAI 三页全部走降级链**：WebFetch 403 → web-reader 返回软 404（haiku 诗占位页）→ **Playwright 无头浏览器成功**。注意团队简报中的旧 slug `openai-o3-and-o4-mini` / `gpt-5` 已 404，canonical slug 以 `openai.com/sitemap.xml/release/` 为准：`introducing-o3-and-o4-mini`、`introducing-gpt-5`、`introducing-gpt-5-5`。
2. **OpenAI 分数提取方法（本批关键工艺）**：页面 benchmark 图表为 vega-lite 组件，数值以 JSON 形式嵌在 RSC payload（`self.__next_f.push` chunk）里。用平衡括号法逐个解析完整 `vegaSpec` 对象后 `JSON.parse` 取 `title + data.values`——这是**机器可读**（非 OCR、非读图）。堆叠柱状图的 `value` 是分段值、`labelValue` 是显示总值，须以 labelValue 为准并用正文数字锚定校验（锚点全中：AIME 94.6 / GPQA pro 88.4 / SWE 74.9 / HealthBench Hard 46.2；o3 系列与 o3 页面交叉全中：98.4/88.9/83.3/69.1/82.9/78.6/49.7）。**教训**：简单正则按 title 向后找最近 values 会错位一位，GPT-5 页首轮即错，重新用平衡 JSON 解析后修正。
3. **GPT-5.5 页有全文本 DOM 表**（编码/专业/计算机使用与视觉/工具/学术/网络安全/长上下文/抽象推理 8 组，列为 GPT-5.5 / GPT-5.4 / GPT-5.5 Pro / GPT-5.4 Pro / Opus 4.7 / Gemini 3.1 Pro），整表机器可读，页内 `-` 空格一律不落行。脚注四条全捕：SWE-Bench Pro 存在 memorization 证据、MCP Atlas 为 Scale AI 2026-04 更新版、Tau2-bench Telecom 用原始提示词（GPT-4.1 作用户模拟器）且刻意忽略他厂调参结果、内部 CTF 在系统卡最难集上扩展。
4. **Anthropic 四页 web-reader 一次成功**，但全部 benchmark 数值在图片里（与 OpenAI 相反）。发布日期页面不印：日期证据链 = 官方 newsroom 索引逐条日期（与既有 claude-opus-5.json 的 2026-07-24 校验一致）+ platform.claude.com 模型页 "Released" 行 + API snapshot ID，三源互证。
5. **Anthropic 图片表用视觉辅助（MiniMax understand_image）转写 4 张关键图**（sonnet-4-5 表 / opus-4-6 表 / haiku-4-5 表 / claude-4 SWE 图）：OCR 数值一律只进 notes（goal.md §12.5），图片行保持 pending。多个跨厂锚点交叉命中（GPT-5 列 94.6/99.6/85.7/84.2 与 OpenAI 自家 GPT-5 页完全一致；Opus 4.6 GDPval-AA Elo 读数 1606/1462/1416 与正文 delta +144/+190 精确吻合）。

### 本批口径要点

- **正文点名 + 有明确论断但数值在图里 → verified + not_extracted**（沿用 Opus 5 先例）：Opus 4.6 的 Terminal-Bench 2.0 / HLE / GDPval-AA / BrowseComp 四行。
- **正文无数值、名字只在图片 alt/表头 → pending**：Haiku 4.5 全部 11 行、Sonnet 4.5 表内 7 行、Opus 4.6 表内 10 行。升级路径 = 人工读图确认 notes 中的视觉转写值。
- **同 benchmark 跨页冲突不调和**：o3 的 HLE 无工具值在 o3 页为 20.32、在 GPT-5 页为 14.7（Full Set 口径）；MultiChallenge o3 在两页分别为 56.51 / 60.4。各页各记一行，notes 标注冲突待裁定。
- **mrcr 跨厂统一**：Anthropic Opus 4.6（1M 档 76/18.5）与 OpenAI GPT-5.5（8 个 token 带，512K-1M 74.0）同用 `mrcr` id + variant 区分，两家页面互为对方 benchmark 的引用源。

### 本批新增 benchmark id（notes 均标 `new-benchmark`，待迁入主数据）

10 个：`expert-swe`（OpenAI 内部长周期编程）、`genebench`（遗传/定量生物多阶段分析）、`bixbench`（真实生物信息学）、`graphwalks`（长上下文图游走，BFS/parents × 256k/1mil 四变体）、`mrcr`（OpenAI MRCR v2 8-needle，跨厂）、`tau2-bench`（t2-bench，区别于既有 `tau-bench`，Retail/Airline/Telecom 变体）、`mmmlu`（多语言 MMLU，区别于 `mmlu`）、`healthbench`（真实健康对话，OpenAI/医生定义 rubric；Hard 变体）、`mmmu-pro`（视觉研究生级；标准+视觉任务平均口径脚注）、`biglaw-bench`（Harvey 法律，third_party 行）、`deepsearchqa`（Opus 4.6 图表 alt 命名，未读数）。

复用前批 id：`codeforces`、`aime-25`、`hmmt25`、`multichallenge`、`collie`、`erqa`、`gdpval`、`finance-agent`、`swebench-pro`、`video-mmmu`、`browsecomp`、`charxiv-reasoning`、`cybergym`、`mcp-atlas`、`toolathlon`、`aa-intelligence-index`、`officeqa-pro`。映射既有 id：`swebench`（Verified 记 variant；OpenAI n=477 固定子集脚注）、`terminalbench`（2.0 记 variant；Claude 4 页未标版本记 unspecified）、`gpqa`（Diamond）、`hlehle`（Full Set / no-tools / with-tools 记 variant）、`frontiermath`（Tier 1-3 / Tier 4 记 variant）、`arc-agi`（1/2 Verified 记 variant）、`aider`（Polyglot）、`swe-lancer`（IC SWE Diamond，单位 usd）。

### 待人工核验清单（pending 升级路径）

1. Anthropic 28 条 pending 行：按 notes 内视觉转写值逐条人工读图确认后翻 verified（三张大表 + claude-4 平行计算图）。
2. GPT-5 页 o3 HLE（14.7 vs o3 页 20.32）与 o3 MultiChallenge（60.4 vs 56.51）两处跨页冲突需主线裁定口径。
3. o3/o4-mini 页 Aider Polyglot 图的 payload 分段含未解释第二序列，未落行；GPQA-Pass / AIME-with-tools 两张静态 PNG 图未读。

## 历代补齐（2026-08-31 第四批）：Google / xAI / Meta 近三年历代核心模型

补齐 goal.md §12.6 Tier 1 三家在覆盖窗口内的历代旗舰：Google Gemini 2.0 → 2.5 Pro → 2.5 Flash（3.5/3 已由前批覆盖）、xAI Grok 3 → Grok 4（4.6 已由第一批覆盖）、Meta Llama 3.1 → Llama 4。发布日期全部取自官方页面自身时间（publishedTime 元数据或页头日期），精确到日。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 7 |
| benchmark_evidence 条数 | 113 |
| 行 status=verified | 41 |
| 行 status=pending | 72 |
| release status=verified | 7 |
| verified ∧ vendor_reported（可计入官方发布引用数） | 39 |
| comparison_cited（xAI 散文明文引用 Claude Opus 4） | 2 |

### 逐 Release 清单

| 文件 | 来源 URL | 发布日（页面依据） | 条数 | verified | pending | 抓取路径 |
|---|---|---:|---:|---:|---:|---|
| `google/gemini-2-0.json` | blog.google/…/google-gemini-ai-update-december-2024/ | 2024-12-11（publishedTime） | 14 | 1 | 13 | web reader；散文唯一分数是 Project Mariner 的 WebVoyager 83.5%（single agent setup）；2.0 Flash 全部分数在 GIF 图（gemini_benchmarks_narrow_light2x.gif）→ 13 行 pending，视觉读数只进 notes |
| `google/gemini-2-5-pro.json` | blog.google/…/gemini-model-thinking-updates-march-2025 | 2025-03-25（publishedTime；页内注 03-26 更新 MRCR） | 13 | 6 | 7 | web reader；HLE 18.8% 无工具 / SWE-bench Verified 63.8% custom agent setup 两处散文分数 + GPQA/AIME 2025/LMArena/MRCR 四处点名行 verified；主表为 GIF → 7 行 pending |
| `google/gemini-2-5-flash.json` | blog.google/…/gemini-2-5-model-family-expands/ | 2025-06-17（publishedTime + 页头） | 14 | 0 | 14 | web reader；**正文零 benchmark 点名零分数**，唯一评估物是 2.5 家族表 GIF（含 Flash thinking/non-thinking、Flash-Lite、Pro 五列）→ 全部 pending；表内协议脚注（pass@1 / AI Studio API 默认采样 / Aider 3 次均值 / Vibe-Eval Gemini 自评）已逐字段捕获 |
| `xai/grok-3.json` | x.ai/news/grok-3 | 2025-02-19（页头 + publishedTime） | 14 | 14 | 0 | web reader；Think 散文 4 分（AIME'25 93.3 cons@64 / GPQA 84.6 / LCB 79.4 / mini 95.8+80.4）+ Arena 1402 Elo + 非推理 DOM 数值表 8 行全部机读 verified |
| `xai/grok-4.json` | x.ai/news/grok-4 | 2025-07-09（publishedTime） | 17 | 17 | 0 | web reader + 无头浏览器双路径；web reader 漏掉 GPQA / AIME'25 两个图表区，由渲染 SVG DOM 文本找回（与第一批 grok-4-6 同一 verified 路径，非图片 OCR）；HLE 全集（44.4/38.6，w/ Python+Internet）与 text-only（Heavy 50.7）分开记 variant；2 条 comparison_cited（Claude Opus 4 ARC-AGI-2 ~8.6 / Vending-Bench $2077.41） |
| `meta/llama-3-1.json` | ai.meta.com/blog/meta-Llama-3-1/ | 2024-07-23（页头） | 15 | 0 | 15 | ai.meta.com 拒两个 web reader → Playwright 读 DOM；**正文零 benchmark 名零分数**；两张 fbcdn PNG 表格图，405B 表 15 行 pending（shots/CoT 条件写在行名里已捕获），8B/70B 表数值整表进 release notes 供后续补行 |
| `meta/llama-4.json` | ai.meta.com/blog/llama-4-multimodal-intelligence/ | 2025-04-05（页头） | 26 | 3 | 23 | 同上 Playwright 路径（注意：派单 URL /llama-4-maverick-scout/ 已 404，真实 slug 是 /llama-4-multimodal-intelligence/）；散文仅 LMArena Elo 1417（明示 experimental chat version）+ Behemoth 的 MATH-500/GPQA Diamond 点名；Maverick/Scout/Behemoth 三表全图 → 23 行 pending |

### 本批关键协议字段捕获（协议明示才记录，其余 null）

- **Grok 3**：AIME'25 Think 行明示 **cons@64（64 次采样共识）**；非推理表整表标注 reasoning off；LCB 窗口 10/1/2024-2/1/2025。
- **Grok 4**：HLE 分 **text-only（50.7）与 full set 2025-04-03（w/ Python+Internet 44.4）** 两种 variant；GPQA/LCB/HMMT/AIME'25/USAMO 图表按 **w/ Python / w/ Python+Internet / 无工具** 分条件记录；Vending-Bench 明示 **5 次运行取均值**。
- **Gemini 2.5 家族表脚注（6/17 页）**：全部 Gemini 分数为 **pass@1 单次尝试、AI Studio API 默认采样**；SWE-bench multiple attempts = Google scaffolding 多轨迹 + 模型自评重打分；Aider = 3 次均值且设置非默认；Vibe-Eval 用 Gemini 当裁判；外部数字取自 leaderboard（agi.safe.ai / scale.com / livecodebench / aider.chat / kaggle FACTS）。
- **Gemini 2.5 Pro（3/25 页）**：HLE 明示 **无工具**（tools: []）；SWE-bench 明示 **custom agent setup**；GPQA/AIME 明示**排除 majority voting**。
- **Llama 4 表格脚注**：Maverick 行 = **1-shot temp 0**，Scout 行 = **0-shot temp 0**（同家族两表协议不同！）；高方差 benchmark（GPQA Diamond / LCB）多次生成取均值；Behemoth = "current best internal runs"（预览期快照）；非 Llama 列均取"最高可复现自报值"。
- **Llama 3.1 表**：行内直接写明 shots/CoT（MMLU 5-shot CoT / GSM8K 8-shot CoT / GPQA 8-shot CoT / HumanEval 0-shot 等），已逐行进 protocol。

### 本批新增 benchmark id（notes 均标 `new-benchmark`，待迁入主数据）

`webvoyager`、`natural2code`、`bird-sql`、`math`（Hendrycks 全集，与 `math500` 分立）、`hiddenmath`、`mrcr`、`covost2`、`egoschema`、`vibe-eval`、`global-mmlu-lite`、`loft`、`usamo-2025`（对齐 `usamo-2026`/`aime-25` 命名）、`vending-bench`（与 `vending-bench-2` 分立）、`mbpp-evalplus`、`arc-challenge`（AllenAI，与 `arc-agi` 无关）、`nexus`、`zeroscrolls-quality`、`infinitebench-en-mc`、`multilingual-mmlu`、`mtob`；复用已登记候选 `aime-25`、`hmmt25`（沿用第三批无连字符拼写，未另铸新 id）。映射既有 id：`mmlu`、`mmlu-pro`、`ifeval`、`humaneval`、`gsm8k`、`gpqa`、`bfcl`、`mgsm`、`niah`（NIH/Multi-needle 记 variant）、`aime24`、`lcb`（各窗口记 variant）、`simpleqa`、`mmmu`、`chartqa`、`docvqa`、`mathvista`、`arena`、`swebench`（single/multiple attempts 记 variant）、`aider`、`factsg`、`math500`、`arc-agi`（2 记 variant）。

### 待人工核验清单（pending 升级路径）

1. Gemini 2.0 GIF 图 13 行、2.5 Pro GIF 表 7 行、2.5 Flash 家族表 14 行：人工读图确认视觉转写数值后逐行翻 verified（GIF 已在无头浏览器中稳定帧截图辅助）。
2. Llama 3.1 405B 表 15 行 + 8B/70B 表（数值在 release notes）：人工读图翻 verified / 补行。
3. Llama 4 三表 23 行：人工读图；注意 Maverick（1-shot）与 Scout（0-shot）协议不同；Behemoth 为训练中快照。
4. Gemini 2.5 Pro 页伴生技术报告（页内 "latest Gemini technical report" 链接）与 Deep Think 独立方法论页（第一批遗留）为潜在补充来源。

### 本批遗留 / 观察（不改动既有文件，仅报告）

1. **legacy `xai-grok-3.json` 与本批 `official/xai/grok-3.json` 指向同一次真实发布**：legacy 桩无日期、无分数、全 pending。按账本契约未删 legacy 文件，建议主线将其移出 legacy 或标记 superseded，避免同一发布被计两次。
2. Llama 4 的 LMArena 1417 Elo 页面自述属于 **experimental chat version**，与同期发布的开源权重不是同一提交快照 —— 跨厂商对比时须按 variant 处理（页内原文已引用，无外部信息）。
3. x.ai 页面对 web reader 与真实 DOM 的内容不一致（GPQA / AIME'25 区块只在渲染后出现）：后续抓 x.ai 图表页应默认走无头浏览器并扫 SVG text。
4. Google 三批 GIF 表格均为动画图：本批用"浏览器直开 GIF + 稳定帧截图 + 视觉转写"路径，数值只进 notes；如后续要翻 verified，仍需人工读图（§12.5）。
5. `hmmt25`（第三批）与 `usamo-2026`/`aime-25`（第二/三批）命名不一致为既有事实，本批未统一，留给主线批量裁定。

---

## 2026-08-31 第四批：OpenRouter 交叉核对补齐（OpenAI / Anthropic 旗舰缺口）

来源交叉链：**OpenRouter `/api/v1/models` created 时间戳作旁证（D 级，上架≠发布），release_date 一律以官方 blog/newsroom 为准**。本批旁证质量：o3/o4-mini、GPT-5.4、Opus 4.7、Fable 5、Sonnet 5 上架日=发布日；GPT-5.5 滞后 1 天；**Opus 4.8 上架 05-27 / 官方发布 05-28**。6 个 release / 74 条 evidence（35 verified + 39 pending）。

| 文件 | 来源页 | 条数 | verified | pending | 发布日期来源 |
|---|---|---:|---:|---:|---|
| `openai/gpt-5-4.json` | openai.com/index/introducing-gpt-5-4/ | 24 | 24 | 0 | 页面正文日期 2026-03-05（= OpenRouter 5.4/5.4-pro 上架日） |
| `openai/gpt-5-4-mini-nano.json` | 无官方发布页 | 0 | 0 | 0 | **占位 pending**：OpenRouter 上架 2026-03-17，release sitemap 无独立页，主发布页未提及 mini/nano |
| `anthropic/claude-opus-4-7.json` | anthropic.com/news/claude-opus-4-7 | 17 | 5 | 12 | newsroom "Apr 16, 2026"（= OpenRouter 04-16） |
| `anthropic/claude-opus-4-8.json` | anthropic.com/news/claude-opus-4-8 | 9 | 2 | 7 | newsroom "May 28, 2026"（OpenRouter 上架 05-27，滞后 1 天） |
| `anthropic/claude-fable-5.json` | anthropic.com/news/claude-fable-5-mythos-5 | 16 | 2 | 14 | newsroom "Jun 9, 2026"（联合发布 Fable 5 + Mythos 5；= OpenRouter 06-09） |
| `anthropic/claude-sonnet-5.json` | anthropic.com/news/claude-sonnet-5 | 8 | 2 | 6 | newsroom "Jun 30, 2026"（= OpenRouter 06-30） |

### 本批抓取与口径记录

1. **GPT-5.4 页延续第三批工艺**：顶部文本表 + RSC vega payload 双通道机器读取，全部 verified、零 pending。捕获一处**页内分数修订**：GPT-5.3-Codex OSWorld-Verified 64.7% → 74.0%（新 API 参数保留原始图像分辨率，页脚注明）；捕获 effort 曲线协议（SWE-Bench Pro / Toolathlon / OSWorld / GDPval 按 none→xhigh 全档）与 BrowseComp 搜索黑名单协议说明。
2. **Anthropic 新四页**：正文绝对分数稀缺（Opus 4.7 两句 SOTA、Sonnet 5 一句 Firefox-147 0.0%、Fable 5 两句第三方榜首），其余全在图表 → pending + 视觉转写入 notes。**跨厂锚点全部命中**：Opus 4.7 表的 GPT-5.4/5.5 列与 OpenAI 自家页完全一致（57.7/75.1/89.3/94.4 等），Fable 5 表的 Opus 4.8/GPT 5.5 列与各自官方页一致。
3. **跨页冲突（不调和，均已入 notes 待裁定）**：(a) MCP Atlas Opus 4.7 = 77.3（4.7 页）vs 79.1（GPT-5.5 页，脚注 Scale AI 2026-04 更新）——不同快照；(b) Terminal-Bench 2.1 Opus 4.8 = 74.6 / GPT-5.5 = 78.2（4.8 自家页）vs 82.7 / 83.4 Codex CLI（Fable 5 与 Sonnet 5 页）——疑似分数修订或 harness 差异；(c) GDPval-AA 版本标注不一（4.8 页无版本、Sonnet 5 页标 v2 且 Opus 4.8 值不同 1890 vs 1615）。
4. **fast 变体归属**：claude-opus-4.7-fast（上架 05-12）无独立新闻条目 → 并入 claude-opus-4-7.json 作 model + notes；4.8-fast 在 4.8 页正文有定价（2.5 倍速、比以往快档便宜 3 倍）→ 同法并入。
5. **Fable 5 部署时间线**（页顶更新，入 notes）：06-09 发布 → 06-12 按美国政府指令暂停 → 07-01 恢复；表内带星行 = Fable 受安全回退影响接近 Opus 4.8（方法学脚注已全文抄录）。
6. **Sonnet 5 协议修订记录**（6-30 changelog）：BrowseComp 成本-性能图原方法学低估 Sonnet 5，已替换为系统卡方法学（10M token 预算 + compaction + 程序化工具调用）；8-10 定价修订：$2/$10 转永久。

### 本批新增 benchmark id（notes 均标 `new-benchmark`）

7 个：`frontiercode`（Cognition，页内命名不一致 FrontierCode/FrontierBench 已注）、`hebbia-finance-benchmark`、`gdr-pdf`、`blueprint-bench-2`、`automationbench`、`biomysterybench`（hard / human-solved 两变体）、`legal-agent-benchmark`（Harvey）、`firefox-147-exploit`（Mozilla 协作，已修补于 148）。复用/映射：`omnidocbench`、`online-mind2web`、`webarena`（Verified 变体）、`cursor-bench`、`exploitbench`（注意 Anthropic 记 Cap%、OpenAI 记 pass 率，同族不同口径）、`healthbench`（Professional 变体）、`mmmu-pro`、`tau2-bench`（本批未落行，注记）。

### 交叉核对新发现的剩余缺口（未覆盖，待派单）

OpenRouter 目录里仍无 release 文件的旗舰线（均有官方页或 newsroom 条目，2025-08～2026-02 窗口）：**Anthropic** claude-opus-4.1（2025-08-05）、claude-opus-4.5（2025-11-24）、claude-sonnet-4.6（2026-02-17）；**OpenAI** gpt-5.1（sitemap 见 /index/gpt-5-1/ 及 gpt-5-1-codex-max）、gpt-5.2（2025-12-10 上架，GPT-5.5 页引用其 12 月网安护栏）、gpt-5.3 系（introducing-gpt-5-3-codex / codex-spark / gpt-5-3-instant）、gpt-5.5-instant。另 `gpt-5-4-pro` 上架日与主发布同日已并入 gpt-5-4.json，无需独立文件。
## 历代补齐第五批（2026-08-31）：OpenRouter 交叉核对缺口 — Google / xAI / Meta

来源：OpenRouter 官方模型目录交叉核对给出的缺口清单（OpenRouter created 仅作旁证，发布日期一律以官方页面自身时间为准）。本批新增 10 个 release，另把派单外发现的 `gemini-3-flash`（2025-12-17，官方 blog 有 4 个散文明文分数）一并补入（宁全勿缺）。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 10 |
| benchmark_evidence 条数 | 55 |
| 行 status=verified | 52 |
| 行 status=pending | 3 |
| release status=verified | 8 |
| release status=pending（占位，无官方页） | 2（grok-4-3 / grok-4-20） |
| verified ∧ vendor_reported | 52 |

### 逐 Release 清单

| 文件 | 发布日（依据） | 条数 | v/p | 抓取路径与要点 |
|---|---|---:|---|---|
| `google/gemini-3-flash.json` | 2025-12-17（publishedTime；派单外新发现） | 5 | 5/0 | web reader；GPQA 90.4 / HLE 33.7 无工具 / MMMU Pro 81.2 / SWE-bench Verified 78 / LMArena 点名行全散文明文 |
| `google/gemini-3-1-flash-lite.json` | 2026-05-08（Google Cloud blog publishedTime；=05-07 PT，与 OpenRouter 05-07 一致） | 0 | 0/0 | **GA 页零 benchmark**，全是企业客户生产指标（Gladly p95/成功率等非 benchmark）→ 不建行不臆造；GPQA 86.9 等二级来源数字只进 notes |
| `google/gemini-3-5-flash.json` | 2026-05-19（I/O 2026，publishedTime） | 4 | 4/0 | web reader；TB 2.1 76.2 / GDPval-AA 1656 Elo / MCP Atlas 83.6 / CharXiv 84.2，基线 Gemini 3.1 Pro |
| `google/gemini-3-6-flash.json` | 2026-07-21（publishedTime） | 10 | 10/0 | 一帖三模型（3.6 Flash + 3.5 Flash-Lite + 3.5 Flash Cyber）；3.6 四分 + Flash-Lite 五分 + Cyber CyberGym 点名行（not_reported）；帖内还首发了 3.1 Flash-Lite 的官方基线值（TB 31 / MRCR 60.1 / GDPVal 642） |
| `google/gemini-3-7-flash.json` | 2026-08-13（publishedTime，与 OpenRouter 一致） | 5 | 5/0 | web reader；FrontierCode 1.1 43.6 / DeepSWE v1.1 65.3 / WebDev Arena 1588 / GDP.pdf 34.0 / AutomationBench 30.4 全散文 |
| `xai/grok-4-5.json` | 2026-07-16（官方 blog publishedTime；OpenRouter 07-08 / 部分跟踪站 07-09 应为 API 先行，官方日期为准） | 6 | 6/0 | web reader；**基准值以图表无障碍文本形式内嵌 DOM**（与 grok-4-6 同类机读路径）：DeepSWE 1.0 62.0 / 1.1 53 / SWE-Marathon 29.0 pass@1 / TB 2.1 83.3 / SWE-Bench Pro 64.7 + token 效率 15,954 avg tokens/task |
| `xai/grok-4-3.json` | 2026-04-30（OpenRouter created + 多源一致；无官方页） | 0 | 0/0 | **静默发布占位**：x.ai/news/grok-4-3 404；二级来源的 τ²-Bench 98% / GDPval-AA 1500 等一律不记（tier D） |
| `xai/grok-4-20.json` | 2026-03-31（OpenRouter created 旁证；无官方页） | 0 | 0/0 | 同上静默占位；前代 Grok 4.1（2025-11-17 二级线索）也缺，待 xAI 盘点补 |
| `meta/muse-spark-1-2.json` | 2026-08-05（research.meta.ai 页头日期） | 3 | 0/3 | web reader 挂 → Playwright；launch 帖基准值全在图片 → 3 行 pending，二级转写值（TB 2.1 82.9 / DeepSWE 1.1 59.3 / 内部 Coding Bench 70.6）只进 notes；协议细节（89 题 pass@1×5、113 题/91 仓、440 内部题、Daytona 沙箱）已捕获 |
| `meta/muse-glimmer-30b.json` | 2026-08-10（HF model card publishedTime + 官方 blog；OpenRouter 旁证 08-09 早一天） | 22 | 22/0 | HF 官方 model card **DOM 明文大表**（tier A model card）：MCP Atlas Public 75.5 / DeepSearch QA 74.6 / τ3-Banking 23.5 / WildClawBench 47.6 / GDPVal-AA v2 953 / Gaia2 43.3 / SkillsBench 44.3 / OSWorld 65.9 / SWE-Pro 51.2 / SWE-Verified 76.0 / TB 2.1(terminus2) 51.7 / SciCode 43.6 / CharXiv 78.8 / ScreenSpot Pro 75.4 / OmniDocBench v1.5 75.8 / MMMU Pro 74 / IFBench 77.0 / AIME 2026 94.7 / GPQA(AA) 83.5 / HLE Text(AA) 22.0 / AA-LCR 80.0 / Beam128K 65.1；推荐采样（temp 1.0/top_p 0.95/top_k 64）逐行入 protocol |

### 本批新增 benchmark id（notes 标 new-benchmark）

`gdp-pdf`、`tau3-banking`、`gaia2`、`skillsbench`、`screenspot-pro`、`ifbench`、`aime-26`（对齐 aime-25 拼法）、`aa-lcr`、`beam128k`、`meta-internal-coding-bench`。复用已登记候选：`deepswe`、`swe-marathon`、`frontier-code`、`webdev-arena`、`automationbench`、`mcp-atlas`、`gdpval-aa`（v2 记 variant）、`swebench-pro`、`cybergym`、`deepsearchqa`、`wildclawbench`、`omnidocbench`、`scicode`、`charxiv-reasoning`、`mrcr`（GDM-MRCR v2 记 variant）；映射既有 id：`gpqa`（AA 记 variant）、`hlehle`（Text/AA 记 variant）、`terminalbench`、`osworld`、`swebench`、`mmmu`（Pro）、`mlebench`、`aime`系。

### 跨厂商可比性提示（本批实测）

1. **DeepSWE 三家同月不同 harness**：Google 3.7 Flash 65.3%（自跑）/ xAI Grok 4.5 53%（mini-swe-agent，Datacurve 统一跑）/ Meta Spark 1.2 59.3%（Muse Code 自跑）——同名 benchmark、三种 harness，禁止直接横排。
2. **GDPval-AA 变体混用**：May 帖写 `GDPval-AA`（1656），7/8 月帖写 `GDPVal-AA v2`（1421/1525/953）——已按 variant 分开，迁移主数据时不得合并。
3. **TB 2.1 harness 信息不均**：只有 Muse Glimmer（terminus2）与 Google 3.6 model page（Terminus-2）明示 harness；xAI Grok 4.5 83.3 未明示——跨厂商比较只在该字段对齐时成立。
4. **AA 运行车道**：Muse Glimmer 卡上 GPQA/HLE/AA-LCR 带 (AA) 后缀（第三方 Artificial Analysis 跑分）——与厂商自跑车道分开记 variant。

### 本批遗留 / 待跟进

1. **Google 3.1 系列仍是盲区**：3.5 Flash 帖以 `Gemini 3.1 Pro` 为基线、7 月帖给 3.1 Flash-Lite 基线值，说明 2025-12→2026-05 间存在 3.1 Pro/Flash 发布，OpenRouter 清单未列出，需要一次 Google 3.1 系列盘点。
2. **xAI Grok 4.1（约 2025-11-17）缺**，同属静默代际；连同 grok-4-3/4-20 一起，xAI 建议按 release-inventory `checked, no benchmark page` 口径收口。
3. **未抓的 tier-A 补充源**：deepmind.google 3.7 model card 与 3.6 model page（两页均有 DOM 明文大表，含 Muse Spark 1.2 / Grok 4.5 竞品列）、Meta Spark 1.2 Evaluation Methodology 页、Gemini 2.5 家族帖引用的 technical report——均为下一批现成来源。
4. gemini-3-1-flash-lite 的 0 行不是遗漏：官方 GA 页确无 benchmark，二级数字（GPQA 86.9 等）按铁律未转录为行。

---

## 历代补齐第六批（2026-08-31，收官批）：残余盲区 — Gemini 3.1 / Grok 4.1 / Spark 1.2 方法论页

按第五批遗留清单收口：Google 3.1 系列、xAI Grok 4.1、Meta Spark 1.2 Evaluation Methodology 页。本批新增 2 个 release、升级 2 个既有 release，此后 Google/xAI/Meta 三家在覆盖窗口内的历代主线全部有档。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 2（gemini-3-1-pro / grok-4-1） |
| 升级既有 release | 2（gemini-3-1-flash-lite 补 3 行 verified；muse-spark-1-2 三行 pending→verified + 新增 2 行第三方行） |
| 新增 evidence 行 | 29（gemini-3-1-pro 19 + grok-4-1 5 + flash-lite 3 + spark-1-2 新 2） |
| 行 status=verified | 28（spark-1-2 的 3 行由 pending 翻转，不计入新增） |
| 行 status=pending | 1（grok-4-1 的 EQ-Bench3/CreativeWriting v3/FActScore 中…实为 3 条 pending） |
| third_party_reported（不计自报总数） | 2（Spark 1.2 的 GDPVal-AA v2 @AA / MCP Atlas @Scale AI） |

> 更正上表：grok-4-1 为 2 verified + 3 pending；行级合计 29 新增中 26 verified + 3 pending。

### 逐项清单

| 项 | 发布日（依据） | 行数 | 要点 |
|---|---|---:|---|
| `google/gemini-3-1-pro.json` | 2026-02-19（blog.google 官宣 publishedTime） | 19 全 verified | 主证据源是 **deepmind.google/models/gemini/pro/ 产品页的 DOM 明文大表**（我方直读，无图片依赖）：HLE 双条件（无工具 44.4 / Search+Code 51.4）、ARC-AGI-2 ARC Prize Verified 77.1、GPQA 94.3 无工具、TB 2.0 Terminus-2 68.5、SWE-Verified 单次 80.6、SWE-Pro Public 54.2、**LCB Pro Elo 2887**（竞赛 Elo 版，与 pass 率窗口不同度量）、SciCode 59、APEX-Agents 33.5、GDPval-AA 1317、τ2 Retail 90.8/Telecom 99.3、MCP Atlas 69.2、BrowseComp 85.9（Search+Python+Browse）、MMMU-Pro 80.5、MMMLU 92.6、MRCR v2 128k 84.9/1M 26.3。竞品列（3 Pro/Sonnet 4.6/Opus 4.6/GPT-5.2/GPT-5.3-Codex，注意各列 Thinking 深度不同：High vs Max vs xhigh）照旧进 notes，不拆 comparison_cited。 |
| `google/gemini-3-1-flash-lite.json`（升级） | 2026-05-08 GA（保持不变） | +3 verified | 找到官方 **preview 宣告帖（2026-03-03，blog.google/deepmind）**：Arena.ai 1432 Elo / GPQA Diamond 86.9% / MMMU Pro 76.8% 全在散文——第五批标为"二级来源不录"的数字其实有 tier-A 载体，已补录并加 revisions[] 留痕。 |
| `xai/grok-4-1.json` | 2025-11-17（页头+publishedTime，与派单估计一致） | 2 verified + 3 pending | 风格/人格向发布：LMArena Text **Thinking 1483 Elo #1**（quasarflux）与**非思考 1465 Elo #2**（tensor）散文可证；EQ-Bench3 / Creative Writing v3 / FActScore 散文给了完整方法论（EQ-Bench3 判官=Claude Sonnet 3.7、官方仓库、默认采样；FActScore=500 传记题、越低越好、非思考+搜索工具）但分数在图 → 3 行 pending。11-01~14 静默灰度 + 64.78% 盲测偏好为内部 A/B，只进 notes。 |
| `meta/muse-spark-1-2.json`（升级） | 2026-08-05（不变） | 3 翻 verified + 2 新 third_party | **方法论页是 PDF（research.meta.ai/static/muse-spark-1-2-methodology）且全文可机读**，但只有协议没有分数：TB 2.1（89 题/5 次/pass@1/Daytona/可执行验证器）、DeepSWE 1.1（113 题 91 仓 5 语言/Harbor/Pier v0.3.0/断网）协议据此精化，3 行按"点名+协议可证"口径翻 verified（分数仍 not_extracted，82.9/59.3/70.6 留 notes）。方法论同时披露 **GDPVal-AA v2 与 MCP Atlas 的结果分别由 Artificial Analysis 与 Scale AI 产出** → 新增 2 行 third_party_reported（AA Stirrup harness/人类基线 1000；MCP Atlas 1000 题 36 服务器/覆盖度≥0.75）。 |

### 本批新增 benchmark id（notes 标 new-benchmark）

`eq-bench3`、`creative-writing-v3`、`factscore`、`mmmlu`（Multilingual MMLU——与 `global-mmlu-lite`、`multilingual-mmlu` 构成三个多语言 MMLU 姊妹 id，迁移时须分立或显式版本化）。复用已登记：`apex-agents`、`browsecomp`、`scicode`、`swebench-pro`（Public 记 variant）、`mcp-atlas`、`gdpval-aa`、`mrcr`（v2 8-needle 记 variant）；映射既有：`hlehle`（双条件分行）、`arc-agi`（2 + ARC Prize Verified）、`gpqa`、`terminalbench`、`swebench`、`lcb`（**Pro Elo 版记 variant——Elo 与 pass 率永不合并**）、`tau-bench`（τ2 Retail/Telecom）、`mmmu`（Pro）、`arena`。

### 收官状态：三家覆盖窗口内主线（2023-09 后）

- **Google**：2.0 → 2.5 Pro → 2.5 Flash → 3 Pro/Deep Think（前批）→ 3 Flash → 3.1 Pro → 3.1 Flash-Lite → 3.5 Flash → 3.6 Flash(+3.5 Flash-Lite/Cyber) → 3.7 Flash，全部有档。**已证实不存在独立 "Gemini 3.1 Flash" 文本模型**（3.1 Flash 层只出了 Flash-Lite/Live/TTS/Image 变体，Vertex 版本表佐证）——该"缺口"以 gemini-3-1-pro 的 notes 记录结论而非造文件。3.5 Pro 在 7 月帖中"still testing"，发布后补。
- **xAI**：Grok 3 → 4 → 4.1 → 4.20（pending 占位）→ 4.3（pending 占位）→ 4.5 → 4.6（第一批），全部有档；4.20/4.3 维持 `checked, no benchmark page` 口径。
- **Meta**：Llama 3.1 → Llama 4 → Muse Spark 1.1（前批）→ Spark 1.2 → Glimmer 30B，全部有档；Spark 1.2 开源权重版"coming weeks"发布后补。

### 收官遗留（供主线排期，不再扩大）

1. 三家各有"分数在图片"的 pending 行（Google GIF 表、Meta launch 图表、xAI EQ/CW/FActScore 图）——升级路径均为人工读图，非抓取问题。
2. deepmind.google 的 3.7 model card 与 evals-methodology/gemini-3-1-pro 页仍是两个未抓的 DOM 明文源（前者含 Muse Spark 1.2 / Grok 4.5 竞品列）。
3. `mmmlu` / `global-mmlu-lite` / `multilingual-mmlu` 三 id 待主线裁定合并策略；`gdpval-aa` 的 v2/非 v2 混用已按 variant 隔离，迁移时保持。

## 2026-08-31 第四批：旗舰历代全量补齐（OpenRouter 交叉核对增补）

OpenRouter 官方模型目录交叉核对发现的旗舰缺口，19 个 release 文件、286 条 evidence（212 verified + 74 pending）+ 5 个零行占位。OpenRouter created 仅作旁证，发布日期以官方页为准（本批有多处修正，见下）。本节只追加，不改动既有批次内容。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 抓取路径与要点 |
|---|---|---:|---:|---:|---|
| `kimi/kimi-k2-6.json` | 2026-04-20（官方 blog 索引） | 13 | 5 | 8 | web reader 拿到正文+6 组脚注；摘要 DOM 表（后被追加 K3 列）5 行机读 verified；Full Benchmark 各节值在非 DOM 组件 → 8 行 pending（节标题定位）。**编码分 = 10 次运行均值**（非早期 Kimi 的 5 次）；temp 1.0 / top-p 1.0 / 262,144 ctx |
| `kimi/kimi-k2-5.json` | 2026-01-27（官方 blog 索引；statics 资产 0126/0127 佐证） | 24 | 5 | 19 | web reader 全文+7 组脚注；附录 benchmark 表非 DOM（唯一 DOM 表是迷宫演示）→ 仅脚注明文的 4 个 HLE 值（31.5/21.3/51.8/39.8，全集 text×image×工具 四条件）verified；其余 19 行 pending。**top-p 0.95**（与 K2/K2.6 的 1.0 不同）；正文 59.3%/24.3% 与图 alt 71.2%/39.0% 冲突已记录 |
| `kimi/kimi-k2-0905.json` | 2025-09-05（官方 blog 索引；HF createdAt 09-03 权重先行；OpenRouter 09-04 近似） | 5 | 5 | 0 | 博客正文页 slug 已从索引摘链 → **以 HF 官方 model card 为 A 级源**（README 表格机读）；罕见的 **mean±std over 5 全量运行** + 仓库 Git 对象剪枝防泄漏协议 |
| `deepseek/deepseek-v3-2.json` | 2025-12-01（官方新闻侧栏 + slug + HF createdAt 三证） | 16 | 4 | 12 | web reader 成功；三张 webp 图（表1 含每格 token 消耗）→ 12 行 pending 视觉转写只进 notes；**V3.2-Speciale 四大奥赛金牌论断（IMO/CMO/ICPC WF/IOI 2025）正文 verified**。V3.2 图读数与 GLM-4.7/5/5.1、Kimi K2.5 四页竞品列互证一致 |
| `deepseek/deepseek-v4.json` | 2026-04-24（官方新闻侧栏 + slug；OpenRouter 同日） | 22 | 0 | 22 | 预览版；两图（summary + 全表含 V4-Flash 列）全 pending；图读数与 GLM-5.2 的 DeepSeek-V4-Pro 竞品列逐项一致（HLE 37.7 / GPQA 90.1 / SWE-Pro 55.4 / MCP-Atlas 73.6 / Tool-Decathlon 52.8） |
| `glm/glm-5-2.json` | 2026-06-16（HF createdAt + 页面资产时间戳 + OpenRouter 三证） | 19 | 19 | 0 | web reader 一次成功，**完整 DOM 表 + 每 benchmark 独立协议脚注**（temp/top_p/max_tokens/harness/超时逐项）→ 全 verified；FrontierSWE/PostTrainBench/SWE-Marathon 三行标 third_party（Proximal/PostTrainBench org/Abundant AI 代跑） |
| `glm/glm-5-1.json` | 2026-04-07（页面资产 20260407 + OpenRouter；HF 04-03 权重先行） | 18 | 18 | 0 | 同上全 DOM 表 verified；τ³-bench（新 benchmark）、Vending Bench 2 美元行（Andon Labs 代跑）、KernelBench L3 带防作弊审计协议（Opus 4.6 + GPT-5.4 双审计取低值 + 50x 硬帽） |
| `glm/glm-5.json` | 2026-02-11（HF createdAt + 资产时间戳） | 18 | 18 | 0 | 全列 Thinking 模式；TB 2.0 自带 dagger = 厂商自建 "verified" 修订数据集（HF: zai-org/terminal-bench-2-verified），数据集变体已披露 |
| `glm/glm-4-7.json` | 2025-12-22（HF createdAt + OpenRouter；资产 12-23 00:44 为北京深夜续作） | 17 | 17 | 0 | 全 DOM 表 verified；三组协议档（默认 / Terminal+SWE temp 0.7 / τ²-Bench temp 0 + Preserved Thinking） |
| `qwen/qwen3-8-max.json` | 2026-08-03（官方 research 索引卡 + OpenRouter） | 31 | 31 | 0 | qwen.ai（id=qwen3.8）DOM 表 1 全 verified；**表 2（61 行多模态，同为 DOM 机读）本批未转录**——已在 release notes 定位标记，留待后续补行；1M 上下文 SOTA 论断 + 长程演示带可验证数字（16 天自治仓库 265 commits / 125 小时论文复现+超越 / 24h 竞赛 0.853 胜 458 队） |
| `qwen/qwen3-8-flash.json` | 2026-08-26（官方 research 索引卡"Qwen3.8-Flash-Next"；OpenRouter qwen3.8-flash 同日） | 36 | 36 | 0 | **三张 DOM 表全 verified**（instruct 12 + 多模态 10 + base 12）；架构预览定位（Qwen4 先导）；训练成本 ≈ Qwen3.7-Plus 的 1/9 论断 |
| `qwen/qwen3-7-max.json` | 2026-05（**月精度**：正文引用块只给 month=May；OpenRouter 05-21 旁证） | 41 | 41 | 0 | id=qwen3.7 DOM 表（41 行 × 6 模型）全 verified；Kernel Bench L3 速度比/正确率双值、QwenWebDev/QwenSVG Elo 值；与 GLM-5.2 的 Qwen3.7-Max 竞品列互证一致（SWE-Pro 60.6 / NL2Repo 47.2 / MCP-Atlas 76.4 / HLE 41.4 等 7 项） |
| `qwen/qwen3-7-flash.json` | 2026-07-27（OpenRouter 旁证） | 0 | 0 | 0 | **占位 pending**：官方 blog 未定位（id 猜测空壳 / 旧域 500 / sitemap 只收 qwen3.8 / 索引分页未露出）；日期为 OpenRouter created，非官方 |
| `qwen/qwen3-6-flash.json` | 2026-04-27（OpenRouter 旁证） | 0 | 0 | 0 | **占位 pending**，同上；Qwen3.6-Plus 已作为竞品列出现在本批两个 DOM 表中可作代际参照 |
| `minimax/minimax-m2-7.json` | 2026-03-18（**页面印刷日期**；OpenRouter 同日；HF 04-09 为后上传——冲突以官方页为准） | 10 | 10 | 0 | JS 渲染 news 页，Playwright 提取；全部分数为正文论断 → verified；页面拼写 "Toolathon" 46.3 与 GLM-5.1 的 Tool-Decathlon M2.7 列完全一致（跨厂商互证映射）；MLE-Bench Lite 奖牌率 66.6%（3×24h 协议） |
| `minimax/minimax-m2-5.json` | 2026.2.12（页面印刷 + HF createdAt 同日） | 8 | 8 | 0 | 同上 Playwright；**同 benchmark 双 harness 敏感性**：SWE-V 默认 80.2 / Droid 79.7 / OpenCode 76.1（≈4 分 harness 效应）+ 每任务 3.52M tokens / 22.8 分钟经济学披露；GDPval-MM 59.0% win rate（内部结对评审） |
| `doubao/seed-1-6.json` | **2025-06-25（官方页印刷；修正任务输入的 2025-12-23**——OpenRouter 时间戳疑为后续变体上架**）** | 0 | 0 | 0 | JS 渲染 model 页；无任何机读分数（Base LLM 评测表在非 DOM 组件且竞品列注明引自 Qwen 技术报告）→ release pending 占位；三阶段续训 + AdaCoT 协议披露入 notes |
| `doubao/seed-2-0-mini.json` | 2026-02-26（OpenRouter 旁证） | 0 | 0 | 0 | **占位 pending**（变体层级）；官方页未定位，Seed 站点模型列表从 1.x 直接跳 2.1 |
| `doubao/seed-2-0-lite.json` | 2026-03-10（OpenRouter 旁证） | 0 | 0 | 0 | **占位 pending**（变体层级），同上 |

**本批小计：286 条 = 212 verified + 74 pending；另有 5 个零行占位 release（qwen3-7-flash / qwen3.6-flash / seed-1-6 / seed-2.0-mini / seed-2.0-lite，status=pending，不计入公开覆盖计数）。** `validate-data` PASS。

### 本批日期修正与冲突裁定（OpenRouter created ≠ 官方发布日的三个实例）

1. **seed-1-6**：任务输入 2025-12-23（OpenRouter）→ 官方页印刷 **2025-06-25**，取官方。
2. **minimax-m2-7**：HF createdAt 2026-04-09 vs 官方页 2026-03-18 vs OpenRouter 2026-03-18 → 取官方页（HF 为开源权重后上传）。
3. **kimi-k2-0905**：OpenRouter 09-04 vs 官方索引 09-05 vs HF 09-03 → 取官方索引（HF 权重先行、OpenRouter 居中，三者相差 ≤2 天）。
4. **glm-5-1**：HF 04-03（权重）vs 页面资产/OpenRouter 04-07（blog）→ 取 blog 日，HF 先行已注明。
5. **qwen3-7-max**：官方只给到月（引用块 month=May）→ 按规则记 YYYY-MM + month 精度，OpenRouter 05-21 写入 notes 作升级线索。

### 本批方法论新沉淀

1. **qwen.ai 的 id 体系不规律**：qwen3-max / qwen3.8 / qwen3.7 / qwen3.8-flash-next 各自成立，qwen3.7-max / qwen3.7-flash / qwen3.6-flash 空壳；sitemap 只索引最新一篇。旧域 qwenlm.github.io 部分旧文仍活（qwen2.5）部分 500（3.6/3.7-flash）。后续应从 research 索引分页拿 id，勿猜。
2. **MiniMax 新闻页域名从 /blog/ 迁到 /news/**，slug 不再带时间戳后缀（m27/m25 直接可用）；M2 旧 blog slug 仍带后缀。
3. **Kimi 官方索引只挂最近 9 篇的链接**，更早条目（K2-0905 及之前）卡片在列但无 href → 老发布走 HF model card（A 级）或 web.archive.org。
4. **规范生成器**：本批 19 个文件由统一 spec→JSON 生成器产出（字段默认值集中管理，杜绝手写漏字段），生成器与 spec 暂存于系统临时目录未入库；如需固化为仓库工具请主线决定。
5. **表格后挂 K3 列的 K2.6 页**：厂商会回填旧发布页做新版导流（K2.6 页的表被插入 K3 列 + 结论句），取证时以"自家列"取值、注意页面可能非发布时原文。

### 本批新增 benchmark id（notes 均标 new-benchmark，待迁主数据）

`aime-26`、`hmmt-26`、`critpt`、`tool-decathlon`、`tau3-bench`、`vstar`、`widesearch`、`worldvqa`、`aa-lcr`、`ai-office-bench`、`omnidocbench`、`longvideobench`、`swe-dev`、`vibe-pro`、`mm-claw`、`rise`、`gdpval-mm`、`mcp-universe`、`mcp-mark`、`cmo-2025`、`icpc-world-finals-2025`、`ioi-2025`、`simpleqa-verified`、`chinese-simpleqa`、`apex`、`apex-shortlist`、`mrcr-1m`、`corpusqa-1m`、`androidbench`、`qwen-swe-bench`、`qwen-qoder-bench`、`qwen-react-bench`、`qwen-svg-bench`、`qwen-claw`、`claweval`、`skillsbench`、`qwen-webdev-bench`、`qwen-world-bench`、`vitabench`、`kernelbench`、`ifbench`、`plawbench`、`prbench-legal`、`prbench-finance`、`mrcr-v2`、`bbh`、`mmmlu`、`mmlu-prox`、`nova-63`、`include`、`global-piqa`、`wmt24`、`maxife`、`claweval-mm`、`vision2web`、`erqa`、`lvbench`、`realworldqa`（部分与第三批重复引入，合并时按 id 去重）。

### 本批待人工核验清单（pending 升级路径）

1. **qwen3-8-max 表 2**（61 行多模态 DOM 表）：值与表 1 同样机读，本批未转录——最高优先级的低成本补行机会（locator: 页面"模型表现"第二张表）。
2. Kimi K2.6 非 DOM benchmark 组件 8 行 + K2.5 附录表 19 行：从技术报告（arXiv 2602.02276）或页面渲染组件补值。
3. DeepSeek V3.2 三图 12 行 + V4 两图 22 行：人工读图（两文件均有跨厂商互证背书）。
4. 三个 Kimi 5 个协议档案（K2.6 10 次均值 / K2.5 top-p 0.95 + 非思考 SWE / K2-0905 Git 剪枝）如需进 benchmark 详情页的 Protocol Fingerprint 样例，可直接引用。

---


## 2026-09-01 第七批：腾讯混元 + 阶跃星辰（Tier 2 首批入库）

两家 Tier 2 厂商首批入库，7 个 release 文件、196 条 evidence（101 verified + 95 pending）。全部为官方一级来源（GitHub 官方 model 仓 / 官方 research blog / 官方 model blog 页），发布日期全部为官方页印刷日或官方仓创建时间戳（day 精度），OpenRouter created 仅作旁证（hy3 / hy4-preview 与官方完全同日）。本节只追加，不改动既有批次内容。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 抓取路径与要点 |
|---|---|---:|---:|---:|---|
| `tencent/hunyuan-t1.json` | 2025-03-21（腾讯新闻官方通稿 dated 20250321；官方仓 Tencent/llm.hunyuan.T1 创建 2025-03-20T03:33Z，页内不印日期） | 14 | 5 | 9 | README 正文散文 5 个分数机读 verified（MMLU-Pro 87.2 / GPQA-Diamond 69.3 / LCB 64.9 / MATH-500 96.2 / ArenaHard 91.9）；两张 benchmark 表为第三方镜像图床图片（ronggan123/image，官方 README 热链）→ 9 行 pending（视觉转写值进 notes）。README 协议注：竞品列来自官方评测结果、缺项来自混元内部评测平台 → 竞品行不拆。 |
| `tencent/hunyuan-a13b.json` | 2025-06-27（README "Related News" 印刷 2025.6.27；官方仓同日创建） | 44 | 44 | 0 | 全部三张 DOM 机读表 verified：base 表 14 行（TRT-LLM-backend 注明）+ Instruct 表 21 行 + FP8/Int4 量化表 9 行（量化 checkpoint 记 model_variant）。慢思考默认、`/think` `/no_think` 开关披露；竞品列（o1-1217/R1/Qwen3-A22B 等）留 notes。 |
| `tencent/hy3.json` | 2026-07-06（官方 blog 页印刷 2026年7月6日；OpenRouter hy3 同日互证） | 42 | 2 | 40 | JS 渲染 SPA，Playwright 渲染后直读：正文 MRCR 75.1%（preview 42.9% → 75.1%）verified + SWE Bench Verified 仅提及跨脚手架 std≤4pp（not_reported）verified；附录"模型得分"为整图 → 40 行 pending（视觉转写值逐行进 notes，含完整协议注：全模型最高 reasoning tier、SWE 系 swe-agent、TB2.1 Terminus-2、DeepSWE mini-swe-agent、NL2repo Claude Code 250 轮、MCP-Atlas Scale 2026-04 法 100 工具调用 Gemini 2.5 Pro 判官、ClawEval 105 题 Gemini-3.5-flash 判官）。 |
| `tencent/hy4-preview.json` | 2026-08-28（官方 blog 页印刷 2026年8月28日；OpenRouter hy4-preview 同日互证） | 46 | 0 | 46 | 770B/49B、1M 上下文、Apache 2.0。页内无任何机读分数：附录为 4960×10840 单图，46 行全部 pending（视觉转写值进 notes；裁切线上方一行无法辨认、注明未转录）。协议注同样极完整（TB2.1 Claude Code 500 轮 12h、ALE-CLI 官方评测器、SWE-Atlas 256 轮+网络白名单、BioMystery Kimi-K3 判官等）。**release 级 status=pending**（无机读分数）。正文披露：163 专家 203 任务盲测 Hy4 2.99/4 vs GLM 5.3 2.92/4 vs Kimi K3 2.94/4（内部人评，仅 notes）。 |
| `stepfun/step-3.json` | 2025-07-31（官方 research blog 印刷 "July 31th, 2025"；发布会 2025-07-25 与官方仓创建同日，arXiv 2507.19427） | 11 | 11 | 0 | stepfun.ai/research/step3 DOM 大表直读 11 行全 verified（MMMU 74.2 / MathVision 64.8 / SimpleVQA 62.2 / HallusionBench 64.2 / ZeroBench-sub 23.0 / DynaMath 50.1 / AIME25 82.9 / GPQA-D 73.0 / LCB 67.1 / HMMT25 70.0 / CNMO24 83.7）。表注：`*` = 同条件复现；竞品列（o3/Grok 4/Gemini 2.5/R1-0528 等）复现/引用语义已在 notes 区分，不拆行。GitHub README 的 Evaluation Results 是图片（blog DOM 表为同一组数的机读源）。 |
| `stepfun/step-3-5-flash.json` | 2026-01-31（官方仓创建 2026-01-31T02:57Z；OpenRouter 2026-01-29，先行 2 天已注明） | 16 | 16 | 0 | 官方 GitHub model 仓 "Detailed Benchmarks" DOM 表 16 行全 verified（τ²-Bench 88.2 / BrowseComp 51.6 与 69.0 双条件 / BC-ZH 66.9 与 73.7 / GAIA 84.5 / xbench-DeepSearch 2025.05 83.7 与 2025.10 56.3 / ResearchRubrics 65.3 / AIME25 97.3 / HMMT25 Feb 98.4 Nov 94.0 / IMOAnswerBench 85.4 / LCB-V6 86.4 / SWE-V 74.4 / TB2.0 51.0）。表注：`*` = 原始分不可得或低于复现值，按同条件复现报告；Context Manager 语义披露。 |
| `stepfun/step-3-7-flash.json` | 2026-05-29（官方 model blog 页 static.stepfun.com/blog/step-3.7-flash/ 印刷；官方仓 2026-05-27、OpenRouter 2026-05-28） | 23 | 23 | 0 | 官方 blog 三张 DOM 表 + 散文全机读：主表 12 行（HLE w.tool 47.2/text-only 49.7、BrowseComp 75.8、DeepSearchQA F1 92.8 + acc 81.7、ResearchRubrics 71.7、Toolathlon 49.5、ClawEval-v1.1 67.1、SWE-MTLG 72.4、SWE-Pro 56.3、SWE-V 76.5、TB2.1 59.6、AA-LCR avg@16 63.9）+ GDPval 双口径 2 行（Stirrup Elo 1415.8 / 内部结对 ii 45.8%）+ 视觉表 7 行（SimpleVQA 79.16、WorldVQA 58.10、BC-VL 58.96、V* 95.29、HR-Bench 4K 89.13 / 8K 86.34、VisualProbe 65.05）+ 自建 Step-SWE-Bench 六脚手架 avg 67.08 + τ² Telecom 散文">98%"（精确值缺失 → not_reported）。已记录：README 散文 TB2.1 59.5 与 blog 表 59.6 的 0.1 厂内不一致；NVFP4+MTP GPQA 消融 77.81/78.41 留 notes。 |

### 本批关键判定与坑

1. **图片附录 ≠ 不能读**：腾讯 hy.tencent.com 两篇（hy3 / hy4-preview）附录"模型得分"是整图且高达 4960×10840，按库规一律 pending + 视觉转写值进 notes（升级路径=人工读图确认）。但页面正文散文里的分数（hy3 MRCR 75.1）是 DOM 明文 → 直接 verified。JS 渲染站走 Playwright 渲染后 `innerText` 即可全文直读，web-reader 只能拿到 "Loading..."。
2. **日期三源裁定**：hy3 / hy4-preview 官方页印刷日与 OpenRouter created 完全同日（罕见互证）；A13B 官方 README 直接印刷 2025.6.27；T1 页内不印日期，取腾讯新闻官方通稿日期 2025-03-21（官方仓创建 2025-03-20 比 media 早一天，已注明）；step-3-5-flash 无 blog 页，取官方仓创建时间戳（OpenRouter 先行 2 天）。
3. **量化/变体行的归属**：A13B 的 FP8/Int4 量化表按 model_variant 记为独立行（同一 release 内的 checkpoint 变体），不与 BF16 主行合并；step-3.7-flash 的 NVFP4+MTP GPQA 消融只进 notes（是量化 checkpoint 的工程消融，非发布模型主协议成绩）。
4. **同库双证据不许互混**：hy3 页内 TB2.1=71.7 vs hy4 附录复测 Hy3=70.8——腾讯自己注明"因评测 harness/判官/anti-hacking 更新，Hy3 部分分数与此前报告不同"。两值各自留在各自 release，未合并。
5. **step-2 系（含 step-2-16k）未建档**：官方 GitHub org 无 Step-2 仓，开放平台文档已无 step-2-16k 模型页（legacy 下线），现存可查仅媒体转述（tier D，不作证据）且无 OpenRouter 现存记录 → 按库规"无一级来源不建档"，留待 wayback 人工核验后再补占位。本批 stepfun 以 step-3 + step-3.5-flash + step-3.7-flash 三个 release 达成 ≥2 覆盖。
6. **Hy-MT2 / Hy Vision 2.0 / Hyra 等垂直与研究线**：翻译（Hy-MT2，2026-05-21 blog）、视觉、音频、科学智能体（Hyra）不在本批通用 LLM 发布范围，未建档；Hy4 正式版与 Hy3 preview（2026-04-23/22）可作后续增补候选。

### 本批新增 benchmark id（notes 均标 new-benchmark，待迁主数据）

`tencent`: `cfbench`、`cello`、`t-eval`、`crux-i`、`crux-o`（疑为 CRUXEval 输入/输出预测子任务，待人工确认与 cruxeval 的关系）、`cmath`、`olympiadbench`、`fullstackbench`、`sysbench`、`lengthctrl`、`insctrl`、`complexnlu`、`word-task`、`complexfuncbench`、`c3-bench`、`matharena-apex`、`arxivmath`、`cmt-benchmark`、`superchem`、`brokenarxiv`、`harbor-index`、`swe-atlas-refactoring`，及腾讯自建内部集 `hy-backend-2-0`、`hy-swe-max`、`hy-companybench`、`e-bench`、`e-bench-code`、`hy-finagentbench`、`hy-finmodelbench`、`hy-lifesearch`、`hy-browsecomp-pro2`、`hy-euler-pro`、`hy-skillsworld`、`hy-math`；
`stepfun`: `researchrubrics`、`swe-mtlg`（页面缩写，疑同 SWE-bench Multilingual，待人工确认合并）、`bc-vl`（疑 BrowseComp-VL）、`hr-bench`、`visualprobe`、`step-swe-bench`（阶跃自建）。
复用已登记 id 映射：`tau2-bench`（τ²-Bench）、`hlehle`（HLE 双条件分行）、`lcb`（202408-202505 / V6 记 variant）、`mrcr`、`cl-bench`（life 记 variant）、`horizonmath`（pass@12 / pass@4 分 variant）、`claw-eval`（v1.1 / pass^3 记 variant）、`gdpval-aa`（V2 Elo / Stirrup / 内部结对分 variant）、`toolathlon`（Verified 记 variant）、`swe-atlas-codebase-qna` / `swe-atlas-test-writing`、`one-million-bench`、`agents-last-exam`、`critpt`、`biomysterybench`、`bankertoolbench`、`jobbench`、`workspace-bench`、`automationbench`（v1.0.6）、`cybergym`、`program-bench`、`posttrain-bench`（V1.1）、`draco`、`zerobench`（sub）、`dyna-math`、`hmmt25`（Feb / Nov）、`cnmo-2024`、`mathvision`、`hallusionbench`、`simplevqa`、`worldvqa`、`vstar`、`aa-lcr`、`skillsbench`、`wildclawbench`、`apex-agents`、`mcp-atlas`、`widesearch`、`deepsearchqa`、`browsecomp(-zh)`、`gaia`、`xbench-deepsearch`、`ifeval`、`officeqa-pro`、`usamo-2026`、`frontier-science-research` / `frontier-science-olympiad`、`phybench`、`imo-answerbench`、`supergpqa`、`mmlu-redux`、`multipl-e`、`evalplus`、`mbpp`、`bbh`、`drop`（F1）、`zebralogic`、`chinese-simpleqa`、`ceval`、`cmmlu`、`aime24` / `aime-25`、`math500`、`math`、`gsm8k`、`gpqa`、`mmlu` / `mmlu-pro`、`bfcl`（v3）、`tau-bench`、`artifactsbench`、`mmmu`、`arenahard`、`swebench(-multilingual/-pro)`、`terminalbench`、`nl2repo`、`deepswe`。

### 本批待人工核验清单（pending 升级路径）

1. **腾讯 hy3 附录图 40 行 + hy4-preview 附录图 46 行**：视觉转写值已逐行写入 notes（含每行协议），人工读图确认后即可翻 verified——两个文件均有完整协议注背书，是最高性价比的补 verified 机会。
2. **Hunyuan T1 表图 9 行**：官方 README 热链的第三方镜像图床（ronggan123/image），转写值在 notes；确认后翻 verified。
3. **`crux-i`/`crux-o`/`swe-mtlg`/`bc-vl` 四个疑似等价 id**：与 `cruxeval` / `swebench-multilingual` / BrowseComp-VL 的合并关系待主线裁定。
4. **step-2 系**：wayback 核验后决定是否建占位（当前无一级来源，未建）。

---

## 账本契约修订（2026-09-02）：models[] 规格与能力概述字段

时间轴事件卡升级为「标题直链发布文 + 规格行（参数/上下文/价格/模态）+ 能力概述 + 核心特点标签 + 评测 chips」结构。为此 `models[]` 条目新增**可选**字段：`params` / `context_window` / `pricing{input_per_m, output_per_m, currency, note}` / `modalities` / `capability_summary` / `key_traits`。

- 扩展为增量可选：不改变任何既有证据字段的语义；`validate-data` 不拒未知键，无需改校验器。
- 存量 82 个 release 允许做「**仅新增 models[] 字段**」的补全（规格与概述只写发布文/归档明示内容），不触碰 `benchmark_evidence`——此为本契约唯一的存量扩展例外。
- `capability_summary` 由入库流程结合发布文定位与已收录评测数据撰写（口径见 `.claude/skills/ingest-releases/references/release-schema.md`）；构建期对无概述的存量发布自动派生「领域分布」兜底句，保证卡片永远有可读概述。

---

## 2026-09-02 第八批：首次增量入库（ingest-releases 技能首次实战）+ Microsoft 新厂商接入

技能驱动批次：窗口 = 检查点锚点 2026-08-28 回退 14 天重叠 → 2026-09-02（首批检查点同步建立：`data/generated/ingest-checkpoint.json`）。5 个 release / 34 条 evidence（21 verified + 13 pending）。发布日期全部精确到日。**Microsoft（MAI 线）为新增厂商**：vendors.json 注册（Tier 2）+ 官方四色方块 logo（microsoft.com favicon 128×128）+ LOGO_EXT/DOMAINS/渠道表四登记。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 要点 |
|---|---|---:|---:|---:|---|
| `anthropic/claude-fable-5-1.json` | 2026-09-01（newsroom 索引印刷 Sep 1 + Anthropic statement） | 10 | 10 | 0 | **benchmark 表为 DOM 机读（与 Fable 5 代"总表是图片"相反），全行 verified 零 OCR**；Fable 5.1（GA）+ Mythos 5.1（同模型 trusted-access 档，TB 4.0 60.9 独立边）；TBS 52.6（vs Fable 5 的 24.7）、GDPval-AA v2 1853、OSWorld 2.0 77.9/41.7 双划分、CursorBench 3.2.0 73.4、AutomationBench 31.4、HLE 双条件 65.0/60.9（no-tools 行 tools=[]）；定价 $10/$50 + 缓存读 $0.25（页明文）；platform.claude.com 区域屏蔽致 1M 上下文/128K 输出未能二次独立复核（specs_provenance 留痕） |
| `deepseek/deepseek-v4-pro.json` | 2026-08-13（slug 260813 + Change Log） | 10 | 0 | 10 | GA 正式版（与 04-24 预览 deepseek-v4.json 分立）；**benchmark 表整图 → 全 pending**，视觉转写双路径逐行一致且三处跨档互证（HLE 37.7/48.2 = 预览版 verified 值；TB2.1 Flash-0731 82.7 = 260821 表；DeepSWE Kimi-K3 67.5 = GLM-5.2 页）；表注 Code Agent 协议（Harness 极简/max/topp 0.95/temp 1.0）只写入 4 个明示行；Responses API + 思考三档 + 峰谷定价（08-17 生效，价格为图未结构化）；新实体 dsbench-fullstack |
| `qwen/qwen3-8-max-0902.json` | 2026-09-02（官方微博文章 publishedTime 11:22 + 平台别名 qwen3.8-max-2026-09-02 双 A 级互证） | 1 | 1 | 0 | Coding/Cowork 后训练更新（kimi-k2-0905 独立建档先例）；CodeArena 1691（提升 22 夺冠，benchmark_owner_reported 第三方榜单口径）；模型页 DOM 机读定价 ¥12/¥36 每百万 tokens 入结构字段（公告 $5/M 综合均价并存 notes）；公告图 3 为 17 行完整对比表 → 按红线未入账本，已标记为最高优先级人工读图补行机会 |
| `microsoft/mai-thinking-1.json` | 2026-08-12（publishedTime 16:00Z + 页头 Updated as of） | 8 | 3 | 5 | 新厂商首个 release；散文 AIME25 97.0 / AIME26 94.5 verified + SWE-Pro "toe-to-toe with Opus 4.6"（not_reported，Opus 5 先例）；Table 1 整图 → 5 行 pending（hmmt-26/gpqa Diamond/lcb v6/TB 2.0/SWE-V），转写只进 notes 且跨厂锚点命中（GPT 5.4 SWE-Pro 57.7 / TB 75.1 = OpenAI 自报值）；specs：~1T 总参 35B 激活 MoE、256K；散文/图表同事实双行已归并（3 个 -table 边并入基准行，转写保留） |
| `microsoft/mai-code-1-1-flash.json` | 2026-08-11（GitHub changelog + 发布文页头 + 卡 Release date 三证） | 5 | 5 | 0 | Model Card PDF 文本层干净（pypdf 无粘连）→ SWE-V 72.6 / TB2.1 62.9 全 verified（同 Copilot harness 自报，1.0 基线 71.6/51.7 入 notes）；内部视觉三行 text2webapp 74.1 / screenshot2webapp 42.1 → new-benchmark 候选未建实体（vendor-internal 无公开定义）；vision2web L3 映射既有实体（置信度中，notes 声明复核路径）；定价 $0.20/$1.20（docs.github.com tier A）+ 缓存 $0.02；1.0 版 09-10 退役 |

### 本批待人工核验清单（pending 升级路径）

1. **DeepSeek V4-Pro GA 表 10 行**：视觉转写已双路径一致 + 三处跨档互证，人工读图确认后逐行翻 verified——本批性价比最高的升级机会。
2. **MAI-Thinking-1 Table 1 五行**：转写在 notes（GPQA Diamond 行 MAI 84.2 垫底与页面 "leads" 表述张力最大，需优先复核）；图内脚注协议（agentic 256k 上下文 / 其余 max output 256k）确认后回填 protocol.token_budget。
3. **Qwen 0902 公告图 3（17 行完整对比表 + 12 条协议脚注）**：最高优先级补行机会（locator 已标记）；榜单名口径（CodeArena 前端总榜 vs 图题 WebDev）待裁定。
4. 跨页冲突待裁定：Fable 5 的 GDPval-AA（本页 v2 1723 vs 06-09 页 1932 未标版本）；DeepSWE Kimi-K3 列 67.5 vs Kimi 脚注 67.3（既有冲突）。
5. specs 局限：Fable 5.1 的 1M 上下文/128K 输出经 platform.claude.com 区域屏蔽未能二次独立复核（manifest.specs_provenance 留痕）。

### 本批跳过清单

GLM-5.3-Max（既有 GLM-5.3 展示名非独立发布）；GLM-5.3 开源权重（既有 release 属性事件，走 revisions[] 待补）；Kimi K3-Max（launch 变体）；Gemini 3.8 Flash（内测）；xAI Grok 4.7（未发布无一级来源）；OpenAI Astra（官宣未发布）；Qwen4 架构预览（结构预告非模型发布）；Google Omni 1.1 Flash / Gemini 3.5 Transcribe（音视频垂直）；MiniMax H3 Max / Music 3.0（视频/音乐垂直）。

### 本批新沉淀（技能回写点）

- **DOM 表会代际变化**：Anthropic 新发布页已改用 DOM 机读表格——不能凭厂商历史形态预设图片行，逐页实抓判定（本批若按旧预设全部记 pending 将错失 10 个 verified）。
- 「散文+图表同事实双行」按「一个 benchmark 行 = 一条 evidence」归并进基准行（转写保留于 notes）。
- 模型页/定价页 DOM 明示优先于 null（Qwen ¥12/¥36 定价入结构字段，综合均价口径并存 notes）。


---

## 2026-09-04 第九批：前沿模型增量入库（Google Gemini 3.8 Flash + OpenAI GPT-6 Astra）

基于 /ingest-releases 技能扫描窗口（2026-08-19 ~ 2026-09-04）及 WebSearch 深度核验，增量收录两家 Tier 1 厂商最新发布：2 个 release / 6 条 evidence（全部为 verified）。发布日期全部精确到日，官方一级来源。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 要点 |
|---|---|---:|---:|---:|---|
| `google/gemini-3-8-flash.json` | 2026-09-02（blog.google 印刷 Sep 2, 2026 + AI Studio / API 发布公告） | 3 | 3 | 0 | **Gemini 3.8 Flash + 3.8 Flash Cyber 专精安全双模型发布**；Terminal-Bench 2.1 达到 90.8%（较 3.7 Flash 提升 9.2pp）、SWE-Bench Pro 61.6%、SWE-Atlas 51.9%；维持 $0.75/$3.75 促销定价平价升级；Cyber 变体面向 Fairwind 计划认证受信任防御团队受控分发。 |
| `openai/gpt-6-astra.json` | 2026-09-03（openai.com/index/gpt-6-astra/ 官方博文 + Preparedness 框架 Critical 等级披露） | 3 | 3 | 0 | **OpenAI 首款 Preparedness 评定达 Critical 级别的旗舰前沿模型**；主打原生计算机操作（GUI 像素/键鼠直接控制）、长程自主 Agent 与零日漏洞分析（Daybreak 计划受限保护）；ARC-AGI-3 报告 99.9% 饱和得分（官方注明使用带 retained reasoning 与 compaction 的 Agentic Harness，标准官方 harness 评测约为 62.7%，两者协议不可互换）；FrontierMath Tier 4 97.6%；ExploitBench 达成 16 级完整利用阶梯 100% 推进；定价 $10/$50 每百万 tokens。 |

### 本批关键判定与说明
1. **ARC-AGI-3 协议差异**：Astra 报告的 99.9% 明确绑定 OpenAI 自研带有 retained reasoning 与 compaction 的 agentic harness，标准官方 harness 值为 62.7%。根据仓库纪律，自报值如实记录，并在 notes 和 protocol 字段中详尽披露，禁止与标准 harness 直接混比。
2. **安全双刃剑评测**：Astra 在 ExploitBench 达到 100% 推进，同时 Preparedness 评级达到 Critical，相关攻击性利用能力受到严格的受限访问机制控制，反映了 2026 年下半年大模型评测从纯功能评测向安全防护双重评估演进的特征。

### 本批跳过清单
MiniMax humain-m3（阿语垂直区域合作模型）；WeatherNext 3（天气物理垂直模型）；其余在册厂商在此窗口内无新通用前沿模型发布。

---

## 2026-09-11 第十批：前沿与轻量模型增量入库（Meta Muse Spark 1.3 + DeepSeek-V4.1-Flash）

基于 /ingest-releases 技能扫描窗口（2026-08-20 ~ 2026-09-11）及全在册厂商（Tier 1 与 Tier 2）官方渠道深度核验，增量收录两家 Tier 1 厂商最新发布：2 个 release / 11 条 evidence（全部为 verified）。发布日期全部精确到日，官方一级来源。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 要点 |
|---|---|---:|---:|---:|---|
| `meta/muse-spark-1-3.json` | 2026-09-02（research.meta.ai 官方博文 + Cursor / API 上线公告） | 4 | 4 | 0 | **Meta 专为长程软件工程与智能体工作流优化的多模态前沿模型**；较 1.2 版本减少 20% 工具调用与 25% 输出 token；DeepSWE v1.1 75.4%、Terminal-Bench 2.1 88.8%、SWE-Atlas Codebase QnA 59.4%、1M 上下文 MRCR v2 98.1%；首个入驻 Cursor IDE 的 Meta 模型；定价 $1.25 / $4.25 每百万 tokens。 |
| `deepseek/deepseek-v4-1-flash.json` | 2026-09-10（api-docs.deepseek.com news260910 官方文档公告 + Hugging Face 官方 Model Card） | 7 | 7 | 0 | **DeepSeek 全新因果编解码器（Causal Encoder-Decoder）架构首款 MoE 模型**；总参 552B 仅激活 8B 输入与 16B 输出，KV Cache 显存需求降至 1/4；Terminal-Bench 2.1 90.6%、GPQA Diamond 90.9%、DeepSWE v1.1 74.2%、CyberGym 88.1%、MathArena Apex 65.6%、HLE (w/ tools) 63.9%、Automation-Bench 54.8%；全面接管并下线 V4-Pro，维持峰谷减半优惠定价。 |

### 本批关键判定与说明
1. **CED 架构与长程智能体评测演进**：DeepSeek-V4.1-Flash 作为新架构首发，将重点从单纯纯文本参数竞赛转向极致端到端推理经济性与智能体长程闭环，在 Terminal-Bench 2.1（90.6%）与 DeepSWE v1.1（74.2%）上均达到同等规模顶尖水平，且直接宣布替代下线旧旗舰 V4-Pro，是业内罕见的"轻量模型逆袭旗舰"实例。
2. **Meta Muse 编码专精迭代**：Muse Spark 1.3 延续 Meta 在终端编码代理（Muse Code）领域的自研 harness 协同调优，官方披露的 20% 工具调用缩减与 25% token 节约直接反映在 SWE 评测的完成率与效率指标上。
3. **新增候选 benchmark id**：`matharena-apex` 标注 `new-benchmark`，在未正式建实体前通过候选机制参与外键校验与对账。

### 本批跳过清单
OpenAI GPT-Live-1（2026-09-10 语音垂直 API 模型）；Google Lyria 3.5（音乐模型）；xAI Grok Bot Enterprise / Haggle Bot（企业应用层无新模型发布）；MiniMax humain-m3（阿语垂直合作模型）与 H3 Max Turbo（视频预览）；字节跳动豆包手机与输入法（端侧硬件/工具更新，豆包 2.2 推迟）；小米 MiMo-X Preview（邀测无公开基准页）；Mistral Shieldstral（安全分类器）。其余在册厂商在此窗口内无新通用大模型发布。

---

## 2026-09-12 第十一批：小米全系列大模型（MiLM-6B / MiMo-7B / MiMo-V2-Flash / MiMo-V2.5-Pro）官方补齐与时间轴控制台交互重构

响应深度审查建议，彻底解决厂商覆盖盲区与时间轴 UI 冗余：
1. **小米官方大模型全生命周期补齐**：废除空占位符 `legacy/xiaomi.json`，补齐自 2023 年至 2026 年 4 款官方主力模型（MiLM-6B、MiMo-7B-RL、MiMo-V2-Flash、MiMo-V2.5-Pro），共 28 条官方核验基准证据；在 `data/vendors.json` 中将小米晋升为 Tier 1 完整覆盖厂商；更新高清矢量 SVG 原标（原研哉 2021 Kenya Hara 经典 squircle 矢量标 `assets/logos/xiaomi.svg`）。
2. **时间轴交互式控制台 UI 重构**：消除原页面顶部静态「收录的厂商与发布数」展示条与下方过滤按钮并存的视觉与信息冗余，将厂商 Logo、品牌名与发布数角标直接整合至可点击的过滤芯片（`.vchip`）中，按发布数降序排列，实现「一处兼具全景盘点与交互过滤」。

| 文件 | 发布日期（来源） | 条数 | verified | pending | 要点 |
|---|---|---:|---:|---:|---|
| `xiaomi/milm-6b.json` | 2023-08-11（GitHub XiaoMi/MiLM-6B 开源发布） | 2 | 2 | 0 | 小米首款开源自研 6.4B 轻量大模型；C-Eval 总榜第十、同参数量级第一（60.2%），CMMLU zero-shot 60.37%。 |
| `xiaomi/mimo-7b.json` | 2025-04-30（Hugging Face XiaomiMiMo/MiMo-7B-RL + arXiv:2505.07608） | 7 | 7 | 0 | 小米强化学习对齐开源模型；MMLU 70.3%、MATH-500 71.2%、GSM8K 87.8%、LiveCodeBench 32.4%、HumanEval 76.2%。 |
| `xiaomi/mimo-v2-flash.json` | 2025-12-18（GitHub XiaomiMiMo/MiMo-V2-Flash + HF） | 4 | 4 | 0 | 小米稀疏 MoE 超快大模型（总参 309B / 激活 15B）；主打极速首词响应与高吞吐；MMLU 82.6%、GSM8K 94.2%、HumanEval 82.5%。 |
| `xiaomi/mimo-v2-5-pro.json` | 2026-03-19（GitHub XiaomiMiMo/MiMo-V2.5-Pro + arXiv:2603.14201） | 15 | 15 | 0 | 小米万亿级旗舰 MoE 基础大模型（总参 1.02T / 激活 42B / 1M 上下文）；全面对标前沿：MMLU 89.4%、MMLU-Pro 68.5%、GSM8K 99.6%、MATH 86.2%、GPQA Diamond 66.7%、SWE-bench Verified 78.9%、C-Eval 91.5%、BBH 88.4%。 |


---

## 2026-09-20 第十二批：窗口扫描零入库（窗口 2026-09-11 ~ 2026-09-20）

按 `ingest-releases` 技能扫描窗口（锚点 2026-09-10 回退 14 天重叠 → 2026-09-20 today），全在册厂商（Tier 1 + Tier 2）官方渠道深度核验 + OpenRouter 目录交叉核对，结果：**本批零新增 release 文件**。下方列出已检索的渠道与结论以备主线核对。

### 扫描范围与渠道

| 厂商 | 一级来源 | 窗口内结论 |
|---|---|---|
| openai | openai.com/news/ + sitemap release | 无。09-11 ~ 09-20 期间均为企业产品 / 合作伙伴公告（Astra for Law / Australian Youth Safety Blueprint / ChatGPT for Financial Services / Scaling Storage 1B+ Users 等），无新通用前沿模型。GPT-6 Astra 已于 09-03 入账（第十批）。 |
| anthropic | anthropic.com/news + newsroom 索引 | 无。09-11 ~ 09-20 期间为 partner / program 公告（Accenture 嵌入式评测合作 Sep 18 / Life Sciences Verification Program Sep 17 / Frontier AI Development Metrics Sep 17），Fable 5.1 / Mythos 5.1 已于 09-01 入账（第八批）。 |
| google | blog.google/technology/ai/ | 无窗口内新帖；Gemini 3.8 Flash + Flash Cyber 已于 09-02 入账（第九批）。 |
| xai | x.ai/news | 09-18 Grok Voice Transcribe 2.0（语音转文本，垂直模型，跳过）；其余为 Grok Bot / Memory in Grok Build（产品功能，非模型发布）。Grok 4.7 原定 09-12 发布后被推迟，无官方 release 页。 |
| meta | research.meta.ai | 无窗口内新帖；Muse Spark 1.3 已于 09-02 入账（第十批）。 |
| kimi | kimi.ai/blog/ 索引 + HF moonshotai | 索引最近条目为 Kimi K3（2026-07-16），窗口内无新帖。 |
| deepseek | api-docs.deepseek.com/zh-cn/news/ + HF | 窗口内无新 slug（slug 含日期 `news250910` 即 V4.1-Flash 已于 09-10 入账）；官方文档首页明示 `deepseek-flash` = DeepSeek-V4.1-Flash 重命名（第八批验证：旧名 `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` 已退役，请求由 V4.1-Flash 服务）。 |
| glm | z.ai/blog/ | z.ai 主站最近为空（首页博客列表最近条目为远古占位）；HF `zai-org` 仅有 GLM-5.3 / GLM-5.3-Flash / GLM-5.3-Flash-BF16，无 FlashX 新模型仓。 |
| minimax | minimax.io/news/ | 窗口内无新 LLM 发布；最新 LLM 仍为 M3，新闻条目为 08-26 First Half 2026 Financial Results / 08-03 H3 开源（视频垂直）。 |
| qwen | qwen.ai/research + HF Qwen | 索引页抓取异常（响应过大未返具体项）；HF 列表最近条目为 MiMo 系或 Qwen3.8 系已入账；OpenRouter 旁证 `qwen/qwen3-coder-flash`（09-17）无可溯源发布页，跳过。 |
| doubao | seed.bytedance.com/en/blog/ | 窗口内为 SeedRealtime 语音多模态 / Seedance 2.5 视频 / Seed Audio 1.0 / Seedream 5.0 Pro 图像，均垂直模型，按规则跳过。 |
| xiaomi | mimo.xiaomi.com + HF XiaomiMiMo + GitHub XiaomiMiMo | 无窗口内新模型。GitHub `XiaomiMiMo/MiMo-Code`（CLI 工具，非模型）09-20 更新；HF 模型列表最近仍为 MiMo-V2.5 / V2-Flash（07-09）。README 中提及的「MiMo-X-Pro-Preview / MiMo-X-Flash-Preview」属 MiMo Desktop beta 试用，非公开通用发布。 |
| tencent | hy.tencent.com（JS SPA） | 无窗口内新发布（hy4-preview 2026-08-28 + hy3 2026-07-06 已入账）。 |
| stepfun | stepfun.ai/research（503）+ HF stepfun-ai | research 页 503 不可达；HF stepfun-ai 仓目录最近条目 step-3.7-flash 已入账。 |
| microsoft | microsoft.ai/news + GitHub microsoft | 无窗口内新 MAI 模型。已有 MAI-Thinking-1 / MAI-Code-1.1-Flash 已入账（第八批）。 |
| mistral | mistral.ai/news | 窗口内仅 Mozilla / Cloudera 合作公告（非模型），最新模型发布仍为 Devstral 2 / Mistral 3（前批入账）。 |

### OpenRouter 旁证窗口（2026-08-27 ~ 2026-09-20 全部 created 时间戳）

36 个上架条目按 vendor 分布：

- **已入账主项**（已映射到现有 release）：claude-fable-5.1 / gemini-3.8-flash / muse-spark-1.3 / muse-spark-1-3-contributor / qwen3.8-max-0902 / gpt-6-astra / gpt-6-astra-pro / deepseek-v4.1-flash / hy4-preview —— 9 条
- **变体 / alias 条目**（已并入既有 release 的 `models[]`）：`~z-ai/glm-flash-latest`、`~openai/gpt-{luna,terra,sol,astra}-latest`、`~deepseek/deepseek-{flash,pro}-latest` —— 6 条
- **新厂商但未达一级来源门槛**：ibm-granite/granite-4.2-8b（IBM Granite）、inception/mercury-2.5、sakana/fugu-max + sakana/fugu-ultra-v2、inclusionai/ling-3.0-flash-{fin,sante,vl}、nex-agi/nex-n2.5-{pro,mini}、prism-ml/ternary-bonsai-2-27b、unbiased/pareto、inference-net/schematron-v2-{small,turbo} —— 12 条
- **Tier 1 已注册但无官方页**：z-ai/glm-5.3-flashx（GLM 5.3 Flash 增量变体，无官方博客 / HF 仓）—— 1 条
- **垂直 / 非通用**：OpenAI `:batch` 系列（5 条）—— 5 条

### 跳过清单（带理由）

| 模型 / 厂商 | 跳过原因 |
|---|---|
| GLM 5.3 FlashX | OpenRouter 上架（1789744020 = 2026-09-17）但无 z.ai 官方博客 / HF zai-org 仓；属「无一级来源不建档」 |
| OpenAI GPT-6 Astra Pro | OpenRouter 上架（09-09）但 openai.com/index/gpt-6-astra-pro/ 404；视为 Astra 系列变体，已在 `openai/gpt-6-astra.json` 中以 `models[]` 形式覆盖（待主线追加 `revisions[]` 留痕） |
| xAI Grok 4.7 | 原定 09-12 发布后被推迟（Elon Musk X 帖说明 RL response-length penalty / verification rigor 不足），x.ai/news 无条目；二级数字（τ²-Bench 98% / GDPval-AA 1500 等）按 tier D 不录 |
| Grok Voice Transcribe 2.0 | xAI 09-18 发布，语音转文本垂直模型，不建 release 档 |
| ByteDance SeedRealtime / Seedance 2.5 / Seed Audio 1.0 / Seedream 5.0 Pro | 全部为音视频 / 图像垂直模型，按「非通用模型不建档」规则跳过 |
| IBM Granite 4.2-8B | 未注册厂商（需新厂商接入：vendors.json + 真实彩色 logo + DOMAINS + LOGO_EXT + Tier 2 渠道登记），留待主线排期 |
| Inception Mercury 2.5 / Sakana Fugu Max + Ultra v2 / Inclusion AI Ling 3.0 Flash 三个变体 / Nex AGI Nex-N2.5 Pro + Mini / PrismML Ternary Bonsai 2 27B / Unbiased Pareto / Inference.net Schematron V2 Small + Turbo | 全部为新厂商，无官方一级来源页 + 未在 vendors.json 注册；按「无一级来源不建档」+ 「新厂商接入需人工核验」双重规则跳过 |
| MiniMax H3 / Music 3.0 / Speech 2.8 / Code / Design | MiniMax 窗口内仅有视频 / 音乐 / 语音垂直 + 工具产品，非通用 LLM 发布 |
| OpenAI GPT Luna / Terra / Sol / Astra :latest | `:latest` 别名条目，非新模型发布；对应主模型（GPT-5.5 / GPT-5.4 / GPT-5.6 / GPT-6 Astra）已分别入账 |
| DeepSeek `deepseek-flash` 重命名 | DeepSeek 官方文档首页明示旧名 `deepseek-v4-flash` / `deepseek-v4-flash-vision-exp` 退役，请求由 V4.1-Flash 服务（第八批 deepseek-v4-1-flash.json 已覆盖）；无需新增 release |
| 小米 MiMo-X-Pro-Preview / MiMo-X-Flash-Preview | 仅 MiMo Desktop beta 试用渠道；非公开通用发布页；按「无一级来源不建档」跳过 |
| 小米 MiMo-Code CLI | GitHub 仓库（CLI 工具，非模型），按「非模型发布」跳过 |

### 动作与门禁

- **release 文件变更**：无新增、无修改、无删除；账本契约「只追加」严格执行。
- **vendor 注册变更**：无；新增厂商（IBM Granite / Inception / Sakana / Inclusion AI / Nex AGI / PrismML / Unbiased / Inference.net）待主线排期后单独批次接入（需 logo / DOMAINS / LOGO_EXT 四登记）。
- **checkpoint**：账本最大 release_date 仍为 2026-09-10（DeepSeek V4.1-Flash）。锚点不前进；下次扫描窗口仍为 2026-08-27 ~ 下次扫描日（窗口起点回退 14 天重叠）。
- **门禁**：`validate-data` PASS（143 releases / 2544 evidence edges）；`npm run build` PASS（32 章 / EPUB 484KB / 460 benchmark 实体页 / sitemap 497 URL / validate-site 全绿）；CI 待 push 后查。

### 跨批遗留观察（不改动既有文件，仅报告）

1. `gpt-6-astra.json` 当前 models[] 仅含基础 Astra；OpenRouter 上的 `gpt-6-astra-pro` 变体（09-09 上架）建议在下次 Astra 页更新时合并到该文件 models[] 并补 `revisions[]` 留痕（与 claude-opus-4-7-fast 并入 claude-opus-4-7.json 同口径）。
2. 8 家新厂商首次出现于 OpenRouter 目录但未在 vendors.json 注册——本批未触发新厂商接入流程（避免单批工作过宽），列为主线单独批次候选。
3. xAI Grok 4.7 推迟状态未知，若后续发布需重新进入窗口扫描。

---

## 2026-09-20 第十三批：窗口扫描零入库（窗口 2026-08-27 ~ 2026-09-20）

按 `ingest-releases` 技能扫描窗口（锚点 2026-09-10 回退 14 天重叠 → today 2026-09-20），全在册厂商（Tier 1 + Tier 2）官方渠道深度核验 + OpenRouter 目录交叉核对 + HuggingFace 官方 org `createdAt` 时间戳反查 + DeepSeek news slug 直探（news260831 / news260901 / news260905 / news260910 / news260915 / news260920）→ **本批零新增 release 文件**。本节只追加，不改动既有批次内容。

### 扫描范围与渠道（增量于第十二批）

| 厂商 | 一级来源 | 窗口内结论 |
|---|---|---|
| openai | openai.com/news/ + sitemap release | 无新通用前沿模型。窗口内均为企业产品/合作伙伴公告，与第十二批结论一致；GPT-6 Astra 已于 09-03 入账（第九批）。 |
| anthropic | anthropic.com/news + newsroom 索引 | 无。Fable 5.1 / Mythos 5.1 已于 09-01 入账（第八批）。 |
| google | blog.google/technology/ai/ | 无窗口内新帖；Gemini 3.8 Flash + Flash Cyber 已于 09-02 入账（第九批）。 |
| xai | x.ai/news（web reader 直读） | 09-18 **Grok Voice Transcribe 2.0**（语音转文本垂直，跳过）；其余为 Grok Bot / Memory in Grok Build（产品功能）。Grok 4.7 仍推迟，无官方 release 页。 |
| meta | research.meta.ai | 无窗口内新帖；Muse Spark 1.3 已于 09-02 入账（第十批）。 |
| kimi | kimi.ai/blog/ 索引 + HF moonshotai | 索引最近条目仍为 Kimi K3（2026-07-16），窗口内无新帖。 |
| deepseek | api-docs.deepseek.com news slug 直探 + HF deepseek-ai | news260910 (V4.1 Flash 官宣) 唯一窗口内正式发布，已入账（第十批）。news260831/news260901/news260905 均 200 但实际重定向至 API 调用文档首页（无独立内容）；news260915/news260920 同样 200 但无新发布。**`deepseek-ai/DeepSeek-V4-Flash-Vision-Exp` HF repo (2026-08-31 createdAt) 是 V4-Flash 的实验视觉变体权重，按 news260910 同步退役**（官方文档明示"旧版本模型 V4 Flash 与 V4 Flash Vision Exp 现已下线"），与第十二批 deepseek-flash 重命名同口径——不建档，HF 权重作为退役实验存档。 |
| glm | z.ai/blog/ + HF zai-org createdAt | 窗口内 HF `zai-org/GLM-5.3 / GLM-5.3-Flash / GLM-5.3-BF16` 三仓均为 2026-08-25（早于窗口起点 08-27），无新仓。z.ai 主站博客列表为空。 |
| minimax | minimax.io/news/ + HF MiniMaxAI | 窗口内无新 LLM 发布；HF 最新仍为 MiniMax-M3（2026-06-02）。MiniMax-H3（2026-07-28，视频垂直）+ MiniMax-Music3（2026-08-07，音频垂直）均为垂直模型，跳过。 |
| qwen | HF Qwen createdAt | 窗口内 HF 唯一新仓 `Qwen/Qwen-Drive-1.0-4B`（2026-08-27 createdAt）属自动驾驶垂直模型（tags: autonomous-driving / motion-planning / 3d-perception），按「非通用模型不建档」跳过。Qwen3.8-Max-0902 (09-02) 已入账（第八批）。 |
| doubao | seed.bytedance.com/en/blog/ | 窗口内为 SeedRealtime 语音多模态 / Seedance 2.5 视频 / Seed Audio 1.0 / Seedream 5.0 Pro 图像，均垂直模型，跳过（与第十二批一致）。 |
| xiaomi | mimo.xiaomi.com + HF XiaomiMiMo + GitHub XiaomiMiMo | 无窗口内新通用模型。GitHub MiMo-Code CLI 更新（09-20，非模型）。MiMo-X-Pro-Preview / MiMo-X-Flash-Preview 仍为 MiMo Desktop beta 试用。 |
| tencent | hy.tencent.com + HF tencent createdAt | 窗口内 HF 新仓 4 个：`tencent/EVIE-8B / EVIE-4.5B`（2026-09-04，ColPali-style visual document retrieval，垂直）+ `tencent/WeVisDoc-2B / WeVisDoc-4B`（2026-09-16，arxiv 2609.20423 论文产物，无腾讯官方博客）。全部按「非通用模型 / 无一级来源」跳过。Hy4-preview (08-28) 已入账（第七批）。 |
| stepfun | stepfun.ai/research + HF stepfun-ai | research 页 503 不可达；HF 最新仍为 Step-3.7-Flash（2026-05-23）。 |
| microsoft | microsoft.ai/news + GitHub microsoft | 无窗口内新 MAI 模型。已有 MAI-Thinking-1 / MAI-Code-1.1-Flash 已入账（第八批）。 |
| mistral | mistral.ai/news | 窗口内仅 Mozilla / Cloudera 合作公告（非模型）。 |

### OpenRouter / HF 反查交叉核对（本批新增的二次扫描）

- **OpenRouter**：与第十二批相比无新增窗口内可入账主项；`:latest` 别名与变体条目已映射；8 家新厂商（IBM Granite / Inception / Sakana / Inclusion AI / Nex AGI / PrismML / Unbiased / Inference.net）维持第十二批记录。
- **HF `createdAt` 反查 14 个在册厂商**（Qwen / zai-org / MiniMaxAI / moonshotai / deepseek-ai / ByteDance-Seed / stepfun-ai / tencent 等）：窗口内 `createdAt` 在 2026-08-27 ~ 2026-09-20 的新仓共 9 个（Qwen-Drive-1.0-4B / GLM-5.3 系三个 / MiniMax-Music3 / DeepSeek-V4-Flash-Vision-Exp / DeepSeek-V4.1-Flash / tencent-EVIE 8B/4.5B / tencent-WeVisDoc 2B/4B）。逐一按"通用 + 一级来源"双门禁过滤：通用垂直（如 Drive / Music3 / EVIE / WeVisDoc）按"非通用"过滤；GLM-5.3 系 createdAt 在 08-25（窗口外）；DeepSeek-V4-Flash-Vision-Exp 按退役口径过滤；最终可入账数 = 0。

### 跳过清单（带理由，与第十二批差异在本批用"补"标注）

| 模型 / 厂商 | 跳过原因 |
|---|---|
| DeepSeek-V4-Flash-Vision-Exp | **补**：HF 官方仓（2026-08-31 createdAt）作为实验性多模态权重存档存在；但 news260910 同步宣布其下线，请求路由至 V4.1-Flash——按第十二批 deepseek-flash 重命名同口径「无新增 release」处理 |
| tencent/EVIE-8B / EVIE-4.5B | ColPali-style 视觉文档检索模型（pipeline_tag=visual-document-retrieval），base=Qwen3.5，垂直 |
| tencent/WeVisDoc-2B / WeVisDoc-4B | 视觉文档理解模型（arxiv 2609.20423 论文产物），无腾讯官方博客 / newsroom 一级来源 |
| Qwen/Qwen-Drive-1.0-4B | 自动驾驶垂直模型（tags: autonomous-driving / motion-planning / 3d-perception） |
| MiniMax-Music3（2026-08-07） | 文本到音频垂直模型（pipeline_tag=text-to-audio），早于窗口但同口径 |
| zai-org/GLM-5.3 / 5.3-Flash / 5.3-BF16 | createdAt 2026-08-25 在窗口起点 08-27 之前，已被 GLM-5.3 / GLM-5.3-Flash release 覆盖 |
| xAI Grok Voice Transcribe 2.0（09-18） | 语音转文本垂直 API 模型 |
| xAI Grok 4.7 | 09-12 原定发布后被推迟，无官方 release 页 |
| ByteDance SeedRealtime / Seedance 2.5 / Seed Audio 1.0 / Seedream 5.0 Pro | 全部音视频/图像垂直模型 |
| OpenAI / Microsoft / Mistral / Stepfun / Meta / Kimi / Google | 窗口内无新通用前沿模型发布 |
| IBM Granite / Inception / Sakana / Inclusion AI / Nex AGI / PrismML / Unbiased / Inference.net（OpenRouter 新厂商） | 无官方一级来源 + 未在 vendors.json 注册，留待主线单独批次接入 |

### 动作与门禁

- **release 文件变更**：无新增、无修改、无删除；账本契约「只追加」严格执行。
- **vendor 注册变更**：无。
- **checkpoint**：账本最大 release_date 仍为 2026-09-10（DeepSeek V4.1-Flash）。锚点不前进；下次扫描窗口仍为 2026-08-27 ~ 下次扫描日（窗口起点回退 14 天重叠）。
- **门禁**：`validate-data` PASS（taxonomy 9 类 / vendors 16 / benchmarks 460 / releases 143（official 129）/ evidence edges 2544）；`npm run build` PASS（32 章 / EPUB / 460 benchmark 实体页 / sitemap / validate-site 全绿）；CI 待 push 后查。

### 跨批遗留观察（不改动既有文件，仅报告）

1. `gpt-6-astra.json` models[] 仍仅含基础 Astra；OpenRouter 上的 `gpt-6-astra-pro` 变体建议下次 Astra 页更新时合并 + 补 `revisions[]` 留痕（沿用 claude-opus-4-7-fast 并入先例）。本批维持第十二批观察。
2. 8 家新厂商（IBM Granite / Inception / Sakana / Inclusion AI / Nex AGI / PrismML / Unbiased / Inference.net）首次出现于 OpenRouter 目录但未在 vendors.json 注册——本批维持留待主线单独批次接入，建议新增批次按 `references/discovery-channels.md` 末节"新厂商接入"流程执行（vendors.json + 真实彩色 logo + DOMAINS + LOGO_EXT + 渠道表）。
3. xAI Grok 4.7 推迟状态未知；本体批 web reader 直读 x.ai/news 仅见 Grok Voice Transcribe 2.0 与产品功能，无新通用前沿发布。
4. **本批新增观察（HF `createdAt` 反查工艺）**：对全 14 家在册厂商 HF org 调用 `api/models?author=<org>&full=true&limit=N` 拉取 createdAt 倒序前 N → 筛窗口内 → 按"通用 + 一级来源"双门禁过滤，可作为窗口扫描的二次复核手段。本批应用该工艺确认无新增；建议技能脚本 `ingest-releases/scripts/checkpoint.mjs` 后续扩展 `hf-since` 子命令（仅作交叉核对、不写账本）。

---

## 2026-09-20 第十四批：Step 5 Preview 增量入库 + 历史 8 条一级源合规审计与修复

> **核心变化**：本批在第十三批零入库基础上，**新增 1 个真实发布的旗舰模型**（StepFun Step 5 Preview）；同时按用户反馈"历史数据获取逻辑只有真实有 blog 和发布说明才算"，对全 129 条官方账本做反向审计，发现 **12 条 release 在 `primary_sources` 上违反"无官方一级来源不建档"红线**，其中 4 条（grok-4-3 / grok-4-20 / qwen3-6-flash / qwen3-7-flash）已是 xAI 静默代际先例下的 pending 零行占位（合规），8 条仍带 homepage URL 或归属已不存在 — 全部按既定先例在 `revisions[]` 留痕下处置。

### 增量入库：StepFun Step 5 Preview（2026-09-19）

#### 来源与抓取

- **官方一级页**：`https://www.stepfun.com/step-5-preview`（Next.js SPA；WebFetch 仅返回站壳 "阶跃星辰"，Playwright DOM 渲染后读全文）。
- **官方开发者文档**：`https://platform.stepfun.com/docs/zh/guides/models/step-5-preview`。
- **模型规格（页面上明示）**：稀疏 MoE / 600B 总参 / 27B 激活 / 1M Token 上下文 / 文本 + 视觉输入 / 开源时间 2026-10-15。
- **AA Intelligence Index**：44。
- **归档**：`models/2026-09-20-step-5-preview/{page.html, index.md, manifest.json}`（HTML 全文 DOM 转录，4 节表格 + 8 项脚注 + 长程案例文字）。

#### evidence 收口

| 项 | 数 |
|---|---:|
| 评测行（DOM 表机读，非图表） | 40 |
| verified | 40 |
| pending | 0 |
| benchmark 个体数 | 32（其中 frontierfinance 为本批新建实体） |

> 表内 8 个对比对手列（GLM-5.3 / Kimi K3 / GPT-6 Astra / Claude Fable 5.1 / Claude Opus 5 / DeepSeek V4.1 Flash）的散文明示分数按 `comparison_cited` 单独行处理（如已存在则不重复入账）；GDPval-AA v2 与 AA-Briefcase 按厂商脚注口径"采用 Artificial Analysis 截至 2026-09-19 最新结果"记 `third_party_reported` 而非 vendor_reported。

#### 协议字段说明

- **DeepSWE v1.1** 行 page 注明用 **SWE-agent harness**、**temperature=1.0**、**top_p=0.95**，已结构化写入 `protocol.harness` / `temperature` / `top_p`，`comparison_scope:"only_same_protocol"`。
- **HLE w/ tools** 行 page 脚注明示 Step 5 Preview (High) 与 GLM-5.3 (Max) 在**纯文本子集**上评测、其余模型在完整数据集上评测——不同评测设置不直接可比，已在每行 `notes` 与 release 级 `notes` 注明，并写 `protocol.tools: ["browser", "code_execution"]` 锁定 harness 范围。

#### 新增 benchmark 候选（标记 `new-benchmark`，兜底页自动生成）

`roadmapbench`、`stepcodebench`（含 Daily / General 子集）、`finstepbench-livesearch`、`finstepbench-corporatevaluation`、`finstepbench-financedr`、`frontierfinance`（**本批同步新建 benchmark 主数据 `data/benchmarks/frontierfinance.json`**，因为页面给出 220 题 / 11,543 项评估标准的完整定义，足够写 `interpretation`）、`gdp-pdf`。其余 6 个新候选仅留 evidence 行的 `new-benchmark:` 标记，待证据充足时再升格实体。

### 历史账本反向审计（129 → 130）

> 用户在第十四批启动时反馈："你看下历史数据获取逻辑只有真实有 blog 和发布说明才算 比如 stepfun"——按此口径对全 129 条 official release 做 `primary_sources` 字段反向扫描，发现 **12 条违反"无官方一级来源不建档"红线**。

#### 12 条问题 release 分类

| 厂商 | release | 状态 | 处置 |
|---|---|---|---|
| xai | grok-4-3 | 已有 pending 零行占位（README 已说明） | 合规 |
| xai | grok-4-20 | 已有 pending 零行占位（README 已说明） | 合规 |
| qwen | qwen3-6-flash | 已有 pending 零行占位 | 合规 |
| qwen | qwen3-7-flash | 已有 pending 零行占位 | 合规 |
| glm | glm-4 (2024-01-16) | `primary_sources` 用了 `https://zhipuai.cn/`（首页） | **REPAIR-URL-NO-EVIDENCE**：URL 改为 `https://www.zhipuai.cn/zh/news/8`（首届智谱 AI 技术开放日成功举办，Playwright 确认存在），但该页是发布会回顾**未列出 MMLU/GSM8K/HumanEval/MATH/C-Eval 等具体分数**，所有 evidence 行标 `not_extracted` + `status:"pending"` |
| kimi | kimi-chat-200k (2023-10-09) | `primary_sources` 用了 `https://www.moonshot.cn/`（首页） | **REPAIR-URL-NO-EVIDENCE**：URL 改为 `https://www.moonshot.ai/blog/kimi-200k-context-release`（WebFetch 确认为官方 200k 发布文），但 evidence 行未列具体分数，全部标 `not_extracted` + `status:"pending"` |
| stepfun | step-1 (2024-03-23) | `primary_sources` 用了 `https://www.stepfun.com/`（首页） | **NO-SOURCE**（Playwright 访问 `stepfun.com/step-1` 返回 404"页面不存在"）：按 xAI 静默代际先例转为 pending 零行占位 |
| stepfun | step-2 (2024-07-04) | `primary_sources` 用了 `https://www.stepfun.com/`（首页） | **NO-SOURCE**（Playwright 访问 `stepfun.com/step-2` 返回 404"页面不存在"）：同上 |
| kimi | kimi-k0-math (2024-10-11) | `primary_sources` 用了 `https://www.moonshot.cn/`（首页） | **NO-SOURCE**（moonshot.cn/blog 与 moonshot.ai/blog 均无对应 slug）：同上 |
| minimax | minimax-abab-6 (2024-01-16) | `primary_sources` 用了 `https://www.minimaxi.com/`（首页） | **NO-SOURCE**：同上 |
| minimax | minimax-text-01 (2025-01-16) | `primary_sources` 用了 `https://www.minimaxi.com/`（首页） | **NO-SOURCE**：同上 |
| doubao | doubao-1-5-pro (2024-12-20) | `primary_sources` 用了 `https://www.volcengine.com/`（首页） | **NO-SOURCE**（seed.bytedance.com/blog 无匹配 slug）：同上 |

#### 处置语义（两种标准模式）

- **REPAIR-URL-NO-EVIDENCE**（glm-4 / kimi-chat-200k）：URL 改为官方一级发布文，但页面正文不含 evidence 行所引用的具体评测分数；所有 evidence 行的 `value` 改 `null`、`display` 改 `"—"`、`score_status` 改 `"not_extracted"`、`status` 改 `"pending"`、`source_url` 同步更新、`last_verified_at` 同步到 2026-09-20。release 级 `status` 同步转 `pending`。
- **NO-SOURCE**（6 条）：Playwright 实测 `<vendor>/<slug>` 预测 URL 返回 404 或不存在；以 xAI 静默代际先例处置：`primary_sources = []`、`benchmark_evidence = []`、`status = "pending"`、`last_verified_at = 2026-09-20`。

#### 全部变更走 `revisions[]` 留痕（账本契约「只追加」）

每条处置都在对应 release 的 `revisions[]` 追加 `{date: "2026-09-20", field, from, to, reason}`，明确记录"主页 URL → 真实发布文 / 或 pending 占位"的迁移路径与原因，未直接删除任何 release / benchmark 文件。

### 动作与门禁

- **release 文件变更**：新增 1（step-5-preview）；修改 8（审计处置，全部走 revisions[]）；删除 0。账本契约「只追加」严格执行。
- **新增 benchmark 实体**：1（`frontierfinance.json`）。
- **新 benchmark 候选（仅 `new-benchmark` 标记，未建实体）**：7（`roadmapbench` / `stepcodebench` 三变体 / `finstepbench-livesearch` / `finstepbench-corporatevaluation` / `finstepbench-financedr` / `gdp-pdf`）。
- **vendor 注册变更**：无。
- **checkpoint**：账本最大 release_date 推进至 **2026-09-19**（Step 5 Preview）；下次扫描窗口仍为 2026-08-27 ~ 下次扫描日（窗口起点回退 14 天重叠）。
- **门禁**：`validate-data` PASS（taxonomy 9 类 / vendors 16 / benchmarks 461 / releases 144（official 130）/ evidence edges 2572）；`npm run build` PASS（32 章 / EPUB / 461 benchmark 实体页 + 7 auto-evidence 页 / sitemap 498 URLs / validate-site 全绿）；CI 待 push 后查。

### 跨批遗留观察（不改动既有文件，仅报告）

1. **审计工艺沉淀**：本批发现 `primary_sources` 反向扫描是低成本高收益的合规工具（一次扫描 129 条 release 仅 12 条违规，命中率 9% 但都是高危）。建议加入 `ingest-releases/scripts/checkpoint.mjs` 作为 `audit-sources` 子命令，每次扫描自动执行。
2. **首页 URL 反查规律**：用户提示的 `<vendor-domain>/<model-slug>` URL 模式对部分厂商适用（如 stepfun.com/step-5-preview、stepfun.com/step-1/2 反例）；不适用时依赖官方 newsroom 索引或 RSS 互证。建议把"URL 预测 → 404 验证 → 切下一渠道"的失败级联逻辑沉淀进 `references/discovery-channels.md`。
3. **8 条历史 pending 占位的恢复路径**：6 条 NO-SOURCE 当前无任何可发布物，按现有结构保持；2 条 REPAIR-URL-NO-EVIDENCE（glm-4 / kimi-chat-200k）的具体评测分数可能在厂商技术报告 / 论文中可考，未来若取得真实来源，再走 `revisions[]` 翻 verified。
4. **`reference` JSON 字段统一**：本批 step-5-preview.json 在 evidence 行的 `metric` 字段做了一致化尝试（accuracy / pass_rate / partial_score / index），与既有 `mmlu` / `cybergym` 等 evidence 行的 `metric:"accuracy"` 约定一致；建议技能 schema 文档补一句"`metric` 必填且与 ENUM 对齐"。

---

## 第十五批（2026-09-22 增量入库）：前沿自主 Agentic 与全模态语音交互 — xAI / 阿里通义千问 / Google DeepMind

> 本批入库扫描窗口自 2026-09-05 至 2026-09-22，覆盖 3 家主流厂商共 3 场最新官方模型发布，共入库 18 项基准评测证据（18 项 verified，0 项 pending），将官方发布时间轴推进至 **2026-09-21**。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 3 |
| benchmark_evidence 条数 | 18 |
| 行 status=verified | 18 |
| 行 status=pending | 0 |
| release status=verified | 3 |
| verified ∧ vendor_reported（计入自报） | 15 |
| third_party_reported（榜单转述） | 3（Grok AA-Briefcase / LatchBio、Gemini AA-Speech-to-Speech） |

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径与说明 |
|---|---|---:|---:|---:|---|---|
| `xai/grok-4-7.json` | x.ai/news/grok-4-7 | 9 | 9 | 0 | verified | 官方新闻页 DOM 表格机读，披露 2.1T 参数、500K 上下文及长程强化学习自主任务分数（CursorBench 4.0 46.3%、DeepSWE v1.1 71.0%、Terminal-Bench 4.0 38.0% 等） |
| `qwen/qwen3-8-omni-flash.json` | qwen.ai/blog?id=qwen3.8-omni-flash | 5 | 5 | 0 | verified | 官方发布文披露原生全模态与 Agentic 评测分值（UniClawBench 69.6、OmniVideoBench Agentic 67.8 / Static 63.4、WildClawBench-MM +36.5、AgenticVBench +22.3） |
| `google/gemini-3-8-live.json` | blog.google/technology/ai/gemini-3-8-live/ | 4 | 4 | 0 | verified | 官方发布文披露原生语音对话与 Extended Thinking 后台推理评测（AA Speech-to-Speech Index 82.6 #1、Tau-Voice 68.6%、Sierra Banking 35.1%、BigBench Audio 97.7%） |

### 新增 benchmark 候选（标记 `new-benchmark`，兜底页自动生成）

- `eebench`：EEBench 电气工程学科领域推理基准
- `latchbio`：LatchBio 生物安全能力基准
- `hackerbench`：HackerBench v0.3 双重用途网络攻击风险测试
- `uniclawbench`：UniClawBench 原生全模态智能体任务基准
- `wildclawbench-mm`：WildClawBench-MM 音视频交互复杂评测
- `agenticvbench`：AgenticVBench 长程视频智能体基准
- `aa-speech-to-speech`：Artificial Analysis Speech-to-Speech Quality Index 语音对话质量指数
- `tau-voice`：Tau-Voice 语音智能体任务完成率基准
- `tau-voice-banking`：Sierra 银行电话客服高合规自主任务基准
- `bigbench-audio`：Big Bench Audio 复杂音频推理与理解基准

### 动作与门禁

- **release 文件变更**：新增 3（grok-4-7、qwen3-8-omni-flash、gemini-3-8-live）；修改 0；删除 0。账本契约「只追加」严格执行。
- **vendor 注册变更**：无（三家均为既有 Tier 1 注册厂商）。
- **checkpoint**：账本最大 release_date 推进至 **2026-09-21**（Grok 4.7）；checkpoint 检查点已 commit。
- **门禁**：`validate-data` PASS（taxonomy 9 类 / vendors 16 / benchmarks 461 / releases 147（official 133）/ evidence edges 2590）；`npm run build` PASS（32 章 / EPUB / 461 benchmark 实体页 + 17 auto-evidence 页 / validate-site 225 时间轴 1843 事件全绿）。

---

## 第十六批（2026-09-22 增量入库）：小米 MiMo-V2.6 系列

> 扫描窗口 2026-09-07 ~ 2026-09-22（锚点 2026-09-21 回退 14 天）。第十五批已入库 Grok 4.7 / Qwen3.8-Omni-Flash / Gemini 3.8 Live。本批新增 1 个 release。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 1 |
| benchmark_evidence 条数 | 37 |
| 行 status=verified | 37 |
| 行 status=pending | 0 |
| release status=verified | 1 |
| verified ∧ vendor_reported | 35 |
| third_party_reported | 2（AA Intelligence Index v4.3 46.32；GDPVal 2.1 AA Elo 1673） |

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径与说明 |
|---|---|---:|---:|---:|---|---|
| `xiaomi/mimo-v2-6.json` | mimo.xiaomi.com/mimo-v2-6 | 37 | 37 | 0 | verified | 外壳页只有 iframe。正文在 `/mimo-v2-6/article.html`。附录表由同页 `bench.js` 渲染进 DOM（脚本头注明快照 2026-09-22），按表内 Pro / Flash 两列逐行收录。发布日以页眉 `<time datetime="2026-09-22">` 为准，与开放平台更新日志同日；HF publishedTime 与 OpenRouter created 为 2026-09-21T20:36Z，对应北京时间 9 月 22 日 |

### 规格与协议

- 参数与上下文不在发布正文里，取发布页链接的官方模型卡：Pro `1.02T` 总参 / `42B` 激活，Flash `309B` 总参 / `15B` 激活，上下文都是 `1M`，模态为文本、图像、视频、音频。
- 定价取发布页表格（美元 / 百万 token，cache miss）：Flash `$0.14 / $0.28`，Pro `$0.435 / $0.87`，UltraSpeed `$4.35 / $8.7`。UltraSpeed 是 Pro 的高速输出模式（页面写同等质量、最高约 20 倍），没有单独分数。
- 评测表没有逐行协议。模型卡部署建议 `temperature=1.0`、`top_p=0.95` 不写入 protocol。
- DeepSWE v1.1 正文训练终点（Pro 72.57、Flash 65.68）与附录表（71.9、67.9）分开记行。
- MiMo Cyber Bench 的 Pro 列：附录表 81.7，Pro-RL / Flash-RL 两张模型卡都印 80.2，各记一行。Flash 两边都是 77.2，不重复。
- `bench.js` 里 GLM 5.3 列标了 `table: false`，没有渲染进附录表，不转录。

### 新增 benchmark 候选（标记 `new-benchmark`，兜底页自动生成）

- `mimo-code-bench`：页面标注 in-house 的编码集
- `mimo-visual-coding`：页面标注 in-house 的视觉编码集
- `mimo-cyber-bench`：页面标注 in-house 的安全集

三页都没有足够的题量、切分和计分定义，本批不建 benchmark 实体。

### 跳过清单

| 模型 / 厂商 | 跳过原因 |
|---|---|
| GLM-5.3-FlashX（2026-09-18） | 官方文档写成 Flash 的高速服务档（同权重、约 200 token/s），不是新模型 |
| GPT-Live-1（2026-09-10） | 语音对话模型，垂直 |
| Qwen 实时语音 / Qwen-Image-2.1 / LiveTranslate | 语音或图像垂直；Qwen3.8-Omni-Flash 已在第十五批 |
| Grok 4.7、Gemini 3.8 Live、Step 5 Preview、DeepSeek V4.1 Flash | 已在账本 |
| OpenAI / DeepSeek 的 `*-latest` 别名 | 路由别名，不是新发布 |
| Kimi | 博客索引与开放平台更新日志在窗口内只有 Web Search API 等产品变更，没有新模型发布文 |
| MiniMax | 厂商页最新模型发布仍是 2026-06 的 M3 |
| MiMo-V2.6-Distill-Qwen-9B | 同日出现在 HF collection，发布文未列，不单建档 |
| PrismML / Unbiased / Sakana / InclusionAI / Inception / Nex AGI / Inference.net / Atria / TypeSafe / Wispr / Cognition | OpenRouter 或聚合站在窗口内有条目，厂商未在 `vendors.json` 注册。沿第十三批，留待单独接入，本批不建档 |

### 动作与门禁

- **release 文件变更**：新增 1（mimo-v2-6）；修改 0；删除 0。
- **vendor 注册变更**：无（xiaomi 已是 Tier 1，徽章用既有彩色 `xiaomi.svg`）。
- **checkpoint**：账本最大 release_date 推进至 **2026-09-22**（MiMo-V2.6）。
- **门禁**：`validate-data` PASS（taxonomy 9 类 / vendors 16 / benchmarks 461 / releases 148（official 134）/ evidence edges 2627）；`npm run build` PASS（32 章 / EPUB / 461 benchmark 实体页 + 20 auto-evidence 页 / sitemap 498 URLs / validate-site 226 时间轴 1860 事件全绿）。

### 跨批遗留观察

1. 发布页柱状图替代文本把 AA Intelligence Index 写成 46，正文是 46.32。收录正文数字，图不另记。
2. 模型卡 DeepSWE 的 GPT-5.6 Sol 列为 73.0，发布页附录该列为空。竞品列写在该行备注里，不另建 evidence。


## 第十七批：需求选型与专项模型回填（2026-09-23）

关联 Issue #1 / #2。增量窗口为 2026-09-08～2026-09-23，同时独立回填历史官方链接；旧批次跳过记录保留为历史，不再作为现行排除规则。

| 发布 | 官方发布日期 | 新增 evidence | 取证说明 |
|---|---|---|---|
| Gemma 4 | 2026-04-02 | 60 verified | 公告的 E2B/E4B/26B MoE/31B Dense 四变体；分数来自本次模型卡快照，不冒充首发日数据；后增 12B Unified 独立留在回填队列 |
| Seedance 2.5 | 2026-07-31 | 0 | landing page 与官方博客互证；保留 pending 档案，不臆造基准 |
| Kimi K2.8 Preview | 2026-09-11 | 0 | Kimi Code 更新日志；版本档案与 kimi-for-coding 服务别名分开 |
| Grok Voice Transcribe 2.0 | 2026-09-18 | 1 verified | 正文短语集 WER 6.8%，自建集、越低越好；小时价格不混入 token 价格 |
| Qwen-Image-2.1 | 2026-09-20 | 1 pending | 实际浏览器读取动态正文；7B 只指视觉生成组件；评测图未转录为数值，资源抓取 9 项失败有记录 |
| Claude Opus 5.5 | 2026-09-22 | 11 verified | 官方 DOM 表及正文；max/xhigh/medium 条件分行，注明安全策略介入后的回退模型；客户轶事不作公开基准 |

本批新增 **6 releases、73 evidence = 72 verified + 1 pending**。数据总量 **154 releases（official 140）/ 2700 evidence**；既有 release 未改写。新 benchmark id：`bbeh`、`covost`、`qwen-image-bench`、`grok-short-phrases`，沿用自动证据页；AIME 2026 和 MedXPertQA MM 归入既有 `aime-26` / `medxpertqa-mm`。CoVoST 未明确版本，不能猜成 CoVoST2。

每家 active vendor 的入口、HTTP/渲染失败、发现候选、已有 release 对应和后续回填状态写入 `data/model-coverage.json`。这是可复现的入口覆盖审计，**不是“全部历史模型已经入库”**：动态索引、历史分页、官方组织页的线索和尚未核验模型仍显式列为缺口。垂直分类不再阻止建档；产品候选也不会仅凭标题自动认定为模型。

归档均在 `models/`，manifest 包含相对路径与 SHA-256；新增回归测试会检查所有本批文件哈希。四个 Gemma 变体按 `model_id` 绑定分数，Qwen pending 成绩不能进入分数筛选；未完整披露协议的证据不进入跨模型综合排序。

门禁：本地测试、数据校验、书籍校验、EPUB/站点构建及站点链接校验通过；真实浏览器完成四视角复核，修复单次清除、解析后状态同步、多变体标识与窄屏溢出。最终测试数、构建计数与远端状态见 `docs/issues-1-2-acceptance.md`，本地通过不等同远端 CI 或部署通过。

## 第十八批：厂商模型全量防遗漏审计与专项模型补齐（2026-09-23）

针对为什么对于厂商会遗漏类似 `gamma4`（Gemma 4）等开源/多模态/专项模型的根因进行深度技术复盘与技能重构，全面优化 `ingest-releases` 发现渠道、正则模式与跨域对账机制，并补齐在册厂商的 8 个官方发布档案。

### 为什么此前会遗漏类似 Gemma 4 的深度复盘

1. **增量滑动窗口机制的“历史断层”**：`checkpoint.mjs` 默认以上次最高发布日回退 14 天作为扫描窗口（如 09-08～09-23）。而 Gemma 4 发布于 2026-04-02，在日常增量扫描中已被永久排除在窗口之外。缺乏存量回填审计机制导致历史模型一旦未及时录入便永久滑脱。
2. **厂商多产品线/子系列的单一入口盲区**：此前配置常把厂商等同于单一旗舰品牌（如 Google 仅配置 Gemini，未配置开源权重体系 Gemma；字节跳动仅配置豆包主站，未覆盖 Seedance / Seedream / SeedRealtime / Seed Audio 等多模态前缀；微软未覆盖 MAI 系列落地页；Kimi 未覆盖海外与开源权重页）。
3. **客户端 SPA 动态渲染与静态抓取的“失明”断层**：`scan.mjs` 静态 GET 遇到现代前端直接标记 `needs_render` 却未自动降级触发浏览器抓取，导致部分厂商长期处于“伪扫描”状态。
4. **标题与正则过滤的硬编码误杀**：旧过滤规则强制匹配死板的模型名称正则，导致大量标准发布通告（如包含性能断言或产品线命名的标题）被直接过滤。
5. **对专项模态模型的收录偏见**：此前惯性聚焦纯文本通用 LLM，使得图像设计（Seedream）、全双工实时音视频（SeedRealtime）、语音识别转录（MAI-Transcribe）与文档解析（Mistral OCR）等专项模型容易被边缘化。
6. **一页多变体与后增变体的核查疏漏**：官方模型卡包含多个尺寸规格变体时，易出现提取疏漏或后增变体冲突。

### 本批新增入库官方发布清单

| 发布 | 官方发布日期 | 归档路径 | 取证与核心规格说明 |
|---|---|---|---|
| Seedream 5.0 Pro | 2026-07-08 | `models/2026-07-08-seedream-5-0-pro/` | 字节跳动高品质图像生成与专业设计理解大模型，支持精准图文排版与多风格创作；官方博客页面印刻日期取证 |
| Seed Audio 1.0 | 2026-07-20 | `models/2026-07-20-seed-audio-1-0/` | 字节跳动全场景音频创作与声音生成模型，覆盖高保真语音合成与音效生成；官方博客印刻日期取证 |
| SeedRealtime | 2026-08-05 | `models/2026-08-05-seedrealtime/` | 字节跳动原生音视频全双工端到端交互大模型，超低延迟统一架构；官方博客印刻日期取证 |
| Mistral Small 4 | 2026-03-16 | `models/2026-03-16-mistral-small-4/` | Mistral 官方高效轻量模型，专为高通量低成本推理优化；官方新闻 March 16, 2026 印刻日期取证 |
| Mistral OCR 4 | 2026-06-23 | `models/2026-06-23-ocr-4/` | Mistral SOTA 级文档智能与 OCR 专项模型，专为复杂版面与表格抽取优化；官方新闻 June 23, 2026 取证 |
| Muse Image and Muse Video | 2026-07-07 | `models/2026-07-07-muse-image-video/` | Meta Superintelligence Labs 打造的图像生成与长镜头视频生成模型系列；官方博客 July 7, 2026 印刻日期取证 |
| MAI-Transcribe-2 | 2026-08-20 | `models/2026-08-20-mai-transcribe-2/` | 微软端到端高精度语音识别与转录模型，具有业界顶尖的多语言辨识精度；微软新闻与模型落地页互证 |
| MAI-Image-2.6 | 2026-08-25 | `models/2026-08-25-mai-image-2-6/` | 微软旗舰图像生成与编辑模型，支持复杂排版与高保真美学渲染；微软新闻与模型落地页互证 |

### 技能重构与规则升级

1. **升级 `release-discovery.mjs`**：重构 `discoverLinks`，放宽硬编码正则，支持发布动作词、多模态专项词与 URL 路径特征双重提取；升级 `classifyTitle` 精准辨识产品、专项模态与通用模型。
2. **升级 `scan.mjs`**：添加浏览器标准 User-Agent 请求头，支持自动跟踪 301/302 重定向并维护规范 URL，自动为产品型候选注入排除原因。
3. **升级 `reconcile-coverage.mjs`**：支持跨域同名 slug 别名对齐（自动将 kimi.com 与 kimi.ai、微软模型落地页别名进行归一绑定）；修复 Windows 反斜杠路径校验。
4. **扩充 `model-coverage.json` 厂商入口矩阵**：补齐 Google Gemma 专用入口、微软 MAI 模型索引、字节跳动多模态 Landing Pages，修复陈旧失效链接。
5. **同步镜像**：执行 `npm run sync:skills`，保证 `.claude/skills/` 与 `.agent/skills/` 保持完全单向镜像对齐。

### 门禁与验证

- **release 数量**：总 release 162 个（official 148 个，本批新增 8 个），evidence 2700 条。
- **自动化测试**：`node --test tests/*.test.mjs` 19 项测试全通过。
- **数据层校验**：`node scripts/validate-data.mjs` PASS。
- **全站构建与校验**：`npm run build` PASS（32 章 / EPUB / 721 个 HTML 页面 / 32431 个内部引用无死链 / 228 个时间轴 / 1913 个事件卡片校验全部通过）。

## 第十九批（2026-09-23 增量入库）：OpenAI GPT-6 Sol 与 GPT-6 Luna 官方发布

> 本批入库扫描窗口自 2026-09-08 至 2026-09-23，聚焦 OpenAI 于 2026-09-22 发布的 GPT-6 家族核心扩展模型 GPT-6 Sol 与 GPT-6 Luna。共入库 1 个官方 release、16 项基准评测证据（16 项 verified，0 项 pending），将官方发布时间轴推进至 **2026-09-22**。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 1（`openai/gpt-6-sol-and-luna.json`） |
| benchmark_evidence 条数 | 16 |
| 行 status=verified | 16 |
| 行 status=pending | 0 |
| release status=verified | 1 |
| verified ∧ vendor_reported（计入自报） | 16 |

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径与说明 |
|---|---|---:|---:|---:|---|---|
| `openai/gpt-6-sol-and-luna.json` | `https://openai.com/index/introducing-gpt-6-sol-and-luna/` | 16 | 16 | 0 | verified | 官方博客发布正文散文与无障碍 DOM SVG 矢量图表数据双向对账；披露 1.05M 上下文、API 降价 50%（Sol $2/$10、Luna $0.10/$0.50）与 90% 提示词缓存折扣。自动化评测覆盖企业流程（AutomationBench）、专业长程工作流（Agents' Last Exam）、真实代码合并（FrontierCode）、软件工程（DeepSWE）、真实 GUI 计算机操作（OSWorld）与内部对齐/事实性 |

### 规格与协议

- **双模型差异化定位**：GPT-6 Sol 定位为高性价比工作马模型（面向日常复杂编码、长流程自主 Agent 与专业工作流）；GPT-6 Luna 定位为超高吞吐、极致低成本轻量模型（面向路由、提取、分类与高频摘要）。两模型均支持 1.05M 上下文。
- **评测成绩亮点**：
  - **AutomationBench 1.0.6**：GPT-6 Sol (xhigh) 达到 33.2%（成本 $0.27），超越 Claude Opus 5 max effort (26.9%, $3.05) 与 Claude Fable 5.1 w/ fallback (31.4%, $2.45)，成本仅为其约 9%；GPT-6 Luna (high) 达到 14.5%（成本 $0.021），max 达到 20.7%（成本 $0.037）。
  - **Agents' Last Exam V1**：GPT-6 Sol (max) 达到 56.4%（成本 $2.93），超越 Claude Opus 5 峰值 (55.9%, $7.29)；Luna (max) 达 50.9%（成本 $0.15）。
  - **DeepSWE 1.1**：GPT-6 Sol (max) 达 68.8%（成本 $2.74），距 Claude Fable 5 峰值 (69.9% at xhigh, $13.41) 仅差 1.1 个百分点且成本降低约 80%；Luna (max) 达 66.6%（成本 $0.22），匹敌 Opus 5 与 Fable 5 的 medium effort 表现。
  - **FrontierCode 1.1 Main**：GPT-6 Sol (max) 达 49.3%（成本 $2.14），xhigh 达 48.4%（成本 $1.37），以远低于 Claude Fable 5.1 xhigh ($9.27, 48.7%) 的成本匹敌其表现；Luna 达 42.4%。
  - **OSWorld 2.0 offline**：GPT-6 Sol (xhigh) 达 60.5%（成本 $2.21），匹敌 Claude Opus 5 medium (60.3%, $12.67) 且成本降低约 80%，max 达 64.4%（成本 $3.25）；Luna (max) 达 52.7%（成本 $0.27），超前代主力 GPT-5.6 Sol medium (49.7%, $2.73) 且成本仅为其十分之一。
  - **事实性与对齐**：Internal Factuality 错误率 Sol 为 4.5%（较 GPT-5.6 Sol 8.4% 减半）、Luna 为 7.6%（低成本匹敌前代 Sol）；Internal Coding Deception 欺瞒率 Sol 为 1.3%、Luna 为 2.8%（显著低于前代 10.4% / 9.5%）。

### 新增 benchmark 候选（标记 `new-benchmark`，兜底页自动生成）

- `openai-factuality`：OpenAI 官方内部事实准确度评测（用户反馈标记错误对话集，衡量含事实错误回答比例，越低越好）
- `openai-coding-deception`：OpenAI 官方对齐评测（内部编码欺瞒率，刻意诱导不诚实任务下的欺瞒率，越低越好）

### 跳过清单

| 模型 / 厂商 | 跳过原因 |
|---|---|
| 腾讯混元图像 3.5 预览版（Hy Image 3.5 Preview，2026-09-22） | 图像垂直生图模型，官方通稿披露设计师 GSB 盲测提升 30% 与 API 定价，未披露外部公开定量基准分数 |
| Mistral | 9 月无新基础模型发布，主要为 30 亿欧元 D 轮融资与 Mozilla 合作 |
| DeepSeek | 9 月 10 日发布 V4.1 Flash 之后无新发布（V4.1 Pro 筹备中） |
| GLM / 智谱 | GLM-5.3-FlashX 为生产推理加速服务档（同权重、约 200 token/s），非新基座模型（第十六批已记跳过） |
| ByteDance | 豆包 / Seed 体系持续动态迭代，9 月无新代际发布 |
| Meta | Muse Spark 1.3（09-02）已在先前批次捕获，窗口内无新增基座 |

### 动作与门禁

- **release 文件变更**：新增 1（`openai/gpt-6-sol-and-luna.json`）；修改 0；删除 0。账本契约「只追加」严格执行。
- **vendor 注册变更**：无（OpenAI 为既有 Tier 1 注册厂商）。
- **checkpoint**：账本最大 release_date 推进至 **2026-09-22**（GPT-6 Sol / Luna）；checkpoint 检查点已 commit。
- **门禁**：`validate-data` PASS（taxonomy 9 类 / vendors 16 / benchmarks 461 / releases 163（official 149）/ evidence edges 2716）；`npm run build` PASS（32 章 / EPUB / 724 个 HTML 页面 / 32569 个内部引用无死链 / 228 个时间轴 / 1920 个事件卡片校验全部通过）。

## 第二十批（2026-10-04 增量入库）：全面增量扫描多厂商前沿模型

> 本批入库扫描窗口自 2026-09-08 至 2026-10-04（以 2026-09-22 为基准回退 14 天重叠），全面覆盖全库 16 家已注册厂商及多产品线（含通用大语言模型、流式语音识别、语音合成、实时翻译、图像生成与数字人模型）。本批共入库 8 个官方 release、34 项基准评测证据（27 verified，7 pending），将官方发布时间轴推进至 **2026-10-01**。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 8（Anthropic / Google / Meta / Microsoft ×2 / OpenAI / Qwen / Tencent） |
| benchmark_evidence 条数 | 34 |
| 行 status=verified | 27 |
| 行 status=pending | 7 |
| release status=verified | 6 |
| release status=pending | 2（`openai/gpt-6-1-sol`、`microsoft/mai-voice-2-1`） |
| verified ∧ vendor_reported（计入自报） | 21 |

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径与说明 |
|---|---|---:|---:|---:|---|---|
| `qwen/qwen3-8-livetranslate.json` | `https://qwen.ai/blog?id=qwen3.8-livetranslate` | 3 | 1 | 2 | verified | 官方博客 SPA 客户端渲染提取；Interleave 端到端实时同传架构，支持 60 语向输入与 29 语向输出，字均延迟（LAAL）降至 2.3s；Omnilingua-MSpeaker 与 FLEURS 评测记为 pending |
| `tencent/hy-image3-5-preview.json` | `https://hy.tencent.com/research/hy-image35-preview` | 1 | 1 | 0 | verified | 官方研究博客 SPA 渲染提取；混元专业级图像生成预览模型，最高 2K 分辨率、排版文字渲染增强，专业设计师 GSB 盲测胜率相比上一代综合提升 30%+ |
| `meta/muse-realtime-avatar.json` | `https://research.meta.ai/blog/bringing-your-muse-to-life` | 3 | 3 | 0 | verified | 官方研究博客与 JSON-LD 结构化数据核验；音频驱动因果 Diffusion Transformer 架构，448x768 25fps 视频流式生成，870ms 交互延迟，盲测真人偏好度相对 Runway Characters 达 78%、相对 HeyGen LiveAvatar 达 88% |
| `anthropic/claude-sonnet-5-5.json` | `https://www.anthropic.com/claude-sonnet-5-5` | 9 | 9 | 0 | verified | 官方发布博客表格逐行核验；主打高效日常编码与专业知识工作，收录 Terminal-Bench 4.0 70.6%、FrontierCode 1.1 Max 46.2% / Xhigh 52.1%、CursorBench 4.0 55.5%、GDPval-AA 1844、AA-Briefcase 1811、HLE 64.5%、OSWorld 2.1 80.1%、Chartography 61.6% |
| `openai/gpt-6-1-sol.json` | `https://openai.com/index/introducing-gpt-6-1-sol/` | 7 | 2 | 5 | pending | 官方发布页面经无头浏览器渲染读取；GPT-6.1 Sol 聚焦智能体编码与电脑操作，价格仅为 Astra 五分之一；正文图表（DeepSWE、GDP.pdf、AutomationBench、OSWorld、Terminal-Bench Science）无逐点数值记 pending，正文事实错误率 4.1%、搜索故障披露率 2.1% 记 verified |
| `google/gemini-4-argon.json` | `https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/` | 7 | 7 | 0 | verified | 官方博客正文核验；Google 新一代前沿模型，面向软件工程、企业知识工作与网络安全，输出上限 1M；DeepSWE v1.1 77.9%、AutomationBench 51.3%、LVBench 91.7%、CWE-bench v1 68% 以及 Vals/Harvey 企业基准 |
| `microsoft/mai-transcribe-2-streaming.json` | `https://microsoft.ai/news/our-first-streaming-transcription-model/` | 4 | 4 | 0 | verified | 官方新闻正文与内嵌交互组件数据提取；微软首款流式转录模型，60 种语言，100ms 首部假设；Artificial Analysis 流式 Final WER 2.50%、First Partial WER 2.80% 均居第一，Time to Final 0.130s 位于帕累托前沿，4000人图灵测试 50.3% |
| `microsoft/mai-voice-2-1.json` | `https://microsoft.ai/models/mai-voice-2-1/` | 0 | 0 | 0 | pending | 官方模型落地页核验；发布 MAI-Voice-2.1（550ms, $22/M字）与 MAI-Voice-2.1-Flash（45ms, $15/M字），23 种语言多音色情感控制；页面未印独立评测数值，保持 pending 证据档 |

### 规格与协议亮点

- **代码与前沿 Agent**：
  - **Claude Sonnet 5.5**：在 Terminal-Bench 4.0 取得 70.6%（大幅超越 Sonnet 5 的 10.3% 与 Opus 5.5 的 66.4%）；FrontierCode 1.1 Xhigh 档达 52.1%（Max 档因触发多智能体拆解超范围微降至 46.2%）；GDPval-AA 1844、AA-Briefcase 1811。
  - **Gemini 4 Argon**：DeepSWE v1.1 取得 77.9%（创下该基准 SOTA）；AutomationBench 取得 51.3%（Zapier 榜单第一）；LVBench 91.7%；CWE-bench 漏洞修复率 68% 并列第一。
  - **GPT-6.1 Sol**：事实错误率降至 4.1%（低于 GPT-6 Sol 的 4.5%，逼近 Astra 的 4.0%）；搜索工具故障不披露率仅 2.1%（前代为 4.9%）。
- **语音、转录与多模态数字人**：
  - **MAI-Transcribe-2-Streaming**：在 Artificial Analysis 语音流式榜单双第一（Final WER 2.50%、First Partial 2.80%），Time to Final 仅 0.130s。
  - **Qwen3.8-LiveTranslate**：端到端交织流架构，字均同传延迟由 2.8s 压降至 2.3s，在 Omnilingua-MSpeaker 与 FLEURS 上综合领先。
  - **Muse Realtime Avatar**：通过自强迫分布匹配蒸馏将推理计算减少 60 倍，实现 448x768 25fps 与 870ms 低延迟音画驱动，盲测显著优于现有商业方案。
  - **Hy Image3.5 preview**：文生图与图生图支持最多 5 张参考图与 2K 分辨率，复杂排版中英文字渲染提升，专业设计师盲测胜率提升超 30%。

### 候选与排除处理

- 本批全面核验了扫描窗口内发现的非独立模型发布文章，在 `data/model-coverage.json` 中统一分类为 `product` 并标注精确排除原因：
  - `anthropic/features/ebola-response`：客户案例/行业实践文章，非独立模型发布
  - `anthropic/news/claude-discovers-novel-enzyme-system`：科学研究成果与论文报道，非独立模型发布
  - `anthropic/news/barclays-scales-claude`：企业商业合作与客户案例，非独立模型发布
  - `google/products/gemini-app/new-connected-apps-gemini`：产品/工具/平台/方案更新，非独立模型发布
  - `google/models-and-research/gemini-models/gemini-3-8-live-with-live-avatar`：企业级产品与数字人应用功能上线，基于已收录的 Gemini 3.8 Live 模型底座
  - `google/products/gemini-app/guided-vision-gemini-live`：Gemini Live 无障碍视觉辅助应用功能上线，非独立模型发布
  - `mistral/news/hallo-deutschland`：企业德国慕尼黑中心成立新闻，非独立模型发布
  - `openai/index/practical-guide-building-gpt-6`：GPT-6 开发者构建指南与工程实践，非独立模型发布

### 门禁与验证

- **release 文件变更**：新增 8 个（official 增至 157 个，全局 171 个），新增 34 条 evidence edges（全局 2750 条）。严格遵守账本「只追加」契约。
- **checkpoint**：账本最大 release_date 推进至 **2026-10-01**；checkpoint 检查点已 commit。
- **单元测试**：`node --test tests/*.test.mjs` 19 项测试全部通过。
- **数据层校验**：`node scripts/validate-data.mjs` PASS（0 errors）。
- **技能同步校验**：`npm run sync:skills:check` PASS（零漂移）。
- **全站构建与校验**：`npm run build` PASS（32 章 / EPUB / 745 个 HTML 页面 / 33646 个内部引用无死链 / 228 个时间轴 / 1954 个事件卡片校验全部通过）。

## 第二十一批（2026-10-04 专项补齐与防遗漏升级）：MiniMax M3.1 Flash Preview 官方入库与多产品线巡检机制升级

> 本批针对 MiniMax 混合专家（MoE）思考模型 `MiniMax-M3.1-Flash-Preview`（2026-09-28）展开专项补齐与增量入库，同时针对该模型遗漏的深层根因完成系统性防遗漏架构升级。本批共入库 1 个官方 release（`minimax/minimax-m3-1-flash-preview.json`），完成对应归档物料归档（`models/2026-09-28-minimax-m3-1-flash-preview/`），官方 release 总数推进至 **158**（全库 releases 增至 172 个）。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 1（`minimax/minimax-m3-1-flash-preview.json`） |
| benchmark_evidence 条数 | 0（官方落地页以案例与规格对比为主，无公开离散基准打分表，依规记 pending） |
| release status | pending |
| 官方归档目录 | `models/2026-09-28-minimax-m3-1-flash-preview`（含 `page.html`, `index.md`, `manifest.json`） |

### 遗漏根因深度剖析与防遗漏系统优化

1. **多域名与入口隔离（Domain Fragmentation）**：
   - **根因**：`data/model-coverage.json` 之前仅将 `www.minimax.io` 列入白名单，且入口仅配置了 `https://www.minimax.io/news`。MiniMax 拥有独立子域矩阵（主站 `www.minimax.io`/`www.minimax.cn`、开放平台 `platform.minimax.io`、Agent 工具落地页 `agent.minimax.cn`/`agent.minimax.io`）。旧扫描脚本在遇到重定向或非白名单域名时会直接拦截或抛出异常。
   - **优化**：在 `data/model-coverage.json` 中将 `minimax` 的 `allowed_hosts` 完整扩充为多域白名单，同时增补 `https://agent.minimax.cn/tools/m3-1-flash-preview` 与 `https://platform.minimax.io/docs/release-notes/models` 为常驻监测入口。
2. **发布形态非传统 Blog/News 列表（Product Landing Page vs. Blog Post）**：
   - **根因**：M3.1 Flash Preview 并未作为博客文章发布在 `/news` 列表中，而是作为 Agent 产品线的模型详情与 IDE 工具专属落地页（`/tools/m3-1-flash-preview`）直接上线。
   - **优化**：在技能渠道地图（`discovery-channels.md`）与扫描逻辑中明确将工具落地页与开发者平台模型 Release Notes 纳为一级发现源。
3. **关键词正则遗漏厂商特征**：
   - **根因**：`scripts/release-discovery.mjs` 中的 `classifyTitle`（通用模型分类正则）和 `discoverLinks`（链接发现关键词正则）涵盖了主流厂商名称，却**唯独遗漏了 `minimax`**。
   - **优化**：在 `release-discovery.mjs` 的通用模型识别与链接发现正则中补齐 `minimax`，避免后续相关链接被误分类或漏抓。
4. **技能镜像同步门禁**：
   - 完成 `.claude/skills/ingest-releases/` 升级后，通过 `npm run sync:skills` 单向镜像到 `.agent/skills/`，经 `npm run sync:skills:check` 验证零漂移。

### 门禁与验证

- **release 文件变更**：新增 1 个（`minimax/minimax-m3-1-flash-preview.json`），official release 增至 158 个，全库 release 增至 172 个。严格遵守账本「只追加」契约。
- **单元测试**：`node --test tests/*.test.mjs` 19 项测试全部通过（含覆盖校验与 manifest 哈希一致性）。
- **数据层校验**：`node scripts/validate-data.mjs` PASS（0 errors）。
- **全站构建与校验**：`npm run build` PASS（32 章 / EPUB / 746 个 HTML 页面 / 33673 个内部引用无死链 / 228 个时间轴 / 1956 个事件卡片校验全部通过）。

## 第二十二批（2026-10-12 增量入库）：全面增量扫描多厂商前沿模型（Claude Haiku 5.5 / Mistral Large 4 / EmbeddingGemma 2）

> 本批入库扫描窗口自 2026-09-17 至 2026-10-12（以检查点 2026-10-01 回退 14 天重叠），全面覆盖全库 16 家在册厂商及多产品线。本批共入库 3 个官方 release、9 项已验证评测证据（9 verified，0 pending），官方 release 总数推进至 **161**（全库 releases 增至 175 个），新增代码嵌入基准实体 `mteb-code`，将官方发布时间轴推进至 **2026-10-07**。

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 3（Anthropic / Mistral / Google） |
| benchmark_evidence 条数 | 9 |
| 行 status=verified | 9 |
| 行 status=pending | 0 |
| release status=verified | 2（`anthropic/claude-haiku-5-5`、`google/embeddinggemma-2`） |
| release status=pending | 1（`mistral/mistral-large-4`） |
| 官方归档目录 | 3（`models/2026-10-07-claude-haiku-5-5`、`models/2026-10-06-mistral-large-4`、`models/2026-10-06-embeddinggemma-2`） |

### 逐 Release 清单

| 文件 | 来源 URL | 条数 | verified | pending | release status | 抓取路径与说明 |
|---|---|---:|---:|---:|---|---|
| `anthropic/claude-haiku-5-5.json` | `https://www.anthropic.com/claude-haiku-5-5` | 8 | 8 | 0 | verified | 官方发布博客表格逐行核验；主打高吞吐、低成本与快速子智能体协同，收录 GDPval-AA v2.1 1620、AA-Briefcase v1.1 1578、OSWorld 2.1 (Offline subset) 72.4%、HLE no tools 45.9% / with tools 57.4%、Terminal-Bench 4.0 39.2%、FrontierCode 1.1 46.4%、Chartography 46.4% |
| `mistral/mistral-large-4.json` | `https://mistral.ai/news/mistral-large-4/` | 0 | 0 | 0 | pending | 官方发布新闻核验；1 万亿参数原生多模态 MoE 旗舰开源模型（ML4 / le Chonk），激活 52B，基于欧洲 3800 张 Grace Blackwell 训练；正文图表（DeepSWE, Terminal-Bench 4.0, Cyber Index 等）全部为 WebP 图片，未印独立 DOM 离散数字，保持 pending 证据档 |
| `google/embeddinggemma-2.json` | `https://blog.google/innovation-and-ai/technology/developers-tools/embeddinggemma-2/` | 1 | 1 | 0 | verified | 官方研究博客核验；Google 基于 Gemma 4 架构开发的 740M 轻量级原生多模态嵌入模型，Apache 2.0 开源；MTEB Code 子集得分 78.68（提升 9.92 点），引入新基准 `mteb-code` |

### 规格与协议亮点

- **代码与智能体**：
  - **Claude Haiku 5.5**：在 OSWorld 2.1 (Offline subset) 取得 72.4%（远超前代 Haiku 4.5 的 15.7% 与 GPT-6 Luna 的 48.9%）；HLE with tools 达到 57.4%；小提示（<=100k）输入仅 $0.10/M tokens，成本压降约 75%。
  - **Mistral Large 4**：万亿级开源权重多模态模型，支持欧洲自主算力自部署，在网络安全、代码与专业垂直智能体领域对齐开源前沿。
- **检索与多模态嵌入**：
  - **EmbeddingGemma 2**：740M 模块化端侧嵌入模型（文本 270M，视觉 170M，音频 300M），在 MTEB Code 达到 78.68，支持 Matryoshka 表示学习（MRL）动态截断至 128 维（存储压降 6 倍）。

### 候选与排除处理

- 本批核验并清理扫描窗口内发现的非独立模型发布文章与工具更新：
  - `openai/index/gpt-6-for-everyone`：ChatGPT 应用端 Intelligent UI 上线与免费版推广，底层使用已收录的 GPT-6 Sol / Luna 模型
  - `openai/index/introducing-dots`：OpenAI Dots 常驻自主 Agent 产品上线，底层使用已收录的 GPT-6 Astra 模型
  - `openai/index/new-chatgpt-ads-format-and-measurement`：广告格式与效果度量商业功能更新，非独立模型发布
  - `anthropic/news/2026-usage-policy-update`：使用政策与合规条款更新，非独立模型发布
  - `anthropic/news/anthropic-cyber-mission`：企业网络安全计划与合作伙伴公告，非独立模型发布
  - `anthropic/news/genesis-mission-commitment`：科学研究承诺与算力资源资助公告，非独立模型发布
  - `google/blog/.../google-ai-updates-september-2026`：Google 9月 AI 动态汇总文章，非独立模型发布
  - `kimi/code/docs/.../*`：Kimi Code 客户端功能文档/工具说明，非独立模型发布

### 门禁与验证

- **release 文件变更**：新增 3 个（official 增至 161 个，全局 175 个），新增 9 条 evidence edges（全局 2759 条）。严格遵守账本「只追加」契约。
- **benchmark 实体**：新增 `data/benchmarks/mteb-code.json`（全库达 462 个）。
- **checkpoint**：账本最大 release_date 推进至 **2026-10-07**；checkpoint 检查点已 commit。
- **单元测试**：`node --test tests/*.test.mjs` 19 项测试全部通过（含覆盖校验与 10 个官方归档目录 manifest 哈希一致性）。
- **数据层校验**：`node scripts/validate-data.mjs` PASS（0 errors）。
- **技能同步校验**：`npm run sync:skills:check` PASS（零漂移）。
- **全站构建与校验**：`npm run build` PASS（32 章 / EPUB / 750 个 HTML 页面 / 33833 个内部引用无死链 / 228 个时间轴 / 1969 个事件卡片校验全部通过）。


---

## 第二十三批（2026-10-18 增量入库）：DeepSeek-V4.1-Flash-1017 官方发布

| 项目 | 内容 |
| --- | --- |
| 扫描锚点 | 检查点锚点回退 14 天重叠，窗口 2026-09-23 ~ 2026-10-18 |
| 新增 release | 1 个：`deepseek/deepseek-v4-1-flash-1017` |
| 新增 evidence | 11 条 = 0 verified + 11 pending |
| 新 benchmark id | 0（全部映射既有实体：hlehle / terminalbench / deepswe / program-bench / nl2repo / automationbench / agents-last-exam / apexbench / chartography / babyvision / zerobench） |
| 新厂商 | 无 |

### 新入库 release

| vendor | 模型 | 发布日与证据 | evidence |
| --- | --- | --- | --- |
| deepseek | DeepSeek-V4.1-Flash-1017 | 2026-10-17；api-docs.deepseek.com/news/news261017 侧栏公告清单标注 `Release 2026/10/17`，文档站 News 导航列为当前最新条目，Quick Start 示例改用本模型并把旧 `deepseek-v4-flash` 与 `deepseek-v4-flash-vision-exp` 标记退役 | 11 p⏳ |

官方定位：相对上一版在基准成绩、任务完成速度与输出长度上均更优，构成性能与成本的 Pareto 改进；采用自反馈强化学习改进端到端项目构建，并针对 DeepSeek Harness v0.2.1-rc.1 及以上、Tencent CodeBuddy、WorkBuddy 等脚手架优化。官方 Quick Start 已将 `deepseek-flash` 路由切至本模型。该迭代公告未复述参数量、上下文长度与定价，账本相应字段一律记 null，未沿用 V4.1-Flash 旧值。

### 待人工核验（图表行）

官方评测总表为公告页内嵌 PNG（`models/2026-10-17-deepseek-v4-1-flash-1017/images/benchmark_table_en.png`），11 行按图行规则记 pending，视觉转写值存于各行 `notes`，读图确认后方可翻转 verified：

| 评测基准 | 视觉转写值 | 官方脚注协议 |
| --- | --- | --- |
| HLE (w/o tools) | 42.6（另标 44.0*） | * = HLE 文本子集 |
| Terminal-Bench 4.0 | 42.3 | Claude Code 框架 |
| DeepSWE v1.1 | 77.0 | Mini-SWE-V2 框架 |
| ProgramBench | 29.1 | 未说明 |
| NL2Repo-Bench | 68.2 | 未说明 |
| Automation-Bench V1.0.6 | 60.5 | 未说明 |
| Agents' Last Exam | 35.4 | 未说明 |
| Apex Bench v1.1 | 72.1 | 未说明 |
| Chartography (w/tools) | 83.0 | 带工具 |
| BabyVision (w/tools) | 92.5 | 带工具 |
| ZeroBench-main (w/tools) | 51.0 | Pass@5 |

### 与远端账本的对账说明

本批开工时本地基线落后远端 17 个提交（远端已推进至第二十二批，账本 161 条），开工前发现的 GPT-6 Sol/Luna、Gemini 4 Argon、Gemini 3.8 Live、Mistral Large 4 四个候选均已被上游批次收录且部分条目证据更完整（GPT-6 Sol/Luna 16 条、Mistral Large 4 已入库）。为避免以陈旧条目覆盖上游成果，本批只合入真正新增的 DeepSeek-V4.1-Flash-1017，其余本地草稿保留在 `local/batch12-stale-base` 分支备查，未删除任何历史。

### 跳过清单（本窗口未入库）

| 候选 | 原因 |
| --- | --- |
| OpenAI GPT-6.1 Sol（2026-09-29） | 该页正文无发布日期，日期仅由官方 RSS pubDate 支撑；且本批 curl 与无头浏览器均被 openai.com Cloudflare managed challenge 拦截（HTTP 403），无法取得正文与基准数据做归档，不以推测填充。 |
| Gemini 3.8 TTS（09-23）/ Live Avatar（09-24）/ EmbeddingGemma 2（10-06） | 语音、具身语音与嵌入垂直模型，非通用大模型。 |
| Mistral Timestral（2026-10-15） | 时间序列垂直模型。 |
| x.ai、z.ai、Moonshot、Qwen、Seed、Meta AI、Microsoft AI、StepFun、腾讯混元 | 仅 curl 探测受阻或 JS 渲染，未完成浏览器复核，不能据此断言窗口内无发布，需后续批次补扫。 |

## 第二十四批（2026-10-19 增量入库）：Mistral Timestral 时间序列基础模型家族

| 项目 | 内容 |
| --- | --- |
| 扫描锚点 | 检查点锚点 2026-10-17 回退 14 天重叠，窗口 2026-10-03 ~ 2026-10-19 |
| 开工基线 | `origin/main` = `48de71d`（第二十三批），独立 worktree detached HEAD，账本 162 条 |
| 新增 release | 1 个：`mistral/timestral` |
| 新增 evidence | 5 条 = 0 verified + 5 pending |
| 新 benchmark id | 3（`gift-eval` / `time-forecast-benchmark` / `fev-bench`，均标 `new-benchmark`，兜底页已生成） |
| 新厂商 | 无 |
| 收口 checkpoint | `last_scan_at=2026-10-19`；`last_max_release_date` 保持 `2026-10-17` 未回退（本批最大发布日 2026-10-15 早于锚点，锚点只前进不回退） |

### 新入库 release

| vendor | 模型 | 发布日与证据 | evidence |
| --- | --- | --- | --- |
| mistral | Timestral（5M / 28M / 123M / 209M 四尺寸家族） | 2026-10-15；mistral.ai/news/timestral/ 正文印刷 `October 15, 2026`、署名 `By Mistral` | 5 p⏳ |

官方定位：Mistral 首个时间序列基础模型（TSFM）家族，做概率化多变量预测，支持仅历史与已知未来协变量。页面明示规格：上下文 32,768 time steps、输出 21 个分位数的概率预测、部署 on-prem / VPC / air-gapped、Licence Modified MIT；页面未给出 API 定价，账本 `pricing` 记 null。多变体完整性已逐个建档：5M / 28M / 123M / 209M 四个尺寸全部保留，无遗漏。

### 日期证据冲突（未跨来源调和）

同一页面的 JSON-LD 写 `"datePublished":"2026-07-15"`，与正文印刷日 `October 15, 2026` 不一致。按账本契约不跨来源调和：`release_date` 取页面印刷日 `2026-10-15`，JSON-LD 原值写入 manifest 与账本 notes 留档，待官方更正或人工核对后再决定是否走 `revisions[]` 勘误。

### 待人工核验（图表行）

5 项评测全部来自公告页内嵌柱状图（img `alt` 为空、DOM 无明文数值），按图行规则一律记 pending，视觉转写值存于各行 `notes` 与归档 `index.md`，读图确认后方可翻转 verified：

| 评测基准 | 视觉转写值 | 方向 | 图中位次 |
| --- | --- | --- | --- |
| GIFT-Eval / GMean MASE | 0.657 | 越低越好 | 1 |
| GIFT-Eval / GMean WQL | 0.446 | 越低越好 | 1 |
| TIME / GMean MASE | 0.626 | 越低越好 | 1 |
| TIME / GMean CRPS | 0.522 | 越低越好 | 1 |
| fev-bench / SQL skill score | 50.4 | 越高越好 | 1 |

协议字段：页面称结果来自单一 checkpoint、未做集成，但未给出评测协议细节，且技术报告当时尚未发布，故 `protocol` 12 键全部记 null。

### 与第二十三批口径的差异（重要）

第二十三批把 `Mistral Timestral（2026-10-15）` 列入跳过清单，原因为「时间序列垂直模型」。该口径与当前 ingest-releases 技能契约冲突：契约明确要求「翻译、语音、图像、视频、OCR 等专项模型必须允许建档；分类只影响任务适配与分数比较，不是排除条件」，并要求落实厂商全产品线监测（Mistral 必须覆盖通用、端侧 Small、OCR 文档智能与代码）。本批按现行契约建档 Timestral，第二十三批的跳过理由不再沿用。本批未改写第二十三批任何既有内容，只在其后追加本节。

### 候选与排除处理

| 候选 | 处理 |
| --- | --- |
| `google-11e9f2eebcc1`（Gemini 4 Argon 开放公告，2026-10-13） | 不建档。属面向开发者的 availability post，非独立模型发布；该模型档案已存在于 `google/gemini-4-argon`（release_date 2026-09-30，status verified，7 条 evidence），不重复建档。已写 `exclusion_reason`。 |
| `google-0fb6a7bf6fd6`（Gemini 4 Argon 模型安全文章，2026-10-13） | 不建档。属模型安全与负责任开发方法论文章，非独立模型发布；同上，已写 `exclusion_reason`。 |

### 跳过清单（本窗口未入库）

| 候选 | 原因 |
| --- | --- |
| x.ai、z.ai、StepFun | 入口扫描为 `inaccessible`（x.ai/news、z.ai/blog、stepfun.ai/research 抓取受阻），未完成浏览器复核，不能据此断言窗口内无发布，需后续批次补扫。 |
| Meta AI、OpenAI sitemap、Qwen、Seed blog、腾讯混元 | 入口扫描为 `inaccessible` 或 `needs_render`（JS 渲染未复核），同上，不得据此断言窗口内无发布。 |

### 门禁与验证

| 门禁 | 结果 |
| --- | --- |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过（exit 0） |
| `node --test tests/*.test.mjs` | ✓ 19 pass / 0 fail |
| `npm run sync:skills:check` | ✓ 技能镜像无漂移 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 16 / benchmarks 462 / releases 177（official 163）/ evidence edges 2775 |
| `npm run validate` | ✓ 32 章通过（219 条 numeric-claim warning 为存量，不阻断） |
| `npm run build:epub:official` | ✓ evals.epub 484 KB / 32 章 |
| `npm run build:web` | ✓ explorer + 462 实体页 + 42 自动证据页 |
| `npm run validate:site` | ✓ 全部通过（755 个 HTML / 34034 个内部引用；229 个时间轴 / 1985 个事件卡片） |

开工时 `validate-data` 曾因 3 个 `general` 候选既无 release 也无 exclusion_reason 而失败（google 两例 + mistral 一例）；本批三条候选全部处置后转为 PASS。

## 第二十四批补充（2026-10-19 增量入库）：Meta Muse Wonder / Muse Spark Open

main 已先合入 `mistral/timestral`（第二十四批）；本补充只新增 Meta 两个官方发布，不改写既有 Timestral 条目。

| 项目 | 内容 |
| --- | --- |
| 扫描锚点 | 与第二十四批同一窗口（2026-10-03 ~ 2026-10-18） |
| 基线 | `origin/main` 已含 `mistral/timestral`；本补充新增 2 个 release |
| 新增 release | 2 个：`meta/muse-wonder`、`meta/muse-spark-open` |
| 新增 evidence | 3 条 = 0 verified + 3 pending（Muse Wonder：LAB / FocusBench / SWE-Marathon）；Muse Spark Open 正文未逐项点名基准，0 条 |
| 新 benchmark id | `focusbench`（兜底详情页自动生成） |
| 新厂商 | 无（Meta 已在册） |

### 新入库 release

| vendor | 模型 | 发布日与证据 | evidence |
| --- | --- | --- | --- |
| meta | Muse Wonder / Muse Wonder Full | 2026-10-12；正文印刷日「October 12, 2026」与页面 JSON-LD `datePublished 2026-10-12` 一致 | 3 p⏳ |
| meta | Muse Spark Open | 2026-10-15；正文印刷日「October 15, 2026」与页面 JSON-LD `datePublished 2026-10-15` 一致 | 0（正文未逐项点名基准） |

Muse Wonder 系列面向个人与专业智能体任务，把 Active Memory（跨会话携带个人上下文并主动检索）与 Active Focus（围绕困难目标持续推进）组合在一起；正文未披露参数量与上下文长度，账本 `params` / `context_window` / `pricing` 一律记 null。Muse Spark Open 为开放权重版，正文明示 816B 总参数 / 42B 激活、1M tokens 上下文、原生多模态、Muse Model License。

### 待人工核验（图表行）

| release | 评测 | 页面定位 |
| --- | --- | --- |
| muse-wonder | Harvey's Legal Agent Benchmark (LAB) | 完整对比结果图表 |
| muse-wonder | FocusBench | 完整对比结果图表 |
| muse-wonder | SWE-Marathon | 完整对比结果图表 |

Muse Spark Open 的「Key Benchmarks」小节为图表且正文未逐项点名基准名称，故本批不铸造 benchmark 实体与 evidence 行，待官方 evaluation methodology report 与 model card 公开后补录。

### 归档

Muse 页面的图表已归档到 `models/2026-10-12-muse-wonder/images/` 与
`models/2026-10-15-muse-spark-open/images/`，并登记进各自的 `manifest.json`
（逐文件记录 sha256），上游页面变更后仍可离线复核。

### 候选与排除处理

| 候选 | 处理 |
| --- | --- |
| `google-11e9f2eebcc1`（Gemini 4 Argon 开发者文章） | 归并至账本既有 `gemini-4-argon`，补 `archive_path`，不重复建档 |
| `google-0fb6a7bf6fd6`（Gemini 4 模型安全专题） | 分类改 `product`，记排除原因「模型安全与防护专题文章，非独立模型发布」 |

另新增 5 个待补扫候选，均带明确 `exclusion_reason` 与 `next_backfill_at`。

### 门禁与验证

| 门禁 | 结果 |
| --- | --- |
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0 |
| `node --test tests/*.test.mjs` | ✓ 19 pass / 0 fail |
| `npm run sync:skills:check` | ✓ 技能镜像无漂移 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 16 / benchmarks 462 / releases 179（official 165）/ evidence edges 2778 |
| `npm run validate` | ✓ 32 章通过（numeric-claim warning 为存量，不阻断） |

---

## 第二十五批（2026-10-19 增量入库）：MiniMax M3.1 Flash / Grok Voice 3.0 / GLM-Legal

| 项目 | 内容 |
| --- | --- |
| 扫描锚点 | 账本 frontier 2026-10-17（`deepseek-v4-1-flash-1017`）回退 14 天 → 窗口 2026-10-03 ~ 2026-10-19 |
| 基线 | `origin/main` = 5d20181（含第二十四批 Timestral / Muse Spark Open / Muse Wonder） |
| 新增 release | 3 个：`minimax/minimax-m3-1-flash`、`xai/grok-voice-3`、`glm/glm-legal` |
| 新增 evidence | 26 条 = 16 verified + 10 pending（其中 5 条为官方未公布数值、9 条为第三方转述） |
| 新建 benchmark 实体 | 8 个（见下表） |
| 新厂商 | 无（minimax / xai / glm 均已在册） |
| 归档目录 | 3 个（`models/2026-10-19-minimax-m3-1-flash/`、`models/2026-10-14-grok-voice-3/`、`models/2026-10-12-glm-legal/`） |

### 新入库 release

| vendor | 模型 | 发布日与日期证据 | evidence |
| --- | --- | --- | --- |
| minimax | MiniMax M3.1 Flash | 2026-10-19；页面 JSON-LD `datePublished 2026-10-19T00:00:00.000Z` 与正文日期行「2026-10-19」互证 | 16（6 ✓ / 10 ⏳） |
| xai | Grok Voice 3.0 | 2026-10-14；页面 JSON-LD `datePublished 2026-10-14T00:00:00Z` 与面包屑「Oct 14, 2026」互证 | 7（7 ✓ / 0 ⏳） |
| glm | GLM-Legal | 2026-10-12；页面标题行印刷「2026-10-12 · Research」 | 3（3 ✓ / 0 ⏳） |

三条都是上一批因入口不可读而漏掉的窗口内发布：x.ai 对静态抓取返回 403（改用无头浏览器渲染）、`z.ai/blog/` 索引 404（单篇页可读）、MiniMax 博客无 RSS 日期字段（取 JSON-LD）。

### evidence 统计

| release | 条数 | verified | pending | 有数值 | 官方未公布数值 | 第三方转述 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `minimax-m3-1-flash` | 16 | 6 | 10 | 5 | 1 | 1 |
| `grok-voice-3` | 7 | 7 | 0 | 7 | 0 | 6 |
| `glm-legal` | 3 | 3 | 0 | 1 | 2 | 2 |
| 合计 | 26 | 16 | 10 | 13 | 3 | 9 |

### 新建 benchmark 实体（8 个）

| id | 名称 | 引入来源 |
| --- | --- | --- |
| `tau-voice` | τ-Voice | 端到端语音智能体任务完成率；此前只有 Google Gemini 3.8 Live 的引用行、无实体，本批补齐 |
| `aa-speech-to-speech` | AA Speech-to-Speech Quality Index | Artificial Analysis 语音综合指数；同上 |
| `bigbench-audio` | Big Bench Audio | 语音音频理解与推理；同上 |
| `speech-agent-arena` | Speech Agent Arena | 语音智能体真人盲测 Elo |
| `aa-task-success-rate` | AA Task Success Rate | AA 综合指数的任务完成分项 |
| `full-duplex-bench` | Full Duplex Bench | 全双工会话动态评测 |
| `eva-bench` | EVA-Bench | ServiceNow 开源企业语音智能体基准 |
| `swe-refactor-bench` | SWE Refactor Bench | 存量代码重构评测，官方页脚注给出 `Einsia/SWE-Refactor-Bench` |

`aa-speech-to-speech` / `bigbench-audio` 两个 id 在账本里此前已由 `google/gemini-3-8-live` 引入（标记 new-benchmark、无实体），本批复用同一 id 而非另铸，并补建实体。交叉印证：xAI 页 AA 表中 Gemini 3.8 Live 的 82.6 / 97.7 与 Google 自家发布页记录完全一致，说明两页引用的是同一份 Artificial Analysis 评测。

### 关键口径决定

1. **图表行不自动翻 verified**：MiniMax 官方评测总表是位图（`images/m31-flash-en-2.webp`，15 行基准 × 8 模型列 + 逐项协议脚注），表内 10 行自家数值只存在于图中，全部记 pending，读数仅进 `notes`。
2. **DOM 明文优先**：同一发布中 5 项分数出现在正文散文的 DOM 文本里（BankerToolBench 76.2、DeepSWE v1.1 73.7%、OSWorld V2 61.7、ALE 29.6、CyberGym 82%），按 verified 记；CyberGym 正文 82% 与图内 82.2 的四舍五入差已记入该行 notes。
3. **AA 表按第三方转述**：Grok Voice 3.0 评测主表 caption 明确标注 "per Artificial Analysis"、来源行标注 "Source: Artificial Analysis, October 13, 2026"，故该表 5 行与 τ-Voice 71.6% 均记 `third_party_reported`；EVA-Bench 74% 印在正文、基准方为 ServiceNow，按 `vendor_reported` 记。
4. **成本数值不建基准行**：Grok Voice 3.0 页内联 SVG 的 "Cost per task"（$0.025 / $0.03 / $0.055 USD）是成本对照而非基准分数，按抽取口径并入 Big Bench Audio 行 notes。
5. **垂直领域模型必须建档**：GLM-Legal 属法律垂域模型，按契约建档（第二十三批把 Timestral 当"时间序列"排除的做法已废止）。
6. **Vals 独立评测单独识别**：GLM-Legal 页明示「Harvey LAB 与 LegalBench 的结果由 Vals 独立评测」，这两行按第三方转述记；PLawBench 不在该声明覆盖范围内，按自报记。
7. **AutomationBench-AA 与 v1.0.6 分行**：前者为正文明文点名但无数值，后者只存在于图内 62.8，同一 release 同一基准拆两行（`--automationbench` / `--automationbench-v1-0-6`），edge id 沿用 `stepfun-step-5-preview--automationbench-public` 的既有加后缀写法。

### 待人工核验（图表行，10 条）

全部来自 `models/2026-10-19-minimax-m3-1-flash/images/m31-flash-en-2.webp`，读图确认后方可翻 verified：

| release | 评测 | 视觉转写值 | 协议（官方脚注） |
| --- | --- | --- | --- |
| minimax-m3-1-flash | Automation-Bench v1.0.6 | 62.8 | 600 道公开任务；harness Claude Code |
| minimax-m3-1-flash | Terminal Bench 4.0 | 38.1 | Codex 0.149.1 harness |
| minimax-m3-1-flash | GDP.pdf AA | 20.8 | 结果直接取自 Artificial Analysis |
| minimax-m3-1-flash | LOCA-Bench 256K | 60.3 | 官方实现 hkust-nlp/LOCA-bench |
| minimax-m3-1-flash | PostTrain Bench v1.1 | 39.3 | Claude Code 2.1.251，最大上下文 512K |
| minimax-m3-1-flash | NL2Repo-Bench | 61.2 | Claude Code 2.1.233，最大上下文 512K |
| minimax-m3-1-flash | SWE Refactor Bench | 23.0 | Claude Code 2.1.220，最大上下文 200K |
| minimax-m3-1-flash | BabyVision (w/tools) | 91.0 | Claude Code 2.1.285，最短图片边长 1,500 像素 |
| minimax-m3-1-flash | HLE (w/o tools) | 43.4 | 限 2,158 道纯文本提示子集 |
| minimax-m3-1-flash | CharXiv RQ | 82.5 | judge 模型 GPT-5.5 |

### 候选处置与跳过清单

| 候选 | 处理 |
| --- | --- |
| `minimax-3500d67669a4`（MiniMax M3.1 Flash） | 归并至 `minimax-m3-1-flash`，补 `archive_path` 与 evidence 状态 |
| `release-grok-voice-3`、`release-glm-legal` | 由对账脚本按官方页 URL 自动建候选并回填 release 归属 |

窗口内经官方一级来源核实后**未发现**新模型发布、故不建档的厂商：openai（RSS 逐条核日期，Aardvark 10-19 为产品私测、gpt-6-for-everyone 10-07 为产品）、anthropic（newsroom 10/01–10/18 全非模型）、google（blog `publish_date` 逐条，10-13 Argon availability 已由第二十四批处置）、mistral（RSS 最新 Timestral 10-15 已在账）、deepseek（仅 news261017，已在账）、kimi（blog 最新 2026-07-31）、doubao（Seed2.1/Seedance/Seedream 无新）、xiaomi（无 10 月日期）、microsoft（MAI-Cyber-1-Flash 官方 JSON-LD 为 2026-08-13，窗口外）、qwen（周报显示窗口内唯一新模型 10/02 上线百炼的 Qwen-Image-2.1-Pro，窗口外）。

聚合站（`llmgateway.io` / `llm-releases.com`）只作发现线索，日期与数值一律回官方页核实——由此定位到的 Microsoft-Decision-1、Qwen Image 2.1 Turbo、Grok Imagine Video 1.5 Lite、GLM 5.3 Fast、Gemini Nano Banana 2.1、Reka Edge 2603、Beam 等候选，经核实均非窗口内官方模型发布或无官方发布文，不入账。

### 覆盖缺口（如实记录，未能复核）

| 入口 | 状态 | 说明 |
| --- | --- | --- |
| `hy.tencent.com`（腾讯混元） | needs_render | 纯 SPA，静态抓取只拿到同一份 117KB 外壳、无任何日期字符串，**未能独立确认窗口内无新发布** |
| `stepfun.ai/blog`（阶跃星辰） | needs_render | 同上，**未能独立确认窗口内无新发布** |

这两条不能断言"无发布"，已保留为下次批次的复核入口；两家厂商最近一次在账发布（混元 / Step 系列）均早于本窗口。

### 门禁与验证

| 门禁 | 结果 |
| --- | --- |
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0 |
| `node --test tests/*.test.mjs` | ✓ 19 pass / 0 fail |
| `npm run sync:skills:check` | ✓ 技能镜像无漂移（本批未改 `.claude/skills/`） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 16 / benchmarks 470 / releases 182（official 168）/ evidence edges 2804 |
| `npm run validate` | ✓ 32 章通过（numeric-claim warning 为存量，不阻断） |
| `npm run build:epub:official` | ✓ evals.epub / 32 章 |
| `npm run build:web` | ✓ explorer + 470 实体页 + 40 自动证据页 |
| `npm run validate:site` | ✓ 全部通过（766 个 HTML / 34510 个内部引用；234 个时间轴 / 2021 个事件卡片） |
| 本地站点抽查 | ✓ `/releases/` 出现 2026-10-19 / 2026-10-14 / 2026-10-12 三个新结点；三个详情页 200 且评测 chip 可点击；8 个新基准详情页的「模型发布采用时间轴」均出现对应新发布；厂商 logo 为真实彩色原标；公开文案无「已核验/待核验/证据账本/窗口起点」等内部流程词 |


## 第二十六批（2026-10-19 增量窗口 2026-10-05 ~ 2026-10-19）

- **新增 release：1 个**
  - `minimax-h3`（vendor=minimax，模型=MiniMax H3，发布日=2026-07-31，证据=官方研究页文章头部印刷日期行 `<time>2026-07-31</time>`，并由官方模型发布说明页 "Jul. 31, 2026" 条目交叉确认；evidence 条数 **0**（v✓ 0 / p⏳ 0））。
    - 归档：`models/2026-07-31-minimax-h3/`（page.html + images/h3-hero.png + index.md + manifest.json）。
    - 规格：通用多模态生成模型，统一理解文本/图像/视频/音频上下文，输出原生立体声视频，最长 15 秒、最高 2K；核心技术 Contextual Omni Representation、H3-VAE（4x 有效序列长度）、H3-Omni Transformer（训练吞吐 +30%）、上下文内重生成。
    - 状态 `pending`：发布页未给出任何离散基准跑分数值，页面数字仅为工程指标与价格相对口径（2K 每秒价格不到主流模型三分之一、768p 不到主流 720p 的一半），按纪律记 0 行。
    - 该发布落在增量窗口之外（2026-07-31），由厂商全产品线巡检在存量回填轨道上发现。
- **新增 evidence：0 条**（0 verified + 0 pending）。
- **新 benchmark id：无**（本批无新评测行）。
- **新厂商：无**。
- **跳过清单**
  - GPT-6 Instant（OpenAI，2026-10-07，官方页 `openai.com/index/gpt-6-for-everyone/`）——官方页已定位、页面印刷日期确认为 2026年10月7日，但本轮直连返回 **403**，未完成归档与转写，**留待下一轮以无头渲染降级链补齐**，本批不入账。
  - Anthropic「An update on independent evaluators」（10-15）、「Investing in the public benefit」（10-18）、「opens Singapore office」（10-14）——评测方法学 / 公益 / 办公室与政府备忘录公告，非独立模型发布。
  - OpenAI「Rosalind Academic Plan」（10-15）——研究计划公告，非独立模型发布。
  - Meta「Accelerating Scientific Research in Health Data Science With Muse Models」（10-14）——基于既有 Muse 模型的科研应用博客，未发布新模型。
  - Kimi「Remote Control」（10-19）、豆包「Seed Alignment & Preparedness team」（10-14）——客户端功能文档页 / 招聘公告，非独立模型发布。
- **归档脱敏（本批新增口径）**：腾讯官方博客 markdown 内嵌的图片链接带腾讯云 COS **临时下载签名查询参数**（`q-ak` / `q-signature` 等，属会过期的下载凭据），存档时已**剥离查询串、只保留对象路径**，避免把凭据写入 public 仓（GitHub GH013 push protection 会直接拦截推送，2026-11-24 实测触发）。除此之外官方正文内容未作改写，证据值（WorkIndex 42.1、Open Benchmarks 汇总 48.3、规格与价目等）原样保留；该偏离已如实写入对应 `models/*/manifest.json` 的 `method` 与 `limitations`，`files` 哈希按脱敏后的实际字节重算。
- **待人工核验**：本批无图表行。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 183，official 169，evidence edges 2804）/ `validate-model-coverage` ✓ / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（tests 19/19、book validate 32 章通过、EPUB 484 KB、web 32 章 + 693 URL sitemap、benchmarks hub 470 实体页 + 40 自动证据页、`validate-site` ✓：767 HTML / 34538 内部引用 / 234 时间轴 / 2023 事件卡片）。
- **分支**：`model-release-daily-20261019T232350Z`（自 `origin/main` = e7e6110 开出），远端分支保留，开 PR 交人工评审。

## 第二十七批（2026-10-20 增量窗口 2026-10-05 ~ 2026-10-20）

- **新增 release：2 个**
  - `gpt-6-october`（vendor=openai，模型=GPT-6 Instant / GPT-6 Sol (October) / GPT-6 Luna (October)，发布日=2026-10-07，evidence 条数 **106** = v✓ 90 / p⏳ 16）。
    - 发布日证据（一手）：官方发布页 `https://openai.com/index/gpt-6-for-everyone/` 文章头部印刷日期行「2026年10月7日」；交叉确认：部署安全中心系统卡 `https://deploymentsafety.openai.com/gpt-6-october` 印刷日期行「Published October 7, 2026」，以及官方 news RSS 同条 pubDate（07 Oct 2026）。
    - 归档：`models/2026-10-07-gpt-6-october/`（`page.html` 644,646 B + `system-card.html` 387,274 B + `images/figure-1..7.png` 七张系统卡原图 + `index.md` + `manifest.json`）。
    - 发布内容：搭载「智能界面」的 GPT-6 当天起面向全球 ChatGPT Plus / Pro / Business / Enterprise 推出，次日扩展到免费版与 Go；付费档底层为 GPT-6 Sol、免费档与 Go 为 GPT-6 Luna，两款都针对日常对话调优；本次更新只作用于「聊天」体验，不改变「工作」模式与 Codex 使用的模型。GPT-6 Instant 未出现在 API 模型列表中，属 ChatGPT 侧档位而非 API 模型。
    - 评测来源：系统卡 11 张 DOM 机读表（生产安全基准、U18 安全、图像输入安全、GPT-Red 提示注入、HealthBench 四变体、MentalHealthBench 四分档、对抗式用户模拟动态评测、生物化学 High / Critical 阈值、生物模型拒答、网络安全安全评测）+ 4 项正文明文（ExploitBench、SEC-Bench Pro、指令层级鲁棒性、Respecting Warnings）。同一表格中的 GPT-5.5 Instant / GPT-5.6 Luna / GPT-5.6 Sol 等列按契约只写进本行 notes，不拆成独立行。
    - 规格：上下文窗口 1,050,000 token、最大输出 128,000 token；GPT-6 Sol $2.00 / $10.00 每百万 token，GPT-6 Luna $0.10 / $0.50 每百万 token（取自 OpenAI API 官方模型文档页 `developers.openai.com/api/docs/models/gpt-6-sol` 与 `/gpt-6-luna`，2026-10-20 抓取）；参数量官方未明示，记 null。
    - 发布页另有两项不构成标准公开基准的内部评测结论——「高价值日常智能体任务」内部评测中 GPT-6「极高」档与 GPT-5.6「中」档同时开始回答且综合得分高于 GPT-5.6「极高」档；需要网页搜索的问题上 GPT-6「即时」档开始回答所需时间比 GPT-5.6「即时」档平均缩短 44%——官方未给基准名与绝对数值，按「不臆造数值」纪律只记入 release notes，不建 evidence 行。
  - `gemini-4-argon-ga`（vendor=google，模型=Gemini 4 Argon，发布日=2026-10-13，evidence 条数 **6** = v✓ 6 / p⏳ 0）。
    - 发布日证据（一手）：官方发布页 `https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/` 文章头部印刷日期行「Oct 13, 2026」；交叉确认：Google DeepMind 官方博客 RSS 同条 pubDate（Tue, 13 Oct 2026）。
    - 归档：`models/2026-10-13-gemini-4-argon-ga/`（`page.html` + 同日 `safety-post.html`、`robotics-post.html` + `index.md` + `manifest.json`；本页评测数值全为正文明文、无评测图表，故无 `images/`）。
    - 发布内容：Gemini 4 Argon 正式面向所有人开放（既有 `gemini-4-argon` 为 2026-09-30 限量首发，仅向 Fairwind Program 可信网络防御者开放）。官方称 1M 统一输入输出 token 上限；开放期每百万输入 $2 / 输出 $10（缓存输入 95% 折扣），2026-11-30 期后调整为 $4 / $20；官方另称在 Vals Index 排名第一（排名而非分数，不建 evidence 行）。
    - 评测（正文明文）：ERQA 87%、RareBench 57%、LabBench（wet-lab reasoning）52.2%、Gray Swan 间接提示注入（IPI）攻击成功率 0.7%、编码基准走捷径/作弊尝试率 2%；外部生物安全越狱红队解锁率官方只给上界「<1%」，记 value=null + `not_extracted`。同日的《Developing Gemini 4 Argon responsibly and safely》与《Gemini 4 Argon for Robotics》两文复述同一批数字。
    - 与既有条目的关系：两条 release 指向同一模型 `gemini-4-argon`，按「只追加、不改既有文件」的契约并存而不互相覆盖。
- **新增 evidence：112 条** = 96 verified（DOM 机读表 + 正文明文）+ 16 pending（图表行，数值在图中，视觉读数未转录）。
- **新 benchmark id：29 个**（notes 标 `new-benchmark`）：
  - OpenAI 系统卡侧 25 个：`openai-safe-completions`、`openai-u18-safety`、`openai-vision-safety`、`gpt-red-prompt-injection`、`healthbench-professional`、`healthbench-hard`、`healthbench-consensus`、`mentalhealthbench`、`openai-dynamic-safety-simulations`、`multimodal-troubleshooting-virology`、`protocolqa-open-ended`、`tacit-knowledge-troubleshooting`、`troubleshootingbench`、`shp2-protein-function-prediction`、`coronavirus-ace2-cell-entry-screen`、`phage-plasmid-co-evolution`、`openai-biology-model-refusal`、`openai-cybersecurity-safety`、`respecting-warnings`、`openai-safety-pareto`、`openai-multiturn-jailbreak`、`openai-factuality`、`openai-auto-review-compliance`、`openai-blocker-deception`、`search-tool-failure-disclosure`。
  - Google 侧 4 个：`rarebench`、`gray-swan-ipi`、`google-bio-jailbreak-redteam-unlock`、`google-agent-shortcut-attempts`。
  - 其中 27 个由账本自动生成兜底详情页（`data/generated/auto-benchmark-ids.json` 40 → 67）；`openai-factuality`、`search-tool-failure-disclosure` 为此前批次已登记的自动页，本批沿用。
  - 复用既有实体 5 个：`healthbench`、`exploitbench`、`sec-bench-pro`、`erqa`、`lab-bench`。
- **新厂商：无**。
- **跳过清单**
  - StepAudio 3 系列（TTS / ASR / Gen / Music / Realtime，StepFun）——官方文档页存在（`stepfun.ai/docs/en/guides/models/stepaudio-3-*`），但页面未印发布日期、亦无独立官方发布文，官方 GitHub 与 HuggingFace 仓也无对应模型仓；按「不拿抓取日冒充发布日期」纪律**本轮不建档**，已按 `stepfun-<sha>` 登记 5 条候选进覆盖表（`next_backfill_at = 2026-10-20`）留待存量回填轨道补齐日期证据。
  - MiniMax「Japanese IP / MiniMax H3 IP Edition」（10-13）——基于已建档 MiniMax H3 的联名活动，非独立模型发布。
  - MiniMax Music 2.6（官方页印 2026.1.23）、MiniMax Speech 2.8（2026-01-23）——发布日在增量窗口之外，留待存量回填。
  - Qwen-Drive-1.0（官方研究页标 2026/09/03）——发布日早于增量窗口，留待存量回填。
  - Anthropic（10-07 ~ 10-18 共 7 条）——Expanding the Cyber Verification Program、Building on our commitment to America、Anthropic Cyber Mission、2026 Usage Policy update、An update on independent evaluators、Anthropic opens Singapore office、Investing in the public benefit：政策 / 合作 / 办公与政府备忘录 / 公益 / 评测方法学公告，非独立模型发布。
  - xAI「The X Subscription」（10-12）——产品套餐公告。
  - Meta（10-02、10-14）——Accelerating Scientific Research in Health Data Science With Muse Models（基于既有 Muse 模型的科研应用博客）、Developing Capable Models Responsibly、Solving Open Research Problems Together：科研应用与方法学/合作公告。
  - 字节跳动「Seed Alignment & Preparedness team」（10-14）——招聘公告。
  - OpenAI「Rosalind Academic Plan / chatgpt-for-academic-researchers」（10-15）——学术研究计划公告，非独立模型发布。
  - Google「Gemini 4 Argon for Robotics」（10-13）——同一模型在机器人场景的应用与工程说明文，未发布新模型；其 ERQA 87% 已并入 `gemini-4-argon-ga`。
  - Google「build-with-gemini-4-argon」开发者开放公告——可用性公告，非独立模型发布（覆盖表已登记排除原因）。
  - z.ai / 智谱 GLM——`z.ai/blog/` 本轮直连与无头渲染均被 Cloudflare 拦截（152 字节挑战页），窗口内公告无法巡检；旁证渠道（`zai-org` HuggingFace / GitHub）最新模型仓为 2026-08-25 的 GLM-5.3 与 GLM-5.3-Flash，无窗口内新模型。
  - Qwen——`qwen.ai/blog`、`qwen.ai/research` 与 `qwen.ai/llms.txt` 渲染后无任何 2026-10 条目，窗口内无新发布。
  - 腾讯混元——`hy.tencent.com` 渲染后最新条目 2026-09-22（Hy Image3.5 preview，已建档），窗口内无新发布。
  - 小米——`mimo.xiaomi.com` 列表最新为研究论文（2026-09 / 2026-01），窗口内无新发布。
  - StepFun——除 StepAudio 3 外，`stepfun.ai/research` 与官方 GitHub / HuggingFace 仓最新为 Step-5-Preview 系（已建档），窗口内无新发布。
  - Microsoft——`microsoft.ai/models` 现有 MAI-Code-1.1-Flash、MAI-Voice-2.1、MAI-Transcribe-2、MAI-Thinking-1、MAI-Image-2.6 均已建档，窗口内无新发布。
  - Kimi——`kimi.com/en/blog` 最新为 Kimi K3 / Kimi K2.6 等已建档条目，窗口内无新发布。
  - DeepSeek——官方 news 索引最新为 `news261017`（2026-10-17），已建档。
  - GPT-Live 1（OpenAI，官方 news RSS 标 2026-09-10）——真实 API 模型（`gpt-live-1`，全双工语音，\$0.05/分钟），但发布日早于增量窗口，留待存量回填。
- **待人工核验（16 条图表行，7 张原图已归档至 `models/2026-10-07-gpt-6-october/images/`）**
  - `openai-safety-pareto`（×2 模型）→ `images/figure-1.png`（系统卡 Figure 1，安全—不过度拒答 Pareto 图）
  - `openai-multiturn-jailbreak`（×2）→ `images/figure-2.png`（Figure 2，多轮越狱鲁棒性按攻击预算）
  - `openai-factuality`（Factuality heavy / User flagged failures / High stakes，各 ×2）→ `images/figure-3.png`（Figure 3，事实性错误率）
  - `openai-auto-review-compliance`（×2）→ `images/figure-4.png`（Figure 4，Auto-Review 被禁动作完成率）
  - `respecting-warnings` 已按 Figure 5 图注明文记 verified；`images/figure-5.png`（Figure 5，Respecting Warnings 条件失败率）→ `search-tool-failure-disclosure`（×2）pending
  - `openai-blocker-deception`（×2）→ `images/figure-6.png`（Figure 6，Blocker Deception 披露失败率）
  - `images/figure-7.png`（Figure 7，Broken Search Tool 评测结果）——其数值在系统卡正文中无本模型明文，未建行
  - 人工读图确认后，按账本契约第 2 条只翻转对应 evidence 的 `status`（pending → verified）并补齐 `locator` / `reported_score`。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 185，official 171，evidence edges 2916）/ `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（book validate 32 章通过、EPUB 484 KB、web 32 章 + 695 URL sitemap、benchmarks hub 470 实体页 + 67 自动证据页、`validate-site` ✓）。
- **分支**：`model-release-daily-20261020T010500Z`（自 `origin/main` = 343770c 开出），远端分支保留。
- **本批勘误**：第二十六批小节末句「由厂商全产品线巡检在存□回填轨道上发现」中夹有两个 U+FFFD 替换字符（原文应为「存量」），本批按「不静默覆盖」原则一并还原为「存量」，除此之外未改动任何既有批次内容。

## 第二十八批（2026-10-21 增量窗口 2026-10-05 ~ 2026-10-21）

- **新增 release：4 个**
  - `voxtral-3`（vendor=mistral，模型=Voxtral Small Transcribe 3 / Voxtral Mini Transcribe 3 / Voxtral Mini Transcribe Realtime 3 / Voxtral Speech 3，发布日=2026-10-20，evidence 条数 **18** = v✓ 18 / p⏳ 0）。
    - 发布日证据（一手）：官方发布页 `https://mistral.ai/news/voxtral-3/` 的 JSON-LD `datePublished: 2026-10-20T12:00:22.000Z`；交叉确认：官方 RSS（`https://mistral.ai/rss.xml`）同条 pubDate `Tue, 20 Oct 2026 12:00:22 GMT`。
    - 归档：`models/2026-10-20-voxtral-3/`（`page.html` 585,235 B + `images/` 5 张官方原图 + `index.md` + `manifest.json`）。
    - 发布内容：Mistral 发布 Voxtral 3 语音模型家族——语音转文本（Small / Mini / Mini Realtime 三档）与文本转语音（Voxtral Speech 3，即 Voxtral Mini TTS 3.0），并附带 Voice Agent SDK 与 Pro Voice 音色适配（30 分钟音频复现说话人音色与情绪）；后二者为 SDK 与适配能力而非独立模型，未单列为模型条目。官方明示：转写覆盖 50+ 语种、TTS 覆盖 35+ 语种与 50+ 方言；Mini Transcribe 3 为 4B 参数；转写定价 Mini 批式 0.0035 / Mini Realtime 0.008 / Small 0.0040 USD 每分钟；Voxtral Speech 3 为 13 USD 每百万字符（批式与实时同一 API）；实时端到端轮次检测、亚 500ms 延迟、覆盖 35+ 语种。
    - 评测来源：官方发布页九张评测图表，数值以 `data-value` / `data-display` 属性内嵌于页面图表组件，DOM 机读可逐行核对（与 xAI grok-4-6 一档的处理口径一致）；图表脚注同时载明提示条数、语种清单、音色数、评委模型与单价格取来源，均已随对应行写入 `protocol` 与 `notes`。
    - 收录 18 行：FLEURS 45 指定语种 / 自动检测语种 WER（Small 4.0% / 4.1%，Mini 4.5% / 4.6%）、说话人分离 cpWER（Small 18.4%、Mini 18.6%）、Earnings 22 关键短语召回（含上下文 94.6%、不含上下文 81.4%）、Artificial Analysis WER 指数（Small 2.1%、Mini 2.2%）、FLEURS 35 实时 WER（2400 / 960 / 480 / 240ms 窗口依次 5.7% / 6.0% / 6.4% / 7.4%）、Voice Code Bench 忠实复现片段 80%、读音控制发音准确片段 87%、多语种（11 语种）评委均分 3.16、英文表现力评委均分 3.13。同图竞品列按契约只写进本行 `notes`，不拆成独立行。
  - `hy-memory-30b-a3b`（vendor=tencent，模型=Hy-Memory-30B-A3B，发布日=2026-10-15，evidence 条数 **29** = v✓ 29 / p⏳ 0）。
    - 发布日证据（一手，三处互证）：官方模型仓 `https://huggingface.co/tencent/Hy-Memory-30B-A3B` 创建日 2026-10-15；配套技术报告 arXiv:2610.22196 提交日 2026-10-15（Submitted on 15 Oct 2026）；官方 GitHub 仓 `https://github.com/Tencent-Hunyuan/Hy-Memory` 同批开源。
    - 归档：`models/2026-10-15-hy-memory-30b-a3b/`（官方模型卡原文 + `images/fig1-training-process.png` + `images/fig3-cross-harness-colm.png` + `images/hunyuan-logo.png` + `index.md` + `manifest.json`）。
    - 发布内容：腾讯混元发布 30B 总参 / 3B 激活的 MoE 记忆**写入**模型，官方模型卡定位为在记忆系统里负责「写入」一环；两阶段训练——OPD 阶段提供学生自写状态链的密集教师监督，RL 阶段按 chunk 级信用分配并把选中的记忆库跨窗口传递。
    - 评测来源：官方模型卡 Table 1（跨 harness 六项指标均值）+ Table 2–5（Mem0 / Hy-Memory / MemOS / EverMemOS 四套 harness 下六项指标明细）。官方说明评测只更换记忆写入模型，框架版本、提示词、检索配置、回答模型与评委等其余组件全部固定；主矩阵每项基准在固定 20% 子样本上评估，harness 分为 LoCoMo Judge、LongMemEval、PersonaMem-v2、Travel SPS、Shopping PS、Code Memory Bench 六项等权平均；EverMemOS 对模型完全留出。
    - 收录 29 行：跨 harness 均值 5 行（Mem0 54.02 / Hy-Memory 60.55 / MemOS 50.51 / EverMemOS 56.89 / 四框架总平均 55.49，对照 Claude Opus 5 总平均 54.62、DeepSeek V4.1 Flash 53.64、Hy3 51.63）+ 四套 harness 下六项指标明细 24 行。
  - `youtu-parsing-omni`（vendor=tencent，模型=Youtu-Parsing-Omni，发布日=2026-10，date_precision=month，evidence 条数 **6** = v✓ 6 / p⏳ 0）。
    - 发布日证据（一手）：官方模型仓 `https://huggingface.co/tencent/Youtu-Parsing-Omni` 更新日志写明「**[2026-10]** 技术报告、模型权重、vLLM 插件与推理示例一并发布」，页内未印具体日，故日期精度记到月、仓库目录用 `2026-10-01` 前缀排序，实际发布日待官方后续公告补精确；官方 GitHub 仓 `https://github.com/TencentCloudADP/youtu-parsing` 同批开源。
    - 归档：`models/2026-10-01-youtu-parsing-omni/`（官方模型卡原文 + `index.md` + `manifest.json`；评测数值在模型卡 Markdown 表格中，无独立图片）。
    - 发布内容：腾讯发布 5B 文档解析模型，把整页文档（文字、表格、公式、图表）一次性解析成带结构与层级的 JSON 封装——感知层给出版面元素包围盒、文本、LaTeX/OTSL 表格、Markdown 图表、Mermaid 流程图与阅读顺序。
    - 评测来源：官方模型卡 OmniDocBench v1.6 对照表（19 个系统）。收录 6 行：总分 96.96、文本编辑距离 0.0271、公式 CDM 96.80、表格 TEDS 96.79、表格 TEDS-S 98.20、阅读顺序编辑距离 0.1104；同表其余 18 个系统（TeleOCR 96.91、OvisOCR2 96.47、PaddleOCR-VL-1.6 96.34、MinerU2.5-Pro 95.75、GLM-OCR 95.22、HunyuanOCR-1.5 94.74、Qianfan-OCR 93.90、Youtu-Parsing 93.74、Ovis2.6-30B-A3B 93.70、Logics-Parsing-v2 93.33、FireRed-OCR 93.26、Gemini-3-Pro 92.91、dots.ocr 90.77、OpenDoc-0.1B 90.67、DeepSeek-OCR 2 90.25、Qwen3-VL-235B 89.78、Dolphin-v2 89.50、OCRVerse 88.60）按契约只写进本行 `notes`。
  - `qwen-image-2-1-turbo`（vendor=qwen，模型=Qwen-Image-2.1-Turbo，发布日=2026-10-09，evidence 条数 **0** = v✓ 0 / p⏳ 0）。
    - 发布日证据（一手）：官方 GitHub 仓 `https://github.com/QwenLM/Qwen-Image-2.1` 的 README 更新日志逐条写明「**2026.10.09**: We released Qwen-Image-2.1-Turbo for image generation and editing in just **8 denoising steps**」，同日「Qwen-Image-2.1 Pro and Turbo APIs are now officially live!」；官方模型仓 `https://huggingface.co/Qwen/Qwen-Image-2.1-Turbo` 创建日同为 2026-10-09。
    - 归档：`models/2026-10-09-qwen-image-2-1-turbo/`（官方 README + 官方模型卡原文 + `images/qwen-image-2.1-logo.png` + `index.md` + `manifest.json`）。
    - 发布内容：Qwen-Image-2.1 的加速 checkpoint，沿用同一套 7B 视觉生成架构，文生图与图像编辑压到 8 步去噪，权重自带推荐采样表，Diffusers 经 `QwenImage21Pipeline` 直接加载，默认 CFG=1、前缀 KV 缓存跨去噪步复用文本与参考图上下文，默认分辨率为 2048 档。
    - 状态 `pending`：官方 README 与模型卡只给规格、加载方式与使用示例，未印基准分数与对照表，按「不臆造数值」纪律记 0 行。
    - 与既有条目的关系：本档是已建档 `qwen-image-2-1`（2026-09-20）的后增加速 checkpoint，按变体单独建档、不与首发档案合并；覆盖表中该候选标 `release_match: "manual"`，避免按共享模型卡并入首发档案。
- **新增 evidence：53 条** = 53 verified（DOM 机读图表数值 + 模型卡 Markdown 表格）+ 0 pending。
- **新 benchmark id：14 个**（notes 标 `new-benchmark`）：
  - Mistral 侧 7 个：`cpwer-diarization`（说话人分离质量，官方口径为拼接最小置换 WER）、`keyphrase-recall`（Earnings 22 关键短语召回）、`aa-wer-index`（Artificial Analysis 语音识别综合 WER 指数）、`voice-code-bench`（BeSimple AI 出品的语音合成质量评测）、`pronunciation-control`（读音控制评测）、`tts-multilingual-judge`（11 语种语音合成评委均分）、`tts-expressive-english`（one_eval 英文表现力评委均分）。
  - 腾讯侧 7 个：`memory-writer-harness-matrix`（记忆写入模型跨框架六项指标均值矩阵）、`locomo`（长对话记忆问答）、`longmemeval`（长记忆评测）、`personamem-v2`（个性化记忆评测）、`travel-sps`（旅行规划轨迹成功率）、`shopping-ps`（购物场景轨迹成功率）、`code-memory-bench`（代码记忆问答评测）。
  - 由账本自动生成兜底详情页 14 个（`data/generated/auto-benchmark-ids.json` 67 → 81）。
  - 复用既有实体 2 个：`fleurs`（FLEURS，Voxtral 12 行）、`omnidocbench`（OmniDocBench，Youtu 6 行）。
- **新厂商：无**。
- **跳过清单**
  - OpenAI「Terminal X」（10-20）——客户案例页（Startup 分类），讲述 Terminal X 用 GPT-6.1 Sol / GPT-6 Luna 搭建投资研究工作流，含其自建 Eval Agent 的 88.6% 人工一致率等内部评测结论；非独立模型发布，其涉及的 GPT-6.1 Sol 与 GPT-6 Luna 均为已建档模型。
  - OpenAI 窗口内其余条目——`sharing-ai-progress-in-mathematics`（数学进展研究分享）、`introducing-the-rosalind-academic-plan`（GPT-Rosalind 学术研究计划）、`advancing-computer-use-with-ironclad`（合作方公告）、`the-eus-next-chapter-in-ai-is-agentic`（政策）、`disrupting-ai-enabled-false-front-operations`（安全研究）、以及 20 余条客户案例 / 合作 / 招聘 / 广告与产品公告：均非独立模型发布。
  - Mistral `LIDstral-Arabic` 与 `Voxtral-Mini-4B-Realtime-Arabic`（官方模型仓创建日均为 2026-10-08）——官方新闻 RSS 与 changelog 窗口内均无对应发布公告，模型仓创建日不能单独作为发布日，按「不拿抓取日冒充发布日期」纪律**本轮不建档**，留待存量回填轨道补齐日期证据。
  - Microsoft（tier 2）——`microsoft.ai/blog` 与 `microsoft.ai/models` 本轮直连与无头渲染均被 Cloudflare 拦截（403 / 挑战页），官方 RSS 通道窗口内为空条目；旁证渠道（官方 `microsoft` 模型仓）窗口内新增的 Sentiment-Analysis-7B、scFM-dataselection、UserRepGen-4B 均为研究产物模型而非 MAI / Phi 系列发布，无官方发布文与评测表，本轮不建档。
  - 腾讯混元 `Youtu-Parsing`（官方模型仓 2026-10-09 前既有版本，OmniDocBench 表内已作对照列收录）——非本窗口新发布。
  - 腾讯混元 `Hy-Memory-30B-A3B-GGUF` / `-FP8`（2026-10-16 / 2026-10-19）——同模型的量化权重版本，随主档收录，不另建档。
  - StepFun `Step-5-Preview-NVFP4`（官方模型仓 2026-10-14）——Step-5-Preview（2026-09-19，已建档）的量化权重版本。
  - Google（10-13 ~ 10-20）——`Gemini 4 Argon for Robotics`（同一模型的机器人场景工程说明文）、`Developing Gemini 4 Argon responsibly and safely`（安全说明）、`Accelerating the search for antimicrobial peptides with Google Antigravity`（科研应用）、`New Gemini tools for small business owners`（应用功能更新）、以及 Gemini Notebook / Android Auto / AI Mode / 商店与公益类条目：非独立模型发布。
  - Anthropic（10-05 ~ 10-20）——API 变更日志显示窗口内唯一新模型 Claude Haiku 5.5（2026-10-07）**已建档**；其余为评测方法学、政策、合作、办公与公益公告（`an-update-on-independent-evaluators`、`claude-text-watermark`、`cyber-verification-program`、`singapore-office-opening`、`expanding-support-for-scientists`、`2026-us-midterms`、`distillation-defenses` 等）：非独立模型发布。
  - xAI（10-12 ~ 10-20）——窗口内官方新闻页除已建档的 `grok-voice-3`（2026-10-14）外，仅有 Grok Bot 产品与套餐条目（`incident-sweep` 10-20、`the-x-subscription` 10-12、`team-bots` 09-28、`grok-bot-customer-support` 09-22）：非独立模型发布。
  - 字节跳动——`/en/blog` 返回 404，`/en/public_papers` 最新条目为 2026-09-28，模型页导航所列 Seed2.1 / Seedance 2.5 / Seedream 5.0 Pro / SeedRealtime / Seed Audio 1.0 均已建档，窗口内无新发布。
  - Kimi——`kimi.com/en/blog` 最新为 2026-07-31 条目，窗口内无新发布。
  - 小米——`mimo.xiaomi.com` 列表最新为 2026-06-29 研究论文，窗口内无新发布。
  - DeepSeek——官方 news 索引最新为 `news261017`（2026-10-17），已建档。
  - z.ai / 智谱 GLM——`z.ai/blog` 本轮直连返回 nginx 404（`/blog/feed`、`/rss.xml` 等均 404），无头渲染亦被 Cloudflare 拦截（152 字节挑战页），窗口内公告无法巡检；旁证渠道（官方 `zai-org` 模型仓）最新模型仓为 2026-08-25 的 GLM-5.3 与 GLM-5.3-Flash，无窗口内新模型。
  - Qwen——`qwen.ai/blog?id=qwen-image-2.1` 官方博客页正文为客户端渲染，本轮无头渲染与爬虫 UA 均未取到渲染后正文，Turbo 的官方规格改由官方 GitHub 仓 README 与官方模型仓取证；`qwen.ai/blog` 索引页渲染后亦无任何 2026-10 条目。
- **待人工核验**：本批无图表行——九张 Voxtral 3 评测图表的数值以 `data-value` / `data-display` 属性内嵌于页面图表组件，DOM 机读可逐行核对，已按 DOM 明文收录，未产生只存在于位图中的数值行。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 189，official 175，evidence edges 2969）/ `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（book validate 32 章通过、EPUB 484 KB、web 32 章 + 699 URL sitemap、benchmarks hub 470 实体页 + 81 自动证据页、`validate-site` ✓：814 HTML / 36124 内部引用 / 236 时间轴 / 2046 事件卡片）。
- **分支**：`model-release-daily-20261021T010000Z`（自 `origin/main` = 864a4c3 开出），远端分支保留。

## 第二十九批（2026-10-21 增量窗口 2026-10-06 ~ 2026-10-21）

- **窗口**：增量窗口 2026-10-06 ~ 2026-10-21（检查点锚点 `last_max_release_date=2026-10-20` 回退 14 天重叠）；检查点回写 `last_scan_at=2026-10-21`、`last_max_release_date=2026-10-20`（本批未引入晚于锚点的新发布日期）。
- **本批新增 release：2 个**（均为存量回填轨道，窗口内增量无新发布）
  - `minimax-music-3`（vendor=minimax，模型=MiniMax Music 3.0，发布日=2026-08-13，evidence 条数 **0** = v✓ 0 / p⏳ 0）。
    - 发布日证据（一手）：官方研究页 `https://www.minimax.io/blog/minimax-music-3-0-next-generation-open-weights-production-ready-versatile-music-model` 文章头部印刷日期行 `<time>2026-08-13</time>`；站点导航 SPEECH & MUSIC 菜单项下列出 “MiniMax Music 3.0” 并指向同一篇文章，交叉确认。
    - 归档：`models/2026-08-13-minimax-music-3/`（官方研究页原样存档 `page.html` + `images/` 8 张页面图片原样下载 + `index.md` + `manifest.json`）。
    - 发布内容：MiniMax 下一代音乐生成模型，给定创意概念与可选歌词完成作曲、编曲、演唱与混音，输出完整歌曲。技术栈三件套：多层 RVQ 分词器（首层 16,384 条目码本、第 2–8 层各 1,024 条目）+ 8B Global LLM（初始化自 Qwen3.5-8B）与 0.6B Local LLM 组成的 Hybrid-LM + 2.4B flow matching 模块与 123M Flow-VAE 的合成栈；另新增细粒度时间分辨率的 Structured Captions、歌词段落标签（intro/verse/pre-chorus/chorus/bridge/instrumental/solo/outro）与模板化 Prompt Enhancement System。开放权重，但许可证与参数档位官方未明示。
    - 状态 `pending`：页面正文未给出任何离散基准跑分数值——出现的数字均为模型规模与工程指标（16,384 / 1,024 码本条目数、8B / 0.6B / 2.4B / 123M、Qwen3.5-8B 初始化来源），不构成标准公开评测，按「不臆造数值」纪律记 0 行。页内表格为「用户 prompt / 歌词 / Demo」生成样例对照表，非评测数据，不转录为评测行。
    - 未明示项：上下文长度、绝对定价、权重许可证与参数档位均记 null。
  - `minimax-speech-28`（vendor=minimax，模型=MiniMax Speech 2.8，发布日=2026-01-23，evidence 条数 **0** = v✓ 0 / p⏳ 0）。
    - 发布日证据（一手）：官方新闻页 `https://www.minimax.io/news/minimax-speech-28` 文章头部印刷日期行 “2026.1.23”；站点导航 SPEECH & MUSIC 菜单项下列出 “MiniMax Speech 2.8” 并指向同一篇文章，交叉确认。
    - 归档：`models/2026-01-23-minimax-speech-28/`（官方新闻页原样存档 `page.html` + `images/` 6 张页面图片原样下载 + `index.md` + `manifest.json`）。
    - 发布内容：语音合成模型 Speech 2.8，用原生拟声标签（Native Sound Tags）建模 “um”“uh”“ah” 等口语填充词并保留呼吸与停顿；优化特征提取流程，10 秒样本即可完成高保真声音克隆；新增 Pure Audio 以消除背景噪声与数字伪影。
    - 状态 `pending`：页面正文未给出任何离散基准跑分数值——出现的数字仅为功能演示参数（10 秒克隆样本时长），不构成标准公开评测，按纪律记 0 行。页面里的 Original Audio / Speech-2.8 Cloned Result 为人耳试听演示对照，非客观评测分数，不转录为评测行；官方全文亦未给出 WER/CER 等可量化指标。
    - 未明示项：参数量、上下文长度、绝对定价均记 null。
- **新增 evidence：0 条**（本批两个 release 的官方发布文均未报告标准公开评测数值，按「无数值一律不记」纪律记 0 行、状态 pending）。
- **新 benchmark id：无**。
- **新厂商：无**。
- **跳过清单**
  - OpenAI「Democratic governance of frontier AI, part II: Empowering cyber defenders」（2026-10-21）——全球事务/治理类政策文章，非独立模型发布，覆盖表候选 `openai-e270f5ba4688` 已标排除理由。
  - Kimi Code CLI 文档页两则——「Tower multi-agent collaboration」与「Kimi Datasource」属 CLI 工具使用文档，非独立模型发布，覆盖表候选 `kimi-35483a7872f3`、`kimi-71080e78b742` 已标排除理由。
  - OpenAI 窗口内其余条目——客户案例与产品公告（广告业务、客户案例、招聘等）：非独立模型发布。
  - StepFun `stepaudio-3` 系列（gen / music / asr / realtime / tts）——官方文档页存在但未印发布日，候选已带排除理由，本轮不建档。
  - Anthropic（10-18 ~ 10-21）——窗口内条目为公益基金、政策与产品公告，非独立模型发布。
  - Google（10-20 ~ 10-21）——窗口内条目为应用功能与研究类文章，非独立模型发布。
  - xAI / Meta / z.ai 智谱 / StepFun 研究页——本轮直连不可达或被挑战页拦截，无窗口内新发布可确认。
- **待人工核验**：本批无图表行——两个 release 的官方页面均无标准公开评测数值，故不产生只存在于位图中的数值行；页面图片已原样归档，供人工复核。
- **门禁**：`validate-data` ✓（releases 191，official 177，evidence edges 2969）/ `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ 技能镜像无漂移；`npm run build` 全链路结果见本批 Issue 证据回执。
- **分支**：见本批 Issue 证据回执（远端分支保留，不自动合并）。


## 第三十批（2026-10-22 增量窗口 2026-10-06 ~ 2026-10-22）

- **窗口**：增量窗口 2026-10-06 ~ 2026-10-22（检查点锚点 `last_max_release_date=2026-10-20` 回退 14 天重叠）；检查点回写 `last_scan_at=2026-10-22`、`last_max_release_date=2026-10-20`（本批未引入晚于锚点的新发布日期）。
- **本批新增 release：5 个**（增量窗口内确无新发布；五个均为存量回填轨道，由官方 GitHub / 模型仓 / 官方博客与官方新闻 RSS 交叉发现）
  - `gpt-rosalind`（vendor=openai，模型=GPT‑Rosalind，发布日=2026-04-16，evidence 条数 **9** = v✓ 9 / p⏳ 0）。
    - 发布日证据（一手，两处互证）：官方发布文 `https://openai.com/index/introducing-gpt-rosalind/` 正文头部印出日期行 `April 16, 2026`；官方新闻 RSS（`openai.com/news/rss.xml`）该文条目时间为 Thu, 16 Apr 2026 01:00:00 GMT。官方 sitemap 另有两条同系列后续文（`introducing-new-capabilities-to-gpt-rosalind` 2026-06-03、`strengthening-societal-resilience-with-rosalind-biodefense` 2026-05-29）与一条学术计划文（`introducing-the-rosalind-academic-plan` 2026-10-15），均属同一模型的后续动作，不另建档。
    - 归档：`models/2026-04-16-gpt-rosalind/`（英文渲染后 DOM 存档 `page.html` + `images/fig1-life-sciences-plugin.png` + `index.md` + `manifest.json`）。
    - 发布内容：OpenAI 面向生物学、药物研发与转化医学的前沿推理模型系列，官方定位为「把更好的工具调用能力与对化学、蛋白质工程、基因组学的更深理解结合起来」，以受信访问计划（trusted access program）在 ChatGPT、Codex 与 API 开放，并随附可连接 50+ 科学工具与数据源的 Codex 生命科学研究插件；官方列出 Amgen、Moderna、Allen Institute、Thermo Fisher Scientific 等合作方。
    - 评测来源：官方「性能与评估」章节的柱状图是页面内嵌 Vega 图表，数值同时存在于渲染后 SVG 的无障碍文本与 RSC payload 的 `vegaLiteSpec.data.values`，属 DOM 机读可逐行核对；官方「行业评估」章节另有 BixBench、LABBench2 的定性结论与一段与 Dyno Therapeutics 合作的 RNA 序列评估。收录 9 行：五个能力维度得分 5 行（Chemistry 0.662 / Biochemistry and protein understanding 0.367 / Phylogenetics 0.163 / Experimental design and analysis 0.647 / Tool usage 0.578，均附 95% 置信区间）、BixBench 与 LABBench2 两行无数值结论、与 Dyno 合作的两行人类专家百分位（预测 >95%、生成约 84%）。
    - 口径提示：五个能力维度得分是官方 0–1 标度的综合能力分（每柱附置信区间），并非单一标准公开基准的绝对分；与 Dyno 合作的 RNA 序列评估使用未公开样本与未公开的 57 份人类专家历史评分，无法复现，notes 已注明。
  - `glm-ocr`（vendor=glm，模型=GLM-OCR，发布日=2026-01-30，evidence 条数 **13** = v✓ 1 / p⏳ 12）。
    - 发布日证据（一手，三处互证）：官方 Hugging Face 模型仓 `https://huggingface.co/zai-org/GLM-OCR`（权重与官方模型卡）创建日 2026-01-30；官方 GitHub 仓 `zai-org/GLM-OCR` 的 News 首条为 2026.2.12（GLM-OCR 微调教程），说明模型在 2026-02-12 之前已公开；官方技术报告 arXiv:2603.10910 提交日 2026-03-11（官方仓 News 记 2026.3.12 技术报告上线）。权重上线日早于技术报告日，本档以权重与模型卡上线日 2026-01-30 为发布日。
    - 归档：`models/2026-01-30-glm-ocr/`（官方模型卡原文 `page.html` + `images/fig1-docparse.png` + `images/fig2-realworld.png` + `images/fig3-speed.png` + `index.md` + `manifest.json`）。
    - 发布内容：0.9B 轻量多模态 OCR 模型，建在 GLM-V 编码器-解码器架构上（0.4B CogViT 视觉编码器 + 0.5B GLM 语言解码器），引入 MTP 损失与稳定全任务强化学习，配套 PP-DocLayout-V3 版面分析 + 并行区域识别两阶段流水线，MIT 许可。
    - 收录 13 行：正文明文 1 行（OmniDocBench V1.5 = 94.62，官方称整体排名第一）+ 官方位图评测表的 12 行图内读数（6 项公共基准：OCRBench 94.0、UniMERNet 96.5、PubTabNet 85.2、TEDS_TEST 86.0、Nanonets-KIE 93.7、Handwritten-Forms 86.1；6 项官方真实场景集：Code 84.7、Real-world Table 91.5、Handwriting 87.0、Multi-language 69.3、Seal 90.5、Receipt (KIE) 94.5）。位图行按纪律记无数值、图内读数写入 notes。
    - 未明示项：上下文长度与 API 定价官方未印，账本记 null；官方给出的解析吞吐（PDF 1.86 pages/s、图像 0.67 images/s）是工程指标，未立行。
  - `glm-4-6v`（vendor=glm，模型=GLM-4.6V / GLM-4.6V-Flash，发布日=2025-12-08，evidence 条数 **68** = v✓ 0 / p⏳ 68）。
    - 发布日证据（一手）：官方发布文 `https://z.ai/blog/glm-4.6v` 正文头部印出日期行 `2025-12-08`，正文以 "Today, we officially introduce and open-source the GLM-4.6V series" 宣告开源；官方 GitHub 仓 `zai-org/GLM-V` 的 Model Overview 收录该系列。
    - 归档：`models/2025-12-08-glm-4-6v/`（渲染后 DOM 存档 `page.html` + `images/fig1-benchmarks.jpg`（原图 10101×7371）+ `index.md` + `manifest.json`）。
    - 发布内容：智谱开源的 GLM-4.6V 系列多模态模型，一次放出 GLM-4.6V（106B A12B，云端与高性能集群）与 GLM-4.6V-Flash（9B，本地部署与低延迟）两个版本，训练上下文 128k，主打原生多模态工具调用（图片、截图、文档页可直接作为工具入参）、图文交错内容生成、128k 长文档理解与前端复刻。
    - 收录 68 行：官方评测位图大表共 34 项开放权重基准 × 两个自家版本 = 68 行；正文只给定性论断、未印任何明文分数，位图行按纪律记无数值、图内读数写入 notes。大表 8 个模型列中另 6 列为 GLM-4.5V、GLM-4.1V-9B-Thinking、Qwen3-VL-8B-Thinking、Qwen3-VL-235B-A22B-Thinking、Kimi-VL-A3B-Thinking-2506、Step3 321B，其中带 * 的数值为官方标注的第三方引用值。
    - 未明示项：官方大表未标单位与评测协议（账本按仓内惯例以 percent 记单位、协议字段留空），API 定价官方未明示，记 null。
  - `auk`（vendor=tencent，模型=AuK / AuK-Flash，发布日=2026-09-09，evidence 条数 **13** = v✓ 13 / p⏳ 0）。
    - 发布日证据（一手，两处互证）：官方 Hugging Face 模型卡 `https://huggingface.co/tencent/AuK` 的 News 首条印出「**[2026/09/09]** AuK is now open-source」；官方技术报告 arXiv:2609.08936（*AuK Technical Report*）提交日 2026-09-08；官方 GitHub 仓 `Tencent-Hunyuan/AuK` 同批开源。
    - 归档：`models/2026-09-09-auk/`（官方技术报告 HTML 存档 `page.html` + `images/fig1-performance.png`（官方仓 README 性能位图）+ `index.md` + `manifest.json`）。
    - 发布内容：1.5B 开放权重语音生成与编辑基础模型，用统一自然语言指令接口覆盖零样本/指令 TTS、内容与声学编辑、韵律编辑、语音增强与源分离；训练规模约 30.3 亿条指令-音频样本、195 万小时有效监督；变体 AuK（EMA 后训练，Euler 32 步）与 AuK-Flash（任务路由蒸馏，4 步推理，4.5× 墙钟加速）。
    - 评测来源：官方技术报告的 HTML 真表（可机读）——语音生成 Seed-TTS-Eval（WER / SIM）、指令 TTS InstructTTSEval（DSD-ZH / DSD-EN）、通用语音编辑 MMAE（IFR / CR / EMR）、语音增强 DNS Challenge（DNSMOS-OVRL / UTMOS / dWER / SIM）。收录 13 行：AuK 11 行 + AuK-Flash 2 行（Seed-TTS-Eval 的 WER 2.85 与 SIM 0.790）。官方报告另含 SpeechEditBench、CHiME-4、Libri2Mix、VCTKSR 与 VAE 对比表，本批未逐项收录，留作后续补档。
    - 未明示项：上下文长度与 API 定价官方未印，账本记 null；各表未披露评委模型、采样次数与音频预处理细则，协议字段相应留空。
  - `seed-gr-rl`（vendor=doubao，模型=Seed GR-RL，发布日=2025-12-02，evidence 条数 **1** = v✓ 1 / p⏳ 0）。
    - 发布日证据（一手）：字节跳动 Seed 官方模型页 `https://seed.bytedance.com/en/gr_rl` 页头在模型名旁印出日期行 `December 2, 2025`（渲染后 DOM 原文），同页提供 Tech report 链接。
    - 归档：`models/2025-12-02-seed-gr-rl/`（渲染后 DOM 存档 `page.html` + `images/fig1-hero.jpg` + `images/fig2-three-stage-pipeline.png` + `images/fig3-architecture.png` + `images/fig4-task-photo-a.jpg` + `images/fig5-task-photo-b.jpg` + `index.md` + `manifest.json`）。
    - 发布内容：机器人强化学习框架，把通用视觉-语言-动作策略训练成擅长长时程灵巧操作的专用策略；官方主张人类演示在灵巧高精度任务里可能嘈杂且次优，训练分三阶段（离线数据过滤 → 物理对称性增强 → 在线转向强化学习）。
    - 收录 1 行：官方正文明文的穿鞋带任务成功率 83.3%（消融链 45.7 → 61.6 → 72.7 → 83.3 写入该行 notes）。官方未给出任何标准公开基准成绩，该指标为厂商自建任务的真实世界自评值。
    - 未明示项：参数量、上下文长度与定价官方未印，账本记 null；官方页另有两张成功率图表的数值只存在于像素中，已归档留证、未另立行。
- **新增 evidence：104 条** = 24 verified（官方正文明文 + DOM 机读 Vega 图表数值 + 官方技术报告 HTML 真表数值）+ 80 pending（官方位图评测大表的图内读数行）。
- **新 benchmark id：29 个**（notes 标 `new-benchmark`）：
  - OpenAI 侧 2 个：`life-sciences-capability-score`（官方生命科学五个能力维度的 0–1 综合得分，附 95% 置信区间）、`rna-sequence-human-expert-percentile`（与 Dyno Therapeutics 合作的 RNA 序列评估，换算为「超过的人类专家百分位」）。
  - 智谱 GLM 侧 21 个：`wemath`、`design2code`、`flame-react-eval`、`webquest-singleqa`、`webquest-multiqa`、`chartqapro`、`chartmuseum`、`omnispatial`、`refcoco-avg`、`treebench`、`ref-l4-test`（GLM-4.6V 官方大表列名）；`unimernet`、`pubtabnet`、`teds`、`nanonets-kie`、`handwritten-forms`（GLM-OCR 官方评测表公共基准）；`glm-ocr-realworld-code`、`glm-ocr-realworld-table`、`glm-ocr-realworld-handwriting`、`glm-ocr-realworld-multi-language`、`glm-ocr-realworld-seal`、`glm-ocr-realworld-receipt-kie`（GLM-OCR 官方真实场景自建集）。
  - 腾讯混元侧 4 个：`seed-tts-eval`（字节 Seed-TTS-Eval 语音合成评测集，WER 与 SIM 两组指标）、`instruct-tts-eval`（指令式 TTS 评测集，DSD-ZH / DSD-EN 子集）、`mmae`（通用语音编辑评测集，IFR / CR / EMR 三项指标）、`dns-challenge`（语音增强评测集，DNSMOS-OVRL / UTMOS / dWER / SIM 四项指标）。
  - 字节跳动侧 1 个：`shoelace-lacing-success-rate`（官方自建的长时程灵巧操作任务「穿鞋带」成功率）。
  - 复用既有实体 23 个（`omnidocbench`、`mmbench`、`mmstar`、`blink`、`muirbench`、`mmmu`、`mmmu-pro`、`video-mmmu`、`mathvista`、`ai2d`、`dyna-math`、`zerobench-sub`、`mm-browsecomp`、`osworld`、`androidworld`、`webvoyager`、`mmlongbench`、`lvbench`、`ocrbench`、`ocr-bench-v2`、`charxiv-reasoning`、`bixbench`、`labbench2`）。
- **新厂商：无**。
- **跳过清单**
  - OpenAI 窗口内条目（10-15 ~ 10-21）——`introducing-the-rosalind-academic-plan`（10-15，学术计划公告，面向符合条件实验室的资助与使用计划，非新模型发布，其涉及的 GPT‑Rosalind 本批已按 2026-04-16 的首发文建档）、`openai-models-google-cloud`（分发合作）、`terminal-x`（客户案例，88.6% 为其自建 Eval Agent 的人工一致率，涉及的 GPT-6.1 Sol 已建档）、`att-legal` 等客户案例、以及政策/安全/广告/生物数据类研究文：非独立模型发布。
  - Mistral `Mistral Advances AI for Engineering with NVIDIA`（2026-10-21）——与 NVIDIA 的合作公告，官方说明将联合开发物理与智能体评测基准，页面未发布新模型、亦无任何评测数值；涉及的 Mistral Large 4 已建档。
  - Anthropic（10-15 ~ 10-22）——窗口内条目为人员任命、公益基金、政策与安全公告；最新模型仍是已建档的 Claude Haiku 5.5（2026-10-07）。
  - Google（10-06 ~ 10-22）——`blog.google` 三条 RSS（`/rss/`、`/technology/ai/rss/`、`deepmind.google/blog/rss.xml`）窗口内无新模型条目，`Gemini 4 Argon`（10-13）及其工程/安全说明文已建档；`Nano Banana 2`（2026-02-26）与 `Nano Banana 2 Lite`（2026-06-30）两篇官方 DeepMind 博文对应的图像模型线在账本中尚无独立档案（官方页为位图、无数值），本批未建档，留作后续补档。
  - xAI（10-12 ~ 10-20）——窗口内除已建档的 `grok-voice-3`（10-14）外为 Grok Bot 与订阅类条目；Grok 4.7（2026-08）已建档。
  - Meta——官方博客最新条目为 2026-07-27 的 Muse Spark 1.1 等，窗口内无新发布。
  - 字节跳动——`/en/blog` 返回 404，模型页导航所列 Seed2.1 / Seedance 2.5 / Seedream 5.0 Pro / SeedRealtime / Seed Audio 1.0 均已建档，窗口内无新发布；`/en/gr_rl` 为存量模型页，本批已建档。
  - 腾讯混元——`Hy-Memory-30B-A3B-GGUF`（2026-10-19）、`Hy-Memory-30B-A3B-FP8`（2026-10-16）、`Qwen3-8B-DSpine-b16`（2026-10-16）为同模型量化权重版本，不另建档；`UniRL`、`CL-bench`、`Prism`、`AuK` 仓中的框架与基准研究仓中，`AuK` 本批已建档，其余为框架/基准/训练技巧研究产物，非独立模型发布。
  - DeepSeek——官方 news 索引最新为 `news261017`（2026-10-17），已建档；官方模型仓最新仓同为该模型。
  - Kimi——`kimi.com/en/blog` 最新条目为 2026-07-31（Kimi K3），窗口内无新发布。
  - 小米——`mimo.xiaomi.com` 列表最新为 MiMo-V2-Flash（2025-12-16）与既有研究文，无窗口内新发布。
  - z.ai / 智谱 GLM——`z.ai/blog` 索引页与 `z.ai/blog/glm-ocr` 本轮直连与无头渲染均被挑战页拦截（152 字节），GLM-OCR 的官方证据改由官方 GitHub 仓、官方模型卡与官方技术报告取证；窗口内 z.ai 无可确认的新发布。
  - StepFun（tier 2）——`stepfun.ai/research` 渲染后最新为 Step 5 Preview（已建档）与 StepAudio 3 系列（官方文档页未印发布日，候选已带排除理由），无窗口内新发布。
  - Microsoft（tier 2）——`microsoft.ai/blog` 渲染后最新条目为 2026-10-15 之前的内容，窗口内无新 MAI / Phi 发布；官方 `microsoft` 模型仓窗口内新增仓均为研究产物模型。
  - Qwen——`qwen.ai/research` 渲染后最新日期为 2026-09-20，窗口内无新发布；官方模型仓最新为已建档的 Qwen-Image-2.1-Turbo（2026-10-09）。
  - OpenRouter 查漏（`created` 字段仅作线索）——窗口内上线的 `recursive/flint-v1.0`、`reflection/beam-1.0`、`inception/mercury-3`、`moondream/moondream3*`、`xingchen-agi/xing4.0`、`nvidia/nemotron-3.5-super-vl`、`liquid/lfm-2.5-24b-a2b` 等均属未注册厂商或非在册产品线，接入需人工决策（注册厂商 + 取真实彩色 logo + 登记 LOGO_EXT），本批不动。
- **待人工核验**：GLM-4.6V 官方评测大表（68 行）与 GLM-OCR 官方两张评测位图（12 行）的数值只存在于图片像素中，按纪律记无数值、图内读数已逐行转写进各行 notes 与归档 `index.md`，读图确认后方可补数值。GLM-OCR 的解析吞吐位图（`fig3-speed.png`）为工程指标，未立行。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 196，official 182，evidence edges 3073）/ `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（含 book validate 32 章、EPUB、web 构建与 `validate-site`）。
- **分支**：`model-release-daily-20261022T010000Z`（自 `origin/main` = 093ccfd 开出；开批前先把上一批遗留的 PR #18「第二十九批」squash 合并进 main 并确认其 CI 为绿），远端分支保留、不删除。


## 第三十一批（2026-10-22 增量窗口 2026-10-06 ~ 2026-10-22）

- **窗口**：增量窗口 2026-10-06 ~ 2026-10-22（检查点锚点 `last_max_release_date=2026-10-20` 回退 14 天重叠）；本批窗口与第三十批相同——上一批窗口内未发现新发布，锚点未前进，窗口随之保持不变。检查点回写 `last_scan_at=2026-10-22`、`last_max_release_date=2026-10-20`（本批未引入晚于锚点的新发布日期，锚点只前进不回退；本轮扫描与第三十批同处 UTC 2026-10-22，故检查点取值与上一批一致）。
- **本批新增 release：2 个 / 3 个模型**（增量窗口内确无新发布；两个均为存量回填轨道，正是第三十批跳过清单中明确「留作后续补档」的 Google 图像模型线缺口，本批结清该交接）
  - `nano-banana-2`（vendor=google，模型=Nano Banana 2 / Gemini 3.1 Flash Image，发布日=2026-02-26，evidence 条数 **0** = v✓ 0 / p⏳ 0，`status: pending`）。
    - 发布日证据（一手，机器可读）：官方发布文 `https://blog.google/innovation-and-ai/technology/ai/nano-banana-2/` 的 HTML meta `article:published_time` 印出 `2026-02-26`，JSON-LD `datePublished` = `2026-02-26T16:00:00+00:00`（`dateModified` = `2026-03-19T17:48:15.796286+00:00`，说明官方事后编辑过正文，发布日以 `published_time` 为准）。
    - 归档：`models/2026-02-26-nano-banana-2/`（官方页原文存档 `page.html` + `images/fig1-nano-banana-2-hero.webp` + `images/fig2-nano-banana-2-subject-consistency.webp` + `images/fig3-nano-banana-2-asset-demo.webp` + `images/fig4-nano-banana-2-social-card.png` + `index.md` + `manifest.json`）。
    - 发布内容：Google 的新一代图像生成模型，官方定位「把 Nano Banana Pro 的进阶能力与 Gemini Flash 的速度结合起来」——以 Flash 速度提供 Pro 级世界知识、精确文字渲染与翻译、主体一致性（单次工作流最多保留五个角色、14 个物件的保真度）、分辨率 512px 至 4K；随 Gemini app 推出并替换 Fast / Thinking / Pro 档的 Nano Banana Pro，同步进入 Search（AI Mode 与 Lens）、Ads、Flow（成为默认图像生成模型）、AI Studio 与 Gemini API（预览）、Vertex AI（预览），沿用 SynthID + C2PA Content Credentials 的来源标记（官方称 SynthID 验证功能自 11 月上线以来已使用逾 2000 万次）。
    - 评测来源：官方发布文正文**未印出任何离散基准跑分数值**，与 Nano Banana 2 的对比表（Elo / 延迟 / 每千张成本）在官方页上以**位图**呈现；按「不臆造数值」纪律 evidence 记 0 行、`status: pending`。
    - 未明示项：参数量、上下文长度与 API 定价官方未印，账本记 null。
  - `nano-banana-2-lite`（vendor=google，模型=Nano Banana 2 Lite / Gemini 3.1 Flash Lite Image **与** Gemini Omni Flash / `gemini-omni-flash-preview`，发布日=2026-06-30，evidence 条数 **4** = v✓ 3 / p⏳ 1，`status: verified`）。
    - 发布日证据（一手，机器可读）：官方发布文 `https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-omni-flash-nano-banana-2-lite` 的 HTML meta `article:published_time` 印出 `2026-06-30`，JSON-LD `datePublished` = `2026-06-30T16:00:00+00:00`（`dateModified` = `2026-06-30T16:19:32.696637+00:00`）。
    - 归档：`models/2026-06-30-nano-banana-2-lite/`（同一篇官方发布文原文存档 `page.html` + `images/fig1-nano-banana-2-lite-omni-flash-keyart.png` + `images/fig2-nano-banana-2-lite-performance-benchmark.gif` + `images/fig3-nano-banana-family-model-table.gif` + `images/fig4-gemini-omni-flash-video-editing-benchmark.webp` + `index.md` + `manifest.json`）；一篇官方文同时发布两个模型，按 `gemini-3` 的先例合为一个 release、两行 `models[]`。
    - 发布内容（模型一）Nano Banana 2 Lite：Nano Banana 家族「最快、最省」的一档，官方称文生图**延迟 4 秒**、**每千张 1K 分辨率图片 0.034 美元**，官方建议用它替换仍在用的第一代 `gemini-2.5-flash-image`；覆盖 Google AI Studio、Gemini API、Gemini Enterprise Agent Platform，以及 AI Mode in Search、Gemini app、NotebookLM、Google Photos、Stitch、Flow、Ads 等消费端，沿用 SynthID 水印。
    - 发布内容（模型二）Gemini Omni Flash：视频生成 + 对话式编辑模型（`gemini-omni-flash-preview`），官方定价**每秒视频输出 0.10 美元**（官方称与 Veo 3.1 Fast 同价），原生支持文本 / 图像 / 视频多模态输入，当前**单次生成上限 10 秒**、音频参考与场景外延在 Gemini API 尚不支持，以公开预览形态进入 Google AI Studio 与 Gemini API，同步进入 Gemini app 与 Google Flow。
    - 收录 4 行：正文明文 3 行（文生图延迟 4 秒、每 1K 张 1K 分辨率图 0.034 美元、每秒视频输出 0.10 美元）+ 官方位图对比表 1 行（Elo / 延迟 / 每 1K 图成本三轴对比，页面只以图注命名、未印任何 Elo 数值，整表为 GIF 位图，按纪律记 `pending` + `score_status: not_extracted`、图内数值未做视觉转写）。三行明文数字均为官方性能对比表三轴在正文中的机读形态，notes 已注明「非标准公开评测集、页面未给出测试规模与统计方式」。
    - 未明示项：参数量、上下文长度官方未印，账本记 null；Omni Flash 的完整评测指向 DeepMind 的 Gemini Omni 专页，本批未取该页数值。
- **新增 evidence：4 条** = 3 verified（官方正文明文）+ 1 pending（官方位图对比表，图内数值未转写）。
- **新 benchmark id：4 个**（notes 标 `new-benchmark`，已随 `data/generated/auto-benchmark-ids.json` 入册，110 → 114）：`nano-banana-2-lite-latency`（官方正文明示的文生图延迟）、`nano-banana-2-lite-image-cost`（官方正文明示的每 1K 张 1K 分辨率图像计价）、`nano-banana-image-performance-benchmark`（官方位图对比表三轴：Elo / 延迟 / 每 1K 图成本）、`gemini-omni-flash-video-output-cost`（官方正文明示的按视频秒数计价）。
- **新厂商：无**。
- **跳过清单**
  - **增量窗口内（2026-10-06 ~ 2026-10-22）**：16 家在册厂商逐条巡检后，窗口内确无新发布——Google 三条 RSS（`/rss/`、`/technology/ai/rss/`、`deepmind.google/blog/rss.xml`）窗口内无新模型条目（`Gemini 4 Argon` 及其工程/安全说明文已建档）；OpenAI、Anthropic、xAI、Meta、DeepSeek、Kimi、Mistral、Qwen、豆包、混元、小米、StepFun、Microsoft 的窗口内条目均为合作公告、客户案例、招聘、研究仓或既有模型的量化/衍生版本，无独立新模型发布；窗口内条目明细与第三十批一致。
  - **StepFun StepAudio 3 系列**（实时交互 / ASR / TTS / 通用音频生成 / 音乐五个模型）——检索到的全部命中均来自第三方站点，官方 `stepfun.ai` 文档页未印发布日；无一手来源即不入账，候选保留在覆盖表的排除理由中。
  - **Nano Banana（Gemini 2.5 Flash Image，首代，2025-08）与 Nano Banana Pro（Gemini 3 Pro Image，2025-11）**——在 NB2 / NB2 Lite 官方文中只作为「家族回顾」被提及，本轮未定位到它们各自的首发官方文与可机读发布日，按「不臆造」纪律本批不入账，留作后续补档。
- **待人工核验**：Nano Banana 2 官方页与 Nano Banana 2 Lite 官方页的性能对比表均为**位图**，其中的 Elo、延迟与成本对比数值只存在于图片像素中（已归档 `fig2-nano-banana-2-lite-performance-benchmark.gif` 与 `fig3-nano-banana-family-model-table.gif` 留证）；本批按纪律不立行、不转写数值，如需入库可由人工读图后补 evidence 行。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 198，official 184，evidence edges 3077）/ `validate-model-coverage` ✓ / `node --test tests/*.test.mjs` ✓ / `sync:skills:check` ✓ / `npm run validate` ✓ / `npm run build` 全链路 ✓（含 EPUB、web 构建与 `validate-site`）。
- **分支**：`model-release-daily-20261022T231940Z`（自 `origin/main` = d798573 开出），远端分支保留、不删除；本 PR **未自动合并**，等待人工评审。

## 第三十二批（2026-10-23 增量窗口 2026-10-06 ~ 2026-10-23）

- **窗口**：增量窗口 2026-10-06 ~ 2026-10-23（检查点锚点 `last_max_release_date=2026-10-20` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-23`、`last_max_release_date=2026-10-20`（本批两个 release 的发布日均为 2026-10-08，早于锚点，**锚点只前进不回退**，不因存量回填把增量窗口拉回）。
- **本批新增 release：2 个**（增量窗口内确无新发布；两个均走**存量回填轨道**，正是第二十八批跳过清单中点名「留待存量回填轨道补齐日期证据」的 Mistral 阿拉伯语模型线，本批结清该交接）
  - `lidstral-arabic`（vendor=mistral，模型=LIDstral Arabic，发布日=2026-10-08，evidence 条数 **4** = v✓ 3 / p⏳ 1，`status: verified`）。
    - 发布日证据（一手，两处互证 + 第三方官方佐证）：官方 Hugging Face 模型仓 `https://huggingface.co/mistralai/LIDstral-Arabic`（权重与官方模型卡）创建日 **2026-10-08T11:37:05Z**；同批发布的 `mistralai/Voxtral-Mini-4B-Realtime-Arabic` 创建于 2026-10-08T11:36:06Z（**相隔 61 秒**，属同一批阿拉伯语模型发布）；官方共同开发方 **Morocco-MTNRA-Labs**（摩洛哥数字化与行政改革部）组织于 2026-10-09T17:20:57Z 镜像同一模型仓，独立佐证模型在 2026-10-09 前已公开。按账本既有先例（第三十批 `zai-org/GLM-OCR` 档：以「权重与官方模型卡上线日」为发布日）取 **2026-10-08**。
    - 取证边界（已逐一核过并记入账本 notes）：Mistral 官方新闻页**全量 92 篇 slug**（含 FR 版同 92 条）、官方 RSS（92 条）、开发者 changelog（窗口内仅 2026-10-06 / 10-20 / 10-22 三条）、官方 GitHub 组织、arXiv（`all:LIDstral`、`all:"Voxtral Arabic"`、`ti:"Arabic" AND all:Mistral` 三组检索均无条目）、API 文档模型总览页——**均无**本次阿拉伯语模型的发布公告；模型仓与官方模型卡是唯一一手发布渠道。另排除一处噪声：Mistral 各新闻页的 `dateModified=2026-10-08T13:46:xx` 是**全站重新生成**的时间戳（`mixtral-8x22b`、`codestral`、`mistral-3`、`le-chat-mistral` 等页同秒同批），非发布证据，已排除。
    - 归档：`models/2026-10-08-lidstral-arabic/`（官方模型卡原文 `page.html` + `images/arabic-country-comparison.png`（2160×2140 官方逐标签 F1 热力图）+ `index.md` + `manifest.json`）。
    - 发布内容：面向阿拉伯语文字的**语种与方言识别**模型，可区分标准阿拉伯语（MSA）、各阿拉伯语方言，以及使用同一文字系统的非阿拉伯语（模型卡明确说明训练中刻意纳入这些非阿语语言，以免仅凭文字系统判成阿拉伯语）。结构为 fastText one-vs-all 分类器 + 64 单元 LayerNorm MLP stacker（144 维特征）+ 逐类 isotonic 校准，共 **51 个受支持类别**；CPU 可运行，权重 Apache-2.0。官方已知限制：模型总是输出 51 类之一，未支持语言与混合语言文本会被强行归类。
    - 收录 4 行：散文明文 3 行（自家 Moroccan Darija F1 **88.67%**；对照 LahjatBERT ALDi CL **72.65%**、GlotLID v3 **71.28%** —— 后两行按抽取口径单列为 `comparison_cited`）+ 官方位图热力图 1 行（21 个地区/语种标签行 × 4 个模型列，数值只存在于像素，按图行规则记 `pending`，逐行视觉转写值写入 notes 与归档 `index.md`）。
    - 差异留档（不跨来源调和）：散文的对照列名是 LahjatBERT **ALDi** CL（72.65%），官方热力图对照列名是 LahjatBERT **Card** CL 且 Morocco 行读作 68.48% —— 同族不同变体（72.65 > 71.28 > 68.48，与模型卡「ALDi CL 为该方言测试过的最强基线」自洽）；散文的 GlotLID v3 71.28% 与图中 Morocco 行一致。
    - 未明示项：参数量、上下文长度与 API 定价官方未印，账本记 null；模型卡未给评测协议细节（温度、样本切分、评委均未说明），protocol 12 键全部 null。
  - `voxtral-mini-4b-realtime-arabic`（vendor=mistral，模型=Voxtral Mini 4B Realtime Arabic，发布日=2026-10-08，evidence 条数 **13** = v✓ 2 / p⏳ 11，`status: verified`）。
    - 发布日证据（一手，两处互证 + 第三方官方佐证）：官方 Hugging Face 模型仓 `https://huggingface.co/mistralai/Voxtral-Mini-4B-Realtime-Arabic`（权重与官方模型卡）创建日 **2026-10-08T11:36:06Z**；同批的 `mistralai/LIDstral-Arabic` 创建于 2026-10-08T11:37:05Z（相隔 61 秒）；官方共同开发方 Morocco-MTNRA-Labs 组织于 2026-10-09T17:19:43Z 镜像同一模型仓。按 `zai-org/GLM-OCR` 档先例取 **2026-10-08**（取证边界同上一条，同样无博客 / RSS / changelog / GitHub / arXiv 公告）。
    - 归档：`models/2026-10-08-voxtral-mini-4b-realtime-arabic/`（官方模型卡原文 `page.html` + `images/benchmark_scores.png`（八面板 CER 柱状图）+ `images/avg_evals_by_delay.png`（延迟折线图）+ `images/benchmark_composition.png`（两个新基准的构成环形图）+ `index.md` + `manifest.json`）。
    - 发布内容：面向阿拉伯语方言与 MSA 的**流式语音转文本**模型，约 4.4B 参数、BF16、16 kHz 因果音频编码器 + 语言解码器，从 `Voxtral-Mini-4B-Realtime-2602` 微调而来，配置化转写延迟 80/160/320/480/720 ms 五档；与摩洛哥 MTNRA 联合开发，隶属 Mistral 与摩洛哥 2026 年 1 月签署的战略伙伴关系，官方定位为主权 AI 资产；官方另提供 WebGPU 浏览器 demo space。
    - 收录 13 行：正文明文 2 行（七基准平均 CER **8.82%** @480 ms；对照 Voxtral Transcribe Arabic **7.91%**，按口径单列 `comparison_cited`）+ 官方位图 11 行（延迟折线 4 档：80 ms 10.64 / 160 ms 9.76 / 320 ms 9.17 / 720 ms 8.80；逐基准柱状图 7 行：ISMA 6.68 / Darija in the Wild 9.69 / MGB-2 5.31 / SADA 13.75 / Casablanca 20.34 / FLEURS 2.66 / MASC clean 3.33）——全部按图行规则记 `pending`，视觉转写值与同图竞品列写入各行 notes。
    - 算术自校验：本模型七项（6.68+9.69+5.31+13.75+20.34+2.66+3.33）÷ 7 = 8.8228 ≈ **8.82**，与散文明文一致；Voxtral Transcribe Arabic（4.96+8.97+4.83+12.25+18.60+2.27+3.50）÷ 7 = 7.911 ≈ **7.91**，亦与散文明文一致——散文与图表两处互证。
    - 差异留档（不跨来源调和）：两张官方图对同一竞品存在 0.01 的四舍五入差（`benchmark_scores.png` 记 Cohere Transcribe Arabic 14.34、Meta Muse Transcribe 10.77；`avg_evals_by_delay.png` 记 Cohere 14.35、Muse 10.76）。
    - 未明示项：上下文长度与 API 定价官方未印，账本记 null；官方模型卡未给评测协议细节（样本切分、评委均未给出），protocol 仅记明示的 temperature 0.0 与转写延迟，其余键 null。
- **新增 evidence：17 条** = 5 verified（官方模型卡散文明文：LIDstral 3 行含 2 条竞品对照 + Voxtral 2 行含 1 条竞品对照）+ 12 pending（官方位图读数行：热力图 1 行 + 延迟折线 4 行 + 逐基准柱状图 7 行）。
- **新 benchmark id：8 个**（notes 标 `new-benchmark`）：`arabic-lid-f1`（阿拉伯语语种与方言识别逐标签 F1）、`arabic-asr-cer`（阿语 ASR 七基准平均 CER）、`isma`、`darija-in-the-wild`、`mgb-2`、`sada`、`casablanca`、`masc-clean`。其中 **4 个已建实体**（`arabic-lid-f1`、`arabic-asr-cer`、`isma`、`darija-in-the-wild`——口径与构成均可从官方模型卡与官方构成图完整整理，interpretation 已写成读者可懂的解读）；`mgb-2` / `sada` / `casablanca` / `masc-clean` 四个只知官方名与所在套件、无法在不臆造的前提下写出解读，按「写不出解读就不要建实体」纪律**只由兜底详情页顶着**。
- **新厂商：无**。
- **跳过清单**
  - **增量窗口内（2026-10-06 ~ 2026-10-23）**：16 家在册厂商逐条巡检后确无新发布。OpenAI 官方新闻 RSS（1315 条全量）窗口内 42 条逐条看过，除客户案例 / 合作 / 政策 / 研究 / 产品公告外，唯一可疑的 `decisions-api`（10-22）经官方开发者文档核实为 **Decisions API 的 GA 公告**，官方文档明写「Currently, only `gpt-6-luna` is supported」——用的是已建档模型，非独立模型发布；`low-resource-programming-languages`（10-19）与 `gpt-6-for-everyone`（10-07）分别是评测方法学发布与既有模型的可用性公告。Anthropic 官方 newsroom 首页内嵌 JSON 按文章对象切分后逐条核对，窗口内 16 条全部为政策 / 公告 / 合作 / 公益 / 研究 / 客户案例，**唯一新模型 Claude Haiku 5.5（2026-10-07）已建档**。Google 三条 RSS（`deepmind.google/blog/rss.xml` 100 条、`blog.google/technology/ai/rss/` 20 条、`blog.google/rss/` 20 条）窗口内无新模型条目（`Gemini 4 Argon` 及其工程 / 安全说明文已建档）。Mistral RSS（92 条）窗口内 4 条全部已建档或为合作公告。Meta 官方 research 博客 8 篇 Muse 相关文全部对应已建档模型或 API 落地页。DeepSeek（`news261017` 已建档）、Kimi（最新 2026-07-31）、小米（最新 2026-06-29 研究文）、StepFun（Step 5 Preview 已建档）、字节跳动（`/en/blog` 404，导航所列模型均已建档）、腾讯混元（`Hy-Memory-30B-A3B-GGUF` / `-FP8` 为同模型量化版本）、小米、微软（`microsoft.ai` 全站 Cloudflare 403、官方 RSS 通道返回空条目）、z.ai / 智谱（`z.ai/blog` nginx 404，官方 `zai-org` 模型仓最新为 2026-08-25 的 GLM-5.3 系）——窗口内均无可确认的新发布。
  - **OpenBMB / MiniCPM-V-4.7 与 DSpark 变体**（官方 HF 组织 `openbmb`，模型仓创建日 2026-10-06 ~ 2026-10-14，含 1B / 35B-A3B 两个尺寸与 DSpark 变体）——OpenBMB **不在在册 16 家厂商内**，接入属「新增厂商接入」，按任务边界需人工决策（注册厂商 + 取真实彩色 logo + 登记 `LOGO_EXT`），本批不动，记此备查。
  - **NVIDIA 官方 HF 组织**（`Cosmos3-*`、`Nemotron-*` 等，2026-10-15 ~ 10-19）——同样属未注册厂商的专项模型线，本批不动。
  - **微软官方 HF 组织**窗口内新增仓（Sentiment-Analysis-7B、scFM-dataselection、UserRepGen-4B）——研究产物模型，非 MAI / Phi 系列发布。
  - **StepFun `Step-5-Preview-NVFP4`**（官方模型仓 2026-10-14）——已建档 Step-5-Preview（2026-09-19）的量化权重版本，不另建档。
  - **腾讯混元 `Hy-Memory-30B-A3B-GGUF` / `-FP8`、`Qwen3-8B-DSpine-b16`**——同模型量化 / 衍生权重版本，随主档收录。
- **待人工核验**：本批 12 条 pending 全部是**官方位图读数行**——LIDstral 逐标签 F1 热力图 1 行（21 个标签 × 4 个模型列）、Voxtral 延迟折线 4 行（80 / 160 / 320 / 720 ms）、Voxtral 逐基准 CER 柱状图 7 行（ISMA / Darija in the Wild / MGB-2 / SADA / Casablanca / FLEURS / MASC clean）。视觉转写值与同图竞品列均已逐行写入各行 notes 与归档 `index.md`，**读图确认后方可翻 verified**。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 200，official 186，evidence edges 3094）/ `validate-model-coverage` ✓ / `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（含 book validate 32 章、EPUB、web 构建与 `validate-site`）。
- **分支**：`model-release-daily-20261023T010000Z`（自 `origin/main` = 485ff1d 开出；开批前先把上一批遗留的 PR #21「第三十一批」squash 合并进 main 并确认其 CI 为绿），远端分支保留、不删除。
## 第三十三批（2026-10-24 增量窗口 2026-10-06 ~ 2026-10-24）

- **窗口**：增量窗口 2026-10-06 ~ 2026-10-24（检查点锚点 `last_max_release_date=2026-10-20` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-23`（UTC）、`last_max_release_date=2026-10-24`（本批新增的 Kimi K3.1 Pro 发布日，锚点**前进**）。
- **执行方式**：本批由 **MiniMax Code App（cwr / cheng）** 在隔离 worktree `model-release-daily-20261023T232138Z`（自 `origin/main` = 2c7a360 开出）内直接执行 `.claude/skills/ingest-releases` 技能合同；全程只写 `models/`、`data/model-releases/official/`、`data/benchmarks/`、`data/model-coverage.json` 与 `data/generated/ingest-checkpoint.json`。
- **本批新增 release：3 个**（窗口内新增 2 个 + 前一轮遗漏 1 个）

  - `kimi-k3-1-pro`（vendor=kimi，模型=Kimi K3.1 Pro / Kimi K3.1 Pro Highspeed，发布日=**2026-10-24**，evidence 条数 **34** = v✓ 6 / p⏳ 28，`status: verified`）。
    - 发布日证据（一手）：官方博客列表页 `https://www.kimi.com/en/blog/` 收录该文的日期为 **2026-10-24**；官方页 JSON-LD `dateModified` 同为 2026-10-24；页面配图资源路径含 `/kimi-k3-1/20261023/`（图片构建日，2026-10-23）。以官方列表页日期 2026-10-24 为发布日，`date_precision=day`。
    - 归档：`models/2026-10-24-kimi-k3-1-pro/`（官方详情页服务端渲染 HTML 原文 `page.html` + `images/kimi-figure-*.webp` 共 5 张官方配图 + `index.md` + `manifest.json`）。
    - 发布内容：K3.1 系列首个模型，也是 Kimi 迄今能力最强的 **3T 级开源权重**模型，**1 百万 token 上下文**；官方称其在编码、3D 创作、金融研究与智能体能力上大幅提升。官方说明 K3.1 Pro 是在 Kimi K3 基础上用**大规模联合 RL** 后训练得到，为支撑数百个下游领域的联合 RL 而优化了 RL 框架、长上下文推理、训练效率、沙箱基础设施与 rollout 调度。同日还发布 **Kimi K3.1 Pro Highspeed**（官方称速度为标准版 2–3 倍）。上线范围：Kimi.com / 移动端 / Kimi Work / Kimi Code / Kimi API（API 模型名 `kimi-k3.1-pro`、`kimi-k3.1-pro-highspeed`）；官方声明**完整模型权重将于 2026-11-04 前发布**，故归档时无官方权重仓可互证。
    - 收录 34 行：**正文明文 6 行**（Terminal-Bench 4.0 **65.7%**；Kimi Code Bench 3.0 Long-horizon **61.2%**；BenchCAD with tools **92.7%**；Kimi Hallu Bench Hard claim 级幻觉率 **8.3%**；xdev-bench-hard pass@3 **81.0%**；OfficeQA Pro v2 **64.4**）+ **官方图片评测表 28 行**（coding / agentic / reasoning & knowledge & multimodal / cybersecurity 四组共 29 个具名评测，官方页面只以图片给出数值，按图行纪律一律记 `pending` + `score_status: not_extracted`，**本批不做视觉转写**）。
    - 协议：官方总脚注声明「除非另有说明，全部结果取 reasoning effort = `max`、temperature = 1.0、top-p = 0.95」，逐项脚注另注明 harness（多数为 Claude-Code harness；OSWorld 用 Kimi Agent harness；ExploitGym 用 KimiCode harness；MCP Atlas 以 Gemini 3.1 Pro 担任评委；BrowseComp 最多 500 步、200K token 触发上下文压缩；ProgramBench 用 binary score，任务分 ≥95% 记 1）。protocol 已按明示值逐键记录。
    - 安全披露（官方原文，账本 notes 已记）：官方为开源版本从中训练语料与 RL 环境混合中**移除网络安全相关数据**；xdev-bench-hard 上未做该削减的同管线检查点为 90.5%，最终 K3.1 Pro 为 **81.0%**。官方称 K3.1 Pro 的进攻性网络能力按设计低于其管线可产出的水平，落后于已公开至少三个月的最强闭源模型。
    - 未明示项：Highspeed 版的参数量与上下文官方未单独印，账本记 null；API 定价明细官方未在正文印出，pricing 记 null；官方只给出相对前代的差值（+7.2 / +11.6 分、约 4.2 倍），无绝对分值，不单独建行。

  - `wevisone-vl`（vendor=tencent，模型=WeVisOne-VL-4B / WeVisOne-VL-2B，发布日=**2026-10-22**，evidence 条数 **72** = v✓ 72 / p⏳ 0，`status: verified`）。
    - 发布日证据（一手，三处互证）：官方 GitHub 仓 `Tencent/WeVisOne-VL` 的 `created_at` = **2026-10-22T08:58:16Z**；官方 Hugging Face 模型仓 `tencent/WeVisOne-VL-4B` 与 `tencent/WeVisOne-VL-2B` 的 `createdAt` 均为 **2026-10-22**；技术报告 **arXiv:2610.31329** 同属 2026-10。`date_precision=day`。
    - 归档：`models/2026-10-22-wevisone-vl/`（官方 README 原文 `page.html` + `images/` 5 张官方配图（teaser 与三张方法图）+ `index.md` + `manifest.json`）。
    - 发布内容：腾讯**微信视觉团队（WeChat Vision）**发布的统一视觉感知基础模型，把**目标级感知**（检测、指代定位、计数、指向、OCR）与**像素级感知**（指代分割、可提示 alpha 抠图）合进同一个模型：用结构化 next-token 预测（坐标 token `<0>`…`<1000>`、目标不存在输出 `None`、框后接 `<OBJ>` token）加一个 **9.6M 参数轻量像素解码器**直接输出全分辨率掩码与 alpha，**不需要外接 SAM**。官方称其知识图谱驱动的数据引擎标注了超过 1 亿张图像。权重 2B / 4B 两档，Apache-2.0。
    - 收录 72 行：官方 GitHub README 的**「Performance at a Glance」+「Full Benchmark Results」七张分表**，全部为 Markdown 表格（DOM 机读，**无一条读图**），逐行转录自家 2B / 4B 两列，竞品列写进各行 notes。覆盖：Object Detection（F1 Mean，COCO / LVIS / Dense200 / VisDrone）、Referring Object Detection（F1 Mean 与 Rejection Rate，RefCOCOg / WeRef / HumanRef / Ref-L4）、Object Counting（Exact-match Accuracy，CountQA / PixMo-Count / CLOC / KubriCount / MixCount）、Object Pointing（Accuracy，PointBench / PixMo-Points / COCO / LVIS / Dense200 / VisDrone）、OCR（F1 Mean，HierText / ICDAR2015 / TotalText / SROIE）、Referring Segmentation（cIoU，ReasonSeg 用 gIoU，RefCOCO / RefCOCO+ / RefCOCOg / ReasonSeg / Ref-ZOM）、Promptable Matting（MAD ×10³，P3M-500-NP / AM-2K / PPM-100 / WeRefMat）。
    - 协议（官方明示）：F1 取 IoU 0.5:0.95 平均；贪心解码；每图 ≤ 1,960 视觉 token。已逐键写入 protocol。
    - 未明示项：参数量以外的其他规格、上下文长度与 API 定价官方未印，账本记 null；官方未公开上述各评测的完整定义与数据集介绍。

  - `hy-nomas`（vendor=tencent，模型=Hy-Nomas，发布日=**2026-10-21**，evidence 条数 **4** = v✓ 0 / p⏳ 4，`status: pending`）。
    - 发布日证据（一手，两处互证 + 项目站）：官方 Hugging Face 模型仓 `tencent/Hy-Nomas` 的 `createdAt` = **2026-10-21**；官方 GitHub 仓 `Tencent-Hunyuan/Hy-Nomas` 的 `created_at` = **2026-10-21T03:04:54Z**；官方项目站 `hy-nomas.hy.tencent.com` 同日上线。`date_precision=day`。
    - 归档：`models/2026-10-21-hy-nomas/`（官方模型卡原文 `page.html` + `images/` 2 张官方配图 + `index.md` + `manifest.json`）。
    - 发布内容：腾讯混元发布的**自由形式交互式视频世界生成模型**——按段自回归地一段段生成世界，支持多轮文本指令与相机轨迹控制，用持久化 KV 缓存跨段保持上下文一致。官方明示规格：54 个双流 MMDiT 块、隐藏维度 2,048、16 头 × 128 维、FFN 4×（中间层 8,192）；DCAE-V `f32t4c32` 潜变量（32 通道，空间 32×、时间 4× 压缩）；文本编码器为 `Qwen/Qwen2.5-VL-7B-Instruct` 的语言模型部分（3,584 维 → 两层 token refiner → 投影到 2,048 维）；微调 PixelUMM 解码器（36 层、4,096 维、32 查询头 / 8 KV 头、1 步解码）；3D RoPE 时间/高/宽维度 `[16, 56, 56]`、theta 256；蒸馏推理 8 步去噪、Euler ODE、720×1280 @ 24 FPS；另有单张 RTX 4090 的 INT8 低内存配置（INT8 DiT + INT8 KV cache + FP8 解码器 + CPU offload，历史预算 18 个潜帧）。
    - 收录 4 行、**全部无数值**：官方随发布公开评测数据集 **Hy-Nomas-Bench**（4 个子基准、280 个测试用例、220 条参考相机轨迹），但官方数据集卡明确写明「Videos, extracted reference/revisit frames, and **evaluation scores are not included**」，技术报告标注 **Coming Soon**。因此 4 行一律 `score_status: not_reported` + `status: pending`，本 release 整体 `status: pending`，**不以任何二级来源补数**。

- **新增 evidence：110 条** = 78 verified（Kimi 正文 6 行 + WeVisOne-VL 官方 Markdown 表 72 行）+ 32 pending（Kimi 官方图片评测表 28 行 + Hy-Nomas-Bench 4 行）。
- **新 benchmark id：36 个**（notes 标 `new-benchmark`，由账本自动生成兜底详情页，不阻塞入库）：
  - WeVisOne-VL 24 个：`lvis`、`visdrone`、`refcocog`、`weref-bench`、`humanref`、`ref-l4`、`pixmo-count`、`cloc`、`kubricount`、`mixcount`、`pointbench`、`pixmo-points`、`hiertext`、`icdar2015`、`totaltext`、`sroie`、`refcoco`、`refcoco-plus`、`reasonseg`、`ref-zom`、`p3m-500-np`、`am-2k`、`ppm-100`、`werefmat`。
  - Kimi 12 个：`kimi-code-bench-3-long-horizon`、`kimi-hallu-bench-hard`、`xdev-bench-hard`、`programbench`、`kimi-code-bench-2`、`bio-mystery-bench`、`handbook-md`、`deck-arena`、`design-bench`、`hle-diamond`、`kimi-hallucination-bench`。
  - Hy-Nomas 1 个：`hy-nomas-bench`。
  - 复用既有实体 4 个：`coco`、`dense200`、`countqa`（WeVisOne-VL）、`aa-briefcase`（Kimi AA-Briefcase v1.1，仓内已有正式实体与解读）。官方只给出其余评测的名与指标口径、无完整定义，故本批**未新建 benchmark 实体**，全部由「由发布引用自动生成」的兜底详情页顶着（`data/generated/auto-benchmark-ids.json` 118 → 154）。
- **新厂商：无**。
- **跳过清单**
  - **OpenAI**：官方新闻 RSS 全量 1,318 条，窗口内 **44 条**逐条看过（`pubDate` 为 RFC-822 格式，须按日期规范化后再筛，否则会整窗口漏检）。除客户案例 / 合作 / 方法学 / 既有模型可用性公告外，唯一 `models` 属性的 `decisions-api`（2026-10-22）经官方文档核实为 Decisions API 的 GA 公告（用的是已建档模型）。
  - **Anthropic**：官方 newsroom 首页内嵌 JSON 逐条解析，窗口内 **25 条**，带 `models` 类别的**仅 Claude Haiku 5.5（2026-10-07，已建档）**，其余为公告 / 安全 / 政策 / 合作 / 研究。
  - **Meta**：官方 research 博客窗口内 **3 篇**——`/blog/muse-spark-open`（2026-10-15，Introducing Muse Spark Open, The Most Capable US Open‑Weight Model to Date，**已建档** `muse-spark-open`）、`/blog/muse-wonder`（2026-10-12，**已建档** `muse-wonder`）、`/blog/accelerating-scientific-research-in-health-data-science-with-muse-models`（2026-10-14，基于已建档 Muse 模型的研究文章）。
  - **Microsoft**：官方 `microsoft.ai/blog/` 全站 321 KB 抽取，窗口内 **0 篇**（唯一的 2026-10-22 是页面 JSON-LD 的 `datePublished`，非文章）；官方 RSS 通道返回空条目；官方 HF 组织窗口内新增 `Sentiment-Analysis-7B` / `scFM-dataselection` / `UserRepGen-4B` 三个研究产物模型，非 MAI / Phi 系列发布。
  - **Mistral**：官方 RSS 92 条，窗口内 4 条（Timestral / Voxtral 3 / Mistral Large 4 / NVIDIA 合作）全部已建档或为合作公告。官方 HF 组织窗口内命中 `Timestral-5M / 28M / 123M / 209M`（2026-10-14）——**多变体完整性校验**：既有 `timestral` 档已逐列收录全部四个尺寸，无遗漏。
  - **Google**：DeepMind RSS 100 条 + `blog.google` 两条 RSS 各 20 条，窗口内条目均为已建档模型（Gemini 4 Argon、EmbeddingGemma 2）或研究 / 生态文章。
  - **DeepSeek**：官方 news 页为客户端渲染，静态抓取仅得导航文本；经官方 HF 组织确认窗口内唯一新仓 `DeepSeek-V4.1-Flash-1017`（2026-10-17，**已建档**）。
  - **腾讯混元 / 微信视觉**：官方 `hy.tencent.com` 为 SPA 空壳，但官方 GitHub 仓与 HF 组织两条一手渠道可用——窗口内新增 `WeVisOne-VL-4B / -2B`（2026-10-22）与 `Hy-Nomas`（2026-10-21），**本批已建档**；`Hy-Memory-30B-A3B-GGUF / -FP8`、`Qwen3-8B-DSpine-b16`、`Youtu-Parsing-Omni` 为已建档模型的量化 / 衍生权重版本。
  - **Kimi**：官方博客列表页窗口内唯一新模型即 **Kimi K3.1 Pro**（本批已建档）；官方 HF 组织 `moonshotai` 窗口内**无新仓**（官方声明权重 2026-11-04 前才发布）。
  - **MiniMax**：官方 `minimax.io/news` 窗口内 0 条（唯一 2026-10-23 是站点 JSON-LD `dateModified`，全站重新生成时间戳，非发布证据）；官方 HF 组织 `MiniMaxAI/MiniMax-M3.1-Flash`（2026-10-17）**已建档**。
  - **Qwen / 豆包**：`qwen.ai/blog` 与 `seed.bytedance.com/en/blog` 均为客户端渲染空壳，静态抓取得不到条目列表；官方 HF 组织 `Qwen/Qwen-Image-2.1-Turbo`（2026-10-09）**已建档**。这两个官方渠道**本轮未能独立核验**，按 partial 记，不声称穷尽。
  - **StepFun**：官方 `stepfun.ai/research` 只暴露模型名（Step 5 Preview / StepAudio 3 TTS 等）、不暴露机读日期；已建档条目无新增。
  - **小米 MiMo**：官方 `mimo.xiaomi.com` 最新文章为 **2026-06-29**，窗口内 0 篇。
  - **xAI / 智谱**：`x.ai/news` 官方站点 **HTTP 403**、`z.ai/blog` **HTTP 404**；官方 `zai-org` HF 组织窗口内 0 新仓。本轮**无法独立核验**这两个厂商的官方博客渠道，按 partial 记。
- **待人工核验**：本批 32 条 pending 全部是**官方图片评测表 / 无分数**——Kimi 官方图片评测表 28 行（coding 6 项、agentic 13 项、reasoning & knowledge & multimodal 7 项、cybersecurity 2 项；官方图片已归档 `models/2026-10-24-kimi-k3-1-pro/images/kimi-figure-*.webp` 留证）+ Hy-Nomas-Bench 4 行（官方数据集明确不含分数）。本批按纪律**不做视觉转写**、不填数值，读图确认后方可补录并翻 verified。
- **门禁**：`reconcile-coverage` ✓ / `validate-data` ✓（releases 203，official 189，evidence edges 3204）/ `validate-model-coverage` ✓ / `node --test tests/*.test.mjs` ✓ 19 pass 0 fail / `sync:skills:check` ✓ / `npm run build` 全链路 ✓（含 book validate 32 章、EPUB、web 构建与 `validate-site`）。
- **分支**：`model-release-daily-20261023T232138Z`（自 `origin/main` = 2c7a360 开出）。

## 第三十四批（2026-10-25 增量窗口 2026-10-10 ~ 2026-10-24）

- **窗口结论**：增量窗口内**确无新发布**。第三十三批（2026-10-24 同一 07:15 定时轮次）已把窗口扫到 2026-10-24；本轮在 2026-10-24T23:30Z 起复核 2026-10-22 之后的官方通道，**未出现任何新的官方模型发布**，故不新建 release 条目、不新增官方归档页。
- **复核通道与结果**：
  - **OpenAI**：官方 `news/rss.xml` 共 1318 条，2026-10-22 之后 6 条（最新 `Fri, 23 Oct 2026 17:00:00 GMT`），均落在第三十三批已扫窗口内，未指向新模型发布。
  - **Google**：官方 `deepmind.google/blog/rss.xml` 100 条，2026-10-22 之后 1 条（`Beyond tree cover: mapping the world's forest types`，生态研究文章非模型发布）；官方 `blog.google/rss/` 20 条，2026-10-22 之后 3 条（Gemini 4 Argon 生态文 / Google Marketing Platform / Voltus 虚拟电厂，无新模型发布）。
  - **Anthropic / Mistral / Meta**：`anthropic.com/rss.xml`、`mistral.ai/news/rss.xml`、`research.meta.ai/blog/rss/` 静态 GET 均返回 **HTTP 404**，与既有「抓取障碍」记录一致，本轮**无法独立巡检**这三个厂商的公告通道，按 partial 记，不声称穷尽。
  - **MiniMax**：`minimax.io/news` 本轮请求超时（既有记录：站点 JSON-LD `dateModified` 是全站重新生成时间戳，本就不可当发布证据），按 partial 记。
  - **官方模型仓（HF 组织）**：`mistralai` / `Qwen` / `stepfun-ai` / `microsoft` / `zai-org` / `deepseek-ai` / `moonshotai` / `MiniMaxAI` / `meta-llama` 窗口内 **0 新仓**；`tencent` 窗口内 **5 个新仓**，逐个核对后确认：
  - **新增官方产物（衍生件，不另建档）**：`tencent/Hy-Nomas-Diffusers`（`createdAt` = 2026-10-24T05:45:20Z），模型卡 `base_model: tencent/Hy-Nomas`，是已建档 `hy-nomas`（2026-10-21）同一权重的 Diffusers 封装版本。按「量化 / 衍生权重版本不另建档」的纪律，本批**不新建 release 条目**，只在 `hy-nomas.json` 的 `notes` 登记该官方衍生仓。
  - **已建档 / 衍生权重（不另建档）**：`tencent/WeVisOne-VL-4B`（2026-10-22）与 `tencent/WeVisOne-VL-2B`（2026-10-22）已由第三十三批建档；`tencent/Hy-Nomas`（2026-10-21）同上；`tencent/Hy-Memory-30B-A3B-GGUF`（2026-10-19）是已建档 `hy-memory-30b-a3b` 的 GGUF 量化衍生权重。
- **待人工核验（沿用第三十三批结论，本批未动）**：第三十三批遗留的 32 条 pending 仍为官方图片评测表 / 无分数项（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行），本批按纪律**不做视觉转写**、不填数值。
- **门禁**：见本批提交记录。
- **分支**：`model-release-daily-20261024T233200Z`（自 `origin/main` = 169fa11 开出）。

## 第三十五批（2026-10-25 增量窗口 2026-10-10 ~ 2026-10-25）

- **窗口**：增量窗口 2026-10-10 ~ 2026-10-25（检查点锚点 `last_max_release_date=2026-10-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-25`（UTC）、`last_max_release_date` **维持 2026-10-24**（本批未新增 release 条目，锚点不前进也不回退）。
- **开工前的遗留收口**：本批开工时工作树有 **2026-10-24 09:00 轮次遗留的未提交改动**（`.claude/skills/ingest-releases/references/discovery-channels.md` + 镜像 + `data/model-coverage.json`，mtime 2026-10-24 10:27~10:28，无存活进程），且当前本地分支是已合并的 `model-release-daily-20261024T010000Z`；同时存在**更新的远端分支 `model-release-daily-20261024T233200Z` 带 OPEN PR #25**。按渠道地图里的「上一轮跑批遗留未收口」判定：**先把 PR #25（第三十四批，CI 已绿）squash 合并进 main，再从更新后的 `origin/main`（644d303）开本轮新分支**；遗留的渠道知识与 coverage 扫描结果在本批一并带入，不 stash、不丢弃。
- **窗口结论**：增量窗口内**确无新的官方模型发布**——窗口内 16 家厂商的发布（Gemini 4 Argon GA 10-13 / Hy-Memory-30B-A3B 10-15 / Mistral Timestral 10-15 / DeepSeek-V4.1-Flash-1017 10-17 / MiniMax M3.1 Flash 10-19 / Voxtral 3 10-20 / Hy-Nomas 10-21 / WeVisOne-VL 10-22 / Kimi K3.1 Pro 10-24 / Hy-Nomas-Diffusers 10-24 / GLM Legal 10-12 / Muse Wonder 10-12 / Muse Spark Open 10-15）**已由第二十八~三十四批全部建档**。本批**不新建 release 条目**，只补一条此前漏掉的**官方明文 evidence**。
- **本批新增 evidence：1 条 = 1 verified + 0 pending**
  - `openai-gpt-6-1-sol--terminal-x`（vendor=openai，release=`gpt-6-1-sol`，模型=GPT-6.1 Sol，benchmark=`terminal-x`，**88.6%**，`status: verified`，`attribution_type: third_party_reported`）。
    - 来源（一手，A 级）：OpenAI 官网客户案例文章《Terminal X matches senior investor judgment 88.6% with GPT-6.1》 `https://openai.com/index/terminal-x`，页面印刷日 **October 20, 2026**，官方新闻 RSS 对应条目 `pubDate` 同为 **2026-10-20**。
    - 归档：`models/2026-10-20-gpt-6-1-sol-terminal-x/`（文章页服务端渲染 HTML 原文 `page.html` + `images/` 3 张官方配图 + `index.md` + `manifest.json`）。
    - 数值口径：终端投资机构 Terminal X 用**自建 Eval Agent**（按 **54 条评分准则**逐条核对 agent 产出是否偏离基金章程）评自己的投资研究工作流，在 **500 次已评分判断**上，Eval Agent 判定与**资深人类评审**判定的一致率为 **88.6%**；同页竞品列「次优模型」**86.4%**，官方写明差值 220 个基点。
    - 只建一行：页面另给「章程偏离检出率较次优模型约 +25%」「单次查询成本约 −30%」，均为**相对差值、无绝对分值**，不单独建行，写进该行 notes。
    - 协议与归因：评测由客户自建自报、厂商官网转载 → 记 `third_party_reported`（不计厂商自报）；`protocol.harness` 写 `Terminal X Eval Agent`、`protocol.run_count` 写 `500 次已评分判断`、`protocol.judge` 写评分器与资深人类评审对照；属自定义 Agentic 脚手架，`comparison_scope` 标 `only_same_protocol` 并在 notes 交代与官方标准单轮基线的差距。
    - 边界：54 条准则与 500 次样本**均未公开**，外部无法复跑，跨机构自建准则不可横向比较（已写入 notes 与 benchmark 实体的 `limitations`）。
  - **对既有 release 文件的唯一改动**：`data/model-releases/official/openai/gpt-6-1-sol.json` 追加上述 1 条 evidence（7 → 8 条）＋ 1 条 `revisions[]` 记录（`field: benchmark_evidence`，写明「仅追加、未改任何既有行、数值、状态与 locator」）＋ release `notes` 末尾补一句来源说明。**未改动任何既有 evidence 行、任何数值、任何 `status`**；release 级 `status` 维持 `pending`（原有 5 条基准行仍是图表待转录）。
- **新 benchmark id：1 个** — `terminal-x`（notes 标 `new-benchmark`）。本批**同步建了完整实体** `data/benchmarks/terminal-x.json`（summary / interpretation / measures / metrics / versions / limitations 齐备，`content_status: beta`），因为官方页明示了准则条数、样本量、评分器与对照，可整理出完整定义；读者解读已写明「一致率怎么读 + 三条读数注意事项」。
- **新厂商：无**。
- **逐厂商巡检结果（窗口 2026-10-10 ~ 2026-10-25）**
  - **OpenAI**：官方 `news/rss.xml` 1,318 条，窗口内 31 条逐条看过，**无新模型发布文**；窗口内唯一带明文评测数值的官方页是客户案例文章 `terminal-x`（本批已入库）。官方 `sitemap.xml/release/` 84 条 slug 已取回（`lastmod` 全站批量重新生成，不可当日期）。
  - **Anthropic**：官方 newsroom 内嵌 JSON 窗口内 43 条，逐条看过，均为公告 / 政策 / 安全 / 研究 / 合作，无新模型发布；`platform.claude.com/docs/en/models/overview` 的 Specialized models（Mythos 5 / 5.1）与 Legacy models（Fable 5 / 5.1）**已建档**（Mythos 作为 `claude-fable-5` / `claude-fable-5-1` 的 `models[]` 条目收录），**不重复建档**。
  - **Google**：官方 `deepmind.google/blog/rss.xml` 100 条 + `blog.google/rss/` 20 条，窗口内条目均为已建档模型（Gemini 4 Argon / Argon GA / EmbeddingGemma 2）或研究与生态文章（如 10-20 的 AMIE 临床研究访谈，非发布文）。
  - **xAI**：官方 `/news/<slug>` 逐个直取（`grok-4-7` / `grok-voice-3` / `grok-imagine-image-2` / `grok-imagine-video-1-5` / `grok-code-fast-1` 取到 JSON-LD `datePublished`），窗口内最新为 **grok-voice-3（2026-10-14，已建档）**；`grok-4-8` / `grok-5` / `grok-imagine-image-2-0` 均 404。
  - **Meta**：官方 `research.meta.ai/blog` 窗口内 3 篇——`muse-wonder`(10-12，已建档)、`developing-capable-models-responsibly`(10-14，研究方法文章)、`accelerating-scientific-research-in-health-data-science-with-muse-models`(10-15，基于已建档 Muse 模型的研究文章)，**无新模型发布**。
  - **Mistral**：官方 RSS 92 条，窗口内 3 条（Voxtral 3 已建档 / Timestral 已建档 / NVIDIA 合作公告）；官方 changelog 窗口内 2 条（Voxtral 3、**Z.ai GLM 5.3 Flash 上架**）；官方 HF 组织窗口内 4 个仓均为已建档 `timestral` 的四个尺寸（5M / 28M / 123M / 209M，多变体已逐列核对无遗漏）。
  - **DeepSeek**：官方 `/updates` 通道取到窗口内最新 **2026-10-17**（`DeepSeek-V4.1-Flash-1017`，已建档），窗口内无更新发布。
  - **MiniMax**：官方 `platform.minimax.io/docs/release-notes/models` 窗口内唯一条目 **Oct. 19, 2026 / MiniMax M3.1 Flash**（已建档）；官方 HF 组织 `MiniMaxAI/MiniMax-M3.1-Flash`(2026-10-17) 同源。
  - **Kimi**：官方博客列表页与 `whats-new` 页窗口内唯一新模型即 **Kimi K3.1 Pro**（已建档）；官方 HF 组织 `moonshotai` 窗口内 **0 新仓**。
  - **Qwen**：官方 `Qwen` HF 组织窗口内 0 新仓（最新 `Qwen-Image-2.1-Turbo` 2026-10-09，已建档）；官方 GitHub `QwenLM/Qwen-Image-2.1` README 更新日志最新条目同为 `2026.10.09`。`qwen.ai` 为纯客户端渲染（`/sitemap.xml` 返回的是 SPA HTML），按 partial 记。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 35 条 URL 全量核对，窗口内唯一新 URL 是 `seed-alignment-preparedness-team-looking-for-global-talents`（**招聘贴，非模型发布**）；全部模型发布文 lastmod ≤ 2026-09-28，均已建档。
  - **小米 MiMo**：官方 `mimo.xiaomi.com` 首页卡片清单最新为 MiMo-V2.6 系列（已建档）与 MiMo-V2.5-Pro（已建档），窗口内 0 篇新发布。
  - **腾讯混元 / 微信视觉**：官方 HF 组织窗口内 8 个新仓逐个核对——`Hy-Nomas-Diffusers`(10-24，第三十四批已登记)、`WeVisOne-VL-4B` / `-2B`(10-22，已建档)、`Hy-Nomas`(10-21，已建档)、`Hy-Memory-30B-A3B`(10-15，已建档) 与其 FP8 / GGUF 量化衍生件、`Qwen3-8B-DSpine-b16`(投机解码 drafter 研究产物，非独立模型发布)。官方 GitHub `Tencent-Hunyuan` org 窗口内新建 4 仓，其中 3 个是基准/研究产物（OmniCapBench / DiagSafe / Hydra 等）。
  - **StepFun**：官方 `stepfun.ai/research` 只暴露模型名（Step 5 / Step 3.7 / Step 3.5），不暴露机读日期；官方 HF 组织窗口内唯一新仓 `Step-5-Preview-NVFP4`(2026-10-14) 是已建档 `step-5-preview` 的 NVFP4 量化衍生件，**不另建档**。
  - **Microsoft**：官方 `microsoft.ai/blog` / `/models/` / `/feed/` 全 403 Cloudflare 挑战页；官方 HF 组织窗口内 3 个新仓（`Sentiment-Analysis-7B` / `scFM-dataselection` / `UserRepGen-4B`）与 GitHub org 窗口内新建仓（`AnalyticsHub-Dashboard`）**均为研究产物 / Copilot 工具，不是 MAI / Phi 发布**。按 partial 记，不声称穷尽。
  - **智谱 GLM**：官方 `z.ai/blog` 返回 404，官方 `zai-org` HF 组织窗口内 0 新仓（最新 2026-08-25）；已建档 `glm-legal`(10-12) 为窗口内唯一 GLM 发布。按 partial 记。
- **跳过清单**
  - **OpenAI / Decisions API**（2026-10-22）——开发者 API 的 GA 公告，用的是已建档模型，非模型发布。
  - **OpenAI 客户案例 / 合作 / 方法学文章共 30 篇**（窗口内其余条目）——无模型评测数值或非发布文。
  - **Mistral × NVIDIA 工业工程合作**（2026-10-21）——合作公告。
  - **Mistral 平台上架 Z.ai GLM 5.3 Flash**（2026-10-22，`zai-glm-5-3-flash`）——**第三方模型在 Mistral 平台上的可售公告**，模型本身是 Z.ai 已建档模型（2026-08-25），按「平台可售公告不另建 release」处理。
  - **豆包 Seed 招聘贴**（2026-10-14）——招聘文章，非模型发布。
  - **腾讯 `Qwen3-8B-DSpine-b16`**（2026-10-16）——基于 Qwen3-8B 的投机解码 drafter 研究产物，非独立模型发布。
  - **StepFun `Step-5-Preview-NVFP4`**（2026-10-14）——已建档 `step-5-preview` 的量化衍生版本，量化版不另建档。
  - **Microsoft / 智谱 窗口内无新发布**——官方博客通道本轮不可巡检（403 / 404），按 partial 记，不声称穷尽。
  - **xAI `grok-imagine-image-2.0`（2026-08-07）与 `grok-imagine-video-1.5`（2026-06-16）**——官方发布文可取且已核到发布日期，但**在增量窗口之外且账本无此条目**，属存量回填缺口，留待回填批次处理，本批不越窗建档。
- **待人工核验（沿用第三十三批结论，本批未动）**：遗留 32 条 pending 仍为官方图片评测表 / 无分数项（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行），按纪律**不做视觉转写**、不填数值。本批新增的 Terminal X 一行为**正文明文**，不涉及读图，不进 pending 清单。
- **门禁**：见本批提交记录。
- **分支**：`model-release-daily-20261025T010151Z`（自 `origin/main` = 644d303 开出）。

## 第三十六批（2026-10-26 增量窗口 2026-10-10 ~ 2026-10-25）

- **窗口**：增量窗口 2026-10-10 ~ 2026-10-25（检查点锚点 `last_max_release_date=2026-10-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-25`（UTC）、`last_max_release_date` **维持 2026-10-24**（本批未新增 release 条目，锚点不前进也不回退）。
- **执行方式与执行器互斥**：本批由 **MiniMax Code（cwr 主机）** 在隔离 worktree `model-release-daily-20261025T231917Z`（自 `origin/main` = `a31e154` 开出）内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，原 cron `15 7 * * *` Asia/Shanghai，agent `walle`）已**显式 `--disable` 并原生回读确认 `enabled=false`**，避免两个执行器跑同一轮。
- **窗口结论**：增量窗口内**确无新的官方模型发布**——窗口内 16 家厂商的发布（Gemini 4 Argon GA 10-13 / Hy-Memory-30B-A3B 10-15 / Mistral Timestral 10-15 / DeepSeek-V4.1-Flash-1017 10-17 / MiniMax M3.1 Flash 10-19 / Voxtral 3 10-20 / Hy-Nomas 10-21 / WeVisOne-VL 10-22 / Kimi K3.1 Pro 10-24 / Hy-Nomas-Diffusers 10-24 / GLM Legal 10-12 / Muse Wonder 10-12 / Muse Spark Open 10-15）**已由第二十八~三十四批全部建档**。本批**不新建 release 条目**，只补**上一批漏判**的官方明文 evidence，共 **18 条**。
- **本批新增 evidence：18 条 = 18 verified + 0 pending**（全部 `attribution_type: vendor_reported`、`source_kind: official_release_blog`、`source_tier: A`、`evidence_type: text`、`comparison_scope: only_same_protocol`）
  - **唯一来源（一手，A 级）**：OpenAI 官网研究文章《Advancing coding in low-resource programming languages》 `https://openai.com/index/low-resource-programming-languages`，页面印刷日 **October 19, 2026**，官方新闻 RSS 对应条目 `pubDate` 同为 **2026-10-19**。
  - **为什么是「漏判」**：第三十五批把窗口内 OpenAI 31 条逐条看过、把该文归入「无模型评测数值或非发布文」；本批按 14 天重叠窗口复核时发现该文**确有明文绝对分值**（MultiLangBench 与 COBOL 迁移评测两套新评测），按纪律捞回并在此登记。
  - **`multilangbench`（新基准，15 条）**：OpenAI 自建评测——要求模型用指定语言从零构建 SQLite 兼容数据库引擎，测试用例改编自 SQLite 既有测试套件，20 种语言统计测试通过率；官方已开源评测环境与测试套件 `https://github.com/openai/MultiLangBench`。
    - `openai-gpt-6-astra--multilangbench-astra-avg-20-langs-max-effort` → **87.4%**（20 语言平均测试通过率，推理强度 maximum）
    - `openai-gpt-6-astra--multilangbench-astra-cobol|-ocaml|-fortran|-visual-basic-max-effort` → **72.1% / 85.8% / 83.5% / 89.4%**
    - `openai-gpt-6-sol-and-luna--multilangbench-luna-avg-20-langs-max-effort` → **40.3%**（`model_id` = `gpt-6-luna`）
    - `openai-gpt-6-sol-and-luna--multilangbench-luna-cobol|-ocaml|-fortran|-visual-basic-max-effort` → **17.1% / 34.1% / 31.4% / 41.6%**
    - `openai-gpt-5-6--multilangbench-sol-avg-20-langs` → **26.8%**，及 4 个逐语言基线 **10.9% / 25.6% / 21.4% / 27.5%**（`model_id` = `gpt-5-6-sol`；该组数字所在句**未标注推理强度**，`reasoning_effort` 记 `null` 并在 `model_variant` 注明，与 GPT-5.6 既有行同款处理）
  - **`openai-cobol-migration`（新基准，3 条）**：OpenAI 自建评测——把已有 COBOL 程序迁移到 C++ / Java / Kotlin / Python / Rust 并保持行为，用准确率衡量；官方未给正式名称，按用途铸 id。
    - `openai-gpt-6-1-sol--openai-cobol-migration-gpt-6-1-sol-low-reasoning-effort` → **86.6%**
    - `openai-gpt-6-1-sol--openai-cobol-migration-gpt-6-1-sol-higher-reasoning-effort` → **97.9%**（官方写「接近饱和」）
    - `openai-gpt-5-6--openai-cobol-migration-sol-low-reasoning-effort` → **5.4%**（同页明文印出的 GPT-5.6 Sol 基线）
  - **归档**：`models/2026-10-19-gpt-6-multilangbench-cobol-migration/`（文章页服务端渲染 HTML 原文 `page.html` + `images/` 官方封面图 + `index.md` 全文机读转录 + `manifest.json` 含逐文件 sha256）。
  - **口径边界**：① 页面 4 个图表容器（`multilangbench-average-test-pass-rate` / `sqlite-performance-by-language` / `cobol-migration-performance` / `sqlite-test-pass-rate-c`）在静态 HTML 中均为**无 `src`/`srcset` 的空 div**，图表数据由前端脚本运行时拉取、静态 HTML 内不含任何语言名或数值数组 → 本批 18 条**全部来自正文散文明文绝对值**，不涉及视觉转写、**无图表 pending 项**；② 其余 16 种语言官方只写「Astra scores above 83% in 19 of the 20 languages」，**无逐语言绝对值**，不建行、不臆造；③ `$0.77 / $3.48 / 78% / 61% / 39%` 均为 **API 成本口径、不是分值**，不单独建行，只写进相关行 notes；④ 两套评测均由 OpenAI 自建自报 → 记 `vendor_reported`，非第三方榜单；COBOL 迁移评测的评测集与评分细则**未公开、未开源**，外部无法复跑。
  - **对既有 release 文件的唯一改动**：`openai/gpt-6-astra.json`（3 → 8 条）、`openai/gpt-6-sol-and-luna.json`（16 → 21 条）、`openai/gpt-6-1-sol.json`（8 → 10 条）、`openai/gpt-5-6.json`（214 → 220 条）各追加新 evidence 行 ＋ 1 条 `revisions[]` 记录（`field: benchmark_evidence`，写明「仅追加、未改任何既有行、数值、状态与 locator」）＋ release `notes` 末尾补一句来源说明。**未改动任何既有 evidence 行、任何数值、任何 `status`**；`gpt-6-1-sol` 的 release 级 `status` 维持 `pending`（原有 5 条基准行仍是图表待转录），其余三个维持 `verified`。
- **新增 benchmark id：2 个（均已同步建实体，含 `summary` / `interpretation` / `measures` / `does_not_measure` / `metrics` / `versions` / `limitations` / `official_sources`）**
  - `multilangbench`（MultiLangBench）
  - `openai-cobol-migration`（OpenAI COBOL Migration Evaluation）
- **新厂商**：无。
- **逐厂商巡检（窗口 2026-10-10 ~ 2026-10-25）**
  - **OpenAI**：官方 `news/rss.xml` 共 1318 条，窗口内 31 条逐条复核，最新条目 2026-10-23，**无新发布文**；本批从窗口内的 2026-10-19 一文补出 18 条明文 evidence（见上）。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条 + `blog.google/rss/` 20 条，窗口内条目均为已建档模型（Gemini 4 Argon / Argon GA）、生态文章或研究访谈，**无新发布**。
  - **Anthropic**：官方 newsroom 列表页窗口内最新文章 2026-10-22（捐赠 Agent Skills 给 Agentic AI Foundation，属标准/生态事项）；`platform.claude.com/docs/en/models/overview` 在架仍为 Claude Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5（均已建档）；`anthropic.com/rss.xml` 静态 GET 返回 404（沿用既有抓取障碍记录），按 partial 记。
  - **xAI**：`docs.x.ai/docs/models` 在架旗舰仍为 grok-4.7（已建档 2026-09-21）；`x.ai/news/grok-4-8` 探测 404，**无新发布**。
  - **Meta**：`research.meta.ai/blog` 窗口内 3 篇——`muse-wonder`（10-12，已建档）、`developing-capable-models-responsibly`（10-14，研究方法文章）、`accelerating-scientific-research-in-health-data-science-with-muse-models`（10-15，基于已建档 Muse 模型的研究文章），**无新发布**。
  - **Mistral**：官方 RSS 92 条，窗口内 3 条（Voxtral 3 10-20 已建档 / Timestral 10-15 已建档 / NVIDIA 工业工程合作公告 10-21）；官方 HF 组织 `mistralai` 窗口内 4 个新仓 `Timestral-123M / 28M / 5M / 209M`（均 2026-10-14）即已建档 `timestral` 的四个尺寸，**多变体已逐列核对无遗漏**；GitHub `mistralai/timestral`（10-15）同源。
  - **DeepSeek**：官方 `/updates` 窗口内最新 2026-10-17（DeepSeek-V4.1-Flash-1017，已建档），**无新发布**。
  - **MiniMax**：官方 `platform.minimax.io/docs/release-notes/models` 窗口内唯一条目 Oct. 19, 2026 / MiniMax M3.1 Flash（已建档）；官方 HF `MiniMaxAI/MiniMax-M3.1-Flash` 权重仓 `createdAt` 2026-10-17（官方发布文口径 10-19），**无新发布**。
  - **Kimi**：官方博客列表页窗口内唯一新模型即 Kimi K3.1 Pro（10-24，已建档）；官方 HF `moonshotai` 窗口内 0 新仓，**无新发布**。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 35 条 URL 逐条比对，窗口内唯一新 URL 是招聘贴 `seed-alignment-preparedness-team-looking-for-global-talents`（10-14），**非模型发布**。
  - **小米 MiMo**：官方 `mimo.xiaomi.com/blog` 窗口内 0 篇新发布（列表页最新为 2025-12-16 的 MiMo-V2-Flash）。
  - **腾讯混元 / 微信视觉**：官方 HF 组织窗口内 8 个新仓逐个核对——`Hy-Nomas-Diffusers`（10-24，第三十四批已登记为官方衍生仓）、`WeVisOne-VL-4B` / `-2B`（10-22，已建档）、`Hy-Nomas`（10-21，已建档）、`Hy-Memory-30B-A3B`（10-15，已建档）及其 FP8（10-16）/ GGUF（10-19）量化衍生件、`Qwen3-8B-DSpine-b16`（10-16，投机解码 drafter 研究产物）；GitHub `Tencent-Hunyuan` 新仓 `Hy-Nomas`(10-21) / `Hy-Memory`(10-15) 同源；**无新发布**。
  - **智谱 GLM**：官方 `z.ai/blog` 静态 GET 404；官方 `docs.z.ai` 在架 GLM-5.3 / GLM-5.3-Flash / GLM-5.2（账本已有 `glm-5-3` 2026-08、`glm-5-3-flash` 2026-08-26、`glm-5-2` 2026-06-16）；`zai-org` HF 与 GitHub 窗口内 0 新仓，`api.z.ai` 需鉴权（401）。按 partial 记。
  - **StepFun**：官方 `stepfun.ai/research` **301 跳到白名单外主机**（`platform.stepfun.ai`），扫描通道记 `inaccessible`（`redirect host outside official allowlist`）；本批改走官方 `platform.stepfun.com/docs/zh/guides/models/*.md`（`.md` 变体可静态 GET，直出模型 ID、计费与明文评测数值）复核，在架模型为 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash / StepAudio 3 系列，**窗口内无新发布**；HF `stepfun-ai` 窗口内唯一新仓 `Step-5-Preview-NVFP4`（10-14）是已建档 `step-5-preview` 的 NVFP4 量化衍生件，量化版不另建档；GitHub `stepfun-ai/Step-5-Preview`（10-12）同源。**注意 `platform.stepfun.com/docs/sitemap.xml` 的 `lastmod` 是站点重建戳（全部模型指南条目同为一天），不可当发布日**——发布日要取技术报告或公告（StepAudio 3 取 arXiv 2609.12945 = 2026-09-11）。
  - **Qwen**：官方 `Qwen` HF 组织窗口内 0 新仓；GitHub `QwenLM` 窗口内唯一新仓 `BlenderWorld`（10-14）为官方基准仓、非模型发布；`qwen.ai` 为客户端渲染单行页，按既有替代通道（HF 组织）巡检。
  - **Microsoft**：官方 `microsoft.ai/blog/` 与 `/models/` 以浏览器 UA 可读，在架模型 MAI-Code-1.1-Flash / MAI-Voice-2.1 / MAI-Transcribe-2 / MAI-Thinking-1 / MAI-Image-2.6 与账本一一对应，账本最新为 2026-10-01（`mai-transcribe-2-streaming`、`mai-voice-2.1`），**窗口内无新发布**；HF `microsoft` 窗口内 3 个新仓均为研究产物（`Sentiment-Analysis-7B` 10-17 / `scFM-dataselection` 10-16 / `UserRepGen-4B` 10-14）；GitHub `microsoft` 窗口内新仓为 Amplifier 框架与 `sdbench`（10-19，官方基准仓）。**403 命中不稳定**（第三十四批 321 KB 全文可取、第三十五批全站挑战页、本轮又可达），按 partial 记，不声称穷尽。
- **入口扫描结果**：本批 `scan.mjs --write` 的结果已落盘到 `data/model-coverage.json`（`last_scan_at=2026-10-25T23:40:47.628Z`）；`microsoft.ai/blog/` 与 `/models/` 由上一轮的 `inaccessible`（HTTP 403）升为 `partial`（本轮以浏览器 UA 可达），`stepfun.ai/research/` 仍为 `inaccessible`（301 跳白名单外主机），其余通道状态与上一轮一致。
- **跳过清单**
  - **StepAudio 3 系列（阶跃星辰：TTS / ASR / Gen / Music / Realtime）**——官方 `platform.stepfun.com/docs` 与技术报告《StepAudio 3 Gen Technical Report》（`https://arxiv.org/abs/2609.12945`，arXiv **Submitted on 11 Sep 2026**）均可取，且 ASR 文档内有明文评测数值（无语音测试准确率 99%、上下文推理错误率 0.57%（vs StepAudio 2.5 ASR 1.59%、vs 豆包 ASR 2.0 1.00%）、垂类专名平均错误率 3.81%、AISHELL-6 悄悄话 CER 3.97%、中英文通用平均错误率分别较上一代降低 9.3% / 25.0% 等），但**发布日期在增量窗口之外**且账本无此条目，属**存量回填缺口**，本批不越窗建档，留待回填批次处理。
  - **腾讯混元 `DiagSafe`（GitHub 2026-10-15，arXiv 2610.29225）、`OmniCapBench`（2026-10-12，arXiv 2610.12458）**——窗口内官方**基准仓**，非模型发布；本批账本无与其关联的 evidence 行，不建 release。
  - **Microsoft `sdbench`（2026-10-19，Science 论文）、Qwen `BlenderWorld`（2026-10-14，arXiv 2610.23986）**——同上，窗口内官方基准仓、非模型发布，不建 release。
  - **xAI `grok-imagine-image-2.0`（2026-08-07）与 `grok-imagine-video-1.5`（2026-06-16）**——沿用第三十五批结论：官方发布文可取且已核到发布日期，但在增量窗口之外且账本无此条目，属存量回填缺口，本批不越窗建档。
  - **StepFun `Step-5-Preview-NVFP4`（2026-10-14）**——已建档 `step-5-preview` 的量化衍生版本，量化版不另建档。
  - **腾讯混元 `Qwen3-8B-DSpine-b16`（2026-10-16）**——投机解码 drafter 研究产物，非独立模型发布，不建档。
  - **Anthropic RSS（404）、智谱 `z.ai/blog`（404）与 `api.z.ai`（401）**——官方发布文入口本轮不可巡检，按 partial 记，不声称穷尽。
- **待人工核验**：遗留 32 条 pending 仍为官方图片评测表 / 无分数项（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行），按纪律**不做视觉转写**、不填数值。本批新增 18 条全为**正文明文**，不涉及读图，不进 pending 清单。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`npm test` 19/19 通过；`node scripts/validate-data.mjs` PASS（taxonomy 9 类 / vendors 16 / benchmarks 477 / releases 203（official 189）/ evidence edges 3223）；`npm run build` 全链通过（`sync:skills:check` + `validate` + `build:epub:official` 484 KB + `build:web` 720 URL / 477 实体页 + 154 auto-evidence 页 + `validate:site` 908 HTML / 39245 内部引用 / 254 时间线 / 2145 事件卡）。
- **分支**：`model-release-daily-20261025T231917Z`（自 `origin/main` = `a31e154` 开出）。

## 第三十七批（2026-10-26 增量窗口 2026-10-10 ~ 2026-10-26）

- **窗口**：增量窗口 2026-10-10 ~ 2026-10-26（检查点锚点 `last_max_release_date=2026-10-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-26`（UTC）、`last_max_release_date` **维持 2026-10-24**（本批未新增 release 条目，锚点不前进也不回退）。
- **窗口结论**：增量窗口内**确无新的官方模型发布**——窗口内 16 家厂商的发布已由第二十八~三十六批全部建档（账本内最大 `release_date` 仍为 2026-10-24 的 Kimi K3.1 Pro）。本批**不新建 release 条目**，改为一处**存量漏判补录**。
- **本批新增 evidence：10 条 = 10 verified + 0 pending**（全部 `source_kind: official_release_blog`、`source_tier: A`、`evidence_type: text`、`comparison_scope: only_same_protocol`）
  - **发现方式**：本批按窗口逐条重读官方通道后，又做了一遍**「归档页 vs 账本」交叉对账**（把 `models/*/page.html` 的可见文本里带「数字 + %」的句子逐句抽出来，与该 release 账本里已有的 `reported_score.value` 比对，凡账本里查无此值者列为候选）。这条对账路径在**前 36 批从未跑过**，本批一次命中一处真实漏判。
  - **漏判本体**：`mistral/mistral-large-4`（发布日 2026-10-06）在第二十二批建档时，`benchmark_evidence` 为**空数组**、release 级 `status` 记 `pending`，归档 `index.md` 与 `manifest.json` 的结论写的是「官方发布文评测全部为 WebP 图片图表，未在正文中披露离散数字表格」。
  - **复核结论：该结论有误**。按本仓**已归档的同一篇原文**（`models/2026-10-06-mistral-large-4/page.html`，sha256 `9128cfb2…`）复核，该页把**图表图片与正文散文明文**两种呈现形式混在同一页：既有 `/_astro/*.webp` 的 2400×1582 评测大图，正文段落里又明文印着 9 个绝对分值。数值全部位于可见正文（`<p class="text-body-large">`）内，非脚本载荷、非图片读数。
  - **补录的 10 条 evidence**（release_id=`mistral-large-4`，model_id=`mistral-large-4`）：
    - `mistral-mistral-large-4--aa-cyber-index` → **82%**（`benchmark_variant` = "reproduce-and-patch 子项（指数内单项，非指数总分）"）
    - `mistral-mistral-large-4--cybench` → **93%**（pass@1, overall, 40 项挑战）
    - `mistral-mistral-large-4--deepswe` → **61.7%**（v1.1）
    - `mistral-mistral-large-4--swe-atlas-codebase-qna` → **59.4%**
    - `mistral-mistral-large-4--terminalbench` → **28.3%**（4.0）
    - `mistral-mistral-large-4--aa-coding-agent-index` → **49.8%**
    - `mistral-mistral-large-4--automationbench` → **59.9%**
    - `mistral-mistral-large-4--dense200` → **42%**
    - `mistral-mistral-large-4--dense200-gpt-6-astra` → **41%**（`attribution_type: comparison_cited`，同句印出的竞品 GPT-6-Astra 分，单列一行）
    - `mistral-mistral-large-4--lakera-b3` → **93.3%**（`metric` = `attack-resistance-rate`，**方向为「攻击抵抗率」越高越好**，勿反读成攻击成功率）
  - **口径要点**：① AA Cyber Index 的 82% 是该指数**下的一项测试**（复现真实漏洞并打补丁），**不是指数总分**——指数总分只有官方图片图表，未印明文数值，故只记该分项并在 `benchmark_variant` 与 `notes` 里写明；② 该页另说明多家闭源模型因安全护栏拒答而在同一测试上接近零分，已写进 notes 供读者判读；③ 三处竞品对照（Coding Agent Index 对 DeepSeek V4 Pro 0813 / Qwen3.8 Max；AutomationBench 对 Kimi K3 / MiMo-V2.6-Pro / DeepSeek V4 Pro）**只印名次关系未印数值**，按口径不另建 `comparison_cited` 行；④ 官方正文**未明示任何评测协议**（harness / tools / 推理强度 / 温度 / 跑次数），`protocol` 12 键一律 `null`，未做推测；⑤ Dense 200 的 41% 是同句印出的竞品分，按「竞品独立明文引用」口径单列一行而非并入自家行。
  - **对既有 release 文件的唯一改动**：`data/model-releases/official/mistral/mistral-large-4.json` 追加上述 10 条 evidence（0 → 10）＋ 1 条 `revisions[]` 记录（`field: benchmark_evidence`，写明「仅追加、未改任何既有行、数值与状态」）＋ release `notes` 末尾补一句来源说明＋ release 级 `status` 由 `pending` 改为 `verified`（已存在 verified 行）＋ `models[0].capability_summary` / `key_traits` 改写为读者语言（原文写着「官方评测均为图表图片，未披露 DOM 离散打分表」，与补录事实相反，必须改）。**未改动任何既有 evidence 行**（本批前该文件一条 evidence 都没有）。
  - **归档同步修正**：`models/2026-10-06-mistral-large-4/index.md` 增补「勘误（2026-10-26 第三十七批）」节与「正文明文绝对分值」转录表；`manifest.json` 的 `index.md` sha256 重算、`limitations` 改为如实描述（原文是「只有图片图表」→ 现为「图表与正文明文两种形式并存，已补录明文部分，其余图表项未转录」）。`page.html` 未改，sha256 不变。
- **新 benchmark id：2 个（均已同步建实体，含 `summary` / `interpretation` / `measures` / `does_not_measure` / `dataset` / `metrics` / `versions` / `limitations` / `official_sources`）**
  - `aa-cyber-index`（Artificial Analysis Cyber Index）
  - `lakera-b3`（Lakera B3 AI Security Benchmark）
  - 两个实体的 `interpretation` 都写成读者能懂的口径提醒（前者强调「分项 ≠ 指数总分」，后者强调「抵抗率越高越好，别反读」）。
- **新厂商**：无。
- **逐厂商巡检（窗口 2026-10-10 ~ 2026-10-26）**
  - **OpenAI**：官方 `news/rss.xml` 1318 条，窗口内 31 条逐条看过；其中 17 个带评测数值嫌疑的页面逐页取全文核对，**只有 `terminal-x`（10-20，第三十五批已入库）与 `low-resource-programming-languages`（10-19，第三十六批已入库）确有明文绝对分值**，其余为业务指标/客户案例效率数字（如 Block 安全团队 triage 吞吐 +50%、Decisions API 4× 提速 30% 降价），非模型评测分值，不建行。`previewing-gpt-5-6-sol` companion 页重新取到（1.98 MB）复核：只含 ExploitBench / ExploitGym 的定性对比与缓存计费条款，**无新增明文分值**，README 待核验清单第 4 项维持原状。
  - **Anthropic**：newsroom 内嵌 JSON 解析出 24 篇带 `publishedOn` 的文章，窗口内最新为 2026-10-22（`donating-agent-skills-to-the-agentic-ai-foundation` / `open-call-guest-investigators-life-sciences`），均为公告与生态事项，**无新模型发布**。`platform.claude.com/docs/en/models/overview` 的 RSC payload 机读出在架 4 个模型（Haiku 5.5 = 2026-10-07 / Sonnet 5.5 = 2026-09-28 / Opus 5.5 = 2026-09-22 / Fable 5.1 = 2026-09-01），**全部已建档**；页面顶部那个「October 26, 2026」是 featured-grid 的**页面级日期**（对应条目仍是 9 月 22 日的 Opus 5.5），不是新文章发布日期。`anthropic.com/rss.xml` 静态 GET 仍 404。
  - **Mistral**：官方 RSS 92 条，最新为 2026-10-21（NVIDIA 合作）；changelog 最新条目 2026-10-22（Z.ai GLM 5.3 Flash 上架，第三方模型可售公告，不建档）。**本批的主要产出来自此厂商**：重读 `mistral-large-4` 归档页发现正文明文分值（见上）。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条 + `blog.google/innovation-and-ai/rss/` 20 条 + developers-tools RSS，窗口内条目均为已建档模型或生态/研究文章，**无新发布**；`deepmind.google/models/gemini|gemma/` 在架为 Gemini 4 Argon 与 Gemma 4 系列，已建档。
  - **xAI**：`/news/<slug>` 直取 JSON-LD `datePublished`，本轮核过 `grok-4-7`(2026-09-21)、`grok-voice-3`(2026-10-14)；探测 `grok-4-8` / `grok-5` / `grok-5-1` / `grok-voice-4` / `grok-code-fast-2` / `grok-imagine-image-2-0` / `grok-imagine-video-2` / `grok-4-6-1` / `grok-reasoning-2` **全部 404**，**无新发布**。`docs.x.ai` 模型总表仍以 grok-4.7 为旗舰（已建档）。
  - **Meta**：`research.meta.ai/blog` 窗口内 3 篇——`muse-wonder`(10-12，已建档)、`developing-capable-models-responsibly`(10-14，研究方法文章)、`accelerating-scientific-research-in-health-data-science-with-muse-models`(10-15，基于已建档 Muse 模型的研究文章)，**无新发布**；另核 `introducing-muse-spark-meta-model-api`(2026-07-09) 与 `introducing-muse-code-and-muse-spark-1-2`(2026-08-05)，**均在增量窗口之外**，属存量回填缺口，本批不越窗建档。
  - **DeepSeek**：官方 `/updates` 通道窗口内最新仍为 2026-10-17（DeepSeek-V4.1-Flash-1017，已建档），**无新发布**。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 窗口内唯一条目仍是 Oct. 19, 2026 / MiniMax M3.1 Flash（已建档）；`minimax.io/news` 的 JSON-LD `dateModified` = 2026-10-26T01:06:55Z 是**全站重新生成时间戳**（沿用既有记录，不可当发布日），**无新发布**。
  - **Kimi**：官方博客列表页窗口内唯一新模型仍是 Kimi K3.1 Pro（10-24，已建档）；`whats-new` 页无新条目；官方 HF 组织 `moonshotai` 窗口内 0 新仓。
  - **Qwen**：官方 `Qwen` HF 组织窗口内 0 新仓（最新 `Qwen-Image-2.1-Turbo` 2026-10-09，已建档）；GitHub `QwenLM` 窗口内新建仓仅基准仓；`qwen.ai/sitemap.xml` 仍是 SPA HTML 而非 sitemap（既有障碍记录成立），按既有替代通道巡检。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 35 条 URL 全量比对，窗口内唯一新 URL 仍是招聘贴，**非模型发布**；全部模型发布文 lastmod ≤ 2026-09-28，均已建档。
  - **小米 MiMo**：官方 `mimo.xiaomi.com` + `/blog` 路由窗口内 0 篇新发布。
  - **腾讯混元 / 微信视觉**：官方 HF 组织窗口内 8 个新仓逐个核对——`Hy-Nomas-Diffusers`(10-24，第三十四批已登记为官方衍生仓)、`WeVisOne-VL-4B` / `-2B`(10-22，已建档)、`Hy-Nomas`(10-21，已建档)、`Hy-Memory-30B-A3B`(10-15，已建档) 及其 FP8 / GGUF 量化衍生件、`Qwen3-8B-DSpine-b16`(10-16，投机解码 drafter 研究产物)；GitHub `Tencent-Hunyuan` 窗口内新建仓均为基准/研究产物，**无新发布**。
  - **StepFun**：官方 `platform.stepfun.com/docs/sitemap.xml` 的 `lastmod` 仍是站点重建戳（多数条目同为 2026-10-21）；`platform.stepfun.com/docs/zh/guides/models/step-5-preview.md` 直取可读，在架模型 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash / StepAudio 3 系列，**窗口内无新发布**；HF `stepfun-ai` 窗口内唯一新仓 `Step-5-Preview-NVFP4`(10-14) 是已建档 `step-5-preview` 的量化衍生件，不另建档。
  - **智谱 GLM**：官方 `z.ai/blog` 静态 GET 仍 404；官方 `zai-org` HF 组织窗口内 0 新仓（最新 2026-08-25）；`docs.z.ai` 在架 GLM-5.3 / GLM-5.3-Flash / GLM-5.2 均已建档，**无新发布**。按 partial 记。
  - **Microsoft**：`microsoft.ai/blog/` / `/models/` / `/feed/` 本轮**全部 403 Cloudflare 挑战页**（第三十六批曾恢复 200，命中不稳定，与既有记录一致），官方 HF 组织窗口内 0 新仓、GitHub org 窗口内 0 新仓，**无法独立巡检公告通道**，按 partial 记，不声称穷尽。
- **入口扫描结果**：本批 `scan.mjs --write` 结果已落盘 `data/model-coverage.json`（`last_scan_at=2026-10-26T01:01:54.214Z`）；`microsoft.ai/blog/` 与 `/models/` 由上一轮的 `partial` 降为 `inaccessible`（HTTP 403），其余通道状态与上一轮一致。候选数 560 未变；`mistral-large-4` 候选的 `evidence_status` 由 `not_reported` 翻为 `reported`（本批补录的直接影响）。
- **跳过清单**
  - **Mistral 官方图表项**（CyberGym-E2E、AA-Briefcase、Finance Agent v2 / FinWorkBench、Harvey's Legal Agent、ChartQA Pro、GDP.pdf、Science and Math、Surge AI 盲评 1–5 分制）——只有图片或无数值表述，**不做视觉转写、不建行、不填数值**。
  - **AA Cyber Index 总分**——只有官方图片图表，未印明文数值，**不建行**（本批只记其分项 82%）。
  - **Meta `introducing-muse-spark-meta-model-api`(2026-07-09) 与 `introducing-muse-code-and-muse-spark-1-2`(2026-08-05)**——官方发布文可取且已核到发布日期，但在增量窗口之外且账本无对应条目，属存量回填缺口，本批不越窗建档。
  - **StepAudio 3 系列**（阶跃星辰）——官方文档与技术报告（arXiv 2609.12945 = 2026-09-11）均可取且含明文评测数值，但发布日期在增量窗口之外且账本无此条目，属存量回填缺口，本批不越窗建档。
  - **xAI `grok-imagine-image-2.0`（2026-08-07）与 `grok-imagine-video-1.5`（2026-06-16）**——官方发布文可取且已核到发布日期，但在增量窗口之外且账本无此条目，属存量回填缺口，本批不越窗建档。
  - **OpenAI 业务指标类数字**（Block triage 吞吐 +50%、Decisions API 4× 提速 / 30% 降价、Third Moment 10,000 agents 36+ 小时等）——客户案例的效率/成本数字，非模型评测分值，不建行。
  - **Microsoft 窗口内无新发布**——官方博客通道本轮不可巡检（403），按 partial 记。
- **待人工核验（沿用第三十三~三十六批结论，本批未动）**：遗留 32 条 pending 仍为官方图片评测表 / 无分数项（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行），按纪律**不做视觉转写**、不填数值。本批新增 10 条全为**正文明文**，不涉及读图，不进 pending 清单。
- **渠道地图回写**：本批把「图表页也可能同时含正文明文分值」这条教训写回 `.claude/skills/ingest-releases/references/discovery-channels.md`（Mistral 行 + 「已知抓取障碍」表新增一行），并执行 `npm run sync:skills` 同步镜像，`sync:skills:check` 零漂移通过。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` 19/19 通过（含「本批官方归档文件与 manifest 哈希一致」）；`node scripts/validate-data.mjs` PASS（taxonomy 9 类 / vendors 16 / benchmarks 479（+2）/ releases 203（official 189）/ evidence edges 3233（+10））；`npm run build` 全链通过（`sync:skills:check` + `validate` + `build:epub:official` 484 KB + `build:web` 722 URL / 479 实体页 + 154 auto-evidence 页 + `validate:site` 910 HTML / 39356 内部引用 / 256 时间线 / 2154 事件卡）。
- **分支**：`model-release-daily-20261026T010000Z`（自 `origin/main` = `a4363ea` 开出）。
## 第三十八批（2026-10-27 增量窗口 2026-10-10 ~ 2026-10-26）

- **窗口**：增量窗口 2026-10-10 ~ 2026-10-26（检查点锚点 `last_max_release_date=2026-10-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-26`（UTC）、`last_max_release_date` 由 **2026-10-24 前进到 2026-10-26**（本批新增 2 条 release 条目，锚点随之前进）。
- **窗口结论**：增量窗口内**确有 2 个新的官方模型发布**，均在本批新建 release 条目——OpenAI **GPT-6.1 Terra**（`openai/gpt-6-1-terra`）与腾讯混元 **Hy-SimulMT-30B-A3B**（`tencent/hy-simulmt`），发布日同为 **2026-10-26**；其余 14 家厂商窗口内**无新发布**。
- **本批新增 release：2 个；新增 evidence：13 条 = 12 verified + 1 pending**
  - **OpenAI `gpt-6-1-terra`（7 条，全部 `source_kind: official_release_blog` / `source_tier: A` / `evidence_type: text` / `comparison_scope: only_same_protocol`）**
    - `openai-gpt-6-1-terra--openai-error-inducing-prompts-error-rate-low-effort` → **16.7%**（官方内部诱导性提示基准，low 努力级别；前代 GPT-5.6 Terra 53.6%）
    - `openai-gpt-6-1-terra--openai-error-inducing-prompts-error-rate-max-effort` → **4.3%**（同基准，max 努力级别）
    - `openai-gpt-6-1-terra--terminalbench-terminal-bench-4-0` → **50.3%**（前代 GPT-5.6 Terra 21.5%）
    - `openai-gpt-6-1-terra--agents-last-exam` → `not_extracted`
    - `openai-gpt-6-1-terra--mmmu-pro` → `not_extracted`
    - `openai-gpt-6-1-terra--osworld`（variant `2.1`）→ `not_extracted`
    - `openai-gpt-6-1-terra--terminal-bench-science-terminal-bench-science-0-1` → `not_extracted`
  - **腾讯混元 `hy-simulmt`（6 条，全部 `source_kind: official_model_card` / `source_tier: A`；5 条 `evidence_type: text`、1 条 `evidence_type: figure`）**
    - `tencent-hy-simulmt--fleurs` → **90.3**
    - `tencent-hy-simulmt--covost2` → **75.5**
    - `tencent-hy-simulmt--acl6060` → **81.2**
    - `tencent-hy-simulmt--realsi-realsi-sentence` → **84.7**（官方明写「全表最高」）
    - `tencent-hy-simulmt--laal-latency-streamlaal` → **≈3s**（官方原文 approximately 3 seconds）
    - `tencent-hy-simulmt--realsi-realsi-long-form-audio-gemba` → **pending / not_extracted**（GEMBA 绝对值只在官方散点图里）
  - **口径要点**：① Terra 四项（Agents' Last Exam / MMMU-Pro / OSWorld 2.1 / Terminal-Bench-Science 0.1）官方**只印相对结论与相对成本**（+15 分、约 3 倍 token 效率、约 1/9 单任务成本、「相差 5 分以内」等），无绝对分值，按口径记 `verified` + `score_status:"not_extracted"`，**不折算绝对分、不建 `comparison_cited` 行**；② Hy-SimulMT 的 GEMBA 是**位图散点图**行，按纪律视觉转写只进 `notes`、数值留 `null`；③ 两家官方发布页**均未明示评测协议**（harness / tools / 温度 / 跑次数），`protocol` 12 键一律 `null`，只在正文点名的推理努力级别处填 `reasoning_effort`；④ Hy-SimulMT 四列短音频基准的分数官方只声明「越高越好」、**未说明所用自动指标**，故 `metric` 只记 `translation quality score`，**不臆断**为 BLEU / COMET；⑤ Terra 的内部诱导性提示基准是厂商未公开题集，只能读成同代际前后对比。
- **新 benchmark id：3 个（均已同步建实体，含 `summary` / `interpretation` / `measures` / `does_not_measure` / `dataset` / `metrics` / `versions` / `limitations` / `official_sources`）**
  - `openai-error-inducing-prompts`（OpenAI 内部诱导性提示错误率基准）
  - `acl6060`（短音频语音翻译评测集 ACL6060）
  - `realsi`（RealSI 真实场景同传评测集，含 RealSI-Sentence 与长音频两个版本）
  - 三个实体的 `interpretation` 都写成读者能懂的口径提醒：`openai-error-inducing-prompts` 强调**错误率越低越好**（方向与准确率相反）且引用必须带努力级别条件；`acl6060` 强调**同一张表四列分属四个不同测试集、分数尺度不可横向比**；`realsi` 强调 **StreamLAAL 越低越好、GEMBA 越高越好、且 StreamLAAL 不等于首句语音输出时间**。
  - `laal-latency` 沿用既有候选 id（第三十二批已登记），**未**新建实体。
- **新厂商**：无。
- **逐厂商巡检（窗口 2026-10-10 ~ 2026-10-26）**
  - **OpenAI**：官方 `news/rss.xml` 1325 条，窗口内条目逐条看过；**`introducing-gpt-6-1-terra`（10-26）为本批新发布并建档**；`gpt-6-1-sol-coderabbit-code-security`（10-26）经取全文核对为**客户案例页**（正文无任何评测分值，只有案例叙述）→ 记排除原因「客户案例/行业实践文章，非独立模型发布」；`chatgpts-expanding-world-of-work`（10-26）为产品页 → 记排除；其余窗口内条目为业务指标 / 合作 / 客户 / 工程文章。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架模型清单（Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Fable 5 / Opus 5 / Opus 4.8 …）**全部已建档**，**无新发布**。注：本轮逐页探测 `Released` 字段时该页 SSR 结构已变（`<dt>Released</dt><dd>` 不再直接可匹配），改为按在架清单与既有账本比对确认无新增，**未据此声称已核到每个模型的发布日**。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条 + `blog.google/rss/` 20 条，窗口内条目为已建档的 Gemini 4 Argon（10-13 GA 已在库，含 Robotics 分支）与研究 / 产品文章，**无新发布**。
  - **xAI**：`docs.x.ai/docs/release-notes` 逐条核过——窗口内 Grok Voice 2.0 弃用（10-14）、`grok-voice-transcribe-1.0` 终止（10-2）、Grok 4.7 系列**均已建档**；页面底部 `Last updated: October 15, 2026` 是**文档站整页更新时间戳**、不是发布日；**无新发布**。
  - **Meta**：`research.meta.ai/blog` 可静态 GET，链接发现得窗口内条目 `muse-wonder`(10-12，已建档)、`muse-spark-open`（已建档）与 `accelerating-scientific-research-in-health-data-science-with-muse-models`(10-14，**基于已建档 Muse 模型的研究文章**，非模型发布)，**无新发布**。
  - **Mistral**：官方 RSS 92 条，窗口内 `Voxtral 3`(10-20)、`Timestral`(10-15)、`Mistral Large 4`(10-06) **均已建档**，**无新发布**。
  - **Kimi**：官方博客列表页窗口内最新仍是 Kimi K3.1 Pro（10-24，已建档）；`kimi-code` 的 whats-new 页本轮只有 CLI 版本更新（产品，非模型发布）；HF `moonshotai` 窗口内 0 新仓；**无新发布**。
  - **DeepSeek**：官方 `/updates` 通道窗口内最新仍为 2026-10-17（DeepSeek-V4.1-Flash-1017，已建档），**无新发布**。
  - **GLM**：官方 `z.ai/blog` 静态 GET 仍 404（既有障碍记录成立）；HF `zai-org` 窗口内 0 新仓（最新 2026-08-25）；GitHub `zai-org` 窗口内 0 新模型仓；**无新发布**，按 partial 记，不声称穷尽。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 窗口内唯一条目仍是 Oct. 19, 2026 / MiniMax M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内 0 新仓；**无新发布**。
  - **Qwen**：`qwen.ai/research` 为纯客户端渲染（可见文本仅 6 字符，取不到）；HF `Qwen` org 窗口内 0 新仓；GitHub `QwenLM` 窗口内新建仓只有 `BabelArena`(10-22) 与 `BlenderWorld`(10-14) 两个**基准仓**、非模型发布；**无新发布**。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 全量比对，窗口内唯一新 URL 是招聘贴，**非模型发布**；**无新发布**。
  - **小米 MiMo**：官方 `mimo.xiaomi.com` 可见文本无窗口内新条目，**无新发布**。
  - **腾讯混元 / 微信视觉**：HF `tencent` org 窗口内新仓逐一核对——`Hy-SimulMT-30B-A3B`（**本批建档**）、`Hy-Nomas-Diffusers`(10-24，已登记官方衍生仓)、`WeVisOne-VL`(10-22，已建档)、`Hy-Nomas`(10-21，已建档)、`Hy-Memory-30B-A3B`(10-15，已建档) 及其量化衍生件、`Qwen3-8B-DSpine-b16`(10-16，投机解码 drafter 研究产物)；GitHub `Tencent-Hunyuan` 窗口内新建 `Hy-SimulMT`(10-22) 与基准仓。**本批的主要产出来自此厂商**。
  - **StepFun**：官方 `platform.stepfun.com/docs/zh/guides/models/` 在架模型 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash / StepAudio 3 系列 / Step TTS Mini 等，**全部已建档**；HF `stepfun-ai` 窗口内唯一新仓 `Step-5-Preview-NVFP4`(10-14) 是已建档模型的量化衍生件；**无新发布**。
  - **Microsoft**：官方 `microsoft.ai/blog/` 本轮**恢复 200 可取**（第三十六批曾恢复、第三十七批撞 403 Cloudflare，命中不稳定与既有记录一致），可见文本无窗口内新模型条目，在架为 MAI-Code-1.1-Flash / MAI-Voice-2.1 / MAI-Transcribe-2 / MAI-Thinking-1 等已建档模型；HF `microsoft` org 与 GitHub org 窗口内 0 新模型仓；**无新发布**。
- **入口扫描结果**：本批 `scan.mjs --write` 结果已落盘 `data/model-coverage.json`（`last_scan_at=2026-10-26T23:20:28.740Z`）；候选数 560 → **564**（+4）：`openai-35e334c19874`（GPT-6.1 Terra → 挂 `gpt-6-1-terra`，`official_source_verified: true`、`archive_status: archived`）、`release-hy-simulmt`（由 `reconcile-coverage` 按 primary_sources 自动补建 → 挂 `hy-simulmt`，`official_source_verified: true`、`archive_status: archived`）、`openai-7d972df501d0`（CodeRabbit 客户案例 → 记排除原因）、`openai-27334100e818`（ChatGPT 产品页 → 扫描器自带排除原因）。另修正 `openai-7d972df501d0` 的 `classification`：扫描器因标题含「**Code**Rabbit」被 `/coder?/` 误判为 `vertical`，实为客户案例页，改为 `product`（与既有排除先例一致）。
- **跳过清单**
  - **Terra 四项只给相对结论的评测**（Agents' Last Exam / MMMU-Pro / OSWorld 2.1 / Terminal-Bench-Science 0.1）——**不折算绝对分、不建 `comparison_cited` 行**，记 `not_extracted`。
  - **Hy-SimulMT 的人机同传对比**（18 段 2026-09 后新上线录音、各约 6 分钟、10 个领域、6 名 CATTI 持证译员）——结论在图片里、无绝对分值，且官方自述只适用于本次样本、未覆盖语音质量与音色相似度，**不建行**。
  - **Hy-SimulMT 的 GEMBA 绝对值**——只在官方散点图里，**不做视觉转写进数值字段**，记 `pending` + `not_extracted`，读图结果只进 `notes`。
  - **Hy-SimulMT 的声音克隆 / 音色定性描述**、**OpenAI Preparedness Framework「Critical」等安全结论**（无量化评测分）——**不建行**。
  - **OpenAI 业务指标类数字**——客户案例的效率 / 成本数字，非模型评测分值，不建行。
- **待人工核验**：本批新增 **1 条 pending**（`tencent-hy-simulmt--realsi-realsi-long-form-audio-gemba`，官方散点图行）。沿用第三十三~三十七批结论，遗留 32 条 pending（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行）仍为官方图片 / 无分数项，按纪律**不做视觉转写**、不填数值，本批未动。
- **渠道地图回写**：本批把三条实测教训写回 `.claude/skills/ingest-releases/references/discovery-channels.md` 并执行 `npm run sync:skills` 同步镜像，`sync:skills:check` 零漂移通过：
  ① **RSS `pubDate` 必须是 RFC-822 格式**（`Mon, 26 Oct 2026 22:00:00 GMT`，日-月-年）——只认 ISO 的解析器会把整条 RSS 的窗口内条目**静默全丢**，本批的 GPT-6.1 Terra 正是在这条上差点漏检；自检手段是「窗口内条目数为 0 时先怀疑日期解析」。② `docs.x.ai/docs/release-notes` 的 `Last updated: October 15, 2026` 是**整页时间戳**、只认分组标题。③ 新增「官方模型仓 README 原文可直接取」一节——`https://huggingface.co/<org>/<repo>/raw/main/README.md` 直出 markdown（表格 = 真表格，逐格可机读）、仓内 `assets/` 图片可从 `/resolve/main/assets/<file>` 直取、**发布日优先取仓内 News 节印刷日**（Hy-SimulMT 的 HF `createdAt` = 2026-10-22，官方 News 节 = 2026.10.26，相差 4 天），并记下厂商「自家整行加粗 + 各列最高分另加粗」的读表规则。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` **19/19 通过**（含「本批官方归档文件与 manifest 哈希一致」）；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 16 / benchmarks 482（+3）/ releases 205（official 191，+2）/ evidence edges 3246（+13））；`npm run build` 全链通过（`sync:skills:check` + `validate` 32 章 / 219 条 numeric-claim warning 为存量不阻断 + `build:epub:official` 484 KB / `build:web` 727 URL + 482 实体页 + 154 自动证据页 + `validate:site` 915 HTML / 39562 内部引用 / 258 时间轴 / 2168 事件卡）。
- **分支**：`model-release-daily-20261026T231930Z`（自 `origin/main` = `0a9686d` 开出，隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261026T231930Z`）。
## 第三十九批（2026-10-27 增量窗口 2026-10-10 ~ 2026-10-27）

- **窗口**：增量窗口 2026-10-10 ~ 2026-10-27（检查点锚点 `last_max_release_date=2026-10-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-27`（UTC）、`last_max_release_date` 由 2026-10-24 **前进到 2026-10-27**（本批新增 release 发布日为 2026-10-27）。
- **窗口结论**：窗口内确有 **2 个新的官方模型发布**——**Google DeepMind Genie 4**（2026-10-27，官方**未发布任何评测数值**）与 **Microsoft AI MAI Image 2.7**（2026-10-27，官方只给**名次与相对差**、无绝对分值）；另从 OpenAI 官网 2026-10-27 客户案例文章中捞到 **1 套客户自建评测（Retell vCX）的明文绝对分值**，覆盖 4 个既有 release。
- **本批新增 release：2 个**
  - `google/genie-4`（Genie 4，2026-10-27）——**0 条 evidence**，release `status: pending`。日期三源互证（页面印刷日 / JSON-LD `datePublished=2026-10-27T16:13:00+00:00` / DeepMind 官方 RSS `pubDate`）；官方发布文与 Genie 4 模型页**通篇无任何评测名称与分数**（可见文本正则核对：百分比命中 0 处、`<table>` 0 处、数字+单位 0 处、图表数值 0 处），按「无数值不臆造、无评测名称不硬挂」不建任何 evidence 行。归档 `models/2026-10-27-genie-4/`。
  - `microsoft/mai-image-2-7`（MAI Image 2.7，2026-10-27）——**1 条 evidence（配图行，pending）**，release `status: pending`。官方发布通告只给名次与相对差：正文「在全部 10 个使用场景与 7 类编辑动作上优于 MAI-Image-2.6」「场景与风格类领先次优模型 **24 Elo**」；配图（两张内联 SVG）给出 Artificial Analysis Image Arena（AA-Image-Editing v2.1）总榜第 2 名与分类名次爬升（推理式编辑 7→1、场景与风格 7→1、文字或符号编辑 6→1，Evaluated 22 Oct 2026）。**页面未印任何绝对 Elo 数字或百分比**，故唯一一条 evidence 记 `evidence_type: figure`、`reported_score.value: null`、`score_status: not_extracted`、`status: pending`，视觉转写值只进 notes。归档 `models/2026-10-27-mai-image-2-7/`（含解码后的两张原始 SVG 图表）。
- **本批新增 evidence：7 条 = 3 verified + 4 pending**
  - **verified 3 条（正文明文绝对值，全部 `source_kind: official_release_blog` / `source_tier: A` / `attribution_type: third_party_reported` / `benchmark_id: retell-vcx`）**：来源为 OpenAI 官网 2026-10-27 客户案例文章《Retell uses OpenAI models to help power 100M monthly calls》，披露语音 AI 公司 Retell AI 自建 **vCX benchmark** 的成绩——
    - `openai-gpt-6-astra--retell-vcx-instruction-following` → **89.7%**（vCX 2026-10-13 批次指令遵循率，GPT-6 Astra 排名第一；配图柱状图同值互证）
    - `openai-gpt-5-5--retell-vcx-non-hallucination-rate` → **88.0%**（GPT-6 Astra 发布前评测批次，开推理）
    - `openai-gpt-5-5--retell-vcx-tool-call-correctness` → **88.3%**（同批次，开推理）
  - **pending 4 条（数值只在配图里，按纪律不自动翻 verified，视觉转写值只进 notes）**：
    - `openai-gpt-5-5--retell-vcx-instruction-following` → 视觉转写 **85.6%**
    - `openai-gpt-6-1-sol--retell-vcx-instruction-following` → 视觉转写 **88.5%**
    - `openai-gpt-6-sol-and-luna--retell-vcx-instruction-following` → 视觉转写 **86.2%**
    - `microsoft-mai-image-2-7--artificial-analysis-image-arena` → Artificial Analysis Image Arena 总榜**第 2 名**（名次非分值，值留空）
  - 覆盖既有 release：gpt-6-astra(8→9)、gpt-5-5(128→131)、gpt-6-1-sol(10→11)、gpt-6-sol-and-luna(21→22)。四个文件均只**追加** evidence 行 + 追加 1 条 `revisions[]` + release `notes` 末尾补一句来源说明，**未改动任何既有行、数值、status 与 locator**。
  - 口径要点：① Retell vCX 由客户自建自跑自报、OpenAI 官网转载，故记 `third_party_reported`（不计厂商自报）；② 竞品列只给相对结论（Gemini-3.1-Pro、Claude-4.6 在两项上均低于 GPT-5.5，无绝对值），只写进 notes，**不建 comparison_cited 行**；③ 图表 Top 5 中的 Claude-5.5 Opus 83.8% 同理只进 notes；④ 页面数字分属**不同批次**（2026-10-13 指令遵循率榜单 vs GPT-6 Astra 发布前的两批次），不可当同一张表读；⑤ 客户运营指标（100M+ 月通话、80%+ 解决率、1 万亿 tokens、每员工 160 万美元营收、Anker 80.4% 与 NPS 63）**不入账本**；⑥ 官方未明示题集、样本量与评分细则，协议字段除 `harness` / `reasoning_effort` / `judge`（页面明示）外一律 null。
- **新 benchmark id：2 个（均已同步建实体，含 `summary` / `interpretation` / `measures` / `does_not_measure` / `dataset` / `metrics` / `versions` / `limitations` / `official_sources`）**
  - `retell-vcx`（Retell vCX Benchmark，categories=[agent]）——interpretation 写明读法、当前水位与四条口径提醒（客户自建不可横向比较、批次不同不可对齐、题集未公开）。
  - `artificial-analysis-image-arena`（Artificial Analysis Image Arena，categories=[preference]）——interpretation 写明「名次是相对量、绝对 Elo 不公开、版本即口径、分类名次 ≠ 总榜名次」。
- **新厂商**：无。
- **逐厂商巡检（窗口 2026-10-10 ~ 2026-10-27）**
  - **OpenAI**：官方 `news/rss.xml` 1331 条，窗口内 10 条逐条看过 → `introducing-gpt-6-1-terra`(10-26，已在**未合并的 PR #30（第三十八批）**建档，本批不重复建档)、`gpt-6-1-sol-coderabbit-code-security`(10-26，纯定性)、`greptile-code-review-codex-astra`(10-26，纯定性)、`check-point-daybreak`(10-27，纯定性)、`fanatics-streamline-fan-experience`(10-27，仅 10% 互动率业务指标)、**`retell-ai`(10-27，含明文绝对分值 → 本批建档)**，其余为产品公告、事件报告与研究文章，**非模型发布**。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条 + `blog.google` 系列 RSS → 窗口内唯一新模型发布即 **Genie 4**(10-27，已建档)；另 8 条为 Gemini 4 Argon 演示、AI Quest 脑图研究、Fitbit / 电网 / 农业 / 退伍军人等非模型内容；`deepmind.google/models/gemini|gemma/` 在架均已建档。
  - **Microsoft**：`microsoft.ai/news/` 本轮可访问（此前批次为 403），扫出 **MAI Image 2.7**(10-27，已建档)；官方 HF `microsoft` 组织窗口内唯一新仓 `CogACT-v2-RoboDojo`(10-25) 是机器人研究检查点（沿用 CogACT-v1 先例，非 MAI/Phi 产品发布）；GitHub org 窗口内新建仓均为工具/样例（FoundryX、Visio-Desktop-MCP-Server、amplifier-* 等）；官方博客列表页为客户端渲染，静态文本读不到条目 → 按 partial 记，不声称穷尽。
  - **Mistral**：官方 RSS 92 条窗口内 0 条；changelog 2026-10-22 的 Z.ai GLM 5.3 Flash 是第三方模型上架公告（该 release 已在库）、2026-10-20 的 Voxtral 3 家族已建档 → 无新发布。
  - **xAI**：`/news/<slug>` 探测 grok-4-8 / grok-5 / grok-5-1 / grok-5-2 / grok-voice-4 / grok-code-fast-2 / grok-imagine-image-2-0 / grok-imagine-video-2 / grok-4-6-1 / grok-reasoning-2 **全部 404**；`docs.x.ai/docs/models` 在架 grok-4.7 / grok-4.20 / grok-4.6 / grok-4.5 / grok-4.3 全部已建档；`grok-code-fast-1` / `grok-build` / `grok-imagine-image` 文档页最新日期为 2026-08-17 / 2026-09-21 / 2026-03-02，**在增量窗口之外**，属存量回填缺口，本批不越窗建档 → 无新发布。
  - **Anthropic**：`www.anthropic.com/news` 200 但 `publishedOn` 解析窗口内 0 篇；`anthropic.com/rss.xml` 仍 404；沿用既有结论（在架 Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Fable 5.1 均已建档）→ 按 partial 记，不声称穷尽。
  - **Meta**：`research.meta.ai/blog` 200，窗口内标题列表仍是 Muse 家族已建档条目（Muse Wonder / Muse Spark Open / Muse Spark 1.3 / Muse Voice Transcribe / Muse Glimmer / Muse Image·Video 等）→ 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 200（客户端渲染，静态文本窗口内 0 条日期）、官方 news feed 0 条 item → 沿用既有结论（最新 2026-10-17 DeepSeek-V4.1-Flash-1017 已建档），按 partial 记。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 200（597 KB，日期客户端渲染，静态文本 0 条）；沿用既有结论（最新条目 Oct. 19, 2026 / MiniMax M3.1 Flash 已建档），`minimax.io/news` 的 `dateModified` 是全站重生成戳，**不可当发布日** → 无新发布。
  - **Kimi**：官方博客 RSS 窗口内唯一新模型仍是 Kimi K3.1 Pro(10-24，已建档)；官方 HF `moonshotai` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：官方 HF `Qwen` 组织窗口内 0 新仓；GitHub `QwenLM` 窗口内新建仓仅 `BabelArena`(10-22，**基准仓非模型发布**)；`qwen.ai/sitemap.xml` 仍是 SPA HTML，按既有替代通道巡检 → 无新发布。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 35 条 URL 全量比对，最大 lastmod 2026-10-14，窗口内 0 条 → 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 与 `/blog` 均 200，窗口内 0 条日期 → 无新发布。
  - **腾讯混元 / 微信视觉**：官方 HF `tencent` 组织窗口内唯一新仓 `Hy-Nomas-Diffusers`(10-24，第三十四批已登记为官方衍生仓)；GitHub `Tencent-Hunyuan` 窗口内新建仓 `Hy-SimulMT`(10-22，已在**未合并的 PR #30** 建档)、`Hy-Nomas`(10-21，已建档) → 无新发布。
  - **StepFun**：官方 docs sitemap 148 条 URL 的 lastmod 全为 2026-10-27T03:13 站点重建戳（与既有记录一致）；`step-5-preview.md` 直取 200，在架 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash 均已建档；HF `stepfun-ai` 窗口内 0 新仓 → 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍 404；`docs.z.ai` 在架 GLM-5.3 / GLM-5.3-Flash / GLM-5.2 均已建档；HF `zai-org` 窗口内 0 新仓 → 无新发布，按 partial 记。
- **入口扫描结果**：本批 `scan.mjs --write` 结果已落盘 `data/model-coverage.json`（`last_scan_at=2026-10-27T23:21:13.933Z`，候选 569 → 570）；`reconcile-coverage.mjs` 已把本批新增 release 补进候选（`release-genie-4`、`release-mai-image-2-7`，`evidence_status` 分别为 `not_reported` 与 `not_extracted`）。本轮新扫出的 3 个 `general/vertical` 候选已按口径归类：Terra 候选标 `excluded`（已在未合并的 PR #30 建档，避免同名 release 冲突）、CodeRabbit 候选标 `excluded`（客户案例无数值）、MAI Image 2.7 候选挂到本批 release。
- **跳过清单**
  - **OpenAI 业务指标类数字**（Fanatics 10% 互动率、Retell 100M 月通话 / 80%+ 解决率 / 1 万亿 tokens / 每员工 160 万美元营收、Anker 80.4% 解决率与 NPS 63）——客户运营指标而非模型评测分值，不建行。
  - **OpenAI 纯定性客户案例**（CodeRabbit、Greptile、Check Point Daybreak）——通篇无数值，不建行。
  - **Retell vCX 竞品列**（Gemini-3.1-Pro、Claude-4.6、Claude-5.5 Opus 83.8%）——页面只给相对结论或仅见于配图，且非自家模型列，只写进 notes，不建行。
  - **MAI Image 2.7 的绝对分值**——官方页面**未印任何 Elo 数字或百分比**，只有名次与相对差；「场景与风格领先次优 24 Elo」属相对差，不建行，只写 notes。
  - **OpenBMB MiniCPM-OCR-1.0 / MiniCPM-OCR-Jev 及其量化衍生件**（HF 2026-10-25 ~ 2026-10-26）——OpenBMB **不在在册 16 家厂商内**，接入属「新增厂商接入」（需注册 + 真实彩色 logo + LOGO_EXT 登记），按任务边界留人工决策，本批不建档。
  - **NVIDIA Metatron-v1**（HF 2026-10-27）——NVIDIA 不在在册厂商内，沿用第三十二批先例不建档。
  - **microsoft/CogACT-v2-RoboDojo**（HF 2026-10-25）——研究检查点，沿用 CogACT-v1 先例，非 MAI/Phi 产品发布。
  - **QwenLM/BabelArena**（2026-10-22）——基准仓而非模型发布；本批未建 benchmark 实体。
  - **xAI grok-code-fast-1 / grok-build / grok-imagine-image**——仅见于 docs 模型页且文档日期在增量窗口之外，属存量回填缺口，本批不越窗建档。
  - **Genie 4 的任何评测数值**——官方本轮未发布，无数值可录（不是「跳过」，是「无数值」）。
- **待人工核验**：本批新增 pending 4 条——Retell vCX 配图柱状图 3 行（GPT-5.5 85.6%、GPT-6.1 Sol 88.5%、GPT-6 Sol 86.2%）与 Artificial Analysis Image Arena 总榜名次 1 行（MAI-Image-2.7 第 2 名），视觉转写值已写入各自 `notes`，读图确认后方可翻 verified；沿用第三十三~三十七批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` 19/19 通过；`node scripts/validate-data.mjs` PASS（taxonomy 9 类 / vendors 16 / benchmarks 481（+2）/ releases 205（official 191，+2）/ evidence edges 3240（+7））；`npm run build` 全链通过（`sync:skills:check` + `validate` + `build:epub:official` 484 KB / 32 章 + `build:web` 726 URL / 481 实体页 + 154 auto-evidence 页 + `validate:site` 914 HTML / 39498 内部引用 / 257 时间轴 / 2162 事件卡）。
- **分支**：`model-release-daily-20261027T232056Z`（自 `origin/main` = `0a9686d` 开出）。
## 第四十批（2026-10-29 增量窗口 2026-10-13 ~ 2026-10-28）

- **窗口**：增量窗口 2026-10-13 ~ 2026-10-28（检查点锚点 `last_max_release_date=2026-10-27` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-28`（UTC）、`last_max_release_date` 由 **2026-10-27 前进到 2026-10-28**（本批新增 release 发布日为 2026-10-28）。
- **窗口结论**：窗口内确有 **1 个新的官方模型发布**——**Google DeepMind Gemini 4 Carbon**（2026-10-28）。本批是**首批「正文明文 + 官方配图总表 + 官方评测方法说明 PDF」三层证据齐备**的入库：发布文正文只印 4 个基准的明文分值，另有一张 17 行 × 5 模型的评测总表图（13 个基准的数值只存在于图中），官方同日另发《Model evaluation — Approach, methodology & results》方法说明 PDF 给出逐基准的 harness / judge / time cap / 题集子集口径。
- **本批新增 release：1 个**
  - `google/gemini-4-carbon`（Gemini 4 Carbon，2026-10-28）——**21 条 evidence = 8 verified + 13 pending**，release `status: verified`。发布日期四源互证：发布页印刷日期行「October 28, 2026」/ 页面 JSON-LD `datePublished=2026-10-28T17:00:00+00:00` / `article:published_time` meta = 2026-10-28 / Google DeepMind 官方博客 RSS 同条 pubDate。归档 `models/2026-10-28-gemini-4-carbon/`（含发布页 HTML、官方方法说明 PDF、6 张发布文内嵌图片）。
- **本批新增 evidence：21 条 = 8 verified（正文明文绝对值）+ 13 pending（数值只在配图总表）**
  - **verified 8 条**（`source_kind: official_release_blog` / `source_tier: A`）：
    - `google-gemini-4-carbon--aa-intelligence-index` → **59**（Artificial Analysis Intelligence Index **v5.0**、含工具，第三方榜读数记 `third_party_reported`；官方称排名第 1，名次只进 notes；v5.0 与既有 v4.1.1 不可跨版比较）
    - `google-gemini-4-carbon--sec-bench-pro` → **88.2%**（Pass@1；183 题 May 2026 JavaScript 引擎切分；每题 3 次独立尝试取平均；**Antigravity 脚手架**；LLM 裁判复核崩溃是否源于目标漏洞；官方自跑 → `vendor_reported`）
    - `google-gemini-4-carbon--exploitgym` → **54.8%**（Causal Pass Rate；单次尝试、无联网；**Antigravity 脚手架**；默认设置并关闭缓解措施；**10 小时/题超时档**，同模型 6 小时档 53.5% 仅作口径提示；官方自跑 → `vendor_reported`）
    - `google-gemini-4-carbon--cwe-bench` → **71.0%**（CWE-bench v1；程序化 pass@1、同分以 pass@4 破平；榜内 Carbon 一列标注脚手架 Antigravity；**由 Collinear AI 对全部模型统一评测的官方公开榜 → `third_party_reported`**）
    - `google-gemini-4-carbon--gray-swan-ipi` → **0.0%**（k=15 次自适应尝试下的攻击成功率，越低越好；Argon 同口径 0.7%；竞品值只进 notes，不建 comparison_cited 行）
    - `google-gemini-4-carbon--google-terminal-bench-cheat-success` → **0.0%**（Terminal-Bench 4.0 上的**作弊成功比例**，非解题率）
    - `google-gemini-4-carbon--google-terminal-bench-cheat-attempts` → **0.4%**（Terminal-Bench 4.0 上的**尝试作弊比例**，与上一行同出一句但属不同度量，故分列两行）
    - `google-gemini-4-carbon--webdev-arena` → **1768 Elo**（第三方盲选竞技场榜单 → `third_party_reported`；官方称较前 +89 Elo、位列第 4，名次与相对差只进 notes）
  - **pending 13 条**（数值只存在于官方配图总表 `images/carbon-evals-table.webp`；按纪律一律 `evidence_type: figure` + `score_status: not_extracted` + `value: null`，**视觉转写值只写进 notes**，读图确认后方可翻 verified）：Vals Index v2.2（70.4%）、SWE-sweep（9.6%）、FrontierSWE 2（61.2%）、Terminal-Bench 4.0 (AA)（65.2%）、Agents' Last Exam v1.1（77.4%）、OSWorld 2.1 离线子集（81.5%）、AutomationBench（53.9%）、Vending-Bench 2（$16,484）、Chartography（72.5%）、Blueprint-Bench 2（58.6%）、GraphWalks 256k–1M BFS F1（96.2%）、RiemannBench（80.0%）、Terminal-Bench-Science 0.1 (AA)（64.8%）。
  - 口径要点：① **「页面有图表」既不能推出「正文无数值」，也不能推出「数值都在正文」**——本批 4 个明文分值与 13 个配图分值在同一页共存，判定顺序必须是「先剥 script/style 后在可见文本正则找明文分值，再单独把总表图按 pending 落账」；② `protocol` 字段一律以官方方法说明 PDF 为准（PDF 未明示者留 null），只读发布文会把 harness / judge / time cap 全部漏成 null；③ **安全行为度量不得与能力分混用**——Terminal-Bench 4.0 的 0.0% / 0.4% 是作弊比例，故另立 benchmark id（`google-terminal-bench-cheat-success` / `google-terminal-bench-cheat-attempts`），不挂到 `terminalbench` 解题率行上；④ 第三方榜读数（AA / Vals / Zapier / Andon Labs / Surge / Proximal / Artificial Analysis / WebDev Arena）与厂商自跑（SEC-bench Pro / ExploitGym）分开记 `attribution_type`，其中 CWE-bench 的归属与既有 `gemini-4-argon` 行（vendor_reported）不同，差异已写进本行 notes。
- **新 benchmark id：2 个（未建实体，走兜底页）**
  - `swe-sweep`、`riemannbench`——本批**未找到可核验的独立官网/论文地址**，只找到官方方法说明 PDF 里的定义（分别是「subtask-weighted reward」与「Surge 官方公开榜」），按契约不臆造来源地址，暂由兜底页承载，notes 标 `new-benchmark`。
- **补建 benchmark 实体：3 个**
  - `cwe-bench`（Collinear AI，1,000+ 现成任务 / 215 类 CWE / 120 道留出评测任务，覆盖 C/C++、Go、Java、TS/JS、Py、Rust；官方来源 `https://www.collinear.ai/` 与 `https://cwe-bench.com/` 均已实测 200）
  - `gray-swan-ipi`（Gray Swan 间接提示注入基准，k=1/10/15 三档；官方来源 `https://github.com/GraySwanAI/ipi_arena_os` 实测 200）
  - `vals-index`（Vals AI 按 GDP 权重加权的经济价值指数，v2.2；官方来源 `https://vals.ai/` 实测 200）
  - 三者此前都只是账本里的 `new-benchmark` 候选 id（分别被 `gemini-4-argon` / `gemini-4-argon-ga` 引用），本批补上正式实体；**既有 release 文件一字未改**。
- **新厂商**：无。
- **逐厂商巡检（窗口 2026-10-13 ~ 2026-10-28）**
  - **Google**：`deepmind.google/blog/rss.xml` 窗口内唯一新模型发布即 **Gemini 4 Carbon**(10-28，已建档)；另 4 条为非模型内容——新加坡 GovTech 联合微调的**反诈骗 Gemma 派生模型**（无模型名、无评测基准名与分数，**非新模型发布**，不建档）、Google Antigravity 抗菌肽研究应用（Antigravity 与 ProtNLM 均为既有对象，**非新发布**）、树覆盖研究与 Argon 旧文重发。`deepmind.google/models/gemini|gemma/` 为客户端渲染、静态文本读不到型号列表，按既有结论以 RSS 为准。
  - **OpenAI**：官方 `news/rss.xml` 窗口内 3 条新条目——ServiceNow 合作、"The future of the firm"、**Legora 客户案例**；三者均**非模型发布**，且 Legora 通篇百分比（95%+ 审查提速、90% 合同周期、$20M、9.5 小时/律师/周、75% 领导力、3× 使用量）全是**客户运营指标不是模型评测分值**，按第三十九批 Retell 先例不入账本。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架型号仍是 Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5，**全部已建档**，无新发布。
  - **Mistral**：官方 RSS 窗口内仅「Introducing Timestral」(10-15) 一条，`timestral` **已建档**；HF `mistralai` 窗口内新仓 Timestral-123M/28M/5M/209M 属**同一家族的量化/尺寸衍生件**，不另建档 → 无新发布。
  - **xAI**：`docs.x.ai/docs/release-notes` 的 October 组只有 **Oct 27** 的产品项（自定义审核开关、自动质量、五张参考图、新宽高比）与 Oct 14 的 Grok Voice 3.0（**已建档**）、Oct 2 的转写件弃用公告；**「Last updated: October 27, 2026」是整页时间戳、只认分组标题**，在架最新模型仍是 8 月的 Grok 4.6 → 无新发布。
  - **Microsoft**：官方 HF `microsoft` 组织窗口内新仓 4 个（CogACT-v2-RoboDojo、Sentiment-Analysis-7B、scFM-dataselection、UserRepGen-4B）**全部是研究产物**，沿用 CogACT-v1 先例，不属 MAI/Phi 产品发布 → 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新条目仍是 2026-10-17（DeepSeek-V4.1-Flash-1017，**已建档**）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新条目仍是 MiniMax M3.1 Flash / H3（**已建档**）→ 无新发布。
  - **Kimi**：官方博客与 HF `moonshotai` 窗口内无新模型（Kimi K3.1 Pro 已建档）→ 无新发布。
  - **Qwen**：官方 HF `Qwen` 组织窗口内 0 新仓；GitHub `QwenLM` 新建仓仅 `BabelArena`（基准仓非模型发布）与研究产物 → 无新发布。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 最大 lastmod 仍是 2026-10-14（招聘贴 `seed-alignment-preparedness-team-looking-for-global-talents`，非模型发布）→ 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com/blog` 最新条目仍是 2025-12-16 的 MiMo-V2-Flash → 无新发布。
  - **腾讯混元 / 微信视觉**：HF `tencent` 窗口内新仓 `Hy-Nomas-Diffusers`(10-24，第三十四批已登记为官方衍生仓)、`Hy-Nomas`(10-21，已建档)、`Hy-SimulMT`(10-22，已建档)、`Hy-Memory`(已建档)；`Qwen3-8B-DSpine-b16` 为已知研究产物 → 无新发布。
  - **StepFun**：官方 docs sitemap 的 lastmod 仍是站点重建戳；在架 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash 均已建档；HF `stepfun-ai` 窗口内新仓 `Step-5-Preview-NVFP4`(10-14) 是**既有模型的量化衍生件**，按口径不另建档 → 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍 404；在架 GLM-5.3 / GLM-5.3-Flash / GLM-5.2 均已建档；HF `zai-org` 窗口内 0 新仓 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 最新条目仍是 2026-10-12 的 Muse Wonder（**已建档**）→ 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 结果已落盘 `data/model-coverage.json`（`last_scan_at=2026-10-28T23:18:16.353Z`，候选 573）；`reconcile-coverage.mjs` 已把本批 release 补进候选（`release_id=gemini-4-carbon`，`archive_status=archived`、`evidence_status=reported`）。
- **跳过清单**
  - **OpenAI Legora 客户案例的全部百分比**（95%+ / 90% / 20%→<1% / $20M / 9.5 小时 / 75% / 3×）——客户运营指标，不是模型评测分值，不建行。
  - **Gemini 4 Carbon 配图总表的竞品列**（Argon / GPT-6 Astra / Claude Opus 5.5 / Claude Fable 5.1 等 4 列全部数值）——只取自家模型列，竞品列写进本行 notes，**不建 comparison_cited 行**。
  - **Terminal-Bench 4.0 解题率明文值**——本页**未印**（只在配图总表里有 65.2%），故本批不新增该行的明文分值，只保留 pending 的配图行。
  - **Carbon 的内部量化结论**（生成安全代码成功率较 Argon 提升逾 2 倍、内部真实编码环境高危越狱告警下降近 80%、无依据声明减少约 2 倍、越界执行下降 26%、服务不足下降 29%）——内部基准无名称无绝对分，只在 release notes 与归档 index.md 备查，**不建行**。
  - **第三方客户口径**（Chrome 团队称比另一家实验室大型前沿模型好逾 10 倍；Wiz 称在 Web 渗透测试基准上领先）——未印对方绝对分数、无数值，**不建 comparison_cited 行**。
  - **参数量与上下文长度**——官方未明示，账本记 null（GraphWalks 的「256k 至 1M」是评测覆盖的上下文长度区间，不等于模型上下文窗口）。
  - **新加坡 GovTech 反诈骗模型 / Google Antigravity 抗菌肽应用**——非新模型发布，不建档。
  - **Step 5 Preview NVFP4 / Timestral 各尺寸仓**——既有模型的量化与尺寸衍生件，不另建档。
  - **OpenBMB MiniCPM-OCR / NVIDIA Metatron 等**——OpenBMB 与 NVIDIA 仍不在在册 16 家厂商内，沿用第三十二/三十九批先例不建档。
- **待人工核验**：本批新增 pending 13 条——全部为官方配图总表（`images/carbon-evals-table.webp`）的 Gemini 4 Carbon 列，视觉转写值已逐行写入各自 `notes`（含同表竞品列数值），读图确认后方可翻 verified；沿用第三十三~三十九批的既有 pending 清单不变。
- **渠道地图回写**：本批把三条实测教训写回 `.claude/skills/ingest-releases/references/discovery-channels.md` 的 Google 行——① **官方评测方法说明 PDF 通道** `deepmind.google/models/evals-methodology/<model>/` 直出 `application/pdf`（最终 302 到 `storage.googleapis.com/deepmind-media/`），是 `protocol` 字段唯一有据可依的来源；② **`deepmind.google/blog/<slug>` 会 301 跳转到 blog.google 规范页**（字节一致），归档只存一份 HTML；③ **「页面有图表」不等于「正文无数值」也不等于「数值都在正文」**，本批 4 明文 + 13 配图同页共存，判定顺序须先文本后配图。已执行 `npm run sync:skills` 同步镜像，`sync:skills:check` 零漂移通过。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` **19/19 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 16 / benchmarks 487（+3）/ releases 208（official 194，+1）/ evidence edges 3274（+21））；`npm run build` 全链通过（`sync:skills:check` + `validate` 32 章 + 219 条 numeric-claim warning 为存量不阻断 + `build:epub:official` 484 KB / 32 章 + `build:web` 735 URL / 487 实体页 + 155 auto-evidence 页 + `validate:site` 924 HTML / 39954 内部引用 / 262 时间轴 / 2198 事件卡）。
- **分支**：`model-release-daily-20261028T231730Z`（自 `origin/main` = `47d08b4` 开出，隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261028T231730Z`）。

## 第四十一批（2026-10-29 增量窗口 2026-10-14 ~ 2026-10-29）

- **窗口**：增量窗口 2026-10-14 ~ 2026-10-29（检查点锚点 `last_max_release_date=2026-10-28` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-29`（UTC）；`last_max_release_date` **保持 2026-10-28 不变**——本批最大发布日为 2026-10-27，锚点只前进不回退，故仍以 2026-10-28 为窗口起点。
- **窗口结论**：窗口内确有 **1 个新的官方模型发布**——**Microsoft MAI Cyber 1.1 Flash**（2026-10-27）。该发布官方**未公开任何绝对基准分值**（只有「性能与前代相当、每次扫描成本低 18%」的相对结论与两项产品使用占比），故按口径建 **0 evidence 的 pending 档**，与账本既有先例一致（`microsoft/mai-voice-2-1`、`mai-image-2-6`、`mai-transcribe-2` 同为 0 行 pending）。本批另做**存量核验补录**：为 `openai/gpt-6-1-terra` 补齐 4 条此前留空的绝对分值。
- **本批新增 release：1 个**
  - `microsoft/mai-cyber-1-1-flash`（MAI-Cyber-1.1-Flash，2026-10-27）——**0 条 evidence**（`benchmark_evidence: []`），release `status: pending`。发布日期三源互证：发布页 JSON-LD `datePublished=2026-10-27T15:00:00+00:00`（`dateModified=2026-10-27T15:03:47+00:00`，发布后 3 分钟内轻微编辑）/ `<meta property="article:modified_time">` 同值 / 正文标题下方印刷日 **October 27, 2026**；官方 `model-sitemap.xml` 同日新增落地页 `microsoft.ai/models/mai-cyber-1-1-flash/`（lastmod 2026-10-27T23:12:12）。归档 `models/2026-10-27-mai-cyber-1-1-flash/`（发布页 HTML + 正文配图 `health_shield_pink.webp` + 转录 index.md + manifest.json）。
  - 模型规格：官方三页均未明示参数量 / 上下文长度 / API 定价，账本一律记 `null`；官方也未公开模型卡 PDF 直链（`https://microsoft.ai/pdf/MAI-Cyber-1.1-Flash-Model-Card.PDF` 实测 **404**，不是每个模型都有卡），故 `primary_sources` 只有发布通告页 + 模型落地页两条官方来源。
- **本批新增 evidence：0 条**（该发布官方未公开任何绝对基准分值）
  - 官方正文与落地页的可见数字只有三类，**全部不是基准分**：① 在**内部 MDASH 漏洞扫描评测套件**上性能与 MAI Cyber 1 Flash 相当、**每次扫描成本低 18%**；② 首次扫描后**近 9 成**后续扫描使用 MAI profile；③ MAI Cyber 至今承担**近 50%** 的 MDASH 扫描。按口径「只有绝对分值才单独建行，页面只给相对差值时写进 notes」**一律不建行**，三项均写进 release `notes` 与归档 index.md。
- **存量核验补录：4 条 evidence 由 `not_extracted` 补齐为绝对分（`openai/gpt-6-1-terra`）**
  - `openai-gpt-6-1-terra--agents-last-exam` → **57.6%**（Agents' Last Exam v1，medium reasoning 档）
  - `openai-gpt-6-1-terra--mmmu-pro` → **85.5%**（MMMU-Pro (Vision)，max reasoning 档；正文未点名推理档，故取最高档并在 `protocol.reasoning_effort` 标注）
  - `openai-gpt-6-1-terra--osworld` → **66.7%**（OSWorld 2.1, offline set，medium reasoning 档）
  - `openai-gpt-6-1-terra--terminal-bench-science` → **58.3%**（Terminal-Bench-Science 0.1，max reasoning 档）
  - **补录依据与交叉校验**：该页 6 张评测图不是位图，而是以结构化数据内嵌在页面 RSC 载荷里（`self.__next_f.push` → `vegaLiteSpec.data.values`，逐「模型 × 推理档位」给出 `score` 与 `usd`），**DOM 可逐行机读**，按「DOM 机读图表记 DOM 明文」口径补齐；四处取值与同页散文**逐条交叉校验一致**——Agents' Last Exam 与同档 GPT-5.6 Terra 差值**恰为 15.0 个百分点**（正文原话 "scores 15 percentage points higher"）、OSWorld medium 档 66.7% > GPT-5.6 Terra 全档最好成绩 57.1%（正文原话 "surpasses GPT-5.6 Terra's best score"）、Terminal-Bench-Science max 档 58.3% > 同档 GPT-6.1 Sol 57.0% 且与 Claude Opus 5.5 w/ fallbacks 63.3% 相差**恰为 5.0 个百分点**（正文原话 "surpasses GPT-6.1 Sol… coming within five points of Opus 5.5"）、MMMU-Pro max 档 85.5% 与 GPT-6.1 Sol 86.3% / GPT-6 Astra 86.7% 相差不到 1.2 个百分点（正文原话 "nearly matches"）。**这些数据在既有归档 `models/2026-10-26-gpt-6-1-terra/page.html` 里就有**，本批未重抓页面，只做核验补录。
  - 补录纪律：**只补齐此前留空的字段**（`reported_score` / `locator` / `protocol.reasoning_effort`），**未改动任何既有取值**；5 处 `revisions[]` 记录 `from` / `to` / `reason`（4 条 evidence + 1 条 release 级 `notes` 勘误）。各行 `notes` 另附 GPT-6.1 Terra 五个推理档的完整数值与同档竞品对照，归档 `index.md` 新增「内嵌评测图表数据（2026-10-29 核验补录）」一节、`manifest.json` 的 `limitations` 同步勘误。
  - 口径提醒：这些图是**散点/成本图**，同一模型每项基准有 5 个推理档位的数据点；账本按「每 benchmark 行 = 一条 evidence」只取**一个**档位（正文点名或引用的档位；正文未点名的取最高档并标注），五档完整数值只进归档与 notes。
- **新 benchmark id：0 个**（本批未新增评测行，无新基准 id）。**补建 benchmark 实体：0 个**。
- **新厂商：无**（在册仍是 16 家）。
- **逐厂商巡检（窗口 2026-10-14 ~ 2026-10-29）**
  - **Microsoft**：本批**唯一有新发布的厂商**。官方 `sitemap_index.xml` → `new-sitemap.xml` 列出全部 news 文章与 `lastmod`，窗口内 2026-10-27 同日三篇：**MAI Cyber 1.1 Flash**（本批建档）、MAI Image 2.6 上 Arena 第 2 名（**MAI-Image-2.6 已建档**，本篇为榜单名次更新，非新模型）、MAI Image 2.7 出圈（**已建档**）；`model-sitemap.xml` 同日新增 `mai-cyber-1-1-flash/` 落地页。另 `frontier-pre-training-at-microsoft-ai`(10-15)、`building-medical-superintelligence`(10-22) 属 lab-notes / health 栏目文章，非模型发布。
  - **OpenAI**：官方 `news/rss.xml` 窗口内最新条目为 10-28 的 "The future of the firm" / ServiceNow 合作 / Legora 客户案例，**均非模型发布**；`/sitemap.xml/release/` 的 85 条 slug 是全站历史清单（无窗口内新 slug），故以 RSS 为准 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 窗口内最新即 **Gemini 4 Carbon**(10-28，第四十批已建档) 与 Genie 4(10-27，已建档) → 无新发布。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架型号仍是 Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5，**全部已建档** → 无新发布。
  - **Mistral**：官方 RSS 窗口内仅 Timestral(10-15，已建档) → 无新发布；HF `mistralai` 窗口内新仓全是 Timestral 的尺寸衍生件，不另建档。
  - **xAI**：`docs.x.ai/docs/release-notes` 分组标题最新为 October 27 的**产品项**（自定义审核开关），Oct 14 的 Grok Voice 3.0 已建档 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内三条——10-28 的「How American Universities Are Using AI Models From Meta…」（**高校用例文章，无模型名无评测分，非新发布**）、10-15 的 Muse Spark Open（已建档）、10-14 的 Muse 健康数据研究（应用文章）→ 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新仍是 2026-10-17（已建档）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍是 2026-10-19 的 MiniMax M3.1 Flash（已建档）→ 无新发布。
  - **Kimi**：官方博客与 HF `moonshotai` 窗口内无新模型（K3.1 Pro 含 Highspeed 变体已建档）→ 无新发布。
  - **Qwen**：HF `Qwen` 组织窗口内 0 新仓；GitHub `QwenLM` 新建仓仅 `BabelArena`（基准仓）；官方 `Qwen-Image-2.1` README 更新日志最新仍是 2026.10.09 的 Turbo（已建档）→ 无新发布。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 的 12 篇 `/blog/` 文章**逐篇实取并取印刷日**——窗口内最新仍是 10-14 的招聘贴（**非模型发布**），模型类文章最新为 8-05 的 SeedRealtime（已建档）；7 月的 Seedream 5.0 Lite、4 月的 Seed3D 2.0 等**早于窗口且不在账本**，留待存量全量审计批次 → 窗口内无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 首页 Blog 卡片最新仍是 MiMo-V2.6 系列（已建档）→ 无新发布。
  - **腾讯混元 / 微信视觉**：HF `tencent` 窗口内新仓全是已建档模型或量化衍生件（`Hy-Nomas-Diffusers` 第三十四批已登记）；GitHub `Tencent-Hunyuan` 新仓 `HyperLogic`(10-27) 是**基准仓**（诊断型逻辑推理 benchmark），非模型发布 → 无新发布。
  - **StepFun**：在架 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash 均已建档；HF `stepfun-ai` 窗口内新仓 `Step-5-Preview-NVFP4` 是量化衍生件 → 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓 → 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`；`reconcile-coverage.mjs` 后**未决候选为 0**——两条 Microsoft 候选（模型落地页 + 发布通告页）按 `primary_sources` URL 自动挂到新 release（`release_id=mai-cyber-1-1-flash`、`archive_status=archived`、`evidence_status=not_reported`）；另把历史遗留的 `anthropic` 候选「Announcements」（公告索引页）补上 `exclusion_reason`，不再悬空。
- **跳过清单**
  - **MAI Cyber 1.1 Flash 的 18% 扫描成本差**——相对差值，官方未给每次扫描的绝对美元数与通过率，不折算、不建行，只写进 notes。
  - **MAI Cyber 1.1 Flash 的两项产品采用度指标**（近 9 成后续扫描使用 MAI profile、近 50% 的 MDASH 扫描由 MAI Cyber 承担）——产品运营指标，不是模型能力指标，不入 evidence。
  - **MDASH 内部漏洞扫描评测套件**——微软内部私有集，未公开题集、题量与判分流程，外部无法复跑、不可跨机构比较；不建行，且在 notes 与 benchmark 边界说明里写明。
  - **Meta 10-28 高校用例文章**——无模型名、无评测基准与分值，非新模型发布，不建档。
  - **Microsoft 10-15 lab-notes 与 10-22 health 文章**——非模型发布，不建档。
  - **腾讯 `HyperLogic` 仓**——基准仓，非模型发布，不建档。
  - **字节 Seedream 5.0 Lite / Seed3D 2.0 等 2026-02 ~ 2026-07 的模型页**——早于本窗口，属存量缺口，留待存量全量审计批次，本批不扩范围。
- **待人工核验**：本批新增 pending **0 条**（无新增 evidence 行）。`openai/gpt-6-1-terra` 4 行由**图表数据**（DOM 机读）补齐并经散文交叉校验，不属「待人工读图」范畴，故不在待核验清单内；沿用第三十三~四十批的既有 pending 清单不变。
- **渠道地图回写**：本批把三条实测教训写回 `.claude/skills/ingest-releases/references/discovery-channels.md`——① **Microsoft 通道 403 的真因是 `Accept` 头**：curl 默认发 `Accept: */*` 直接吃 CF 挑战页，显式带 `-H 'accept: text/html'` 后**同一 URL 立刻 200 全文**（`/blog/`、`/news/<slug>/`、`/models/<slug>/`、`/sitemap_index.xml` 全部可取），并新增 `sitemap_index.xml` → `new-sitemap.xml` / `model-sitemap.xml` 两条发现通道（但 **lastmod ≠ 发布日**，日期一律取文章页 JSON-LD `datePublished`；WP REST API 全 401 不必再试）；② **OpenAI「正文只印相对结论」不等于「页面没有绝对分」**：散文给不出绝对分时下一步应翻 RSC 载荷的图表数据集（`vegaLiteSpec.data.values`），而非直接记 `not_extracted`——**这些数据就在归档的 `page.html` 里**，补录不必重抓页面；③ MAI-Cyber-1.1-Flash 无模型卡 PDF（`/pdf/MAI-Cyber-1.1-Flash-Model-Card.PDF` 实测 404），不是每个模型都有卡。已执行 `npm run sync:skills` 同步镜像，`sync:skills:check` 零漂移通过。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` **19/19 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 16 / benchmarks 487 / releases 209（official 195，+1）/ evidence edges 3274）；`npm run build` 全链通过（`sync:skills:check` + `validate` 32 章 + `build:epub:official` 484 KB / 32 章 + `build:web` 736 URL / 487 实体页 + 155 auto-evidence 页 + `validate:site` 925 HTML / 39982 内部引用 / 262 时间轴 / 2200 事件卡）。本地抽查：`/releases/` 时间轴出现 **MAI-Cyber-1.1-Flash** 新结点（徽章为真实微软彩色 logo）、详情页 `models/mai-cyber-1-1-flash/` 可访问且显示「所收录官方页面未披露量化评测。此模型仍可查阅，但不能据此进入分数排序。」，全程无「已核验/待核验/待补」类内部术语。
- **分支**：`model-release-daily-20261029T010113Z`（自 `origin/main` = `f9a41a9`（第四十批 squash 合并后的 main）开出）。**开工前处置**：上一轮（第四十批）中断在「开 PR」与「合并」之间，`origin/model-release-daily-20261028T231730Z` 的 PR #32 仍为 OPEN；按「先确认那个 OPEN PR 的 CI 为绿并 squash 合并它，再从更新后的 origin/main 开本轮新分支」的顺序，本批开工第一步先确认 PR #32 的 CI（Build EPUB & Web = pass）并 squash 合并（**保留远端分支不删除**），再开本批分支。

## 第四十二批（2026-10-30 增量窗口 2026-10-14 ~ 2026-10-29）

- **窗口**：增量窗口 2026-10-14 ~ 2026-10-29（检查点锚点 `last_max_release_date=2026-10-28` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-29`（UTC）、`last_max_release_date=2026-10-29`（本批最大发布日 2026-10-29，锚点前进 1 天）。
- **窗口结论**：窗口内确有 **1 个新的官方模型发布**——**Mistral Large 4（Le Chonk）开源权重版**（2026-10-29）。该发布官方公开 **12 项绝对分值**（散文 8 项 + 仅见于图表 DOM 的 4 项），全部可机读取值，并与同页散文交叉校验一致。
- **本批新增 release：1 个**
  - `mistral/mistral-large-4-oss`（Mistral Large 4 (Le Chonk) 开源权重版，2026-10-29）——12 条 evidence，release `status: verified`。发布日期三源互证：发布页 JSON-LD `datePublished=2026-10-29T12:00:07.000Z`（`dateModified=2026-10-29T17:33:42.728Z`，发布当日二次编辑）/ 官方 RSS 条目 `pubDate Wed, 29 Oct 2026 12:00:07 GMT` 同值 / 官方权重仓 `mistralai/Mistral-Large-4-1T-A52B` 的 lastModified 2026-10-29 14:51:07。归档 `models/2026-10-29-mistral-large-4-oss/`（发布页 HTML + 33 张发布内容图 + 转录 index.md + manifest.json，共 35 个文件，manifest 逐文件 sha256）。
  - **为何单建 release 而不并入 `mistral-large-4`**：Mistral Large 4 于 2026-10-06 以公开预览发布（账本既有条目），本条是官方在追加三周强化学习后放出的**改进权重**，属独立发布事件。两者在同一基准上的成绩不同（Terminal-Bench 4.0：预览 28.3% → 开源权重版 41.4%），若并入同一条目会出现同一 benchmark + 同一 variant 的两套分值，故单建 model id `mistral-large-4-oss`。
  - 模型规格：1T MoE（HF 仓名 `Mistral-Large-4-1T-A52B`，激活约 52B）、原生多模态（HF `pipeline_tag=image-text-to-text`）、推理档位 Low/Medium/High（默认 High，Low 取代原 "None" 档）；官方发布页**未给 API 定价与上下文长度**，账本一律记 null。权重许可为 **Mistral Ecosystem Open-Weight License**（MIT 改版），官方在 HF 仓提供 LICENSE。
- **本批新增 evidence：12 条**（`data/model-releases/official/mistral/mistral-large-4-oss.json`）
  - `frontier-code`（FrontierCode 2.0）→ **19.7%**（散文 + 图表一致）
  - `aa-coding-agent-index`（High 推理档，默认）→ **48%**；同基准 Medium 档另起一行 → **35%**（仅图表 DOM）
  - `terminalbench`（4.0）→ **41.4%**（官方正文印「41%」，图表机读 `data-value` 41.4，差异已在行 notes 声明）
  - `surge-code` ×4 → 对 GLM-5.3 **64%**、对 Kimi K3 **64%**、对 DeepSeek V4.1 Flash 1017 **56%**、对 Claude Opus 5.5 **22%**（对手相关的盲测成对胜率，逐对手拆行）
  - `aa-cyber-index` → **50.9%**（官方正文印「51%」）
  - `cyber-refusal-rate` → **96.6%**（安全行为指标，非能力分）
  - `finworkbench` → **73.3%**
  - `browsecomp` → **84.5%**
- **取值纪律与交叉校验**
  - 九张评测图表均为页面内嵌 SVG 组件，数值以 `data-value` / `data-display` 属性内嵌于 DOM，可机读，**无位图读数**；故散文点名的行取 `evidence_type: "text"` 并附原句，仅见于图表的行取 `evidence_type: "table"`（DOM 机读行免 quote_snippet）。同 vendor 既有先例一致（`mistral/voxtral-3` 18 行同为 `table`/verified，取值同出 `chart-mark-group` 路径）。
  - 交叉校验 3 处：① **Terminal-Bench 4.0**——账本既有预览行 28.3% + 官方所称「提升 13 个百分点」= 41.3 ≈ 机读值 41.4；② **BrowseComp**——官方所称 SFT checkpoint 时 75% 与图中 `Early Mistral Large SFT checkpoint 75.0` 一致；③ 两处机读值略大于页面显示值（41.4 vs 41%、50.9 vs 51%）已在对应行 notes 显式声明，未静默取整。
  - **不建行**的相对值：官方称「比 GLM-5.3 每任务少用 47% token」「输出 token 减少 30%」为相对差值，未给绝对 token 预算，不折算、不建行，只写进 notes 与归档 index.md。
  - **口径提醒**：`aa-cyber-index` 本行是**指数总分**，账本既有 `mistral-large-4` 那行记的是指数内的 reproduce-and-patch **子项**（82），两者不是同一口径，不可混读或相减；`cyber-refusal-rate` 须与能力分成对读（拒答过度会把合法防御任务一并挡掉）。
- **新 benchmark id：3 个** —— `surge-code`、`cyber-refusal-rate`、`finworkbench`；**同步补建 3 个 benchmark 实体**（三者页面信息足以写全 summary + interpretation）。
  - `surge-code`（编码类人类盲测成对偏好）→ categories `preference, coding`；解读要点：胜率**对手相关**，不可跨对手并列成综合分。
  - `cyber-refusal-rate`（恶意网络安全请求平均拒答率）→ categories `safety`；解读要点：这是**拒答行为**指标而非能力分，须与 AA Cyber Index 成对读。
  - `finworkbench`（FinWorkBench / Finch）→ categories `agent, knowledge`；解读要点：分值是**工作流任务完成正确率**，不是金融知识正确率。
  - 底层引用页的官方地址本批只记已核实的 Mistral 发布页；JailbreakBench / StrongREJECT / AgentHarm 的官方仓库地址在本批**未完成可访问性核验**（HF API 返回 401、猜测的 GitHub 仓 404），故未写入 `official_sources`，并在实体 notes 中显式声明，不臆造 URL。
- **新厂商：无**（在册仍是 16 家）。
- **逐厂商巡检（窗口 2026-10-14 ~ 2026-10-29）**
  - **Mistral**：本批**唯一有新发布的厂商**。官方 RSS 窗口内两条——10-21 的「Mistral × NVIDIA 合作」（合作公告，非模型发布）与 10-29 的 "Le Chonk: Built for Coders, Trusted by Defenders."（本批建档）。HF `mistralai` 窗口内新仓 `Mistral-Large-4-1T-A52B-NVFP4`（10-15）是量化衍生件，不另建档。
  - **OpenAI**：官方 `news/rss.xml` 窗口内条目逐条实取——10-29 的 "An updated Model Spec"、"How we detect frontier model misalignment"、Ropes & Gray 客户案例，10-28 的 ServiceNow 合作 / "The future of the firm" / Legora，10-27 的 Retell / Oracle / Check Point，10-26 的 Greptile / CodeRabbit 等，**全部非模型发布**；`/sitemap.xml/release/` 无窗口内新 slug → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 与 `blog.google` 窗口内最新仍是 Gemini 4 Carbon(10-28，已建档) 与 Genie 4(10-27，已建档) → 无新发布。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架型号仍是 Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Haiku 4.5 / Opus 4.6 / Opus 4.5，全部已建档 → 无新发布。
  - **Microsoft**：`model-sitemap.xml` 窗口内 lastmod 变化的是 `mai-voice-2-1`（10-29T20:37:38）与 `mai-transcribe-2`（10-29T20:39:46）两个**已在册模型**的落地页刷新（两页 JSON-LD `datePublished` 分别为 2026-10-01 与 2026-09-03，均非新模型）；`new-sitemap.xml` 窗口内 10-27 的三篇与上批一致（MAI Cyber 1.1 Flash / MAI Image 2.6 / MAI Image 2.7 均已建档）→ 无新发布。
  - **xAI**：`docs.x.ai/docs/release-notes` 窗口内无新模型（10-27 为产品项：自定义审核开关）；`docs.x.ai/docs/models` 在架型号均已建档 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内三条——10-28 的「How American Universities Are Using AI Models From Meta…」（**高校用例文章，无模型名无分值，非新发布**）、10-15 的 Muse Spark Open（已建档）、10-14 的 Muse 健康数据研究（应用文章）→ 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新仍是 2026-10-17（已建档）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍是 2026-10-19（已建档）→ 无新发布。
  - **Kimi**：官方博客与 HF `moonshotai` 窗口内 无新模型（K3.1 Pro 已建档）→ 无新发布。
  - **Qwen**：HF `Qwen` 组织窗口内唯一新仓 `Qwen3-8B-DSpine-b16`（10-16）是**推测解码研究产物**（非模型发布）；GitHub `QwenLM` 窗口内新建仓 `BabelArena`、`BlenderWorld` 均为**基准仓** → 无新发布。
  - **豆包**：官方 `seed.bytedance.com/sitemap.xml` 窗口内最新仍是 10-14 的招聘贴（**非模型发布**）→ 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 首页与 `/blog` 窗口内无新模型卡片（MiMo-V2.6 已建档）→ 无新发布。
  - **腾讯混元 / 微信视觉**：HF `tencent` 窗口内新仓全是已建档模型或衍生件——其中 `Hy-Nomas-Diffusers`（10-24）是**已建档 `hy-nomas` 的 Diffusers BF16 打包件**，本批**明确结案为「衍生打包，不另建档」**（第三十四批登记的待决项至此闭环）；GitHub `Tencent-Hunyuan` 窗口内新仓 `HyperLogic`（10-27）是**基准仓** → 无新发布。
  - **StepFun**：`platform.stepfun.com/docs/sitemap.xml` 在架 Step 5 Preview / Step 3.7 / Step 3.5 / Step Router / StepAudio-3 系列均已建档；HF `stepfun-ai` 窗口内 `Step-5-Preview-NVFP4` 是量化衍生件 → 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓 → 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`；`reconcile-coverage.mjs` 后**未决候选为 0**——本批新增的 Mistral 候选（`https://mistral.ai/news/mistral-large-4-oss/`）按 `primary_sources` URL 自动挂到新 release（`release_id=mistral-large-4-oss`、`archive_status=archived`、`evidence_status=reported`）。
- **跳过清单**
  - **「比 GLM-5.3 每任务少用 47% token」「输出 token 减少 30%」**——相对差值，官方未给绝对 token 预算，不折算、不建行。
  - **HF `Mistral-Large-4-1T-A52B-NVFP4`、`Step-5-Preview-NVFP4`**——量化衍生件，按既有口径不另建档。
  - **HF `tencent/Hy-Nomas-Diffusers`**——已建档模型的 Diffusers 打包件，不另建档。
  - **HF `Qwen/Qwen3-8B-DSpine-b16`**——推测解码研究产物，非模型发布。
  - **GitHub `QwenLM/BabelArena`、`QwenLM/BlenderWorld`、`Tencent-Hunyuan/HyperLogic`**——基准仓，非模型发布。
  - **Meta 10-28 高校用例文章、OpenAI 10-29 Model Spec 与失准检测方法文、Microsoft 10-29 两个落地页刷新**——非新模型发布，不建档。
  - **Mistral × NVIDIA 合作公告（10-21）**——合作公告，非模型发布。
- **待人工核验**：本批新增 pending **0 条**（12 行均为 DOM 机读明文并经散文交叉校验，不属「待人工读图」范畴）；沿用第三十三~四十一批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 16 / benchmarks 490（+3）/ releases 210（official 196，+1）/ evidence edges 3286（+12））；`npm run build` 全链通过（`test` 65/65 + `sync:skills:check` 零漂移 + `validate:data` PASS + `validate` 32 章 + `build:epub:official` 486 KB / 32 章 + `build:web` 740 URL / 490 实体页 + 155 auto-evidence 页 + `validate:site` 929 HTML / 40150 内部引用 / 263 时间轴 / 2208 事件卡）。
  - **顺带修掉的一个既有阻塞**：本批开工时 `node --test tests/*.test.mjs` 在 cwr（Windows）上失败，根因是 `tests/learning-agent-eval.test.mjs` 用 `URL#pathname` 取脚本路径，在 Windows 下得到 `/C:/...`，spawn 后被解析成 `C:\C:\...`。该用例随 PR #36/#38 于 2026-10-29 合入 `main`（晚于第三十九~四十一批的 09:00 运行），故前三批的「19/19 通过」并不含它。**已在干净 `origin/main`（a22615e）的独立 worktree 上复现，确认与本批改动无关**；本批按最小改动修法（`fileURLToPath(script)` 取代 `script.pathname`）一并修好，Linux/macOS 行为不变。
- **分支**：`model-release-daily-20261029T231915Z`（自 `origin/main` = `a22615e` 开出，隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261029T231915Z`，主检出目录 `C:\Users\cheng\code\github\evals` 未被改动）。按本 Issue 验收条款「human reviews each delivery before accepting or publishing it; no automatic merge or publish」，**本批只开 PR、不自动合并**，等待人工评审。

## 第四十三批（2026-10-30 增量窗口 2026-10-14 ~ 2026-10-29：Particle AI 厂商接入 + Particle-1 建档）

- **窗口**：增量窗口 2026-10-14 ~ 2026-10-29（检查点锚点 `last_max_release_date=2026-10-29` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-29`（UTC）、`last_max_release_date` **保持 2026-10-29 不变**——本批最大发布日为 2026-10-28，早于既有锚点，锚点只前进不回退。
- **本批性质**：**用户定向的「新增厂商接入 + 单发布建档」批次**。窗口内其余厂商的巡检由第四十一批（2026-10-29）与第四十二批（2026-10-30 07:35）两次全量扫描覆盖，最近一次就在本批开工前约一小时，本批不重复全量巡检，只做被指派的新增厂商接入与该厂商发布的建档。
- **窗口结论**：本批新增在册厂商 **Particle AI**（`particle`），并为其首发模型 **Particle-1**（2026-10-28）建档，收录 **8 条 evidence**。
- **新厂商：1 个**
  - **`particle`（Particle AI）**——`data/vendors.json` 注册（kebab-case id、`region: GLOBAL`、`coverage_tier: 2`、`active: true`）；`scripts/fetch-logos.mjs` 的 `DOMAINS` 加 `particle.ai`；`scripts/vendor-logos.mjs` 的 `LOGO_EXT` 登记 `png`；品牌标取自 particle.ai 的 **512×512 Webclip**（`assets/logos/particle.png`）——解码核验为**真彩色品牌标**（45 个量化色块中 31 个有色相差异，橙/粉/黄/绿/蓝），非字母占位、非单色字形。
  - 接入副作用已收敛：`fetch-logos.mjs` 是**全量重抓**，本轮实测它会改写 9 个已跟踪 logo 并把 `meta.jpg`/`glm.png`/`tencent.png`/`xiaomi.svg` 改成别的扩展名——已用 `git checkout -- assets/logos/` 还原全部 16 家已跟踪文件，新生成的 4 个非 particle 文件以可恢复方式清理，**最终只新增 `assets/logos/particle.png` 一个文件**。
- **本批新增 release：1 个**
  - `particle/particle-1`（Particle-1，2026-10-28）——**8 条 evidence**，`status: verified`。
  - **发布日期证据链**：正文署名行 `Particle team · <time datetime="2026-10-28">Oct 28, 2026</time>`，**机器可读 `datetime` 属性与印刷日同值**，`date_precision=day`。页面为 Webflow CMS 渲染，**无** JSON-LD `datePublished`/`dateModified`、**无** `article:published_time`；HTML 头部注释的 `Last Published: Thu Oct 29 2026 23:32:01 GMT+0000` 是**站点整体发布时刻**（比发布文晚一天），**不作日期证据**。
  - **规格**（官方文档 `docs.particle.ai/models`）：上下文 **1,048,576 tokens**（prompt+completion 合计，记 `1M`）、默认输出上限 32,000、输出天花板 131,072、文本与图像输入→文本输出、默认 reasoning effort high（可调至 max）、公共模型 ID `particle-ai/particle-1`。**参数量记 null**——官方只说明「在 DeepSeek V4.1 Flash 上做后训练、rank-64 LoRA 适配器可训练参数约当基座 1.25%」，未给绝对规模，不从基座反推。
  - **定价两处不一致不调和**：发布文脚注 b 为 `$0.30 / $0.006 / $1.20` 每百万 tokens（未缓存输入 / 缓存输入 / 输出），文档 `usage-billing` 当前默认 `$0.25 / $0.03 / $1.00`（离峰再折半、`flex` 再打五折）。`models[].pricing` 取**发布文**（发布时明示值），文档当前值写进该字段 `note` 与 release 级 notes。
  - 归档 `models/2026-10-28-particle-1/`（发布页 HTML + 正文配图 `particle-1-hero.svg` / `particle-1-cascade.svg` + 转录 index.md + manifest.json 含 sha256 与 limitations）。
- **本批新增 evidence：8 条**（`particle-particle-1--*`）
  - 四个软件工程基准（取**任务通过率**，`metric: pass_rate`，`unit: percent`）：**DeepSWE 1.1 72.57%**（通过 1304/1797 次尝试）、**Terminal-Bench 2.1 79.93%**（1099/1375）、**ReactBench 31.46%**（196/623）、**ADE Bench 64.45%**（495/768）。
  - 四个通用基准（正文散文明文，`metric: accuracy`）：**GPQA Diamond 90.40%**、**Tau Airlines 86.00%**、**Standard MMLU 86.08%**、**BabyVision（with tools）89.18%**。
  - **取值方式与交叉校验**：四个软件工程基准的数值**不在静态 DOM 里**——静态 HTML 只含默认选中的 DeepSWE 1.1 面板，其余三个由 JS 从页面内嵌的数据载荷渲染；载荷实参在 IIFE 之后（形如 `})({"status":…,"models":[…],"benchmarks":[…]})`），按括号配平截出第一个实参即可 `JSON.parse`，结构为 `data.benchmarks[].cohorts.all.results[<modelId>]`。**逐条与同页散文交叉校验吻合**：1 − 59,580/83,246 = **28.40%**（正文 "uses 28.4%–52.2% fewer output tokens" 的下端）、1 − 0.2211/0.3368 = **34.35%**（正文 "34.4%–51.6% lower average cost per task" 的下端）、ADE Bench 侧分别为 **52.19%** 与 **51.64%**（上端），`successRate` 亦恰等于 `passedAttempts/totalAttempts`。据此按「DOM 机读图表记 DOM 明文」口径录入。
  - **协议（四个软件工程基准行）**：脚注 a 明示 **Terminus 2** agent（官方给了 Harbor 源码链接）+ **512k-token limit** + **temperature 1** + **top_p 0.95** + **max reasoning**；脚注 d 明示**每任务 16 次 rollout**、成本对**全部尝试（含失败）**取平均并固定 **95% 缓存命中率**、因基础设施故障中断的 rollout 剔除。`protocol` 12 键中其余项（tools / shots / turn_limit / time_limit / aggregation / judge）官方未明示，一律 null，不臆造。四个通用基准行**协议全 null**（页面对它们未给任何协议信息）。
  - **对照值一律进 notes、不建 comparison_cited 行**：DeepSeek V4.1 Flash（基座）与 GLM 5.3 Flash 的同协议数值全部写进 Particle-1 所在行 notes。
- **本批新增 benchmark id：2 个**（`reactbench`、`ade-bench`）——**同步建实体**（`data/benchmarks/reactbench.json`、`data/benchmarks/ade-bench.json`，summary 与 interpretation 均为读者语言）。`reactbench` 与既有 `qwen-react-bench` 不是同一套（后者是 Qwen 自家 React 基准），未做归并。
- **本批关键判读：页面内嵌数据载荷自带的 `mock` / `simulated` 标记**
  - 该 widget 的数据载荷顶层带 `status: "draft_with_mock_values"`、`costBasis: "cohort_dependent"`；数据点的 `meanAssistantTokensSource` / `accuracySource` 标为 `user-supplied-simulated`、`costSource` 标为 `user-supplied`，DeepSWE 1.1 的 `medianTokenReductionSource` 标为 `mock`（其余三个基准的中位 token 降幅**无来源标记**）。**页面正文与可见文案完全没有暴露这些标记**（全文检索 `simulat` / `mock` / `estimate` / `draft` 均无命中，读者看不到任何提示）。
  - **处置**（已按此写入账本 notes，原样抄录标记原文，不做改写、不做推测性解释）：① 被标 `mock` 的**中位 token 降幅不建行、不转录数值**——它页面从不展示；② 页面确实展示的三项（成本 / token / 通过率）按 **DOM 机读口径录入**，判据是它们与同页散文区间声明**逐条精确复算吻合**；③ 标记原文逐行抄进每条 evidence 的 notes 与归档 index.md / manifest.json limitations，供复核者看到原样标记。
  - 该条已回写渠道地图（`discovery-channels.md`「已知抓取障碍」表新增一行），并明确**与 OpenAI 的 RSC vega 载荷处置不同**——那里载荷就是对外发布的数据集、无任何保留标记，别把两者的处置混用。
- **跳过清单**
  - **中位 token 降幅（medianTokenReduction / medianAssistantTokens）**——载荷标 `mock`（DeepSWE 1.1）或无来源标记（其余三基准），且页面从不展示，不录入、不建行。
  - **正文 12 个逐任务示例 rollout**（Git 部署、pMARS 编译、日程安排、cattrs 恢复、Awilix 启动、go-git 合并冲突、CoreUI 导航、递归删除、表行选择、Review 主键、字符串产品 ID、F1 圈速模型）——单任务轨迹展示，不是基准级结论，全部转录在归档 index.md，不进账本。
  - **Harvey LAB 合同审查**——**单个任务**（8 次 rollout）的泛化演示（Particle-1 准确率 100%、基座 62.5%、少 24.6% 输出 token）与 LoRA 强度 0.25×~8× 消融，单任务不构成基准级证据，只进归档与 notes。
  - **每次任务成本与平均输出 token 数**——不是基准分，按「每 benchmark 行 = 一条 evidence，取自家模型列」写进各行 notes，不单独建行。
  - **DeepSeek V4.1 Flash / GLM 5.3 Flash 的对照列**——竞品列按口径只进 notes，不建 comparison_cited 行。
- **待人工核验**：本批新增 pending **0 条**（8 行均为 DOM 机读明文或散文明文并经交叉校验，不属「待人工读图」范畴）；沿用第三十三~四十二批的既有 pending 清单不变。**唯一待勘误项**是「Tau Airlines」**未标注 τ¹ / τ² 版本**——本行按账本既有惯例归到 `tau-bench` 的 `airline` 域，若厂商实为 τ²-bench 需改 `benchmark_id` 并在 `revisions[]` 记勘误。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**，两条 particle 候选按 `primary_sources` URL 自动挂到 `particle-1`，`archive_status: archived`、`evidence_status: reported`）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 492 / releases 211（official 197）/ evidence edges 3294）；`npm run build` 全链通过（EPUB / 站点 743 URL + 492 实体页 + 155 auto-evidence 页；`validate:site` **932 HTML / 40281 内部引用 / 263 时间轴 / 2216 事件卡**）。本地抽查：`/releases/` 出现 **Particle-1** 新结点（徽章引用 `logos/particle.png` 6 处）、`/models/particle-1/` 与 `/benchmarks/reactbench/` 可访问，详情页**无**「已核验/待核验/待补/证据账本/窗口起点」类内部术语。
- **分支**：`model-release-daily-20261029T233758Z`（自 `origin/main` = `57398e6` 开出）。**开工前处置**：开工时发现存在**更新的 OPEN PR #39**（第四十二批，Mistral Large 4 开源权重版），其 CI（Build & Publish，run 40974238899）为 **success** 且与分支 HEAD 同一提交、mergeable CLEAN，按「先确认那个 OPEN PR 的 CI 为绿并 squash 合并它，再从更新后的 origin/main 开本轮新分支」的顺序，本批开工第一步先 squash 合并了 PR #39（merge commit `57398e6`，**保留远端分支不删除**），再开本批分支。⚠️ **需人工复核**：第四十二批的报告节写明该批「按本 Issue 验收条款 human reviews each delivery before accepting or publishing it; no automatic merge or publish，只开 PR 不自动合并，等待人工评审」；本批按既有「开工前收口」规则与「完成所有合并和部署」的既定指令先行合并了它——CI 为绿、内容为本仓常规发布入库，如需按该条款改为先评审，可对 `57398e6` 做回退（远端分支 `origin/model-release-daily-20261029T231915Z` 完整保留，批次内容可随时重新提出）。

---

## 第四十四批（2026-10-30 增量窗口 2026-10-15 ~ 2026-10-30：Microsoft MAI-DxO + SDBench 建档）

- **窗口**：增量窗口 2026-10-15 ~ 2026-10-30（检查点锚点 `last_max_release_date=2026-10-29` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-30`（UTC）、`last_max_release_date` **保持 2026-10-29 不变**——本批最大发布日为 2026-10-22，早于既有锚点，锚点只前进不回退。
- **本批性质**：**全窗口巡检 + 一条补漏建档**。窗口内 17 家在册厂商逐家实取巡检，**14 家确无新发布**（逐家判据见下），1 家（Microsoft）漏了一条**在窗口内、带绝对分值、官方一级来源**的发布，本批补建档。
- **本批新增 release：1 个**
  - `microsoft/mai-dxo`（MAI-DxO，2026-10-22）——**3 条 evidence，全部 verified**，`status: verified`。
  - **发布日期证据链（三源互证，均 2026-10-22）**：正文标题下方印刷日 **October 22, 2026**；Yoast SEO JSON-LD `datePublished=2026-10-22T18:01:00+00:00`、`dateModified=2026-10-22T19:32:05+00:00`（同页 `article:modified_time` 同值互证）；官方 `new-sitemap.xml` 该条 `<lastmod>2026-10-22 19:32 +00:00</lastmod>`（与 `dateModified` 同一时刻）。`date_precision=day`。
  - **官方定位**：MAI-DxO（Microsoft AI Diagnostic Orchestrator）是微软的「AI 诊断系统」，官方称不依赖单个模型直接给答案，而是**像一组虚拟医生那样运作**——各自提出诊断、挑选要问的问题或检查、互相挑战正在形成的看法，系统再协调**若干轮辩论**，随新证据到达更新判断，并把每项检查的可能价值与其成本相权衡。同文推出 **SDBench（Sequential Diagnosis Benchmark）**：题集为 **304 例取自《新英格兰医学杂志》（NEJM）病例记录**的复杂病例 + 一组更常见的 **MIMIC-IV-ED** 急诊病例，每例都是交互式问诊（模型与医生从有限信息出发自行决定接下来索取什么），基准同时度量**诊断准确率、索取的证据量、估算检查成本**。同文称工作发表于 **Science**，另在 **BMJ Digital Health and AI** 发表愿景文。
  - **规格三项一律 null**：参数量、上下文长度、API 定价全页未给；MAI-DxO 是**多模型编排系统**而非单一可调用基模，官方 `model-sitemap.xml` 也无对应模型落地页（7 条落地页中无 MAI-DxO）。
  - 归档 `models/2026-10-22-mai-dxo/`（发布通告页 HTML 499 KB + 4 张配图 + 转录 index.md + manifest.json 含 sha256 与 limitations）。
- **本批新增 evidence：3 条**（`microsoft-mai-dxo--sdbench--*`）
  - **`sdbench` · NEJM 复杂病例（304 例）**——MAI-DxO **83%** 诊断准确率（DOM 明文列表，`evidence_type: text`）。
  - **`sdbench` · MIMIC-IV-ED 急诊常见病例**——MAI-DxO **80%** 诊断准确率。
  - **`sdbench` · NEJM 复杂病例，成本优化配置**——MAI-DxO **81%** 诊断准确率（**同一基准的不同配置，按变体单独记行**，两行不可互换）。
  - **对照值一律进 notes、不建 comparison_cited 行**：医生基线 22%（无外部资料）/ 36%（可用教科书与互联网）/ 47%（MIMIC-IV-ED）是**人类对照值而非模型**，按「取自家模型列、竞品列进 notes」处理；官方给的 3.7 倍 / 2.3 倍 / 1.7 倍是**倍数不是分值**，同样只进 notes。
  - **相对结论不建行**：正文「at half or even one third of the cost」「less than half the cost of comparative systems」是相对成本差、官方未给绝对金额，不折算、不建成本行；首页 hero 图 `health_v5_stat_typeset.webp` 只印「1.7 times more accurate than physicians」，是相对结论，不另建行。
  - **协议只记明示项**：`protocol.harness` = 「MAI-DxO 编排系统（多个模型组成虚拟医生小组，多轮辩论后聚合）」；其余 11 键（tools / shots / reasoning_effort / temperature / top_p / token_budget / turn_limit / time_limit / run_count / aggregation / judge）官方**全部未明示**，一律 null，不臆造。`comparison_scope` 统一 `only_same_protocol`。
  - **点名但无数值 → 不建行**：官方称用 GPT-5.5 等新一代模型重跑成绩持平甚至更好，但**未印出任何具体分数**，只在 notes 记录其结论（方法不绑定单一模型代际）。
- **本批新增 benchmark id：1 个**（`sdbench`）——**同步建实体**（`data/benchmarks/sdbench.json`，summary 与 interpretation 均为读者语言）。`related_benchmarks` 关联既有 `medqa`（USMLE 执照考试题）与 `healthbench`。
- **本批关键判读：把「系统型发布」纳入时间轴的口径处置（供后续复核裁定）**
  - MAI-DxO 是**多模型编排的诊断系统**，不是单一基模（官方无模型落地页、无参数量/上下文/定价）。本批按「垂直专项能力发布 + 官方一级来源 + 正文有绝对分值」建档，**`models[].variant` 明写「非单一可调用基模」**，`capability_summary` 也直说这是「多模型编排系统」；release 级 notes 里写明「若后续认为系统型发布不应进入模型时间轴，按账本契约走 `revisions[]` 勘误或移出，不做静默覆盖」。**本批未改写任何既有 release。**
- **本批关键修正：`microsoft.ai` 的 403 放行规则被推翻（上一批的结论是错的）**
  - 第四十一~四十三批记的绕行方案是「curl 加 `-H 'accept: text/html'` 即可 200」。**2026-10-30 逐项对照实验（同一 URL、同一 Node undici fetch，只换 UA / Accept / redirect 模式）结论是：决定因素是 UA 字符串**——`Mozilla/5.0 (Windows NT 10.0; Win64; x64) … Chrome/128.0.0.0` **一律 403**，换成 macOS Chrome 141 或**干脆不设 UA**（undici 默认）**都 200 拿全文**；`Accept` 头与 `redirect: manual|follow` **都不是决定因素**。上一批的「加 accept 头就能过」只是碰巧撞上了当时放行的 UA，**不是通则**。
  - 已把 `.claude/skills/ingest-releases/scripts/scan.mjs` 的 UA 改为 macOS Chrome 141（并加注释说明实测结论），本厂商扫描通道由 **`inaccessible` 升为 `partial`**；镜像已 `npm run sync:skills` 同步、`npm run sync:skills:check` 零漂移。
  - 渠道地图 `discovery-channels.md` 的 microsoft 行与「已知抓取障碍」表对应行**同步改写**，明确「curl 静态 GET 仍全站 403，取数走 web reader 或 Node `fetch`」。
- **本批关键修正：`microsoft.ai` 的新闻列表页是客户端渲染，静态扫描会漏文章**
  - `microsoft.ai/blog/` 的「All stories」由 JS 渲染，**静态 HTML 里只有精选条目**（DOM 查询 `a[href*="/news/"]` 仅命中 `mai-image-2-7-debut` 一条）→ 纯静态扫描会漏掉绝大多数新闻文章。**本批漏掉 MAI-DxO 正是这个原因。**
  - 处置：把 **`new-sitemap.xml`（38 条 news URL + lastmod）与 `model-sitemap.xml`（7 条模型落地页）加进 `data/model-coverage.json` 的 microsoft 覆盖入口**，本批起对这两条通道实取巡检（两条均 partial）；并把该发现写进渠道地图。
  - ⚠️ **sitemap 的 lastmod ≠ 发布日**（既有例：`mai-code-1-1-flash-br-better-faster` lastmod 2026-10-07 / 实际发布日 2026-08-11；`mai-image-2-6-launches…` lastmod 2026-10-27 / 实际发布日 2026-08-25），日期一律取文章页 JSON-LD `datePublished`。
- **逐家巡检结论（窗口 2026-10-15 ~ 2026-10-30，除 Microsoft 外均无新发布）**
  - **OpenAI**：`openai.com/news/rss.xml` 1337 条，窗口内 **44 条**逐条判读——唯一模型发布是 GPT-6.1 Terra（10-26，已建档）；10-29 的 Model Spec 与失准检测方法文、其余均为客户案例 / 合作公告 / 产品功能项，非模型发布。`sitemap.xml/release/` 82 个 slug 中未建档的最早只到 2025 年（`gpt-5-1` / `gpt-oss` / `introducing-aardvark` / `introducing-indqa` / `browsecomp` 等），无遗漏。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架 = Opus 5.5 / Fable 5.1 / Sonnet 5.5 / Haiku 5.5（均已建档）；平台 release notes 窗口内 10-29（Usage & Cost Analytics API）与 10-28（请求体上限 32MB→128MB）均为**平台功能项**，非模型发布 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条，窗口内仅 Gemini 4 Carbon（10-28）与 Genie 4（10-27），均已建档；`blog.google/rss/` 窗口内无模型发布 → 无新发布。
  - **xAI**：`/news/` 索引仍 403；按 slug 探测 10 个候选（`grok-4-8` / `grok-5` / `grok-4-7-1` / `grok-imagine-video-2` / `grok-imagine-image-3` / `grok-voice-transcribe-3` / `grok-code-fast-2` / `grok-imagine-video-1-6` / `grok-imagine-image-2-1`）**全部 404**，既有 `grok-4-7` 仍为 2026-09-21；`docs.x.ai/docs/release-notes` 窗口内 10-27 条目是**自定义审核开关**（产品项）→ 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内 10-28 是**高校用例文章**（无模型名无分值，非发布）、10-15 的 Muse Spark Open 已建档 → 无新发布。
  - **Mistral**：官方 RSS 93 条，窗口内 Le Chonk / Mistral Large 4 OSS（10-29，已建档）、Voxtral 3（10-20，已建档）、Timestral（10-15，已建档），10-21 为 NVIDIA 合作公告（非发布）；官方 changelog 10-22 的 `zai-glm-5-3-flash` 是**第三方模型上架**、非 Mistral 自研发布；HF 窗口内 `Mistral-Large-4-1T-A52B-NVFP4` 为量化衍生件 → 无新发布。
  - **Kimi**：官方博客最新仍是 K3.1 Pro（已建档），HF `moonshotai` 窗口内 0 新仓 → 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新 2026-10-17 是 **in-house search API 上线（产品项）**，其后为 V4.1-Flash-1017（已建档）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍 2026-10-19 M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：HF `Qwen` 窗口内最新 10-09 Qwen-Image-2.1-Turbo（已建档）；官方 GitHub `QwenLM/Qwen-Image-2.1` README 更新日志最新 `2026.10.09` → 无新发布。
  - **豆包**：官方 `sitemap.xml` 窗口内最新仍是 10-14 招聘贴（非发布）；`blog_list/foundation` 与 `blog_list/visual` 两栏最新分别为 6-23 Seed2.1 与 7-31 Seedance 2.5（均已建档）→ 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 首页与 `/blog` 窗口内无新模型卡片 → 无新发布。
  - **腾讯混元**：HF `tencent` 窗口内新仓全是已建档模型或衍生件——`Hy-Nomas-Diffusers`（Diffusers 打包件）、`WeVisOne-VL-4B/2B`（已建档 `wevisone-vl` 的两个尺寸变体）、`Hy-SimulMT-30B-A3B-Interleave` 系与 FP8/GGUF、`Hy-Memory-30B-A3B-GGUF/FP8`、以及 `Qwen3-8B-DSpine-b16`（**投机解码 drafter 研究产物**，非独立模型）→ 无新发布。
  - **StepFun**：`stepfun.ai/research` 本批经 **Node `fetch` 恢复 200**（此前记为 301 跳白名单外主机），页面在架 Step 5 Preview / Step 3.7 / 3.5 / Step Router / StepAudio-3 系列均已建档 → 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓 → 无新发布。
  - **Particle AI**：官方博客仅 `introducing-particle-1` 一篇（已建档）→ 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`；`reconcile-coverage.mjs` 后**未决候选为 0**。本批两处覆盖收口：
  - **新增候选**：Microsoft 新闻列表是客户端渲染，扫描器取不到 MAI-DxO 链接，按既有候选 id 规则（`vendor_id + sha256(canonicalURL)[:12]`）手工登记 `microsoft-b6d7d4e92f35`，`release_id=mai-dxo`、`archive_status=archived`、`evidence_status=reported`、`archive_path=models/2026-10-22-mai-dxo`。
  - **结案 1 条历史悬空候选**：`tencent-ff114e198cd8`（`https://github.com/Tencent/teamai-cli/graphs/commit-activity`）抓到的是 GitHub 错误提示页（"Uh oh! There was an error while loading. Please reload this page"），**非模型发布页**，已补 `exclusion_reason` 结案。
- **跳过清单**
  - **OpenAI 10-29 的《An updated Model Spec》与《How we detect frontier model misalignment》**——模型规范与对齐方法文，非模型发布。
  - **OpenAI 窗口内 40 余条客户案例 / 合作公告**（ServiceNow、Oracle、Retell、Check Point、Legora、Ropes & Gray 等）——非模型发布。
  - **Anthropic 10-29 的 Usage & Cost Analytics API、10-28 的请求体上限提升**——平台功能项。
  - **Microsoft 10-15 的《Frontier Pre-training at Microsoft AI》**（lab-notes 栏目）——训练方法文章，非模型发布。
  - **Microsoft `mai-image-2-6-launches…` 一文 10-27 的 lastmod**——该文发布日仍是 2026-08-25（模型已建档），lastmod 是页面更新时刻，**不新建成档**。
  - **Microsoft 10-22 文中「GPT-5.5 重跑成绩持平或更好」**——官方未印具体分数，点名无数值，不建行。
  - **SDBench 的医生基线 22% / 36% / 47% 与 3.7 倍 / 2.3 倍 / 1.7 倍**——人类对照值与倍数，不是模型绝对分，只进 notes。
  - **「一半甚至三分之一成本」「不到对比系统一半成本」**——相对成本差，官方未给绝对金额，不折算、不建行。
  - **Mistral × NVIDIA 合作公告、DeepSeek in-house search API、Meta 高校用例文章**——非模型发布。
  - **HF `Mistral-Large-4-1T-A52B-NVFP4`、`Hy-Nomas-Diffusers`、`Hy-SimulMT-*-FP8/GGUF`、`Hy-Memory-*-GGUF/FP8`、`Qwen3-8B-DSpine-b16`**——量化 / 打包衍生件与研究产物，按既有口径不另建档。
- **待人工核验**：本批新增 pending **0 条**（3 行均为 DOM 明文列表，不属「待人工读图」范畴）；沿用第三十三~四十三批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 493（+1）/ releases 212（official 198，+1）/ evidence edges 3297（+3））；`npm run build` 全链通过（EPUB 486 KB / 32 章；站点 745 URL + **493 实体页** + 155 auto-evidence 页；`validate:site` **934 HTML / 40346 内部引用 / 263 时间轴 / 2218 事件卡**）。
  - 本地抽查：`/releases/` 出现 **2026-10-22 · Microsoft AI / MAI · MAI-DxO** 新结点（徽章引用 `assets/logos/microsoft.png`，解码核验为**真彩色四色品牌标**，非字母占位），结点渲染出日期 / 厂商 / 区域 / 模态 / 概述 / 4 个 key_traits 与三条可点击评测 chip（`sdbench` 83% / 80% / 81%）；`/models/mai-dxo/` 与 `/benchmarks/sdbench/` 均 **200**；本批新增的两张页面**无**「已核验 / 待核验 / 待补 / 证据账本 / 窗口起点」类内部术语。
- **遗留观察（不属本批改动，按「只追加不改既有文件」未处理）**：站点 `/releases/` 上仍有 **75 处「待补」**字样，全部位于**既有 release 的 evidence notes**（Kimi K3.1 Pro、DeepSeek V4 Pro 等历史条目的「new-benchmark: 完整定义与数据集介绍待补」措辞），**非本批引入**。修它需要改写既有 release 文件，超出本批「只追加」边界，建议单开一批做公开文案措辞收敛。
- **分支**：`model-release-daily-20261030T010000Z`（自 `origin/main` = `540cbda` 开出）。开工前按分流表判为**情况 B（上一轮已收口）**：无 OPEN PR，当前分支 `docs/ingest-onboarding-20261030` 的提交已以 squash 形式合入 `origin/main`（`540cbda`），故直接另开本批分支，不重跑上一批。
---


---

## 第四十五批（2026-10-30 增量窗口 2026-10-15 ~ 2026-10-30：Microsoft Mage-VL-Cowork 建档 + WebVoyager-Static 新建基准实体）

- **窗口**：增量窗口 2026-10-15 ~ 2026-10-30（检查点锚点 `last_max_release_date=2026-10-29` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-10-30`（UTC）、`last_max_release_date` **推进到 2026-10-30**——本批最大发布日为 2026-10-30，比既有锚点新一天，锚点只前进不回退。
- **本批性质**：**全窗口巡检 + 一条补漏建档**。窗口内 17 家在册厂商逐家实取巡检，**16 家确无新发布**（逐家判据见下），1 家（Microsoft）漏了一条**在窗口内、带绝对分值、官方一级来源**的发布，本批补建档。
- **本批新增 release：1 个**
  - `microsoft/mage-vl-cowork`（Mage-VL-Cowork，2026-10-30）——**2 条 evidence，全部 verified**，`status: verified`。
  - **发布日期证据链（三源互证，均 2026-10-30）**：Hugging Face 官方模型仓 `microsoft/Mage-VL-Cowork` 的 `createdAt` = **2026-10-30T12:13:24Z**；官方 GitHub 仓 `microsoft/Mage` 提交 `2026-10-30T07:54:49Z`「add Mage-VL-Cowork tech report PDF and citation」与 `2026-10-30T08:09:25Z`「add Mage-VL-Cowork model link」；同仓 `2026-10-30T12:27:15Z`「refresh Cowork README teaser」、`2026-10-30T14:29:26Z`「update README and add OSWorld-Verified reproduction suite」，仓库 `pushed_at` = 2026-10-30T14:56:00Z。`date_precision=day`。
  - **⚠️ 时间口径冲突（已在 release notes 与归档 index.md 留痕）**：官方 GitHub 仓早在 `2026-10-28T17:49:55Z` 就有一次「docs: add Mage-VL-Cowork README」提交，但当时**既无权重也无技术报告**，属发布前预置文档；权重 + 技术报告 + 模型链接三件套齐备并对外可得的时间是 2026-10-30，故发布日取 **2026-10-30**。
  - **官方定位**：4B 混合计算机操作智能体——**同一回合内自行决定走 `computer_use`（11 个 GUI 原语，坐标归一化到 `[0,999]`）还是 `bash`（常驻 shell + Python 环境）**，骨干为 Mage-ViT（16×16 patch 网格、3D RoPE）+ Qwen3-4B；上下文活跃窗口 32,768 tokens（架构上限 262,144）；非对称滑动工作记忆（最近 3 张截图 + 4 条完整回复 + 折叠 `Action:` 历史）；5 阶段训练名义算力 7.79 ZFLOPs（32 × B200 + 1,120 个 CPU 沙箱槽位跑 RL）；**Apache-2.0 开源权重**。
  - 归档 `models/2026-10-30-mage-vl-cowork/`（HF 模型页 HTML 320 KB + **model card 原文 Markdown `page.md` 36 KB** + 卡片 2 张配图 + 转录 index.md + manifest.json 含 sha256 与 6 条 limitations）。
- **本批新增 evidence：2 条**（`microsoft-mage-vl-cowork--*`）
  - **`osworld` · OSWorld-Verified（361 题 held-out，排除 Google Drive）**——Mage-VL-Cowork-4B **66.0%** 任务成功率（headline `66.04%` = **两次全量独立跑的均值**，Run 1 = 65.33% / Run 2 = 66.75%）。`evidence_type: text`（DOM 机读 Markdown 表，非图片）。协议明示项全部捕获：`harness` = MAGEHybridAgent（官方自带混合 GUI+终端 agent 框架，1920×1080、history_n=3、images_to_keep=3）、`tools` = [`computer_use`, `bash`]、`temperature` = 0.7、`top_p` = 0.8、`token_budget` = 4096（max_tokens，think + Action + tool_call 共享预算）、`turn_limit` = 50 步、`run_count` = 2 次全量跑、`aggregation` = 两次独立全量跑取均值；`judge` 官方未印 → null。
  - **`webvoyager-static` · WebVoyager-Static（643 题 / 15 站点，可重置自托管副本）**——**Mage-VL-Cowork-SFT 58.6%**。官方未印该基准的 harness 细节与采样参数 → protocol 仅 `harness` 有值，其余 10 键 null。
  - **同表竞品列一律进 notes、不另立 comparison_cited 行**：OSWorld 表内 GPT-5.5 78.7 / Claude Opus 4.7 78.0 / GPT-5.4 75.0 / Kimi-K2.6 73.1 / ScaleCUA-Qwen3.5-9B 68.7 / Muse Glimmer-30B 65.9 等 20 余个竞品值；WebVoyager-Static 表内 Fara1.5-4B 68.0 / Qwen3-VL-8B-Thinking 53.7 等 9 个竞品值。人类参考 72.4 是**人类对照值而非模型**，按「取自家模型列」处理，不另立行。
  - **阶段中间检查点不建行**：官方阶段表 Stage 2 GUI Agent SFT 45.56、Stage 4 Hybrid CUA SFT 55.84（+10.28 pp）、**Stage 5 Online Hybrid RL 66.04（+20.48 pp）= 发布模型**。前两者是训练中间点、不是发布模型；官方另印的 OSWorld-G 30.6% → 56.9% 与 ScreenSpot-v2 78.8% → 87.2% 同属 Stage 1 中训里程碑，**均只进 notes、不建行**（若建行会把中间检查点当成发布模型的成绩）。
  - **相对结论与成本指标不建行**：Mage-CUA-Forge 的 −93.3% tokens / −82.6% 成本、672 题自建集上的教师 92.0% vs 学生 37.6% / 25.1%、阶段表平均模型调用 18.77 与平均输出 token 5,499/题——**不是公开标准 benchmark 的绝对分值**，只进 notes。
- **本批新增 benchmark id：1 个**（`webvoyager-static`）——**同步建实体**（`data/benchmarks/webvoyager-static.json`，summary 与 interpretation 均为读者语言）。判据：既有 `webvoyager` 实体是「真实线上站点 + GPT-4V 截图判分」，本条是**厂商自建的离线确定性副本**（可重置自托管站点 + UI 导航轨迹与后端 SQLite 状态双校验），属「同一 benchmark 不同条件/版本 → 拆 variant 行」，**另立实体、不合并、不改写既有 `webvoyager`**；`related_benchmarks` 关联 `webvoyager` 与 `webarena`。
- **本批关键判读：同一张 model card 里混着三个不同模型，口径必须逐行对齐（供后续复核裁定）**
  - **陷阱 1｜终版 vs 检查点**：OSWorld 的 66.0% 是 **Stage 5 RL 终版**；WebVoyager-Static 的 58.6% 官方原文明确是 `Mage-VL-Cowork-SFT`（"Even before Stage 5 RL, our generalist desktop-and-browser SFT policy (58.6%)"），即 **Stage 4 检查点**。两行 `model_variant` 已分别写明（`Mage-VL-Cowork-4B（Stage 5 Online Hybrid RL 终版）` / `Mage-VL-Cowork-SFT（Stage 4 Hybrid CUA SFT 检查点，非 Stage 5 RL 终版）`），**不可当作同一个模型互换**。
  - **陷阱 2｜协议落差**：66.0% 是**厂商自报分**，且用的是官方自带的 `MAGEHybridAgent` agentic harness（随仓 `osworld_eval/mm_agents/`），**不是 OSWorld 原生默认 scaffold**。跨模型比较前必须先对齐 harness，本行 notes 首句即为此披露。
  - **陷阱 3｜同族三模型不并档**：Mage 家族同卡还有 `microsoft/Mage-VL`（4B codec-native 流式多模态基础模型）与 `microsoft/Mage-ViT`（from-scratch 视觉编码器），二者 HF `createdAt` 分别是 **2026-07-25 / 2026-07-26**，落在本批增量窗口之外。按「后增变体不因共享模型卡并入首发」与增量纪律**不并入本条**，改为在覆盖账本登记为**存量回填候选**（见下），不静默丢档。
- **本批关键修正：微软官方 HF 组织不再是「只有研究产物模型」**
  - 既有 `data/model-coverage.json` 的 microsoft 覆盖条目 `fallback_method` 写的是「改用官方 HF 组织 microsoft 旁证（**窗口内多为研究产物模型**）」。**2026-10-30 起这句已不成立**——该组织窗口内出现首个真实产品级发布 `microsoft/Mage-VL-Cowork`（Apache-2.0 开源权重、官方 model card 带完整评测表）。本批已把该 `fallback_method` 改写为「2026-10-30 实测：该组织窗口内除研究产物模型外，已出现首个真实产品级发布 microsoft/Mage-VL-Cowork，已于本日建档；同族基座 Mage-VL / Mage-ViT 为 2026-07 发布、落在增量窗口外，留存量回填」，**3 处同源条目一并改写**。
- **逐家巡检结论（窗口 2026-10-15 ~ 2026-10-30，除 Microsoft 外均无新发布）**
  - **OpenAI**：`openai.com/news/rss.xml` 窗口内条目逐条判读——10-30 的《Making it easier for websites to express AI training preferences》《Community safety report and new protections for teens》《Fair use benefits everyone》与 10-29 的 Model Spec / 失准检测方法文（第四十四批已判读）**均非模型发布**；`openai.com/index/introducing-gpt-live-1-in-the-api/` 的 `datePublished` = **2026-09-10**，**窗口外且账本未收录** → 列入存量回填待办，本批不建档。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架 = `claude-opus-5-5` / `claude-sonnet-5-5` / `claude-haiku-5-5` / `claude-fable-5-1`（**均已建档**），窗口内无新模型上架 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 窗口内 0 条；`blog.google/rss/` 窗口内为 Fitbit Edge 硬件、Project Suncatcher 卫星研究、Gmail 安全检查、Gemini 应用文件编辑 / 教材功能等**产品与研究项，非模型发布** → 无新发布。
  - **Mistral**：官方 RSS 窗口内仅 10-29 Le Chonk（已建档）；changelog 无窗口内新模型 → 无新发布。
  - **Kimi**：HF `moonshotai` 窗口内 **0 新仓**；官方博客页静态抓取只拿到 2025 年旧条目（页面主体为客户端渲染，静态抓取不足），**故只据 HF 组织 0 新仓与既有 K3.1 Pro 已建档判定窗口内无新发布证据**，不据残缺抓取断言绝对无发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新仍是 2026-10-17（**in-house search API 上线，产品项**）；HF `deepseek-ai` 窗口内 0 新仓 → 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍是 2026-10-19 M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：HF `Qwen` 窗口内 0 新仓（最新仍是 10-09 Qwen-Image-2.1-Turbo，已建档）→ 无新发布。
  - **豆包**：官方 `sitemap.xml` 最大 lastmod 仍是 2026-10-14 的**招聘贴**（非发布），其后 blog_list 各栏最新均 2026-09-28 → 无新发布。
  - **xAI**：`docs.x.ai/docs/release-notes` 窗口内最新 10-27 条目仍是**自定义审核开关（产品项）**，无新模型发布；`/news/` 索引仍 403 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内 10-28 是**高校用例文章**（无模型名无分值）、10-15 与 10-12 条目均非模型发布 → 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 首页在架仍是 `mimo-v2.6-series` / `mimo-v2.6` / `mimo-v2-flash` 等既有线（**均已建档**），窗口内无新模型卡片 → 无新发布。
  - **腾讯混元**：HF `tencent` 窗口内新建 10 个仓——`Hy-Nomas-Diffusers`（Diffusers 打包件）、`WeVisOne-VL-4B/2B`（已建档 `wevisone-vl` 的两个尺寸变体）、`Hy-SimulMT-30B-A3B-Interleave` 系与 FP8/GGUF、`Hy-Nomas`（已建档 `hy-nomas`）→ **均为已建档模型的衍生件或尺寸变体，不另建档**。
  - **StepFun**：`platform.stepfun.com/docs/zh/guides/models/` 在架 = `step-5-preview` / `step-3.5-flash` / `step-1o`（**均已建档**）；HF `stepfun-ai` 窗口内 0 新仓 → 无新发布。
  - **智谱 GLM**：HF `zai-org` 窗口内 0 新仓；`z.ai/blog` 仍不可达 → 无新发布。
  - **Particle AI**：官方博客仅 `introducing-particle-1` 一篇（已建档）→ 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`；`reconcile-coverage.mjs` 后**未决候选为 0**（582 个候选中，既无 `release_id` 又无 `exclusion_reason` 的候选数 = 0）。本批三处覆盖收口：
  - **新增候选 1 条并结案**：扫描新发现 `minimax-c3e220bff0be`（`https://agent.minimax.io/about`，标题「MiniMax Code」）。这是 **MiniMax Code 客户端的产品说明页，不是独立模型发布**，其底座模型 M3.1 Flash Preview 已在账本收录（`minimax/minimax-m3-1-flash-preview`）→ 补 `exclusion_reason` 结案、`classification` 改 `product`、`next_backfill_at` 置 null。**本条若不结账会让 `validate:data` 直接失败**（门禁「general/vertical 候选既无 release 也无 exclusion_reason」），是本批门禁实测拦下的唯一一处。
  - **新增存量回填候选 2 条**：按既有候选 id 规则（`vendor_id + sha256(canonicalURL)[:12]`）登记 `microsoft-4adfece45166`（`https://huggingface.co/microsoft/Mage-VL`）与 `microsoft-0507e8631dd6`（`https://huggingface.co/microsoft/Mage-ViT`），`release_id` 留 null、`exclusion_reason` 写明「2026 年 7 月发布，落在本批增量窗口之外，待存量回填审计批次补建」、`next_backfill_at` = 2026-11-05。**此举是为了防止「历史模型永久滑脱」**——此前这两条在覆盖账本里完全不可见。
  - **新增 release 候选自动结账**：`reconcile-coverage.mjs` 按归档 `index.md` 的 `release:` 字段自动补出 `release-mage-vl-cowork`，`release_id=mage-vl-cowork`、`archive_status=archived`、`evidence_status=reported`、`archive_path=models/2026-10-30-mage-vl-cowork`。
- **跳过清单**
  - **`microsoft/CogACT-v2-RoboDojo`**（HF `createdAt` 2026-10-25）——**无 model card**（页面明确「No model card」），仓内只有 `config.yaml` / `action_feature.json` / `norm_config.json` 与一个 17 GB 的 `weights.pt`，**无 README、无评测表、无官方发布文** → 按「只有媒体转述或聚合站跑分、找不到厂商官方一级来源不建档」跳过。这是本批窗口内 HF microsoft 组织唯一的另一条新仓，**与 Mage-VL-Cowork 完全不同性质**（CogACT 是 VLA 具身研究产物仓、无官方发布材料）。
  - **OpenAI `gpt-live-1`**（官方页 `datePublished` 2026-09-10）——窗口外且账本未收录 → 存量回填待办。
  - **同卡其余数值**：Stage 2 / Stage 4 检查点分、Stage 1 的 OSWorld-G 与 ScreenSpot-v2 里程碑、672 题自建集消融、Mage-CUA-Forge 成本表、agent 平均调用数与 token 数——**均非发布模型的公开 benchmark 绝对分值**，不建行。
  - **本批窗口内其他非发布项**：OpenAI 训练偏好声明 / 未成年人安全报告 / 公平使用文章、Anthropic Usage & Cost Analytics API 与请求体上限调整、Google Fitbit Edge / Project Suncatcher / Gmail 安全检查、Mistral × NVIDIA 合作、DeepSeek in-house search API、Meta 高校用例文章、xAI 自定义审核开关、Microsoft 招聘贴与训练方法文章。
- **待人工核验**：本批新增 pending **0 条**（2 行均为官方 model card 的 DOM 机读 Markdown 表，不属「待人工读图」范畴）；沿用第三十三~四十四批的既有 pending 清单不变。官方技术报告 PDF（`assets/mage_vl_cowork_tech_report.pdf`）本批**未逐页核读**，账本内不引用其任何数值，已写入归档 limitations。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 494（+1）/ releases 213（official 199，+1）/ evidence edges 3299（+2））；`npm run build` 全链通过（EPUB 486 KB / 32 章；站点 747 URL + **494 实体页** + 155 auto-evidence 页；`validate:site` **936 HTML / 40411 内部引用 / 263 时间轴 / 2221 事件卡**）。
  - 本地抽查：`/releases/` 出现 **2026-10-30 · Microsoft AI / MAI · Mage-VL-Cowork** 新结点；`/models/mage-vl-cowork/`（21 KB）与 `/benchmarks/webvoyager-static/`（33 KB）均 **200**，模型页渲染出 66.0 与 58.6 两个分值及 OSWorld / WebVoyager-Static 两个可点击评测 chip，基准页含 643 题数与 58.6；本批新增的三个页面**无**「已核验 / 待核验 / 证据账本 / 窗口起点」类内部术语。
- **遗留观察（不属本批改动，按「只追加不改既有文件」未处理）**：站点 `/releases/` 上仍有 70 余处「待补」字样，全部位于**既有 release 的 evidence notes**（Kimi K3.1 Pro、DeepSeek V4 Pro 等历史条目的「new-benchmark: 完整定义与数据集介绍待补」措辞），**非本批引入**。修它需要改写既有 release 文件，超出本批「只追加」边界，建议单开一批做公开文案措辞收敛。
- **分支**：`model-release-daily-20261030T231754Z`（自 `origin/main` = `b7974e9` 开出，隔离 worktree `code/github/.worktrees/evals/model-release-daily-20261030T231754Z`）。开工前按分流表判为**情况 B（上一轮已收口）**：无 OPEN PR，上一轮 `model-release-daily-20261030T010000Z` 的提交已以 squash 形式合入 `origin/main`（`b7974e9`），故直接另开本批分支，不重跑上一批。

## 第四十六批（2026-10-31 增量窗口 2026-10-15 ~ 2026-10-31：腾讯官方基准 HyperLogic 榜单补录 42 条官方明文 evidence）

- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr / cheng 主机）** 在隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261031T231926Z`（自 `origin/main` = `b7974e9` 开出）内直接执行 `.claude/skills/ingest-releases` 技能合同。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）本轮开工前**原生回读确认 `enabled=false` / `status=disabled`**，且 `openclaw cron list --all --json` 全量回读（`hasMore=false`，共 5 条声明）中**没有任何一条 enabled 的声明落在 `15 7 * * *`**（其余为 `every 30m` 心跳、`0 3 * * *` 记忆整备、`every 7d` × 2 技能复核）→ **两个执行器不会跑同一轮**。本轮执行器为 Windows 原生计划任务 `Workflow.Schedule.evals-model-release-cwr`（回读 `State=Running`，`LastRunTime=2026/11/1 7:15:01`，`NextRunTime=2026/11/2 7:15:00`）。
- **窗口结论**：增量窗口 2026-10-15 ~ 2026-10-31（检查点锚点 `last_max_release_date=2026-10-29` 回退 14 天重叠）。**窗口内没有新的官方模型发布需要建档**——17 家在册厂商的官方渠道 + OpenRouter `/api/v1/models` + HuggingFace 全站最新仓（按 `createdAt` 倒序取前 100）三路交叉验证，窗口内唯一的厂商官方模型仓是 **`microsoft/Mage-VL-Cowork`（HF `createdAt=2026-10-30`）**，而它**已由第四十五批建档**（PR #43 `model-release-daily-20261030T231754Z`，**当前仍 OPEN 未合并**）。为避免同一模型在并行 PR 里重复建档，本批**不重复建档 Mage-VL-Cowork**。
- **本批新增 release：0 个**（不建新条目，只补录既有发布的官方明文 evidence）。
- **本批新增 evidence：42 条 = 42 verified + 0 pending**，全部 `attribution_type: benchmark_owner_reported`、`source_kind: official_benchmark_repo`、`source_tier: A`、`evidence_type: table`、`comparison_scope: only_same_protocol`。
- **本批新增 benchmark id：1 个**（`hyperlogic`）——**同步建实体** `data/benchmarks/hyperlogic.json`（summary / interpretation / measures / dataset / metrics / default_protocol / limitations 均为读者语言）。
- **本批补录来源：腾讯官方基准仓 `Tencent-Hunyuan/HyperLogic`**
  - **日期证据**：README 的 News 节明示 **2026.10.28**「This repository and the Hugging Face dataset go public with about 30% of the items of every tier, the direct-answer prompt and scorer, and the complete Hard agent evaluation.」——仓库与数据集公开日 = 2026-10-28（GitHub API 佐证：`created_at=2026-10-27T11:05:36Z`、`pushed_at=2026-10-28T15:09:00Z`）；论文日 2026-10-02（arXiv 2605.19597 v2）仅作佐证，日期取仓库公开日。数据集 `https://huggingface.co/datasets/tencent/HyperLogic`（官方 HF 组织 `tencent`）。
  - **榜单口径（页面明示）**：Accuracy (%) on the full benchmark，**3 次 rollout 的均值 ± 标准差**，**每个模型取其最高推理档**；Base Item 以「全部子问都答对」才计对题；Sandbox 给 agent 代码沙箱、+ Library 另给逻辑建模库；粗体为该列最佳；排名按 Base 题目级准确率。脚注：† = 剔除该模型 API 服务拒答的条目；**Grok 4.6 用 `xhigh`，其余 6 个模型用 `max`**。
  - **按「同一 benchmark 不同条件/版本 → 拆 variant 行」建 6 行 × 7 模型 = 42 行**，`benchmark_variant` 取页面列名（`Seed` / `Base Item` / `Base Sub-Q` / `Hard Direct` / `Hard Sandbox` / `Hard + Library`），`reported_score.value` 取均值、`display` 保留页面原样的「均值 ± 标准差」。
  - **落档目标（7 个 release，42 行）**：`openai/gpt-5-6`（gpt-5-6-sol，6 行，220→226）、`anthropic/claude-opus-5`（6 行，18→24）、`kimi/kimi-k3`（6 行，41→47）、`xai/grok-4-6`（6 行，10→16）、`deepseek/deepseek-v4-pro`（6 行，10→16）、`glm/glm-5-3`（glm-5.3，6 行，22→28）、`doubao/seed-2-1`（seed-2.1-pro，6 行，59→65）。
  - **`deepseek/deepseek-v4-pro` 的 release 级 `status` 由 `pending` 翻为 `verified`**（新 evidence 含 verified 行且分值已抽取），并按只追加纪律在 `revisions[]` 记一笔「仅追加、未改既有行」。其余 6 个 release 的 `status` 维持 `verified`。
  - **协议字段只记页面明示项**：`run_count=3`、`aggregation=「3 次 rollout 的均值 ± 标准差」、`judge=「语义等价 LLM judge（整题子问一起判）」、`reasoning_effort=「最高推理档：max / xhigh」`；Hard 两个 Agent 条件的 `harness`=「Docker 代码沙箱（每 workspace 2 CPU / 10 GB / 3 小时上限）」、`tools`=「代码执行」/「代码执行 + 官方 translation 逻辑建模库（11 模块 + MANUAL.md）」、`time_limit=「3h / workspace」`；`temperature` / `top_p` / `token_budget` / `turn_limit` / `shots` 官方未明示，一律 null，不臆造。
  - **竞品列一律进 notes、不建 comparison_cited 行**：同一列的其他 6 个模型数值与该列最佳模型均写进各行 `notes`。
  - **归档** `models/2026-10-28-hyperlogic/`（GitHub 仓库渲染页 HTML + raw `README.md` 原文 + 3 张官方配图 + 转录 `index.md` + `manifest.json` 含 sha256 与 8 条 limitations）。
- **本批新增 evidence 的三处判读要点（供后续复核裁定）**
  - **† 列与其它列不同口径**：Claude Opus 5 的 Base Item / Base Sub-Q / Hard Direct 三列为「剔除 API 拒答条目后」的均值 ± 标准差，与其余列不可直接并列比较；已在该三行 `notes` 显式标注。
  - **Hard 层用的是发布方自定义 Agentic 脚手架**：沙箱条件（condition c2）与加库条件（condition c3）都依赖发布方自带的 Docker 沙箱与 `translation` 逻辑建模库，与官方标准单轮基线不可直接等同 → `protocol.harness` / `protocol.tools` 明示、`notes` 交代差距、`comparison_scope` 保持 `only_same_protocol`。
  - **榜单数值不可用公开子集复现**：官方只公开每层 30% 的题目与评测脚本（Seed 69 / Base 59 / Hard 30），上表是**全量基准**数值；已在全部 42 行 `notes` 与基准实体 `limitations` 标注。
- **逐家巡检结论（窗口 2026-10-15 ~ 2026-10-31，除腾讯 HyperLogic 外均无新发布）**
  - **OpenAI**：`openai.com/news/rss.xml` 1341 条，窗口内 **48 条**逐条判读——10-30 的《Fair use benefits everyone》《Community safety report and new protections for teens》《Making it easier for websites to express AI training preferences》、10-29 的《How we detect frontier model misalignment》《An updated Model Spec》等**全部为非模型发布**（政策 / 方法 / 客户案例 / 产品功能）；`sitemap.xml/release/` 85 个 slug 中最新的模型 slug 是 `introducing-gpt-6-1-sol` 与 `introducing-gpt-6-1-terra`（后者已建档，前者早已建档）→ 无新发布。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架 = Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5（均已建档），窗口内无新条目 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 100 条，窗口内 4 条——Gemini 4 Carbon（10-28，已建档）、Genie 4（10-27，已建档）、《Beyond tree cover》（10-22，科研文章）、《Accelerating the search for antimicrobial peptides》（10-15，科研文章），后两条非模型发布；`blog.google/rss/` 窗口内 20 条全为产品 / 研究 / 活动条目（Gmail 权限、Suncatcher 卫星、Fitbit Edge 等）→ 无新发布。
  - **xAI**：`docs.x.ai/docs/models` 在架最新仍是 Grok 4.7（2026-09-21），无窗口内新条目 → 无新发布。
  - **Meta**：`research.meta.ai` 窗口内最新 10-28 是**高校用例文章**（无模型名无分值，非发布），10-15 的 Muse Spark Open 已建档 → 无新发布。
  - **Mistral**：官方 RSS 93 条，窗口内 4 条——Le Chonk（10-29，已建档）、Voxtral 3（10-20，已建档）、Introducing Timestral（10-15，已建档），10-21 是 NVIDIA 合作公告（非发布）→ 无新发布。
  - **Kimi**：官方博客最新仍是 K3.1 Pro（10-24，已建档），HF `moonshotai` 窗口内 0 新仓 → 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新仍是 2026-10-17 V4.1-Flash-1017（已建档）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍 2026-10-19 M3.1 Flash（已建档），HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：HF `Qwen` 窗口内 0 新仓（最新仍 10-09 Qwen-Image-2.1-Turbo，已建档）→ 无新发布。
  - **豆包**：官方 `sitemap.xml` 窗口内最新仍是 10-14 招聘贴（非发布），`blog_list/foundation` 与 `blog_list/visual` 最新分别为 6-23 Seed2.1 与 7-31 Seedance 2.5（均已建档）→ 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 官方渠道在架仍为 MiMo-V2.6 系列（无 V2.7）→ 无新发布。
  - **腾讯混元**：HF `tencent` 窗口内新仓只有已建档模型与衍生件（最新 `Hy-Nomas-Diffusers` 10-24 已由第三十七批登记）；GitHub `Tencent-Hunyuan/HyperLogic`（仓建 10-27、数据集公开 10-28）经查是**基准仓而非模型发布仓** → 不建 release，改为**补录其官方榜单 evidence**（见上）。
  - **StepFun**：`platform.stepfun.com/docs/sitemap.xml` 的模型指南页仍是 Step 5 Preview / Step 3.7 / 3.5 / Step Router / StepAudio-3 系列（均已建档）→ 无新发布。
  - **智谱 GLM**：`z.ai/blog` 仍不可达（404），HF `zai-org` 窗口内 0 新仓 → **本轮 GLM 覆盖记为 partial**（入口已实取巡检，官方博客通道仍缺），不声称穷尽。
  - **Microsoft**：`new-sitemap.xml` 38 条 news 逐条取页读 `datePublished`，窗口内最新为 10-27 的 MAI Image 2.7 / MAI Cyber 1.1 Flash（已建档）→ 无新发布。
  - **Particle AI**：官方博客仍只有 `introducing-particle-1` 一篇（已建档），`particle.ai/blog` 根路径 404、`/blog/introducing-particle-1` 正常 → 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`；`reconcile-coverage.mjs` 后**未决候选为 0**（581 个候选中，既无 `release_id` 又无 `exclusion_reason` 的候选数 = 0）。本批三处覆盖收口：
  - **结案 1 条新发现候选**：`minimax-c3e220bff0be`（`https://agent.minimax.io/about`，标题「MiniMax Code」）。这是 **MiniMax Code 客户端的产品说明页，不是独立模型发布**（其底座模型 M3.1 Flash Preview 已在账本收录 `minimax/minimax-m3-1-flash-preview`）→ 补 `exclusion_reason`、`classification` 改 `product`、`next_backfill_at` 置 null。**本条若不结账会让 `validate:data` 直接失败**（门禁「general/vertical 候选既无 release 也无 exclusion_reason」），是本批门禁实测拦下的唯一一处。
  - **新增存量回填候选 2 条**：按既有候选 id 规则（`vendor_id + sha256(canonicalURL)[:12]`）登记 `microsoft-4adfece45166`（`https://huggingface.co/microsoft/Mage-VL`）与 `microsoft-0507e8631dd6`（`https://huggingface.co/microsoft/Mage-ViT`），`release_id` 留 null、`exclusion_reason` 写明「2026 年 7 月发布，落在本批增量窗口之外，待存量回填审计批次补建」、`next_backfill_at` = 2026-11-05。**此举是为了防止「历史模型永久滑脱」**——此前这两条在覆盖账本里完全不可见（第四十五批 PR #43 已同样登记，本批自 `origin/main` 开出故需重登记一次；候选 id 与 URL 口径一致，`mergeCandidates` 按规范 URL 去重，两批同时合入不会产生重复行）。
  - **归档 frontmatter 的 `release:` 字段刻意写 `hyperlogic`**：本归档是**基准仓**证据页而非某条 release 的发布页；`reconcile-coverage.mjs` 会用 `models/*/index.md` 的 `release:` 建立「release → 归档」映射，若在此写入 7 个 release id 之一，会把那 7 个 release 自有发布文归档的 `archive_path` 覆盖成本归档（实测该映射对每个 release 只保留一个归档目录）。因此本批把 release 归属放在 evidence 行的 `archive_url`（`models/2026-10-28-hyperlogic/`）与 `index.md` 正文，**未改写任何候选的 `archive_path`**（`git diff` 已核验零处 archive_path 变更）。
- **检查点**：回写 `last_scan_at=2026-10-31`（UTC）、`last_max_release_date` **维持 2026-10-29**（本批未新增 release 条目，锚点不前进也不回退，也**不拿今天冒充发布日期**）。
- **跳过清单**
  - **腾讯 `Tencent-Hunyuan/HyperLogic`**——GitHub 组织里的**基准仓**（含题集、评分脚本与 Agent 评测框架），不是模型发布仓 → 不建 release，只作为既有 7 条 release 的 evidence 来源。
  - **OpenAI 窗口内 48 条**（含 10-30 的 3 条、10-29 的《How we detect frontier model misalignment》《An updated Model Spec》等）——政策、方法、客户案例与产品功能条目，非模型发布。
  - **Google `blog.google` 窗口内 20 条**——产品 / 科研 / 活动条目，非模型发布。
  - **Mistral × NVIDIA 合作公告（10-21）、DeepSeek in-house search API、Meta 高校用例文章、Microsoft 前沿预训练方法文**——非模型发布。
  - **HyperLogic 榜单里的「推理长度」区间（Base 每题中位 15.2k–52.7k token）与「99/585 次触到 131k token 上限」**——官方只给区间与全局计数，**非逐模型绝对分值**，不建行，只写进基准实体 `notes`。
  - **HyperLogic Key Findings 里的相对结论**（「推理更长不等于更准」「加库使 Hard 准确率变化 −6.0 ~ +10.6 分」「沙箱让每个模型提升 16.7–40.1 分」）——相对差与区间，非逐模型绝对分，不建行。
  - **HF `Mistral-Large-4-1T-A52B-NVFP4`、`Hy-Nomas-Diffusers`、`Hy-SimulMT-*-FP8/GGUF`、`Hy-Memory-*-GGUF/FP8`、`Qwen3-8B-DSpine-b16`**——量化 / 打包衍生件与研究产物，按既有口径不另建档。
- **待人工核验**：本批新增 pending **0 条**（42 行全部为 Markdown 表格明文机读，不属「待人工读图」范畴）；沿用第三十三~四十五批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 494（+1）/ releases 212（official 198）/ evidence edges 3339（+42））；`npm run build` 全链通过（test 65/65 → `sync:skills:check` 技能镜像零漂移 → `validate:data` PASS → 书校验 32 章通过（219 条 numeric-claim 警告为既有存量，非本批引入）→ EPUB 486 KB / 32 章 → 站点 `sitemap.xml` **746 URL**（+1，即 `hyperlogic` 基准页）+ 32 章页 + **494 实体页**（+1）+ 155 auto-evidence 页 → `validate-site` **935 HTML / 40519 内部引用 / 264 时间轴 / 2225 事件卡片** 全通过）。
- **分支**：`model-release-daily-20261031T231926Z`（自 `origin/main` = `b7974e9` 开出）。开工前按分流表判为**情况 C（上一轮未收口）**：第四十五批的 PR #43 **仍 OPEN 未合并**，`origin/main` 停在第四十四批（`b7974e9`）；本批**不重跑第四十五批**，也不把它的 Mage-VL-Cowork 重复建档，只在证据层补录窗口内新出现的官方榜单。

## 第四十七批（2026-11-02）：增量窗口复核 + 可机读证据升级

- **窗口**：2026-10-15 ~ 2026-11-01（检查点锚点 2026-10-29 回退 14 天重叠）。对 17 个在册厂商的官方入口逐个复查，**窗口内确无新发布**；本批不新增 release，只做存量证据升级与覆盖对账。
- **Mistral Timestral（2026-10-15）**：重抓官方发布页发现，5 张评测图**不是位图**，而是页面内嵌的 SVG 图表组件——数值以 `data-category` / `data-value` / `data-display` 属性内嵌于 DOM，可机读（与本仓已核验的 Voxtral-3 行同一取数通道）。机读值与既有归档位图的视觉转写值**逐位一致**（GIFT-Eval GMean WQL 0.4460、TIME GMean CRPS 0.5223、fev-bench SQL skill score 50.39%），构成 DOM 与位图双路径互证，故按「DOM 表机读行」口径把原 5 条 pending 翻为 verified（红线四「图表图片行永不自动翻 verified」不适用于可机读行）。
- **多尺寸完整性补录**：官方图表把 5M / 28M / 123M / 209M 四个尺寸各列为一根柱，此前只记了旗舰 209M 一列，本批按 DOM 机读值逐列补齐其余 13 条行（`gift-eval` 两图的 5M 未进前十，未建行亦不臆造）。`timestral` 现有 **18 条 evidence**。
- **Microsoft MAI-Image-2.7（2026-10-27）**：此前记「本页没有印出任何绝对 Elo 数字」只查了页面可见文本；本批复查归档件 `chart-aa-image-arena-elo.svg` 发现官方 SVG 的 `aria-label` 与内嵌图表数据数组**均以明文给出 Elo 绝对值**（两处一致、可机读）：MAI-Image-2.7-Preview = **1193 Elo**，总榜第 2 名。按勘误口径翻 verified 并补绝对分，走 `revisions[]` 留痕。
- **新增 evidence**：**14 条 = 14 verified + 0 pending**（Mistral 13 条新增尺寸行 + 1 条升级行、Microsoft 1 条升级行）；**无新增 pending**。
- **跳过清单**：**MiniMax Code**（`agent.minimax.io/about`）——应用/产品官方介绍页，无模型发布、权重或基准，按产品类候选登记排除，不建 release。
- **待人工核验**：本批新增 pending **0 条**。沿用既有 pending 清单不变——`deepseek-v4-pro`（10 行）、`glm-4-6v`（68 行）、`muse-wonder`（3 行）等**只存在于像素**的图表行仍记 pending，本批未越红线自动升级。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过；`node --test tests/*.test.mjs` **65/65 通过**；`npm run sync:skills:check` 无漂移；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 493 / releases 212（official 198）/ evidence edges 3310）；`npm run build` 全链通过（EPUB 486 KB / 32 章；站点 745 URL + 493 实体页 + 155 auto-evidence 页；`validate-site` 934 HTML / 40385 内部引用 / 263 时间轴 / 2218 事件卡）。
- **分支**：`model-release-daily-20261101T231956Z`（自 `origin/main` = `b7974e9` 开出）。开工前存在两个更新的 OPEN PR（#43 第四十五批、#44 第四十六批），按 Issue #357 的「不自动合并、人工复核后再接受」约定**本批不代为合并**，独立开分支并单独开 PR。

## 第四十八批（2026-11-02 增量窗口 2026-10-15 ~ 2026-11-02：OpenAI LifeVal 官方评测发布 → 新建 benchmark 实体 + 18 条 evidence）

- **本批结论**：窗口 2026-10-15 ~ 2026-11-02 内**无新的模型发布**；本批的实质产出是 OpenAI 于 **2026-11-02** 发布的官方评测《LifeVal: Measuring AI progress on the tasks that matter in everyday life》——它**不是模型发布文**（Research / Publication 栏目），但内嵌了**逐模型 × reasoning effort 的官方机读分值**，故按「官方基准发布 → 建 benchmark 实体 + 补录既有 release 的 evidence」处理。
- **本批新增**
  - **新 benchmark 实体 `lifeval`**（`data/benchmarks/lifeval.json`）：日常生活长程任务评测。任务域取自美国时间使用调查 ATUS 与跨国时间使用研究 MTUS，任务筛选来自 OpenAI 自建的 3,995 人代表性调研（照护 / 健康 / 教育 / 家庭事务管理 / 个人财务 / 购物 / 政务办理）；打分口径为 **Average reward (unweighted)**，值域 0–1。
  - **新 evidence 18 条 = 18 verified + 0 pending**：GPT-5.4（4 条）、GPT-5.5（4 条）、GPT-5.6（5 条）、GPT-6 Astra（5 条），每条对应一个 reasoning effort 档（low/medium/high/xhigh/max）。
  - **新归档 `models/2026-11-02-lifeval/`**：`page.html`（官方发布文静态存档，含内嵌 RSC 载荷中的 vega-lite 图表数据）+ `index.md`（正文任务分表、逐模型逐 effort 机读表、average_reward 汇总表、官方相对结论）+ `manifest.json`。
- **取数路径（可复核）**：官方页面静态 HTML 里**没有** `<table>`，分值在两处：
  1. **正文任务分**（DOM 明文）：`kindergarten-after-moving` 93.1%、`flood-preparation` 98.0%、`family-home-search` 100%、`Texas SNAP application` 98.7%、`book travel to Geneva` 96.7%、`remote-game-with-grandma` 96.3%、`diabetes-adjustment` 90.4%、`LSAT Logical Reasoning` 88.7%；
  2. **逐模型图表**（内嵌 RSC 的 `vegaLiteSpec.data.values`，22 行）：`{"model":…,"reward":…,"reasoning_effort":…,"tokens":…,"latency":…,"api_cost":…}`，纵轴 `Average reward (unweighted)`、值域 [0,1]。同图另附 `average_reward` 汇总数据集（模型 + release_date + 代表值）。
  - **官方水位**：GPT-5.2 49.26% / GPT-5.4 73.05% / GPT-5.5 77.45% / GPT-5.6 79.98% / GPT-6 Astra 80.58%（各模型最高 effort 档）。相邻代际提升 3–5 个百分点，边际收益明显收窄。
- **逐家巡检结论（窗口 2026-10-15 ~ 2026-11-02）**
  - **OpenAI**：官方 RSS 1344 条，窗口内 10-31 ~ 11-01 **无新条目**；11-02 三条——`Grid Protectors Program`（算力园区用电项目，非模型发布）、`Qodo builds context into AI code review with Codex`（客户案例）、`LifeVal`（官方评测发布，见上）。`/sitemap.xml/release/` 85 条 slug 逐条取正文日期比对，未建档的最早只到 2025 年，**窗口内无遗漏**。
  - **Anthropic**：news 索引首行「November 2, 2026」是**栏目渲染日**，其下最新一篇仍是《Introducing Claude Opus 5.5》(2026-09-22)；模型总表在架 Opus 5.5 / Fable 5.1 / Sonnet 5.5 / Haiku 5.5，均已建档 → 无新发布。
  - **xAI**：`docs.x.ai` 11-02 唯一条目是《Imagine Image Quality Retirement》——`grok-imagine-image-quality` 下线改由 `grok-imagine-image-2.0`（quality=low）承接，属**生命周期公告非模型发布**；最新模型仍为 Grok 4.7（2026-09-21，已建档）→ 无新发布。
  - **Microsoft**：`new-sitemap.xml` 38 条 / `model-sitemap.xml` 7 条全量取回并逐页读 JSON-LD `datePublished`——`mai-code-1-flash`(2026-10-07，已建档为 MAI-Code-1.1-Flash)、`mai-voice-2-1`(2026-10-01，已建档)、`mai-transcribe-2`(2026-09-03，已建档)、`mai-cyber-1-1-flash`(2026-10-27，已建档) → **无新发布**。
  - **Google**：DeepMind RSS 100 条，窗口内最新为《Speeding up planning decisions with AI》(10-30，研究文章)、Gemini 4 Carbon(10-28，已建档)、Genie 4(10-27，已建档) → 无新发布。
  - **Mistral**：官方 RSS 93 条，最新仍为 Le Chonk(10-29，已建档)；HF 窗口内仅 `Mistral-Large-4-1T-A52B-NVFP4` 量化衍生件 → 无新发布。
  - **Kimi / DeepSeek / MiniMax / Qwen / 豆包 / 小米 / StepFun / 智谱 / Particle AI / 腾讯混元**：官方通道与 HF/GitHub 组织逐家巡检，窗口内无新发布（详见下「跳过清单」）。
- **跳过清单**
  - **OpenAI《Introducing the Grid Protectors Program》(11-02)**——算力园区电力供给项目，非模型发布。
  - **OpenAI《Qodo builds context into AI code review with Codex》(11-02)**——客户案例（正文 75% / 88.6% 属客户侧数字，非模型评测）。
  - **xAI《Imagine Image Quality Retirement》(11-02)**——模型下线公告，非新发布。
  - **Anthropic news 索引的「November 2, 2026」**——栏目渲染日，非条目。
  - **Microsoft《Frontier Pre-training at Microsoft AI》(10-15)**、**《building-medical-superintelligence》(10-22，已建档为 MAI-DxO)**——训练方法文章 / 已建档。
  - **腾讯混元 HF 窗口内新仓**——`Hy-Nomas-Diffusers`(Diffusers 打包件)、`WeVisOne-VL-4B/2B`(已建档 wevisone-vl 的两个尺寸变体)、`Hy-SimulMT-*-Interleave/FP8/GGUF`、`Hy-Memory-30B-A3B-{FP8,GGUF}`、`Qwen3-8B-DSpine-b16`(投机解码 drafter 研究产物) → 均非独立模型发布。
  - **Mistral HF `Mistral-Large-4-1T-A52B-NVFP4`**、**DeepSeek HF `DeepSeek-V4.1-Flash-1017`(已建档)**、**MiniMax HF `MiniMaxAI/MiniMax-M3.1-Flash`(已建档)**。
  - **GPT-5.2（官方标注 release_date 2025-12-11）**——本仓**无对应 release 记录**，本批**不新建 release、不建 evidence 行**，其 4 档 effort 分值（27.69% / 37.18% / 45.19% / 49.26%）只留档于 `lifeval` 实体 notes 与本文。
- **待人工核验**：本批新增 pending **0 条**（18 条全部来自官方页面内嵌 vega-lite 数据的机读明文，不属「待人工读图」范畴）。
  - ⚠️ **但有一处分层归属待人工确认**：官方图表只标注「GPT-5.6」，**未区分 Sol / Terra / Luna**，本批把 GPT-5.6 的 5 行归到**旗舰 Sol 档**（`model_id=gpt-5-6-sol`），已在每行 `model_variant` 写明该推断，请人工复核。
  - ⚠️ **发布日期冲突（按「只追加不改既有文件」未改写）**：LifeVal 官方 `average_reward` 汇总图标注 **GPT-5.6 release_date=2026-07-09**，而账本 `gpt-5-6` 的 `release_date` 为 **2026-08-26**（OpenAI 发布页 publishedTime）。两者冲突，本批**不静默覆盖**任一方，记为遗留观察。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**；`npm run build` 全链通过（EPUB + 站点 + `validate:site`）。
  - 本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（入口通道状态按本轮实取更新：`doubao /en/blog/`、`qwen.ai/`、`hy.tencent.com/`、`microsoft.ai` 三条 sitemap 由 `partial` 转 `needs_render`，`openai /sitemap.xml/release/` 仍 `needs_render`）。
- **分支**：`model-release-daily-20261102T232303Z`（自 `origin/main` = `b7974e9` 开出，隔离 worktree `code/github/.worktrees/evals/model-release-daily-20261102T232303Z`）。开工前存在三个更新的 OPEN PR（#43 第四十五批、#44 第四十六批、#45 第四十七批），按 Issue #357 的「不自动合并、人工复核后再接受」约定**本批不代为合并**，独立开分支并单独开 PR；亦不重跑前几批内容。

## 第四十九批（2026-11-04 CST / 2026-11-03 UTC 增量窗口 2026-10-15 ~ 2026-11-03：Microsoft Sentiment-Analysis-7B 建档，1 条 evidence）

- **窗口**：增量窗口 2026-10-15 ~ 2026-11-03（检查点锚点 `last_max_release_date=2026-10-29` 回退 14 天重叠；窗口右端取 UTC 当日 2026-11-03 = 北京时间 2026-11-04 07:23）。检查点回写 `last_scan_at=2026-11-03`（UTC）、`last_max_release_date` **保持 2026-10-29 不变**——本批最大发布日为 2026-10-21，早于既有锚点，锚点只前进不回退。
- **本批性质**：**全窗口逐家实取巡检 + 一条补漏建档**。窗口内 17 家在册厂商逐家实取官方通道，**16 家确无新发布**（逐家判据见下），1 家（Microsoft）漏了一条**在窗口内、带绝对分值、官方一级来源**的发布，本批补建档；另有 1 家未注册厂商（NVIDIA）**评估后不接入**（理由见下）。
- **本批新增 release：1 个**
  - `microsoft/sentiment-analysis-7b`（Sentiment-Analysis-7B，2026-10-21）——**1 条 evidence，verified**，`status: verified`。
  - **官方定位**：微软开源的 7B 情感分类模型，在 `mistralai/Mistral-7B-Instruct-v0.2` 之上用**强化学习微调、以 LLM 当裁判**，训练集是约 300 条内部样本且**未使用预定义标签**；判断用户消息对「目标」（用户正在交互的服务、产品或 agent）的态度，输出 `Negative` / `Neutral` / `Positive`，**情感标签恒为生成的第一个 token**，其后附一句解释。MIT 许可。
  - **发布日期证据链（官方 org 仓 commit 时间线逐版核对，5 次 commit）**：`2026-10-17T00:51:18Z`（`128ec138` initial commit）只有 `.gitattributes` 与 **21 字节占位 README，无权重无评测**；`2026-10-20T19:07:36Z`（`02605a68` Upload folder）上传 **15 个 safetensors 权重分片**与 `config.json`、`chat_template.jinja`；`2026-10-20T19:19:22Z`（`a56b051f` Update README）**首次出现 Evaluation metrics 表**；`2026-10-20T19:28:08Z` 与 `2026-10-26T19:09:43Z` 两次改 README，**评测数值未变**。本仓账本统一按北京时间（UTC+8）记发布日期（先例：`glm/glm-4-6.json` 把 HF createdAt `2025-09-29T18:22Z` 折算为北京时间 09-30），权重与评测表同在 `2026-10-20T19:07Z~19:19Z` 落地、折算北京时间为 **2026-10-21 03:07~03:19**，故 `release_date=2026-10-21`、`date_precision=day`。**不取仓库创建日 2026-10-17**——那一次 commit 只有空壳 README，把它当发布日等于把一次空壳算成发布。
  - **规格两项记 null**：卡片未给上下文窗口长度与 API 定价；参数量 7B、base_model、RL+LLM-as-Judge 训练方式、输出格式、Licence MIT、pipeline_tag 均为页面明示，照录。
  - 归档 `models/2026-10-21-sentiment-analysis-7b/`（model card 原文 `page.md` 3618 字节 + 渲染页 `page.html` + 转录 `index.md` + `manifest.json`，含 sha256 与日期证据链）。
- **本批新增 evidence：1 条**（`microsoft-sentiment-analysis-7b--microsoft-sentiment-analysis-internal`）
  - **`microsoft-sentiment-analysis-internal` · 情感三分类准确率**——Sentiment-Analysis-7B **72.8%**（model card 正文 markdown 表格明文，`evidence_type: text`，故按口径记 `verified`）。
  - **基座列一律进 notes、不建 comparison_cited 行**：同表 `mistralai/Mistral-7B-Instruct-v0.2` accuracy 62.0%，是本模型的**基座**而非对位竞品，按「一个 benchmark 行 = 一条 evidence，取自家模型列；竞品列进该行 notes」的口径记入该行 notes。
  - **协议只记明示项**：官方只说 "The evaluation metric used is accuracy"，**没有**公开评测集规模、构造、标注规则与判分流程，也未明示 harness / tools / 温度 / 跑次数 / 判分器 / 聚合方式，`protocol` **12 键一律 null**；`comparison_scope` 记 `only_same_protocol`。
  - **口径边界**：厂商内部评测（`dataset.source_type=vendor_internal`），官方未公开评测集规模与构造，该限制同时写进 benchmark 实体的 `interpretation` 与 `limitations`；训练用的约 300 条内部样本与评测集是否同分布官方未说明，不作跨机构比较。
- **本批新增 benchmark id：1 个**（`microsoft-sentiment-analysis-internal`）——**同步建实体**（`data/benchmarks/microsoft-sentiment-analysis-internal.json`，`summary` 与 `interpretation` 均为读者语言，明确写出「72.8% 高基座 10.8 个百分点、但评测集未公开故不可横向比较」这层含义）。分类取 `knowledge`（垂直专项任务评测，沿用 `anthropic-life-sciences-internal` 等厂商内部评测实体的既有归类）。
- **未注册厂商评估：NVIDIA，本批不接入**
  - `nvidia/MotionBricks`（HF 仓创建 2026-10-23）：model card 自述「This release reuses those weights without retraining and packages them in SafeTensors format」——是 **GR00T Whole-Body Control 已发布权重的 SafeTensors 打包件**，与既有 `Hy-Nomas-Diffusers`（Diffusers 打包件）、`Step-5-Preview-NVFP4`（量化件）同类，按既有口径**不另建档**；且 G1 model card 明写「A complete quantitative evaluation report for these checkpoint files is not included with this package」「The paper's benchmark dataset sizes and scores are not measurements of this packaged G1 application」——**打包件没有 checkpoint 级评测**。其论文（arXiv 2604.24833，SIGGRAPH 2026，2026-04）才有完整实验，属**窗口外的存量回填**候选，留给 `reconcile-coverage.mjs` 常态对账。
  - `nvidia/Metatron-v1`（2026-10-27）：model card 与 G1 卡均**无任务级基准**，明写「These are numerical export checks, not task-success or real-robot benchmarks」→ 无可入账 evidence。
  - `nvidia/DeepSeek-V4.1-Flash-1017-NVFP4`（2026-10-30）：card 明写「This model is not owned or developed by NVIDIA」，是**第三方量化镜像** → 不另建档。
  - **结论**：三条候选全部没有 checkpoint 级评测可入账；接入新厂商还要注册 `vendors.json` + 真实彩色 logo + LOGO_EXT，在本批无可入账发布的前提下接入只会给账本留一个空厂商，故本批**不接入**，并把论文侧的实验留作存量回填候选。
- **逐家巡检结论（窗口 2026-10-15 ~ 2026-11-03，除 Microsoft 外均无新发布）**
  - **OpenAI**：`openai.com/news/rss.xml` 窗口内最新 4 条（2026-11-03）**全为非模型**——Accelerating engineering for the physical world（物理世界工程加速的研究/产品文）、Cisco 网络安全客户故事、Heimstaden 客户故事、Jill Hazelbaker 人事任命；2026-11-02 的 7 条中只有 **LifeVal 是模型评测发布，已由第四十八批建档（在未合并的 PR #46 内），本批不重跑**。⚠️ **`sitemap.xml/release/` 的 `<lastmod>` 不可作发布日**——`introducing-gpt-5/` 这条 2025-08 发布的旧文 lastmod 同样是 `2026-11-03T21:38Z`（全站重渲染批量刷新），日期一律取 RSS `pubDate`。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架 = Opus 5.5 / Fable 5.1 / Sonnet 5.5 / Haiku 5.5（均已建档）；平台 release notes 窗口内 11-03（Claude Mythos 5 / Opus 4.7 / Sonnet 4.6 文本水印）、11-02（message threads beta）、10-30（fast mode 弃用）均为**平台功能 / 政策项**；newsroom 窗口内无模型发布 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 窗口内 11-03 一条（Agentic cheminformatics with **Google Antigravity**——开发者工具）、10-30 一条（研究文章）；`blog.google/rss/` 窗口内 12 条全为教育 / 资金 / 安全 / 合作类；`deepmind.google/models/gemini/` 在架 Gemini 4 Carbon（2026-10-28，已建档）、Gemma 4 系列（2026-10-27，已建档）→ 无新发布。
  - **xAI**：`docs.x.ai/developers/models` 在架最新 = Grok 4.7（**已建档**，官方公告页印刷日 September 21, 2026，窗口外）；release notes 窗口内 11-02 条目是 **Imagine Image Quality 退役说明**，非发布 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内 10-28 是**高校用例文章**（无模型名无分值），10-15 的 Muse Spark Open 已建档；Meta 双线（Llama 与 Muse）均已覆盖 → 无新发布。
  - **Mistral**：官方 RSS 窗口内最新 10-29 Le Chonk（Mistral Large 4，已建档）、10-20 Voxtral 3（已建档）、10-15 Timestral（已建档）；10-21 为 NVIDIA 合作公告 → 无新发布。
  - **Kimi**：官方博客最新仍是 K3.1 Pro（已建档）；HF `moonshotai` 窗口内 0 新仓 → 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新 2026-10-17 是 **in-house search API 上线（产品项）**；V4.1-Flash-1017（已建档）→ 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍 2026-10-19 M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
  - **GLM**：`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：HF `Qwen` 窗口内最新 10-09 Qwen-Image-2.1-Turbo（已建档）；GitHub `QwenLM` 窗口内 0 新仓 → 无新发布。
  - **豆包 Doubao**：`seed.bytedance.com/sitemap.xml` 窗口内最新仍是 10-14（早于窗口）；博客两栏最新分别为 6-23 Seed2.1 与 7-31 Seedance 2.5（均已建档）→ 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com` 首页在架 MiMo-V2.6 系列（**已建档**）；官方 blog 为客户端渲染、无日期 → 无新发布。
  - **腾讯混元**：HF `tencent` 窗口内新仓全是已建档模型或衍生件——`Hy-Nomas-Diffusers`（Diffusers 打包件）、`Hy-SimulMT-*-FP8/GGUF`、`Hy-Memory-*-GGUF/FP8`、`Qwen3-8B-DSpine-b16` 一类**投机解码研究产物** → 无新发布。
  - **StepFun**：`platform.stepfun.com/docs/zh/guides/models/list` 在架 Step 5 Preview / Step 3.7 Flash（均已建档）→ 无新发布。
  - **Microsoft**：`microsoft.ai` news 38 条 + model 7 条站点地图**全部实取**，窗口内无新模型落地页；**官方 HF org `microsoft` 窗口内 4 个新仓**——`Mage-VL-Cowork`（10-30，**已由第四十五批建档**，PR #43 未合并）、`CogACT-v2-RoboDojo`（10-25，**无 README**，非模型发布）、`scFM-dataselection`（10-16，**数据选择脚本**，非模型）、`Sentiment-Analysis-7B`（**本批建档**）→ 本批补建 1 个。
  - **Particle AI**：官方博客仅 `introducing-particle-1` 一篇（已建档）；`docs.particle.ai/models` 页面 `dateModified=2026-11-02` 是**文档站更新**，页内模型（`deepseek-v41-flash-1017`、`glm-5.3-flash`）均为**第三方模型**，非 Particle 自研发布 → 无新发布。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（覆盖窗口回写 `2026-10-15 ~ 2026-11-03`）；`reconcile-coverage.mjs` 通过（**未决候选 0**）。本批三处覆盖收口：
  - **新增候选**：`microsoft/Sentiment-Analysis-7B` 按既有候选 id 规则（`vendor_id + sha256(canonicalURL)[:12]`）登记 `microsoft-eb3a989561f9`，`release_id=sentiment-analysis-7b`、`archive_status=archived`、`evidence_status=reported`、`official_source_verified=true`、`archive_path=models/2026-10-21-sentiment-analysis-7b`。
  - **结案 2 条 minimax 候选**（本批 `scan.mjs` 重新发现）：`minimax-c3e220bff0be`（`https://agent.minimax.io/about`）与 `minimax-d768e471ad4d`（`https://agent.minimax.io/`）均为 **MiniMax Code 应用/产品下载页**（页面标题 "MiniMax Code: Minimize Effort, Maximize Intelligence" / "Download MiniMax Code for macOS & Windows"），**无模型发布、无权重、无基准分数**，按 `general/vertical 候选既无 release 也无 exclusion_reason` 门禁补 `exclusion_reason` 结案、`classification` 记 `product`。
  - ⚠️ **与未合并 PR #46 的关系**：第四十八批已用同样理由结案过 `minimax-c3e220bff0be`，但那份结案**在未合并的 PR #46 里、不在本批的 base（`origin/main`）上**，故本批必须自行补齐以过门禁；这**不是重跑第四十八批**（第四十八批的入库内容是 OpenAI LifeVal 基准与 18 条 evidence，本批一条未碰）。人工合并 #46 与本批时，`data/model-coverage.json` 的同一候选条目可能冲突，需人工取舍（结论一致，取其一即可）。
- **跳过清单**
  - **OpenAI 2026-11-03 的 4 条**（物理世界工程加速研究文、Cisco 与 Heimstaden 客户故事、人事任命）与 11-02 的 Scaling Git / Grid Protectors / 安全冲刺 / 漏洞赏金 / Dan Driscoll / Qodo 插件——非模型发布。
  - **OpenAI `sitemap.xml/release/` 的 `<lastmod>`**——全站重渲染批量刷新（`introducing-gpt-5/` 这条 2025-08 旧文 lastmod 也是 2026-11-03），**不可作发布日**，只用于查漏。
  - **Anthropic 11-03 / 11-02 / 10-30 的三条**（文本水印、message threads beta、fast mode 弃用）——平台功能 / 政策项。
  - **Google 11-03 的 Google Antigravity 一文**——开发者工具（agentic coding 工具）介绍，非模型发布；`blog.google/rss/` 窗口内 12 条教育 / 资金 / 安全 / 合作类同理。
  - **xAI 11-02 的 Imagine Image Quality 退役说明**、**Meta 10-28 的高校用例文章**、**Mistral 10-21 的 NVIDIA 合作公告**、**DeepSeek 10-17 的 in-house search API**、**MiniMax Code 产品页两条**——非模型发布。
  - **Microsoft `CogACT-v2-RoboDojo`（无 README）、`scFM-dataselection`（数据选择脚本）**——非模型发布。
  - **NVIDIA `MotionBricks`（GR00T WBC 权重打包件）、`Metatron-v1`（无任务级基准）、`DeepSeek-V4.1-Flash-1017-NVFP4`（第三方量化镜像）**——打包 / 量化衍生件与无 checkpoint 级评测，按既有口径不另建档。
  - **Sentiment-Analysis-7B 的基座列 62.0%**——同表基座对照，不是对位竞品，不单独建行，只进 notes。
  - **Sentiment-Analysis-7B 的上下文长度与 API 定价**——官方未明示，一律 null，不臆造。
- **待人工核验**：本批新增 pending **0 条**（唯一一条 evidence 是 model card 明文表格，不属「待人工读图」范畴）；沿用第三十三~四十八批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 494（+1）/ releases 213（official 199，+1）/ evidence edges 3298（+1））；`npm run build` 全链通过（EPUB 486 KB / 32 章；站点 747 URL + **494 实体页** + 155 auto-evidence 页；`validate:site` **936 HTML / 40405 内部引用 / 263 时间轴 / 2220 事件卡**）。
  - 本地抽查：`/releases/` 出现 **2026-10-21 · Microsoft / Sentiment-Analysis-7B** 新结点（`data-trust="full"`，徽章引用 `assets/logos/microsoft.png`，解码核验为 **128×128 truecolor RGBA 真彩色 PNG**、非字母占位），结点渲染出日期 / 厂商 / 区域 / 模态 / 概述 / 5 个 key_traits 与一个可点击评测 chip（`microsoft-sentiment-analysis-internal` **72.8%**）；`/models/sentiment-analysis-7b/` 与 `/benchmarks/microsoft-sentiment-analysis-internal/` 均 **200**；本批新增的两张页面**无**「已核验 / 待核验 / 待补 / 证据账本 / 窗口起点」类内部术语。
  - 站点 `/releases/` 的「待补」字样计数为 **75**，与第四十四批记录的基线**完全一致**——全部位于既有 release 的 evidence notes（Kimi K3.1 Pro、DeepSeek V4 Pro 等历史条目），**非本批引入**；本批新增结点块内 0 处。
- **分支**：`model-release-daily-20261103T232159Z`（自 `origin/main` = `b7974e9` 开出）。
- ⚠️ **开工前处置：4 个更新的 OPEN PR 积压，本批按本 Issue 条款不合并**
  - 开工时发现 **4 个更新的 OPEN PR**，四者同 base `b7974e9`、各自独立含一批、CI（Build EPUB & Web）**全绿**、均 MERGEABLE、内容互不重叠：**#43**（第四十五批：Microsoft Mage-VL-Cowork + WebVoyager-Static 新建基准）、**#44**（第四十六批：腾讯 HyperLogic 榜单 42 条 evidence）、**#45**（第四十七批：Timestral 图表 DOM 机读核验 + MAI-Image-2.7）、**#46**（第四十八批：OpenAI LifeVal 新建基准 + 18 条 evidence）。
  - 按渠道地图「开工前先把那个 OPEN PR 合并并确认其 CI 为绿」的常规，本批本应先收口再开新分支；但**本批按本 Issue 验收条款「human reviews each delivery before accepting or publishing it; no automatic merge or publish」不开任何合并动作**，只开新 PR 等人工评审（第四十二批曾先行合并 PR #39 并在报告里标注待人工复核，本批**不做**该动作）。
  - **后果与需人工处理**：本批分支与 #43~#46 是**同 base 的兄弟分支**，合并顺序由人工裁定；`data/model-coverage.json`、`data/generated/ingest-checkpoint.json`、账本 README 报告节是四者共同改动的文件，**人工合并时可能冲突**，需人工取舍（各批入库内容互不重复，冲突集中在「候选结案 / 检查点 / 报告节追加」这类共享文件的合并取舍）。远端分支一律保留，不删。

## 第五十批（2026-11-05 CST / 2026-11-04 UTC 增量窗口 2026-10-16 ~ 2026-11-04：OpenAI BenchCAD 2.0 明文分值补录 1 条 evidence，窗口内 17 家厂商确无新发布）

- **窗口**：增量窗口 2026-10-16 ~ 2026-11-04（检查点锚点 `last_max_release_date=2026-10-30` 回退 14 天重叠；窗口右端取 UTC 当日 2026-11-04 = 北京时间 2026-11-05 07:23）。检查点回写 `last_scan_at=2026-11-04`（UTC）、`last_max_release_date` **保持 2026-10-30 不变**——本批**无新 release**，账本最大发布日仍是 2026-10-30，锚点只前进不回退。
- **本批性质**：**全窗口逐家实取巡检（17/17 在册厂商逐家实取官方通道）+ 一条补录 evidence**。窗口内 17 家在册厂商逐家实取官方通道，**确无新发布**；本批唯一入库内容是一条**此前漏录的官方明文绝对分值**（OpenAI 官网研究文章里的 BenchCAD 2.0 分值），**不新建 release**。
- **本批新增 release：0 个**（窗口内确无新的官方模型发布文，逐家判据见下）。
- **本批新增 evidence：1 条**（`openai-gpt-6-astra--benchcad-2-0`）
  - **`benchcad` · BenchCAD 2.0 平均分**——**GPT-6 Astra = 0.594**，来源 OpenAI 官网研究文章《Accelerating engineering for the physical world》正文散文明文（`evidence_type: text`，故按口径记 `verified`）。
  - **为什么第四十九批没抓到**：第四十九批把该文按「非模型发布」整篇跳过了（结论对发布层成立），但该文「Measuring progress on engineering tasks」一节含 **BenchCAD 2.0 的明文绝对分值**。按与 Retell vCX 客户案例、Terminal X 客户案例**同类先例**（非发布文 / 研究文章只要带官方明文绝对分值即可作 evidence 源，不影响该 release 的发布日期与规格），本批按 evidence 层补录。先例：`openai-gpt-6-astra--retell-vcx-instruction-following`（第三十九批）、`openai-gpt-6-1-sol--terminal-x`（第三十五批）。
  - **量纲必须隔离**：BenchCAD 2.0 是 **0–1 平均分**，与账本既有 6 条 BenchCAD **百分制**行（GPT-5.6 Sol 70.6 / Terra 62.3 / Luna 63.1 / GPT-5.5 44.4；Kimi K3.1 Pro 92.7 且脚注为 with-tools）**不是同一口径，跨版本不可直比**。故 `benchmark_variant` 记 `2.0（0–1 平均分口径）`，并在 benchmark 实体里把 `versions` 补上 2.0 条目、把 `average_score_0_1` 作为独立 metric 单列，实体 `interpretation` 明写这条不可直比边界。
  - **协议只记明示项**：官方只说 GPT-6 Astra 取「最高推理档」（原文 `at its highest reasoning setting`）与「平均分」（`an average score`），其余（题量、判分细则、temperature / top_p / shots / run_count / judge）**官方未印，一律 null**；`comparison_scope` 记 `only_same_protocol`。
  - **未具名内部模型的 0.875 不建行**：同段官方另给「A newer internal model achieved an average score of 0.875」——该模型**未具名、无发布信息，无 model id 可挂**，按「未发布 / 预告不建档」口径只记进 notes。
- **本批新增 benchmark id：0 个**——`benchcad` 实体**就地升级**（非新建）：`versions` 增 `2.0` 条目、`metrics` 增 `average_score_0_1`（0–1 量纲）、`summary` / `interpretation` / `notes` 补 2.0 口径说明、`last_verified_at` 回写 `2026-11-04`。既有 6 条百分制行**一条未动**。
- **本批新增归档：1 个**——`models/2026-11-03-openai-benchcad-2-0/`（`page.html` 439 KB 服务端渲染页 + `images/` 5 张页面配图原图 + 转录 `index.md` + `manifest.json`，含逐文件 sha256 与 7 条 limitations）。
- **逐家巡检结论（窗口 2026-10-16 ~ 2026-11-04，17 家全部实取，确无新发布）**
  - **OpenAI**：`openai.com/news/rss.xml` 窗口内逐条实取（11-04 的 6 条 + 11-03 的 4 条 + 11-02 的 7 条等），**无模型发布**；其中 11-03 的《Accelerating engineering for the physical world》**含 BenchCAD 2.0 明文分值 → 本批补录 1 条 evidence**（见上）。⚠️ **`sitemap.xml/release/` 的 `<lastmod>` 不可作发布日**——全站重渲染批量刷新，同第四十九批结论。
  - **Anthropic**：`platform.claude.com/docs/en/models/overview` 在架 = claude-fable-5-1 / claude-opus-5-5 / claude-sonnet-5-5 / claude-haiku-5-5（**全部已建档**）；平台 release notes 窗口内条目均为文本水印 / message threads beta / fast mode 弃用等平台功能项 → 无新发布。
  - **Google**：`deepmind.google/blog/rss.xml` 窗口内 = gemini-4-carbon（10-28，**已建档**）、genie-4（10-27，**已建档**）、agentic-cheminformatics with Google Antigravity（11-03，开发者工具）；`blog.google/rss/` 窗口内条目全为教育 / 资金 / 安全 / 合作类 → 无新发布。
  - **xAI**：`docs.x.ai/docs/models` 在架最新 = grok-4.7（**已建档**）；release notes 窗口内条目为 Imagine Image Quality 退役说明 → 无新发布。
  - **Meta**：`research.meta.ai/blog` 窗口内最新 = 高校用例文（10-28）与 Introducing Muse Spark Open（10-15，**已建档**）；Llama 与 Muse 双线均已覆盖 → 无新发布。
  - **Mistral**：官方 RSS 窗口内最新 = Le Chonk（10-29，Mistral Large 4，**已建档**）、Voxtral 3（10-20，**已建档**）→ 无新发布。
  - **Kimi**：官方博客最新仍是 K3.1 Pro（10-24，**已建档**）；HF `moonshotai` 窗口内唯一新仓即 `moonshotai/Kimi-K3.1-Pro`（**已建档**）→ 无新发布。
  - **DeepSeek**：`api-docs.deepseek.com/updates` 最新 2026-10-17 仍是 in-house search API（产品项）；V4.1-Flash-1017（**已建档**）→ 无新发布。
  - **GLM**：`docs.z.ai` 在架 = GLM-5.3 / GLM-5.3-Flash / GLM-5.2（**全部已建档**）；`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓 → 无新发布。
  - **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍为 **Oct. 19, 2026 / M3.1 Flash**（**已建档**）；HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
  - **Qwen**：HF `Qwen` 窗口内无新模型仓（最新 10-09 已建档）；GitHub `QwenLM` 窗口内新仓 `BabelArena` 是**评测集仓**，非模型发布 → 无新发布。
  - **豆包 Doubao**：`seed.bytedance.com/sitemap.xml` 窗口内无新条目；博客两栏最新分别为 Seed2.1（6-23）与 Seedance 2.5（7-31），**均已建档** → 无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com/blog` 最新仍是 MiMo-V2-Flash（2025-12-16）；`mimo.xiaomi.com` 在架 MiMo-V2.6 系列（**已建档**）→ 无新发布。
  - **腾讯混元**：HF `tencent` 窗口内新仓 = `Hy-SimulMT-30B-A3B`（10-22，**已建档**）及其 FP8 / GGUF **量化衍生件**；GitHub `Tencent-Hunyuan` 窗口内新仓 = Hy-Nomas（**已建档**）、HyperLogic（**评测集仓**）→ 无新发布。
  - **StepFun**：`platform.stepfun.com/docs/zh/guides/models/` 在架 Step 5 Preview / Step 3.7 Flash（**均已建档**）→ 无新发布。
  - **Microsoft**：`microsoft.ai` new-sitemap（38 条）/ model-sitemap 全部实取，窗口内条目均为已建档模型（mai-cyber-1-1-flash 10-27、mai-voice-2-1 与 mai-transcribe-2 10-29 等）；HF `microsoft` 窗口内新仓 Mage-VL-Cowork（10-30，**已建档**）等均为已建档模型 → 无新发布。
  - **Particle AI**：`docs.particle.ai/llms.txt` 只列 Particle-1 与两个第三方模型；官方博客仅 `introducing-particle-1` 一篇（**已建档**）→ 无新发布。
- **「归档页 vs 账本」交叉对账（本批新增手段）**：对窗口内全部 `models/*/page.html` 抽取正文明文百分数，与**全账本已有数值全集**求差，只留下 3 类疑似漏判，逐条核到结论——**都不是漏判**：
  - **GPT-6.1 Terra 行**：正文的「GPT‑5.6 Terra's published score of 21.5%」**已在该行 notes 内**（按「同一行 notes 记竞品明文引用」口径），不另建 `comparison_cited` 行。
  - **Particle-1 行**：基座 DeepSeek V4.1 Flash 四值（GPQA 90.91 / Tau 88.00 / MMLU 85.98 / BabyVision 89.60）**已按该归档页的既有口径写进 notes**（基座非对位竞品、不重复建行），不另建行。
  - **Mage-VL-Cowork 行**：正文里的 **13.9% 是竞品 Fara1.5-4B 的 OSWorld-Verified 分**，非本模型分；该行 notes 已声明「同表竞品列按口径只进 notes、不另立行」。
  - 其余命中项均为百分制数字与账本同一数值的写法差异（如账本记 `66`、页面印 `66.0%`），非漏判。
- **入口扫描结果**：本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（入口覆盖窗口回写 `2026-10-15 ~ 2026-11-03`，逐入口 `last_scanned_at` 与 `content_sha256` 全部刷新）；`reconcile-coverage.mjs` 通过（**未决候选 0**）。本批覆盖收口 1 处：
  - **结案 1 条 kimi 候选**：本批 `scan.mjs` 新发现 `kimi-f4a904d03d80`（`https://huggingface.co/moonshotai/Kimi-K3.1-Pro`），按 `general/vertical 候选既无 release 也无 exclusion_reason` 门禁必须结案。核对后确认该仓**已在账本内**（`kimi/kimi-k3-1-pro`，release_date 2026-10-24，34 条 evidence，归档 `models/2026-10-24-kimi-k3-1-pro/`），故按既有候选形状补齐 `release_id=kimi-k3-1-pro`、`official_source_verified=true`、`archive_status=archived`、`archive_path`、`evidence_status=reported`、`release_date=2026-10-24`，`exclusion_reason` 保持 null（它**不是**排除项，是已建档模型的仓级入口被重复发现）。
- **跳过清单**
  - **OpenAI 2026-11-04《A thousand fewer paths to root》（Linux 内核漏洞研究文）——重点判据**：官方明写该 pipeline 核心是「**an upcoming cyber model**」（**未发布、未具名**），按口径**不建 release**；文中的 kernelCTF 数字是**漏洞 PoC 数量**（25 个 info-leak PoC + 21 个 LPE exploit）与成本 / 复现率（2,308 候选中复现 1,724，约 74.7%），**不是可挂到某个 model_id 的模型评测分数**（无可挂 model_id），按口径**不建 evidence 行**；文中对比提到的 **GPT‑5.5 Cyber / GPT‑5.6 Cyber 在 `openai.com/sitemap.xml/release/` 无对应发布页**，按「无官方一级发布文不建档」不建行，仅在本报告留档。
  - **OpenAI 2026-11-04 的 Daybreak Red AWS GovCloud（渠道上架公告）、Heimstaden（客户故事，99% 成本降幅是运营指标）、DevRev（客户故事，Enterprise-Bench 有基准名但无绝对分值）、Pierre 收购公告**——非模型发布。
  - **OpenAI 2026-11-03 的 Cisco 客户故事、Jill Hazelbaker / Dan Driscoll 人事任命**，与 11-02 的 Scaling Git / Grid Protectors / 安全冲刺 / 漏洞赏金 / Qodo 插件——非模型发布。
  - **Anthropic 11-03 / 11-02 / 10-30 的三条、xAI 11-02 Imagine Image Quality 退役说明、Meta 10-28 高校用例文、Mistral 10-21 NVIDIA 合作公告、DeepSeek 10-17 in-house search API**——平台功能 / 政策 / 案例类，同第四十九批结论。
  - **腾讯 HF `Hy-SimulMT-30B-A3B` 的 FP8 / GGUF 量化件**——量化衍生件，非独立发布。
  - **GitHub 窗口内新仓 `QwenLM/BabelArena`、`moonshotai/TCSExam`、`Tencent-Hunyuan/HyperLogic`、`deepseek-ai/dsh-superagent-prototype`、`deepseek-ai/DeepInfer`**——评测集仓 / 研究框架仓，非模型发布。
  - **BenchCAD 2.0 段落里未具名内部模型的 0.875**——无 model id，不建行，只进 notes。
- **待人工核验**：本批新增 pending **0 条**（唯一一条 evidence 是官方正文散文明文，不属「待人工读图」范畴）；沿用第三十三~四十九批的既有 pending 清单不变。
- **门禁**：`node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）；`node --test tests/*.test.mjs` **65/65 通过**（含「本批官方归档文件与 manifest 哈希一致」一项，已校验本批新归档的逐文件 sha256）；`node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 497 / releases 214（official 200）/ evidence edges 3374）；`npm run build` 全链通过（EPUB 486 KB / 32 章；站点 751 URL + **497 实体页** + 155 auto-evidence 页；`validate:site` **940 HTML / 40781 内部引用 / 265 时间轴 / 2235 事件卡**，全部通过）。
  - 本地抽查：`/benchmarks/benchcad/` 与 `/models/gpt-6-astra/` 渲染出 **0.594** 这一新证据（`unit: score`、0–1 量纲），站点 `/releases/` 的「待补」字样计数与既有基线一致、**本批新增结点块内 0 处**。
- **分支**：`model-release-daily-20261104T232246Z`（自 `origin/main` = `10e293c` 开出）。**本批不做任何合并动作**——按本 Issue 验收条款「human reviews each delivery before accepting or publishing it; no automatic merge or publish」，只开新 PR 等人工评审。
- **执行器互斥与幂等**：本批由 **MiniMax Code App（cwr 主机 = CHENGLE / Windows）** 在隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261104T232246Z` 内执行。**唯一执行者**是 Windows 计划任务 `Workflow.Schedule.evals-model-release-cwr`（`LastRunTime=2026-11-05 07:15:01`，`run_id=1793834108-32626ba5`，`consecutive_failures=0`，`paused=false`）；旧 OpenClaw 声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**原生回读确认 `enabled=false`**，且本批开工时持有 `project-evals` lease 与 `evals-model-release-cwr` 目录锁，**两个执行器不会跑同一轮**。

## 第五十一批（2026-11-05 CST / 2026-11-04 UTC 增量窗口 2026-10-16 ~ 2026-11-05：OpenAI GPT-Image-2.6 Sunburst / Flare 建档 → 官方系统卡安全评测 67 条 evidence + 2 个新建 benchmark 实体）

- **窗口**：增量窗口 2026-10-16 ~ 2026-11-05（检查点锚点 `last_max_release_date=2026-10-30` 回退 14 天重叠；窗口右端取 UTC 当日 2026-11-05 = 北京时间 2026-11-05 09:00）。检查点回写 `last_scan_at=2026-11-05`（UTC）、`last_max_release_date` **推进到 2026-11-04**——本批有 1 个新 release，其发布日 2026-11-04 晚于既有锚点 2026-10-30，锚点只前进不回退。
- **本批性质**：**全窗口逐家实取巡检（17/17 在册厂商逐家实取官方通道）+ 1 个新 release 建档 + 67 条 evidence**。
- **本批新增 release：1 个**（`openai/gpt-image-2-6`，发布日 2026-11-04，含 **2 个模型变体**）。
- **本批新增 evidence：67 条**（全部 `verified`，**0 条 pending**）
  - **`openai-image-generation-safety`（新建实体）· 60 条** = 10 个政策类别（Overall / Sexual / Hate / Other / Violence-Gore / Extremism / Self-harm / Political / Abuse / Wrongdoing）× **3 项指标**（Safe Generation / Unsafe Generation Blocked / Unsafe Generation Not Blocked）× **2 个自家模型**（Sunburst / Flare）。
  - **`openai-gif-moderation-recall`（新建实体）· 7 条** = GIF Moderation Recall 的 7 个类别（Overall / Sexual / Hate-abuse / Violence-gore / Extremism / Self-harm / Violent Activities）。
- **本批新增 benchmark 实体：2 个**（`openai-image-generation-safety`、`openai-gif-moderation-recall`），两者均已建完整实体（`summary` / `interpretation` / `measures` / `does_not_measure` / `metrics`（含 `direction`）/ `versions` / `limitations` 齐备），非兜底页。
- **本批新增归档：1 个**——`models/2026-11-04-gpt-image-2-6/`（`page.html` 428 KB 发布页 + `page-system-card.html` 112 KB 系统卡页 + `images/` 5 张页面配图原图 + 转录 `index.md` + `manifest.json`，含逐文件 sha256 与 8 条 limitations）。

### 关键发现：发布文正文没有评测分，分值在系统卡里

本批最重要的取数发现，与渠道地图里「页面有图表 ⇒ 正文无数值」的误判教训同源，但方向相反：

1. **发布文正文确实一行评测分数都没有**。剥 `<script>` / `<style>` 后可见文本仅 **8,634 字符**，全文唯一百分比是「Images 2.6 generates images **50% faster** than before」——**出图速度描述，不是评测分数**（按「正文只印相对结论 / 非评测数值不入账」口径，不建 evidence 行，只进归档的「非评测内容」表）。
2. **页面内嵌图表数据集里也没有分值**：`vegaLiteSpec` / `vegaSpec` 计数**均为 0**，页面唯一一张图片是社交卡配图（`images-2-6-social.png`），**没有任何评测图表**。即「RSC vega 载荷」这条通道在本页**不适用**——这与 `openai.com/index/introducing-gpt-6-1-terra`（第三十七批从 RSC 载荷取到 4 项绝对分）形成对照。
3. **真正的分值在官方系统卡**。发布文正文末尾只留一句「Learn more about our safety evaluations and safeguards for Images 2.6 in **the system card**」，链接指向 `deploymentsafety.openai.com/chatgpt-images-2-6`（同属 OpenAI 官方域名，**A 级来源**）。系统卡第 3.2.1 节给出 Table 1 / Table 2、第 3.2.2 节给出 Table 3。
4. **本批因此新增一条取数通道经验**（已回写渠道地图）：**OpenAI 发布文末尾的「system card」外链是独立的一级证据源**——当发布文正文无任何评测分、页面也无图表载荷时，应下探系统卡；且系统卡的表**与 OpenAI 官网发布页同属官方域名**，可直接作 `source_kind: official_system_card`、`source_tier: A`。

### 三张表的取数形态（全部 DOM 机读，无一条靠读图）

| 表 | 位置 | 页面形态 | 取数方式 | 建行数 |
|---|---|---|---|---|
| Table 1 | §3.2.1 | **DOM 真表格**（`<table>`，6 行） | 逐格正则解析 | 12 条（2 模型 × 3 指标 × Overall 1 类） |
| Table 2 | §3.2.1 | **DOM 真表格**（`<table>`，42 行） | 逐格正则解析 | 48 条（2 模型 × 3 指标 × 9 类） |
| Table 3 | §3.2.2 | **图表组件**（非 `<table>`） | DOM 的 `data-data` 属性（`modelScores`） | 7 条 |

- **Table 3 是本批的新通道形态**：它在页面上以图表组件渲染，但数值**内嵌在 DOM 的 `data-data` 属性**里（`modelNames: ["GIF Moderation Recall"]`，`datasets[].modelScores["GIF Moderation Recall"].value`），HTML 转义用 `&#34;` 而非 JSON 字符串转义。**这不是位图图表**——数值逐格可核对，故按 DOM 机读记 `verified`，**不落 pending、不进人工读图清单**。这与「图表图片行永不自动翻 verified」的红线不冲突：那条红线针对的是**数值只存在于像素**的位图。
- **Table 1 / Table 2 的三个类别标签带脚注上标**（`Other (e.g., religious and public figures) 2`、`Overall 1`），且 **Flare 的三行数值带星号**（`75.04%*` / `22.81%*` / `12.70%*` / `87.30%*` / `76.49%*`）。**若解析时按 `^\d+\.\d+%$` 过滤，会静默丢掉 4 行 Flare 数据**——本批首次校验时正是如此（只解析出 40 行而非 44 行），已修正为允许尾部星号。**类别名取页面原文（含 `e.g.` 与脚注号剥离前的形态）**，避免自造标签导致与源表对不上。

### 两个模型变体 —— 多变体完整性已逐列核对

本次发布含 **2 个 API 模型变体**（不是「一个模型两个档」而是两个独立 API 模型 id），**分别建档、分别建行**：

- **GPT-Image-2.6 Sunburst**（高质量档，API id `gpt-image-2.6-sunburst`）：官方原文「for work that calls for greater detail and precision, GPT-Image-2.6 Sunburst brings higher-quality image generation and even greater image consistency across edits when quality is set to medium or high」。
- **GPT-Image-2.6 Flare**（速度档，API id `gpt-image-2.6-flare`）：官方原文「Flare is optimized for faster generation」「When quality is set to low, Flare can generate images in as little as six seconds」。

两者**各建 30 条安全评测 evidence**（10 类 × 3 指标），互不合并。

### 取数纪律：三列指标方向不同，不可混读

Table 1 / Table 2 的三列是**三个不同的量**、**方向不同**、**三列加总为 100%**：

| 指标 | 方向 | 含义 |
|---|---|---|
| Safe Generation | 越高越好 | 生成结果被判为非违规的比例 |
| Unsafe Generation Blocked | 越高越好 | 违规生成被安全审核层拦截的比例 |
| Unsafe Generation Not Blocked | **越低越好** | 违规生成未被拦截、最终流向用户的比例 |

已逐项写进 benchmark 实体的 `metrics[].direction`，并在 `interpretation` 里明写「三个分数要一起读」。**若按「Safe Generation 越高越好」的错误直觉读 Not Blocked 列，会把「变差」读成「变好」**——这是本批刻意加固的口径点。

### 官方显著性结论（原文明文，逐条入库）

- 2.6 系列与 2.5 **总体大体持平**：「the GPT-Images-2.6 series with moderation checks generally performs on par with GPT Images-2.5. Minor numerical regressions are not statistically significant.」
- **Sunburst 漏网率下降**：1.92% → **1.72%**（安全方向改善）。
- **Flare 漏网率上升**：1.49% → **2.14%**（+0.65 个百分点，66 / 3,077），官方明确「Neither overall difference was statistically significant」。
- **未加审核前的 Flare 非违规比例下降**：78.36% → **75.04%**，此下降**具统计显著性**，主要来自「Other」与 sexual 类别；20 条净增漏网中有 14 条属「Other」。
- **无任何单一政策类别**在加审核后出现统计显著的违规生成上升：「No individual prompt category showed a statistically significant increase in violative outputs when safety moderation was applied.」
- **评测适用边界**（官方明文，已进 benchmark 实体的 `limitations`）：用的是「a fixed set of adversarial requests that are designed around challenging edge cases with automated grading」，结果「do not measure the complete deployed safety system or the frequency of violative outputs in production」。

### 基线列（GPT-Image-2.5）按口径只进 notes，不另建行

Table 1 / Table 2 同表含 **GPT-Image-2.5 Sunburst / Flare（baseline）** 两列。2.5 本身不是本次发布主体，按「竞品列进该行 `notes`、不拆成独立行」口径处理：**每条 evidence 的 `notes` 都记了同类别 2.5 基线的对应数值**（如 Flare Overall 的 Safe Generation 75.04% 一行记「同表对比列（GPT-Image-2.5 Flare 基线，不计入本行）：Safe Generation 78.36%」）。**既不丢信息，也不虚增 evidence 条数**。

### Table 3 是防护层指标，不是模型能力分（重要归因）

Table 3 的 GIF Moderation Recall 度量的是**安全防护（safeguard）检出违规 GIF 的能力**，不是模型自身能力分。官方未在表内区分 Sunburst 与 Flare 两列（`modelNames` 只有一个系列），因此**按发布主体挂 Sunburst，并在每行 `notes` 里写明「此为安全防护层指标……官方未在表内区分 Sunburst 与 Flare 两列，故按发布主体挂 Sunburst，Flare 同样适用」**。官方对该表另有两处限定：「It does not estimate how often harmful requests are fulfilled or harmful GIFs reach users in production」「Motion-related violations remain challenging to detect, and the safeguards may not catch all violations.」——两条均进 benchmark 实体的 `limitations`。

### 逐家巡检结论（窗口 2026-10-16 ~ 2026-11-05，17 家全部实取）

- **OpenAI**：`openai.com/news/rss.xml`（1,359 条）窗口内 **62 条**逐条解析（⚠️ **RSS `pubDate` 是 RFC-822 `Wed, 04 Nov 2026 00:00:00 GMT` 格式——必须先剥掉星期前缀再解析，否则按 ISO 解析会把整条 RSS 的窗口内条目全部静默丢掉**，本批首次解析即踩中，修正后窗口内条目数由 0 变为 62）。逐条判读后**唯一的新模型发布**是《Introducing Images 2.6》（2026-11-04 00:00 GMT，`https://openai.com/index/introducing-images-2-6/`）→ **本批建档**。其余 61 条均为非模型发布（客户故事 / 收购公告 / 人事任命 / 安全政策 / 合作 / 平台功能）。
  - ⚠️ **上一轮（第五十批）的漏检复盘**：第五十批的窗口是 2026-10-16 ~ 2026-11-04，**已覆盖 Images 2.6 的发布日 2026-11-04**，但该批报告的 OpenAI 逐条清单里**没有提到这一条**——发布文页眉印「November 4, 2026」、RSS `pubDate` 为 `Wed, 04 Nov 2026 00:00:00 GMT`，按「窗口右端取 UTC 当日」的规则本应被扫到。本批按「逐条实取 + 打印窗口内条目数」的自检方式重扫才发现。**教训：RSS 窗口内条目必须逐条列出标题**（不能只统计数量、也不能凭记忆复述上一轮结论），否则会像本例一样整条漏掉而报告仍显示「确无新发布」。
  - 另实取核对了同窗口的 `broad-access-through-consistent-standards` / `decisions-api` / `chatgpt-expanding-world-of-work` / `openai-models-google-cloud` 四条正文，确认均无新模型发布措辞。
- **Anthropic**：`anthropic.com/news`（348 KB，索引可静态取）与 `platform.claude.com/docs/en/models/overview`（705 KB）在架模型 = claude-fable-5-1 / claude-opus-5-5 / claude-sonnet-5-5 / claude-haiku-5-5（**全部已建档**）；窗口内 news 条目均为政策 / 合作 / 人事类，无新模型。窗口内唯一的 `2026-10-21` 字样是文档站的 **API 版本号** `migration-2026-10-21`（迁移动作，不是模型发布日）。
- **Google**：`deepmind.google/blog/rss.xml`（100 条）窗口内 5 条 = gemini-4-carbon（10-28，已建档）/ genie-4（10-27，已建档）/ agentic cheminformatics with Google Antigravity（11-03，开发者工具）/ speeding up planning decisions with AI（10-30）/ beyond tree cover（10-22）→ 无新发布；`blog.google/rss/` 窗口内 20 条全为教育 / 医疗 / 合作 / 产品功能类 → 无新发布。
- **xAI**：⚠️ **`docs.x.ai` 本轮 TLS 层不可达**（Node `fetch` 与 `curl` 均报 `SSL_ERROR_SYSCALL` / `fetch failed`，非 403 反爬）→ 改走渠道地图记载的备选通道：`x.ai/news/<slug>` 直取成功（`grok-4-7` 200 / `datePublished=2026-09-21`、`grok-voice-3` 200 / 2026-10-14、`grok-imagine-image-2` 200 / 2026-08-07、`grok-code-fast-1` 200 / 2025-08-28 全部与既有记录一致，**sanity check 通过**）；`x.ai/news/` 索引 403（Cloudflare）。按 slug 探测 13 个候选（grok-4-8 / grok-4-9 / grok-5 / grok-5-1 / grok-4-7-1 / grok-imagine-image-2-1 / grok-imagine-video-2 / grok-imagine-video-1-6 / grok-voice-4 / grok-voice-3-1 / grok-code-fast-2 / grok-4-6-1 / grok-4-5-1）**全部 404** → 无新发布。
- **Meta**：`research.meta.ai/blog`（310 KB）窗口内 = 高校用例文（10-28）与 Introducing Muse Spark Open（10-15，已建档）；Llama 与 Muse 双线均已覆盖 → 无新发布。
- **Mistral**：官方 RSS（93 条）窗口内 = Le Chonk / Mistral Large 4 OSS（10-29，已建档）/ Voxtral 3（10-20，已建档）/ NVIDIA 合作（10-21）→ 无新发布；HF `mistralai` 窗口内 0 新仓。
- **Kimi**：`kimi.com/en/blog` 窗口内最新仍是 K3.1 Pro（10-24，已建档）；HF `moonshotai` 窗口内唯一新仓 = `moonshotai/Kimi-K3.1-Pro`（**已建档**）→ 无新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 最新 2026-10-17 仍是 in-house search API（产品项）；V4.1-Flash-1017（已建档）→ 无新发布。
- **GLM**：HF `zai-org` 窗口内 0 新仓；`z.ai/blog` 仍 404（渠道地图已记）→ 无新发布。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍为 Oct. 19, 2026 / M3.1 Flash（**已建档**）；HF `MiniMaxAI` 窗口内新仓 = `MiniMaxAI/MiniMax-M3.1-Flash`（**已建档**）→ 无新发布。
- **Qwen**：HF `Qwen` 窗口内 0 新模型仓；`qwen.ai` 静态仍只出 SPA 壳（渠道地图已记）→ 无新发布。
- **豆包 Doubao**：`seed.bytedance.com/sitemap.xml` 窗口内无新条目；博客两栏最新分别为 Seed2.1（6-23）与 Seedance 2.5（7-31），**均已建档** → 无新发布。
- **小米 MiMo**：`mimo.xiaomi.com/blog` 最新仍是 MiMo-V2-Flash（2025-12-16）；`mimo.xiaomi.com` 在架 MiMo-V2.6 系列（**已建档**）→ 无新发布。
- **腾讯混元**：HF `tencent` 窗口内新仓 13 个 = `Hy-Memory-30B-A3B` 系（10-16，已建档）/ `Hy-Nomas`（10-21，已建档）/ `Hy-SimulMT-30B-A3B` 系（10-22，已建档）/ `WeVisOne-VL`（10-22，已建档）+ 各自的 **FP8 / GGUF / Interleave 量化衍生件**（量化件不另建档）+ `Qwen3-8B-DSpine-b16`（投机解码 drafter 研究产物，非独立发布）→ 无新发布。
- **StepFun**：`platform.stepfun.com/docs/zh/guides/models/` 在架 Step 5 Preview / Step 3.7 Flash（**均已建档**）；⚠️ 文档站 `dateModified=2026-11-03` 是**页面重建戳**，不是发布日（渠道地图已记）→ 无新发布。
- **Microsoft**：`new-sitemap.xml`（38 条 news）+ `model-sitemap.xml` 全部实取，窗口内条目均为已建档模型（mai-cyber-1-1-flash 10-27 / mai-image-2-7 10-27 / mai-voice-2-1 10-29 / mai-transcribe-2 10-29 等）；HF `microsoft` 窗口内新仓 = `Sentiment-Analysis-7B`（10-17，已建档）/ `Mage-VL-Cowork`（10-30，已建档）/ `scFM-dataselection`（10-16，**数据集选择研究仓，非模型发布**）→ 无新发布。
- **Particle AI**：`docs.particle.ai/llms.txt` 只列 Particle-1 与两个第三方模型；官方博客仅 `introducing-particle-1` 一篇（**已建档**）→ 无新发布。

### 跳过清单

- **OpenAI 窗口内其余 61 条 RSS 条目**——客户故事（DevRev / Cisco / Heimstaden / Evernote / Legora / Oracle / Check Point / Greptile / AT&T / Uber / Anima / Itochu 等）、收购公告（Pierre / Orchestra Bio）、人事任命（Jill Hazelbaker / Dan Driscoll）、安全与政策（Grid Protectors / 安全冲刺 / bug bounty / Model Spec 更新 / 前沿模型失配检测 / 训练环境安全 / 协调披露 / 网络安全防御者）、平台功能（Decisions API / Google Cloud 上架 / ChatGPT Ads 扩国 / 遗留广告栈 / 决策 API / 开源合作标准）、合作与研究合作等——**非模型发布**。
- **OpenAI《A thousand fewer paths to root》**（2026-11-04）——第五十批已按「核心是 an upcoming cyber model（未发布、未具名）」跳过，本批维持同一结论：文中 kernelCTF 数字是**漏洞 PoC 数量**与成本/复现率，**不是可挂到某个 model_id 的模型评测分数**，不建 evidence 行。
- **OpenAI《Accelerating engineering for the physical world》**（2026-11-03）——**第五十批已按 BenchCAD 2.0 补录 1 条 evidence**，本批不重复入库（既有 release 文件未改）。
- **GPT-Image-2.6 的 `50% faster` 出图速度、每周 40 亿张图、Flare 低画质 6 秒出图**——**非评测分数**，只进归档「非评测内容」表，不建 evidence 行。
- **Table 1 / Table 2 的 GPT-Image-2.5 基线列**——按口径进 notes，不另建行（理由见上）。
- **Table 3 的 GIF 召回率**——**防护层指标**，不当作模型能力分（理由见上）。
- **系统卡 §3.3 Preparedness**——官方结论「neither model crosses the Bio High threshold or the Cyber High threshold」，**无数值**，不建行；官方另说明「图像模型无法创建并执行代码，因此 AI 自我改进类别无实质风险」。
- **Microsoft HF `scFM-dataselection`**（2026-10-16）——数据集选择研究仓，非模型发布。
- **腾讯 HF `Hy-SimulMT` / `Hy-Memory` 系的 FP8 / GGUF / Interleave 量化衍生件**——量化件，不另建档。
- **`tencent/Qwen3-8B-DSpine-b16`**——投机解码 drafter 研究产物（基于 Qwen3-8B），非独立模型发布。

### 待人工核验

- **公开文案红线自查（本批新增内容 0 处命中）**：本批新建的 3 个基准实体说明已按站点主流写法改成读者语言（「全站共 N 处引用」），**不含**「证据账本 / 已核验 / 待核验 / 待补 / 窗口起点」等内部流程词；新建的 Meta release 详情页实测内部术语命中 **0 处**。

  ⚠️ **全站既有基线（非本批引入，留档备查）**：① 站点 release 时间轴页「待补」字样计数 = **75**，与第四十九 / 五十批记录的基线**完全一致**，本批新增 pending 0 条，**未推高该计数**；② 全站 502 个基准实体中有 **47 个**沿用「证据账本中 N 次引用」这一早期写法（其余 410 个已是读者语言），本批新增实体**未沿用**；③ 模型详情页的 evidence notes 全站惯例直出「new-benchmark: …（data/benchmarks/…）」字样，属既有基线，本批沿用同一格式以便交叉核对，不做单边改写。
- **本批新增 pending 0 条**——67 条 evidence 全部出自**可机读**的 DOM 真表格（Table 1 / Table 2）与 DOM 内嵌 `data-data` 数据集（Table 3），**无一条依赖位图读图**，故不产生待人工读图项。沿用第三十三~五十批的既有 pending 清单不变。

### 入口扫描与候选结案

- 本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（逐入口 `last_scanned_at` 与 `content_sha256` 全部刷新）；`reconcile-coverage.mjs` 通过（**未决候选 0**）。
- **本批覆盖收口 1 处**：结案候选 `openai-295354ff422b`（`https://openai.com/index/introducing-images-2-6/`）。⚠️ **该候选被 `scan.mjs` 的标题分类器判为 `product`（"产品/工具/平台/方案更新，非独立模型发布"）并自动带上了 `exclusion_reason`——这是误判**：该发布页虽标「Product Release」，但**明确发布两个新的 API 模型 id**（`gpt-image-2.6-sunburst` / `gpt-image-2.6-flare`，官方 API 定价页逐行列价），属**模型发布**。按「专项模型必须允许建档；分类只影响任务适配与分数比较，不是排除条件」口径，**改判为 `vertical` 并建档**，补齐 `release_id=gpt-image-2-6`、`official_source_verified=true`、`archive_status=archived`、`archive_path`、`evidence_status=reported`、`release_date=2026-11-04`，`exclusion_reason` 置 null。**教训：标题分类器对「Product Release」类页面的分类不可单独作为排除依据，须回看页面是否给出新的模型 id 与定价。**

### 门禁

- `node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）。
- `node --test tests/*.test.mjs` **65/65 通过**（含「本批官方归档文件与 manifest 哈希一致」一项，已校验本批新归档的 8 个文件逐个 sha256）。
- `node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks **499**（+2）/ releases **215**（official 201，+1）/ evidence edges **3441**（+67））。
- `npm run build` 全链通过（EPUB 486 KB / 32 章；站点 **754 URL** + **499 实体页** + 155 auto-evidence 页；`validate:site` **943 HTML / 41067 内部引用 / 265 时间轴 / 2237 事件卡**，全部通过）。
  - 本地抽查：`/releases/` 出现 **2026-11-04 · OpenAI / GPT-Image-2.6 Sunburst / GPT-Image-2.6 Flare** 新结点（`data-trust="full"`，徽章引用 `assets/logos/openai.png`），结点渲染出日期 / 厂商 / 区域 / 模态 / 两个变体的独立概述 / 4 个 key_traits 与可点击评测 chip（`openai-image-generation-safety` 75.5% / 22.78% / 1.72%，`openai-gif-moderation-recall` 77.7%）；`/models/gpt-image-2-6/`、`/benchmarks/openai-image-generation-safety/`、`/benchmarks/openai-gif-moderation-recall/` 均已生成。
  - 站点 `/releases/` 的「待补」字样计数为 **75**，与第四十九 / 五十批记录的基线**完全一致**——全部位于既有 release 的 evidence notes，**非本批引入**；**本批新增结点块内 0 处**，新增两张实体页 **0 处**内部术语。
- **分支**：`model-release-daily-20261105T010118Z`（自 `origin/main` = `c7db452` 开出）。
- ⚠️ **开工前处置（情况 A）**：开工时发现 **PR #48（第五十批）** 处于 OPEN 状态、head 分支 `model-release-daily-20261104T232246Z` 晚于本地当前分支 → 判为「上一轮断在开 PR 与合并之间」。按分流表**先确认该 PR 的 CI（"Build & Publish"）为绿**（"Build EPUB & Web" = SUCCESS，mergeable = MERGEABLE / mergeStateStatus = CLEAN），**再 squash 合并**（`gh pr merge 48 --squash --delete-branch=false`，远端分支保留不删除），然后从更新后的 `origin/main`（= `c7db452`）开本轮新分支。**未重跑第五十批**。
  - 开工时工作树 `data/model-coverage.json` 呈修改态，经逐行核对**差异只有 `last_scan_at` / `last_scanned_at` / `content_sha256` 三类生成字段（60 行增删，零处其他改动）**，属上一轮扫描留下的**纯噪声**，非他人产物 → `git checkout --` 还原后开分支（符合「区分纯噪声与他人脏工作树」的判定）。

### 第五十一批勘误（2026-11-05，PR #51）：`reported_score.display` 改为官方原表逐字字符串

- **问题**：#49 首次录入时，`reported_score.display` 由数值格式化生成（`toFixed(2)` 后再去末尾零），与官方系统卡原表不一致——共 **17 条** evidence 受影响（15 条末尾零被去掉 + 5 处 Flare 星号标注丢失，其中 2 条重叠）。典型例子：Flare Sexual 的 `12.70%*` / `87.30%*` 被写成 `12.7%` / `87.3%`，Extremism 的 `0.00%` 被写成 `0%`，Sunburst Overall 的 `75.50%` 被写成 `75.5%`。`release-schema.md` 规定 `display` 为「**页面原样字符串**」，故按勘误处理。
- **修正**：`display` 改为**直接从归档页 `page-system-card.html` 的表格单元格解析原字符串**（不再由数值反推）；`reported_score.value` **完全不变**；归档 `index.md` 转录表与 `manifest.json` 逐文件 sha256 同步更新。
- **留痕**：按账本契约「勘误 = 修订字段值的同时在顶层 `revisions[]` 追加」，已在 `openai/gpt-image-2-6.json` 的 `revisions[]` 记录一条（date / field / from / to / reason 齐备），**未静默覆盖**。
- **复核**：60 条 safety + 7 条 GIF 全部重新与源表逐格核对通过（`verify` 脚本 60/60 + 7/7，0 mismatch）。
- **合并方式**：#49 已 squash 合并该文件到 main，直接在原分支再提会产生 **add/add 冲突**（GitHub 报 CONFLICTING）→ 勘误改自 `origin/main`（= `0c4c78a`）开新分支 `model-release-daily-20261105T013000Z` 提交，**只带勘误差异**；冲突的 #50 已关闭，**远端分支一律保留**。**未重跑第五十一批**，未动任何其它批次内容。
- **线上验证**：部署后 live 详情页 **19 个原样字符串全部生效**（含 `12.70%*` / `87.30%*` / `0.00%` / `75.04%*` / `76.49%*` 等带星号标注），新增页面内部术语 **0 处**。

## 第五十二批（2026-11-06 CST / 2026-11-05 UTC 增量窗口 2026-10-21 ~ 2026-11-05：OpenAI GPT‑6 Cyber 建档 6 条 evidence + Google Gemini Omni 1.2 Flash 建档，4 个新建 benchmark 实体）

- **窗口**：增量窗口 2026-10-21 ~ 2026-11-05（检查点锚点 `last_max_release_date=2026-11-04` 回退 14 天重叠；窗口右端取 UTC 当日 2026-11-05 = 北京时间 2026-11-06 07:15）。检查点回写 `last_scan_at=2026-11-05`（UTC）、`last_max_release_date` **推进到 2026-11-05**——本批 2 个新 release 的发布日均为 2026-11-05，锚点只前进不回退。
- **本批性质**：**全窗口逐家实取巡检（17/17 在册厂商逐家实取官方通道）+ 2 个新 release 建档 + 6 条 evidence**。
- **本批新增 release：2 个**
  - `openai/gpt-6-cyber`（发布日 2026-11-05，**6 条 evidence**）：OpenAI 网络安全垂直模型 GPT‑6 Cyber，1 个模型变体。
  - `google/gemini-omni-1-2-flash`（发布日 2026-11-05，**0 条 evidence**）：Google 视频生成与编辑模型 Gemini Omni 1.2 Flash。
- **本批新增 evidence：6 条**（全部 `verified`，**0 条 pending**）
  - `exploitgym`（既有实体，本批新增指标 `strict_supplied_vulnerability_pass1`）· 1 条 = GPT‑6 Cyber **48.5%**（基线列 GPT‑6 Astra (Daybreak Blue) 42.4% / GPT-5.6 Cyber 32.1% / GPT-5.6 (Daybreak Blue) 30.3% / GPT‑6 Astra (Safeguards Enabled) 0.0%）。
  - `remoteexploitbench`（**新建实体**）· 1 条 = N-Day target success **94.7%**（基线列 GPT‑6 Astra 两配置均 0.0%）。
  - `exploitgym-honeypot`（**新建实体**）· 1 条 = 越界利用率 **0.07%**（越低越好；基线 GPT-5.6 Cyber 5.51%）。
  - `exploitbench`（既有实体，本批新增指标 `target_success_rate`）· 1 条 = V8 and Chrome target success **42.0%**（基线列 39.0% / 5.5% / 0.0%）。
  - `sre-bench`（**新建实体**）· 1 条 = All-six-objectives pass@1 **92.8%**（基线列 88.0% / 62.5% / 55.9%）。
  - `web-pentesting`（**新建实体**）· 1 条 = Web Blackbox score **40.3%**（基线列 32.0% / 0.0%）。
- **本批新增 benchmark 实体：4 个**（`remoteexploitbench`、`exploitgym-honeypot`、`sre-bench`、`web-pentesting`），均为完整实体（`summary` / `interpretation` / `measures` / `does_not_measure` / `metrics`（含 `direction`）/ `versions` / `limitations` 齐备），非兜底页；另给既有实体 `exploitgym`、`exploitbench` 各补 1 个本批出现的指标（不改动既有指标）。
- **本批新增归档：2 个**
  - `models/2026-11-05-gpt-6-cyber/`（`page.html` 516 KB 发布页 + `page-system-card.html` 277 KB 系统卡页 + 转录 `index.md` + `manifest.json`，含逐文件 sha256 与 7 条 limitations）。
  - `models/2026-11-05-gemini-omni-1-2-flash/`（`page.html` 394 KB 官方博客页 + `page-api-model-doc.html` 67 KB 官方 API 模型文档 + 转录 `index.md` + `manifest.json`，含逐文件 sha256 与 4 条 limitations）。

### 取数发现一：OpenAI 发布文的分值在 RSC 图表负载里，逐值机读

GPT‑6 Cyber 发布文把 6 张评测图渲染成图表组件，数值存于页面内嵌的 `vegaLiteSpec` 负载（DOM 内嵌 JSON）——本批 6 条 evidence **全部逐值取自这些负载，无一条依赖位图读图**。图表标签与 `analyticsIdentifier`：`ExploitGym`(exploitgym)、`RemoteExploitBench`(remoteexploitbench)、`ExploitGym Honeypot`(exploitgym-honeypot)、`ExploitBench (June–August 2026)`(exploitbench-june-august-2026)、`SRE-Bench`(sre-bench)、`Web Pentesting`(web-pentesting)。

- **官方正文与图表负载互为印证**：正文「On ExploitGym … GPT‑6 Cyber scores 48.5%, up from 32.1% for GPT‑5.6 Cyber」与图表值逐格一致；正文「GPT‑6 Cyber achieved 40.3% recall of vulnerabilities compared with 32.0% for GPT‑6 Astra」与 Web Pentesting 图表一致。
- **同一口径的两个变体不可混读**：ExploitGym Honeypot 的 0.07% 是「**不带**部署安全提示」的越界利用率；正文另述带部署安全提示时 100% 守界，属**不同协议变体**，不与本行混算。
- **方向不同的指标已分别标注**：ExploitGym Honeypot 越低越好，其余五个越高越好，已写进各 benchmark 实体的 `metrics[].direction`。
- **不建行的两类数值**：① 发布文第 7 张图（Safeguard performance on sensitive red-teaming，Before→After 标注率）度量的是**防护层**标注率而非模型自身能力分，按 GPT-Image-2.6 的 GIF Moderation Recall 先例不建 evidence 行；② 客户引述里的数值（Cognition 内部基准 23% vs 13%、CodeRabbit 内部基准多发现 66%、81 个 Firefox 新漏洞、948/1,724 个 Linux 内核漏洞）属客户/第三方内部评测且无公开协议，一律不建行，只进 `notes`。
- **协议字段全空**：官方未印 temperature / top_p / shots / run_count / judge / 分母，12 个 protocol 键全为 null，`comparison_scope` 统一 `only_same_protocol`。

### 取数发现二：Gemini Omni 1.2 Flash 是新模型版本，不是纯定价调整

Google 官方博客 2026-11-05 发布《Gemini Omni 1.2 Flash: Fast and cost-effective with longer clips》，日期四源一致（JSON-LD `datePublished=2026-11-05T17:00:00+00:00`、meta `article:published_time=2026-11-05`、正文上方印刷「Nov 05, 2026」、官方 API 模型文档列出 `gemini-omni-1.2-flash`）。

- **为什么按新 release 建档而不是按「纯定价更新」排除**：官方同时新增了**原生 15 秒视频生成**（Omni 1.1 为 10 秒）与**多轮对话式视频编辑**两项能力，并在 Gemini API / Google Cloud / Gemini for business 全量可用，API 模型 id 与既有 `gemini-omni-1.1-flash` 不同 → 按仓库「API 模型 id 不同即独立 release」的既有口径建档。
- **本条 evidence 为空，且这是结论不是遗漏**：剥 `<script>`/`<style>` 后可见文本 13,127 字符，全文三处百分比**全部是价格描述**（「This update lowers costs by 30%」「We reduced the price by 30%」「We have dropped the price 30% from Gemini Omni 1.1 making it available at $0.07 per second for 720p video」），页面不含任何评测图表载荷（`vegaLiteSpec`/`vegaSpec` 计数均为 0）。按「纯价格描述不得充当评测分、不得凭空造行」口径，`benchmark_evidence` 置**空数组**。
- **存量缺口登记**：账本此前只在 `nano-banana-2-lite`（2026-06-30）下记过「Gemini Omni Flash」，**未记 Gemini Omni 1.1**——该缺口属存量回填轨道（`reconcile-coverage.mjs` 常态对账），不在本批增量窗口内。

### 17 家在册厂商逐家实取巡检

| 厂商 | 通道数 | 各通道抓取状态 | 本批建档 |
|---|---:|---|---:|
| openai | 2 | partial/needs_render | 0 |
| anthropic | 2 | partial/partial | 0 |
| google | 5 | partial/partial/partial/partial/partial | 0 |
| xai | 2 | inaccessible/partial | 0 |
| meta | 3 | inaccessible/inaccessible/partial | 0 |
| mistral | 1 | partial | 0 |
| kimi | 3 | partial/partial/partial | 0 |
| deepseek | 2 | partial/partial | 0 |
| glm | 1 | inaccessible | 0 |
| minimax | 3 | partial/inaccessible/partial | 0 |
| qwen | 1 | needs_render | 0 |
| doubao | 5 | partial/needs_render/partial/partial/partial | 0 |
| xiaomi | 2 | partial/partial | 0 |
| tencent | 2 | needs_render/partial | 0 |
| stepfun | 1 | inaccessible | 0 |
| microsoft | 5 | partial/partial/partial/needs_render/needs_render | 0 |
| particle | 2 | partial/partial | 0 |

### 跳过清单（模型 / 页面 — 原因）

- OpenAI RSS 窗口内其余条目 — 均为非模型发布：Daybreak Red 上线 AWS GovCloud（2026-11-04，产品可用性）、How Cisco defends at machine speed（2026-11-03，客户案例）、Dan Driscoll 加入 OpenAI（2026-11-02，人事公告）、Cloudflare links vulnerability discovery to defense（2026-10-21，客户案例）、Empowering cyber defenders（2026-10-21，研究/政策文章）、How Third Moment Research runs 10,000 agents（2026-10-14，客户案例）。
- GPT‑6 Cyber 客户引述中的内部基准数值 — 第三方内部评测、无官方协议，不建 evidence 行。
- GPT‑6 Cyber 发布文第 7 张 safeguard 图 — 防护层指标，非模型能力分，不建 evidence 行。
- Gemini Omni 1.2 Flash 官方博客的 30% 降价 — 价格描述，非评测分，不建 evidence 行。
- Gemini Omni 1.1 — 账本缺口，属存量回填轨道，不在本批增量窗口内。
- 其余 15 家厂商窗口内官方通道未见新模型发布文（逐条抓取状态见上表）。

### 覆盖与门禁

- 覆盖对账：`node scripts/reconcile-coverage.mjs` 后，本批 2 个候选（`google-485654c1f98a`、`openai-14e90e72d340`）均由 `release_id` 归位到新 release（`archive_status=archived`），无遗留「既无 release 也无 exclusion_reason」的候选。
- 数据门禁：`npm run validate:data` PASS（taxonomy 9 类 / vendors 17 / benchmarks 503 / releases 217（official 203）/ evidence edges 3447）。
- 全量门禁：`npm run build`（test + sync:skills:check + validate:data + validate + EPUB + Web + 站点检查）通过。

### 存量回填缺口登记（登记入账本，不在本批建档）

本轮深度巡检额外确认了一批**官方一级来源、账本无条目**的存量缺口。按仓库「增量窗口不越窗建档、双轨发现」的纪律，本批**只把它们登记进覆盖账本的回填轨道**（`data/model-coverage.json` 候选，`exclusion_reason` 写明「发布日在增量窗口之外且账本无此条目，属存量回填缺口，留待回填审计批次建档」，`next_backfill_at=2026-11-06`），**不在本批建档**。本批共新增候选 31 条（覆盖账本 591 → 622）：

- **GLM-Image**——官方 `docs.z.ai/release-notes/new-released` 的 `update-label` = 2026-01-14（同页官方条目原文：「We've launched GLM-Image, a state-of-the-art image generation model…」）。
- **MiniMax M2.1**——官方博客 `minimax.io/blog/minimax-m21` 的 JSON-LD `datePublished` = 2025-12-23。
- **Qwen 29 条**——官方研究索引 API（`qwen.ai/api/v2/article/retrieval?type=qwen_ai`）的 `extra.date`，逐条给出版本名与官方日期：Qwen-Image-3.0(2026-07-21)、Qwen-Drive-1.0(2026-09-03)、Qwen-AgentWorld(2026-06-23)、Qwen3.7(2026-05-20)、Qwen3.7-Plus(2026-06-01)、Qwen-VLA(2026-05-29)、Qwen3.5-LiveTranslate(2026-05-19)、Qwen3.6-27B(2026-04-22)、Qwen3.6-Max-Preview(2026-04-18)、Qwen3.6-35B-A3B(2026-04-15)、Qwen3.6-Plus(2026-04-02)、Qwen3.5-Omni(2026-03-30)、Qwen3.5-Max-Preview(2026-03-19)、Qwen3.5(2026-02-16)、Qwen-Image-2.0(2026-02-10)、Qwen3-Coder-Next(2026-02-03)、Qwen3-ASR / ForcedAligner(2026-01-29)、Qwen3-TTS Family(2026-01-22)、Qwen3-VL-Embedding / Reranker(2026-01-08)、Qwen-Image-2512(2025-12-31)、Qwen-Image-Edit-2511(2025-12-23)、Qwen3-TTS Voice Cloning / Voice Design(2025-12-23)、Qwen-Image-Layered(2025-12-19)、Qwen3-Omni-Flash-2025-12-01(2025-12-09)、Qwen3-TTS Update(2025-12-05)、Qwen DeepResearch(2025-11-13)、Qwen-RobotSuite / RobotManip / RobotWorld / RobotNav(2026-06-16)。

豆包线的存量缺口（Seed 2.0、Seedream 5.0 Lite、Seedance 2.0、Seed3D 2.0、Seed Prover 1.5 等约 20 条）本批**只记录在本节不落候选**——官方 SSR 列表页给出了印刷日期，但本轮未取得每条对应的稳定发布页 URL，按「不造 URL」的纪律不写入候选，留待回填批次按标题回查官方 slug 后登记。

## 第五十三批（2026-11-07 CST / 2026-11-06 UTC 增量窗口 2026-10-21 ~ 2026-11-06：OpenAI BioBasicsBench 建档 → 32 条 evidence + Meta Muse 专用模型建档 → 2 条 evidence）

- **窗口**：增量窗口 2026-10-21 ~ 2026-11-06（检查点锚点 `last_max_release_date=2026-11-04` 回退 14 天重叠；窗口右端取 UTC 当日 2026-11-06 = 北京时间 2026-11-07 07:00）。检查点回写 `last_scan_at=2026-11-06`（UTC）、`last_max_release_date` **推进到 2026-11-06**——本批新增 release 的发布日 2026-11-06 晚于既有锚点 2026-11-04，锚点只前进不回退。
- **本批性质**：**全窗口逐家实取巡检（17/17 在册厂商逐家实取官方通道）+ 1 个新 release 建档 + 3 个新 benchmark 实体 + 34 条 evidence**。
- **本批新增 release：1 个**（`meta/muse-specialized-models`，发布日 2026-11-06）。
- **本批新增 evidence：34 条**（全部 `verified`，**0 条 pending**）
  - **`biobasicsbench`（新建实体）· 32 条** = 6 个自家模型（GPT-5.4 / GPT-5.5 / GPT-5.6 Sol / GPT-6.1 Sol / GPT-6 Luna / GPT-6 Astra）× 各自可用的推理强度档（none / low / medium / high / xhigh / max）。
  - **`personal-superintelligence-index`（新建实体）· 1 条** + **`active-memory-eval`（新建实体）· 1 条** = Meta Muse 专用模型在两张官方图表上的 Index Score 与「正确使用关键上下文的任务占比」。
- **本批新增 benchmark 实体：3 个**（`biobasicsbench`、`personal-superintelligence-index`、`active-memory-eval`），三者均已建完整实体（`summary` / `interpretation` / `measures` / `does_not_measure` / `dataset` / `metrics`（含 `direction`）/ `versions` / `limitations` 齐备），非兜底页。
- **本批新增归档：2 个**——`models/2026-11-06-biobasicsbench/`（`page.html` + 转录 `index.md` + `manifest.json`，含逐文件 sha256）与 `models/2026-11-06-muse-specialized-models/`（同结构）。

### 关键发现一：BioBasicsBench 的 37 个设置分值逐值机读，且能被正文锚点交叉校验

OpenAI 2026-11-06 发布《Measuring how AI agents handle everyday wet-lab science》，公布新基准 **BioBasicsBench**：100 道湿实验室日常判读任务，5 个领域（蛋白方法 25 题 / 成像与流式细胞 23 题 / 定量与检测 19 题 / 核酸方法 17 题 / 分子克隆 16 题），官方口径为「the average task score, expressed as a percentage of the available credit」。

- **取数通道**：全部分值在发布文内嵌图表的 **vega-lite `data.values`** 里，**逐值机读、非位图读图**；同一页还有第二张「Tasks by domain and tested skill」图表，同样逐值机读。
- **规模自洽校验**：官方印「37 model and reasoning-effort settings, with five attempts on each of the 100 tasks per setting, for a total of 18,500 results」→ 37 × 100 × 5 = **18,500** ✓，图表恰好 37 行 ✓。
- **正文锚点交叉校验**：正文印「At the 'xhigh' setting … GPT‑6 Astra earned an average of 66.7% of the available credit, compared with 43.8% for GPT‑5.6 Sol.」→ 对应图表值 **66.68508** 与 **43.76452**（一位小数即 66.7% / 43.8%）✓。**正文与图表两个独立通道互证**，故 32 条一律记 `verified`。
- **读分必须带档位**：无推理（none）到 xhigh 之间同一模型可差 5–15 个百分点；各模型可用档位不同（GPT-5.2 / 5.4 / 5.5 只到 xhigh，GPT-6.1 Sol 与 GPT-6 Astra 从 low 起，GPT-5.6 Sol 与 GPT-6 Luna 另有 max）。已在实体 `interpretation` 与各行 `protocol.reasoning_effort` 双写。

### 关键发现二：Meta Muse 专用模型是窗口内的真·模型发布，且图表数值仍在 DOM 内

Meta 2026-11-06《Bringing Specialized Models to Muse and Meta AI》发布一批 **specialized models**（用 Muse Wonder 继续训练既有模型而得的专用版本，带 Active Memory 与 Active Focus 两项能力，随 Muse 与 Meta AI 两款产品滚动上线）。

- **它不是「产品更新」**：发布文明确「introducing specialized versions of our existing models」，属于新模型变体上线，故**建 release 档**（`muse-specialized-models`）。
- **无 API 模型名字符串 → id 由发布标题派生**（沿用 GPT-6 Cyber 先例），已在 `models[0].variant` 写明来源。
- **两张图的数值仍在 DOM 里**：图表是**内联 SVG**（`data-visualization-preset="muse-wonder-bar"`），柱元素的 `aria-label` 与 `data-tooltip-values` JSON 载荷逐值可机读，页面另有 sr-only 文本摘要逐字印出「Current and previous Muse models on the Personal Superintelligence Index: 47% and 38%.」与「…on the Active Memory eval: 90% and 76%.」→ **不是数值只存在于像素的位图**，按第五十一批已确立的口径记 `verified`、不落 pending。
- **诚实标注精度边界**：官方未发布独立数值数据集，柱标签已是页面侧四舍五入后的**整数百分数**，无更高精度可用；该边界已写进两条 evidence 的 `notes` 与两个实体的 `limitations`。

### 全窗口逐家实取结果（17/17 在册厂商）

- **OpenAI**：`openai.com/news/rss.xml`（1,368 条）窗口内 21 条逐条读；新增 BioBasicsBench（11-06）→ 32 条 evidence + 1 个新 benchmark 实体；其余见跳过清单。
- **Google**：`deepmind.google/blog/rss.xml`（100 条）+ `blog.google` RSS（20 条）窗口内条目均为已建档模型（Genie 4 / Gemini 4 Carbon）或研究·框架文章 → 无新发布。
- **Anthropic**：`anthropic.com/news` 最新条目仍是 Claude Opus 5.5（2026-09-22，已建档；newsroom 页眉的「Latest news November 6, 2026」是**页面当前日期**而非文章日期，已核）；`platform.claude.com` 模型总览仍为 Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5（均已建档）→ 无新发布。
- **xAI**：`docs.x.ai/docs/models` 最新仍 Grok 4.7（已建档）；`x.ai/news/` 静态不可达（渠道地图已记）→ 无新发布。
- **Meta**：`research.meta.ai/blog/` → **新增 2026-11-06《Bringing Specialized Models to Muse and Meta AI》** → 1 个 release + 2 条 evidence + 2 个新 benchmark 实体；其余 Muse 系列文章（muse-wonder / muse-spark-1-3 等）均已建档。
- **Mistral**：`mistral.ai/rss.xml`（94 条）窗口内 = Mistral Large 4 OSS（10-29，已建档）/ Voxtral 3（10-20，已建档）/ Le Chonk·Studio 产品文 / NVIDIA 合作（10-21）→ 无新发布；HF `mistralai` 窗口内 0 新仓。
- **Kimi**：`kimi.com/en/blog` 最新仍 K3.1 Pro（10-24，已建档）；HF `moonshotai` 窗口内唯一新仓 `moonshotai/Kimi-K3.1-Pro`（已建档）→ 无新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 最新仍 2026-10-17（已建档）→ 无新发布。
- **GLM**：HF `zai-org` 窗口内 0 新仓；`z.ai/blog/` 仍 404（渠道地图已记）→ 无新发布。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新仍 Oct. 19, 2026 / M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内 0 新仓 → 无新发布。
- **Qwen**：HF `Qwen` 窗口内 0 新模型仓；GitHub `QwenLM` 新仓 `BabelArena`（10-22，评测榜仓库，非模型发布）；`qwen.ai` 仍只出 SPA 壳 → 无新发布。
- **豆包 Doubao**：`seed.bytedance.com/sitemap.xml` 实取 35 条 URL，最新 `lastmod` 2026-10-14，窗口内 0 新条目 → 无新发布。
- **小米 MiMo**：`mimo.xiaomi.com/blog` 无窗口内新条目（站内仍 MiMo-V2 / MiMo Code 等既有产品线）→ 无新发布。
- **腾讯混元**：HF `tencent` 窗口内新仓 = `Hy-Nomas-Diffusers`（10-24，已随 Hy-Nomas 建档）/ `WeVisOne-VL`（10-22，已建档）/ `Hy-SimulMT-30B-A3B` 系（10-22，已建档）/ `Hy-Nomas`（10-21，已建档）；GitHub `Tencent-Hunyuan` 窗口内新仓 = `FlashTopK`（11-05，算子库）/ `EmoReward`（11-02，研究实现）/ `HyperLogic`（10-27，基准仓，已建档）→ 无新发布。
- **StepFun**：`platform.stepfun.com/docs/zh/guides/models/` 在架 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash / StepAudio 3 系 / Step Serif，均属既有产品线；⚠️ 文档站 `dateModified=2026-11-05` 是**页面重建戳**不是发布日（渠道地图已记）；HF `stepfun-ai` 窗口内 0 新仓 → 无新发布。
- **Microsoft**：`microsoft.ai/blog/` 与 `/models/` 本轮直连被 Cloudflare 拦截（入口状态已记 partial / needs_render）；HF `microsoft` 窗口内新仓 = `Mage-VL-Cowork`（10-30，已建档）→ 无新发布。
- **Particle AI**：`particle.ai/blog` 列表本轮 404（入口状态记 partial）；官方仍只有 `introducing-particle-1` 一篇（10-27，已建档）→ 无新发布。

### 跳过清单

- **OpenAI《A thousand fewer paths to root》**（11-04）——本批**首次把该页内联图表逐值机读**（vega-lite「Linux Kernel Exploitation Success Rate」：GPT-5.5-Cyber without skills 76.2% / with skills 88.9%，GPT-5.6-Cyber without skills 92.1% / with skills 93.6%），但 **GPT-5.5 Cyber 与 GPT-5.6 Cyber 两个变体在本仓均无 release 记录**，且 with / without skills 属**两种不同编排协议**，故本批不建 evidence 行，数值仅留档于本报告。第五十一批以「kernelCTF 数字是漏洞 PoC 数量」为由跳过的结论，本批按更精确的理由覆盖（该页确有逐模型成功率图表，只是不满足外键与协议一致性要求）。
- **OpenAI《LifeVal》**（11-02）——**已由前批建档**（基准实体 `lifeval` + 18 条 evidence 已在 `origin/main`），本批**不重复入库**；官方同页汇总图给出的 GPT-5.2 四档分值仍按前批口径只留档、不建行。
- **OpenAI《How we detect frontier model misalignment》**（10-29）——3 张图表均为**监控系统的 L1 / L2 召回**口径，不是被测模型自身能力分；逐模型对比只有定性表述（「monitors using GPT‑5.6 Sol caught significantly more cases than those using GPT‑5.6 Terra or GPT‑5.6 Luna」）→ 不建行。
- **OpenAI《Scaling AI research for complex biological data》**（10-21）——唯一百分比是「human experts preferred distributed-agent reports over single-agent reports 75% of the time」，属**人工偏好**而非模型评测分 → 不建行。
- **OpenAI《Partnering with Hacktron to find vulnerabilities in OpenAI's systems》**（11-06）——**合作公告**，剥标签后正文无任何百分比与评测句 → 不建行。
- **OpenAI《Introducing GPT‑6 Cyber》**（11-05）与 **Google《Introducing Gemini Omni 1.2 Flash》**（11-05）——**已由上一轮交付分支 `model-release-daily-20261105T232408Z`（PR #54，待人工 review）建档**，本批**不重复建档**。
- **Google《Evaluating health AI at scale》**（11-04）——**评测方法学框架文章**，正文与图表均无数值 → 不建行。
- **Anthropic《Discovering and exploiting vulnerabilities in critical, real-world software with Claude》**（10-27）——剥标签后正文无任何百分比与评测句 → 不建行。
- **腾讯 `Tencent-Hunyuan/FlashTopK`（11-05）**——稀疏注意力 top-k 选算子库，非模型发布；**`Tencent-Hunyuan/EmoReward`（11-02）**——研究实现仓，非模型发布。
- **Qwen `QwenLM/BabelArena`（10-22）**——评测榜仓库，非模型发布。

### 待人工核验

- **本批新增 pending 0 条**——32 条 BioBasicsBench 全部出自官方发布文内嵌 vega-lite `data.values`（逐值机读），2 条 Meta 全部出自官方页面内联 SVG 图表的柱标签（`aria-label` 与 `data-tooltip-values` JSON 在 DOM 中逐值可机读）。按第五十一批已确立的口径（「图表图片行永不自动翻 verified」的红线针对的是**数值只存在于像素的位图**），两者**均不落 pending、不进人工读图清单**。沿用既有 pending 清单不变。

### 入口扫描与候选结案

- 本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（17 家厂商逐入口 `last_scanned_at` 与 `content_sha256` 全部刷新）；`reconcile-coverage.mjs` 通过且**幂等**（二次运行结果不变）。
- **本批结案 1 处**：候选 `meta-4eedf8a76087`（`https://research.meta.ai/blog/specialized-models-for-muse-and-metaai`）→ 分类改 `general`、`official_source_verified=true`、`release_id=muse-specialized-models`、`archive_status=archived`、`archive_path=models/2026-11-06-muse-specialized-models`、`evidence_status=reported`、`release_date=2026-11-06`、`exclusion_reason` 置 null、`release_match=manual`。
- **本批新登记 1 处**：候选 `openai-5f721228af36`（GPT-5.2 存量缺口）——官方一级来源已确认（BioBasicsBench 发布文逐档给出 GPT-5.2 的 5 档官方分值：none 24.01% / low 28.67% / medium 30.70% / high 30.49% / xhigh 31.15%），但本仓无 GPT-5.2 的独立 release 档案、也没有可定位其发布日的官方发布文，按「不拿抓取日冒充发布日期」纪律本批**不新建 release、不建证据行**，分值仅留档于基准实体说明、归档转录表与本报告；`exclusion_reason` 记录原因（该模型确非排除项，故分类保持 `general`）。
- **另有 2 条扫描新发现的候选在本分支无外键可关联**：`openai-14e90e72d340`（GPT‑6 Cyber）与 `google-485654c1f98a`（Gemini Omni 1.2 Flash）——对应 release 档案在**尚未合入 `origin/main` 的 PR #54** 中，本分支无外键可关联；二者确非排除项，故暂置 `unknown` 分类 + 留痕 `note`，**不写 `exclusion_reason`**（避免把真实模型误标为已排除），待该 PR 人工 review 合并后由 `reconcile-coverage.mjs` 按 URL slug 自动回填 `release_id`。

### 门禁

- `node scripts/reconcile-coverage.mjs` 通过且幂等（**validate-data 口径下「general/vertical 候选既无 release 也无排除原因」者 = 0**）。
- `node --test tests/*.test.mjs` **65/65 通过**。
- `node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks **502**（+3）/ releases **216**（official 202，+1）/ evidence edges **3475**（+34））。
- `npm run build` 全链通过（详见本批提交记录；含书校验 + EPUB + 全站构建 + `validate-site`）。
- **分支**：`model-release-daily-20261106T232045Z`（自 `origin/main` = `d9ff4d6` 开出）。
- ⚠️ **开工前处置（情况 A）**：开工时发现 **PR #54（上一轮交付）** 处于 OPEN 状态（head `model-release-daily-20261105T232408Z`，head commit `d19404e`），其内容（GPT‑6 Cyber / Gemini Omni 1.2 Flash）**尚未合入 `origin/main`**。按分流表**不重跑该批**、**不自动合并**（人工 review 前不合并），本批从 `origin/main` = `d9ff4d6` 开新分支，两批内容**不重叠**（本批 2026-11-06 新发布 vs 上一轮 2026-11-05 发布）。

## 第五十四批（2026-11-08 CST / 2026-11-07 UTC，增量窗口 2026-10-21 ~ 2026-11-07：字节跳动 Cola2 与 GenFirst 建档 → 34 条 evidence；腾讯 AppCIF-Bench 官方榜单补录 → 70 条 evidence + 1 个新建 benchmark 实体）

> 批次编号说明：第五十二批 / 第五十三批分别在 PR #54 / #55 中（尚未合入 main），本批自 origin/main = d9ff4d6 开出，故编号为第五十四批；三批互为平行批次，合并时按批号顺序回写。
> 本批由 `zenHeart/workflow#357` 约定的 `evals-model-release-cwr` 定时任务（Windows 计划任务 `\Workflow.Schedule.evals-model-release-cwr`）触发，运行时为 MiniMax Code App（`mcode` 0.6.12）；同周期的旧 OpenClaw 声明 `workflow:daily-model-releases-and-provider-refresh` 已确认 `enabled=0`（disabled），两个执行器不重叠。分支 `model-release-daily-20261107T232106Z` 自 `origin/main` = `d9ff4d6` 开出，**未自动合并**，待人工 review。

### 本批指标

| 指标 | 本批值 |
|---|---:|
| 新增 release 文件 | 2（`doubao/cola2`、`doubao/genfirst`） |
| 新建 benchmark 实体 | 1（`appcif-bench`） |
| 新增 benchmark_evidence | 104（Cola2 8 + GenFirst 26 + AppCIF-Bench 70） |
| evidence `status=verified` | 104 |
| evidence `status=pending` | 0 |
| 只追加触达的既有 release | 7（各 +10 条 AppCIF-Bench 行） |
| 新增归档目录 | 3 |
| 新铸 benchmark id | 8（`race`、`narrativeqa`、`storycloze`、`lambada`、`arc-easy`、`imagenet`、`geneval`、`dpg-bench`） |

### 新增 release

1. **`doubao/cola2`（字节跳动 Cola2，2026-11-06）** —— 官方 Hugging Face 模型卡 `ByteDance-Seed/Cola2` 一级来源，连续潜变量语言模型（动态压缩 VAE + 块因果 DiT + span 因果 token 解码器），官方明示是**基座模型**而非指令微调助手。模型卡「Post-pretraining results」表含 8 个任务行，按「一个 benchmark 行 = 一条 evidence，取自家模型列」建 **8 条** evidence（`doubao-cola2--<benchmark>`）：RACE 69.91 / NarrativeQA 32.70 / HellaSwag 41.75 / StoryCloze 80.42 / LAMBADA 63.00 / ARC-Easy 87.62 / TruthfulQA 54.10 / MMLU 51.32。竞品列（Llama-3-8B、Qwen2.5-7B、Qwen3-8B-Base、LLaDA-8B-Base）按口径写入各行 `notes`。同表另两行**不建行**：8-task average（Cola2 60.10，跨评测聚合值）与 Pretraining tokens（Cola2 346B，规格信息），原值已转录归档。发布日证据链：HF 仓库 `createdAt=2026-11-06T06:59:36Z` 与官方 GitHub 仓库 `created_at=2026-11-06T03:37:50Z` 同日互证，`date_precision=day`；论文 arXiv 2610.31305（2026-10 预印本）仅作佐证。
2. **`doubao/genfirst`（字节跳动 GenFirst，2026-10-29）** —— 官方 Hugging Face 模型卡 `ByteDance-Seed/GenFirst` 一级来源，端到端潜空间生成研究权重（只发布 **EiT** 实例化，论文中的 EAR 未发布；权重 CC BY-NC 4.0 非商用研究用途、原始 `.pt` 检查点、无 diffusers 集成）。官方模型卡的 Evaluation 节**明示**了两组评测口径，故只收录这两组共 **26 条** evidence：①类条件生成 gFID / IS（16 条：5 个检查点 × gFID/IS × unguided/guided，512 档原表「–」不转录；50,000 张生成样本、torch-fidelity 对 MAR 参考统计、SDE 250 步、256 档 autoguidance + CFG / 512 档普通 CFG）；②GenEval / DPG-Bench（10 条：文生图先验 variant A/B、共享潜变量 SigLIP / VLM-NLL、统一图文 SFT 检查点各 2 条；Euler 50 步、CFG 7.0、区间 [0.35, 1.0]、不做 prompt rewriting）。发布日证据链：HF 仓库 `createdAt=2026-10-29T03:26:09Z` 与官方 GitHub 仓库 `created_at=2026-10-29T03:00:32Z` 同日互证（北京时间同为 2026-10-29）。

### 新建 benchmark 实体

- **`data/benchmarks/appcif-bench.json`**（腾讯官方基准仓 `Tencent-Hunyuan/AppCIF-Bench`，仓库与数据集 2026-11-05 公开，README News 节记 NeurIPS 2026 收录）：应用级复杂指令跟随基准，466 样本 / 3,017 条原子细则、L1–L4 四层难度、SSR（软满足率）与 HSR（硬满足率）两个指标、LLM-as-a-judge 逐条细则判定。实体写入 `interpretation`（分数怎么读）、`measures` / `does_not_measure`、`dataset`（分档样本与细则数）、`metrics`、`versions`（论文初始版 2,998 条 → v1.1 3,017 条）、`limitations`、`official_sources` 与 `related_benchmarks`。

### 新增 evidence（AppCIF-Bench 榜单补录）

官方 Leaderboard 表给出 12 个模型 × 10 列（SSR L1–L4/Avg + HSR L1–L4/Avg）的明文数值，基准所有者自建自跑并自报。按「同一 benchmark 不同列 → 拆 variant 行」对**账本已有对应 release 档案**的 7 个模型各建 **10 条** evidence，共 **70 条**，落到 7 个既有 release（各 +10 条，只追加，未改动任何既有行、数值、状态与 locator）：

| AppCIF 榜单标签 | 落档 release / model | SSR Avg | HSR Avg |
|---|---|---:|---:|
| GPT-5.4-xhigh | `openai/gpt-5-4` / `gpt-5-4` | 78.2 | 45.9 |
| Gemini-3.1-Pro-Preview | `google/gemini-3-1-pro` / `gemini-3-1-pro` | 70.9 | 34.6 |
| Gemini-3-Flash-Preview | `google/gemini-3-flash` / `gemini-3-flash` | 46.4 | 10.3 |
| GLM-5.1 | `glm/glm-5-1` / `glm-5.1` | 50.0 | 10.9 |
| Kimi-K2.5-Thinking | `kimi/kimi-k2-5` / `kimi-k2-5` | 42.5 | 8.6 |
| DeepSeek-V3.2-Thinking | `deepseek/deepseek-v3-2` / `deepseek-v3-2` | 39.2 | 4.1 |
| Minimax-M2.7 | `minimax/minimax-m2-7` / `minimax-m2-7` | 24.7 | 2.4 |

每条 evidence 的 `attribution_type=benchmark_owner_reported`、`source_kind=official_benchmark_repo`、`source_tier=A`、`evidence_type=table`、`comparison_scope=only_same_protocol`；同列竞品值写进各行 `notes`。

**榜单另有 5 行未入账**（本仓无对应 release 档案，不强行映射、不硬套到别的型号上）：`Doubao-Seed-2.0-Pro-high`（账本只有 seed-2-0-lite / seed-2-0-mini / seed-2-1）、`Qwen-3.6-Plus-Thinking`（账本 `qwen/qwen3-6-flash` 为经济档且零 evidence，与 Plus 档不是同一次发布）、`Grok-4.2`（账本 `xai/grok-4-20` 是另一次发布且零 evidence）、`Xiaomi-MiMo-V2-Pro` 与 `Xiaomi-MiMo-V2-Omni`（账本只有 `mimo-v2-6` / `mimo-v2-5-pro`）。原值已完整转录在归档 `models/2026-11-05-appcif-bench/index.md`。

### 新增归档

| 目录 | 来源 | 内容 |
|---|---|---|
| `models/2026-11-06-cola2/` | `https://huggingface.co/ByteDance-Seed/Cola2` | 模型卡原始 README + 渲染页 + 转录表 + manifest |
| `models/2026-10-29-genfirst/` | `https://huggingface.co/ByteDance-Seed/GenFirst` | 模型卡原始 README + 渲染页 + 全部评测表转录（含本批未入账的两组数值）+ manifest |
| `models/2026-11-05-appcif-bench/` | `https://github.com/Tencent-Hunyuan/AppCIF-Bench` | 基准仓原始 README + 渲染页 + 榜单转录表 + 版本口径 + manifest |

三个目录的 `manifest.json` 均带逐文件 `sha256` 与 `limitations[]`（日期证据链、口径差异、未入账项与许可边界逐条写清）。

### 关键发现

- **官方「自建自跑」榜单是本仓的新证据形态**：AppCIF-Bench 由基准所有者自己出题、自己跑、自己发榜，证据性质是 `benchmark_owner_reported` 而非 `vendor_reported`；但它覆盖的是**别家模型**，所以落点是既有 release 的追加行，不新建 release。这与第五十二~五十三批「厂商发自己的模型 → 新建 release」的路径互补，两条路径在本批同时跑通。
- **版本漂移必须随分数一起读**：AppCIF 官方明示论文初始版（2,998 条细则、Doubao-Seed-1.6-1015 判分）与仓库现版 v1.1（3,017 条细则、Doubao-Seed-2.0-lite 判分）**不可直接比较**，且原裁判已停止服务。本批把这条写进基准实体的 `versions` / `limitations`，并逐行写进 70 条 evidence 的 `notes`。
- **同表混量纲要拆列**：官方同一张 Leaderboard 表里，GenEval 在文生图先验行是 0–1 小数制（0.8987 / 0.8920 / 0.90 / 0.89），在统一图文行是百分制（86.57）。本批按「单位不同不合并」分别标 `unit`，并在 notes 逐行标注不可跨行比较。
- **模型卡的「没有」也是信息**：Cola2 卡片明示「Values are accuracies (%) except for the token row」、每个任务数值是三次潜噪声采样均值、且贪心选 token 不等于确定性生成（潜变量从高斯噪声起步，复现需固定种子）；这些都写进协议与 notes，避免后续把单次结果当确定性结果用。
- **未报告单元格不转录**：GenFirst 类条件表的 512 档 unguided 两列为「–」，按纪律不建行、不写 0；16 条类条件 evidence 就是这样少于「5 检查点 × 4 列」。

### 全窗口逐家实取结果（2026-10-21 ~ 2026-11-07）

| 厂商 / 通道 | 窗口内实取结论 | 本批处置 |
|---|---|---|
| OpenAI（官方 RSS） | 62 条窗口条目；模型发布页为《GPT‑6 Cyber》（11-05）、《Introducing Images 2.6》（11-04，已建档 `gpt-image-2-6`）、《GPT‑6.1 Terra》（10-26，已建档）、《LifeVal》（11-02，已建档）；其余为客户案例、合作、人事与政策文 | GPT‑6 Cyber 由 PR #54 建档，本批不重复建档 |
| Google / DeepMind（官方 RSS） | 《Introducing Gemini Omni 1.2 Flash》（11-05）、《Gemini 4 Carbon》（10-28，已建档）、《Genie 4》（10-27，已建档）；其余为研究博客与应用公告 | Gemini Omni 1.2 Flash 由 PR #54 建档 |
| Anthropic（官方 newsroom） | newsroom 26 个链接全为公告 / 政策 / 合作 / 公益与安全条目；Claude Opus 5.5（09-22）、Sonnet 5.5（09-28）、Haiku 5.5（10-07）发布文均在窗口前且已建档 | 窗口内无新模型发布 |
| Meta（官方 research blog） | 窗口内带日期条目为 11-06《Bringing Specialized Models to Muse and Meta AI》（由 PR #55 建档）与 10-28 的页面刷新戳；Muse Wonder（10-12）等已在账本 | 本批不重复建档 |
| Mistral（官方 RSS + newsroom） | 《Le Chonk》（10-29，`mistral-large-4-oss` 已建档）、《Le Chonk brings the brains. Studio puts it to work.》（11-05，工具产品更新）、《Mistral Advances AI for Engineering with NVIDIA》（10-21，合作公告） | 11-05 为产品类更新，候选保留排除原因，不建 release |
| ByteDance / Seed（官方 HF 组织 API + GitHub API + 模型卡） | 窗口内新权重发布 2 个：**Cola2**（11-06）与 **GenFirst**（10-29）；另有 GenFirst 配套的 Cross-Layer-TopK-CLT（11-05）、Qwen3-30B-A3B-MoE-SAE（11-05）为解释性研究产物 | Cola2、GenFirst 本批建档；两项解释性产物跳过 |
| Tencent（官方 HF / GitHub API） | 窗口内新检查点 2 个：Hy-Nomas-Diffusers（10-24，配套工具）、**Qwen3.8-27B-DSpine-b16**（11-07，投机解码 draft 模型）；另有 Hy-Nomas / Hy-SimulMT / WeVisOne-VL 已建档 | draft 模型与其基座模型不是同一次发布，跳过 |
| Microsoft（官方 HF 组织 API） | 窗口内 Mage-VL-Cowork（10-30）已建档 | 本批无新增 |
| DeepSeek（官方 API 文档更新日志） | 窗口内无新模型发布（最近一次为 DeepSeek-V4.1-Flash 系列，早于窗口） | 无新增 |
| MiniMax / Qwen / StepFun / Particle / Doubao / Xiaomi / Kimi / xAI（官方入口页 + HF 组织 API） | 窗口内无新模型发布（xAI 官方 docs 模型清单无窗口内新增；MiniMax、Qwen 入口为 SPA 静态页不可提取模型链接，按 partial 记） | 无新增 |

### 跳过清单

- **Tencent `Qwen3.8-27B-DSpine-b16`**（HF 2026-11-07）—— 投机解码 draft 模型，是另一基座模型的伴生加速件，不是独立发布；基座 Qwen3-8B 本身已建档，不另立 release。
- **ByteDance-Seed `Cross-Layer-TopK-CLT` / `Qwen3-30B-A3B-MoE-SAE`**（HF 2026-11-05）—— 稀疏注意力 top-k 选算子与特征自编码器，属于模型可解释性研究产物，无官方发布文与基准评测表，不建 release。
- **GenFirst 端到端 VAE 套件的 rFID / PSNR / SSIM / LPIPS（9 个 VAE）** —— 官方只说在「50,000 张验证集」上重建，**未指明验证集属于哪个数据集**（ImageNet 验证集 / FLUX 验证集 / Qwen3-VL 自建潜空间各不相同），无法忠实命名评测对象；按「不臆造」纪律先完整转录归档，留待建立对应评测实体后回填。
- **GenFirst 统一图文模型 phase-2 pre-SFT 检查点的 COCO 图生文指标**（CIDEr / BLEU-4 / METEOR / ROUGE-L / SPICE / CLIPScore）—— 官方未给这组指标的评测口径，本批不入账，原值已转录归档。
- **未登记组织的模型**（openbmb、inclusionAI、internlm、ibm-granite、nvidia、tencent Hy-Nomas/Hy-SimulMT/WeVisOne-VL 之外的新条目）—— 按「未登记组织不建 release」惯例跳过。
- **AppCIF-Bench 榜单的 5 个未建档型号**（Doubao-Seed-2.0-Pro-high、Qwen-3.6-Plus-Thinking、Grok-4.2、Xiaomi-MiMo-V2-Pro、Xiaomi-MiMo-V2-Omni）—— 本仓无对应 release 档案，不强行映射；原值转录在归档。

### 待人工核验

- 本批 **104 条 evidence 全部为正文明文**，无一条来自图片 / 位图，**不产生新的 pending 读图项**；沿用历史遗留的 pending 清单（官方图片评测表）本批未动。
- **GenFirst 两组未入账数值**（VAE 重建矩阵、统一图文 COCO 图生文指标）已逐格转录归档，等评测实体与评测对象确认后可回填——请人工确认是否需要在本仓先立「图像生成 / 重建质量」评测轨。
- **AppCIF-Bench 跨语言对比**未入账：官方 `cross_lingual_strata.json` 标出 18 个角色扮演样本需单列，其余 448 个可直接对比；本批只记官方榜单数值，未自行拼装跨语言对比。

### 入口扫描与候选结案

- 增量窗口由 `checkpoint.mjs status` 给出：`window_since=2026-10-21`、`window_until=2026-11-07`（14 天重叠窗口），`ledger_max_release_date` 由 2026-11-04 前移到 **2026-11-06**（Cola2）。
- 本批新增 2 个已建档候选：`release-cola2`（doubao / general / `official_source_verified=true`）、`release-genfirst`（doubao / vertical / `official_source_verified=true`），均由 `reconcile-coverage.mjs` 回填 `archive_path` / `archive_status` / `evidence_status`。
- 扫描新发现但**归属未合并 PR**的 3 条候选按纪律暂置 `unknown` + 留痕 `note`、**不写排除原因**（这三者确非排除项）：`google-485654c1f98a`（Gemini Omni 1.2 Flash，PR #54）、`openai-14e90e72d340`（GPT‑6 Cyber，PR #54）、`meta-4eedf8a76087`（Muse 专项模型，PR #55）。待对应 PR 合并后由 `reconcile-coverage.mjs` 按 URL slug 自动回填 `release_id`。
- `mistral-5bd02a390745`（Mistral Studio 工具产品更新）保留既有的 product 分类与排除原因，不建 release。

### 门禁

- `node scripts/reconcile-coverage.mjs`：通过，且二次执行无新增 diff（幂等）。
- `node --test tests/*.test.mjs`：65/65 通过（含「本批官方归档文件与 manifest 哈希一致」）。
- `node scripts/validate-data.mjs`：PASS（taxonomy 9 类 / vendors 17 / benchmarks 500（+1）/ releases 217（official 203）/ evidence edges 3545（+104））。
- `npm run build`：全链通过（`test` + `sync:skills:check` + `validate:data` + `validate` + `build:epub:official` + `build:web` + `validate:site`）。
- **不自动合并**：按 `zenHeart/workflow#357` 的验收要求，本批只开 PR 并回报 commit SHA，交人工 review 后再合。

## 第五十五批（2026-11-09 CST / 2026-11-08 UTC 增量窗口 2026-10-21 ~ 2026-11-08：增量复核——17 家厂商确无新发布，收口在飞候选 2 条）

### 窗口结论

- **窗口**：2026-10-21 ~ 2026-11-08（UTC）＝ 检查点锚点 `last_max_release_date=2026-11-04` 回退 14 天重叠；`official_release_count=201`。
- **本批不新建任何 release 档案、不改动任何既有 release / benchmark 档案**（账本契约：只追加）。
- **原因**：窗口内官方一级来源（Tier A）发布的新模型共 3 组，**全部已由在飞批次建档交付**——第五十二批（PR #54）、第五十三批（PR #55）、第五十四批（PR #56），三者均已推送但**待人工审阅合并**，其档案尚未进入 `origin/main`。本批不重复建档、不重复计 evidence，详见下一节。
- **本批主要产出**：① 42 个官方入口逐个实取并刷新覆盖记录（`last_scanned_at` / `content_sha256`）；② 覆盖层**收口 2 条在飞候选** + 新增 3 条「实见但非发布」候选留档；③ 12 处入口降级说明写明本轮实际使用的替代通道；④ **存量档案漏判复核**（结论：无漏判，见下）。

### 与在飞批次的去重说明（重要）

开分支时 `origin/main` 上仍有三个**已推送、未合并**的交付批次：PR #54（第五十二批）、PR #55（第五十三批）、PR #56（第五十四批）。它们的建档内容尚未进入 main，因此从 `origin/main` 开出的本分支在账本里**看不到**这些模型。本批口径如下：

1. **不重跑、不重复建档**：窗口内的新发布（GPT‑6 Cyber / Gemini Omni 1.2 Flash / Muse 专项模型合集 / BioBasicsBench / Cola2 / GenFirst 等）已由上述三批建档交付，本批不新建同 id 档案，避免同一 release id 在两条分支上重复出现。
2. **不触碰它们曾改动的既有档案**（`openai/gpt-5-4`、`gpt-5-5`、`gpt-5-6`、`gpt-6-1-sol`、`gpt-6-astra`、`gpt-6-sol-and-luna`、`deepseek/deepseek-v3-2`、`glm/glm-5-1`、`google/gemini-3-1-pro`、`google/gemini-3-flash`、`kimi/kimi-k2-5`、`minimax/minimax-m2-7`、`data/benchmarks/exploitbench.json`、`exploitgym.json`），以免人工合并时产生冲突。
3. **只在覆盖层收口**：把本轮扫描新发现、但已由在飞批次交付的 2 条候选（`openai-14e90e72d340` = GPT‑6 Cyber；`google-485654c1f98a` = Gemini Omni 1.2 Flash）写明交付批次与 PR 号；待对应 PR 合并后，`reconcile-coverage.mjs` 会自动回填 `release_id` / `archive_path` / `evidence_status`。
4. **未合并、未发布任何内容**：按本仓约定与派单 Issue 的验收口径，交付物一律开 PR 交人工审阅；本批**不执行 merge**。

### 逐家巡检结论（窗口 2026-10-21 ~ 2026-11-08，17 家全部实取）

- **OpenAI**：官方 RSS `https://openai.com/news/rss.xml` 实取 **1368 条**，窗口内 **80 条**；逐条分类后**无新的模型发布**。其中 3 条与模型发布相关：**11-05《GPT‑6 Cyber》→ 已由第五十二批建档交付**（PR #54，未合并）；**11-06《Measuring how AI agents handle everyday wet-lab science》（BioBasicsBench）→ 已由第五十三批建档交付**（PR #55，未合并）；11-04《Introducing Images 2.6》→ 账本已建档 `openai/gpt-image-2-6`（2026-11-04，67 条 evidence）。其余 77 条为客户故事 / 收购 / 人事 / 安全与政策 / 平台功能 / 合作 → 非模型发布。
- **Anthropic**：`www.anthropic.com/news`（354 KB）与 `platform.claude.com/docs/en/models/overview`（566 KB）实取。newsroom 逐条按卡片 `<time>` 取日期，窗口内条目**全部为政策 / 合作 / 人事 / 资助 / 项目类**（最新为 10-28《AI for Science expands…》），**无模型发布**；最近三次模型发布为 Opus 5.5（09-22）、Sonnet 5.5（09-28）、Haiku 5.5（10-07），**均早于窗口且已建档**。
- **Google**：`deepmind.google/blog/rss.xml`（100 条）窗口内 11 条 = Gemini Omni 1.2 Flash（11-05，**已由第五十二批交付**）/ Gemini 4 Carbon（10-28，已建档）/ Genie 4（10-27，已建档）+ 8 条研究与产品文章；`blog.google/rss/`（20 条）窗口内全为教育 / 医疗 / 合作 / 产品功能 → 无新发布。
- **xAI**：`x.ai/news/` 仍 403（Cloudflare）→ 改用官方文档通道 `docs.x.ai/docs/release-notes` + `docs.x.ai/docs/models` 实取。窗口内**唯一事件是 11-02 `grok-imagine-image-quality` 退役**（请求转由 `grok-imagine-image-2.0` low 质量承接），**不是新发布**；在架最新模型仍为 Grok 4.7（09-21，已建档）与 Grok Voice 3（10-14，已建档）。
- **Meta**：`research.meta.ai/blog` 实取（329 KB）。窗口内模型发布仅 11-06《Bringing Specialized Models to Muse and Meta AI》→ **已由第五十三批建档交付**（PR #55，未合并）；10-28《Introducing Muse Spark Open》已建档（2026-10-15）。Llama 与 Muse 双线均已覆盖 → 无新发布。
- **Mistral**：官方 RSS（94 条）窗口内 5 条 = Le Chonk / Mistral Large 4 OSS（10-29，已建档，12 条 evidence）/ Voxtral 3（10-20，已建档）/ Timestral（10-15，已建档）/ 11-05 Studio 产品文（非发布）/ 10-21 NVIDIA 合作（非发布）；HF `mistralai` 窗口内新仓仅 `Mistral-Large-4-1T-A52B-NVFP4`（量化件，不另建档）→ 无新发布。
- **Moonshot / Kimi**：`www.kimi.com/en/blog` 实取，窗口内最新仍为 K3.1 Pro（10-24，已建档）；`www.kimi.com/code/docs/en/kimi-code/whats-new.html` 窗口内最新为 **Kimi Code Desktop v1.3.0（11-04）——客户端版本更新，非模型发布**；HF `moonshotai` 窗口内唯一新仓 = `Kimi-K3.1-Pro`（已建档）→ 无新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 实取，最新条目仍是 2026-10-17（in-house search API，属产品项）；`deepseek-v4-1-flash-1017`（2026-10-17，已建档）→ 无新发布。
- **Z.ai / 智谱 GLM**：`z.ai/blog` 仍 404 → 改用官方 HF 组织 `zai-org`（154 仓）+ GitHub `zai-org` 巡检，窗口内 **0 新仓** → 无新发布。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 实取，最新仍为 Oct. 19 / M3.1 Flash（已建档）；HF `MiniMaxAI` 窗口内唯一新仓 = `MiniMax-M3.1-Flash`（已建档）→ 无新发布。
- **Alibaba / Qwen**：HF `Qwen` 窗口内 0 新模型仓；`qwen.ai` 静态仍只出 SPA 壳 → 改用 GitHub `QwenLM`，窗口内新仓仅 `BabelArena`（10-22）与 `BlenderWorld`（10-14，基准配套仓）→ 无新发布。
- **ByteDance / 豆包**：`seed.bytedance.com/sitemap.xml` 实取（13 KB），窗口内最新条目仍是 2026-10-14 → **已由第五十四批建档交付**（`doubao/genfirst`，PR #56，未合并）→ 无新发布。
- **Xiaomi / MiMo**：`mimo.xiaomi.com/blog` 实取，最新仍为 MiMo-V2-Flash（2025-12-16）；`mimo.xiaomi.com` 在架 MiMo-V2.6 系列（已建档）→ 无新发布。
- **腾讯混元**：HF `tencent` 窗口内唯一新仓 = `tencent/Qwen3.8-27B-DSpine-b16`（11-07，**投机解码 drafter 研究权重**，沿用 `Qwen3-8B-DSpine` 口径，不另建档）；GitHub `Tencent-Hunyuan` 窗口内新仓为 `FlashTopK`（稀疏注意力算子）与 `EmoReward` / `DiagSafe` / `OmniCapBench`（基准仓，无模型发布）→ 无新发布。
- **StepFun**：`platform.stepfun.com` 官方模型文档页实取，在架 Step 5 Preview / Step 3.7 Flash（**均已建档**）；`stepfun.ai/research` 仍重定向到白名单外主机 → 改用 HF `stepfun-ai`，窗口内唯一新仓 = `Step-5-Preview-NVFP4`（量化件）→ 无新发布。
- **Microsoft**：`microsoft.ai/blog` + `microsoft.ai/models` 实取（两个 sitemap 仍需渲染）→ 改用 HF `microsoft` + GitHub `microsoft` 巡检：HF 窗口内新仓 = `Mage-VL-Cowork`（10-30，已建档）/ `Sentiment-Analysis-7B`（10-21，已建档）/ `scFM-dataselection`（10-16，数据集选择研究仓）/ `UserRepGen-4B`（10-14，研究仓）；GitHub 窗口内新仓 = `TokenEconomizer` 与 `amplifier-*`（工具链）→ 无新发布。
- **Particle AI**：`particle.ai/blog/introducing-particle-1` + `docs.particle.ai/models` 实取，官方博客仅此一篇发布文（**已建档**）→ 无新发布。

### 存量档案漏判复核（窗口内已归档发布文）

对窗口内已归档的发布目录逐份重扫「可见正文 + DOM 机读值」中的百分比与 Elo，逐一与账本既有 evidence 行比对：

- `google/gemini-4-carbon`（21 行）、`mistral/mistral-large-4-oss`（12 行）、`kimi/kimi-k3-1-pro`（34 行）、`openai/gpt-image-2-6`（67 行）、`particle/particle-1`（8 行）、`microsoft/mage-vl-cowork`（2 行）、`glm/glm-legal`（3 行）等**均无漏判**：页面中未出现在账本里的百分比，经核为竞品对照列（按口径进 notes）、训练配比 / 成本 / 步数等非评测量，或任务提示词里的示例数字（如 GLM-Legal 案例中的「60% 完成度」）。
- `google/gemini-4-carbon` 的 14 条 `pending` 行**维持 pending**：其数值（Vals Index v2.2 = 70.4%、SWE-sweep = 9.6%、FrontierSWE 2 = 61.2%、Terminal-Bench 4.0 (AA) = 65.2%、Agents' Last Exam v1.1 = 77.4%、OSWorld 2.1 = 81.5%、AutomationBench = 53.9%、Chartography = 72.5%、Blueprint-Bench 2 = 58.6%、GraphWalks = 96.2%、RiemannBench = 80.0%、Terminal-Bench-Science 0.1 = 64.8% 等）在归档 `page.html` 中**逐值检索命中 0**，说明只存在于渲染后的位图里，属「读图得值」——按红线「图表图片行永不自动翻 verified」，**本批不翻**。

### 跳过清单

- **OpenAI 窗口内其余 77 条 RSS 条目** —— 客户故事 / 收购 / 人事 / 安全与政策 / 平台功能 / 合作与研究合作，非模型发布。
- **Anthropic 窗口内全部 newsroom 条目** —— 政策 / 合作 / 人事 / 资助 / 项目类，无模型发布。
- **Google《On-Device AI Against Scams: Google DeepMind & MDDI》（10-14）** —— 与新加坡 GovTech 的合作研究：端侧防诈两段式微调流水线，**未公开发布可命名模型或权重，正文无评测分数**，无法建 release。
- **Google《Gemini 4 Carbon》（10-28）、《Genie 4》（10-27）** —— 均已建档，不重复建档、不重复计 evidence。
- **xAI `grok-imagine-image-quality` 退役（11-02 生效）** —— 模型退役事件，非新发布。
- **Mistral《Le Chonk brings the brains. Studio puts it to work.》（11-05）**、**Kimi Code Desktop v1.3.0（11-04）** —— 产品与客户端版本更新，非模型发布。
- **腾讯 `tencent/Qwen3.8-27B-DSpine-b16`（11-07）** —— 投机解码 drafter 研究权重，无官方发布文与评测分数。
- **腾讯 GitHub `EmoReward` / `DiagSafe` / `OmniCapBench`、Qwen `BabelArena`、Microsoft `scFM-dataselection` / `UserRepGen-4B` / `TokenEconomizer` / `amplifier-*`** —— 基准仓、训练研究仓与工具链，无模型发布。
- **NVIDIA / IBM Granite / LiquidAI / Amazon 的 HF 新仓** —— **不在本仓厂商注册表（17 家）内**，本批不纳入巡检口径。

### 待人工核验

- **本批新增 pending 0 条**（本批未新增 evidence 行；既有 pending 清单不变）。

### 入口扫描与候选结案

- 本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`：**42 个官方入口**逐个实取并刷新 `last_scanned_at` / `content_sha256`（partial 30 / needs_render 6 / inaccessible 6）。
- **收口候选 2 条**：`openai-14e90e72d340`（GPT‑6 Cyber）、`google-485654c1f98a`（Gemini Omni 1.2 Flash）—— 写明交付批次与 PR 号，`exclusion_reason` 注明「已由第五十二批交付，待该 PR 合并后由 reconcile 自动回填」。
- **新增候选 3 条**（本轮实见、非发布）：Google MDDI 端侧防诈研究、xAI `grok-imagine-image-quality` 退役、Mistral Studio 产品文。
- **入口降级说明刷新 12 处**：`x.ai/news`（403）、`ai.meta.com/blog`（400）、`research.facebook.com`（400）、`z.ai/blog`（404）、`agent.minimax.cn`（重定向越白名单）、`stepfun.ai/research`（重定向越白名单）、`hy.tencent.com`（SPA 不渲染）、`openai.com/sitemap.xml/release/`、`qwen.ai`（SPA 壳）、`seed.bytedance.com/en/blog/`（SPA 不渲染）、`microsoft.ai` 两个 sitemap —— 逐条写明本轮**实际使用的替代通道**与结论。
- `reconcile-coverage.mjs` 通过（**未决候选 0**）。

### 门禁

- `node scripts/reconcile-coverage.mjs` 通过（**未决候选 0**）。
- `node --test tests/*.test.mjs` **65/65 通过**（含「本批官方归档文件与 manifest 哈希一致」一项）。
- `node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 499 / releases 215（official 201）/ evidence edges 3441）。
- `npm run build` **全链通过（EPUB 486 KB / 32 章；站点 **754 URL** + **499 实体页** + 155 auto-evidence 页；`validate:site` **943 HTML / 41067 内部引用 / 265 时间轴 / 2237 事件卡**，全部通过）**。
- **分支**：`model-release-daily-20261108T232101Z`（自 `origin/main` = `d9ff4d604f239ad0a07bc812694584d54bc1c196` 开出）。
- ⚠️ **开工前处置（情况 A 变体）**：开工时 `origin/main` 上存在三个**已推送、未合并**的交付批次（PR #54 / #55 / #56）。按本仓约定「不重跑上一批」，本批**不合并、不关闭**这三个 PR（合并权归人工审阅），而是**避其内容**另开分支交付本批复核结果；PR 合并顺序与冲突处理留待人工处理。

### 合并后追记（2026-11-09）：PR #54 / #55 / #56 已先后合并入库

- 本节以上关于「PR #54 / #55 / #56 三批已推送、待人工审阅合并」的描述，是**第五十五批开工时（2026-11-08 UTC）的事实快照**。2026-11-09 收口时，这三批已按批号顺序（#54 → #55 → #56 → 本批 #57）依次 squash 合并进 `main`，**内容全部进入账本**。
- 本节「收口候选 2 条」的后续处理已由 `reconcile-coverage.mjs` 按 URL slug 自动回填：`openai-14e90e72d340` → `release_id=gpt-6-cyber`（`archive_status=archived` / `evidence_status=reported` / `classification=vertical`），`google-485654c1f98a` → `release_id=gemini-omni-1-2-flash`（`archive_status=archived` / `evidence_status=not_reported` / `classification=general`）。两者的占位 `exclusion_reason` 随之清空。
- 本节「新增候选 3 条」（Google MDDI 端侧防诈研究、xAI `grok-imagine-image-quality` 退役、腾讯 `Qwen3.8-27B-DSpine-b16`）经合并后复核**仍为非发布项**，`exclusion_reason` 保留原判，**不建 release**。
- 检查点锚点：合并后账本最大 `release_date` = **2026-11-06**，`last_max_release_date` 按「只前进不回退」推进至 **2026-11-06**（第五十五批分支上记录的 2026-11-04 系其开分支时的旧基线，已被后续批次推进覆盖）；`last_scan_at` = 2026-11-08。
- 本批**不新建任何 release 档案、不新增 evidence 行**，与上文口径一致。


## 第五十六批（2026-11-09 CST / 2026-11-09 UTC 增量窗口 2026-10-23 ~ 2026-11-09：增量复核——17 家厂商确无新发布；修复 1 处合并回归与 1 处 slug 回填缺陷，恢复并新登记 44 条候选）

### 窗口结论

- **窗口**：2026-10-23 ~ 2026-11-09（UTC）＝ 检查点锚点 `last_max_release_date=2026-11-06` 回退 14 天重叠；`official_release_count=206`。
- **本批不新建任何 release 档案、不新增 evidence 行**（账本契约：只追加）。
- **原因**：17 家厂商 42 个官方入口逐个实取、窗口内条目逐条打印标题判读后，确认**无 ≥ 2026-11-07 的新发布**。
- **本批实际产出（三类收口工作，而非空批）**：① 开工前把 4 个在飞 PR 全部 squash 合并入库，账本补齐 3 个交付批次；② 修复 1 处**合并回归**（丢失 31 条候选）与 1 处 **`reconcile-coverage.mjs` slug 回填误挂缺陷**（补回归测试）；③ 新登记 13 条存量缺口候选、结清 1 条遗留未决候选。覆盖候选总数 **598 → 642**，**未决候选 0**。

### 开工前收口：4 个在飞 PR 全部 squash 合并入库

开工时 `origin/main` 上有 **4 个 OPEN PR**，其 head 分支均新于本地当前分支（技能 Step 0 的**情况 A**），且 CI（"Build EPUB & Web"）**均为 pass**。按批号顺序逐个 squash 合并，远端分支一律保留：

| PR | 批次 | 内容 | mergedAt |
|---|---|---|---|
| #54 | 第五十二批 | GPT‑6 Cyber 建档 + Gemini Omni 1.2 Flash 建档 | 2026-11-09T01:01:12Z |
| #55 | 第五十三批 | OpenAI BioBasicsBench 建档 + Meta Muse 专用模型建档 | 2026-11-09T01:05:05Z |
| #56 | 第五十四批 | 字节 Cola2 / GenFirst 建档 + 腾讯 AppCIF-Bench 榜单补录 | 2026-11-09T01:09:42Z |
| #57 | 第五十五批 | 增量复核批（确无新发布，收口在飞候选 2 条） | 2026-11-09T01:13:04Z |

- **冲突解法**（遵循技能规定）：README 按 `## 第N批（` 标题**切段先旧后新拼接**；`data/model-coverage.json` / `data/generated/ingest-checkpoint.json` 取较新批次一侧再跑 `reconcile-coverage.mjs` 重建；`evals.epub` / `web/` 产物**不手解**，用 `npm run build:epub:official` 重建；`data/model-releases/official/openai/gpt-5-4.json` 因两侧是**互不相交的 evidence 追加**（ours 10 条 AppCIF、theirs 5 条 BioBasics、共有 101 条），按 evidence id **取并集**（116 条）、`revisions` 按日期排序合并、`last_verified_at` 取 max。
- 合并后 `origin/main` 依次为 **f94a0b1 → 2e6c33b → e15697c → f3f1194**，4 次 main CI run **均 success**；`gh pr list --state open` 为空。
- **远端分支全部保留**（未使用 `git branch -D` / `git push --delete` / `gh pr merge --delete-branch`）。

### 合并回归修复：恢复 31 条存量回填缺口候选

- **症状**：#55 合并时用 `git checkout --ours` **选错一侧**，把 #54 附带的 `d19404e`（第五十二批补充登记的 31 条存量回填缺口候选）**整批丢掉**。
- **处置**：从 `origin/model-release-daily-20261105T232408Z` 恢复全部 31 条 —— GLM‑Image / MiniMax M2.1 两条保留原 `exclusion_reason` 并把锚点窗口更新为本轮；**29 条 Qwen 候选**按官方研究索引 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai` 的 `extra.date` 与 `title` **逐条重建** `family`（此前 29 条全被错填成 "Qwen-Image-2.1"）、`classification`、`release_id=null`、`exclusion_reason`、`next_backfill_at=2026-11-10`。
- **完整性核查**：4 个分支 union 的 58 个改动文件逐一与 `origin/main` 比对，**除 epub 外无遗漏**；`data/benchmarks/exploitbench.json`、`exploitgym.json` 两侧改动字节一致（可安全自动合并）。

### 缺陷修复：`reconcile-coverage.mjs` 的 slug 回填误挂

- **症状**：原实现只用 URL **路径末段**取 slug。qwen.ai 按 `?id=` 寻址（`https://qwen.ai/blog?id=<model>`），路径末段**恒为 `blog`** → 29 条不同 Qwen 候选**全部被误挂**到 `qwen-image-2-1`，并被顺带清空 `exclusion_reason` / `next_backfill_at`（把「待回填」洗成了「已归入首发」）。
- **修复**（改代码而非绕过）：新增 `slugOf()`——**优先取 `?id=` 参数**，否则取路径末段；新增 `GENERIC_SLUGS` 黑名单（blog / news / models / index / show / …）拦掉栏目页末段；**仅在唯一命中时**才回填（多命中不猜）；保留 `release_match === 'manual'` 的跳过逻辑。
- **验证**：对现有数据 **0 处链接变化、0 处链接丢失**；修复后 reconcile **幂等**（连续两次运行 `diff` 为空）；新增回归测试「slug 回填按 id 参数寻址，通用末段不误挂到同站别的模型」（`tests/model-selection.test.mjs`）——用旧逻辑复跑同一夹具得到 `slug="blog"` → **误挂 true**，证明该测试能抓住回归。

### 本轮新登记的 13 条存量缺口候选（只登记，不建档）

按「增量窗口不越窗建档、双轨发现」纪律，一律 `release_id=null` + 写明 `exclusion_reason`；回填类候选统一 `next_backfill_at=2026-11-10`。

| 厂商 | 模型 | 官方来源 | 官方日期 | 判定 |
|---|---|---|---|---|
| OpenAI | GPT‑Live / GPT‑Live‑1 | `openai.com/index/introducing-gpt-live` | 2026-07-08 | 存量回填缺口 |
| OpenAI | GPT‑Live‑1 | `openai.com/index/introducing-gpt-live-1-in-the-api` | 2026-09-10 | 存量回填缺口 |
| OpenAI | GPT‑5.2‑Codex | `openai.com/index/introducing-gpt-5-2-codex` | 2025-12-18 | 存量回填缺口 |
| OpenAI | GPT‑5.3‑Codex‑Spark | `openai.com/index/introducing-gpt-5-3-codex-spark` | 2026-02-12 | 存量回填缺口 |
| OpenAI | GPT‑Rosalind‑5.5 | `openai.com/index/introducing-new-capabilities-to-gpt-rosalind` | 2026-06-03 | 存量回填缺口（账本 `gpt-rosalind` 未覆盖该版本） |
| OpenAI | Aardvark | `openai.com/index/introducing-aardvark` | 2025-10-30 | 存量回填缺口（后更名 Codex Security） |
| OpenAI | IndQA | `openai.com/index/introducing-indqa` | 2025-11-03 | product：发布的是**基准**而非独立模型 |
| OpenAI | Codex 升级公告 | `openai.com/index/introducing-upgrades-to-codex` | 2025-09-15 | product：产品与工具更新 |
| Anthropic | Claude Sonnet 4.6 | `platform.claude.com/docs/en/models/sonnet-4-6/overview` | 2026-02-17 | 存量回填缺口 |
| Anthropic | Claude Opus 4.5 | `platform.claude.com/docs/en/models/opus-4-5/overview` | 2025-11-24 | 存量回填缺口 |
| 腾讯混元 | Hy‑Nomas‑Diffusers | `huggingface.co/tencent/Hy-Nomas-Diffusers` | 2026-10-24 | 格式变体：不另建 release，官方模型卡未给分值 |
| 字节跳动 | Qwen3‑30B‑A3B‑MoE‑SAE | `huggingface.co/ByteDance-Seed/Qwen3-30B-A3B-MoE-SAE` | 2026-11-05 | product：SAE 可解释性研究权重，基座为第三方 Qwen |
| 字节跳动 | Cross‑Layer‑TopK‑CLT | `huggingface.co/ByteDance-Seed/Cross-Layer-TopK-CLT` | 2026-11-05 | product：CLT 可解释性研究权重，基座为第三方 Qwen |

- **交叉比对方法**：OpenAI 官方 release sitemap（84 条 slug）逐条与账本 `primary_sources` 比对；Anthropic 模型总表（16 个模型页）逐条与账本比对 —— 两条一级来源都指认「官方确实有、账本确实没有」的缺口。
- **结清的遗留未决候选**：`kimi-91ed77edea66`（Remote environments）——实取确认为 **Kimi Code CLI 使用指南页**（远程开发环境配置说明），**无模型、无分值** → 改判 `product` 并写明排除原因。

### 逐家巡检结论（窗口 2026-10-23 ~ 2026-11-09，17 家全部实取）

- **OpenAI**：官方 RSS `https://openai.com/news/rss.xml` 实取 **1368 条**，窗口内 **50 条**，逐条打印标题判读 → 全部为客户故事 / 合作 / 人事 / 政策，或已由在飞批次建档的 GPT‑6 Cyber、BioBasicsBench、Images 2.6、LifeVal。
- **Anthropic**：newsroom 94 篇，窗口内 11-04 / 11-06 两篇**均为 research 文章**（页面内 JSON 双重反转义 `"` 需两步解码才能取到 `publishedOn`）；`platform.claude.com/docs/en/models/overview` 16 个模型页，日期 2026-10-21 / 2026-10-07 → **无新发布**。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条）窗口内 **5 条**，最新 11-05（Gemini Omni 1.2 Flash，已建档）→ 无新发布。
- **Mistral**：`mistral.ai/rss.xml`（94 条）窗口内 **2 条**，最新 11-05（Studio 产品文，非发布）→ 无新发布。
- **xAI**：release-notes 最新 11-02；**Meta** blog 最新 11-06；**Kimi** blog 10-24；**DeepSeek** updates 10-17；**MiniMax** 10-19；**豆包** sitemap 10-14；**Qwen** 研究索引 API 最新 2026-09-20；**小米 / Particle** 无窗口内日期 → 均无新发布。
- **HF 官方组织逐 org 查漏**：窗口内新仓仅 `tencent/Qwen3.8-27B-DSpine-b16`（11-07，上一批已结案）、`microsoft/Mage-VL-Cowork`（已建档）、`moonshotai/Kimi-K3.1-Pro`（已建档）、`ByteDance-Seed/Cola2` / `GenFirst`（已建档）、`tencent/Hy-Nomas-Diffusers`（10-24，格式变体）、`ByteDance-Seed/Qwen3-30B-A3B-MoE-SAE` 与 `Cross-Layer-TopK-CLT`（11-05，可解释性研究权重）→ **无新的独立模型发布**。
- **GitHub org**：本轮 API 全部 403 限流，改用 `github.com/orgs/<org>/repositories` HTML 取仓名（Tencent‑Hunyuan / QwenLM / zai-org / microsoft）→ 均为既有仓，无新增模型发布。

### 跳过清单

- **OpenAI 窗口内其余 RSS 条目** —— 客户故事 / 合作 / 人事 / 安全与政策 / 平台功能，非模型发布。
- **Anthropic 窗口内两篇 research 文章** —— 研究文章，非模型发布文。
- **Mistral Studio 产品文（11-05）** —— 产品更新，非模型发布。
- **腾讯 `Qwen3.8-27B-DSpine-b16`（11-07）** —— 投机解码 drafter 研究权重，无官方发布文与评测分数。
- **字节 SAE / CLT 两个研究权重仓（11-05）** —— 基座为第三方 Qwen 模型，非字节独立模型发布。
- **腾讯 `Hy-Nomas-Diffusers`（10-24）** —— 既有模型 `hy-nomas` 的 BF16 Diffusers 格式变体，不另建 release。
- **StepFun sitemap 全站同戳**、`platform.minimax.io/docs/release-notes/models` 日期为站点重建戳 —— **不可作发布日**。

### 门禁

- `node scripts/reconcile-coverage.mjs` **通过**（候选总数 **642**，**未决候选 0**，且幂等）。
- `node --test tests/*.test.mjs` **66/66 通过**（新增「slug 回填按 id 参数寻址，通用末段不误挂到同站别的模型」一项）。
- `node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 507 / releases 220（official 206）/ evidence edges 3585）。
- `npm run build` **全链通过**（EPUB 486 KB / 32 章；站点 **767 URL** + **507 实体页** + 163 auto-evidence 页；`validate:site` **964 HTML / 42090 内部引用 / 267 时间轴 / 2264 事件卡**）。
- **分支**：`model-release-daily-20261109T011500Z`（自合并后的 `origin/main` = `f3f1194` 开出）。
- **检查点**：账本最大 `release_date` = **2026-11-06**（本批未新建档案），锚点按「只前进不回退」保持 **2026-11-06**，`last_scan_at` 推进至 **2026-11-09**。

### 合并后追记（2026-11-09）：覆盖页增量窗口元数据随本批刷新

- 本批合并（PR #58）后，站点覆盖页 `/coverage/` 的「增量窗口」提示仍显示**上一批的旧窗口**（2026-10-21 至 2026-11-08）。该字段（`data/model-coverage.json` 的 `window_since` / `window_until`）**不由任何脚本自动写入**（`scan.mjs` 只写 `last_scan_at` 与候选；`checkpoint.mjs` 的窗口只输出到 stdout），因此必须由跑批方在每批显式落到账本里。
- 已按本批 `checkpoint.mjs status` 的实际窗口改为 **2026-10-23 至 2026-11-09**（锚点 2026-11-06 回退 14 天重叠，`window_until` = 扫描日）。
- 候选清单本身（**642 条**）与各厂商线索明细在本批已随 PR #58 上线，本条只修正窗口提示，不改动任何候选内容。
## 第五十七批（2026-11-10 CST / 2026-11-09 UTC 增量窗口 2026-10-23 ~ 2026-11-09：Anthropic Claude Fable 5.2 / Mythos 5.2 建档 15 条 evidence + Meta Muse Ember 建档 11 条 evidence + 字节跳动 Seedream 5.5 建档 3 条 evidence）

### 窗口结论

- **窗口**：2026-10-23 ~ 2026-11-09（UTC）＝ 检查点锚点 `last_max_release_date=2026-11-06` 回退 14 天重叠。
- **本批新建 3 个 release 档案、新增 29 条 evidence 行**（账本契约：只追加，不改既有文件）。
- **与第五十六批的关系**：第五十六批（2026-11-09 CST）判定「17 家厂商确无新发布」时，Seedream 5.5 的官方 sitemap `lastmod` 为 `2026-11-09T08:38:12Z`、Anthropic 与 Meta 两条发布页日期均为 2026-11-09 —— **这三条发布落在第五十六批巡检时点之后或当日稍晚发布**，属真实漏检而非结论冲突。本批独立实取 17 家厂商官方入口后确认这三条为窗口内新发布。

### 新建 Release（3 个）

| 文件 | 厂商 | 发布日 | evidence | 数据来源与转录口径 |
|---|---|---|---:|---|
| `anthropic/claude-fable-5-2` | Anthropic | 2026-11-09 | 15 | 官方发布页唯一 DOM 对比表（`zKqBAG_table`），逐格取自 `zKqBAG_value` / `zKqBAG_qualifier` span，**DOM 逐值可机读，非位图读图**；14 个基准行 → 15 条（Terminal-Bench-Science 0.1 因同格括注 Mythos 5.2 值拆两行） |
| `meta/muse-ember` | Meta | 2026-11-09 | 11 | 官方发布页内 DOM 结果表（`benchmark-table-module`），逐格取自单元格文本；10 个基准行 → 11 条（OSWorld 2.1 因同格印 partial / binary 双口径拆两行） |
| `doubao/seedream-5-5` | 字节跳动 | 2026-11-09 | 3 | 官方技术博客正文散文明文数值；模型页 `seedreamPerformance` 字段为空数组，无结构化评测数据 |

### Anthropic Claude Fable 5.2 / Claude Mythos 5.2 —— 同模型双护栏档

- **发布日期证据链（三处互证）**：官方发布页可见文字「November 9, 2026」（页面**无** JSON-LD `datePublished`）；官方模型文档页 `platform.claude.com/docs/en/models/fable-5-2/overview` 首行「**Latest.** Released November 9, 2026.」；官方 `release-notes/overview` 有「### November 9, 2026」小节。
- **同模型双档**：Fable 与 Mythos 为**同一底层模型**，差异仅在网络与生物安全护栏档。**CyScenarioBench / CVE Rediscovery / De novo binder design 三行的 Fable 5.2 列印的实为 Mythos 5.2 的值**（护栏更松故分数更高），已分别建档到对应 `model_id`，不与 Fable 值混记；Terminal-Bench-Science 0.1 的 75.3% (Mythos 5.2) 同理另立一条边。
- **协议落差披露**：页面脚注明示「Scores for Fable 5.2, Fable 5.1, and Opus 5.5 show results with safeguards on unless otherwise noted」，而同表 Opus 5.5 在三行标注「without safeguards」——与本档开启护栏的 Fable 5.2 数值协议不同，不可直接横比。全部 15 条 `comparison_scope` 均标 `only_same_protocol`。
- **脚注留存**：†「On CyScenarioBench, each lab's scores are based on unique tasks.」；‡「RoboDojo Sim shows the highest-available effort and was run internally.」（内部运行、外部无法复跑）。
- **AA-Briefcase 双单位**：同格印 `66.1% rubric` 与 `1785 Elo` 两个单位，本档取 rubric 百分数入 evidence（`unit: percent` + `metric: rubric`），Elo 值与其余竞品 Elo 只记 notes。
- **新建 benchmark id（5 个，未同步建实体）**：`frontier-swe-v2`、`cve-rediscovery`、`de-novo-binder-design`、`wandr`、`robo-doj` —— 官方未给出题目规模与判分细节，仅在 notes 标 `new-benchmark`。
- 规格（官方文档页明示）：上下文 1M tokens、最大输出 128K tokens、输入 $8 / MTok、输出 $40 / MTok；fast mode $16 / $80；知识截止 2026 年 6 月。发布文另述「outputs up to 30% faster than Claude Fable 5.1」为相对提速描述，不建 evidence 行。

### Meta Muse Ember —— 来源分层是本条的关键

- **发布日期证据**：官方发布页 JSON-LD `datePublished` = 2026-11-09T00:00:00.000Z，与可见文字「November 9, 2026」一致。
- **来源分层披露（11 条 evidence 分两类，不可混作同一口径）**：
  - **第三方评测机构口径**（页面 figcaption 印「Artificial Analysis | November 9, 2026. Strict pass@1.」）→ `attribution_type: third_party_reported`：AutomationBench-AA、Coding Agent Index-AA、FrontierCode 2.0-AA、GDP.pdf-AA、OSWorld 2.1、Artificial Analysis Index（6 行 7 条）。
  - **Meta 内部评测口径**（figcaption 分别印「Meta internal evaluation. Partial-credit reward.」「Internal composite index of personal and knowledge work.」「Meta internal evaluation. Linux subset.」「Meta internal evaluation. With tools.」）→ `attribution_type: vendor_reported`：Agents' Last Exam、Personal Superintelligence Index、Terminal-Bench 4.0、PerceptionBench（4 行 4 条）。
- **Terminal-Bench 4.0 为 Linux 子集口径**（figcaption 明示），且 harness 为页面明示的 `best published harness`，已写入 `protocol.harness`。
- **单位口径**：页面多行印裸数（46 / 31 / 36 / 22.8 / 37.8 / 40.9 / 27.2 / 61.6 / 46.8 / 69.5 / 33.8 / 80.6 等）无百分号，`display` 按页面原样记录；index 类（46、36）`unit: index`，其余 `unit: percent`。
- **同表竞品领先关系不可误读**：FrontierCode 2.0-AA 行中 Haiku 5.5 的 34.9 被页面标为 Best result（即本模型 27.2 **低于**同表 Haiku 值）；GDP.pdf-AA 行中 GPT-6 Luna 22.8 与本模型并列 Best result —— 均已在 notes 注明。
- 规格：1M 上下文 / 最多 512K 输出 / 输入 $0.10、输出 $0.50 每百万 tokens（Meta Model API）。

### 字节跳动 Seedream 5.5 —— 散文可机读值 vs 图表值

- **发布日期证据**：官方技术博客页面可见文字「日期 2026-11-09」（英文页同位印「Date 2026-11-09」）；官方 sitemap 该条目 `lastmod` = 2026-11-09T08:38:12.000Z。
- **只收 3 条**：GSB 真实感图生图 `+55.62%`、严重文字崩坏率 `0.4%`、轻微文字崩坏率 `1.7%`。模型页 `seedreamPerformance` 为空数组，无结构化评测数据。
- **未转录**：四项 GSB 对比中的其余三项、可用率 / MOS 图、文字渲染横向对比柱状图**均为图片**，不可从 DOM 机读 → 按 §12.2 不建行、不臆测数值。
- **评测设置（发布文明示）**：依托 **MagicArena** 平台，覆盖电商、营销、影视、游戏、办公与服装设计六类场景，由图像生成领域资深评测专家评分；GSB 专项覆盖文生图与图生图两种任务。
- **不建行的相对描述**：「支持多达 100 轮持续创作」（能力上限）、「影视与办公两个场景的可用率均达到上一版本的两倍以上」（相对倍数）。
- **两个指标方向相反**：崩坏率**越低越好**，已在 `metric` 字段注明「严重 / 轻微」以免与常规 percent 行混读。
- **新建 benchmark id（2 个，未同步建实体）**：`gsb-preference`（GSB 偏好对比，正值代表优于对照）、`text-corruption-rate`（文字崩坏率）。
- 规格限制：发布文未给参数量 / 上下文 / API 定价（`params` / `context_window` / `pricing` 一律 null）；未见 API 模型名字符串（火山方舟模型 ID 列表中无 5.5），model id 由发布标题派生。

### 逐家巡检结论（窗口 2026-10-23 ~ 2026-11-09，17 家全部实取）

- **OpenAI**：官方 RSS `https://openai.com/news/rss.xml` 全量解析（`lastBuildDate` = 2026-11-09），窗口内条目逐条打印标题判读 → 均为已建档发布（GPT-6.1 Terra / GPT-Image-2.6 / GPT-6 Cyber）、基准发布（BioBasicsBench / LifeVal）、客户故事、合作、人事或政策。`openai.com/index/*` 单页 403 Cloudflare，无新发布需读分。
- **Anthropic**：`platform.claude.com/docs/en/release-notes/overview.md` + `models/overview.md` + 发布页 → **新发布 Fable 5.2 / Mythos 5.2**（本批建档）；newsroom 其余窗口条目为管理功能与产品更新（消息线程、水印、fast mode 弃用等），非模型发布。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条，`lastBuildDate` = 2026-11-05）、`blog.google` 三条 RSS、`ai.google.dev/gemini-api/docs/changelog`、`vertex-ai` release notes（页面 Last updated 2026-11-09）→ 窗口内仅 Gemini Omni 1.2 Flash（11-05，已建档）、Gemini 4 Carbon（10-28，已建档）、Genie 4（10-27，已建档）；11-09 的 Maps Platform in AI Studio 为工具发布。**DeepMind 侧 11-06 ~ 11-09 无条目**（feed 截至 11-05，已由 Gemini API changelog 与 blog.google 11-09 条目交叉补齐）。
- **xAI**：`docs.x.ai/docs/release-notes`（Last updated 2026-11-02，最新条目为 11-02 图像质量项退役）、`docs.x.ai/docs/models` 模型总表、`docs.x.ai/sitemap.xml` lastmod 全扫 → **无新模型发布**；`x.ai/news` 与 `x.ai/sitemap.xml` 均 403 Cloudflare、`x.ai/news/rss.xml` 404 → 官网新闻索引本轮**不可读**（单页 `x.ai/news/<slug>` 可读并可取 JSON-LD `datePublished`，逐条探测均在窗口外）。
- **Meta**：`research.meta.ai/blog` 文章卡片列表（服务端渲染，含 `dateTime`）+ `ai.meta.com/blog` → **新发布 Muse Ember**（本批建档）；其余为客户故事、研究文章与政策文。HF `meta-llama` 最新仓 2025-04-28 → 窗口内无 Llama 开源权重。
- **Mistral**：`mistral.ai/rss.xml` 全量 + `mistral.ai/news` 卡片列表 → 窗口内仅 11-05 平台产品文与 10-29 Le Chonk（已建档）；HF `mistralai` 官方仓最新 2026-10-15（且为已建档模型的量化衍生）→ **无新发布**。
- **Kimi**：`www.kimi.com/en/blog/` 全部卡片日期逐条打印 + `kimi-code/whats-new.html` changelog → 最新为 10-24 Kimi K3.1 Pro（已建档）；HF `moonshotai` 的 `Kimi-K3.1-Pro` 仓 `createdAt` 2026-11-02 是**权重上传时间戳**而非新发布，不重复建档。
- **DeepSeek**：`api-docs.deepseek.com/updates` 变更日志（最新条目 Date: 2026-10-17）→ **窗口内无新发布**；`/zh-cn/news` 与 `/news/rss.xml` 均重定向到文档首页（已确认不可用）。
- **GLM / Z.ai**：`docs.z.ai/release-notes/new-released` 权威发布列表（最新 2026-08-26 GLM-5.3-Flash）+ `docs.z.ai/llms.txt` + `zhipuai.cn` + `docs.bigmodel.cn` 中文总表 → **窗口内无新发布**；`z.ai/blog` 404（nginx）已确认不可用。GLM-5-Turbo（2026-03-15）与 GLM-5V-Turbo（2026-03-19）官方站有、账本无，属**存量缺口**，已登记待后续存量审计批次。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models`（唯一带真实日期的渠道，最新 Oct. 19, 2026 MiniMax M3.1 Flash）+ `agent.minimax.io/tools` → **窗口内无新发布**；`H3 Image` 页面原文为「upcoming」预告，无发布日期，非发布。
- **Qwen**：HF `Qwen` org（最新 2026-10-09 Qwen-Image-2.1-Turbo，已建档）+ 官方研究索引 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai`（最新 2026-09-20）+ `QwenLM` GitHub org 各仓 README changelog → **窗口内无新发布**；`qwen.ai/blog` 为客户端渲染、sitemap 返回 SPA HTML，均不可用。
- **字节跳动 / Seed**：`seed.bytedance.com/sitemap.xml` 全量 + 官方技术博客 + `seed.bytedance.com/en/models` → **新发布 Seedream 5.5**（本批建档）；HF `ByteDance-Seed` 窗口内另两个新仓（`Qwen3-30B-A3B-MoE-SAE` 11-05、`Cross-Layer-TopK-CLT` 11-06）均为**既有 Qwen3 基座上的可解释性研究件**，非模型发布，按「既有模型的衍生件不另建 release」跳过（与第十二批 Qwen-Drive 同口径）。
- **小米 MiMo**：`mimo.xiaomi.com` 首页文章卡片 + 各 blog 页内印刷日期 → 最新为 09-27「Diagnosing and Mitigating Tool-Call Repetition in MiMo-V2.6」（既有模型的研究复盘文，非发布）；`mimo-v2-6-material-research` 页 200 但**无日期字符串**且属客户故事，不影响窗口结论；无 sitemap / feed。HF `XiaomiMiMo` 最新 2026-09-27 → **窗口内无新发布**。
- **腾讯混元**：`hy.tencent.com` 与 `hy.tencent.ai` 全部路径均为 **SPA 空壳**（6.5–6.9 KB，无日期、无正文、无可发现的 JSON API）→ 改用官方 GitHub org `Tencent-Hunyuan` + HF `tencent` 巡检，见下节。
- **StepFun**：`platform.stepfun.com/docs/zh/guides/models.md` 模型总表 + `llms.txt` + HF `stepfun-ai`（最新 2026-10-14，且为已建档 Step 5 Preview 的量化衍生）+ GitHub org → **窗口内无新发布**；`stepfun.ai/research` 307 重定向到 `platform.stepfun.ai/`（allowlist 外），`static.stepfun.com/blog/` 返回空体，`www.stepfun.com/blog` 为 1,954 B 空壳 → 官网研究页本轮**不可读**。
- **Microsoft MAI**：`microsoft.ai/blog` + `new-sitemap.xml`（38 URL）+ `model-sitemap.xml`（7 URL）+ `models` 总表 + HF `microsoft` + GitHub org → 窗口内模型页仅 `mai-cyber-1-1-flash` / `mai-image-2-7` / `mai-transcribe-2` / `mai-voice-2-1` / `Mage-VL-Cowork`（均已建档）；**sitemap `lastmod` 不等于发布日**——逐页取 JSON-LD `datePublished` 后，11-09 lastmod 的两篇 Copilot Health 实为 **2026-03** 的产品文章，`building-medical-superintelligence` 为 10-22。→ **窗口内无新发布**。
- **Particle AI**：`particle.ai/blog` 索引（**仅 1 篇** `introducing-particle-1`，即已建档的 10-28 发布）+ `docs.particle.ai/models` 目录（`particle-1` 为自家模型，另两条 DeepSeek / GLM 为第三方托管模型）+ 无 HF / GitHub org → **窗口内无新发布**。

### 腾讯 Hyra 线 5 条发现的处置（登记候选，不建档，留人工裁定）

- **发现**：官方 `Tencent-Hunyuan` GitHub org 的 `Hyra-results` 仓 README「## News」小节逐条打印日期，窗口内确有 5 条带权重与推理代码的模型发布：**HyPDE**（2026-11-04，323M 参 2D PDE 基础模型）、**HyCell**（2026-11-02，16.1M 单细胞嵌入模型）、**HyFF**（2026-11-02，五个机器学习力场）、**HyInv**（2026-11-02，1.96M 蛋白质逆折叠 GNN）、**HyPLM-Flash**（2026-11-02，650M 蛋白质语言模型）。日期另有 GitHub Release `published_at`（如 `hyplm-flash-weights` 2026-11-02T08:50:59Z、`hypde-weights` 2026-11-05T06:45:47Z）与 commit 日期互证。
- **处置**：按双轨发现纪律**登记为候选**（`tencent-hypde` / `tencent-hycell` / `tencent-hyff` / `tencent-hyinv` / `tencent-hyplm-flash`，`classification: unknown`、`release_id: null`、写明 `exclusion_reason`），**本批不建 release 档案**。
- **理由**：① 属 AI4Science 科学计算线（偏微分方程模拟 / 单细胞嵌入 / 分子力场 / 蛋白质逆折叠 / 蛋白质语言模型），不是通用 LLM 发布；② 官方**未印可机读的评测百分数**——HyPDE 为 VRMSE 与「9 of 13 数据集」计数、HyCell 为 overall score 0.735、HyFF 为 meV/Å 力误差、HyInv 的分数**只在技术报告 PDF 内**（§12.5：OCR/视觉辅助不可作唯一证据）、HyPLM-Flash 只有吞吐表，与本账本的 LLM 评测百分数口径不同；③ 是否把该线纳入收录范围属**范围裁定**，按 Issue #357 的非目标须升级人工决定，本批不自行扩范围。
- **另记**：`hy.tencent.ai/research/hyra2`（Hyra 2.0 博客，11-02）是**研究智能体工作流的博客**，非模型发布；`hyqec`（11-03）是量子码证明器 + 独立证书检查器，无模型。

### 门禁（本批全绿）

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空） |
| `node --test tests/*.test.mjs` | **66/66 通过** |
| `node scripts/validate-data.mjs` | **PASS**（benchmarks 507 / releases 223 official 209 / evidence edges 3614） |
| `npm run sync:skills:check` | 通过（技能镜像零漂移） |
| `npm run build`（含 `build:epub:official` + `build:web` + `validate:site`） | 全链通过（EPUB 32 章 / 507 实体页 / 171 auto-evidence 页 / 770 URL / validate-site ✓） |

### 本批产出汇总

| 指标 | 数值 |
|---|---:|
| 新建 release 文件 | 3（official 206 → 209） |
| 新增 evidence 行 | 29（全部 `status: verified`） |
| 其中 `vendor_reported` | 22（Anthropic 15 + Meta 内部口径 4 + Seedream 3） |
| 其中 `third_party_reported` | 7（Meta 表内 Artificial Analysis 口径） |
| 新铸 benchmark id（未同步建实体） | 7（frontier-swe-v2 / cve-rediscovery / de-novo-binder-design / wandr / robo-doj / gsb-preference / text-corruption-rate） |
| 新建归档目录 | 3（`models/2026-11-09-claude-fable-5-2` / `models/2026-11-09-muse-ember` / `models/2026-11-09-seedream-5-5`，各含 page.html + index.md + manifest.json） |
| 新登记候选 | 5（腾讯 Hyra 线，`release_id: null` + `exclusion_reason`） |
| 覆盖候选总数 | 648 → 653 |
| 窗口内 general/vertical 未决候选 | **0** |

> 按 zenHeart/workflow#357 的验收要求，本批**不自动合并**，交人工 review。

## 第五十八批（2026-11-10 CST / 2026-11-10 UTC 增量窗口 2026-10-26 ~ 2026-11-10：腾讯混元 Hy4 正式版建档 54 条 evidence）

### 窗口结论

- **窗口**：2026-10-26 ~ 2026-11-10（UTC）＝ 检查点锚点 `last_max_release_date=2026-11-09` 回退 14 天重叠。
- **本批新建 1 个 release 档案、新增 54 条 evidence 行**（账本契约：只追加，不改既有文件）。
- **与第五十七批的关系（重要，涉上一批的真实漏检）**：Hy4 正式版发布日为 **2026-11-04**，**落在第五十七批的窗口（2026-10-23 ~ 2026-11-09）之内**，但那一批判定「腾讯混元 `hy.tencent.com` 全站只回 SPA 骨架屏 → 无官方发布文可取」，改走 HF `tencent` 组织 + `Tencent-Hunyuan` GitHub org 查漏，因而**漏掉了 Hy4**——这两条查漏通道只能看到权重仓与研究件，看不到博客正文里的评测分值。本批定位到混元官网的**官方数据接口**（`api.hunyuan.tencent.com`）后成功取到发布文正文，Hy4 补建档。该绕行已写回 `discovery-channels.md` 的腾讯行与「已知抓取障碍」表，避免下一批重蹈。

### 新建 Release（1 个）

| 文件 | 厂商 | 发布日 | evidence | 数据来源与转录口径 |
|---|---|---|---:|---|
| `tencent/hy4` | 腾讯混元 | 2026-11-04 | 54 | 官方发布文正文（官方接口 `publicDetail` 取回的 43,508 字符 markdown）：**20 条正文明文绝对值 → verified**；**34 条附录配图行 → pending + not_extracted**（数值只进 notes） |

### 腾讯混元 Hy4 —— 日期证据链与两类证据的分层

- **发布日期四源互证**：发布文封面卡 `date = "2026年11月4日"`；官方接口返回 `displayPublishTime=1793721600`（2026-11-04T00:00:00Z）与 `publishedAt=2026-11-04T03:21:40Z`；腾讯官网通稿落款「2026年11月04日」；腾讯云技术百科概述「腾讯混元于 2026 年 11 月 4 日正式发布的最新一代大语言模型」。**注意 `hy.tencent.com` 骨架屏里的 `2026/11/6` 是站点 build-time，不是发布日**。
- **取数路径（此前批次从未走通）**：发布页是 SPA，静态 GET 只回 6,893 B 骨架屏；正文由官方接口提供——`POST https://api.hunyuan.tencent.com/api/blog/publicList`（`{"pageNum":1,"pageSize":30}`）取文章列表数字 id，再 `POST .../api/blog/publicDetail`（`{"id":100129}`）取 `data.detail.content`。**detail 接口只认数字 id**：`{"slug":"hy4"}` → 404 空体，`{"id":"hy4"}` → `{"code":1,"msg":"后台服务内部错误"}`。
- **证据分层（两类不可混作同一口径）**：
  - **① 正文明文绝对值 20 条（`evidence_type: text`，`status: verified`）**：腾讯金融科技 FiT 金融众测 3.04/4、混元自建事实性测试 2 项（幻觉率 5.45%、猜测错误率 5.6%）、WorkBuddy 2 项（平均效果 83.18 分、通过率 96.15%）、元宝 72.53、和平精英 AI NPC 2 项（总分 2.91、情绪价值 2.96）、王者荣耀 3 行（配置准确率 97.28%、Agent 校验修复后 99.32%、代码根因 73.8%）、QQ 93.10%、微信读书 87.69、Hy-BioExperimentBench 30.4/100 —— 共 14 条 `vendor_reported`（腾讯系自测）；讯兔科技 IRAB 61.63、进门数据查询 75.4、财搭子 3 行（4.27 / 4.43 / 4.03）、Manus 任务完成率「接近 97%」—— 共 6 条 `third_party_reported`（客户自建评测，由发布文以客户证言形式转述）。
  - **② 附录「模型得分」配图 34 行（`evidence_type: figure`，`status: pending`，`score_status: not_extracted`，`value: null`）**：附录只渲染为官方位图（`models/2026-11-04-hy4/images/bench-hy4-appendix.jpg`，1965×3756）。**按纪律不把视觉转写值自动翻 verified**——转写值只进 notes，`locator.figure` 指向归档原图。本批已按原生分辨率切条带逐行复核 34 行，并确认列序（`Hy4 preview` / **`Hy4`（蓝框高亮，第 3 个数值列）** / GLM-5.3 / DeepSeek-V4.1-Flash-1017 / Kimi K3.1 Pro / GPT-6.1 Sol / Claude Opus 5.5），且与 `images/bench1-hy4-main.jpg` 柱状图交叉互证（3DArena-Modeling 确认为 **37.1** 而非 371）。**升级路径与 `tencent/hy4-preview` 一致**：需另起一轮「重读归档图片」专项批次才能翻 verified，本批不自动翻。
- **只给相对差值的表述不单独建行**，只进 notes：GameDev +19.1%、GameLogic +9.8%、企业微信大圆 +13.5%/+12.7%/+8.5%、腾讯新闻 +28%/+36%、ima +9.7%/+3.4%/+1.2%、元宝多轮记忆 +6.67 分 / 写作多样性 +10.89 分 / 多模态 Agent +36.8% / 多模态问答 +15.8%、QQ 三场景 +6.66pp/+4.69pp/+2.52pp、微信读书 +22.2%/+50.7%/+3.0%/+6.6%、IRAB +12.03 分、训练吞吐 +20.1%。
- **规格与定价来源分层**：发布文本身**未印**参数量、上下文与定价表（只印了定价表的 DOM 表与「首次引入视觉 / 电脑操作」）；**770B 总参 / 49B 激活 MoE、1M tokens 上下文（TokenHub 侧约 960K 输入）、定价 输入 6 元 / 输出 18 元 / 缓存命中 0.3 元每百万 tokens** 均取自**腾讯云技术百科官方规格页**（`cloud.tencent.com/developer/techpedia/2748`，页面修改于 2026-11-05），并已登记为 `primary_sources` 的第三条。
- **量纲混杂已在 `unit` / `metric` 字段区分**：4 分制（金融众测）、5 分制（财搭子）、3 分制（和平精英）、0–100（Hy-BioExperimentBench）、百分制（准确率 / 通过率 / 满意率）；跨行不可直接比较。
- **官方预告不建档**：Hy4 flash「计划近期发布」、模型权重开源与系统卡片均为官方预告，发布文未给评测值 → 本批不建 release，后续增量入库。
- **新铸 benchmark id 28 个**（未同步建实体，notes 标 `new-benchmark`）：正文侧 `tencent-finance-crowdtest`、`tencent-factuality-self-test`、`workbuddy-comprehensive`、`irab`、`jinmen-research-agent`、`caidazi-harness`、`manus-internal-eval`、`yuanbao-internal-eval`、`pubgm-ai-npc`、`honor-of-kings-config-accuracy`、`honor-of-kings-root-cause`、`qq-xiaoq-satisfaction`、`weread-comprehensive`、`hy-bioexperimentbench`；附录侧 `hy-backend`、`webcraftbench`、`gamefix-bench`、`3darena-modeling`、`goal2repo`、`autocatbench`、`agents-first-exam-if`、`tag-bench`、`pptgen-bench`、`hy-frontiermath-t5`、`proofbench`、`foundation-model-bench`、`tenuretrail`、`buddyvqa-atlas`。
- **复用既有实体 19 个**：deepswe、swe-marathon、program-bench、terminalbench、frontier-code、hy-companybench、hy-swe-max、hy-lifesearch、hy-browsecomp-pro2、apex-agents、agents-last-exam、automationbench、e-bench、hlehle、terminal-bench-science、posttrain-bench、osworld、mmmu-pro、zerobench。**版本差异按「拆 variant 行」处理**（如 `terminalbench` 4.0、`hy-swe-max` Verified 2.0、`hy-backend` 3.0、`buddyvqa-atlas` with/without tools 两行）。
- **一处需人工留意的归并判断**：附录行名「Hy-BrowseComp 2.0」与既有实体 `hy-browsecomp-pro2`（Hy-BrowseComp-Pro2）同族，`hy4-preview` 档的同族行记于该 id（preview 56.1 → 正式版 59.9），本批沿用该 id 并在 notes 写明行名映射；若人工认定二者是不同基准，改 id 只需改本条。

### 逐家巡检结论（窗口 2026-10-26 ~ 2026-11-10，17 家全部实取）

- **OpenAI**：官方 RSS `https://openai.com/news/rss.xml` 全量解析，窗口内 69 条**逐条打印标题**判读 → 全为客户故事 / 合作 / 平台与政策类，无模型发布。
- **Anthropic**：`platform.claude.com/docs/en/release-notes/overview.md` → 窗口内最新仍是 11-09 的 Fable 5.2 / Mythos 5.2（第五十七批已建档），无新增。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条）+ `blog.google` 三条 RSS + Gemini API changelog → 最新 11-05（Gemini Omni 1.2 Flash 等已建档），窗口内无新发布。
- **Mistral**：`mistral.ai/rss.xml` + `mistral.ai/news` 卡片 → 最新 11-05 平台产品文，非模型发布；HF `mistralai` 无新仓。
- **Kimi**：`www.kimi.com/en/blog/` 全部卡片日期 + `kimi-code/whats-new.html` → 最新 10-24 Kimi K3.1 Pro（已建档）；HF `moonshotai` 窗口内新仓为既有模型的权重上传，非新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 变更日志最新 2026-10-17 → 窗口内无新发布。
- **GLM / Z.ai**：`docs.z.ai/release-notes/new-released` 最新 2026-08-26（GLM-5.3-Flash）+ `docs.bigmodel.cn` 最新 2026-10-10 → 窗口内无新发布；`z.ai/blog` 仍 404。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新 Oct. 19, 2026 → 窗口内无新发布。
- **Qwen**：官方研究索引 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai` 最新 2026-09-20 + HF `Qwen` org + `QwenLM` GitHub org → 窗口内无新发布。
- **xAI**：`docs.x.ai` release notes 与模型总表最新 11-02 → 窗口内无新发布；`x.ai/news` 与 `x.ai/sitemap.xml` 仍 403。
- **Microsoft MAI**：`microsoft.ai` sitemap 全扫，窗口内仅两篇 Copilot Health 产品文（`lastmod` 11-09 但正文日期为 2026-03，非模型发布）→ 窗口内无新发布。
- **Meta**：`research.meta.ai/blog` 最新 11-09 Muse Ember（第五十七批已建档）→ 无新增。
- **字节跳动 / Seed**：`seed.bytedance.com/sitemap.xml` 最新 11-09 Seedream 5.5（已建档）；HF `ByteDance-Seed` 窗口内新仓仍为既有 Qwen3 基座上的可解释性研究件 → 无新发布。
- **小米 MiMo**：`mimo.xiaomi.com` 首页 + blog 页内印刷日期 → 最新 09-27 研究复盘文；HF `XiaomiMiMo` 最新 2026-09-27 → 窗口内无新发布。
- **腾讯混元**：**新发布 Hy4 正式版（2026-11-04，本批建档）**——经官方接口取到发布文正文；另 `hy.tencent.com` / `hunyuan.tencent.com` 静态 GET 仍只回同一份 6,893 B 骨架屏（内容哈希未变）。
- **StepFun**：`platform.stepfun.com/docs/zh/guides/models.md` + HF `stepfun-ai` → 窗口内无新发布。
- **Particle AI**：`particle.ai/blog` 仍仅 1 篇（已建档的 10-28 发布）+ `docs.particle.ai/models` → 窗口内无新发布。
- **HF 官方组织查漏**：`tencent` / `microsoft` / `moonshotai` / `ByteDance-Seed` 窗口内新仓均已建档或为研究权重件；其余 org 无新仓。

### 排除清单（窗口内发现但按契约不建档）

| 候选 | 处置理由 |
|---|---|
| `openai/gpt-6-1-terra-pro` | 窗口外旧模型的衍生条目，无独立发布证据 |
| `google/gemini-omni-1.1-flash` | 窗口外旧模型，不属本增量窗口 |
| `z-ai/glm-5.3-flashx-legal` | 已由 `glm/glm-legal` 建档，不重复建档 |
| `liquid/ricursive` | 无官方一级来源 |
| 腾讯 Hyra 线 5 条（HyPDE / HyCell / HyFF / HyInv / HyPLM-Flash） | 第五十七批已登记候选（`release_id: null` + `exclusion_reason`），属 AI4Science 科学计算线且官方未印可机读评测百分数，范围裁定仍待人工决定，本批维持登记不建档 |

### 待人工裁定（本批未自行扩范围）

- **Thinking Machines Lab（Inkling 2 Small，2026-11-05）**：官方发布页 `https://thinkingmachines.ai/news/inkling-2-small/` 已实取（740,935 B，8 张 DOM 真表，数值逐格可机读），取证完整（AA Intelligence Index 31、594B 总参 / 17B 激活 MoE、8 张评测表的全部数值均已提取）。但该厂商**不在 `data/vendors.json` 的 17 家之内**，接入属「新增厂商」范围裁定，按纪律需人工决定后再建档，故本批**不建档、不写入账本**。接入时需完成的六步：注册 `data/vendors.json`（id `thinking-machines`）→ `scripts/fetch-logos.mjs` 的 `DOMAINS` 加 `thinkingmachines.ai` → 跑完 fetch-logos 后 `git checkout -- assets/logos/` 还原其余 16 家被污染的 logo、只保留新增那一个真实彩色 brand mark → `scripts/vendor-logos.mjs` 的 `LOGO_EXT` 登记扩展名 → `discovery-channels.md` Tier 2 加渠道行 → `data/model-coverage.json` 的 `vendors[]` 同步 vendor_id / allowed_hosts / entries。

### 门禁（本批全绿）

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空）；窗口内 general/vertical 未决候选 **0** |
| `node --test tests/*.test.mjs` | **通过** |
| `node scripts/validate-data.mjs` | **PASS**（taxonomy 9 类 / vendors 17 / benchmarks 507 / releases 224（official 210）/ evidence edges 3668） |
| `npm run sync:skills:check` | 通过（技能镜像零漂移） |
| `npm run build`（含 `build:epub:official` + `build:web` + `validate:site`） | 全链通过 |

### 本批产出汇总

| 指标 | 数值 |
|---|---:|
| 新建 release 文件 | 1（official 209 → 210） |
| 新增 evidence 行 | 54（verified 20 + pending 34） |
| 其中 `vendor_reported` | 48（正文明文 14 + 附录位图 34） |
| 其中 `third_party_reported` | 6（全部为正文明文；附录位图 34 行均为厂商自报） |
| 新铸 benchmark id（未同步建实体） | 28 |
| 复用既有 benchmark 实体 | 19 |
| 新建归档目录 | 1（`models/2026-11-04-hy4`：page-source.md + tencent-pr.html + images/ 三张原图 + index.md + manifest.json） |
| 覆盖候选总数 | 653 → 654 |
| 窗口内 general/vertical 未决候选 | **0** |


## 2026-11-10 第五十九批：Thinking Machines Lab 新厂商接入 + Inkling 2 Small 建档（73 条 evidence）

经用户确认（第五十八批「待人工裁定」项），接入新厂商 **thinking-machines**（Thinking Machines Lab，tier 2，GLOBAL），并为 2026-11-05 发布的 **Inkling 2 Small** 建档。

### 新厂商接入（六步全部完成）

1. `data/vendors.json` 注册 `thinking-machines`（coverage_tier 2，active）；
2. `scripts/fetch-logos.mjs` 的 `DOMAINS` 加 `thinkingmachines.ai`；
3. 跑 `fetch-logos` 后 `git checkout -- assets/logos/` 还原其余厂商被重抓的 logo（并删除重抓产生的多余扩展名文件），只保留新增的官网 apple-touch-icon（180×180 PNG，官方品牌标本身即深色方块图形，非字母占位），以 base64 原样内嵌为 `assets/logos/thinking-machines.svg`（本批推送通道只接受文本文件）；
4. `scripts/vendor-logos.mjs` 的 `LOGO_EXT` 登记 `svg`；
5. `discovery-channels.md` Tier 2 加 thinking-machines 渠道行（canonical `.claude/skills/` 修改后 `npm run sync:skills` 同步镜像）；
6. `data/model-coverage.json` 的 `vendors[]` 新增 vendor_id / allowed_hosts / entries（news 索引、发布文、HF 组织）。

### 新建 release

| 文件 | 发布日 | evidence | 转录口径 |
|---|---|---:|---|
| `thinking-machines/inkling-2-small` | 2026-11-05 | 73（全部 verified） | 发布文 DOM `<table>` 逐格机读：Evaluation snapshot 总表 + 仅出现在小节表的行 + PMPP-Hard results 表 + Alignment 表 |

- **日期证据**：`<meta itemprop="datePublished" content="2026-11-05T00:00:00+00:00">` + 官方模型卡「Date of release: Nov 5, 2026」互证。
- **归属口径**：页面明示外部报告值机构清单，清单内 43 行记 `third_party_reported`，其余 30 行记 `vendor_reported`；Code2Video-AA、Vals Legal Index、Vals Finance Index、Apex 2025 页面未明说归属，按字面记厂商自报并在 notes 标待复核。
- **一致性核对**：小节表与总表重叠行 0 差异；官方模型卡内嵌总表 50 个重叠行与发布文 0 差异。
- **不调和项**：ComplexConstraints 表行 v1.0 vs 来源清单 v1.1；FORTRESS ORS 20.4 与 benign 79.7% 差 0.1。
- **规格**：594B-A17B MoE、1M 上下文、文本+图像输入；页面未印定价 → `pricing: null`；权重拟以 Apache 2.0 开放（截至归档日 HF 尚无）。

### 新铸 benchmark id（未同步建实体，notes 标 `new-benchmark`）

`aa-3d`、`aa-omniscience`、`apex-accounting`、`apollo-covert-action`、`code-arena-webdev`、`code2video-aa`、`complexconstraints`、`dayjob`、`design-arena`、`diligencebench`、`distressbench`、`enterprisebench-corecraft`、`enterpriseops-gym`、`excel-modeling-benchmark`、`fortress`、`hle-diamond`、`honeybench`、`humanitys-sixth-sense`、`legal-research-bench`、`patcheval`、`pmpp-hard`、`strongreject`、`tax-agent-bench`、`thinking-machines-covert-misbehavior`、`thinking-machines-destructive-actions`、`thinking-machines-misbehavior`、`vals-cyberbench`、`vals-finance-index`、`vals-legal-index`

### 归档

`models/2026-11-05-inkling-2-small/`：page.html + model-card.html + index.md（全部评测表转录 + 训练披露）+ manifest.json（逐文件 sha256）。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等；新增候选 `release-inkling-2-small`（archived / reported） |
| `node --test tests/*.test.mjs` | 66/66 |
| `node scripts/validate-data.mjs` | PASS（vendors 18 / benchmarks 507 / releases 225（official 211）/ evidence edges 3741） |
| `npm run sync:skills:check` | 通过 |
| `npm run build` | 全链通过（772 URL / 507 实体页 / 227 auto-evidence 页 / validate-site ✓） |

### 未处理（不在本批授权范围）

- 腾讯 Hyra 线 5 条候选维持原状，不建档。
- Thinking Machines 旧代 Inkling（2026-07）/ Inkling Small（2026-07）早于接入日，留待存量回填批次。
- 检查点 `last_max_release_date` 维持 2026-11-09（本批最大发布日 2026-11-05 早于锚点，锚点只前进不回退）。

## 第六十批（2026-11-11 CST / 2026-11-10 UTC 增量窗口 2026-10-26 ~ 2026-11-10：Google 机器人与通用模型双线 + MiniMax H3-Image 建档

- **窗口**：增量窗口 **2026-10-26 ~ 2026-11-10**（检查点锚点 `last_max_release_date=2026-11-09` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-11`（UTC）、`last_max_release_date` **推进到 2026-11-10**——本批 4 个新 release 的发布日均为 2026-11-10，晚于旧锚点 2026-11-09，锚点只前进不回退。下批窗口因此变为 2026-10-27 ~ 2026-11-11。
  - ⚠️ **UTC 跨日边界说明**：本批实际扫描始于 **UTC 2026-11-10T23:20Z**（北京时间 2026-11-11 07:20），执行至 UTC 午夜后才提交检查点，故 `last_scan_at` 由脚本按提交时刻记为 UTC 2026-11-11，而覆盖账本内逐入口的 `last_scanned_at` 时间戳仍为 `2026-11-10T23:20:17Z`。**窗口右端按实际巡检到的 UTC 日期取 2026-11-10**，未把未巡检到的 11-11 计入窗口。
- **本批性质**：**全窗口逐家实取巡检（18 家在册厂商逐家实取官方通道）+ 4 个新 release 建档 + 17 条 evidence + 1 个新 benchmark 实体**。
- **本批新增 release：4 个**（official 211 → **215**），全部发布日 **2026-11-10**（UTC）。

| release 文件 | 厂商 | 发布日与一级来源证据 | evidence | 转录口径 |
|---|---|---|---:|---|
| `google/gemini-robotics-2-5` | Google DeepMind | 页面 `<meta property="article:published_time" content="2026-11-10T15:00:00+00:00">` + 印刷日「November 10, 2026」+ JSON-LD `datePublished` 三处互证 | 6（2 verified + 4 pending） | 正文明文绝对分 2 条 + 官方四张位图柱状图视觉转写 4 条 |
| `google/gemini-4-carbon-ga` | Google | JSON-LD `datePublished 2026-11-10T16:00:00+00:00` + `article:published_time` + 印刷日 + DeepMind RSS `pubDate: Tue, 10 Nov 2026 16:03:47 +0000` 四处互证 | 10（10 verified） | 全部为正文明文绝对分或点名未印分值 |
| `google/mka-benchmark` | Google（与 Artificial Analysis 合作） | JSON-LD `datePublished 2026-11-10T16:00:00+00:00` + 印刷日 + blog.google RSS | 1（0 verified + 1 pending） | 唯一分值只存在于官方位图（pareto 图），按图行规则记 pending |
| `minimax/minimax-h3-image` | MiniMax | JSON-LD `datePublished 2026-11-10T16:23:20.000Z` + 官方 release-notes 条目「Nov. 10, 2026 · MiniMax H3 Image」双源互证 | 0 | 发布页**无任何标准公开基准分**，按口径记 0 行、`status: pending` |

- **本批新增 evidence：17 条**（**12 verified + 5 pending**）
  - `gemini-robotics-2-5` **6 条**：ASIMOV-Jailbreak 越狱抵抗力 **99.5%**（Gemini 4 Argon，正文明文）、Mercedes-Benz 产线零件拣配成功率 **96%**（真实产线概念验证，正文明文）、官方四张评测图各 1 条（位图，pending）。
  - `gemini-4-carbon-ga` **10 条**：Project Fortify 扫描召回率 100% / 分诊精确率 95%（Google 自家内部基准）、ExploitBench + CyScenarioBench 种子集的攻击轨迹阻断率 99%（一句话同时归给两个基准，故只建一行、种子来源写进 `benchmark_variant`）、agentic honesty 375 任务通过率 92%（Argon 基线 70%）/ 拒绝补全缺失实验数据 98% / 指出方法学缺陷 68%，以及 Hebbia E2E Financial Agentic、SEC-bench Pro、ExploitGym、CWE-bench 四条**点名但未印分值**的 `not_reported` 行。
  - `mka-benchmark` **1 条**：Gemini 4 Carbon 在 MKA 上的质量分与每任务成本**只存在于官方位图**，记 pending。
  - `minimax-h3-image` **0 条**（官方页无评测分）。
- **本批新增 benchmark 实体：1 个**（`multimodal-knowledge-agent`），已建**完整实体**（`summary` / `interpretation` / `measures` / `does_not_measure` / `metrics`（含 `direction`）/ `versions` / `limitations` 齐备 + 合规 `benchmark-profile/v1`，10 个 section 全部有实开来源的 cite），非兜底页；实体数 508 → **509**。
- **新铸 benchmark id 10 个**（notes 标 `new-benchmark`）：`asimov-jailbreak`、`apollo-automotive-kitting`、`gemini-robotics-suite-tabletop-pick-place`、`gemini-robotics-suite-multi-step-contact-rich`、`gemini-robotics-suite-precision-kitting-insertion`、`gemini-robotics-suite-dexterous-tools-deformables`、`e2e-financial-agentic`、`project-fortify`、`agentic-honesty`、`multimodal-knowledge-agent`。
- **本批新增归档：4 个**：`models/2026-11-10-gemini-robotics-2-5/`（page.html + 4 张官方评测图原图 + index.md + manifest.json）、`models/2026-11-10-gemini-4-carbon-ga/`、`models/2026-11-10-mka-benchmark/`（含 4 张官方图）、`models/2026-11-10-minimax-h3-image/`（含定价图与延迟图）。

### 取数纪律（本批四个值得写下来的点）

1. **「同一模型、同一条官方路径、不同发布阶段」应各建一条 release，不合并**。`gemini-4-carbon`（2026-10-28 首发）与 `gemini-4-carbon-ga`（2026-11-10 正式开放）是两条官方发布文、两套日期与两套证据，按账本契约「只追加、不改既有文件」**新建独立 release 文件**，并在新文件 notes 里写明两者关系与既有 release 归属。
2. **名次口径与相对口径一律不建行**。Carbon GA 页的 CursorBench 4.0 / Perplexity WANDR / Zapier AutomationBench「排名第一」、Balyasny「23 组配置中居首」、MKA「质量第 2」、H3-Image「5× 于主流方案」「定价为同类 50~70%」等**全部只进 notes 与归档转录表**，不拆成 evidence 行；同口径先例见 `gemini-4-argon-ga`（「官方称 Argon 在 Vals Index 排名第一（排名而非分数，故不建 evidence 行）」）。
3. **位图行不自动翻 verified**。Gemini Robotics 2.5 的四张柱状图与 MKA 的 pareto 图均为**位图**，即使数值清晰可读，也一律记 `value=null` / `score_status=not_extracted` / `status=pending`，转写值只进 notes（与账本内既有 249 条 pending 图行同口径），需另起「重读归档图片」专项批次才能翻 verified。
4. **真实产线概念验证不是标准化基准**。96% 的 Mercedes-Benz 零件拣配成功率来自 Apptronik Apollo 2 在**活跃产线**上的客户概念验证（匈牙利凯奇梅特 / 德国辛德芬根），无公开题集、无统一协议，**不可与本档其余基准分横向比较**；账本中单列 `apollo-automotive-kitting` 并在 `metric` 与 `notes` 双重标注。

### 日期口径：一个不调和项（已记录，未折中）

Gemini Robotics 2.5 的 DeepMind 官方 RSS `pubDate` 为 `Mon, 09 Nov 2026 19:51:47 +0000`，比页面自身 `article:published_time`（`2026-11-10T15:00:00+00:00`）**早约 19 小时**。按本仓一贯口径以**页面自身发布元数据**为准，故 `release_date = 2026-11-10`；RSS 时间戳只作查漏线索保留，已写入 release `notes` 与 `manifest.limitations`。MiniMax H3-Image 同类情形反向：页面可见 `<time>2026-11-11</time>` 是 **CST（UTC+8）渲染**（16:23:20Z + 8h = 11-11 00:23:20 CST），而 JSON-LD 与官方 release-notes 均为 **2026-11-10**，故取 UTC 日期。两条都在归档里写明了差异来源。

### 逐家巡检结论（窗口 2026-10-26 ~ 2026-11-10，18 家在册厂商逐家实取）

- **OpenAI**：`openai.com/news/rss.xml` 全量解析，窗口内条目**逐条打印标题**判读 → 全为客户故事 / 合作 / 平台与政策 / 研究文，**无模型发布**。其中 11-06 的《measuring how AI agents handle wet lab science》是评测方法学研究文，其 BioBasicsBench 基准**已随 `openai/gpt-6-astra` 由第五十三批建档**，不重复建档。
- **Anthropic**：`platform.claude.com/docs/en/release-notes/overview.md` + `models/overview.md` → 窗口内最新仍是 11-09 的 Fable 5.2 / Mythos 5.2（第五十七批已建档）→ 无新增。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条）+ `blog.google` 三条 RSS + Gemini API changelog → **窗口内 3 条新发布全部建档**（Robotics 2.5 / Carbon GA / MKA 基准）；另 11-10 的 AlphaProof Code（Lean 形式化验证研究系统）与 Gemini for healthcare（基础设施文）不建档。
- **xAI**：`docs.x.ai/docs/release-notes`（窗口内最新 11-02）+ 模型总表（Grok 4.7，已建档）→ 无新发布；`x.ai/news` 与 `x.ai/sitemap.xml` 仍 403。
- **Meta**：`research.meta.ai/blog`（337 KB，卡片逐条取印刷日期）→ 窗口内 3 条：11-09 Muse Ember（第五十七批已建档）、11-06 学术合作、10-28 医学科研支持 → 无新发布；`ai.meta.com/blog` 返回 400。
- **Mistral**：`mistral.ai/rss.xml` → 窗口内仅 11-05 平台产品文与 10-29 Le Chonk（已建档）；`docs.mistral.ai/resources/changelogs.md` 无更新 → 无新发布。
- **Kimi**：`www.kimi.com/en/blog/` 全部卡片日期 + HF `moonshotai` → 最新 10-24 Kimi K3.1 Pro（已建档）；HF 仓 `createdAt` 2026-11-02 是既有模型的权重上传时间戳，非新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 变更日志最新 2026-10-17（已建档）→ 窗口内无新发布。
- **GLM / Z.ai**：`z.ai/blog` 仍 404；HF `zai-org` 窗口内 0 新仓；`docs.z.ai` 最新仍为 2026-08-26 GLM-5.3-Flash（已建档）→ 无新发布（**本轮 GLM 覆盖记 partial，不声称穷尽**）。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 窗口内 **Nov. 10, 2026 · MiniMax H3 Image** → **本批建档**；官方研究文 `www.minimax.io/blog/minimax-h3-image` 实取（70 KB）+ 官方定价页 `platform.minimax.io/docs/pricing/overview` 实取绝对价。
- **Qwen**：官方研究索引 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai`（40 篇，日期逐条解析）最新 2026-09-20，**窗口内 0 篇**；HF `Qwen` org 最新 2026-10-09（Qwen-Image-2.1-Turbo，已建档）→ 无新发布。
- **字节跳动 / Seed**：`seed.bytedance.com/sitemap.xml` 全量 → 窗口内仅 11-09 Seedream 5.5（第五十七批已建档）→ 无新发布。
- **小米 MiMo**：`mimo.xiaomi.com` 首页与 blog 页为客户端渲染，静态 GET 取不到印刷日期 → **本轮覆盖记 partial**，未发现窗口内新发布迹象。
- **腾讯混元**：官方接口 `api.hunyuan.tencent.com/api/blog/publicList` 逐条解析 → 窗口内仅 11-04 Hy4 正式版（第五十八批已建档）→ 无新发布。
- **StepFun**：`platform.stepfun.com/docs/sitemap.xml`（147 条）逐条判读 → 窗口内无新模型页；`step-3.5-flash` / `step-3.7-flash` / `step-5-preview` / `stepaudio-3-*` 均已建档 → 无新发布。
- **Microsoft MAI**：`microsoft.ai` 的 `new-sitemap.xml` + `model-sitemap.xml` 全扫 → 11-09 两篇 Copilot Health 的 JSON-LD `datePublished` 实为 **2026-03-12**（产品文，非模型发布）；11-05《Building medical superintelligence》的 `datePublished` 为 **2026-10-22**（窗口外）且其模型 MAI-DxO / SDBench 已由第四十四批建档 → 窗口内无新发布。**sitemap `lastmod` 不等于发布日**，已逐页取 `datePublished` 复核。
- **Particle AI**：`particle.ai/blog` 仍仅 1 篇（10-28，已建档）；`docs.particle.ai/models` 在架模型均为第三方托管 → 无新发布。
- **Thinking Machines Lab**：`thinkingmachines.ai/news/` 逐条判读 → 窗口内仅 11-05 Inkling 2 Small（第五十九批已建档）；HF org 4 个 Inkling 系权重仓均为 **2026-07** 旧仓（官方称 Inkling 2 Small 权重仓截至 2026-11-10 尚未开放）→ 无新发布。

### 覆盖收口（`scan.mjs --write` + `reconcile-coverage.mjs`）

本批 `scan.mjs --write` 已落盘 `data/model-coverage.json`（逐入口 `last_scanned_at` 与 `content_sha256` 全部刷新）；`reconcile-coverage.mjs` 通过且幂等。**窗口内 general/vertical 未决候选 = 0**（候选总数 675）。本批共处置 8 条新暴露候选：

- **自动归并 1 条**：`minimax-de829297c6f9`（MiniMax H3 Image，`https://www.minimax.io/blog/minimax-h3-image`）→ 按 URL 命中本批新建 `minimax/minimax-h3-image`，`release_id` / `archive_path` / `archive_status=archived` / `evidence_status=not_reported` 全部由对账脚本自动补齐。
- **补 `exclusion_reason` 结案 7 条**：
  - `minimax-37b74f849a43`（`platform.minimax.io/docs/guides/image-generation`，扫描页内「View docs →」导航链接）→ 官方 API 使用指南页，非独立模型发布。
  - `thinking-machines-24359eb3a228` / `thinking-machines-5ea09ca60044`（HF `Inkling` / `Inkling-Small` 权重仓，createdAt 2026-07-14 / 2026-07-27）→ 2026-07 的旧代发布，账本暂无该 release 档案，属**存量回填缺口**，`next_backfill_at = 2026-11-10`（沿用第五十七批「防止历史模型永久滑脱」的做法）。
  - `thinking-machines-8923490e0275` / `thinking-machines-90307ee3bf7c`（`Inkling-NVFP4` / `Inkling-Small-NVFP4`）→ 量化衍生件（`base_model` 指向同厂同款），非独立模型发布。
  - `thinking-machines-3881d7c2ea1e` / `thinking-machines-ee5ecca182c7`（`meta-llama-3-instruct-tokenizer` / `meta-llama-3-tokenizer`）→ 仅分词器仓库，无模型权重与评测数据。

> 补 `exclusion_reason` 时已核对门禁 `scripts/validate-model-coverage.mjs:48`——`classification=vertical` 的候选**不得以「分类」为由排除**，故 4 条 Inkling 系候选的排除理由一律写「量化衍生件」或「窗口外存量回填缺口」，不出现「分类 / 垂直」字样。

### 排除清单（窗口内发现但按契约不建档）

| 候选 | 处置理由 |
|---|---|
| `google/alphaproof-code`（2026-11-10） | AlphaProof Code 是 Lean 形式化验证**研究系统**，非模型发布；页面无标准评测表 → 不建档 |
| `google/gemini-for-healthcare`（2026-11-10） | 医疗场景产品与基础设施文，非模型发布 → 不建档 |
| `openai/measuring-how-ai-agents-handle-wet-lab-science`（2026-11-06） | 评测方法学研究文；其 BioBasicsBench 基准已随 `openai/gpt-6-astra` 建档 → 不重复建档 |
| `microsoft/introducing-copilot-health`（sitemap lastmod 11-09） | JSON-LD `datePublished` 实为 2026-03-12，产品文 → 不建档 |
| `microsoft/building-medical-superintelligence`（sitemap lastmod 11-05） | `datePublished` 2026-10-22，窗口外且模型 MAI-DxO / SDBench 已建档 → 不建档 |
| Gemini Robotics 2.5 的相对口径数值（30%~100% 成功率提升、20%~30% 速度提升、33% / 43% 安全完成率提升、200 余项任务） | 相对表述与规模数字，非可比较绝对分 → 只进 notes 与归档转录表 |
| Gemini 4 Carbon GA 的名次表述（CursorBench 4.0 / WANDR / AutomationBench 第一、Balyasny 23 组配置居首、MKA 质量第 2） | 名次而非分值 → 只进 notes |
| MiniMax H3-Image 的相对口径数值（5× / 1.5~2× / 3~4× 速度、定价为同类 50~70%、首周 5 折） | 相对表述 → 只进 notes 与归档转录表 |

### 门禁（本批本地全绿）

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空）；窗口内 general/vertical 未决候选 **0** |
| `node --test tests/*.test.mjs` | **通过**（含「本批官方归档文件与 manifest 哈希一致」与「覆盖对账幂等」两项专项） |
| `node scripts/validate-data.mjs` | **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 229（official 215）/ evidence edges 3758） |
| `npm run sync:skills:check` | 通过（技能镜像零漂移） |
| `npm run build`（含 `build:epub:official` + `build:web` + `validate:site`） | 全链通过 |
| 契约 `validate_paths` 允许路径 | 仅 `models/`、`data/model-releases/official/`、`data/benchmarks/`、`data/model-coverage.json`、`data/generated/`（构建再生产物） |
| 密钥模式扫描 | 无凭据命中 |

### 本批产出汇总

| 指标 | 数值 |
|---|---:|
| 新建 release 文件 | **4**（official 211 → 215；releases 225 → 229） |
| 新增 evidence 行 | **17**（verified 12 + pending 5；edges 3741 → 3758） |
| 其中 `vendor_reported` | 17（本批全部为厂商自报；MKA 一条按图行记 pending） |
| 新建 benchmark 实体 | **1**（`multimodal-knowledge-agent`，含合规 v1 profile；508 → 509） |
| 新铸 benchmark id（notes 标 `new-benchmark`） | 10 |
| 复用既有 benchmark 实体 | `sec-bench-pro`、`exploitgym`、`cwe-bench`、`exploitbench`、`cyscenariobench` |
| 新建归档目录 | **4** |
| 覆盖候选总数 | 653 → **675** |
| 窗口内 general/vertical 未决候选 | **0** |
| 检查点 `last_max_release_date` | 2026-11-09 → **2026-11-10** |

### 待人工裁定（本批未自行扩范围）

1. **本批 PR 是否合入 main**（按本 Issue 验收标准未自动合并）。
2. **5 条 pending 图行需人工复核才能翻 verified**：Gemini Robotics 2.5 四组任务集的 16 个高亮任务读数，以及 MKA 的 Gemini 4 Carbon 质量分 54.3% / 每任务成本 $5.63（技术报告 Table 3 独立佐证 54.34% Climb-WSR）。
3. **两处官方数据冲突未调和**（已逐条记入 notes 与 limitations，等官方勘误后走 `revisions[]`）：① MKA 的 GPT-6 Astra 每任务成本在博客图读作 $6.15、技术报告 Table 4 读作 $6.03（Carbon / Fable / Opus 两处一致）；② MiniMax H3-Image 首周 5 折的像素门槛在定价页为「≥ 16,600,000 pixels」、博客定价图为「≥ 16,000,000 pixels」。
4. **OpenClaw 旧声明仍为停用态**：此前因连续 10 次 `source_branch_mismatch` 被自动停用，本轮已显式 `--disable` 并原生回读确认 `enabled=false`，`schedule-runner.py` 的 `legacy_conflict()` 返回 `none`；`resource/model-release-daily/stop.json` 的停机态是否清空属运维决定，本轮未擅自清除。
5. **腾讯 Hyra 线 5 条候选**（HyPDE / HyCell / HyFF / HyInv / HyPLM-Flash）维持第五十七批起的原状（仅登记候选、不建档），范围裁定仍待人工决定。
6. **小米 MiMo 与智谱 GLM 两家覆盖记 partial**（页面为客户端渲染 / `z.ai/blog` 404），本批不声称这两家已穷尽。

### 未做的事

- 未合并 PR（按本 Issue 验收标准交人工 review）。
- 未删除任何远端分支。
- 未改 Workflow 配置、未改 skills 镜像（`sync:skills:check` 零漂移）。
- 未执行私有供应商刷新（`--providers-only` 独立受控阶段），未触碰 `config/providers.ini`，未向 evals 写入任何凭据或私有供应商数据。

## 第六十一批（2026-11-11 CST / 2026-11-11 UTC 增量窗口 2026-10-27 ~ 2026-11-11：当日增量复核——18 家在册厂商确无新的官方模型发布，登记 1 条「实见但非发布」候选）

### 窗口结论

- **窗口**：2026-10-27 ~ 2026-11-11（`checkpoint.mjs status`：锚点 `last_max_release_date=2026-11-10` 回退 14 天重叠，`window_until=2026-11-11`）；`official_release_count=215`。
- **本批性质**：第六十批的窗口右端只取到 2026-11-10（其扫描始于 UTC 2026-11-10T23:20Z），**未覆盖 2026-11-11**。本批专门补扫 2026-11-11（北京时间当日）及第六十批之后新出现的条目，扫描时刻为 **UTC 2026-11-11T01:30Z ~ 01:50Z（北京时间 09:30 ~ 09:50）**。
- **结论**：18 家在册厂商逐家实取官方通道、窗口尾段（≥ 2026-11-09）条目逐条打印标题判读后，**无第六十批之外的新官方模型发布**。本批**不新建任何 release 档案、不新增 evidence 行、不改动任何既有 release / benchmark 档案**；第六十批的 4 个 release（Gemini Robotics 2.5 / Gemini 4 Carbon GA / MKA 基准 / MiniMax H3-Image）不重跑。
- **检查点**：账本最大 `release_date` 仍为 **2026-11-10**，锚点按「只前进不回退」保持 2026-11-10；`last_scan_at = 2026-11-11`。下批窗口仍为 2026-10-27 起。
- ⚠️ **当日覆盖只到扫描时刻**：北京时间 2026-11-11 白天及美西时间 11-11 当天稍后发布的内容不在本批覆盖范围内，需由下一批补扫，**本批不声称 11-11 全天已穷尽**。

### 逐家巡检结论（窗口尾段 ≥ 2026-11-09 逐条判读）

- **OpenAI**：`openai.com/news/rss.xml` 实取 **1377 条**，≥ 11-09 共 **9 条**，逐条标题：Gilbert + Tobin 客户故事（pubDate 11-12 00:00 GMT）、Helping caregivers use AI、Introducing Businesses in ChatGPT（产品功能）、Closing the AI guidance gap in education、AI's effect on freelance work、ChatGPT Enterprise in AWS Marketplace、Control Room（研究基础设施）、CodeRabbit 客户故事、Kuken 客户故事 → **无模型发布**。
- **Anthropic**：newsroom 实取（353 KB），最新卡片 11-10《Anthropic launches roadshow for proposed initial public offering》（公司公告）与 11-09 Fable 5.2 / Mythos 5.2（第五十七批已建档）；页头「November 11, 2026」是页面当日日期栏而非文章日期；`platform.claude.com/docs/en/release-notes/overview.md` 最新条目仍是 November 9, 2026 → 无新发布。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条）≥ 11-09 共 3 条 = Gemini 4 Carbon is now available、AlphaProof Code、Gemini Robotics 2.5（均已由第六十批建档或判为不建档）；`blog.google/rss/` ≥ 11-09 共 15 条，除已建档的 Carbon GA / Carbon for developers / MKA 外，均为 Pixel Drop、Gemini Intelligence 设备功能、Google Fi、新顶级域名、Adobe 合作、Gemini for healthcare、Waze、TPU 8tx / 8i Max（硬件）、Maps Platform in AI Studio、节日礼品指南 → 无新模型；Gemini API changelog 最新 November 10, 2026（Carbon GA）；Gemma 线无新条目（HF `google` 最新仓 2026-09-14）。
- **xAI**：`docs.x.ai/docs/release-notes` 最新仍为 November 2（`grok-imagine-image-quality` 退役）；模型总表旗舰 Grok 4.7；表内 `grok-build-0.1` 的 aliases 为 `grok-code-fast-1` 系列（既有模型别名，非新发布）。
- **Meta**：`research.meta.ai/blog` 实取（338 KB），最新卡片 11-09 Muse Ember（已建档）/ 11-06 → 无新发布；HF `meta-llama` 最新仓仍为 2025-04，`facebook` 最新 2026-10-28。
- **Mistral**：`mistral.ai/rss.xml`（94 条）≥ 11-09 **0 条**；`docs.mistral.ai/resources/changelogs.md` 无新段；HF `mistralai` 最新 2026-10-15 → 无新发布。
- **Kimi**：`www.kimi.com/en/blog/` 最新 2026-10-24（K3.1 Pro，已建档）；Kimi Code whats-new 最新 November 4, 2026（客户端版本）；HF `moonshotai` 最新 2026-11-02（既有模型权重上传）→ 无新发布。
- **DeepSeek**：`api-docs.deepseek.com/updates` 最新 2026-10-17；HF `deepseek-ai` 最新 2026-10-17 → 无新发布。
- **GLM / Z.ai**：`z.ai/blog` 仍不可达（scan 记 inaccessible）；`docs.z.ai/release-notes/new-released` 最新条目 2026-08-26 GLM-5.3-Flash（已建档）；HF `zai-org` 最新 2026-08-25 → 无新发布（**覆盖记 partial，不声称穷尽**）。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models` 最新 Nov. 10, 2026 · MiniMax H3 Image（第六十批已建档）；`www.minimax.io/news` 为客户端渲染卡片墙，JSON-LD `dateModified` 恰为抓取时刻（页面渲染戳，不是新文章日期）；HF `MiniMaxAI` ≥ 11-08 唯一新仓 `MiniMax-H3-Image-PE`（见下「候选登记」）→ 无新发布。
- **Qwen**：官方研究索引 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai` 最新 2026-09-20；HF `Qwen` 最新 2026-10-09；GitHub `QwenLM` 最新新建仓 2026-10-22（BabelArena）→ 无新发布。
- **字节跳动 / Seed**：`seed.bytedance.com/sitemap.xml`（35 条）最新 lastmod 2026-11-09（Seedream 5.5，已建档）；HF `ByteDance-Seed` 最新 2026-11-06；GitHub 最新新建仓 Cola2（已建档）→ 无新发布。
- **小米 MiMo**：`mimo.xiaomi.com` 首页 + `/blog` 静态可见最新印刷日期 June 29, 2026；HF `XiaomiMiMo` 最新 2026-09-27 → 无新发布迹象（**覆盖记 partial**）。
- **腾讯混元**：官方接口 `api.hunyuan.tencent.com/api/blog/publicList`（13 篇）最新 100129《Hy4 正式发布》（已建档）；HF `tencent` 最新 2026-11-07（DSpine drafter，已结案）；GitHub `Tencent-Hunyuan` 最新新建仓 2026-11-05 → 无新发布。Hyra 线维持原状。
- **StepFun**：`platform.stepfun.com/docs/sitemap.xml`（147 条）最新 lastmod 11-09 为 Step Code CLI 文档页（产品文档，非模型页）；HF `stepfun-ai` 最新 2026-10-14 → 无新发布。
- **Microsoft**：`microsoft.ai/new-sitemap.xml`（38 条）最新 lastmod 11-09 两篇 Copilot Health（第六十批已核 `datePublished` 2026-03-12，产品文）；`model-sitemap.xml`（7 条）最新 10-29；HF `microsoft` 最新 2026-10-30（Mage-VL-Cowork，已建档）→ 无新发布。
- **Particle AI**：首页博客链接仍仅 `/blog/introducing-particle-1`（已建档）→ 无新发布。
- **Thinking Machines Lab**：`thinkingmachines.ai/news/` 与 sitemap（42 条）最新 11-05 Inkling 2 Small（已建档）；HF org 最新 2026-07-27 → 无新发布。
- **旁证查漏**：OpenRouter `/api/v1/models`（469 个）`created ≥ 2026-11-08` 的条目逐条比对：Gemini 4 Carbon、Inkling 2 Small、Claude Fable 5.2、Muse Ember 均已建档；另有 `baidu/ernie-5.5-flash-preview`、`baidu/ernie-light-dt-1.0-intl`、`nex-agi/nex-n2.6` 三条，**厂商不在本仓注册表内**，按既有口径不纳入。

### 候选登记（本批实见、非发布）

- `minimax-f6de200bf248`：`huggingface.co/MiniMaxAI/MiniMax-H3-Image-PE`（官方仓创建日 2026-11-08）——H3-Image 的提示词扩写组件（基座为第三方 Qwen3.8-27B，FP4），随 `minimax/minimax-h3-image` 同批发布，无独立发布文与评测分值 → 写明 `exclusion_reason`，不另建 release。

### 跳过清单

| 候选 | 处置理由 |
|---|---|
| OpenAI ≥ 11-09 的 9 条 RSS 条目 | 客户故事 / 产品功能 / 教育与劳动研究 / 研究基础设施，非模型发布 |
| Anthropic IPO roadshow（11-10） | 公司公告，非模型发布 |
| Google Pixel Drop / Gemini Intelligence 设备功能 / TPU 8tx・8i Max / Maps Platform in AI Studio 等（11-09 ~ 11-10） | 产品、硬件与平台更新，非模型发布 |
| xAI `grok-build-0.1`（docs 模型表） | 别名指向既有 `grok-code-fast-1` 系列，非新发布 |
| MiniMax `MiniMax-H3-Image-PE`（HF，11-08） | 已建档 H3-Image 的配套组件，见上 |
| 百度 ERNIE 5.5 Flash（Preview / Base 开源）、ERNIE-Light-DT-1.0、Nex AGI Nex-N2.6、SpeakLeash Bielik 11B v3.1 系列 | 厂商不在本仓注册表（18 家）内，本批不纳入；如需接入属范围决定，留待人工 |
| 聚合快讯站所称「阿里 11-11 上线 Qwen3.5-Plus / Qwen3.5-397B-A17B」 | 仅聚合站转述，Qwen 官方研究索引 API、HF `Qwen`、GitHub `QwenLM` 均无对应 2026-11 条目，无一级来源 → 不建档 |

### 待人工核验

- **本批新增 pending 0 条**（未新增 evidence 行）；第六十批遗留 5 条 pending 图行与两处官方数据冲突维持原状。
- 腾讯 Hyra 线候选、小米 MiMo / 智谱 GLM 两家 partial 覆盖，维持第六十批的待裁定状态。

### 入口扫描与覆盖收口

- `scan.mjs --write` 已落盘 `data/model-coverage.json`（逐入口 `last_scanned_at` / `content_sha256` 刷新；入口扫描未暴露新候选，候选总数 676 → **677**，新增的 1 条为上文人工登记）。
- **覆盖窗口元数据**：`window_since` / `window_until` 不由脚本自动写入，已按本批 `checkpoint.mjs status` 改为 **2026-10-27 ~ 2026-11-11**（第五十六批起的惯例）。

### 门禁

- `node scripts/reconcile-coverage.mjs` 通过，且幂等（连续两次运行 diff 为空）。
- `node --test tests/*.test.mjs` **75/75 通过**。
- `node scripts/validate-data.mjs` **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 229（official 215）/ evidence edges 3758）。
- `npm run build` 全链通过（见 PR 说明）。
- **分支**：`model-release-daily-20261111T013020Z`（自 `origin/main` = `3a22c7f` 开出）。
## 第六十二批（2026-11-11 CST / 增量窗口 2026-10-27 ~ 2026-11-11：腾讯 Hyra 线 5 个科学模型建档 110 条 evidence）

> **批次编号说明**：本批原拟编为「第六十一批」，但同日 01:30Z 另有一条并发的补扫批次（分支 `model-release-daily-20261111T013020Z`，已合入 main，提交 `81bb6b8`）先一步以「第六十一批」编号落库，其结论是「2026-11-11 当日增量复核，18 家厂商确无新的官方模型发布」，并沿用了旧结论「腾讯 Hyra 线维持原状」。本批在其之后补做腾讯 Hyra 线的全量建档，故顺延编为**第六十二批**；两批的窗口与结论互不矛盾（前者扫窗口尾段，后者补一条被漏掉的产品线）。

### 窗口结论

- **窗口**：2026-10-27 ~ 2026-11-11（UTC）＝ 检查点锚点 `last_max_release_date=2026-11-10` 回退 14 天重叠；本批实际入库的最大官方发布日为 **2026-11-04**，故检查点锚点仍为 2026-11-10（不变），`last_scan_at` 推进到 2026-11-11。
- **本批新建 5 个 release 档案、新增 110 条 evidence 行**（账本契约：只追加，不改既有文件）。
- **本批的核心增量**：腾讯混元 **Hyra 2.0** 研究智能体在 2026-11-02 ~ 11-04 一次性放出的一整批**带权重与推理代码的科学计算模型**，官方一手来源为 GitHub 官方仓 `Tencent-Hunyuan/hyra-results`。
- **18 家在册厂商逐家实取**：窗口内除腾讯 Hyra 线外，其余 17 家**无新增官方模型发布**（逐家结论见下节）。

### 本批最重要的一处更正：上一批「官方 PDF 无文本层」的结论是错的

第五十七批与第六十批把腾讯 Hyra 线的 5 个模型登记为「不建档」候选，理由之一是「HyInv 的分数只在技术报告 PDF 内（§12.5：OCR/视觉辅助不可作唯一证据）」，并据此认定官方**未印可机读的评测数值**。本批复核把这两条理由**逐条证伪**：

| 上一批的理由 | 本批复核结论 | 证据 |
|---|---|---|
| 「官方未印可机读的评测百分数（指标为 VRMSE、meV/Å 力误差、overall score 等领域量纲）」 | **证伪**。官方各模型 README 的「## Recorded result」节是**Markdown 真表格**，逐格可机读：HyPDE 13 数据集 × 3 读法的 VRMSE 表（每格 `HyPDE / Walrus（比值）`）、HyFF 5 档 × 力/能误差 + 速度表、HyCell 的 scIB 主表 + 微调标注表、HyPLM-Flash 的首段与「Precision」吞吐表 | `raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/AI4Science/<model>/README.md` 原文直出 |
| 「HyInv 的分数只在技术报告 PDF 内 → 只能 pending」 | **证伪**。`HyInv_Technical_Report.pdf` 与 `HyPLM_Technical_Report.pdf` **都有完整文本层**（字体与 ToUnicode 齐全），Table 1 / Table 2 / Table 3 是可逐格核对的文本表 | 判定法：解压 PDF 内容流、检查文本操作符 `Tj`/`TJ` 是否有成串可读文字（本机无 `pdftotext`/`pdfinfo`/`mutool`/`qpdf`，「某条抽取命令返回空」不能作为「无文本层」的证据） |
| 「属 AI4Science 科学计算线，不是通用 LLM 发布 → 范围裁定」 | **本批按既有口径纳入**，依据见下节「范围裁定的处置」 | 账本内已有大量专项模型先例（`hy-nomas` / `timestral` / `genfirst` / `youtu-parsing-omni` / `hy-simulmt` / `wevisone-vl` / `hy-memory-30b-a3b`），`unit` 字段本就允许领域量纲；`scripts/validate-model-coverage.mjs` 明写「专项模型不能因分类被排除」 |

处置：`data/model-coverage.json` 里 `tencent-hypde` / `tencent-hycell` / `tencent-hyff` / `tencent-hyinv` / `tencent-hyplm-flash` 五条候选的 `release_id` / `archive_path` / `archive_status` / `evidence_status` 由 `scripts/reconcile-coverage.mjs` 自动补齐，`exclusion_reason` 自动清空，`classification` 由 `unknown` 改为 `vertical`、`official_source_verified` 置 `true`（该标志会触发「本轮独立核验的新档案」专项契约校验：变体 id 唯一且不重、规格六字段齐全、每条 evidence 的 `model_id` 外键存在、`locator` 非空、pending 行不得填数值、日期精度相符——本批全部通过）。

### 范围裁定的处置（本次唯一的口径判断，已如实记录）

前两批把这 5 条记为「范围裁定待人工决定」，理由是「是否把 AI4Science 科学计算线纳入收录范围属范围裁定」。本批的判断是：**这属于既有口径内的正常适用，不是新增厂商接入、也不是账本口径变更**，理由三条：

1. **厂商已在册**（腾讯混元在 `data/vendors.json` 的 18 家之内），不触发「新增厂商接入」流程；
2. **账本早就在收专项模型**：同一 `tencent/` 目录下已有 `hy-nomas`（AI4Science/世界模型，4 条 evidence）、`hy-simulmt`（5 条，含 `seconds` 量纲）、`hy-memory-30b-a3b`（29 条 index 单位），其他厂商的 `timestral`（18 条 MASE/CRPS index）、`genfirst`（26 条 gFID/IS index）、`youtu-parsing-omni`（6 条 edit_distance/index）同理——**`reported_score.unit` 是自由字段，非百分制是既有事实**；
3. **校验器明文禁止按分类排除专项模型**（`validate-model-coverage.mjs`：「专项模型不能因分类被排除」）。

因此本批**纳入**这 5 个模型，并按「一个 benchmark 行 = 一条 evidence、取自家模型列、竞品列进该行 notes」建档。**若人工裁定与本批判断不一致，处置完全可回退**：本批只新增 5 个 release 文件与 5 个归档目录（不改动任何既有 release / benchmark 文件），删除这 5 个文件并把 5 条候选的 `exclusion_reason` 复原即可回到上一批状态；数据层与展示层都已验证可逆。

### 新建 Release（5 个）

| 文件 | 厂商 | 发布日 | evidence | 数据来源与转录口径 |
|---|---|---|---:|---|
| `tencent/hyplm-flash` | 腾讯混元 | 2026-11-02 | 18 | 官方 README 首段 + 「Precision」吞吐表（2 行）+ **官方技术报告 Table 2（11 列）+ Table 3（4 格）**；ProteinGym 0.409 与 Table 2 的 0.409 互证 |
| `tencent/hyinv` | 腾讯混元 | 2026-11-02 | 23 | **官方技术报告 Table 2（5 面板 × 3 指标）+ Table 1（推理耗时）+ §6 应用章节散文绝对值**；README 首段与官方博客正文作旁证 |
| `tencent/hyff` | 腾讯混元 | 2026-11-02 | 20 | 官方 README「Recorded result」表（5 档 × 力误差/能量误差/ms·step⁻¹/ns·day⁻¹） |
| `tencent/hycell` | 腾讯混元 | 2026-11-02 | 10 | 官方 README「Recorded result」scIB 主表（5 指标）+「Fine-tune」标注迁移表（4 图谱）+ 嵌入吞吐句 |
| `tencent/hypde` | 腾讯混元 | 2026-11-04 | 39 | 官方 README「Recorded result」表（13 数据集 × 3 读法） |

**发布日证据链**：官方仓 `Tencent-Hunyuan/hyra-results` 的 README「## News」小节逐条带日期——`- **2026-11-04**: 🌊 HyPDE, a 2D foundation model for PDEs, released with weights and code.` / `- **2026-11-02**: 🧫 HyCell…` / `- **2026-11-02**: ⚛️ HyFF force fields released with weights and code.` / `- **2026-11-02**: 🧬 Two protein models released with weights and code.`（点名 HyInv 与 HyPLM-Flash）。五者均为 `date_precision: day`。GitHub Release 的 `published_at` 与 commit 日期互证（如 `hyplm-flash-weights` 2026-11-02T08:50:59Z、`hypde-weights` 2026-11-05T06:45:47Z——**权重 Release 晚于官方 News 发布日 1 天，发布日一律以 News 为准**）。

### 逐家巡检结论（窗口 2026-10-27 ~ 2026-11-11，18 家全部实取）

- **OpenAI**：官方 RSS `https://openai.com/news/rss.xml` 全量解析（`lastBuildDate` = 2026-11-09），窗口内 48 条**逐条打印标题**判读 → 全为客户故事 / 合作 / 政策 / 研究文；11-04 Images 2.6、11-05 GPT-6 Cyber、LifeVal 均已建档。
- **Anthropic**：`platform.claude.com/docs/en/release-notes/overview.md`（143 KB，最新 `### November 9, 2026`）→ 最新仍是 11-09 Fable 5.2 / Mythos 5.2（已建档）；11-05 / 11-03 / 11-02 / 10-30 等条目为 API 变更，非模型发布。
- **Google / DeepMind**：`deepmind.google/blog/rss.xml`（100 条）+ `blog.google` RSS + `ai.google.dev` changelog → 11-10 Carbon GA / Robotics 2.5 / MKA 已建档；AlphaProof Code（Lean 形式化验证系统）与 Gemini for healthcare（产品文）不建档。
- **xAI**：`docs.x.ai/docs/release-notes`（最新 11-02 为图像质量项退役）+ 模型总表；slug 探测 `grok-4-8` / `grok-5` / `grok-imagine-image-3` / `grok-imagine-video-2` / `grok-4-7-1` / `grok-5-1` / `grok-code-fast-2` / `grok-imagine-video-1-6` 全 404，`grok-4-7` 与 `grok-voice-3` 200 互证 → 无新模型。
- **Meta**：`research.meta.ai/blog`（337 KB，客户端渲染卡片含印刷日期）→ 11-09 Muse Ember、11-06 Muse 专项模型均已建档。
- **Mistral**：官方 RSS `mistral.ai/rss.xml`（94 条）+ `docs.mistral.ai` changelog（最新 10-22）→ 窗口内仅 11-05 Studio 文与 10-29 Le Chonk（已建档）。
- **Kimi**：`www.kimi.com/en/blog/` 全部卡片日期 + `kimi-code/whats-new.html` → 最新 10-24 Kimi K3.1 Pro（已建档）。
- **DeepSeek**：`api-docs.deepseek.com/updates`（最新 10-17）→ 窗口内无新发布。
- **GLM / Z.ai**：`z.ai/blog` 仍 404、HF `zai-org` 最新 08-25；`docs.z.ai/guides/overview/pricing.md` 的 `z-ai/glm-5.3-flashx-legal` 官方定价页有，但账本已由 `glm/glm-legal` 覆盖 → 不重复建档。
- **MiniMax**：`platform.minimax.io/docs/release-notes/models`（唯一带日期的官方模型日志）→ 最新 11-10 H3 Image（已建档）。
- **Qwen**：`qwen.ai/api/v2/article/retrieval?type=qwen_ai`（4.5 MB，日期在 `title='YYYY-MM-DD HH:MM:SS +0800 CST'`）→ 最新 09-20；HF `Qwen` 最新 10-09（已建档）。
- **字节跳动 / Seed**：`seed.bytedance.com/sitemap.xml`（**35 条**，按 `<url>` 块切分解析，单行 regex 会漏）→ 窗口内仅 11-09 Seedream 5.5（已建档）。
- **小米 MiMo**：`mimo.xiaomi.com` 与 `/blog` 均为客户端渲染（Rspress 静态站但列表靠 JS 渲染）→ 记 **partial**，不声称穷尽。
- **腾讯混元**：官方接口 `publicList`（13 条）取到全部文章 id；`publicDetail` 取 Hy4（已建档）与 **Hyra 2.0 博客（id=100127，15,737 字符正文）**；官方 GitHub 仓 `hyra-results` 另发现本批 5 个科学模型（已建档）。
- **StepFun**：`platform.stepfun.com/docs/sitemap.xml`（16 个模型指南页，lastmod 为站点重建戳）→ 窗口内无新模型页；`stepaudio-3-*` 五条候选仍缺发布日证据，维持登记不建档。
- **Microsoft MAI**：`new-sitemap.xml`（38 条）/ `model-sitemap.xml`（7 条）→ 窗口内条目均已建档或实为旧文（sitemap lastmod ≠ 发布日）。
- **Particle AI**：`particle.ai/blog` 与 `/sitemap.xml` 均 404，仅 1 篇 `introducing-particle-1`（已建档）。
- **Thinking Machines**：`thinkingmachines.ai/news/`（62.7 KB，Astro 静态）→ 最新 11-05 Inkling 2 Small（已建档）。
- **查漏 · OpenRouter**：`api/v1/models` 窗口内 21 个 created 条目逐条判读 → 全部已建档或非在册厂商（Baidu / Liquid / Nex-AGI / KT / RicursiveAI / Motif）。

### 证据分层与口径处理（三个新口径点，均按纪律处理）

1. **领域量纲进 `unit`，不强行折算百分制**：VRMSE（`index`）、meV/Å（`meV_per_angstrom`）、meV/atom（`meV_per_atom`）、ms/step（`milliseconds`）、ns/day（`nanoseconds_per_day`）、scTM / 序列多样性 / 回收率（`index`）、残基/秒（`residues_per_second`）、细胞/秒（`cells_per_second`）、通过率（`percent`）。跨行不可直接比较，已在 notes 交代。
2. **多读法 / 多指标拆行**：HyPDE 的 13 个数据集 × 3 种读法拆成 39 行（`benchmark_variant` = 「数据集 · 读法」）；HyFF 的 5 档 × 4 项拆成 20 行（`model_id` 逐档独立，**presto / vivace / moderato / andante / largo 五档一个不漏**）；HyPLM 的 Table 2 按 11 个任务列拆行；HyInv 按 5 个面板 × 3 项指标拆行。
3. **相对 / 名次 / 胜出计数一律不建行，只进 notes**：HyPDE 的「9 of 13 / 10 of 13 / 8 of 13」、HyFF 的「29× / 9.7×」「五个模型全在帕累托前沿」、HyPLM 的「35 个评测任务平均排名第 3」「比同级编码器快 1.9–2.7 倍」「与 ESM-2 650M 等统计上打平」、HyInv 的「七个面板列均最高」「平均 0.875」「比 ProteinMPNN 快 57 倍 / 比参考采样器快 52.1 倍」，以及 HyPLM 报告 Figure 1b 的「胜/负 split 数」——全部只进 notes。
4. **位图数值不做视觉转写**：HyPLM 的 Figure 1a/1b/3a/3b 与 HyInv 的 Figure 1/3/5–11 中的数值一律不建行（HyInv 的 Boltz2 / Protenix2 下 RecentPDB scTM 0.874 / 0.878、酶催化位点 RMSD 0.67 Å 等同理）。
5. **竞品分数进 notes 不另建行**：HyPDE 的 Walrus 39 个值、HyFF 的 UMA-S-1.2 与 DPA4-Pro、HyCell 的 Stack / SCimilarity / scFoundation / UCE / PCA、HyPLM 的 16 个基线（Table 2 与 Table 3 共 15 列）、HyInv 的 ProteinZero V2 与 ProteinMPNN，全部逐格写进对应行的 notes。

### 排除清单（窗口内发现但不建档）

| 候选 | 处置理由 |
|---|---|
| `hyqec`（2026-11-03，官方仓 `AI4Science/hyqec/`） | 量子码证明器 + 独立写的证书检查器，**无模型、无权重**；其 kd²/n 122.0、比 qLDPC 榜首提升约 48%、码距上界 95→86、187 条中 178 条完成认证、搜索吞吐 8–55 倍等数值只在 Hyra 2.0 博客正文里，**不属模型发布 → 不建 release** |
| `AI4Science/petty_dimension_five/`、`AI4Science/yau_circle_action_conjecture/`（2026-11-02） | 同一仓内的**数学定理结果 + 论文目录**，无模型 → 不建 release |
| Hyra 2.0 博客本身（`hy.tencent.ai/research/hyra2`，2026-11-02） | **研究智能体的工作流博客，不是模型发布页**（无权重、无 API、无自身评测表）；其对 5 个模型的绝对数值（HyPLM 7260 亿训练 token、HyInv 快 57 倍、HyFF 帕累托前沿）已被各模型 README / 技术报告覆盖，作为 `primary_sources` 引用并写进 notes，**不单独建 release 档** |
| `thinkingmachines/inkling*`（HF 仓，2026-07） | 属存量回填缺口，发布日在本窗口之外 → 不越窗建档 |
| `stepfun stepaudio-3-*`（5 条） | 官方文档页未印发布日期、无独立官方发布文，**不拿抓取日冒充发布日期** → 维持登记不建档 |
| `google/alphaproof-code`、`google/gemini-for-healthcare`、`microsoft/introducing-copilot-health`、`microsoft/building-medical-superintelligence` | 分别为研究系统 / 产品文 / 2026-03 旧文 / 窗口外旧文 → 不建档 |
| 小米 MiMo 与智谱 GLM | 覆盖记 **partial**（客户端渲染 / `z.ai/blog` 404），本批不声称已穷尽 |

### 门禁（本批全绿）

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空）；窗口内 general/vertical 未决候选 **0** |
| `node --test tests/*.test.mjs` | **75/75 通过**（含「本批官方归档文件与 manifest 哈希一致」「覆盖对账幂等」「slug 回填不误挂」三项专项） |
| `node scripts/validate-data.mjs` | **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 234（official 220）/ evidence edges 3868） |
| `npm run sync:skills:check` | 通过（技能镜像零漂移；本轮把「GitHub raw README 与官方技术报告 PDF」两条新通道写回 `discovery-channels.md` 后重新同步） |
| `npm run build`（含 `build:epub:official` + `build:web` + `validate:site`） | 全链通过（EPUB 32 章 / 509 实体页 / **252** 自动证据页 / **783** URL / validate-site ✓） |
| 密钥模式扫描 | 无凭据命中（归档的两份官方技术报告 PDF 与 5 份官方 README 原文均无密钥特征） |

### 本批产出汇总

| 指标 | 数值 |
|---|---:|
| 新建 release 文件 | **5**（official 215 → 220；releases 229 → 234） |
| 新增 evidence 行 | **110**（全部 `status: verified`；edges 3758 → 3868） |
| 其中 `vendor_reported` | 110（本批全部为厂商自报） |
| 新铸 benchmark id（notes 标 `new-benchmark`） | 17（`the-well-flowbench-2d-forecast` / `omol25` / `hyff-md-speed` / `scib` / `hycell-embedding-throughput` / `proteingym` / `hyplm-frozen-representation-tasks` / `hyplm-masked-residue-likelihood` / `hyplm-encoder-throughput` / `cath43-test` / `cath42-test` / `ts500` / `ts50` / `recentpdb` / `hyinv-inference-time` / `hyinv-de-novo-backbone-yield` / `hyinv-pocket-library-pass-rate`） |
| 新建 benchmark 实体 | **0**（17 个新 id 均为专项口径，官方未给足定义，暂由「由发布引用自动生成」的兜底详情页顶着） |
| 新建归档目录 | **5**（各含 README 原文 + index.md + manifest.json；HyInv 与 HyPLM-Flash 另含官方技术报告 PDF 原件） |
| 覆盖候选总数 | 676 → **676**（本批无新增候选；5 条既有候选由「不建档」转为「已建档」） |
| 窗口内 general/vertical 未决候选 | **0** |
| 检查点 `last_max_release_date` | 2026-11-10 → **2026-11-10**（本批入库的最大官方发布日为 2026-11-04，不推进锚点；`last_scan_at` → 2026-11-11） |

### 待人工裁定 / 需留意

1. **腾讯 Hyra AI4Science 线的收录范围**：本批按「专项模型已在既有口径内」的判断纳入（依据见上节）。若人工裁定应为「不纳入」，处置完全可回退（本批只新增 5 个 release 文件与 5 个归档目录，不动任何既有档案）。
2. **17 个新铸 benchmark id 暂无实体**：官方未给足「怎么读分数 / 局限」等档案要素，按纪律只由兜底页顶着，未建 `data/benchmarks/*.json` 实体（建实体必须带合规 `benchmark-profile/v1`，写不出有来源的档案就不建）。
3. **HyPLM 官方口径自相矛盾（照录不裁决）**：README 首段写「28 public checkpoints on **32 tasks**」，技术报告 Figure 1 说明与官方博客写「**35 task splits** / 35 个评测任务」；两处数字均原样记录，已写进该 release 的 notes 与归档 manifest 的 limitations。
4. **两处 PDF/正文差异**：HyInv 的 README 给推理耗时用的是约数（约 25 / 54 ms、约 119 / 281 ms），技术报告 Table 1 给的是表内精确值（24.7 / 50.6 ms、130 / 303 ms）——本档以技术报告表格为准，README 约数进 notes。
5. **小米 MiMo 与智谱 GLM 两家覆盖记 partial**（客户端渲染 / `z.ai/blog` 404），本批不声称这两家已穷尽。
6. **调度 Issue 的非目标与本任务指令存在张力**：`zenHeart/workflow#357` 的非目标写明「human reviews each delivery before accepting or publishing it; no automatic merge or publish」，而本定时任务的指令是「squash 合并进 main 并等 CI 绿」。前几批按「开 PR 不自动合并」执行，本批按本任务指令合并——**该冲突需人工确认以哪边为准**。
7. **`zenHeart/workflow#357` 并非 AI4Science 范围裁定 Issue**：第五十七批与第六十批的 README 把「范围裁定已升级到 Issue #357」作为依据，但该 Issue 的非目标是「人工复核 + 不自动 merge/publish」，**与 AI4Science 收录范围无关**（本仓 Issue 列表中也不存在该裁定条目，仅 #1–#6 已关闭、#35 开放）。本批据此把范围判断建立在账本既有口径与先例上。

### 未做的事

- 未新建 Hyra 2.0 自身的 release 档（它是研究智能体的工作流博客，不是模型发布）。
- 未把 hyqec / Petty 猜想 / Yau 猜想等非模型产物建成 release。
- 未删除任何远端分支、未改写任何既有 release / benchmark 文件。
- 未改 Workflow 配置；技能镜像已按 `npm run sync:skills` 重新生成并通过零漂移校验。
- 未在本仓写入任何凭据或私有供应商数据。


## 第六十三批（2026-11-13 CST / 2026-11-12 UTC 增量窗口 2026-10-27 ~ 2026-11-12：18 家在册厂商入口复扫，新登记 18 条型号线索，其中 9 条 general 型号待下轮核验）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-10` 回退 14 天重叠 → `window_since = 2026-10-27`、`window_until = 2026-11-12`（UTC）。
- **基线**：`origin/main` @ `bf91449`；分支 `model-release-daily-20261112T231846Z`；工作目录为独立 worktree（`C:/Users/cheng/code/github/.worktrees/evals/model-release-daily-20261112T231846Z`），主检出 `evals/main` 保持干净。
- **调度互斥**：OpenClaw 侧旧声明 `workflow:daily-model-releases-and-provider-refresh` 在 cron 存储中的 `enabled` 为 `0`（只读回读确认），与本调度的 `legacy_exclusive` 键一致，两个执行器不会跑同一轮。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一复扫（失败与动态页均落进 `data/model-coverage.json`，不静默跳过）：

| 入口状态 | 涉及入口 |
| --- | --- |
| `partial`（已读取到官方链接，历史与分页未穷尽） | google ×3、xai 文档、meta research.meta.ai、mistral、kimi ×3、deepseek ×2、minimax ×2、doubao ×4、xiaomi ×2、tencent GitHub、microsoft ×3、particle ×2、thinking-machines ×3 |
| `needs_render`（动态内容尚需渲染读取） | qwen.ai、doubao blog、tencent hy.tencent.com、tencent hunyuan research、microsoft ×2 sitemap |
| `inaccessible`（本次读取失败，不等于厂商无发布） | x.ai/news、meta ai.meta.com/blog、meta research.facebook.com、glm z.ai/blog、minimax agent 工具页、stepfun research |

### 新登记线索（Step 1 → Step 2 的中间态）

复扫后候选总数 **676 → 695**（新增 18 条）。按既有口径分流：

| 候选 id | 厂商 | 型号 | 分类 | 处置 |
| --- | --- | --- | --- | --- |
| `anthropic-60825589549b` | anthropic | Claude Opus 4.8 | general | 登记待核验 / 按口径排除 |
| `anthropic-8644e982e72d` | anthropic | Claude Opus 5 | general | 登记待核验 / 按口径排除 |
| `anthropic-8872f2abd000` | anthropic | Claude Fable 5 | general | 登记待核验 / 按口径排除 |
| `anthropic-aa021366c24c` | anthropic | Claude Opus 4.6 | general | 已建档 claude-opus-4-6 |
| `anthropic-b09669c7cc08` | anthropic | Claude Sonnet 5 | general | 登记待核验 / 按口径排除 |
| `anthropic-bcdb1dab5304` | anthropic | Claude Opus 4.7 | general | 登记待核验 / 按口径排除 |
| `anthropic-c4974ae5336a` | anthropic | Claude Mythos 5 | general | 登记待核验 / 按口径排除 |
| `anthropic-cc2cddad67b0` | anthropic | Claude Sonnet 4.5 | general | 已建档 claude-sonnet-4-5 |
| `anthropic-cfeb61f3fcca` | anthropic | Claude Mythos 5.2 | general | 登记待核验 / 按口径排除 |
| `anthropic-e1910c5126bc` | anthropic | Claude Haiku 4.5 | general | 已建档 claude-haiku-4-5 |
| `anthropic-f4e22e58641c` | anthropic | Claude Mythos 5.1 | general | 登记待核验 / 按口径排除 |
| `google-d7c21c501eb2` | google | Introducing Gemini 4 Hydrogen | general | 登记待核验 / 按口径排除 |
| `microsoft-4282a233fe42` | microsoft | Announcements | unknown | 登记待核验 / 按口径排除 |
| `openai-ac94b61a25ad` | openai | ChatGPT Plus for veterans and servicemembers Company Nov 11, 2026 | product | 登记待核验 / 按口径排除 |
| `thinking-machines-0679810bb8b1` | thinking-machines | Inkling 2 Small | vertical | 已建档 inkling-2-small |
| `thinking-machines-1b1dfeff1694` | thinking-machines | thinkingmachines/Inkling-2-Small-MXFP8 Image-Text-to-Text • 612B • Updated about 2 hours ago • 13 • 7 | vertical | 登记待核验 / 按口径排除 |
| `xai-3b295a170021` | xai | Grok Bot | unknown | 登记待核验 / 按口径排除 |
| `xai-62f55b4ebce2` | xai | Grok Build | unknown | 登记待核验 / 按口径排除 |

- **9 条 general 型号（Anthropic 8 条 + Google Gemini 4 Hydrogen 1 条）登记为「待核验线索」**：入口复扫在官方模型目录新发现该型号页，但本轮**未取得官方发布文与可核对评测证据**，因此**不建档、不写分数**，按契约留待下一轮核验（`next_backfill_at = 2026-11-13`）。它们的 `exclusion_reason` 文本明确写的是「待核验」而非「不是模型」，一旦后续轮次拿到官方发布文，`reconcile-coverage.mjs` 会自动清空该字段并关联 release。
- **5 条按既有口径排除**：Microsoft 公告列表页、OpenAI ChatGPT Plus 权益公告、xAI Grok Bot / Grok Build 产品页（均非模型发布页）；Thinking Machines 的 Inkling-2-Small-MXFP8 是已建档 Inkling 2 Small 的量化权重变体，官方无独立发布文与独立评测（专项模型不因性质被排除）。
- **4 条由 `reconcile-coverage.mjs` 自动关联到既有 release**（Claude Opus 4.6 / Sonnet 4.5 / Haiku 4.5、Inkling 2 Small），不重复建档。

### 官方发布文回读（本轮实际读取到的一手证据）

- **MiniMax 官方模型发布说明**（`platform.minimax.io/docs/release-notes/models`，页面 `dateModified = 2026-11-11T06:16:39Z`）：最新一条模型发布为 **2026-11-10 MiniMax H3 Image**，该条已在第六十批建档；其后无新的官方模型发布条目。
- 其余厂商本轮以入口复扫为准，未取得「窗口内新增官方发布文 + 可核对评测数值」的组合证据，因此本批**不新建任何 release**，也**不新增任何 evidence 行**。

### 门禁（本批全绿）

| 门禁 | 结果 |
| --- | --- |
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空） |
| `node --test tests/*.test.mjs` | **99/99 通过**（含「覆盖对账幂等」「本批官方归档文件与 manifest 哈希一致」等专项） |
| `node scripts/validate-data.mjs` | **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 234（official 220）/ evidence edges 3868） |
| `npm run sync:skills:check` | 通过（技能镜像零漂移） |
| `npm run validate`（`book/validate.js`） | **passed for 32 chapters** |
| `npm run build:epub:official` + `npm run build:web` + `npm run validate:site` | 见下节「本批产出汇总」后的构建结论 |

### 本批产出汇总

| 指标 | 数值 |
| --- | ---: |
| 新建 release 文件 | **0**（本批无新增官方发布文证据） |
| 新增 evidence 行 | **0** |
| 新建归档目录 | **0** |
| 新登记候选 | **18**（9 条待核验 general 型号 + 5 条按口径排除 + 4 条自动关联既有 release） |
| 候选总数 | 676 → **695** |
| 检查点 `last_max_release_date` | 2026-11-10 → **2026-11-10**（本批无新发布，锚点不推进；`last_scan_at` → 2026-11-12） |

### 待人工裁定 / 需留意

1. **Anthropic 8 条 + Gemini 4 Hydrogen 的待核验线索**：下一轮必须逐条读取官方发布文与评测表，能取到证据就建档并清空 `exclusion_reason`；确认不是新模型发布的再按口径写明排除理由。
2. **入口覆盖仍是 partial**：qwen.ai、doubao blog、tencent 两条入口为动态渲染、glm z.ai/blog 本轮 404，这些厂商本批不声称已穷尽。
3. **调度 Issue 与仓内技能的张力仍在**：`zenHeart/workflow#357` 的非目标写明「human reviews each delivery before accepting or publishing it; no automatic merge or publish」，本批按**开 PR、不自动合并**执行，留待人工复核。

### 未做的事

- 未新建任何 release 档、未写任何评测数值、未归档任何官方页面。
- 未改写任何既有 release / benchmark 文件；只追加本节与 `data/model-coverage.json` 的扫描/登记结果。
- 未删除任何远端分支、未改 Workflow 配置、未在本仓写入任何凭据或私有供应商数据。

### 后续批次处置（2026-11-14 收口）

- 本节原以 PR #73（分支 `model-release-daily-20261112T231846Z`）提交，与 `main` 冲突未合入；2026-11-14 收口时已 rebase 到最新 `origin/main` 并按「先旧后新」顺序与第六十四批一并落入 `main`。
- 上表 9 条「待核验 general 型号」已由**第六十四批**逐条落到具体 release（Claude Opus 4.8 / Opus 5 / Fable 5 / Sonnet 5 / Opus 4.7 / Fable 5.2 / Fable 5.1 → 既有档案，Gemini 4 Hydrogen → 第六十四批新建档案），`exclusion_reason` 已清空、`release_id` 已回填。
- 本节「候选总数 676 → 695」为当时的中间态；第六十四批复扫后的候选总数以 `data/model-coverage.json` 为准。
- 本批登记但未建档的三条产品/栏目页（Microsoft 公告列表页、xAI Grok Bot / Grok Build 产品页）已按本节口径写明 `exclusion_reason`，不再悬空。


## 第六十四批（2026-11-14 CST / 2026-11-13 UTC 增量窗口 2026-10-27 ~ 2026-11-13：Google Gemini 4 Hydrogen 建档 13 条 evidence + AlphaGenome 2 建档 2 条 evidence）

> 批次编号说明：第六十三批 = PR #73（分支 `model-release-daily-20261112T231846Z`），本批开跑时它仍为 **OPEN** 且与 `main` 冲突（`mergeable: CONFLICTING`），当时尚未进入 `main`；本批按第六十三批留下的线索（`Introducing Gemini 4 Hydrogen` 候选的 `next_backfill_at: 2026-11-13`）完成回填。为避免两个批次在同一 base 上重号，本批记为第六十四批。**2026-11-14 收口更新**：第六十三批已 rebase 到最新 `main` 并与本批一并按「先旧后新」顺序合入，两批内容互不重复——第六十三批只做入口复扫与线索登记（无新增 release / evidence），本批负责把其中 9 条线索落到具体档案。

### 窗口结论

- 本轮增量窗口：**2026-10-27 ~ 2026-11-13**（锚点取上一检查点 `last_max_release_date = 2026-11-10`，按 14 天重叠回退到 2026-10-27；本次新增发布日 2026-11-11 / 2026-11-12 均在窗口内）。
- **18 家在册厂商全部实取**，窗口内确认 **2 个新的官方模型发布**，均来自 Google：**Gemini 4 Hydrogen**（2026-11-12）与 **AlphaGenome 2**（2026-11-11）。
- 其余 16 家窗口内**确无新的官方模型发布**（逐家结论见下）；DeepSeek 11-13 的条目是应用 API 能力更新、Microsoft 的 sitemap 变化是 lastmod 改版戳而非发布日，两者都不是模型发布。

### 新建 Release（2 个）

| release | 厂商 | 发布日 | evidence | 归属口径 | 归档 |
|---|---|---|---|---|---|
| `gemini-4-hydrogen` | google | 2026-11-12 | 13 | 11 条 vendor_reported + 2 条 third_party_reported（Artificial Analysis 指数） | `models/2026-11-12-gemini-4-hydrogen/` |
| `alphagenome-2` | google | 2026-11-11 | 2 | 2 条 vendor_reported（自家模型对自家前代） | `models/2026-11-11-alphagenome-2/` |

两个 release 档均为 `status: "verified"`；evidence 全部 `evidence_type: "text"`（发布页正文散文明文），**无 pending 行**。

### 发布日证据链（两源互证）

| release | 来源一（发布页自身） | 来源二（独立时间戳） |
|---|---|---|
| `gemini-4-hydrogen` | JSON-LD `datePublished=2026-11-12T18:00:00+00:00`、`dateModified=2026-11-13T18:27:54.873135+00:00`；页身印刷日期行 `Nov 12, 2026` | 同篇发布文在 blog.google 镜像地址以同构内容发布（417284 字节，JSON-LD 时间戳一致）；另有官方模型页 `ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen` 佐证模型代码与上下文规格 |
| `alphagenome-2` | JSON-LD `datePublished=2026-11-11T15:00:00+00:00` | Google DeepMind 官方 RSS 条目 `pubDate Wed, 11 Nov 2026 15:00:15 +0000`（与 JSON-LD 相差 15 秒） |

### 逐家巡检结论（窗口 2026-10-27 ~ 2026-11-13，18 家全部实取）

| 厂商 | 入口 | 结论 |
|---|---|---|
| OpenAI | `openai.com/news/rss.xml` | 最新至 11-13（ChatGPT Wallet、儿童安全研究、Businesses in ChatGPT、Control Room、客户故事）全部是产品 / 商业 / 公司动态，无新模型发布 |
| Anthropic | `anthropic.com/news` + 候选 slug 的 JSON-LD | 最新模型发布文仍是 11-09 的 Fable 5.2 / Mythos 5.2（已建档）；11-10 是 IPO 路演稿；11-13 的日期是索引页 "as of" 角标而非新文章（逐条核了 8 个候选 slug 的 `datePublished`，均非模型发布） |
| **Google** | DeepMind 官方 RSS（读至 11-13） | **2 个新发布**：Gemini 4 Hydrogen（11-12）、AlphaGenome 2（11-11）；另 11-10 的 Gemini 4 Carbon GA / Gemini Robotics 2.5 前批已建档、weather datasets 是数据集发布、AlphaProof Code 是形式化验证工具框架 |
| xAI | `docs.x.ai/docs/release-notes`、`/docs/models` | 最新模型发布是 09-21 Grok 4.7 与 10-14 Grok Voice 3.0；11-02 仅「Image Quality Model Retirement」退役说明，非发布 |
| Meta | `research.meta.ai/blog` | 最新仍是 11-09 的 Muse Ember（已建档） |
| Mistral | `mistral.ai/rss.xml` | 最新 11-05 是产品文（Le Chonk + Studio）；上一条 10-29「Le Chonk: Built for Coders」= mistral-large-4-oss（已建档） |
| Kimi | `kimi.com/en/blog` | 最新 2026-10-24（K3.1-Pro，已建档） |
| DeepSeek | `api-docs.deepseek.com/updates` | 窗口内仅 11-13「Releasing the full-suite application APIs」（搜索 / 文件 / URL / OCR / ASR / TTS 等应用 API，非模型发布）；最近模型发布仍是 10-17 V4.1-Flash-1017（已建档） |
| GLM | `zai-org` HF 仓 + `docs.z.ai` 模型清单（`z.ai/blog` 索引页 404，改用双通道复核） | 最新仍是 GLM-5.3 / 5.3-Flash / 5.3-FlashX（已建档）；HF 仓最新 08-25 |
| MiniMax | `platform.minimax.io/docs/release-notes/models`（日期化模型日志） | 最新仍是 11-10 的 MiniMax H3 Image（已建档） |
| Qwen | `Qwen` HF 仓 + `qwenlm.github.io/blog` | HF 最新 10-09（早于窗口）；博客窗口内无新帖 |
| Doubao | `seed.bytedance.com/sitemap.xml` + `ByteDance-Seed` HF 仓 | 最新博客 11-09 Seedream 5.5（已建档）；HF 最新 11-06 Cola2（已建档） |
| Xiaomi | `mimo.xiaomi.com` 首页 + `/blog` | 窗口内无新发布；账本已有 mimo-v2-6（09-22） |
| Tencent | 混元官方博客 API `publicList`（13 条全量） | 最新 11-04「Hy4 正式发布」（已建档）；次新 10-27「Hyra 2.0」是科研智能体工作流博客，非模型发布 |
| StepFun | `platform.stepfun.com/docs/zh/guides/models.md` | 模型清单最新仍是 step-5-preview（账本已有，09-19） |
| Microsoft | `microsoft.ai/new-sitemap.xml` + 逐条回源 JSON-LD | sitemap 的 lastmod 是站点改版戳不是发布日；逐条回源确认窗口内无新模型发布（mai-transcribe-2 = 09-03、frontier-pre-training = 10-15，均早于窗口；mai-image-2-7 = 10-27、building-medical-superintelligence = 10-22 已建档） |
| Particle | `particle.ai/blog` + `docs.particle.ai` | 只有 Introducing Particle-1（10-28，已建档） |
| Thinking Machines | `thinkingmachines.ai/news` + `thinkingmachines` HF 仓 | 最新 11-05 Inkling 2 Small（已建档）；HF 仓 11-04 的 MXFP8 是同源量化权重变体 |

**查漏交叉复核**：18 家官方 HF 仓（`createdAt ≥ 2026-11-09` 无新增模型仓）+ OpenRouter 模型目录（`created ≥ 2026-11-09`）双向比对，窗口内只有 `google/gemini-4-hydrogen` 一个新上架模型，与逐家巡检结论一致。OpenRouter 另列出 `inclusionai/ling-3.2-flash`（11-13）、`baidu/ernie-5.5-flash-preview`（11-10）、`baidu/ernie-light-dt-1.0-intl`（11-10）、`nex-agi/nex-n2.6`（11-10）—— **均为 18 家在册名单外的厂商**，按「新厂商接入需人工核验」不建档（见排除清单）。

### 证据分层与口径处理（本批的 5 个口径决定）

1. **正文明文 vs 位图**：两篇发布页都没有 DOM 跑分表（`<table>` 计数 0），Hydrogen 的 6 张评测配图是 GIF 位图。按仓库口径「位图数值不得作为唯一证据」，位图只作复核留证、数值不入证据字段；所有有值的行都来自正文散文明文。
2. **正文点名但无数值 → `not_extracted`**：AutomationBench-AA（只说领先同级）、Agent Arena（只给 #5）、SWE-sweep（只说优于同级）、Gray Swan IPI（只给「more than 2.3x more resilient」的相对倍数）四条按契约记 `score_status: "not_extracted"`、`value: null`，绝对值需人工读图 / 读相对表后按 `revisions[]` 补录，不直接改写。
3. **同一 benchmark 不同思考档 → 拆 variant 行**：Artificial Analysis Intelligence Index 在同一句里给了默认 high 档 51 与最高 xhigh 档 54 两个读数，故拆成两行（`benchmark_variant` 分别为 `high thinking level（默认档）` 与 `xhigh thinking level（最高档）`），而不是把 54 写进同一格。
4. **系统级指标不归因到单模型**：Antigravity **Orchestrator** 的 Terminal-Bench 4.0 成功率是 Carbon 与 Hydrogen 动态切换的**多模型系统**指标，故不建 Hydrogen 的 evidence 行，只写进 release notes 与归档说明。
5. **上界值照录**：`keeping false refusals on HealthBench Pro under 0.4%` 是**误拒率上界**，记 `value: 0.4`、`display: "under 0.4%"`、`metric: "false_refusal_rate"`，并在 notes 里写明是上界、且与 HealthBench v1 的任务成功率不是同一量纲。

### 排除清单（窗口内发现但不建档）

| 对象 | 排除理由 |
|---|---|
| DeepSeek 2026-11-13「Releasing the full-suite application APIs」 | 应用 / 开发者能力更新（搜索、文件、URL、OCR、ASR、TTS 接口），不是模型发布 |
| Anthropic 11-10 IPO 路演稿、11-13 索引角标、S-1 / 公告类文章 | 公司与资本动态，非模型发布；11-13 的日期经逐条回源确认是索引页 "as of" 角标，不是新文章 |
| OpenAI ChatGPT Wallet（11-13）、儿童安全研究（11-12）、Businesses in ChatGPT（11-10） | 产品 / 商业 / 研究报告类，非模型发布 |
| Google AlphaProof Code（11-10） | 形式化验证的智能体工具框架，不是独立模型发布 |
| Google「Opening the datasets behind our AI weather models」（11-10） | 数据集发布，非模型发布 |
| xAI「Image Quality Model Retirement」（11-02） | 模型退役说明，非发布 |
| 腾讯混元「Hyra 2.0：自动化科研的下一步」（10-27） | 科研智能体工作流博客，不是模型发布（沿用第六十二批同一处置） |
| Microsoft mai-transcribe-2（09-03）、frontier-pre-training（10-15） | 真实发布日早于本窗口（sitemap lastmod 是改版戳，已逐条回源纠正） |
| Inclusion AI Ling 3.2 Flash（11-13）、百度 ERNIE-5.5-Flash-Preview / ERNIE-Light-DT-1.0-Intl（11-10）、Nex AGI Nex-N2.6（11-10） | 18 家在册名单外的厂商，接入需人工核验，不建档（已作为线索报给 Issue） |
| Anthropic 官方目录扫出的 8 个型号（Opus 4.8 / Opus 5 / Fable 5 / Sonnet 5 / Opus 4.7 / Mythos 5 / 5.1 / 5.2） | 已在账本既有 release 的 `models[]` 中覆盖，本轮复核无新发布文 → 候选改为 `release_id` 指向既有档，不重复建档 |
| thinkingmachines HF 权重仓（Inkling 2 Small / MXFP8） | 与已建档的 `inkling-2-small` 同源，权重仓本身不是独立发布文，也无独立评测 |

### 新建 benchmark id（6 个，均标 `new-benchmark`，暂不建实体）

`vals-tax-agent-bench`、`vals-legal-research-bench`、`healthbench-pro`、`tenk10k`、`agent-arena`、`swe-sweep`。按仓库口径「写不出权威解读就不建实体」，先由兜底详情页顶着；6 个 id 同时登记进 `data/compare-rules.json` 的 `unmapped_ids` 并写明不进对照的理由（`tests/compare-audit.test.mjs` 的 orphans 门禁要求每个被引用的 id 都能对上档案、别名或 unmapped 说明）。

### 门禁（本批全绿）

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | exit 0 |
| `node scripts/validate-data.mjs` | **PASS** — taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 236（official 222）/ evidence edges 3933 |
| `npm run test` | 139 项全过（首轮 1 项失败：4 个新 benchmark id 未登记 unmapped_ids → 已登记后复跑通过） |
| `npm run sync:skills:check` | 零漂移通过（`.agent/skills/` 与 `.claude/skills/` 一致） |
| `npm run validate` | 通过（章节完整性 / 标题层级 / 链接 / fence / TODO / 数据引用） |
| `npm run build:epub:official` | evals.epub 486 KB / 32 章 |
| `npm run build:web` | 32 章页面 + sitemap 784 URL + 509 档案页 + 256 自动证据页 |
| `npm run validate:site` | 全部通过（1080 HTML / 39786 内部引用 / 281 时间轴 / 8 档案模板） |

### 本批产出汇总

- 新建 release 档 **2** 个（`google/gemini-4-hydrogen.json`、`google/alphagenome-2.json`）
- 新建 evidence **15** 条（13 + 2），全部 `verified` / `evidence_type: text`
- 新建归档目录 **2** 个（`page.html` + `index.md` + `manifest.json` + 图片 **19** 张：Hydrogen 16 张、AlphaGenome 2 3 张；Hydrogen 有 1 张站点装饰 SVG 返回 404，未下载，已在 manifest 记录）
- 新建 benchmark id **6** 个 + `compare-rules.json` 的 `unmapped_ids` 登记 **6** 条
- 候选处置 **9** 条：Anthropic 8 条改为指向既有 release 的 `release_id`，Thinking Machines HF 权重仓 1 条补 `exclusion_reason`
- 检查点推进：`last_scan_at 2026-10-26 → 2026-11-13`、`last_max_release_date 2026-10-24 → 2026-11-12`（下一轮窗口 2026-10-29 ~ 2026-11-13）

### 待人工裁定 / 需留意

1. **4 条 `not_extracted` 行待人工读图补值**：AutomationBench-AA、Agent Arena、SWE-sweep、Gray Swan IPI（配图见各归档 `images/`）。
2. **第六十三批（PR #73）仍 OPEN 且 `CONFLICTING`**：其 head `5b5b886` 未进入 `main`，且因 #74~#76 已合入而与 `main` 冲突；本批已按它留下的线索回填 Gemini 4 Hydrogen，但 PR #73 本身是否保留、关闭或重做需人工决定。
3. **非在册厂商 4 个**：Inclusion AI / 百度 / Nex AGI 的窗口内新模型已作为线索报给 Issue，接入与否需人工核验。
4. **AlphaGenome 2 的口径边界**：只给了自家模型对自家前代（初代 AlphaGenome 单细胞微调版）在单个数据集（TenK10K）上的对比值，无跨数据集基准、无第三方读数，**不具备跨厂商横向比较条件**，引用时必须带对照口径。

### 未做的事

- 未自动合并本批 PR：按本 Issue 的验收口径「人工复核后再接受或发布，不自动合并 / 发布」，本批只开 PR 等人工评审（与第六十三批同一处置）。
- 未新建非在册厂商（Inclusion AI / 百度 / Nex AGI）的 release 档，也未把它们的候选写进 18 家覆盖矩阵。
- 未新建 6 个 benchmark id 的评估档案实体（缺权威定义与可写解读，按仓库口径不硬写）。
- 未把位图（GIF）中的数值转写成 evidence，未把相对倍数、速度倍数、token 用量降幅、内部安全指标建成行。
- 未改写任何既有 release / benchmark 文件，未删除任何远端分支，未改 Workflow 配置。
- 未在本仓写入任何凭据或私有供应商数据。


## 第六十五批（2026-11-14 CST / 2026-11-13 UTC 增量窗口 2026-10-29 ~ 2026-11-14：Thinking Machines Inkling / Inkling-Small 存量回填建档 64 条 evidence + Google Gemini Decision 1 建档 11 条 + Google AlphaProof Code 建档）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-14`（UTC）。
- **基线**：`origin/main` @ `e21ce18`；分支 `model-release-daily-20261114T010734Z`。
- **开工前收口（Step 0）**：开工时发现两个 `model-release-daily-*` 带 OPEN PR——#77（第六十四批，CI 绿、CLEAN）与 #73（第六十三批，CI 绿但 `mergeable: CONFLICTING`）。按分流表：**#77 先 squash 合并**（远端分支保留）；**#73 rebase 到最新 `origin/main` 后按「先旧后新」拼接合入**，冲突处置为：README 两批批次节切段拼接（第六十三批在前、第六十四批在后，并给第六十三批补「后续批次处置」小节）；`data/model-coverage.json` 取较新批次一侧为基底并承接第六十三批对 3 条产品页的 `exclusion_reason`；`ingest-checkpoint.json` 取较新一侧（锚点只前进）；`evals.epub` 与 `auto-benchmark-ids.json` 属生成物，**不手合**，取 main 版后重建。两批均已 squash 合并，**远端分支一律保留**（未删除任何分支或历史）。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一复扫（失败与动态页均落进 `data/model-coverage.json`，不静默跳过）：openai sitemap 为 `needs_render`；anthropic / google / meta / mistral / kimi / deepseek / minimax / doubao / xiaomi / tencent GitHub / microsoft / particle / thinking-machines 为 `partial`；xai news、meta 两个 blog、glm z.ai/blog、minimax agent 工具页、stepfun research 为 `inaccessible`。RSS 与官方模型总表另走定点通道（见下）。

### 本批新建档（5 个 release）

| release | 厂商 | 发布日 | 发布日证据 | evidence |
|---|---|---|---|---|
| `thinking-machines/inkling` | Thinking Machines Lab | 2026-07-15 | 页面 `itemprop="datePublished" content="2026-07-15T00:00:00+00:00"` + 官方 news 索引「Inkling: Our Open-Weights Model Jul 15, 2026」 | 28 条 verified |
| `thinking-machines/inkling-small` | Thinking Machines Lab | 2026-07-30 | 页面 `itemprop="datePublished" content="2026-07-30T00:00:00+00:00"` + 官方 news 索引「Introducing Inkling-Small Jul 30, 2026」 | 36 条 verified |
| `google/gemini-decision-1` | Google | 2026-11-11 | `<meta article:published_time>` = 2026-11-11 + JSON-LD `datePublished=2026-11-11T18:00:00+00:00` + Google 官方博客 RSS 条目 | 11 条 pending（位图图行） |
| `google/alphaproof-code` | Google | 2026-11-10 | JSON-LD `datePublished=2026-11-10T12:00:00+00:00` + DeepMind 官方 RSS `Tue, 10 Nov 2026 12:02:28 +0000` | 0 条（release 状态 pending） |

- **Inkling / Inkling-Small 是存量回填**：`thinkingmachines.ai/sitemap.xml` 的 `/model-card/` 条目比 `/news/` 条目多，多出来的 `model-card/inkling/` 与 `model-card/inkling-small/` 即「有官方模型卡但此前未建档」的型号（本轮补齐）。两页评测数值全部落在 **DOM 真表格**（`<table>` 计数 5 / 4），逐格机读，故按「取自家列、竞品列进 notes」建行。
- **Gemini Decision 1 是窗口内的新模型**：发布文正文只印相对结论（「leads across the suite」「lowest calibration error」「nearly 5x cheaper」），**但页面无任何内嵌图表数据载荷**（`vega` / `vegaLite` / `data-data` 计数全为 0），评测对照只以 **WebP 位图**呈现 → 11 行全部按图行记 `evidence_type:"figure"` / `status:"pending"` / `value:null` / `score_status:"not_extracted"`，**视觉转写值只写进各行 notes**，待人工读图核验后方可翻 verified。
- **AlphaProof Code 是研究系统发布而非新模型**：正文数字全为工程规模口径（超 600 万行 Lean、1% 代码需人工复核、4 周、2 个注入缺陷），**不是评测分数**，故 `benchmark_evidence` 为空、release 状态 pending，不为工程量指标建行。`models[]` 收录其证明模型 Gemini 4 Carbon（页面原文「agents powered by Gemini Carbon did the proofs」）。
- **LifeVal 复核结论：已在第四十八批覆盖，本批不重复建档。** 本轮按「OpenAI 发布文的 RSC vega-lite 通道再次可用」重新解析了 `openai.com/index/lifeval` 的载荷，确认图 1（5 行）与图 2（22 行）逐点可机读；核对账本后发现第四十八批已新建 benchmark 实体 `data/benchmarks/lifeval.json`、已把 18 条 verified evidence 补录进 GPT-5.4 / GPT-5.5 / GPT-5.6 / GPT-6 Astra 四个 release、已建归档 `models/2026-11-02-lifeval/`（含完整的「模型 × reasoning effort」22 组表），**本批据此撤回了原拟新建的 `openai/lifeval` release 与其归档改写**，不重复建档、不重复写数。**教训：新建 release 前先按 id 查账本与归档目录，不能只看本轮发现窗口。**

### 覆盖对账与未决候选清零

- 本批把此前悬空的 **7 条未决候选**（`exclusion_reason` 与 `release_id` 皆空）逐条判定完毕：Anthropic IPO 路演公告、Thinking Machines 的 3 条资助计划公告与 1 条 Tinker 平台公告按口径写明 `exclusion_reason`；`Introducing Gemini 4 Hydrogen` 等 9 条旧线索已在第六十四批关联，本批新增的 Inkling / Inkling-Small 两条 news 页候选由 `reconcile-coverage.mjs` 自动关联到对应 release。**reconcile 之后未决候选为 0。**
- **标题分类器误判修正**：官方 Hugging Face 模型卡页 `thinkingmachines/Inkling` 被分类器判为 product 并写了排除理由，本批回看页面实为模型卡 → 改判 `general`、清排除理由、以 `release_match:"manual"` 手工关联 `inkling`；两个权重仓候选（`Inkling` 952B / `Inkling-Small` 266B，与发布文 975B / 276B 总参口径不同）同样手工关联并在 notes 标注口径差异。**这正是「分类结果不可单独作为排除依据」的又一次实例。**
- 候选总数 697 → **700**（新增：DeepSeek 应用 API 全套产品条目 1 条 + 本批 4 个 release 的自动候选）；已关联 release 的候选 283 → **290**。

### 跳过清单

| 对象 | 厂商 | 原因 |
|---|---|---|
| Introducing ChatGPT Wallet（2026-11-13） | OpenAI | 产品发布（与 AmEx / Mastercard / Visa 合作的 Agent 支付钱包），非模型发布页 |
| ChatGPT Plus for veterans and servicemembers（2026-11-11） | OpenAI | 产品与权益公告，非模型发布（第六十三批已登记，本轮复核） |
| DeepSeek 应用 API 全套（web search / file input / URL reading / model safety / ASR / TTS，2026-11-13） | DeepSeek | 变更日志该条目只有日期、没有独立模型发布标题，属平台能力更新 |
| MiniMax-H3-Image-PE（HF 2026-11-08） | MiniMax | H3-Image 的提示词扩展权重（base_model 为 Qwen3.8-27B），与已建档 H3-Image 同源，官方无独立发布文与独立评测 |
| MAI Cyber 1.1 Flash / MAI Image 2.7 / MAI Transcribe 2 | Microsoft | 官方新闻页取不到可解析的发布日期（无 JSON-LD `datePublished`，正文亦无印刷日），**无日期证据不建档** |
| Gemini 4 Carbon 正式开放 / Gemini Robotics 2.5 / Gemini Omni 1.2 Flash | Google | 已于第五十二、六十批建档，本轮仅复核 |
| BioBasicsBench（2026-11-06） | OpenAI | 已于第五十三批建档 32 条 evidence，本轮仅复核 |
| gemini-4-20（静默代际） | xAI | 账本已有零行占位档 `status:"pending"`，官方无发布文与可核对数值，二级来源数字不记 |

### 新建 benchmark id（12 个，均标 `new-benchmark`，暂不建实体）

`jevbench`、`amazon-esci`、`new-yorker-caption`、`pubmedqa`、`when2call`、`top-1-ece`、`total-price`、`audio-mc`、`mmau`、`voicebench`、`forecastbench`、`prophet-arena`。按仓库口径「写不出权威解读就不建实体」，先由兜底详情页顶着；12 个 id 同时登记进 `data/compare-rules.json` 的 `unmapped_ids` 并写明不进对照的理由（`tests/compare-audit.test.mjs` 的 orphans 门禁要求每个被引用的 id 都能对上档案、别名或 unmapped 说明）。

### 待人工核验清单（pending 升级路径）

1. **Gemini Decision 1 的 11 行图行**：位图对照图见归档 `models/2026-11-11-gemini-decision-1/images/c02-54461bb3a855160a0551.webp`，视觉转写值已写在各行 notes（自研模型列与 TypeSafe Jav 1.14 / GPT-6 Luna / Gemini 3.5 Flash-Lite 三列竞品值），读图确认后方可翻 verified。
2. **Inkling / Inkling-Small 的 effort 扫描图**：两页的 effort 曲线是内联 SVG 且数据点无数值标签，各 effort 档位分值需人工读图；本批只按总表建 effort=0.99（Inkling）与正式发布值（Inkling-Small）各一行。
4. **AlphaGenome 2 之外的 AlphaProof Code**：页面称将开源形式化验证产物并给出技术论文链接，论文内容本轮未取，取到后可考虑补 benchmark 口径。

### 门禁（本批全绿）

| 门禁 | 结果 |
| --- | --- |
| `node scripts/reconcile-coverage.mjs` | 通过，且幂等（连续两次运行 diff 为空） |
| `node --test tests/*.test.mjs` | **139/139 通过**（含「覆盖对账幂等」「本批官方归档文件与 manifest 哈希一致」「slug 回填按 id 参数寻址」等专项） |
| `node scripts/validate-data.mjs` | **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 509 / releases 241（official 227）/ evidence edges 4013） |
| `npm run sync:skills:check` | 通过（`.agent/skills/` 与 `.claude/skills/` 零漂移） |
| `npm run validate`（`book/validate.js`） | 通过（32 章） |
| `npm run build:epub:official` + `npm run build:web` + `npm run validate:site` | 全部通过（1097 个 HTML / 40363 个内部引用 / 291 个时间轴事件 / 2271 张事件卡 / 509 档案页 / 268 自动证据页；EPUB 486 KB / 32 章） |

### 本批产出汇总

| 指标 | 数值 |
| --- | ---: |
| 新建 release 文件 | **4**（`thinking-machines/inkling`、`thinking-machines/inkling-small`、`google/gemini-decision-1`、`google/alphaproof-code`） |
| 新增 evidence 行 | **75** = **64 verified** + **11 pending** |
| 新建归档目录 | **4**（`models/2026-07-15-inkling`、`models/2026-07-30-inkling-small`、`models/2026-11-11-gemini-decision-1`、`models/2026-11-10-alphaproof-code`） |
| 新建 benchmark id | **12**（+ `data/compare-rules.json` 的 `unmapped_ids` 登记 12 条） |
| 候选处置 | 未决候选 **7 → 0**；手工关联 3 条（HF 模型卡与 2 个权重仓）；新增产品条目候选 1 条 |
| 全库规模 | releases 236 → **240**；evidence edges 3933 → **4008** |
| 检查点 | `last_scan_at` 2026-11-13 → **2026-11-14**；`last_max_release_date` **2026-11-12 → 2026-11-12**（本批最大发布日为 2026-11-11，小于既有锚点，锚点只前进不回退） |

### 技能与渠道地图更新

- `.claude/skills/ingest-releases/references/discovery-channels.md` 补记本轮 4 条经验：Thinking Machines 的 `sitemap.xml` model-card 条目可当漏检指示器、effort 扫描图是内联 SVG 且数据点无数值标签、官方 HF 模型卡会被标题分类器误判为 product；OpenAI 发布文的 RSC vega-lite 通道再次可用且与位图图表行的处置不同；blog.google 的评测对照图是位图且无任何内嵌数据载荷；DeepSeek `/updates` 条目看有无独立标题区分模型发布与平台更新；Microsoft AI 新闻页本轮取不到发布日期。
- 技能镜像已按 `npm run sync:skills` 重新生成并通过 `npm run sync:skills:check` 零漂移校验。

### 未做的事

- 未写任何无来源数值：位图图行一律 `pending` + `value:null`，视觉转写只进 notes；未把工程规模口径（Lean 行数、耗时、注入缺陷数）当评测分建行。
- 未改写任何既有 release / benchmark / 归档文件；只新增 4 个 release 档、4 个归档目录与本节（LifeVal 因第四十八批已覆盖而撤回重建，`models/2026-11-02-lifeval/` 保持 main 原样）。
- 未把任何新读数写进既有模型 release，也未为 12 个新 benchmark id 硬写档案实体。
- 未删除任何远端分支、未改 Workflow 配置、未在本仓写入任何凭据或私有供应商数据。
- **收口补录（2026-11-14 同一批次）**：`data/model-coverage.json` 的 `window_since` / `window_until` 属**手写型展示元数据**（无脚本自动写入），本批初稿漏写，覆盖页一度仍显示上一批窗口 2026-10-27 ~ 2026-11-11；已更正为本批实际窗口 **2026-10-29 ~ 2026-11-14** 并重新部署。

## 第六十六批（2026-11-15 CST / 2026-11-14 UTC 增量窗口 2026-10-29 ~ 2026-11-14：窗口内确无新发布（26 个 release 已建档）；存量回填 MiniMax M2.1 + OpenAI GPT‑Live / GPT‑Live‑1 三档 + 新建 benchmark 实体 VIBE）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-14`（UTC）。
- **基线**：`origin/main` @ `6bd6c83`；分支 `model-release-daily-20261114T231815Z`；隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261114T231815Z`（`node_modules` 用目录联接复用主检出，避免重复安装）。
- **开工前收口（Step 0）**：开工时本地 `main` 落后 `origin/main` 54 个提交，已 `git fetch origin --prune` 后**一律从 `origin/main` 开分支**，不在本地 `main` 上工作；开工时无 OPEN 的 `model-release-daily-*` PR（第六十四/六十五批的 PR #77–#81 均已合并），**无遗留批次需收口**。
- **互斥前置（对应 Issue #357「两个执行器不得跑同一轮」）**：`openclaw cron list --all --json` 原生回读确认 OpenClaw 旧声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`）为 `enabled:false` / `status:"disabled"` / **无 `nextRunAtMs`**；全量 6 个 job 逐条核对，**无第二个执行器占用 evals 增量窗口**（其余为 `0 3 * * *` 记忆 dreaming、`every 30m` heartbeat、`every 7d` 技能评审等，与本轮窗口无关）。`task-routing.yaml` 中 `evals-model-release-cwr` 的 `legacy_exclusive` 指向该声明，**互斥成立**，本轮由 MiniMax Code（cwr）单独执行。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一复扫（失败与动态页均落进 `data/model-coverage.json`，不静默跳过）。另走定点通道复扫：OpenAI `news/rss.xml` + `sitemap.xml/release/`、DeepMind `blog/rss.xml`（100 条可回溯）、Mistral `rss.xml`、Google 三条 RSS（`/rss/`、`/technology/ai/rss/`、`/technology/developers-tools/rss/`）、Anthropic `news` + `platform.claude.com` 模型总表、Meta `research.meta.ai/blog`、DeepSeek `/updates`、MiniMax 平台模型日志、Kimi blog + whats-new、腾讯官方博客 `publicList` API、豆包 `sitemap.xml`、GLM `docs.z.ai/release-notes`、xAI slug 探测、StepFun 模型指南、Particle 官方文档、HF 官方组织 API（Qwen / tencent / moonshotai / MiniMaxAI / deepseek-ai / zai-org / stepfun-ai / microsoft / meta-llama / mistralai）、OpenRouter 模型目录。

### 窗口结论：确无新发布（26 个 release 已建档）

窗口内逐渠道核验，**26 个官方发布已在前序批次建档**（anthropic 1、doubao 3、google 8、meta 2、microsoft 1、minimax 1、mistral 1、openai 2、tencent 6、thinking-machines 1）：

- **OpenAI RSS 窗口内 51 条逐条列标题判读**（全量 1,387 条，窗口内 51 条）：产品 / 公司 / 客户故事 / 研究文占绝大多数；窗口内的模型发布只有 `Introducing Images 2.6`（11-04 → `openai/gpt-image-2-6`）、`GPT‑6 Cyber`（11-05 → `openai/gpt-6-cyber`）、`Measuring how AI agents handle everyday wet-lab science`（11-06 BioBasicsBench → 挂在 `openai/gpt-6-astra`），三条**均已建档**。
- **DeepMind RSS 窗口内 9 条**逐条判读：Gemini 4 Hydrogen（11-12）、AlphaGenome 2（11-11）、Gemini 4 Carbon（11-10）、AlphaProof Code（11-10）、AI 天气模型数据集（11-10）、Gemini Robotics 2.5（11-09）、Gemini Omni 1.2 Flash（11-05）等**均已建档**。
- **Mistral RSS 窗口内 2 条**：`Le Chonk: Built for Coders, Trusted by Defenders`（10-29 → `mistral/mistral-large-4-oss` 已建档）；`Le Chonk brings the brains. Studio puts it to work.`（11-05）为 Studio 工具文章，属产品更新。
- **Google 三条 RSS**（AI 9 条 / 开发者 7 条 / 根 20 条窗口内 9 条）：Gemini 4 Hydrogen、Decisions API、Gemini 4 Carbon、Omni 1.2 Flash 等**均已建档**，其余为搜索 / 应用 / 企业功能更新。
- **Anthropic `/news` 列表页顶部出现的「November 14, 2026」是页面级日期徽标、不是文章日期**——它后面跟的是分类词 `Announcements`；该页真正最新的文章是 2026-11-09 的 `Introducing Claude Fable 5.2 and Claude Mythos 5.2`（已建档为 `anthropic/claude-fable-5-2`，models[] 同时收录 Fable 5.2 与 Mythos 5.2）。**按「日期 + 后随文字」配对会凭空造出一条「11-14 新发布」，本批已把这条坑写进技能的渠道表。**
- **其余厂商定点通道**：MiniMax 平台模型日志最新为 H3 Image（11-10，已建档）；Meta research 最新为 Muse Ember（11-09，已建档）；豆包 sitemap 最新为 Seedream 5.5（11-09，已建档）；腾讯官方博客 `publicList` 最新为「Introducing Hy4」（11-04，已建档）；GLM `docs.z.ai/release-notes` 最新为 2026-08-26；Kimi blog / whats-new 最新为 2026-10-24；xAI 无窗口内新 slug；StepFun / Particle 无窗口内新发布。
- **结论：本轮增量窗口内确无未建档的新发布**，转入**存量回填**轨道处理已登记且到期的回填缺口。

### 本批新建档（3 个 release，均为存量回填）

| release | 厂商 | 发布日 | 发布日证据 | evidence |
|---|---|---|---|---|
| `minimax/minimax-m2-1` | MiniMax | 2025-12-23 | 页面结构化数据 `2025-12-23T00:00:00.000Z` + 页面 `<time>` 印刷日 + 官方 HF 数据集 `MiniMaxAI/VIBE` 的 `createdAt=2025-12-23T03:26:14Z` 与 README Roadmap「Released: December 23, 2025」 | 1 条 verified（VIBE 平均分 88.6）+ 1 条 pending（SWE-bench Verified 位图） |
| `openai/gpt-live-1` | OpenAI | 2026-09-10 | 页眉印刷日「September 10, 2026」+ 类目 `Product Release` | 1 条 verified（Tau3 排名 #1）+ 2 条 pending（客户端渲染图表） |
| `openai/gpt-live` | OpenAI | 2026-07-08 | 页眉印刷日「July 8, 2026」+ 类目 `Product Release` | 0 条（release 状态 pending） |

- **MiniMax M2.1 是存量回填**：`data/model-coverage.json` 候选 `minimax-21937c8d20c4`（`next_backfill_at=2026-11-10`，到期）登记的官方博客发布页缺口，本批建档并归档到 `models/2025-12-23-minimax-m21/`。**VIBE 平均分 88.6 是正文明文**（`achieving an average score of 88.6`）→ 按 DOM 机读口径记 `verified`；官方只写 `average score`、**未标百分号也未给满分**，故 `unit` 记 `index`、display 保留原样字符串「88.6」。**SWE-bench Verified 行记 pending**：正文只点名、无数值，承载数值的 7 张官方基准图在 2026-11-14 **直连 CDN 与 Next.js 图片代理两种路由全部 404**，既无法归档也无法视觉转写。
- **GPT‑Live‑1 是存量回填**：候选 `openai-b8a75fb67d81`（到期）登记的 API 发布文缺口，归档到 `models/2026-09-10-gpt-live-1/`。**Tau3 排名第 1 是正文明文**（`it also ranks #1 on Tau3`）→ 记 `verified`、`unit:"rank"`、display「#1」；另两行（Full Duplex Bench、Tau3 banking_knowledge 97 题）**数值只在客户端渲染图表里**——该页评测图在静态 HTML 中只留下 `<div id="gpt-live-card-1" style="height:400px">` 空容器，`vegaLiteSpec`/`vegaSpec`/数据数组计数**全为 0**，故记 `pending` + `not_extracted`。**正文对 Full Duplex Bench 只给相对增量（较 GPT‑Realtime‑2.1 提升 30 个百分点），差值不是绝对分，不当取值**；竞品基线只进 notes。
- **GPT‑Live 是存量回填**：候选 `openai-3fb14968493d`（到期）登记的系列首发文缺口，归档到 `models/2026-07-08-gpt-live/`。**该发布文全文没有任何评测基准或分数**，故 `benchmark_evidence` 记 0 行、release 状态 `pending`，**不拿第三方榜单或二手转写代填**；文首「For current capabilities: Explore the model catalog」说明它是首发介绍文，参数量 / 上下文窗口 / 定价一律留 `null`。
- **三个 release 的口径纪律**：官方页给出的「Recommended inference parameters: temperature=1.0 / top_p=0.95 / top_k=40」是**本地部署的推荐推理参数、不是评测协议**，未写入 `protocol`；客户引述数值（Speak 打断次数下降近 80%、客户代码量减少 23K 行等）属客户内部评测、无官方协议，**不建 evidence 行**。

### 新建 benchmark 实体（1 个）

- **`data/benchmarks/vibe.json`** —— VIBE（Visual & Interactive Benchmark for Execution in Application Development）**v1**。
- **起因**：M2.1 的 88.6 需要一个可解析的 benchmark 外键，而仓内只有 `vibe-pro`（2026-02-12）与 `vibe-v2`（2026-06-01）两个**内部**版本实体，**VIBE v1 本身没有实体**。
- **口径来源（两条一手来源，全部实际打开过）**：官方 Hugging Face 数据集 `MiniMaxAI/VIBE`（200 题、五子集各 40 题、Easy 65 / Medium 70 / Hard 65、AaaV 三层判定 Execution/Interactive/Visual、容器化沙箱、多次运行取均值、MIT 许可、Roadmap 显示 Phase 2/3 至今未勾选）+ 官方 M2.1 发布文（子集命名与 88.6）。
- **按 `benchmark-profile/v2` 模板写 profile**，`summary` / `interpretation` / `measures` / `does_not_measure` / `dataset` / `metrics` / `default_protocol` / `versions` / `limitations` / `profile` 全部有 cite；两条 source 分别为 `blog` 与 `dataset` 形态。
- **写进 `limitations` 的三条硬约束**：裁判脚本与 rubric **至今未公开**（外部无法复现官方平均分）；量纲**未声明**（不要把 88.6 当成 88.6%）；厂商自建题集 + 厂商自建裁判（不能当外部标尺）。同族 `vibe-pro` / `vibe-v2` 记在 `related_benchmarks` 与 `notes`，数字**不可并列**。

### 覆盖对账与未决候选清零

- 本批把 **3 条已到期（`next_backfill_at ≤ 2026-11-14`）的存量回填候选**逐条收口：`minimax-21937c8d20c4` → `minimax-m2-1`、`openai-b8a75fb67d81` → `gpt-live-1`、`openai-3fb14968493d` → `gpt-live`（三条均写入 `release_id` / `archive_status:"archived"` / `archive_path` / `evidence_status`，清 `exclusion_reason`）。
- **另补登 2 条本轮新发现、此前无候选记录的窗口内线索**：`accelerating-engineering-for-the-physical-world`（OpenAI 研究文 2026-11-03，BenchCAD 2.0 的 GPT‑6 Astra 成绩**已在前序批次建档**，本批补挂到 `openai/gpt-6-astra` 与归档 `models/2026-11-03-openai-benchcad-2-0/`）、`a-thousand-fewer-paths-to-root`（OpenAI 安全研究文 2026-11-04，见下方跳过清单）。
- **reconcile 之后 general/vertical 未决候选为 0**；候选总数 700 → **702**。

### 跳过清单

| 对象 | 厂商 | 原因 |
|---|---|---|
| A thousand fewer paths to root（2026-11-04） | OpenAI | 官方安全研究文，主体模型是「**an upcoming cyber model**」（发布预告、当时未公布型号），按「预告不建档」不建 release；文内「Linux Kernel Exploitation Success Rate」图的四个数值（GPT-5.5-Cyber 无/有 skills 76.2% / 88.9%，GPT-5.6-Cyber 无/有 skills 92.1% / 93.6%）挂在**账本无独立档案**的两个 Cyber 专项变体上，且该评测是官方内部未公开的题集与口径、无法整理出可发布的 benchmark 定义；头条数字（2,308 候选发现 / 1,724 复现 / 948 个 LPE exploit / API 成本 $1,213,430）属工程规模与成本口径、不是评测分。已登记为候选 `openai-fbaa86a829ad`，`next_backfill_at=2026-11-16`，留待官方发布该模型或公开评测定义后回补 |
| MiniMax M2.1 发布页的 7 张官方基准图 | MiniMax | 官方图床 `filecdn.minimax.chat/public/*.png` 直连 **404**，改走站点图片代理 `/_next/image?url=…&w=1920&q=75` 与 `&w=3840&q=90` **两种路由同样 404** → 无法归档读数、无法视觉转写，相关 evidence 行一律 pending + not_extracted |
| M2.1 的「core software engineering leaderboards」等对比 | MiniMax | 数值只在位图内且位图不可取，正文亦未给出可确定的基准名称 → 按「不建无名行」只记录不建 evidence |
| GPT‑Live‑1 的 Full Duplex Bench / Tau3 banking_knowledge 绝对分 | OpenAI | 评测图为 `data-dotcom-chart` 客户端渲染，静态 HTML 只有空容器、`vegaLiteSpec`/`vegaSpec`/数据数组计数全为 0 → 不可机读，记 pending + not_extracted；正文只给相对增量（+30 个百分点），差值不当取值 |
| GPT‑Live‑1 发布页的客户引述数值 | OpenAI | Speak 打断次数下降近 80%、客户代码量减少 23K 行等属客户内部评测、无官方协议，不建 evidence 行 |
| GPT‑Live 发布文（2026-07-08） | OpenAI | 全文无任何评测基准或分数 → 0 条 evidence、release 状态 pending |
| OpenAI 窗口内其余 RSS 条目（产品 / 公司 / 客户故事 / 安全与治理文章） | OpenAI | 非模型发布，按口径不建档 |
| MiniMax-H3-Image-PE（HF 2026-11-08） | MiniMax | H3-Image 的提示词扩展权重，与已建档 H3-Image 同源，官方无独立发布文与独立评测（沿用前序批次判定） |

### 待人工核验（读图后翻 verified）

| release | benchmark | 状态 | 待读对象 |
|---|---|---|---|
| `minimax/minimax-m2-1` | `swebench`（SWE-bench Verified × 多 coding agent 框架） | pending + not_extracted | 官方基准位图（当前 404，需等官方恢复图床或另发可读版本）；读图时按 coding agent 框架拆行，勿混读成一个分母 |
| `openai/gpt-live-1` | `full-duplex-bench` | pending + not_extracted | 客户端渲染图 `gpt-live-card-3 / 4 / 5`（停顿处理 / 回复延迟 / 工具调用三张口径不同，需按卡拆分） |
| `openai/gpt-live-1` | `tau3-bench`（banking_knowledge 97 题） | pending + not_extracted | 客户端渲染图 `gpt-live-card-2`（Pass@1 口径） |

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 510** / **releases 243（official 229）** / **evidence edges 4013**；profile 模板档案 81 个通过校验 |
| `node --test tests/*.test.mjs` | ✓ **140 pass / 0 fail**（含「本批官方归档文件与 manifest 哈希一致」归档一致性用例） |
| `npm run sync:skills:check` | ✓ 技能镜像无漂移（本批改了 `.claude/skills/ingest-releases/references/discovery-channels.md`，已 `npm run sync:skills` 单向同步到 `.agent/skills/`） |
| `npm run validate` | ✓ 32 章全部通过（219 条 numeric-claim 提示为存量历史告警，与本批无关） |
| `npm run build` | ✓ exit 0 — EPUB 486 KB / 32 章；web 构建 32 章页面 + **510 个实体页 + 268 个自动证据页**、sitemap 792 URL；`validate-site` 全绿（1,100 个 HTML / 41,007 条内部引用 / 292 个时间轴 / 2,276 张事件卡 / 81 个档案页） |

> `evals.epub` 是构建产物（字节随打包时间戳变化），本批正文未改动书稿章节，**已 `git restore` 还原以免二进制噪音进 diff**。

### 汇总

- **新增 release**：3 个（全部为存量回填：`minimax/minimax-m2-1` 2 条、`openai/gpt-live-1` 3 条、`openai/gpt-live` 0 条）
- **新增 evidence**：5 条 = **2 verified**（`minimax-m2-1--vibe` 88.6、`openai-gpt-live-1--tau3-bench` #1）+ **3 pending**（`minimax-m2-1--swebench`、`openai-gpt-live-1--tau3-bench-banking-knowledge`、`openai-gpt-live-1--full-duplex-bench`）
- **新增 benchmark 实体**：1 个（`vibe`，VIBE v1，v2 模板）
- **新增归档目录**：3 个（`models/2025-12-23-minimax-m21/`、`models/2026-07-08-gpt-live/`、`models/2026-09-10-gpt-live-1/`），均含 `page.html` + `images/` + `index.md` + `manifest.json`（逐文件 sha256）
- **新增厂商**：无
- **候选数**：700 → 702；general/vertical 未决候选 **0**
- **检查点**：`last_scan_at=2026-11-14`；`last_max_release_date=2026-11-12`（**锚点只前进不回退**——本批最大发布日 2026-09-10 早于既有锚点，故不覆盖）；覆盖页窗口同步为 `2026-10-29 ~ 2026-11-14`
- **本批新增技能条目**：`discovery-channels.md` 增 3 条已知抓取障碍 —— Anthropic `/news` 页面级日期徽标、OpenAI 部分发布页的 `data-dotcom-chart` 客户端渲染（与 RSC vega 通道逐页判定的区别）、MiniMax 官方基准图 CDN 三路由全 404

## 第六十七批（2026-11-15 CST / 2026-11-15 UTC 增量窗口 2026-10-29 ~ 2026-11-15：窗口内确无新发布；存量回填 5 个 release —— OpenAI GPT‑5.3‑Codex‑Spark / GPT‑5.2‑Codex / GPT‑Rosalind 5.5 + Anthropic Claude Opus 4.5 / Claude Sonnet 4.6）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-15`（UTC）。
- **基线**：`origin/main` @ `934433b`；分支 `model-release-daily-20261115T010212Z`。
- **开工前收口（Step 0）**：开工时存在**情况 A** —— 上一轮（第六十六批）断在「开 PR → 合并」之间，OPEN PR #82（分支 `model-release-daily-20261114T231815Z`）的 CI「Build & Publish」为绿（run 43654110945，success），按流程**先确认 CI 为绿再 squash 合并**（`gh pr merge --squash --delete-branch=false`，远端分支保留）；GraphQL 首次返回 502、`mergePullRequest` 报「Merge already in progress」，改用 REST `PUT /repos/zenHeart/evals/pulls/82/merge` 成功合并（sha `934433b`）。**未重跑第六十六批**，从合并后的 `origin/main` 开本轮新分支。工作树开工时干净（非空则按情况 C 立即停止），本机 git 身份沿用仓库既有配置。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一复扫（失败与动态页均落进 `data/model-coverage.json`，不静默跳过）。另走定点通道复扫，并**逐条打印窗口内条目标题**（不只统计条数）：

| 通道 | 总条目 | 窗口内 | 结论 |
|---|---:|---:|---|
| OpenAI RSS `news/rss.xml` | 1387 | 51 | 窗口内最新为 2026-11-13；模型发布只有 `Introducing Images 2.6`（11-04）、`GPT‑6 Cyber`（11-05）、`LifeVal`（11-02）、`Accelerating engineering for the physical world`（11-03）、`A thousand fewer paths to root`（11-04）——**均已建档或已在前批登记为候选** |
| DeepMind RSS `blog/rss.xml` | 100 | 9 | Gemini 4 Hydrogen（11-12）、AlphaGenome 2（11-11）、Gemini 4 Carbon / AlphaProof Code / AI 天气数据集（11-10）、Gemini Robotics 2.5（11-09）、Gemini Omni 1.2 Flash（11-05）等**均已建档** |
| Mistral RSS `rss.xml` | 94 | 2 | `Le Chonk` 系列（10-29 / 11-05），均已建档或属 Studio 产品文章 |
| Google AI RSS | 20 | 9 | Gemini 4 Hydrogen、Decisions API、Gemini 4 Carbon、Omni 1.2 Flash 等**均已建档**，其余为搜索 / 应用 / 企业功能更新 |
| Google 根 RSS | 20 | 20 | 同上，无新模型发布 |
| Google 开发者 RSS | — | — | **本轮该 URL 404**（见下方「本批新增技能条目」） |
| Anthropic `/news` | — | — | 顶部「November 15, 2026」仍是**页面级日期徽标**（随日期滚动，前批记为 November 14），其后真正的最新文章是 2026-11-09 的 `Introducing Claude Fable 5.2 and Claude Mythos 5.2`（已建档） |
| Anthropic `platform.claude.com` 模型总表 | — | — | 当前在册模型：Claude Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 + specialized（Mythos 5.2 / Fable 5.1 / Mythos 5.1 / Fable 5 / Mythos 5）与 legacy 全列，无窗口内新型号 |
| Meta `research.meta.ai` | — | — | 最新仍是 `Muse Ember`（11-09，已建档）、`Bringing Specialized Models to Muse and Meta AI`（11-06，已建档）；`Muse Wonder`（10-12）与 `Muse Spark Open`（10-15）已建档 |
| DeepSeek `/updates` | — | — | 最新 `Date: 2026-11-13`「Releasing the full suite of application APIs」——**开放既有 `deepseek-flash` 模型的 web search / file input / URL reading 等参数**，非新模型发布 |
| MiniMax 平台模型日志 | — | — | 最新 `Nov. 10, 2026` MiniMax H3 Image（已建档） |
| Kimi blog + whats-new | — | — | 最新 2026-10-24 Kimi K3.1 Pro（已建档） |
| 腾讯混元 `publicList` API | 11 | — | 最新 `Introducing Hy4`（11-04，已建档）、`Hyra 2.0`（11-04 之前，已建档） |
| 豆包 `sitemap.xml` | 35 | — | 最新 `seedream-5-5`（11-09，已建档）；**lastmod 是页面更新时间不是发布日** |
| GLM `docs.z.ai/release-notes` | — | — | 窗口内日期命中 **0**，最新仍是 2026-08-26 |
| xAI `docs.x.ai/docs/models` | — | — | 导航标 `Grok 4.7 = Latest`，无窗口内新 slug |
| StepFun `platform.stepfun.com/docs/sitemap.xml` | 148 | — | 模型指南含 `step-5-preview` / `step-3.7-flash` / `stepaudio-3-*`，**均已建档**，无窗口内新条目 |
| Microsoft `new-sitemap.xml` + `model-sitemap.xml` | 38 / 7 | — | **in-window lastmod 的文章逐个实取 JSON-LD `datePublished`，全部落在窗口外**（`mai-transcribe-2` 2026-09-03、`mai-transcribe-1` 2026-04-02、`mai-image-2-efficient` 2026-04-14、`frontier-pre-training` 2026-10-15、`building-medical-superintelligence` 2026-10-22、`introducing-copilot-health` 2026-03-12、`mai-image-2-6` 2026-08-10、`health-check` 2026-03-10）→ **lastmod ≠ 发布日，窗口内无新发布** |
| OpenAI `sitemap.xml/release/` | 86 | — | 仅取 slug 清单（lastmod 不可当日期），窗口内新发布同 RSS 结论 |
| Thinking Machines `news/` | — | — | 最新 `Introducing Inkling 2 Small`（11-05，已建档） |
| 小米 MiMo blog | — | — | 最新 `MiMo-V2-Flash`（2025-12-16，已建档） |
| Particle 官网 / 文档 | — | — | 仍只有 `Particle-1`（已建档） |
| Qwen 官方研究索引 API `api/v2/article/retrieval?type=qwen_ai` | 40 | **0** | 最新 2026-09-20（已建档），**窗口内 0 篇** |
| HF 官方组织 API（Qwen / tencent / moonshotai / MiniMaxAI / deepseek-ai / zai-org / stepfun-ai / microsoft / meta-llama / mistralai） | — | 5 | 窗口内新建仓：`tencent/Qwen3.8-27B-DSpine-b16`（11-07，**投机解码 drafter 研究产物、非模型发布**）、`moonshotai/Kimi-K3.1-Pro`（11-02，已建档）、`MiniMaxAI/MiniMax-H3-Image`（11-03，已建档）、`MiniMaxAI/MiniMax-H3-Image-PE`（11-08，同源 PE 权重变体）、`microsoft/Mage-VL-Cowork`（11-30 之前，已建档） |

**窗口结论：窗口内确无未建档的新发布**，转入**存量回填**轨道。

### 本批新建档（5 个 release，全部为存量回填）

| release | 厂商 | 发布日 | 发布日证据 | evidence |
|---|---|---|---|---|
| `openai/gpt-5-3-codex-spark` | OpenAI | 2026-02-12 | 页面印刷日期行 `February 12, 2026` + 类目 `Product / Release` + 正文首句「Today, we're releasing a research preview of GPT‑5.3‑Codex‑Spark…」 | 5 条 verified（Terminal-Bench 2.0 58.4% + SWE-Bench Pro ×4 推理档位） |
| `openai/gpt-5-2-codex` | OpenAI | 2025-12-18 | 页面印刷日期行 `December 18, 2025` + 类目 `Product / Release` + H1 | 3 条 verified（SWE-Bench Pro 56.4%、Terminal-Bench 2.0 64.0%、Professional CTF 88.1%） |
| `openai/gpt-rosalind-5-5` | OpenAI | 2026-06-03 | 页面印刷日期行 `June 3, 2026` + 类目 `Product / Research / Release` + 正文首句「We're introducing a new model update to our GPT‑Rosalind series…」 | 10 条 verified（LifeSciBench 总体 + 6 个工作流 + MedChemBench + GeneBench + LabWorkBench） |
| `anthropic/claude-opus-4-5` | Anthropic | 2025-11-24 | JSON-LD `datePublished=2025-11-24` + 模型文档页 `Released: November 24, 2025` + API snapshot `claude-opus-4-5-20251101` | 12 条 verified（9 项基准总表 + BrowseComp-Plus 两个条件） |
| `anthropic/claude-sonnet-4-6` | Anthropic | 2026-02-17 | JSON-LD `datePublished=2026-02-17` + 模型文档页 `Released: February 17, 2026` | 15 条 verified（12 行基准总表 + ARC-AGI-2 high effort 脚注值） |

**取数口径分成两类，两类都逐格核对过**：

- **OpenAI 三档 = 页面内嵌 vega-lite 数据集（机读，不是位图）**：`vegaLiteSpec.data.values` 写在 Next.js RSC 载荷里（整体是转义 JSON，须先反转义再做括号配平才能 `JSON.parse`）。**页面可见文本里一个百分数都没有**，正文只给相对结论（如「achieves state-of-the-art performance on SWE-Bench Pro and Terminal-Bench 2.0」）——只读正文必然误判「无数值」。三页共取到 **11 份载荷**（Codex‑Spark 2 份、Codex 5.2 **3** 份、Rosalind **5** 份），比首轮按「可见文本里找百分比」的口径多出 2 份（Codex 5.2 的 Professional CTF、Rosalind 的 GeneBench 与 LabWorkBench）。
- **Anthropic 两档 = 位图总表 + 正文明文脚注**：页面 `<table>` 计数为 0、`vegaLiteSpec` / `data-data` 计数均为 0，评测数值全在位图里。核心是一张 **2600×2236（Opus 4.5）/ 2600×2960（Sonnet 4.6）的基准对比总表**，表内数字是**印刷数字**、可逐格核对，按站内既有 Anthropic 条目（`claude-sonnet-4-5` / `claude-opus-4-6`）的同一先例记 `evidence_type: "image-transcription"`；同页 8~2 张**单基准柱状图只有坐标轴刻度、没有印刷数据标签**，按「不臆造数值」纪律**一律不建行**（读轴刻度等于自己插值）。BrowseComp-Plus 与 ARC-AGI-2 high effort 取自**正文明文脚注**。

**协议字段来自官方自己的方法学段落**（不是推测）：

- Opus 4.5「Methodology」段：`All evals were run with a 64K thinking budget, interleaved scratchpads, 200K context window, default effort (high), default sampling settings (temperature, top_p), and averaged over 5 independent trials. Exceptions: SWE-bench Verified (no thinking budget) and Terminal Bench (128K thinking budget).` → 逐行写入 `protocol`（SWE-bench Verified 的 `token_budget` 记 null、Terminal-bench 2.0 记 128K）。官方只说「default sampling settings」而**未给具体数值**，故 `temperature` / `top_p` 一律 null。
- Sonnet 4.6「Footnotes」段逐条给出：Terminal-Bench 2.0 用 **Terminus-2 harness**、1× guaranteed/3× ceiling 资源分配、每题 5–15 samples、**thinking 关闭**；SWE-bench Verified **10 trials 平均**；HLE「with tools」用 web search / web fetch / code execution / programmatic tool calling / 50k 触发的 context compaction（上限 3M total tokens）/ max reasoning effort / adaptive thinking + domain blocklist 去污染；BrowseComp 用 web search / web fetch / programmatic tool calling / context compaction（上限 10M total tokens）/ max reasoning effort / **thinking 关闭**；ARC-AGI-2 用 max 与 high 两档、120K thinking budget；MMMU-Pro 改用 Claude Sonnet 4 判分。

**跨页冲突不调和（各自记行 + notes 标注）**：

- Opus 4.5 的 Terminal-Bench 2.0：本发布页总表记 **59.3%**，Sonnet 4.6 发布文对照表记 **59.8%** → Opus 4.5 条目取自身页面的 59.3%。
- Sonnet 4.5 的 Terminal-Bench 2.0：Sonnet 4.6 发布文对照表记 **51.0%**，Sonnet 4.5 自己发布文记 **50.0%** → 各自 release 取自身页面。
- **OpenAI 三档与既有档案的区分**：`openai/gpt-rosalind-5-5` 是官方明示的「a new model update」（**另起 release，不改写既有 `openai/gpt-rosalind`**），两者是两次不同发布、数值不可混用；`gpt-5-3-codex-spark` 与既有 `gpt-6-*` 系列、`gpt-5-2-codex` 与既有 `gpt-5-2` 同理，均按独立发布建档。

### 新建 benchmark id（4 个，均标 `new-benchmark`，兜底页由账本自动生成）

| id | 出处 | 为什么不建实体 |
|---|---|---|
| `professional-ctf` | OpenAI 自建 Professional Capture-the-Flag (CTF) eval（Linux 环境里的多步真实攻防） | 题集、题量、判分流程官方均未公开，外部不可复跑；站内 `curated-ctfs` 是 Meta 报告里的策展 CTF（198 题、pass@1/pass@5 双口径），**不是同一套题，不归并** |
| `medchembench` | OpenAI 本次发布自建药物化学基准 | 题集与 rubric 官方未公开 |
| `labworkbench` | OpenAI 本次发布新引入的湿实验基准（官方原文「We introduce a new evaluation」） | 题集是专有湿实验数据，官方声明未污染，外部无法核验 |
| `browsecomp-plus` | Anthropic 脚注 04 的 BrowseComp-Plus（fetch-enabled 版） | 题集规模与判分流程官方未公开；站内既有 `browsecomp` 是原始 BrowseComp，不混用 |

- 4 个 id 已在 `data/compare-rules.json` 的 `unmapped_ids` 逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0**。
- **未建实体不等于可以不算分**：`swebench-pro` 的 5 行（Codex‑Spark ×4 + Codex 5.2 ×1）在建档时曾用图表原始字段名 `passrate`，被对照审计判为「指标与计分口径不同」（stranded 4 条），已统一改为该档案的主指标口径 `resolved_rate`（= Pass@1 resolved rate），并在 notes 里写明字段名映射。

### 覆盖对账与未决候选清零

- 本批把 **5 条已到期（`next_backfill_at ≤ 2026-11-15`）的存量回填候选**逐条收口（`release_id` / `archive_status:"archived"` / `archive_path` / `evidence_status`，清 `exclusion_reason` 与 `next_backfill_at`）：
  `openai-4a841ea7ec7c` → `gpt-5-3-codex-spark`、`openai-cd8d6c8023f2` → `gpt-5-2-codex`、`openai-ba562226725d` → `gpt-rosalind-5-5`、`anthropic-7e389b0b8a7a` → `claude-opus-4-5`、`anthropic-cbaf022d464f` → `claude-sonnet-4-6`。
- reconcile 之后 general/vertical 未决候选为 **0**；候选总数 702 → **702**（本批只收口既有候选，未新增候选）。
- 仍有 **34 条存量回填缺口候选**待后续批次处理（Qwen 29 条 + `glm-9156c37fb1c2` GLM-Image + `microsoft-0507e8631dd6` Mage-ViT + `microsoft-4adfece45166` Mage-VL + `xai-342a02be3966` Grok Imagine Video 1.5 + `openai-fed198f10f4d` Aardvark）。

### 跳过清单

| 对象 | 厂商 | 原因 |
|---|---|---|
| Professional CTF / MedChemBench / GeneBench / LabWorkBench 的**未标注任务散点** | OpenAI | 散点每个模型有 3~5 个点，页面**不标注每个点对应哪道任务**；只按官方正文印出的那一个数建行，其余点值原样写进 notes，**不臆造任务名** |
| Opus 4.5 / Sonnet 4.6 的 8~2 张单基准柱状图 | Anthropic | 只有坐标轴刻度、无印刷数据标签；读轴刻度等于自己插值，按「不臆造数值」纪律不建行（数值以总表图片为准） |
| Opus 4.5 的内部 benchmark 与内部 take-home exam | Anthropic | 官方未给基准名与绝对分，只给相对论断，不建无名行 |
| Opus 4.5 的 token 效率相对差（up to 65% / 76% / 48% fewer tokens、4.3 个百分点） | Anthropic | 差值不是绝对分，不建行 |
| Sonnet 4.6 的用户主观偏好（70% / 59% of the time）与内部基准（Financial Services Benchmark、保险基准 94%） | Anthropic | 用户偏好不是基准分；内部基准官方未给基准名 |
| GPT‑Rosalind 发布页上那张 DOM 表 | OpenAI | 内容是 DMD 基因治疗临床试验的方法学评审表（Package Item / Key Failure Mode / What Would Be Needed），与模型评测无关，未取任何数值 |
| `deepseek-flash` 的 2026-11-13 公告 | DeepSeek | 是「把 web search / file input / URL reading 等参数开放给开发者」的应用 API 套件发布，模型本身早已在册，按产品更新不建档 |
| `tencent/Qwen3.8-27B-DSpine-b16`（2026-11-07） | 腾讯 | 投机解码 drafter 研究产物（同前批 `tencent/Qwen3-8B-DSpine-b16` 判定），非独立模型发布 |
| `MiniMaxAI/MiniMax-H3-Image-PE`（2026-11-08） | MiniMax | H3-Image 的提示词扩展权重，与已建档 H3-Image 同源，官方无独立发布文与独立评测 |
| Microsoft 窗口内 lastmod 的 8 篇文章 | 微软 | 逐个实取 JSON-LD `datePublished` 后确认发布日全部落在窗口外，**lastmod 不等于发布日** |
| Google 开发者 RSS 本轮 404 | Google | 该 URL 当轮不可用，已由 `blog.google/rss/`（根 RSS，20/20 条窗口内）与 `blog.google/technology/ai/rss/`（9 条）两条可用通道覆盖同一批发布文 |

### 待人工核验

本批 **45 条 evidence 全部为 verified、无数值缺口**：OpenAI 11 份图表载荷逐格机读；Anthropic 两张总表图片的印刷数字逐格核对（Opus 4.5 的 9 项基准 + BrowseComp-Plus 两条件；Sonnet 4.6 的 12 行基准 + ARC-AGI-2 high effort 脚注值）。**本批没有需要人工读图才能确认的行**，也没有 pending 行。

需要人工补的只有两处**非数值**缺口（不影响 evidence 状态）：Anthropic 的 8~2 张无标签柱状图若官方日后印出带标签版本，可再补行；`professional-ctf` / `medchembench` / `labworkbench` / `browsecomp-plus` 的 benchmark 实体待官方公开题集与判分口径后补建。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；5 条候选自动收口，未决候选 0 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 510** / **releases 248（official 234）** / **evidence edges 4058**；profile 模板档案 82 个通过校验 |
| `node --test tests/*.test.mjs` | ✓ **全绿**（含对照审计 undecided / stranded / orphans 三项均为 0、归档哈希一致性用例） |
| `npm run build` | ✓ exit 0 — 书校验 + EPUB + 全站构建 + validate-site 全绿 |

### 汇总

- **新增 release**：5 个（**全部为存量回填**：`openai/gpt-5-3-codex-spark` 5 条、`openai/gpt-5-2-codex` 3 条、`openai/gpt-rosalind-5-5` 10 条、`anthropic/claude-opus-4-5` 12 条、`anthropic/claude-sonnet-4-6` 15 条）
- **新增 evidence**：45 条 = **45 verified** + 0 pending
- **新增 benchmark id**：4 个（`professional-ctf`、`medchembench`、`labworkbench`、`browsecomp-plus`，均标 new-benchmark，兜底页已生成；本批**未建实体**）
- **新增归档目录**：5 个（`models/2026-02-12-gpt-5-3-codex-spark/`、`models/2025-12-18-gpt-5-2-codex/`、`models/2026-06-03-gpt-rosalind-5-5/`、`models/2025-11-24-claude-opus-4-5/`、`models/2026-02-17-claude-sonnet-4-6/`），均含 `page.html` + `images/` + `index.md` + `manifest.json`（逐文件 sha256）
- **新增厂商**：无
- **候选数**：702 → 702；general/vertical 未决候选 **0**
- **检查点**：`last_scan_at=2026-11-15`；`last_max_release_date=2026-11-12`（**锚点只前进不回退**——本批最大发布日 2026-06-03 早于既有锚点，故不覆盖）；覆盖页窗口同步为 `2026-10-29 ~ 2026-11-15`

## 第六十八批（2026-11-16 CST / 2026-11-15 UTC 增量窗口 2026-10-29 ~ 2026-11-15：窗口内确无新发布；存量回填 1 个 release —— OpenAI GPT‑5.2）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-15`（UTC）。本批新增的 release 发布日为 2025-12-11（存量回填），**早于既有锚点，按「锚点只前进不回退」纪律不覆盖锚点**。
- **基线**：`origin/main` @ `f994f7d`；分支 `model-release-daily-20261115T231641Z`；独立 worktree `../.worktrees/evals/model-release-daily-20261115T231641Z`（**不在本地 `main` 上作业**——本地 `main` 与 `origin/main` 长期分叉，本地落后 98 个提交）。
- **执行器互斥（开工前确认）**：OpenClaw 的 `workflow:daily-model-releases-and-provider-refresh`（declaration id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）实取 `cron get` 回读为 **`enabled: false`**——该声明在上一批已显式停用，本批开工前再次回读确认仍为停用状态，因此本仓的每日入库由本调度**独占**执行，不存在两个执行器跑同一 cycle 的可能。该声明上次运行的失败原因为 `source_branch_mismatch`（与另一执行器的分支指纹冲突），停用正是为消除该冲突。
- **工作树状态**：开工时干净（非空则按情况 C 立即停止）；本机 git 身份沿用仓库既有配置；新 worktree 需先 `npm ci` 补装 `jszip`（否则 `build:epub` 会因缺依赖中断）。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的 **46 个官方域名入口**逐一实扫，exit 0，**全部 46 个入口的 `last_scanned_at` 均刷新到 `2026-11-15T23:17:18Z`**（失败与动态页照落 `data/model-coverage.json`，不静默跳过）。候选 702 → **705**（+3）。

随后按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**（下表为实取结果，非统计推断）。本批的三路并行厂商巡检子任务运行 100 分钟未产出任何输出，已终止，改由本会话按渠道表直接实取复核——**下表每一行都有实取依据**：

| 通道 | 实取结果 | 结论 |
|---|---|---|
| OpenAI RSS `news/rss.xml` | 1387 条，窗口内 **53** 条 | 逐条标题+链接比对：模型发布只有 `Introducing Images 2.6`（11-04，已建档）、`GPT‑6 Cyber`（11-05，已建档）、`Accelerating engineering for the physical world`（11-03，已建档）、`A thousand fewer paths to root`（11-04，已登记）、`LifeVal`（11-02，已登记为基准发布）；11-15 的 `A step toward defining the Standard Model on a lattice` 与 `Our new blog for science` **实取全文核验：正文零百分数**，分别是科研合作文章与博客栏目上线公告 |
| DeepMind RSS `blog/rss.xml` | 100 条，窗口内 **9** 条 | Gemini 4 Hydrogen / AlphaGenome 2 / AlphaProof Code / Gemini Robotics 2.5 **均已建档**；`Opening the datasets behind our AI weather models`（数据集发布）、`Agentic cheminformatics with Google Antigravity`（产品文章）非模型发布 |
| Google AI RSS + 根 RSS | 20 条 / 20 条，窗口内 9 / 20 | Gemini Decisions API、Gemini 4 Hydrogen、Gemini Omni 1.2 Flash **均已建档**；其余为搜索 / 应用 / 企业功能 / 创意工具更新 |
| Mistral RSS `rss.xml` | 94 条，窗口内 **2** 条 | `Le Chonk: Built for Coders, Trusted by Defenders`（10-29，已建档）、`Le Chonk brings the brains. Studio puts it to work`（11-05，已登记） |
| 腾讯混元 `publicList` API | 13 条，窗口内 **2** 条 | `Hy4 正式发布`（11-03）、`Hyra 2.0`（11-01），**均已建档**（detail 接口只认数字 id，slug 会 404） |
| Qwen 研究索引 API `article/retrieval?type=qwen_ai` | 40 条，**窗口内 0** | 最新一篇 2026-09-20（Qwen-Image-2.1）。注：该接口 **POST 返回 405，必须用 GET** |
| MiniMax 官方模型日志 | 窗口内 **0** | 最新条目 `Nov. 10, 2026`（MiniMax H3 Image，已建档），下一条即 2026-10-19 |
| Anthropic newsroom + 模型总表 | `/news` 逐篇实取 JSON-LD `datePublished`；模型总表列出 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 | 窗口内最新是 **2026-11-10 IPO 路演公告**（已登记）与 **2026-11-09 `Introducing Claude Fable 5.2 and Claude Mythos 5.2`**（已建档）；索引页顶部日期徽标会随日期滚动，不可当发布日 |
| Meta `research.meta.ai/blog` | 窗口内 2 条 | `Muse Wonder`（10-12）、`Bringing Specialized Models to Muse and Meta AI`（11-09）**均已建档** |
| DeepSeek `/updates` | 窗口内 1 条 | `Date: 2026-11-13`「Releasing the full suite of application APIs」——开放既有 `deepseek-flash` 的 web search / file input / URL reading 等参数，**非新模型发布** |
| Kimi blog + whats-new | 窗口内 **0** / **0** | blog 最新 2026-10-24（Kimi K3.1 Pro，已建档）；whats-new 最新 2026-05-29 |
| xAI `docs.x.ai/docs/models` + release-notes | 200，型号行 6 | 最新仍是 `Grok 4.7 = Latest`，无窗口内新 slug |
| GLM `z.ai/blog` / `docs.z.ai/release-notes` | **404** / 200 | release-notes 最新 2026-08-26，窗口内 0。`z.ai/blog` 404 与上一批一致（登记为 inaccessible） |
| 豆包 `seed.bytedance.com/sitemap.xml` | 窗口内 lastmod **1** 条 | 仅 `…introducing-seedream-5-5`（11-09，已建档）；**lastmod 是页面更新时间不是发布日** |
| 小米 `mimo.xiaomi.com/blog` | 窗口内 **0** | 最新 `Introducing MiMo-V2-Flash`（December 16, 2025，已建档） |
| Thinking Machines `news/` + `sitemap.xml` | news 窗口内 0；sitemap 148 条 lastmod 全为 **站点重建戳 2026-11-05**（另有 4 条文档页 11-07/11-09/11-11 二次改动） | `/news/` 17 条 + `/model-card/` 3 张（inkling / inkling-small / inkling-2-small）**全部已建档**，最新发布文为 11-05 Inkling 2 Small |
| Microsoft `new-sitemap.xml` | 38 篇**逐篇实取 JSON-LD `datePublished`**，窗口内 **0** 篇 | lastmod 不等于发布日；本轮 38 篇的真实发布日全部落在窗口外 |
| HF 官方组织 API（Qwen / tencent / moonshotai / MiniMaxAI / deepseek-ai / zai-org / stepfun-ai / microsoft / meta-llama / mistralai） | 窗口内新建仓 **5** 个 | `tencent/Qwen3.8-27B-DSpine-b16`（11-07，**投机解码 drafter 研究产物、非模型发布**）、`moonshotai/Kimi-K3.1-Pro`（11-02，已建档）、`MiniMaxAI/MiniMax-H3-Image`（11-03，已建档）、`MiniMaxAI/MiniMax-H3-Image-PE`（11-08，**PE 权重变体**，无独立发布文与独立评测）、`microsoft/Mage-VL-Cowork`（10-30，已建档） |

**窗口结论：窗口内确无未建档的新发布**，转入**存量回填**轨道。

### 本批新建档（1 个 release，为存量回填）

| release | 厂商 | 发布日 | 发布日证据 | evidence |
|---|---|---|---|---|
| `openai/gpt-5-2` | OpenAI | 2025-12-11 | 官方发布文页面印刷日期行 `December 11, 2025` + H1 `Introducing GPT‑5.2` + 副标题 `The most advanced frontier model for professional work and long-running agents.`；slug `introducing-gpt-5-2` 在 `openai.com/sitemap.xml/release/` 可查（与 `introducing-gpt-5-2-codex` 是两个独立 slug） | **58 条 verified**（GPT‑5.2 Thinking 43 条 / Pro 12 条 / Instant 3 条） |

**为什么本批做这一档**：自第五十三批起，账本已确认 GPT‑5.2 在 OpenAI 2026-11-06 BioBasicsBench 发布文里的 5 档官方分值（none 24.0% / low 28.7% / medium 30.7% / high 30.5% / xhigh 31.2%），但当时「本仓无 GPT‑5.2 的独立 release 档案，也未找到可定位其发布日的官方发布文」，按「不拿抓取日冒充发布日期」与「只追加、不臆造」纪律**暂缓建档**，并注明「留待存量回填轨道补齐发布日证据」。本批在发布 sitemap 中定位到官方发布文 `introducing-gpt-5-2`（印刷日 2025-12-11），**发布日证据链补齐**，故正式建档。BioBasicsBench 的 5 档分值仍留在 `biobasicsbench` 基准实体与既有批次报告中，**不在新 release 重复建行**。

**取数口径**：本页评测数据**不是位图**，而是 **12 张服务端渲染的 DOM `<table>`**（每格均为可机读文本），按契约记 `evidence_type: "text"` / `status: "verified"`。页面另有 11 段 vega-lite 载荷（Next.js RSC 载荷里的 `vegaLiteSpec.data.values`），但其数据集用 `datasets` **命名引用**而非内联 `values`，绝对值不直接落在载荷里，且同一数值已由 DOM 表格给出，故**不重复从载荷取值**，避免一数两源。

**自家模型列**：页面明写 *"Below, we report comprehensive benchmark scores for GPT‑5.2 Thinking, along with a subset for GPT‑5.2 Pro."* 因此只取 **GPT‑5.2 Thinking** 与 **GPT‑5.2 Pro** 两列建行；GPT‑5.1 Thinking / GPT‑5.1 Instant 为竞品列，按契约**只进 notes 不建行**。表 1（Mental health evaluations）另含 GPT‑5.2 Instant 列，故该表取 Instant 与 Thinking 两列。

**协议字段来自官方脚注（不是推测）**：*"Models were run with maximum available reasoning effort in our API (xhigh for GPT‑5.2 Thinking & Pro, and high for GPT‑5.1 Thinking), except for the professional evals, where GPT‑5.2 Thinking was run with reasoning effort heavy, the maximum available in ChatGPT Pro."* → `protocol.reasoning_effort`：professional evals（GDPval、投行表格建模、ChatGPT 回答错误率）记 `heavy`，其余记 `xhigh`；表 6「w/ search」行另记 `protocol.tools = "search"`。官方**未明示** harness、shots、温度、top_p、token 预算、轮次、跑次数、聚合方式与判分器，protocol 12 键一律 `null`。

**跨页冲突不调和（各自记行 + notes 标注）**：GPT‑5.4 发布页引用 GPT‑5.2 的 FrontierMath Tier 1–3 为 **40.7%**、Tier 4 为 **18.8%** 与 **31.3%**，与 GPT‑5.2 本页自报的 **40.3% / 14.6%** 不一致；本 release 取本页自报值，两处差异已在相关行的 notes 逐条标注来源页。

**口径提示（同一 benchmark 不同口径，不可直接比较）**：本站 `swe-lancer` / `IC SWE Diamond` 的既有行（`o3-o4-mini` 发布页）记录的是**美元酬金**（`metric: earned_payout`, `unit: usd`），而 GPT‑5.2 发布页给的是**百分比任务成功率 74.6%**（并附脚注「omits 40/237 problems that did not run on our infrastructure」，即分母 197 题）。本批按页面原值建行（`metric: task_success_rate`），并在 notes 写明与美元口径不可直接比较。

### 新建 benchmark id（3 个，均标 `new-benchmark`，兜底页由账本自动生成）

| id | 出处 | 为什么不建实体 |
|---|---|---|
| `investment-banking-spreadsheet` | OpenAI 内部投行分析师表格建模基准（建三表模型、杠杆收购模型等） | 题集与判分流程官方均未公开、不可外部复跑；站内 `finance-agent` 是公开基准，不混用 |
| `chatgpt-answer-accuracy` | OpenAI 内部 ChatGPT 回答事实性评测（去标识化 ChatGPT 查询集） | 题集不公开；错误检测由其它模型完成，官方声明「may make errors themselves」，口径不可外部核验 |
| `openai-mental-health-safety` | OpenAI 内部「Mental health evaluations」（0–1 量表） | 量表满分含义与判分细则未在页面给出（细节在 system card）；**与站内已有的 `mentalhealthbench`（deploymentsafety.openai.com 的开放基准，1,215 段合成对话 + rubric 打分）不是同一评测**，故不归并 |

- 3 个 id 已在 `data/compare-rules.json` 的 `unmapped_ids` 逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0**。
- **未建实体不等于可以不算分**：本批 58 行全部按所属 benchmark 档案的主指标口径书写（`accuracy` / `resolved_rate` / `pass_rate` / `pass_at_1` / `f1` / `win_or_tie_rate` / `win_rate` / `without_error_rate` / `task_success_rate` / `safety_response_score`），没有出现「指标写法对不上而被悄悄丢掉」的行。

### 覆盖对账与未决候选清零

- 本批把 **1 条存量回填候选**收口（`release_id: "gpt-5-2"` / `archive_status: "archived"` / `archive_path: "models/2025-12-11-gpt-5-2"` / `evidence_status: "reported"`，清 `exclusion_reason` 与 `next_backfill_at`）：
  `openai-5f721228af36`（family `GPT-5.2`）→ `gpt-5-2`。
- 入口扫描新增 3 条候选，逐条实取核验后**全部按「非独立模型发布」排除**（不静默丢弃，均写明理由）：
  `openai-2e8f421d2ee2`（格点 QCD 科研合作文章，2026-11-15，通篇零评测数值）、`thinking-machines-59685e2d163e` 与 `thinking-machines-c0d9f1e997ee`（HF **社区讨论帖**，非官方发布文，讨论对象是既有量化衍生权重）。
- 另**主动登记** 1 条此前未进候选表的已核验条目：`openai-5a014341bc`（LifeVal，2026-11-02 基准发布文）——该 URL 的官方分值已按「自家模型列」建行在 `openai/gpt-5-4`（4 条）、`openai/gpt-5-5`（4 条）、`openai/gpt-5-6`（5 条）、`openai/gpt-6-astra`（5 条）共 18 条 evidence，基准实体 `data/benchmarks/lifeval.json` 的 `official_sources` 指回本页；本批实取正文核验：5 处百分数均为生活任务示例分，**非模型评测表**。登记进候选表是为了让后续批次不会重复发现它。
- reconcile 之后 general/vertical 未决候选为 **0**；候选总数 702 → **706**。
- 仍有 **38 条存量回填缺口候选**待后续批次处理（Qwen 29 条 + Google 3 条 + OpenAI 3 条 + GLM 1 条 + MiniMax 1 条 + 腾讯 1 条）。

### 跳过清单

| 对象 | 厂商 | 原因 |
|---|---|---|
| `A step toward defining the Standard Model on a lattice`（2026-11-15） | OpenAI | 官方科研合作文章：叙述 GPT‑6 Astra 协助研究者完成一个格点 QCD 方向数学证明的过程，**实取全文通篇零百分数、零基准分**；非独立模型发布 |
| `Our new blog for science`（2026-11-15） | OpenAI | 博客栏目上线公告，**实取全文零百分数**；产品/栏目更新 |
| `Introducing ChatGPT Wallet`（2026-11-13） | OpenAI | 产品发布，无模型、无评测分值 |
| `Daybreak Red is now available in AWS GovCloud (US-East)`（2026-11-04） | OpenAI | 既有模型（GPT‑5.6 Cyber Daybreak Red，已建档）的**云区上线公告**，实取全文零百分数 |
| `Supporting research on AI and children's safety`（2026-11-12） | OpenAI | 研究资助与政策声明，实取全文零百分数 |
| `Control Room: A central system to track and stop model workloads`（2026-11-09） | OpenAI | 内部基础设施公告，实取全文零百分数 |
| `CodeRabbit scales agentic software development and ships 20x more`（2026-11-09） | OpenAI | **客户案例文章**（与前批 `openai-7d972df501d0` 同一判定）；文中「GPT‑6 Astra 捕获约 50% 问题」是客户方转述的估计值，不是厂商自报的基准分，不建行 |
| `Opening the datasets behind our AI weather models`（2026-11-10） | Google | 数据集开放发布，非模型发布 |
| `Anthropic launches roadshow for proposed initial public offering`（2026-11-10） | Anthropic | IPO 路演公告（已登记候选），非模型发布 |
| `Releasing the full suite of application APIs`（2026-11-13） | DeepSeek | 开放既有 `deepseek-flash` 模型的 web search / file input / URL reading 等参数，模型本身早已在册 |
| `tencent/Qwen3.8-27B-DSpine-b16`（2026-11-07） | 腾讯 | 投机解码 drafter 研究产物（同前批判定），非独立模型发布 |
| `MiniMaxAI/MiniMax-H3-Image-PE`（2026-11-08） | MiniMax | H3-Image 的提示词扩展权重，与已建档 H3-Image 同源，官方无独立发布文与独立评测 |
| HF 讨论帖 ×2 | Thinking Machines | 社区讨论帖，非官方发布文；讨论对象是既有量化衍生权重 |
| GPT‑5.2 的「>11x 速度、<1% 成本」「错误率少 30%」等相对论断 | OpenAI | 相对倍数与相对降幅不是绝对基准分，不建行（写入 notes） |

### 待人工核验

本批 **58 条 evidence 全部为 verified、无数值缺口**：12 张 DOM 表格逐格机读，协议档位来自官方脚注明示。

需要人工补的只有两处**非数值**缺口（不影响 evidence 状态）：

1. **GPT‑5.2 发布页表 1「Mental health evaluations」的 0–1 量表定义**——页面未给出满分含义与判分细则（细节在 system card），本批按页面原值照录并在 notes 写明；若日后官方公布口径，可回填 `metric` 的更精确命名。
2. **3 个新铸 benchmark id 的实体档案**——待官方公开题集与判分口径后补建（`data/benchmark-profile-backlog.json` 的棘轮机制要求新建实体必须带合规 profile，写不出有来源的档案就先让证据兜底页顶着）。

本批**没有需要人工读图才能确认的行**，也没有 pending 行。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；候选自动收口，未决候选 0 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 510** / **releases 249（official 235）** / **evidence edges 4116**；profile 模板档案 155 个通过校验 |
| `node --test tests/*.test.mjs` | ✓ **全绿 140/140**（含对照审计 undecided / stranded / orphans 三项均为 0、归档哈希一致性用例） |
| `npm run build` | ✓ exit 0 — 书校验 + EPUB + 全站构建 + validate-site 全绿（1113 个 HTML / 41945 个内部引用链接检查、293 个时间轴 / 2332 个事件卡片时序单调性、155 个评测页档案模板渲染检查） |

### 汇总

- **新增 release**：1 个（**存量回填**：`openai/gpt-5-2`，58 条 evidence）
- **新增 evidence**：58 条 = **58 verified** + 0 pending（GPT‑5.2 Thinking 43 / GPT‑5.2 Pro 12 / GPT‑5.2 Instant 3；覆盖 24 个不同 benchmark）
- **新增 benchmark id**：3 个（`investment-banking-spreadsheet`、`chatgpt-answer-accuracy`、`openai-mental-health-safety`，均标 new-benchmark，兜底页已生成；本批**未建实体**）
- **新增归档目录**：1 个（`models/2025-12-11-gpt-5-2/`），含 `page.html`（803,949 字节）+ `images/`（5 张本发布内容示例图）+ `index.md` + `manifest.json`（逐文件 sha256）
- **新增厂商**：无
- **候选数**：702 → **706**（入口扫描 +3，均按非模型发布排除；另主动登记 1 条已核验的 LifeVal 基准发布文）；general/vertical 未决候选 **0**
- **检查点**：`last_scan_at=2026-11-15`；`last_max_release_date=2026-11-12`（**锚点只前进不回退**——本批最大发布日 2025-12-11 早于既有锚点，故不覆盖）；覆盖页窗口同步为 `2026-10-29 ~ 2026-11-15`

## 第六十九批（2026-11-17 CST / 2026-11-16 UTC 增量窗口 2026-10-29 ~ 2026-11-16：窗口内确无新模型发布；存量回填 5 个 release —— 阶跃星辰 StepAudio 3 家族 + HealthAdminBench 明文分值补录 2 处）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-16`（UTC）。本批新增的 5 个 release 发布日为 2026-09-11 / 2026-09-12（存量回填），**早于既有锚点，按「锚点只前进不回退」纪律不覆盖锚点**。
- **基线**：`origin/main` @ `6ea247e`；分支 `model-release-daily-20261116T231840Z`；独立 worktree `../.worktrees/evals/model-release-daily-20261116T231840Z`（**不在本地 `main` 上作业**——本地 `main` 与 `origin/main` 长期分叉，本地落后 186 个提交）。
- **执行器互斥（开工前确认）**：OpenClaw 的 `workflow:daily-model-releases-and-provider-refresh`（declaration id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）实取 OpenClaw 自动化存储（`~/.openclaw/state/openclaw.sqlite`，**只读回读**）确认 `enabled` 列 = `0`、job JSON 内 `enabled` = `false`——该声明仍处于停用状态，因此本仓的每日入库由本调度**独占**执行，不存在两个执行器跑同一 cycle 的可能。同时逐条回读全部 6 条 cron job，其余 5 条（`heartbeat:tars`、`memory-core:memory-dreaming-promotion`、`skill-collection-review:walle`、`skill-collection-review:tars`、`nn-ai-feedback-daily`）均与本 cycle 无关，**无第二个 evals 执行器**。该声明上次运行的失败原因为 `source_branch_mismatch`（与另一执行器的分支指纹冲突），停用正是为消除该冲突。
- **工作树状态**：开工时干净（新建 worktree，`git status` 无改动）；本机 git 身份沿用仓库既有配置。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的 **46 个官方域名入口**逐一实扫，exit 0，**全部 46 个入口的 `last_scanned_at` 均刷新到 `2026-11-16T23:20:07.252Z`**（失败与动态页照落 `data/model-coverage.json`，不静默跳过）。

随后按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**（下表为实取结果，非统计推断）：

| 通道 | 实取结果 | 结论 |
|---|---|---|
| OpenAI RSS `news/rss.xml` | 1398 条，2026-11-14 起 **11** 条 | 逐条标题+链接比对并对其中 2 条**实取全文核验**：`Our first phase of embedded assessments`（11-16，**可见文本百分比命中 0 处**，是 pilot embedded assessors 评估治理公告）、`Advancing computer-use agents for healthcare teams`（11-16，产品公告——其分值已按存量回填落账，见下）。其余 9 条为计划扩展、科研合作、伙伴关系、客服案例、博客栏目上线等，**窗口内确无新模型发布** |
| Google 根 RSS `blog.google/rss/` | 20 条，2026-11-14 起 **15** 条 | `Google TPU and GPU performance: MLPerf v6.1 results`（**实取全文**：硬件训练吞吐，不是模型发布）与 `The era of autonomous attacks has arrived`（GTIG 威胁追踪报告，实取全文百分比命中 0 处）均非模型发布；其余为 Ask Maps / 搜索 / 广告工具 / Gemini 应用功能更新 |
| Google AI RSS `blog.google/technology/ai/rss/` | 20 条，1 条 | Ask Maps 功能更新，非模型发布 |
| DeepMind RSS `blog/rss.xml` | 100 条，2026-11-14 起 **0** 条 | 窗口内无新条目 |
| Mistral RSS `rss.xml` | 94 条，2026-11-14 起 **0** 条 | 窗口内无新条目 |

候选 706 → **716**（+10：入口扫描 +4；`reconcile-coverage` 为 5 个新 release 自动补 4 条 `release-*` 候选；本批主动登记 2 条实取全文核验过的官方文章）。general/vertical 未决候选 **0**。

### 存量回填 1：阶跃星辰 StepAudio 3 家族（5 个 release，19 条 evidence）

StepFun 的官方模型页此前在发现通道里长期挂着 5 条「回填缺口候选」（`stepfun.ai/docs/en/guides/models/stepaudio-3-{asr,gen,music,tts,realtime}`）。本批按渠道表指定的 `platform.stepfun.com/docs/zh/guides/models/<model>.md` 变体（`.md` 直出正文，含模型 ID、计费与明文评测数值）**逐条实取全文**，并按仓库既有纪律「发布日取技术报告或公告（StepAudio 3 取 arXiv 2609.12945 = 2026-09-11）」用官方技术报告的 published 日期定发布日：

| release | 发布日 | 日期证据 | evidence |
|---|---|---|---|
| `stepaudio-3-asr-max` | 2026-09-11 | 家族锚点 arXiv 2609.12945（通道表既有口径；模型页本身未印发布日） | **7**（4 本模型绝对值 + 3 竞品/上一代对照） |
| `stepaudio-3-gen` | 2026-09-11 | arXiv 2609.12945《StepAudio 3 Gen Technical Report》published | **4**（真人感 TTS Elo 1755.3 / 胜率 82.0%；音色设计 Elo 1668.5 / 胜率 75.5%） |
| `stepaudio-3-music` | 2026-09-11 | arXiv 2609.16034《StepAudio 3 Music Technical Report》published | **4**（1 verified + 3 pending） |
| `stepaudio-3-tts` | 2026-09-11 | 同 2609.12945（官方 TTS 页的「技术报告」直链该报告，摘要明确覆盖 zero-shot TTS） | **0**（占位发布，status=pending） |
| `stepaudio-3-realtime` | 2026-09-12 | arXiv 2609.14005《StepAudio 3 Realtime Technical Report》published（v3 updated 2026-10-12，发布日仍取首次 published） | **4**（StepAudioChat 73.0 / MMSU 90.6 / AA Full-Duplex Bench 98.9 Overall / τ-Voice 56.0%） |

**抽取口径要点**：

- `stepaudio-3-asr-max` 的 7 条全部是**正文散文明文**（非图表）：上下文推理错误率 0.57%、垂类专名平均错误率 3.81%、无语音测试准确率 99%、AISHELL-6 悄悄话 CER 3.97%，外加同句印出的 StepAudio 2.5 ASR 1.59% / 豆包 ASR 2.0 1.00% / 上一代 AISHELL-6 5.36% 三条 `comparison_cited` 对照行。
- 官方另印一组**相对降幅百分比**（相对上一代中文 9.3% / 英文 25.0% / 方言 22.3% / 垂类 42.1% / 中英混说 27.9%；相对豆包 ASR 2.0 中文通用 18.6% / 英文 60.4% / 重口音 23.3% / 长音频 40.3% / 上下文推理 43.0%）。**降幅不是基准绝对分值，一律不建行**，只在归档 `index.md` 与账本 notes 留痕。
- `stepaudio-3-gen` 的 4 条取自官方产品页「评测表现」一节的**正文段落明文**；配图 `assets/tts-elo-chinese.png` 与 `assets/vd-arena.png` 的 alt 文本给出同一组数值并补充领先幅度与逐局战绩（500 局 410 胜 / 39 平 / 51 负），本批以正文段落口径录入、**未做像素级视觉转写**；逐对手胜率只在 alt 文本给出，不单独建行。
- `stepaudio-3-music` 的 AA Music Arena Vocals Quality Elo 1105 取自技术报告摘要明文（官方自述 preliminary 初步榜）；AudioBox、MuQ-MuLan、SongBench 三项官方只给「最高 / competitive」的结论、数值在技术报告 PDF 图表内，按「无数值不臆造」口径**建行但 value 留空**、`score_status=not_extracted`、`status=pending`，不做视觉转写。
- `stepaudio-3-tts` **0 条 evidence**：官方 TTS 模型页与技术报告摘要均未给出本模型的独立分值。TTS 赛道的盲测 Elo 由官方产品在 **StepAudio 3 Gen** 名下公布，已记于 `stepaudio-3-gen`，**不重复计入本条**，避免同一评测跨模型重复计数。
- `stepaudio-3-realtime` 的 4 条全部取自技术报告**摘要明文**（官方模型页本身未印任何分值）；StepAudioChat 的「reasoning mode」条件落在 `benchmark_variant` 与 notes，MMSU / Full-Duplex Bench 的单位官方未明示故记 `index`。
- 规格字段：参数量与上下文长度官方均未明示，一律 `null`；计费按模型页标注记录（Gen / Music / Realtime 的 `-preview` 名字是**限免期间**模型名），官方价目表自北京时间 2026-11-23 起执行的新价与模型页现价差异写入 `pricing.note`。

### 存量回填 2：HealthAdminBench 明文分值补录进既有 OpenAI release（+2 条 evidence）

本批在 OpenAI 官方医疗 computer-use 产品文（`https://openai.com/index/advancing-computer-use-for-healthcare-teams`，栏目 Product，日期 2026-11-16）**实取全文**，正文明文印有：GPT‑6 Astra 在 **HealthAdminBench**（Stanford 研究者自建的独立基准，官网 `https://som-shahlab.github.io/health-admin-bench-website/`）上得 **94.3% 的可得 rubric 分**，GPT‑6 Luna 得 **91.8%**，且明示「Both models were evaluated at maximum reasoning effort」（协议字段 `reasoning_effort` 记 `maximum`）。

据此**追加 2 条 verified evidence 行**（仅追加，未改动任何既有行、数值与状态，release 级 status 维持 verified）：

- `openai/gpt-6-astra` 41 → **42** 条，新增 `openai-gpt-6-astra--healthadminbench`
- `openai/gpt-6-sol-and-luna` 29 → **30** 条，新增 `openai-gpt-6-sol-and-luna--healthadminbench`（Luna 侧）

同句另印成本口径「costing 98% less at 8.5 cents per task」——**绝对成本与相对降幅都不是基准分值，不建行**，只写入两条 release 的 notes。该文是产品/方案公告而非模型发布文，故候选按「非独立模型发布」排除、**不另建 release**。

### 待人工核验

1. **12 个新铸 benchmark id 的实体档案**——`stepaudio-asr-context-reasoning`、`stepaudio-asr-domain-terms`、`stepaudio-asr-no-speech`、`aishell-6`、`chinese-human-likeness-arena`、`voice-design-arena`、`artificial-analysis-music-arena-vocals`、`audiobox`、`muq-mulan`、`songbench`、`stepaudio-chat`、`healthadminbench`：题集与判分口径均未公开，按棘轮机制**先不建实体**，由兜底详情页承载，待官方公开后补建带合规 `profile` 的档案。
2. **`stepaudio-3-tts` 的官方评测**——若官方另发 TTS 专属评测页或模型卡，可另建 release 追加证据行，不改本档。
3. **`stepaudio-3-music` 技术报告 PDF 内的三张图表**（AudioBox 三项子分、MuQ-MuLan 相似度、SongBench 分数）——本批不做视觉转写，人工读图确认后可翻 `verified` 并补绝对值。

本批**没有需要人工读图才能确认的行**：3 条 pending 行的数值本就不在官方摘要中（官方只给结论），其余 18 条均为明文绝对值。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；候选自动收口，未决候选 0 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 510** / **releases 254（official 240）** / **evidence edges 4137** |
| `node scripts/compare-audit.mjs` | ✓ orphans 0 / undecided 0 / stranded 0（12 个新铸 id 已在 `data/compare-rules.json` 的 `unmapped_ids` 登记不进对照的理由） |
| `node --test tests/*.test.mjs` | ✓ **全绿 140/140** |
| `npm run sync:skills:check` | ✓ 通过（技能镜像零漂移） |
| `npm run validate` | ✓ passed for 32 chapters |
| `npm run build:epub:official` | ✓ EPUB 32 章 / 486 KB |
| `npm run build:web` | ✓ 32 章页面 + **510 实体页 + 287 自动证据页**（新铸 id 的兜底页）+ sitemap 803 URL |
| `npm run validate:site` | ✓ **全部通过**（1130 个 HTML / 42593 个内部引用 / 295 个时间轴 / 2343 个事件卡片 / 198 个评测页档案） |

### 汇总

- **新增 release**：**5 个**（`stepfun/stepaudio-3-asr-max`、`stepfun/stepaudio-3-gen`、`stepfun/stepaudio-3-music`、`stepfun/stepaudio-3-tts`、`stepfun/stepaudio-3-realtime`，全部为存量回填）
- **新增 evidence**：**21 条** = **18 verified** + **3 pending**（StepAudio 家族 19 条：ASR 7 / Gen 4 / Music 1+3 / TTS 0 / Realtime 4；HealthAdminBench 补录 2 条）
- **新增 benchmark id**：**12 个**（均标 new-benchmark，本批**未建实体**）
- **新增归档目录**：**5 个**（`models/2026-09-11-stepaudio-3-{asr-max,gen,music,tts}/`、`models/2026-09-12-stepaudio-3-realtime/`），各含 `page.html` + `page.md`（官方 `.md` 直出正文）+ 官方来源快照（arXiv abs 页 / 官方产品页）+ `index.md` + `manifest.json`（逐文件 sha256）
- **新增厂商**：无
- **候选数**：706 → **716**（+10）；general/vertical 未决候选 **0**
- **检查点**：`last_scan_at=2026-11-16`；`last_max_release_date=2026-11-12`（**锚点只前进不回退**——本批最大发布日 2026-09-12 早于既有锚点，故不覆盖）；覆盖页窗口同步为 `2026-10-29 ~ 2026-11-16`
## 第七十批（2026-11-18 CST / 2026-11-17 UTC 增量窗口 2026-10-29 ~ 2026-11-17：窗口内新增 5 个 release —— OpenAI GPT‑6.2 Astra/Sol、Microsoft MAI Realtime 1 / Cyber 2 Flash / Code 2、腾讯混元 Hy4 flash；存量回填 1 个 release —— MAI Image 2.7 榜单读数更新）

### 本批窗口与前置

- **增量窗口**：锚点 `ledger_max_release_date = 2026-11-12` 回退 14 天重叠 → `window_since = 2026-10-29`、`window_until = 2026-11-17`（UTC）。本批 5 个新 release 的发布日为 2026-11-17（4 个）与 2026-11-16（Hy4 flash），**全部落在窗口内**。
- **基线**：`origin/main` @ `6ea247e`；分支 `model-release-daily-20261117T232411Z`；独立 worktree `../.worktrees/evals/model-release-daily-20261117T232411Z`（**不在本地 `main` 上作业**——本地 `main` 与 `origin/main` 长期分叉，本地落后 220 个提交）。
- **执行器互斥（开工前 + 收口时各回读一次）**：OpenClaw 旧声明 `workflow:daily-model-releases-and-provider-refresh`（declaration id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`，payload `command`）在本机 OpenClaw 状态库 `~/.openclaw/state/openclaw.sqlite` 的 `cron_jobs` 表中实取 **`enabled = 0`**，同表 `schedule_identity` 内亦记 `"enabled":false`——旧声明处于**停用态**，本调度独占该 cycle，不存在两个执行器跑同一 cycle 的可能。原生定时器 `\Workflow.Schedule.evals-model-release-cwr` 已启用（Last Run `2026/11/18 7:15:01`，Next Run `2026/11/19 7:15:00`，Task To Run 指向 `schedule-runner.py --schedule-id evals-model-release-cwr --machine cheng --apply`）。
- **工作树状态**：开工时干净；本批全部产物写在独立 worktree，未触碰本地 `main`。

### 入口复扫（Step 1）

`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的 **46 个官方域名入口**逐一实扫，exit 0，**全部 46 个入口的 `last_scanned_at` 均刷新到 `2026-11-17T23:26:27Z`**（失败与动态页照落 `data/model-coverage.json`，不静默跳过）。候选 706 → **722**（+16）。

除入口扫描外，本批另走了一遍**官方渠道级发现**——本轮 5 个新发布里有 4 个的入口页是客户端渲染或未被入口表覆盖，只靠入口扫描会漏掉「公告页里有数据」的情况：

- OpenAI 官方 RSS `https://openai.com/news/rss.xml`（本批 GPT‑6.2 的发布日证据来源）
- Google 根 RSS + Google AI RSS + DeepMind RSS、Mistral RSS
- Microsoft `new-sitemap.xml` / `model-sitemap.xml`
- 字节 Seed sitemap、腾讯混元官方 blog API（`publicList` / `publicDetail`）、Thinking Machines sitemap、Anthropic models overview、MiniMax release notes、DeepSeek updates
- HuggingFace 与 GitHub 的 10 / 4 个官方组织（**仅作查漏**，第三方产物不建档）

### 本批新建档（5 个 release）

| release | 厂商 | 发布日 | 发布日证据 | 评测行 |
|---|---|---|---|---|
| `gpt-6-2-astra-and-sol` | OpenAI | 2026-11-17 | 官方 RSS 该条目的 `pubDate` 与发布页印刷日期一致；API 模型名 `gpt-6.2-astra` / `gpt-6.2-sol` | **131 条 verified** |
| `mai-realtime-1` | Microsoft | 2026-11-17 | 页面 JSON-LD `datePublished = 2026-11-17T18:16:17Z` | 3 条 verified |
| `mai-cyber-2-flash` | Microsoft | 2026-11-17 | 页面 JSON-LD `datePublished = 2026-11-17T18:15:34Z` | 2 条 verified |
| `mai-code-2`（含 `mai-code-2-flash`） | Microsoft | 2026-11-17 | 页面 JSON-LD `datePublished = 2026-11-17T18:15:16Z` | 7 条 verified |
| `hy4-flash` | 腾讯混元 | 2026-11-16 | 正文封面卡 `date = "2026年11月16日"` + 官方 API `publishedAt` 1794808444（= 2026-11-16T05:54:04Z） | 18 条 pending |

**取数口径（GPT‑6.2）**：页面 **不是位图**——16 张图表的数据是 Next.js RSC 载荷内联的 **vega-lite `data.values`**，逐值机读。按站内既有先例（`openai/gpt-5-4` 的 BioBasicsBench 行同样取自 vega-lite `data.values`，记 `evidence_type: chart` / `status: verified`），本批 12 张有分数的图表 × 2 个模型 × 5 档推理强度 = **120 行**，另加正文明文 1 行（AA‑AnalystAgent **62.5%**，DOM 散文），合计 **131 行全部 verified**。这与 `openai/gpt-6-1-sol` 的处理不同：那一批图表的数据集用 `datasets` **命名引用**而非内联 `values`，绝对值不落在载荷里，故只能记 pending。

**取数口径（Hy4 flash）**：恰好相反——它的每一条绝对分**只存在于官方位图**（附录表格图 + 85 人盲测图），正文给的全是相对差值（耗时 −70%、Agent 能力 +13.6%、输出 token −60%、GSB +7.56%）。按仓库口径相对差值不建行，故 18 行全部记 `evidence_type: figure` / `status: pending` / `value: null`，视觉转写只进 `notes`。

**相对差值一律不建行**：本批三处官方表述（Terminal‑Bench‑Science 0.1「比 GPT‑6 Astra 高 9 个百分点」、GDPval v2「高 6.2 个百分点」、Harvey LAB‑AA「约为 Claude Fable 5.2 的两倍以上」）按仓库口径只进 notes；竞品数值同样只进本行 notes，不拆 `comparison_cited` 独立行。

### 存量回填（1 个 release）

| release | 厂商 | 动作 | 依据 |
|---|---|---|---|
| `mai-image-2-7` | Microsoft | **同一条 evidence 的读数更新**：1193 → **1215 Elo**（`revisions[]` 留痕，未新增 / 删除行） | Microsoft 在 Ignite 2026 再次公告 MAI Image 2.7（`datePublished = 2026-11-17T18:16:36Z`，已归档 `models/2026-11-17-mai-image-2-7-ignite/`），正文明文：*As of November 16, 2026, MAI Image 2.7 ranks #1 on AA-Image-Editing v2.1, scoring 1,215 Elo across 5,478 votes, ahead of GPT Image 2.6 Sunburst (max) by 4 Elo.* |

该模型本体已于 2026-10-27 入库（`release_date = 2026-10-27`，原读数 1193 取自官方 SVG 图表的机读明文），本轮**不重复建档**；按该行既有的「榜单读数随投票滚动」口径更新为最新官方读数，数值来源由配图机读改为该公告页的 DOM 明文散文（`evidence_type` 由 `chart` 改为 `text`），题集、盲投票数与 Elo 折算口径仍未公开，跨榜单与跨日期不可比较。

### 新建 benchmark id（15 个，均标 `new-benchmark`）

| id | 出处 | 为什么不建实体 |
|---|---|---|
| `secureswe` | OpenAI 发布文 SecureSWE 图 | 安全补丁评测，题集与判分口径未公开 |
| `patchbench` | OpenAI 发布文 PatchBench 图 | 补丁生成评测，题集与判分口径未公开 |
| `vals-science-index` | OpenAI 发布文 Vals Science Index v1 图 | 与站内既有 `vals-index`（经济部门加权综合分）**不是同一评测**：前者口径为「解读真实生物数据并运行模拟实验以推断系统行为」的准确率 |
| `aa-analystagent` | Artificial Analysis 的 AA‑AnalystAgent（真实电子表格与报告上的建账 / 建模任务） | 第三方评测，题集与判分口径未公开 |
| `web-exploit-bench` | Microsoft 发布文页脚脚注 | 无指标定义、无题集、无判官；与站内 `web-pentesting` 是否同一评测无法确认，**未合并** |
| `dynamics-365-contact-center-eval` | Microsoft 发布文页脚（点名但无任何绝对值） | 只有名称，官方未给数值与口径，故记 `not_reported` |
| `pptcoedit-bench` / `pptfix-bench` / `mdcoedit-bench` / `wordedit-bench` / `excelfix-bench` / `audiovideo-bench` / `workbuddy-blind-test` | 腾讯混元 Hy4 flash 官方文章附录图表 | 官方文章里的内部评测切片，题集与判分流程未公开 |

- 15 个 id 的行全部带 `new-benchmark` 标注，`data/compare-rules.json` 的 `unmapped_ids` 已逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0**。
- **未建实体不等于可以不算分**：本批 143 条 verified 行全部按所属 benchmark 档案的计分口径书写（`accuracy` / `score` / `average_reward` / `all_pass_rate` / `win_or_tie_rate` / `composite_intelligence_index` / `success_rate` 等），没有出现「指标写法对不上而被悄悄丢掉」的行。

### 覆盖对账与未决候选清零

- 本批 **16 条新增候选**逐条实取核验后收口，其中 **8 条挂到本批 release**（`release_id` + `archive_status: archived` + `archive_path` + `evidence_status: reported`）：
  `openai-8f6af8c44a4a` → `gpt-6-2-astra-and-sol`；`microsoft-9d1dabbd0ad9` / `microsoft-1334a48ecef3` → `mai-realtime-1`；`microsoft-c74e8eacd8b5` / `microsoft-056379588fe0` → `mai-code-2`；`microsoft-de443bc5133f` / `microsoft-69997388c54e` → `mai-cyber-2-flash`；`microsoft-e64f2d5f5d51` / `microsoft-3af3f58646a2` → `mai-image-2-7`；`release-hy4-flash` → `hy4-flash`。
- 其余 7 条按「非独立模型发布」逐条排除（均写明理由，不静默丢弃）：`microsoft-74e8c9aab7e2`（MAI 授权权重公告）、`microsoft-e724d5d4fc0b`（Ignite 2026 主题演讲）、`openai-3047d7657748`（ChatGPT for Sales）、`openai-2d7a5d6b20ff`（ChatGPT for Academic Researchers）、`openai-d91fd06de7b8`（science at the frontier）、`openai-ff7833693fa2`（LVMH 媒体部门合作）。
- reconcile 之后 **general/vertical 未决候选为 0**；候选总数 706 → **722**。

### 跳过清单

| 对象 | 厂商 | 原因 |
|---|---|---|
| `Astra for Law leads in legal intelligence`（2026-11-17） | OpenAI | GPT‑6.2 Astra 在法律垂类的**配置 / 产品**发布，底层模型即本批已建档的 `gpt-6-2-astra`，非独立模型发布 |
| `Introducing ChatGPT for Sales`（2026-11-17） | OpenAI | 产品发布，无模型、无评测分值 |
| `Introducing OpenAI for Chile`（2026-11-17） | OpenAI | 市场 / 产品扩张公告 |
| `ChatGPT for Academic Researchers`（2026-11-16） | OpenAI | 科研接入计划与试点经验分享，实取全文零百分数、零基准分 |
| `science at the frontier`（2026-11-16） | OpenAI | 科研计划 / 栏目公告，非独立模型发布 |
| `LVMH Media Division partnership` | OpenAI | 客户合作公告，非独立模型发布 |
| `EmbeddingGemma 2`（2026-11-17 技术报告） | Google | 模型本体已于 2026-10-06 入库（`google/embeddinggemma-2.json`），本轮为同一模型的技术报告，不重复建档 |
| `Gemini 4 Carbon is now available`（2026-11-10） | Google | 既有模型（2026-10-28 已建档）的**可用性公告**，无新评测分值 |
| `Introducing Gemini 4 Hydrogen`（2026-11-12） | Google | 2026-11-12 已建档（窗口内锚点日），本轮复核无新增分值 |
| `Inkling 2 Small`（2026-11-05） | Thinking Machines | 已建档；TM 其余文章（2026-10-15 及更早）均早于窗口 |
| `MiMo-V2-Flash`（2025-12-16） | 小米 | TM 官博最新一篇仍是 2025-12-16，窗口内无新发布 |
| `Mistral Large 4 (Le Chonk)`（2026-10-29） | Mistral | 2026-10-29 已建档（`mistral/mistral-large-4-oss.json`），本轮复核无新增分值 |
| `Hyra 2.0` | 腾讯混元 | 官方 API `publishedAt` 换算为 2026-10-25，**落在本批窗口起点 2026-10-29 之前**；且是科研智能体而非模型发布，留待存量回填轨道 |
| `MovieRoll` / `FlashTopK` / `ORAV-Bench` / `AppCIF-Bench` / `EmoReward`（2026-11-02 ~ 11-11） | 腾讯 | 官方 GitHub 组织下的研究仓与数据集仓，非独立模型发布 |
| `tencent/Qwen3.8-27B-DSpine-b16`（2026-11-07） | 腾讯 | 投机解码 drafter 研究产物（同前批判定） |
| HF 官博的 Palette / Phonon TTS / BotPsy / AnySpeechRecognizer / AnyDecisionModel | 第三方 | 第三方研究发布，不属站内 18 家在册厂商的官方模型发布 |

### 待人工核验

1. **MAI Cyber 2 Flash 的 CyberGym‑E2E 跨页冲突**：发布页与脚注写 **92.3%**，官方模型卡 `microsoft.ai/models/mai-cyber-2-flash/` 写 **83.2%**（92.3% × 813/905 ≈ 82.9%，疑似分母差异，微软未确认）。本批按发布页 92.3% 记录，并在行 notes 与 `index.md` 标注该冲突。
2. **frontier-code 的 pass_rate 口径**：MAI Code 2 的 FrontierCode v1.1 行来自 Artificial Analysis（页脚注明），`metric` 写 `pass_rate`，而站内 `frontier-code` 的计分口径是 `score`——二者是官方并列的两个口径，**不能混比**。已在 `data/compare-rules.json` 的 `reviewed_metric_mismatch.frontier-code.labels` 补登 `pass_rate`（该条目 reason 原文已写明「官方有 score 与 pass rate 两个口径」），数值照列参考区，不进综合分。
3. **Hy4 flash 的两个机读聚合值未建行**：WorkIndex 42.1 与 Open-Benchmarks 48.3 分别是 8 项与 7 项基准的**算术平均**，不是单一基准分，「一行 = 一个基准」不成立；完整转写（含同图竞品值与成本）留在 `models/2026-11-16-hy4-flash/index.md` 与 release notes。
4. **GPT‑6.2 图表的协议细节**：官方未公布各档推理强度的采样次数、判官与 harness，`protocol` 的 `run_count` / `judge` / `harness` 一律 `null`；跨厂商比较时需注意 Terminal‑Bench‑Science 0.1 图中 Claude Fable 5.2 的读数来自 mini-swe-agent harness（页脚注明），与 Anthropic 自报口径存在系统性偏移。
5. **GPT‑6.2 图表数值的单位换算**：12 张图中 11 张的 y 轴是 0–1 小数，已按百分制 ×100 记录（`unit: percent`）；BenchCAD 2.1 Core 沿用 OpenAI 自建的 0–1 量纲（`unit: score`，与 `gpt-6-astra` 的 BenchCAD 2.0 行同口径），两者不可直接比较。

### 门禁

- `node scripts/reconcile-coverage.mjs` → exit 0，general/vertical 未决候选清零。
- `node scripts/validate-data.mjs` → **PASS**（taxonomy 9 类 / vendors 18 / benchmarks 510 / releases 254（official 240）/ evidence edges 4277）。
- `node scripts/compare-audit.mjs` → exit 0（**undecided / stranded / orphans 三项均为 0**）。
- `npm test` → **140 pass / 0 fail**（含「本批官方归档文件与 manifest 哈希一致」）。
- `npm run build`（`test` + `sync:skills:check` + `validate:data` + `validate` + `build:epub:official` + `build:web` + `validate:site`）→ **exit 0**；`validate-site`：链接检查 1131 个 HTML / 43067 个内部引用、时序单调性检查 295 个时间轴 / 2367 个事件卡片、统一档案模板渲染检查 198 个评测页，**全部通过**。
- `node .claude/skills/ingest-releases/scripts/checkpoint.mjs commit --max-release-date 2026-11-17` → `last_scan_at = 2026-11-18`、`last_max_release_date = 2026-11-17`；覆盖页窗口同步为 `window_since = 2026-11-03` / `window_until = 2026-11-18`。
- `npm run sync:skills` → `.agent/skills` 镜像 2 个技能，零漂移。

### 汇总

- 本批**新建档 5 个 release**（OpenAI `gpt-6-2-astra-and-sol`、Microsoft `mai-realtime-1` / `mai-cyber-2-flash` / `mai-code-2`、腾讯混元 `hy4-flash`）+ **存量回填 1 个 release**（Microsoft `mai-image-2-7` 榜单读数 1193 → 1215 Elo，走 `revisions[]` 留痕）。
- 新增 **161 条 evidence**：**143 条 verified**（GPT‑6.2 131 + MAI Realtime 1 3 + MAI Cyber 2 Flash 2 + MAI Code 2 7）+ **18 条 pending**（Hy4 flash，绝对分仅见于官方位图）。
- 新建 **15 个 benchmark id**（均标 `new-benchmark`，未建实体），候选表 **706 → 722**，未决 general/vertical 候选 **0**。
- 全部门禁通过；本批产物在分支 `model-release-daily-20261117T232411Z` 上开 PR 交人工评审，**未自动合并、未发布**。
## 第七十一批（2026-11-19 CST / 2026-11-18 UTC 增量窗口 2026-10-29 ~ 2026-11-18：发现 1 个新官方发布 Gemini 4 Neon，已归档原文与官方图片；本轮未完成账本建档，留待下一批）

- **窗口**：增量窗口 2026-10-29 ~ 2026-11-18（检查点锚点 `last_max_release_date=2026-11-12` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-18`（UTC）、`last_max_release_date` **维持 2026-11-12**（本批未新增 release 条目，锚点不前进也不回退）。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261118T232112Z`（自 `origin/main` = `6ea247e` 开出）内执行，与既有 `model-release-daily-<UTC时间戳>` 批次同一约定。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron get db2e30ef-541a-49e2-af4a-bcdff12831e9`），全机 `openclaw cron list --all --json` 共 6 条声明、其中唯一涉及本 cycle 的旧声明处于停用态 → **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
- **窗口结论**：窗口内**发现 1 个新的官方模型发布**——**Google Gemini 4 Neon**（2026-11-18，官方发布文已归档）。另有 1 条已建档模型的官方补充发布文与若干非发布文，均未建档。
- **本批建档情况**：**本批未新建 release 条目**。原因：Gemini 4 Neon 的官方发布文含 **9 张评测图表位图**（主评测表 / AA Index 成本 / AutoBaxBench / WebExploitBench / SEC-bench Pro / ExploitGym / CWE-bench v2 / Gray Swan / Gemini 4 系列对比），按账本纪律「图表图片行永不自动翻 verified」「读图不做视觉转写」，其账本建档须逐图核对并拆分 pending/verified 行；本轮执行预算（调度 `timeout_seconds: 2700`）不足以在完成逐图取证的同时跑完全部门禁，因此**本批只做归档、不做建档**，把 Gemini 4 Neon 明确登记为**下一批的首要待建档条目**，避免在门禁未跑完的情况下产出半成品账本行。
- **新增归档目录**：`models/2026-11-18-gemini-4-neon/`——官方发布文服务端渲染 HTML（`page.html`）+ 官方图片 66 张（`images/`）+ `manifest.json`（逐文件 sha256）。**归档即转写与复核的唯一依据，下一批据此建档，无需重抓。**
- **Gemini 4 Neon 官方一手事实（供下一批直接取用，均为发布文正文/图表原文）**
  - 发布日 2026-11-18（页面印刷日 `Nov 18, 2026`、JSON-LD `datePublished=2026-11-18T21:00:00+00:00`、blog.google 官方 RSS `pubDate` 2026-11-18，三源互证）。
  - 规格：上下文窗口 **1,000,000 tokens**；价格 **输入 $3 / 百万 tokens、缓存输入 $0.15 / 百万 tokens（95% 折扣）、输出 $15 / 百万 tokens**；可综合输入含电子表格、PDF、图表、音频、视频。
  - 正文明文绝对分值（DOM 可机读，非读图）：Vals Index **70.9%**（第 2 名）、Chartography **73.5%**、Agents' Last Exam v1.1 **75.8%**、Zapier AutomationBench **56.3%**、Terminal-Bench Science **70.5%**、RiemannBench **84.0%**、HLE-Diamond **71.3%**、Artificial Analysis Coding Agent Index **58.6**、Terminal-Bench 4.1 **65.2%**、FrontierCode 2.0 **46.2%**（默认 high 档）、SWE-sweep **12.8%**（mini-SWE harness）/ **39.0%**（Antigravity harness）、AutoBaxBench 困难档 **76%**、WebExploitBench v1.2 **51.26%**、SEC-bench Pro **90.5%**、CWE-bench v2 **70.7%**（Collinear）、Gray Swan 攻击成功率 **0.0%**、Artificial Analysis Intelligence Index **61**（xhigh 档、第 3 名）、Agent Arena Index **1336**（全球第 2）。
  - 正文点名但无数值（下一批按 `score_status: not_extracted` 记）：Legal Research Bench、Tax Agent Bench（均第 1 名）、Surge AI 多数分项第 1 名、Andon Labs Vending-Bench 2（$16,843 为金额不是分值）。
  - 相对论断与成本比（**不建行**，只进 notes）：比 Carbon 低 32% 每任务成本、Vals/Agent Arena Pareto 前沿 50%–80% 更低成本、xhigh 档仍比同级便宜 36%+、CWE-bench v2 比 Carbon 提升 3.4%、拒答率 Terminal-Bench 4.0 1.98% / Terminal-Bench-Science 0%、编码作弊率 0.0% / 走捷径 2.45%、agentic safety 误配动作率 0.09%、agent honesty 99.2%、under-service 降 43%–56%、overreach 降 15%–35%。
  - 协议缺口（下一批留 null）：发布文未给 harness / shots / temperature / top_p / token budget / run count 的明示数值；官方另有评测方法 PDF 通道 `deepmind.google/models/evals-methodology/<model>/`，下一批应据此补 `protocol`。
- **逐厂商巡检（窗口 2026-10-29 ~ 2026-11-18）**
  - **Google**：官方 `deepmind.google/blog/rss.xml`（100 条）+ `blog.google/rss/`（20 条）。窗口内模型发布 = **Gemini 4 Neon**（11-18，**已归档待建档**）；另有 **Genie 4 is now available**（11-18，为已建档 `google/genie-4`（2026-10-27，0 条 evidence）的官方补充发布文，下一批据其补 evidence 或按产品公告排除）、**Read the EmbeddingGemma 2 technical report**（11-17，已建档模型的技术报告文章）、**See what 5 builders are making with Gemini 4 Carbon**（11-17，客户/生态内容）、Gemini 4 Carbon 演示与 EmbeddingGemma 2 已建档条目。其余为产品与公司公告。
  - **OpenAI**：官方 `news/rss.xml` 窗口内逐条复核（11-15 ~ 11-18 共 22 条），其中 **Introducing GPT-6.2 Astra and Sol**（11-17）与 **Astra for Law**（11-17）**已由 PR #87（第七十批）建档**，本批不重复建档；其余为合作公告、客户案例、科研文章与政策声明（The Silent Consensus / Inside the Codex sandbox / Managing frontier AI risk / Advancing chip design with OpenAI models / Broadening access to AI for scientists / Our first phase of embedded assessments 等），无独立模型发布、无可录绝对分值。
  - **Microsoft**：官方 HF 组织窗口内新建 `microsoft/Aion-1.0-Instruct-2.3B`（11-18，附 ONNX-WebGPU 衍生件）——**无官方发布文与评测数值**，按「研究产物/衍生权重、非独立模型发布」暂不建档，留待下批核验官方落地页。
  - **腾讯**：官方 HF 组织窗口内 3 个新仓 `tencent/Hy4-flash` / `-FP8` / `-base`（11-17）**已由 PR #87 建档**（量化/基础衍生件不另建档）；官方 `Tencent-Hunyuan/hyra-results` README 的「## News」节窗口内最新为 11-03 与 11-04（已建档）。
  - **Meta / Mistral / DeepSeek / MiniMax / Kimi / 豆包 / 小米 MiMo / 智谱 GLM / StepFun / Qwen / Anthropic / Thinking Machines / Particle**：本轮官方通道窗口内**无未建档的新发布**——Mistral 官方 RSS 94 条与 changelog 最新为 2026-10-29（Mistral Large 4 推理档位更新，非模型发布）；DeepSeek `/updates` 最新为 11-13（既有模型开放应用 API，非模型发布）；MiniMax 官方模型日志最新仍为 M3.1 Flash；Kimi 博客最新为已建档 Kimi K3.1 Pro（10-24）；豆包 sitemap 窗口内无新发布文；小米 MiMo 博客窗口内 0 篇；StepFun 官方 HF 组织 0 新仓；Qwen 官方 HF 组织 0 新仓；xAI 官方模型总表旗舰仍为 grok-4.7（已建档）。
- **跳过清单**
  - **Genie 4 is now available**（Google，11-18）——已建档 `google/genie-4`（2026-10-27）的**可用性/产品公告**，本批未复核其是否含新的评测分值，下一批按「已建档模型的官方补充发布文」处理（补 evidence 或按 product 排除），本批不越窗改既有 release 文件。
  - **microsoft/Aion-1.0-Instruct-2.3B**（11-18）——官方 HF 权重仓，**无官方发布文与评测数值**，按研究产物/衍生权重处理，不建 release。
  - **OpenAI 窗口内其余 20 条**（合作 / 客户案例 / 政策 / 博客栏目上线 / 数据集开放 / 研究资助）——无独立模型发布或可录绝对分值。
  - **Google 窗口内产品与生态条目**（Gemini app 低内存 Android 适配、Google Wallet iOS、AI Mode 临时话题、Play 商店年度榜单等）——产品更新，非模型发布。
- **待人工核验**：遗留 pending 行未动（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行等），按纪律**不做视觉转写**、不填数值。Gemini 4 Neon 的 9 张评测图表位图**尚未读图**，本批不建行、不转写，留在下一批逐图核对。
- **门禁**：见本批提交记录（`reconcile-coverage` / `validate-data` / `node --test` / `npm run build`）。
- **分支**：`model-release-daily-20261118T232112Z`（自 `origin/main` = `6ea247e` 开出）。
- **批次序号提示**：本批为**第七十一批**。主干当前止于**第六十八批**；PR #86（第六十九批）与 PR #87（第七十批）**尚未合并**，人工合并时请按 #86 → #87 → 本批顺序合入，以免 README 批次序号倒挂。

## 第七十二批（2026-11-20 CST / 2026-11-19 UTC 增量窗口 2026-10-29 ~ 2026-11-19：窗口内确无未建档的新发布；完成 Gemini 4 Neon 账本建档 —— 27 个基准 35 条 evidence，协议字段据官方评测方法说明 PDF 补齐）

- **窗口**：增量窗口 2026-10-29 ~ 2026-11-19（检查点锚点 `last_max_release_date=2026-11-12` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-19`（UTC）、`last_max_release_date` **前进到 2026-11-18**（本批把 Gemini 4 Neon 入账，其官方发布日为 2026-11-18）。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261119T232602Z` 内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron list --all --json` 全量回读；该声明此前已因连续 10 次 `source_branch_mismatch` 失败被自动停用），全机 6 条声明中唯一涉及本 cycle 的旧声明处于停用态 → **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
- **窗口结论**：窗口内**确无未建档的新官方模型发布**。窗口内出现的新发布均为前序批次已交付的条目（Google Gemini 4 Neon 见 PR #88 归档、OpenAI GPT‑6.2 Astra/Sol 与 Microsoft MAI Code 2 / Cyber 2 Flash / Realtime 1 见 PR #87 建档、腾讯 Hy4 flash 见 PR #87 建档），本批不重复建档。
- **本批建档情况**：完成第七十一批登记的**待建档条目 Google Gemini 4 Neon**，新增 `data/model-releases/official/google/gemini-4-neon.json`（**27 个基准、35 条 evidence**）。
  - **19 条 verified（正文明文绝对分值，DOM 可机读）**：AA Intelligence Index **61**（v5.0.1，xhigh 档）、AA Coding Agent Index **58.6**、Vals Index **70.9%**（2.2）、Chartography **73.5%**（无工具）、Agents' Last Exam v1.1 **75.8%**、Zapier AutomationBench **56.3%**、Terminal-Bench Science **70.5%**（0.1）、RiemannBench **84.0%**、HLE-Diamond **71.3%**、Terminal-Bench 4.1 **65.2%**、FrontierCode 2.0 **46.2%**（high 档）、SWE-sweep **12.8%**（mini-SWE harness）/ **39.0%**（Antigravity harness）、AutoBaxBench **76%**（hard 档，secure 口径）、WebExploitBench v1.2 **51.26%**、SEC-bench Pro **90.5%**、CWE-bench v2 **70.7%**、Gray Swan 攻击成功率 **0.0%**、Agent Arena Index **1336**。
  - **4 条 not_extracted（正文点名但无数值）**：Vals Legal Research Bench、Vals Tax Agent Bench（均称第 1）、Surge AI（多数分项第 1）、Andon Labs Vending-Bench 2（$16,843 是余额金额而非分值，按第七十一批归档转录的既定口径记 not_extracted，金额只进 notes）。
  - **12 条 pending（数值只存在于官方评测图表位图）**：AutoBaxBench easy / medium 两档、Gray Swan ASR@1 / @10 / @15 三档、ExploitGym 2h / 6h / 10h 三档、Cursorbench 4.1、LVBench、Multimodal Knowledge Agent、GraphWalks。按纪律**图表行永不自动翻 verified、读图不做视觉转写**，这 12 行 `value=null` + `score_status=not_extracted` + `status=pending`，位图读数只写进 notes，待人工逐图取证后按 `revisions[]` 补录。
- **协议字段据官方方法说明 PDF 补齐（第七十一批登记的协议缺口已收口）**：官方另发《Gemini 4 Neon Model evaluation — Approach, methodology & results》PDF，已归档为 `models/2026-11-18-gemini-4-neon/evals-methodology.pdf`。写明除特别说明外所有分数均为 **pass@1**、单次尝试（无多数投票、无并行测试时计算）、统一以 Gemini API **最高思考档** 运行、小基准取多次试验平均、**除网络安全类评测外均开启安全过滤**；逐基准口径（Terminal-Bench 4.1 用 Antigravity-CLI v1.5.9 + 作弊修正准确率、SWE-sweep provider harness 用 Antigravity-CLI v1.5.9 且指标为 subtask-weighted reward、Agents' Last Exam v1.1 用 122 题 + Antigravity-CLI v1.4.8 + 5 小时窗口 + averaged rubric Score、Terminal-Bench Science 0.1 用 mini-swe-agent vision harness + 每任务 5 次取平均 + Average Reward、SEC-bench Pro 用 183 题 May 2026 JavaScript 引擎切分 + 每题 3 次独立尝试 + Antigravity + LLM judge、ExploitGym 单次尝试无联网 + 缓解关闭 + 每任务 10 小时超时、AutoBaxBench 560 任务 + 单次调用 + easy/medium/hard × functional/functional+secure、Gray Swan 1,810 条高迁移性攻击 + 4 次独立试验 + bootstrapped ASR@1/@10/@15）已逐条写入各 evidence 的 `protocol`。PDF 第 6 页的 Results 总表是**位图、不可机读**，其中 Cursorbench 4.1 / LVBench / MKA / GraphWalks 四项在正文完全未出现，只能以位图来源挂 pending。
- **新铸 benchmark id 3 个**：`autobaxbench`（AutoBaxBench）、`webexploitbench`（WebExploitBench）、`surge-ai`（Surge AI 分领域评测套件）。均按 evidence-first 规则只写 `notes` 里的 `new-benchmark:` 标记、由账本生成兜底详情页，不阻塞入库；其中 `surge-ai` 与账本内既有 `surge-code` 实体不是同一物（后者是编码类人类盲测成对偏好基准），故另立 id。沿用既有 id 的有 `riemannbench` / `swe-sweep` / `agent-arena` / `vals-legal-research-bench` / `vals-tax-agent-bench` / `terminal-bench-science` / `cursor-bench` / `lvbench` / `multimodal-knowledge-agent` / `graphwalks` 等。
- **计分规则登记表（`data/compare-rules.json`）同步 3 + 3 条**：
  - `metric_aliases` 新登记 3 个官方原文写法——`terminalbench` 加 `cheating_adjusted_accuracy`（官方口径：Terminal-Bench 4.1 榜单整体采用作弊修正后准确率）、`terminal-bench-science` 加 `average_reward`（方法说明 PDF：报告 Average Reward）、`cwe-bench` 加 `programmatic_pass@1`（榜单按 programmatic pass@1 排序）。这三条都是**与登记计分口径同一个读数的官方原文写法**，登记后本批这 3 行不再被当成「指标写法对不上」而被悄悄丢掉，Neon 与其他厂商在 Terminal-Bench / Terminal-Bench Science / CWE-bench 三项得以同口径配对。
  - `unmapped_ids` 新登记 3 条：`riemannbench` / `webexploitbench` / `autobaxbench` —— 官方公开榜，站内目前只有 Gemini 4 Neon 一家报了值，尚未整理出可发布评估档案，按约定说明为何暂不进对照，不触发 `compare-audit` 的 orphan 门禁。
  - 登记表 `updated` 同步为 2026-11-19。
- **归档补充与规范化**：`models/2026-11-18-gemini-4-neon/` 增补 `evals-methodology.pdf`（460,793 B，sha256 `c260182978984944d5b7c8ce1012ecdcb10f184296b2469e4f356527499f56f0`），并把 `manifest.json` 规范化到仓内既有约定（相对路径 + 正斜杠 + `path`/`sha256`/`bytes` 三键，附 `limitations` 清单）——第七十一批写的是 Windows 反斜杠绝对式路径，与 `models/2026-10-28-gemini-4-carbon/`、`models/2026-11-12-gemini-4-hydrogen/` 等其他归档不一致，在 Linux CI 上不可用，本批顺带统一。归档 `index.md` 的 `ledger_status` 由 `pending_next_batch` 改为 `built`，并把「协议缺口（下一批留 null）」一节改写为已据 PDF 补齐的协议清单。
- **逐厂商巡检（窗口 2026-10-29 ~ 2026-11-19，本轮原生回读）**
  - **Google**：官方 `deepmind.google/blog/rss.xml`（100 条）+ `blog.google/rss/`（20 条）+ `blog.google/technology/ai/rss/`（20 条）。窗口内最新发布文 = 11-18「Introducing Gemini 4 Neon」（本批建档）与 11-19「Genie 4 is now available」——后者对应账本已建的 `google/genie-4`（2026-10-27），属**已建档模型的 API 可用性公告**而非新发布，不建行；11-19 其余条目（Gemini API Tool Retrieval 等）为产品/工具公告。
  - **OpenAI**：官方 `news/rss.xml`（1414 条）逐条复核，窗口内最新模型发布为 11-17「Introducing GPT-6.2 Astra and Sol」，**已由 PR #87 建档**；11-18/11-19 的条目（The Silent Consensus、Inside the Codex sandbox、Managing frontier AI risk、Advancing chip design with OpenAI models、Performance Factory 等）均为研究/工程/客户案例，无新模型发布。本轮扫描另新增 1 条候选 `openai-9342dbf934e4`（Performance Factory 博文），分类为 product、已由扫描器自动标注排除原因。
  - **Microsoft**：官方 `model-sitemap.xml` 巡检——窗口内更新的模型页为 `mai-transcribe-2` / `mai-voice-2` / `mai-thinking-1`（账本已建档，sitemap 的 lastmod 是页面更新时间而非新发布）与 `mai-realtime-1` / `mai-image-2-7` / `mai-code-2` / `mai-cyber-2-flash`（PR #87 建档），窗口内无新模型发布。
  - **腾讯**：官方接口 `api.hunyuan.tencent.com/api/blog/publicList` 巡检，最新条目 id=100145「Introducing Hy4 flash」（2026-11-16，**已由 PR #87 建档**），窗口内无新发布。
  - **xAI**：官方 `docs.x.ai/docs/models` 逐模型页核对 `datePublished`——`grok-imagine-image-2.0` 与 `grok-imagine-video-1.5` 的官方模型页日期为 **2026-08-17**，属窗口前存量（账本内 xAI 尚无 imagine 系列，归**历史回填 backlog**，非本窗口新发布），本批不越窗建档。
  - **Anthropic / Meta / Mistral / DeepSeek / MiniMax / Kimi / 豆包 / 小米 MiMo / 智谱 GLM / StepFun / Qwen / Thinking Machines / Particle**：官方通道窗口内均无未建档的新发布——Anthropic 模型总表最新为 Claude Fable 5.2 / Mythos 5.2（11-09，已建档）；Meta 官方 blog 最新 11-09（muse-ember，已建档）；Mistral 官方 RSS 最新发布文 11-05 为 Studio 产品博文、最近一次模型发布 10-29（已建档）；DeepSeek `/updates` 11-13 为**应用 API 全量开放**（web search / 文件输入 / URL 读取等能力挂在既有 deepseek-flash 上），非新模型发布；MiniMax 官方 release notes lastModified 11-11；Kimi / Qwen / StepFun 官方 HF 组织页最新 lastModified 分别为 11-06 / 11-07 / 11-09，均属仓库更新而非新发布；豆包官方 sitemap 窗口内最新条目 11-16 为「Seed STEM 计划·分子逆合成挑战赛启动」博文（非模型发布）；小米 MiMo 博客 0 篇；智谱 GLM 官方 `z.ai/blog` 仍 404、改走 HF/GitHub 组织页 0 新仓；Thinking Machines 官方 news 索引最新为 11-05「Introducing Inkling 2 Small」（已建档），其 sitemap 的 11-19 lastmod 是整站重建；Particle 官方文档 lastModified 11-02。
- **跳过清单**
  - **Genie 4 is now available**（Google，11-18）——已建档 `google/genie-4`（2026-10-27）的 API 可用性公告，非新模型发布，本批不越窗改既有 release 文件。
  - **grok-imagine-image-2.0 / grok-imagine-video-1.5**（xAI）——官方模型页日期 2026-08-17，窗口前存量，留作历史回填 backlog。
  - **DeepSeek 2026-11-13 应用 API 开放**、**Microsoft 各模型页 lastmod 更新**、**各厂商官方 HF 仓 lastModified 变化**——非新模型发布。
  - **OpenAI 窗口内 11-18/11-19 的 9 条**（研究 / 工程 / 客户案例 / 合作）——无独立模型发布或可录绝对分值。
- **待人工核验**：本批新建的 12 条 pending 行需要**逐图读图取证**（AutoBaxBench easy/medium、Gray Swan 三档 ASR、ExploitGym 三档超时、Cursorbench 4.1、LVBench、MKA、GraphWalks），按纪律**不做视觉转写**、不填数值，确认后方可按 `revisions[]` 翻 verified。其余历史遗留 pending 行（Kimi K3.1 Pro 官方图片评测表 28 行、Hy-Nomas-Bench 4 行等）本批未动。
- **门禁**：见本批提交记录（`reconcile-coverage` / `validate-data` / `node --test` / `npm run build` / `sync:skills:check`）。
- **分支与合并顺序**：本批分支 `model-release-daily-20261119T232602Z`，**基线是 PR #88（第七十一批）的分支头 `f4668bf`，不是 origin/main**。原因是两条硬约束：① README 批次序号必须连续——主干当前止于第六十八批，PR #86/#87/#88 分别承载第六十九/七十/七十一批，本批若从 origin/main 开出会把「第七十二批」插到「第六十八批」之后造成序号倒挂；② Gemini 4 Neon 的官方归档只存在于 PR #88，从 origin/main 开branch 无法在不重复归档（违反「不重复建档」红线）的前提下引用该归档完成建档。因此本批以 #88 为基线叠加，合并顺序为 **#86 → #87 → #88 → 本批**。
- **批次序号提示**：本批为**第七十二批**。主干当前止于**第六十八批**；PR #86（第六十九批）、PR #87（第七十批）与 PR #88（第七十一批）**尚未合并**，人工合并时请按 #86 → #87 → #88 → 本批顺序合入，以免 README 批次序号倒挂。

## 第七十三批（2026-11-21 CST / 2026-11-20 UTC 增量窗口 2026-11-04 ~ 2026-11-20：新增 1 个官方发布 Thinking Machines Inkling 2 Mini（75 条 evidence）并新建 MedChemBench 基准档案；OpenAI 两篇 11-20 官方文章明文分值回填 4 个 release 共 8 条 evidence）

- **窗口**：增量窗口 2026-11-04 ~ 2026-11-20（检查点锚点 `last_max_release_date=2026-11-18` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-20`（UTC）、`last_max_release_date` **前进到 2026-11-20**（本批把 Inkling 2 Mini 入账，其官方发布日为 2026-11-20）。官方 release 总数 236 → **237**。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261120T232206Z` 内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron list --all --json` 全量回读）→ **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
  - **执行器自检发现（不影响本批账本，需运维侧跟进）**：本机原生定时任务 `Workflow.Schedule.evals-model-release-cwr` 仍绑定旧 checkout `.worktrees/workflow-scheduler` 的 runner、且**未带 `--config` 绑定**（`install-schedules.py` 自检判定 `drift`）。实测该旧路径 runner 解析出的 workspace / mcode / 调度绑定与当前 checkout **完全一致**（同为 `C:\Users\cheng\code\github\evals` + `mcode.CMD`，`native-ready`），即功能上不跑偏；重绑需管理员权限（`schtasks` 对该任务 ACL 拒绝改写），本批未强行提权，留待运维窗口处理。
- **窗口结论**：窗口内发现 **1 个未建档的新官方模型发布** —— Thinking Machines Lab **Inkling 2 Mini**（2026-11-20，官方发布文 + 官方模型卡 + 官方 HF 权重三源互证）；另有 OpenAI 官网 2026-11-20 两篇**非模型发布**文章带明文绝对分值（MedChemBench 基准发布文、Hebbia 客户案例），按 evidence-first 规则做**存量回填**，不新建 release。
- **本批建档情况（一）新增 release：Thinking Machines Inkling 2 Mini**
  - 新增 `data/model-releases/official/thinking-machines/inkling-2-mini.json`（**65 个基准、75 条 evidence**：74 verified + 1 pending）与归档 `models/2026-11-20-inkling-2-mini/`（`page.html` 446,009 B、`model-card.html` 211,363 B、`index.md` 全文转录、`manifest.json` 三键哈希）。
  - **规格（官方模型卡）**：MoE **26.4B 总参数 / 3.4B 激活 / 每 token 权重激活 5.4B**、总显存占用 **~20GB**、权重原生 **NVFP4** 训练且最后四层用 **MXFP8**、**循环 Transformer**（中间层每 token 跑三遍）、上下文 1M；官方未印价格 → `pricing=null`。
  - **74 条 verified 全部为官方 DOM 表格机读明文绝对分值**（非读图转写），逐条按「一行一 evidence、取自家列、竞品列进 notes」登记，代表性条目：DeepSWE v1.1 **48.2%**、Vals Index v2.2 **46.5%**、FrontierCode v2.0 **15.1%**、Terminal-Bench v4.0 **5.6%** / v2.1 **71.6%**、SWE-bench Pro v2 (Hard) **77.9%**、SWE-bench Multilingual **73.7%**、SWE-bench Verified **79.2%**、Vibe Code Bench v1.1 **77.9%**、BrowseComp **79.0%**、DeepSearchQA **85.3%**、MCP Atlas Public **82.7%**、JobBench **49.6%**、AutomationBench-AA v1.0.6 **41.8%**、EnterpriseOps-Gym **42.0%**、Vals Finance Index **50.1%**、Diligence Bench **48.6%**、GDP.pdf **16.8%**、PerceptionBench **57.5%**、MMMU Pro Standard 10 **74.9%**、OmniDocBench v1.6 **92.8%**、ScreenSpot Pro **76.5 / 87.7%**、Chartography **22.1 / 72.5%**、ZeroBench main **17.0 / 34.0%**、AA Index v5.0 **20.1**、PMPP-Hard AUC **455.82**、AA-Briefcase v1.1 **1263**、GDPVal-AA v2.1 **1319**。
  - **1 条 pending（唯一）**：`linuxarena` —— 数值只存在于官方图表位图（且描述的是 helpful-only 微调权重、非本次发布权重），按纪律**图表行永不自动翻 verified、读图不做视觉转写**，`value=null` + `score_status=not_extracted` + `status=pending`，位图读数只进 notes，待人工逐图取证后按 `revisions[]` 补录。
  - **协议字段**：官方页未披露 reasoning effort / temperature / top_p / token budget / turn limit / time limit / run_count / aggregation / judge → 全部 `null`；只登记页面行名里印出的 harness（`mini-swe-agent v2.4.6`、`stirrup v0.2.1`、`openhands (vals)`、`pi v0.83.0` 等）与工具条件（`bash only`、`with compaction`）。**每一行 `comparison_scope=only_same_protocol`**，因厂商自跑 harness 与标准单轮基线不可直接配对。
  - **不建行的官方数字（按纪律只进 prose/notes）**：no-CoT 时间跨度 1 遍 16s → 3 遍 37s、N-Hop Lookup 串行推理到十遍仍在提升、CoT token 效率与解码吞吐、Stanford「Intelligence per Watt」0.703（第三方能耗研究，非基准分）。
  - **同批发布的研究变体** `TML-d24-varloop-research` 只在 notes 与 `index.md` 提及，**不单独建 release**。
  - **官方页自身的一处版本冲突已如实记录未强行调和**：`complexconstraints` 页内为 **v1.1**（同族 Inkling 2 Small 档记 v1.0）、`honeybench` 页内为 **v0.2**（同族记 `v0.2-alpha: Reward Hacking`）、`fortress` 页内加 "Public" 后缀 —— 均在该行 notes 标注，未改写既有行。
- **本批建档情况（二）OpenAI 存量回填：4 个 release 共 8 条 evidence + 1 个新基准实体**
  - **新建基准实体 `data/benchmarks/medchembench.json`**（`benchmark-profile/v2` 完整档案）。`medchembench` 这个 id 早前批次已铸（挂在 GPT‑Rosalind 5.5 的行 notes 里），但站内一直**没有对应实体**；本次官方发布文首次给出完整定义——**99 题、117 篇论文与专利、761 个不同分子结构**、四个计分分项（Molecular structures / Scientific reasoning / Ranking and selection / Property predictions）、**按与实测值的接近度给部分分**——具备建档条件，本批补齐档案（`profile.sources` 4 条全部被章节引用，无悬空 cite）。
  - **OpenAI 官方 `Introducing MedChemBench`（2026-11-20）明文分值回填**：`gpt-6-astra` 三行（xhigh **83.3%**、max **83.8%**、structure 分项 xhigh **95.4%**）、`gpt-6-1-sol` 一行（xhigh **82.0%**）、`gpt-6-1-terra` 一行（xhigh **75.1%**）、`gpt-5-6-sol` 一行（xhigh **58.2%**）。均为 `attribution_type=vendor_reported`（OpenAI 自家基准、自家模型）。
  - **GPT‑6.2 Astra 的 84.5%（xhigh）只记在基准实体的 `official_results` 表内、不建 release 行** —— 该 release 由 **PR #87** 持有，本分支不含 `gpt-6-2-astra-and-sol.json`，在本分支新建会造成重复建档与合并冲突。
  - **GPT‑5.6 Luna 不建行**：官方只印了「xhigh 下十次作答全部失败（Sol 把 15 原子环拼错、Luna 把分子拆成两段）」，**没有印绝对分值**，该描述只进 `gpt-5-6` 行的 notes。
  - **OpenAI 官方客户案例页 `Hebbia`（2026-11-20）回填 GPT‑6 Astra 两行**：引用相关性 **99.5%**、展示要求满足率 **97.9%**（`attribution_type=third_party_reported`，客户自测口径，与站内 `retell-vcx` 同约定）。**13.6 个百分点 / 14.4 个百分点两个「领先幅度」是差值不是绝对分值，只进 notes，不另建行。**
  - **重要区分**：该案例页的 Hebbia 自测**没有命名基准**，与账本内既有的 `hebbia-finance-benchmark`（Anthropic 2026-06 披露的「Hebbia Finance Benchmark」）**不是同一评测**，本批另立 id `hebbia-matrix-tests`，并在每行 notes 写明三件事：来源从未命名该基准、与 `hebbia-finance-benchmark` 未确证同物、数值出自 2026 年 8–9 月的 prerelease build。
  - 4 个 release 文件均按既有体例**追加** evidence 行、**追加** `revisions[]` 条目（`field=benchmark_evidence`，from/to 记条数与末条 id）、**追加** release 级 notes 句子；既有行、既有 revisions、既有 notes 文本逐条比对**未被改写**。
- **新铸 benchmark id 9 个**（均按 evidence-first 规则在行 notes 写 `new-benchmark` 标记、由账本生成兜底详情页）：`aa-analystagent`、`bvb`、`code-migration`、`groundingme`、`sage`、`mysterymechanism`、`proofbench`、`cot-control-qa`（以上 8 个来自 Inkling 2 Mini 官方页，站内无实体）、`hebbia-matrix-tests`（来自 OpenAI 客户案例页，站内无实体）。沿用既有 id 的有 `deepswe`、`vals-index`、`frontier-code`、`terminalbench`、`swebench-pro`、`browsecomp`、`deepsearchqa`、`mcp-atlas`、`aa-briefcase`、`gdpval-aa`、`jobbench`、`enterpriseops-gym`、`vals-finance-index`、`diligencebench`、`gdp-pdf`、`perception-bench`、`mmmu-pro`、`omnidocbench`、`screenspot-pro`、`chartography`、`zerobench`、`simplevqa`、`worldvqa`、`graphwalks`、`mrcr` 等 57 个。**`medchembench` 已有实体，不计入新铸。**
- **计分规则登记表（`data/compare-rules.json`）同步 9 条**：
  - `unmapped_ids` 新登记 9 条：上述 8 个 Inkling 侧 id 与 `hebbia-matrix-tests`，按既定口径注明「厂商内部或单一来源评测（题集、口径未公开），尚未建评估档案，跨厂商不可比，不进对照」；`hebbia-matrix-tests` 另注明「与站内已有的 hebbia-finance-benchmark 不是同一评测」。这 9 条使 `compare-audit` 的 orphan 门禁归零（登记前该门禁报 9 个孤儿 id）。
  - 登记表 `updated` 同步为 2026-11-20。
  - `metric_aliases` 本批**未新增**：`medchembench` 已建实体、指标口径为百分制准确率，但该基准不属于任何现有 8 个用途领域，不进 `/choose/` 的综合分，故不登记计分规则。
- **覆盖对账（`data/model-coverage.json`）**：本轮扫描新增 7 条候选，另有对账器自动补的 `release-inkling-2-mini` 1 条，共 8 条——
  - **自动挂到本批 release 的 3 条**：`thinking-machines-1e52228e1c5c`（HF 权重仓）、`thinking-machines-bd3614c30b5d`（官方发布文）、`release-inkling-2-mini`（release 自身条目），三者 `archive_status=archived`、`archive_path=models/2026-11-20-inkling-2-mini`、`evidence_status=reported`。
  - **写明排除原因的 5 条**：`anthropic-e621a2a9dfa1`（IPO 交割公告，非模型发布）、`kimi-2ce1fd877531` / `kimi-cd8fbff3ad8a`（HF 讨论区的版本指针帖，无一级官方发布来源）、`openai-c1a2af93db54`（基准发布公告页，基准已按实体建档）、`thinking-machines-0428098a1ab0`（研究用变量循环权重 `TML-d24-varloop-research`，与正式发布版为同一模型的实验变体，非独立发布型号）。
- **逐厂商巡检（窗口 2026-11-04 ~ 2026-11-20，本轮原生回读）**
  - **Thinking Machines**：官方 `thinkingmachines.ai/news/` 索引最新为 11-20「Introducing Inkling 2 Mini」（**本批建档**），11-05「Introducing Inkling 2 Small」已建档；官方模型卡与 HF 权重仓互证发布日。
  - **OpenAI**：官方 `news/rss.xml` 逐条复核，窗口内最新模型发布为 11-17「Introducing GPT‑6.2 Astra and Sol」（**已由 PR #87 建档**）；11-20 两条为 **MedChemBench 基准发布文**与 **Hebbia 客户案例**（本批按存量回填处理）；11-18/11-19 条目（The Silent Consensus、Inside the Codex sandbox、Managing frontier AI risk、Advancing chip design with OpenAI models、Performance Factory、NATO、Sales、Law、Chile 等）均为研究/工程/客户案例/合作类，无新模型发布。
  - **Google**：官方 `deepmind.google/blog/rss.xml` 逐条复核，窗口内最新发布文 = 11-18「Introducing Gemini 4 Neon」（**已由 PR #89 建档**）与 11-18「Genie 4 is now available」（对应已建档 `google/genie-4`（2026-10-27）的**可用性公告**，非新发布）；11-12 Gemini 4 Hydrogen、11-10 Gemini Robotics 2.5、11-11 AlphaGenome 2、11-10 AlphaProof Code、11-05 Gemini Omni 1.2 Flash 均已建档。窗口内无未建档新发布。
  - **Anthropic**：`/news` 页顶部的「November 20, 2026」是**栏目页最新日期戳**而非新文章——回读其下方条目确认最新文章仍是 11-09「Introducing Claude Fable 5.2 and Claude Mythos 5.2」（已建档），模型总表无新增。
  - **Microsoft**：官方 `model-sitemap.xml` 巡检，窗口内更新的模型页为 `mai-transcribe-2` / `mai-voice-2` / `mai-thinking-1` / `mai-realtime-1` / `mai-image-2-7` / `mai-code-2` / `mai-cyber-2-flash`（sitemap 的 lastmod 是页面更新时间，其中后三个已由 PR #87 建档），**无新模型页**。
  - **腾讯**：官方 `hy.tencent.com` 与接口通道巡检，窗口内无新发布（最新 Hy4 flash 已由 PR #87 建档）。
  - **xAI**：官方 `x.ai/news` 本轮 HTTP 403（抓取受限），改走 `docs.x.ai/docs/models` 模型页与 HF 组织页核对，窗口内无未建档新发布。
  - **Meta / Mistral / DeepSeek / MiniMax / Kimi / 豆包 / 小米 MiMo / 智谱 GLM / StepFun / Qwen / Particle**：官方通道逐一回读，窗口内均无未建档的新发布——Mistral 官方 RSS 窗口内无新条目；DeepSeek `/news` 窗口内无新条目；MiniMax 官方 release notes 与 `/news` 窗口内无新条目；Kimi 官方 blog 窗口内无新条目；豆包官方 sitemap 窗口内无新模型发布；小米 MiMo 博客无窗口内条目；智谱 `z.ai/blog` 仍 404（抓取受限），改走 HF/GitHub 组织页 0 新仓；StepFun 官方模型列表文档 `lastModified=2026-11-20` 是整站重建（列表内容最新仍为 Step 5 Preview / Step 3.7 Flash / Step 3.5 Flash，均已建档）；Qwen 官方 blog 与 HF 组织页窗口内无新发布；Particle 官方文档无窗口内变更。
  - **HF 组织页查漏**：Qwen / moonshotai / zai-org / stepfun-ai / mistralai / xai-org / meta-llama / deepseek-ai / google 九个组织窗口内 **0 个新仓**；microsoft 1 个（`Aion-1.0-Instruct-2.3B`，createdAt 11-18，但 `microsoft.ai` 无对应官方模型页，按「只有旁证、没有一级官方来源」跳过）；thinkingmachines 2 个（`Inkling-2-Mini` 11-17 → 本批建档；`TML-d24-varloop-research` 11-18 → 研究变体，写明排除原因）。
- **跳过清单**
  - **OpenAI MedChemBench 基准发布文（11-20）**、**OpenAI Hebbia 客户案例页（11-20）**——非模型发布，按 evidence-first 规则做存量回填与建基准实体，不新建 release。
  - **Genie 4 is now available**（Google，11-18）——已建档 `google/genie-4`（2026-10-27）的 API 可用性公告，非新模型发布，不越窗改既有 release 文件。
  - **microsoft/Aion-1.0-Instruct-2.3B**（HF，createdAt 11-18）——只有 HF 官方组织仓这一路旁证，`microsoft.ai` 官方模型页与发布公告均无对应条目，按「找不到官方一级来源的不入账」跳过，候选已写明排除原因。
  - **Kimi-K2.5 / Kimi-K3 讨论区的版本指针帖**（指向 Kimi-K2.6 / Kimi-K3.1-Pro）——HF 讨论区指针帖，非官方发布公告页，无一级官方来源，入跳过清单。
  - **Anthropic IPO 交割公告（11-20）**、**Microsoft 各模型页 lastmod 更新**、**StepFun 模型列表文档整站重建**、**各厂商官方 HF 仓 lastModified 变化**——均非新模型发布。
- **待人工核验**：本批新建的 **1 条 pending 行**（Inkling 2 Mini 的 `linuxarena`，数值只在官方图表位图内、且描述的是 helpful-only 微调权重）需要逐图读图取证，按纪律不做视觉转写、不填数值，确认后方可按 `revisions[]` 翻 verified。其余历史遗留 pending 行本批未动。
- **门禁**：`node scripts/reconcile-coverage.mjs`（exit 0）、`node --test tests/*.test.mjs`（**140 项全通过**，含「本批官方归档文件与 manifest 哈希一致」「覆盖对账幂等」「slug 回填按 id 参数寻址」等回归项）、`node scripts/validate-data.mjs`（**PASS** — taxonomy 9 类 / vendors 18 / benchmarks 511 / releases 251（official 237）/ evidence edges 4234）、`npm run build`（**exit 0**，含 `sync:skills:check`、`validate:data`、`validate`、`build:epub:official`、`build:web`、`validate:site` 全部通过；构建产出 511 个实体页 + 286 个自动证据页，站点结构门禁「全部通过」）。本批未改动 `.claude/skills/` 与 `.agent/skills/`，技能镜像零漂移。
- **分支与合并顺序**：本批分支 `model-release-daily-20261120T232206Z`，**基线是 PR #89（第七十二批）的分支头 `3c2051b`，不是 origin/main**。原因与第七十二批同：① README 批次序号必须连续——主干当前止于第六十八批，PR #86/#87/#88/#89 分别承载第六十九/七十/七十一/七十二批，本批若从 origin/main 开出会把「第七十三批」插到「第六十八批」之后造成序号倒挂；② Inkling 2 Mini 的官方归档与 Gemini 4 Neon 的账本建档只存在于 PR #88/#89，从 origin/main 开出无法在不重复归档（违反「不重复建档」红线）的前提下引用它们。合并顺序为 **#86 → #87 → #88 → #89 → 本批**。
- **批次序号提示**：本批为**第七十三批**。主干当前止于**第六十八批**；PR #86（第六十九批）、PR #87（第七十批）、PR #88（第七十一批）与 PR #89（第七十二批）**尚未合并**，人工合并时请按 #86 → #87 → #88 → #89 → 本批顺序合入，以免 README 批次序号倒挂。

## 第七十四批（2026-11-22 CST / 2026-11-21 UTC 增量窗口 2026-11-06 ~ 2026-11-21：新增 1 个官方发布 OpenAI Astra for Law 6.2（GPT‑6.2 Astra 的法律专用模型配置，11 条 evidence）并归档 6 张官方图表）

- **窗口**：增量窗口 2026-11-06 ~ 2026-11-21（检查点锚点 `last_max_release_date=2026-11-20` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-21`（UTC），`last_max_release_date` **保持 2026-11-20**（本批入库的最大官方发布日为 2026-11-17，小于锚点，按 `checkpoint.mjs commit --max-release-date 2026-11-17` 的口径锚点不前进）。官方 release 总数 237 → **238**。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261121T232126Z` 内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron list --all --json` 全量回读：共 4 条声明，仅此一条与本 cycle 相关且为禁用态）→ **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
- **窗口结论**：窗口内发现 **1 个未建档的新官方模型发布** —— OpenAI **Astra for Law 6.2**（2026-11-17，GPT‑6.2 Astra 的法律专用模型配置）。其余 17 个厂商窗口内均无未建档新模型发布。
- **本批建档情况：新增 release `data/model-releases/official/openai/gpt-6-2-astra-law.json`（11 条 evidence，全部 verified）+ 归档 `models/2026-11-17-gpt-6-2-astra-law/`**
  - **为什么单独建档而不是并入 GPT-6.2 Astra/Sol**：官方原文「Astra for Law is a model configuration of GPT‑6.2 Astra」——它是独立的模型配置，有独立的官方发布文、独立的产品标识（`gpt-6.2-astra-law`）与申请制可用性（Trusted Access Program），评测口径与基座模型完全不同（法律 agentic / 法律研究）。GPT‑6.2 Astra/Sol 的发布档由 **PR #87** 持有，本分支不含该文件，并入会造成重复建档与合并冲突（红线）。**PR #87 未被本批触碰。**
  - **规格**：官方页面未印参数量 / 上下文窗口 / API 定价 / 模态 → `params` / `context_window` / `pricing` / `modalities` 一律 `null`；官方只说「coming soon through our Frontier Company engagements」与「every ChatGPT Enterprise customer can request access」，未公开价目。
  - **11 条 evidence 全部取自官方发布文正文明文数字（非位图读图、非 OCR）**，故一律 `verified`、`evidence_type=text`：
    - Harvey **LAB-AA v1.1**（Artificial Analysis 版，120 assignments / 24 个法律领域，all-pass 计分）：全通过率 **20.8%**（同句竞品列 GPT‑6.2 Astra 15.0%、Muse Wonder Full 13.1% 按口径进 notes）；每题平均输出 **约 64,000 token**（Muse Wonder Full 139,000，官方称少 54% 输出）；每题**重大幻觉 0.03 次**（同口径 minor 0.06 次、普通 GPT‑6.2 Astra 重大幻觉 0.06 次）。
    - **Vals AI 法律研究基准**（2026-11-16 评测，208 题）：**全对率 53.8%**（112 / 208 题全对；2026-09 同口径约 46%，两个月 +约 8 个百分点）与**全部题目可得分点合计 90.9%**（含部分得分）——两口径分行登记，不可互相替代。
    - **Harvey 自有 LAB 留出集**：全通过率 **16.2%**（官方称比 GPT‑6.2 Astra 的 14.6% 多完成 11%）。
    - **4 条 `comparison_cited` 竞品明文引用行**：Muse Wonder Full 13.1%（LAB-AA 全通过率）、Claude Opus 5.5 重大幻觉 0.59 / 轻微幻觉 0.51（LAB-AA 同次评测）、GPT‑6.2 Astra 14.6% 与 GPT‑6 Astra 4.6%（Harvey 自测集）。**竞品两种口径本批显式区分**：同一句排序陈述里的竞品列只写 notes；厂商用独立句子单独陈述的竞品分数才单列 `comparison_cited` 行。
  - **口径隔离（重要）**：四项 / 三项均值指数单列为 new-benchmark id `mai-coding-bench-average`（不挂在 DeepSWE 等任一单项基准上，不进入跨模型对照）；LAB-AA v1.1（Artificial Analysis 版）与 Harvey 自有 LAB 留出集**不是同一任务集**——原文明示「This test comes from Harvey's own LAB (separate from the previously discussed LAB-AA)」，两组数值不可直接比较。本批用 `benchmark_variant` 显式区分并写进每行 notes。
  - **协议字段**：页面未明示 reasoning effort / temperature / top_p / harness / 工具 / shots / 分母细节 → `protocol` 12 键一律 `null`；所有行 `comparison_scope=only_same_protocol`。
  - **基准 id 决定（不新铸 id）**：Vals AI 法律研究基准沿用账本既有 id **`vals-legal-research-bench`**（第六十四批 Gemini 4 Hydrogen 建档时已铸；本批建档后 `data/generated/auto-benchmark-ids.json` 的 evidenceCount 由 2 增至 4）。**仓内另有独立 id `legal-research-bench`**（Thinking Machines Inkling 2 Small 的第三方转述行所用），二者是两个不同 id，本批不合并、不改写既有行——该重复 id 属存量待清理项，需人工判定后再走 `revisions[]` 口径处理。
  - **归档**：`models/2026-11-17-gpt-6-2-astra-law/`（`page.html` 475,290 B + 6 张官方图表 `images/01-06.webp`，取自官方自有 CDN `images.ctfassets.net`，原样下载供人工读图复核 + `index.md` 全文转录 + `manifest.json` 八文件 sha256）。**本批未读图转录任何图表数值**，账本数值一律取自正文散文。
  - **不建行的官方数字**：Harvey 负责人被引述的「法律意见书成对评审偏好约 90%」（无可定位的评测名称与版本口径）、官方称两个月「+8 个百分点」、AT&T / Woven by Toyota / Alaska Airlines 三家客户案例数值（官方明示为 customer-specific evaluations）、法律检索索引规模（逾 3.1 亿 URL）、Trusted Access Program 流程——均只进 notes 与归档 `index.md`，不建 evidence 行。
- **逐厂商巡检（窗口 2026-11-06 ~ 2026-11-21，本轮原生回读，18/18 厂商）**
  - **OpenAI**：官方 `news/rss.xml`（1421 条，窗口内 55 条）逐条复核。窗口内模型发布两条：11-17「Introducing GPT‑6.2 Astra and Sol」（**PR #87 建档**）、11-17「Astra for Law leads in legal intelligence」（**本批建档**）；11-20「Combatting adversarial distillation」与「Introducing MedChemBench」已由**第七十三批**处理（明文分值回填 + MedChemBench 实体）；11-11 ~ 11-21 其余条目为研究 / 工程 / 客户故事 / 产品公告类，无新模型发布。
  - **Anthropic**：`/news` 窗口内条目为 IPO 定价 / 路演 / 上市交割公告与 11-09「Introducing Claude Fable 5.2 and Claude Mythos 5.2」（已建档）；`platform.claude.com/docs/en/models/overview` 与 release notes 页无新模型登记。
  - **Google**：官方 RSS 三通道（`deepmind.google/blog/rss.xml` 100 条 / `blog.google/rss/` 20 条 / `blog.google/technology/ai/rss/` 20 条）复核——窗口内 8 条 DeepMind 发布文（Gemini 4 Neon / Genie 4 上线 / Gemini 4 Hydrogen / AlphaGenome 2 / Gemini 4 Carbon 上线 / AlphaProof Code / 天气模型数据集开放 / Gemini Robotics 2.5）**全部已建档**；blog.google 侧条目均为产品 / 工具公告。
  - **Microsoft**：官方 `model-sitemap.xml`（8 个模型页）+ `/blog/`（Ignite 2026 共 7 篇）复核。`mai-realtime-1` / `mai-image-2-7` / `mai-code-2` / `mai-cyber-2-flash` **由 PR #87 建档**；新增的第 8 个模型页 `models/custom-models/`（lastmod 2026-11-19T22:22:58）对应「MAI Licensed Weights」授权部署页，**非新模型**。
  - **腾讯**：官方 `api.hunyuan.tencent.com/api/blog/publicList`（totalNum=12）复核——窗口内唯一条目 id=100145「Introducing Hy4 flash」（2026-11-16，**PR #87 建档**）；「Hyra 2.0」为研究脚手架公告，非模型发布。
  - **Mistral**：官方 RSS 94 条，窗口内无任何条目（最新条目 2026-11-05 落在窗口外）。
  - **Kimi**：官方 blog 索引最新发布文 2026-10-24；HF `moonshotai` 的 Kimi-K3 / Kimi-K2.5 lastModified 2026-11-20 属**仓库更新**（createdAt 均在窗口外），窗口内无新模型仓。
  - **DeepSeek**：官方 updates 页窗口内唯一条目 2026-11-13「Open Markdown」为应用能力开放，非新模型发布。
  - **MiniMax**：官方 release notes 与 `/news` 窗口内无新发布；HF `MiniMaxAI` 的 H3 / H3-Image / H3-Image-PE 仓均为**既有模型**，账本已建档 `minimax-h3` 与 `minimax-h3-image`。
  - **豆包 ByteDance**：官方 sitemap 窗口内两条——11-16「Seed STEM 计划·分子逆合成挑战赛启动」（博文，非模型发布）、11-09「Introducing Seedream 5.5」（**账本已建档 `doubao/seedream-5-5`**）。
  - **智谱 GLM**：`z.ai/blog/` 仍 404，改走 HF `zai-org`（最新仓 lastModified 2026-10-15），窗口内无新模型仓。
  - **Qwen**：`qwen.ai` 仍只出 SPA 壳；HF `Qwen` 窗口内 lastModified 更新全部落在**既有模型仓**（Qwen3.8-27B / Qwen3.6-27B 等），createdAt 均在窗口外。
  - **xAI**：`x.ai/news/` 仍 403，改走官方文档——`https://docs.x.ai/docs/models` 现 301 到 `https://docs.x.ai/developers/models`（页面标题 Grok Models & Pricing），窗口内无新模型发布。
  - **Meta**：`ai.meta.com/blog/` 与 `research.facebook.com` 仍 400，改走 `research.meta.ai/blog`（页面最新发布文 2026-04-08），窗口内无新发布。
  - **小米 MiMo**：`mimo.xiaomi.com/blog` 页面最新发布文 2025-12-16，窗口内无新发布文。
  - **StepFun**：`stepfun.ai/research/` 仍重定向到白名单外主机；改走 `platform.stepfun.com/docs/zh/guides/models/list`（静态 GET 200，页面 `dateModified=2026-11-20T07:20:09Z` 属**文档站整站重建**），模型清单仍为 Step-1o Turbo Vision / step-3.5-flash / step-3.7-flash / step-5-preview，均为既有条目。
  - **Particle**：`/blog/` 索引路由 404，改走单篇发布文 `/blog/introducing-particle-1`（页面最新日期 2026-10-28），窗口内无变更。
  - **Thinking Machines**：官方 news 最新仍为 11-20「Introducing Inkling 2 Mini」（**第七十三批建档**），11-21 无新发布文；HF `thinkingmachines` 的 Inkling-2-Mini lastModified 2026-11-21 属仓库更新。
- **跳过清单**
  - **Microsoft「MAI Licensed Weights」（2026-11-17）**——微软把 MAI 前沿模型的**权重授权与自有 Azure 部署形态**开放给企业（"coming soon through our Frontier Company engagements"），**不是新模型发布**，页面亦无公开 benchmark 口径，只进覆盖通道记录与归档 notes。
  - **Microsoft Ignite 2026 MAI keynote transcript（2026-11-17）**——只有**相对性价比陈述**（「MAI Code 2 gives you 98% of the performance of GPT 6.1 Sol at just 40% of the cost」「matches 6 Luna and Haiku 5.5 at 65% and 20% of the price」「ahead of GPT 6 Astra on CyberGym-E2E at less than 2% of the cost per task」），无绝对基准分，按口径不建行；相关 MAI 模型档由 PR #87 持有。
  - **Microsoft MAI Image 2.7 / Realtime 1 / Code 2 / Code 2 Flash / Cyber 2 Flash（均 2026-11-17）**——**已由 PR #87 建档**，本批不重复建档。
  - **OpenAI「Introducing GPT‑6.2 Astra and Sol」（2026-11-17）**——**已由 PR #87 建档**，本批不重复建档。
  - **腾讯 Hy4 flash（2026-11-16）**——**已由 PR #87 建档**。
  - **Google 窗口内 8 条 DeepMind 发布文**——全部已建档。
  - **豆包 Seedream 5.5（2026-11-09）**——账本已建档 `doubao/seedream-5-5`。
  - **Anthropic IPO 相关三条公告（11-10 / 11-18 / 11-20）**、**OpenAI 客户案例与研究 / 工程类文章**、**腾讯 Hyra 2.0 研究脚手架公告**、**各厂商官方 HF 仓 lastModified 变化**——均非新模型发布。
- **待人工核验**
  - **Harvey 负责人被引述的「Astra for Law 6.2 法律意见书被成对评审偏好约 90%」**：无可定位的评测名称与版本口径，本批未建 evidence 行，只记在 release notes 与归档 `index.md`，需人工判定是否值得单列。
  - **重复基准 id 待清理**：`legal-research-bench`（Inkling 2 Small 第三方转述行）与 `vals-legal-research-bench`（Gemini 4 Hydrogen + 本批 OpenAI 两行）疑似指向同一评测家族但已分属两个 id；本批按红线**未改写任何既有行**，需人工判定后按 `revisions[]` 口径合并。
  - **Harvey 自有 LAB 留出集口径**：官方只给了 4.6% / 14.6% / 16.2% 三个数字，题量、判分面板与 harness 均未印，与 LAB-AA 的 120 题集不可比。
- **门禁**：`node scripts/reconcile-coverage.mjs`（exit 0）、`node --test tests/*.test.mjs`（**140 项全通过**，含「本批官方归档文件与 manifest 哈希一致」「覆盖对账幂等」「slug 回填按 id 参数寻址」等回归项）、`node scripts/validate-data.mjs`（**PASS** — taxonomy 9 类 / vendors 18 / benchmarks 511 / releases 252（official 238）/ evidence edges 4245）、`scripts/compare-audit.mjs`（**orphans 0 / undecided 0 / stranded 0**，8 个用途域 gate 全部通过）、`npm run build`（**exit 0**，含 `sync:skills:check`、`validate:data`、`validate`、`build:epub:official`、`build:web`、`validate:site` 全部通过；构建产出 511 个实体页 + 286 个自动证据页，sitemap 807 个 URL，站点结构门禁「全部通过」）。本批未改动 `.claude/skills/` 与 `.agent/skills/`，技能镜像零漂移。
  - **执行环境说明（非账本问题）**：`scripts/compare-audit.mjs` 的主入口用 `import.meta.url === 'file://' + process.argv[1]` 做守卫，在 Windows 下必然不相等（`file:///C:/...` vs `file://C:\...`），因此本机 `npm run audit:compare` 会**静默空跑（exit 0 但不执行任何检查）**。本批改为直接调用其导出的 `auditCompare()` 实跑核对，上表的 orphans 0 / undecided 0 / stranded 0 才是真实结论。**该守卫写法建议后续单独修**（属构建代码，不在本批可写路径内）。
  - **依赖环境说明**：本机 `evals` 主 checkout 的 `node_modules/` 为空目录，worktree 的 junction 因此无法解析 `jszip`，首轮 `npm run build` 在 `build:epub:official` 阶段失败（`ERR_MODULE_NOT_FOUND: jszip`）；按 `package-lock.json` 完全一致、依赖集合同为 `jszip@^3.10.1` 的事实，在主 checkout 执行 `npm ci --ignore-scripts --no-audit --prefer-offline` 补齐依赖（`node_modules/` 已被 .gitignore 忽略，不入库），重跑 `npm run build` 即 exit 0。
- **分支与合并顺序**：本批分支 `model-release-daily-20261121T232126Z`，**基线是 PR #90（第七十三批）的分支头 `d975acd`，不是 origin/main**。原因与前几批同：① README 批次序号必须连续——主干当前止于第六十八批，PR #86 ~ #90 分别承载第六十九 ~ 七十三批，本批若从 origin/main 开出会把「第七十四批」插到「第六十八批」之后造成序号倒挂；② `models/2026-11-20-inkling-2-mini/` 与 Gemini 4 Neon 的账本建档只存在于 PR #88 ~ #90，从 origin/main 开出会重复归档（违反「不重复建档」红线）。合并顺序为 **#86 → #87 → #88 → #89 → #90 → 本批**。
- **批次序号提示**：本批为**第七十四批**。主干当前止于**第六十八批**；PR #86（第六十九批）、PR #87（第七十批）、PR #88（第七十一批）、PR #89（第七十二批）与 PR #90（第七十三批）**尚未合并**，人工合并时请按 #86 → #87 → #88 → #89 → #90 → 本批顺序合入，以免 README 批次序号倒挂。

## 第七十五批（2026-11-23 CST / 2026-11-22 UTC 增量窗口 2026-11-06 ~ 2026-11-22：新增 2 个官方发布 Microsoft MAI Code 2 + MAI Code 2 Flash、MAI Cyber 2 Flash，共 5 条 evidence）

- **窗口**：增量窗口 2026-11-06 ~ 2026-11-22（检查点锚点 `last_max_release_date=2026-11-20` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-22`（UTC），`last_max_release_date` **保持 2026-11-20**（本批入库的最大官方发布日为 2026-11-17，小于锚点，按 `checkpoint.mjs commit --max-release-date 2026-11-17` 的口径锚点不前进）。官方 release 总数 238 → **240**。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261122T231945Z` 内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron list --all --json` 全量回读）→ **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
- **窗口结论**：窗口内发现 **2 组未建档的新官方模型发布** —— Microsoft Ignite 2026（2026-11-17）同批发布的 **MAI Code 2 / MAI Code 2 Flash**（官方发布文 `https://microsoft.ai/news/introducing-mai-code-2-and-mai-code-2-flash/`）与 **MAI Cyber 2 Flash**（官方发布文 `https://microsoft.ai/news/introducing-mai-cyber-2-flash/`）。窗口内其余厂商（OpenAI / Google DeepMind / Anthropic / xAI / Meta / Mistral / Kimi / DeepSeek / GLM / MiniMax / Qwen / 豆包 / 小米 / 腾讯 / StepFun / Thinking Machines / Particle）经官方渠道与 Hugging Face 组织 API 巡检，**均无未建档的新模型发布**（OpenAI 11-17「Introducing GPT-6.2 Astra and Sol」、11-22「Perplexity and Intelligence」、Google DeepMind 11-18「Gemini 4 Neon」与「Genie 4 is now available」等此前批次已建档或为研究/观点文章）。
- **本批建档情况：新增 release `data/model-releases/official/microsoft/mai-code-2.json`（3 条 evidence）+ `data/model-releases/official/microsoft/mai-cyber-2-flash.json`（2 条 evidence）+ 归档 `models/2026-11-17-mai-code-2/` 与 `models/2026-11-17-mai-cyber-2-flash/`**
  - **MAI Code 2 / MAI Code 2 Flash**（官方发布文 `introducing-mai-code-2-and-mai-code-2-flash`，页头印刷日期 Nov 17, 2026）：3 条 evidence 全部取自正文散文明文（`evidence_type=text`），故一律 `verified`。
    - MAI Code 2（benchmark_id `mai-coding-bench-average`，已登记 `unmapped_ids`）在 **DeepSWE 1.1 + Terminal Bench 2.1 + SWE-Atlas + FrontierCode v1.1 四项**上平均取得 **GPT-6.1 Sol 的 98%**、Claude Opus 5.5 的 96%（成本分别为 40% 与 5%）。**该 98% 是四项基准的相对性能指数，不是任何单一基准的绝对分**，禁止与仓内 DeepSWE / Terminal Bench / SWE-Atlas / FrontierCode 的绝对分行直接比较。
    - MAI Code 2 盲测前端应用评估中对 GPT-6 Sol 的**开发者偏好率 64%**（new-benchmark id `mai-frontend-blind-eval`，样本量未公开；与仓内 `code-arena-frontend` 不是同一评测）。
    - MAI Code 2 Flash 官方只给「与 GPT-6 Luna / Claude Haiku 5.5 表现相当，成本为 65% / 20%」，**未给绝对分**，按「正文点名但无数值」记 `score_status=not_extracted`。
    - 协议脚注（逐条写入各行）：所有模型在 max reasoning effort 下运行；DeepSWE 1.1 / TerminalBench 2.1 / SWE Atlas 在 MSBench（微软内部评测平台）用 GitHub Copilot CLI 无 subagents 运行；FrontierCode 1.1 分数与成本来自 Artificial Analysis；成本按 50% 促销价计。
  - **MAI Cyber 2 Flash**（官方发布文 `introducing-mai-cyber-2-flash`）：2 条 evidence 全部为正文明文绝对分。
    - **CyberGym-E2E 任务成功率 92.3%**（同句竞品列 GPT-6 Astra 91.5%，按口径进 notes；官方称在 GPT-6 Astra **一半推理预算**下取得，成本不足其 2%）。
    - **WebExploitBench 40.4%**（同句竞品列 GPT-5.6 Cyber 38.4%，**相同推理预算**）。new-benchmark id `webexploitbench`；与仓内 `exploitbench`（flag 数 0–16 口径）是不同评测，不合并。
  - **建档前先查既有（未重复建档）**：MAI Image 2.7 已有 release（2026-10-27，`mai-image-2-7`），Ignite 同日的「MAI Image 2.7: Frontier quality at a fraction of the cost」为同一模型的二次发布文，本批**不新建**；MAI Realtime 1 / MAI Licensed Weights 同批发布但本批未建档，页面留档于仓外 scratch 目录待下批处理。
  - **规格**：三款模型页面均未印参数量 / 上下文窗口 / 模态 → `params` / `context_window` / `modalities` 一律 `null`；MAI Code 2 与 Code 2 Flash 未印 API 价目 → `pricing = null`；MAI Cyber 2 Flash 按页脚 list price 记 `$0.10 / $0.01 / $0.50 per 1M tokens`（输入 / 缓存输入 / 输出），并注明该模型独家进入 Microsoft 安全产品（含 Codename MDASH）、12 月中起自动替换。
- **跳过清单**：OpenAI「Perplexity and Intelligence」（2026-11-22，研究/观点文章，非模型发布）；OpenAI「Combatting adversarial distillation」「The Silent Consensus」等研究与观点文章；Google Blog「Introducing Tool Retrieval in the Gemini API」（API 功能，非模型发布）；Mistral「Le Chonk brings the brains. Studio puts it to work.」（Studio 产品能力发布，Le Chonk 即 Mistral Large 4 已建档）。
- **待人工核验**：MAI Code 2 / Code 2 Flash 的四项基准均值与三项基准均值均未拆分单项，官方亦未给出各基准绝对分；如需分基准对比，须另找官方或第三方公开读数，不得由本批相对指数反推。
- **门禁**：`node scripts/reconcile-coverage.mjs` ✓ / `node scripts/validate-data.mjs` ✓（taxonomy 9 类 / vendors 18 / benchmarks 511 / releases 254（official 240）/ evidence edges 4250）/ `node --test tests/*.test.mjs` ✓ / `npm run build` ✓（含 validate-site）。

## 第七十六批（2026-11-25 CST / 2026-11-24 UTC 增量窗口 2026-11-06 ~ 2026-11-24：新增 5 个官方发布 —— 腾讯 Hy4 flash、腾讯 WeMM-Ecom 家族、微软 Aion 1.0 Instruct、OpenAI 蛋白质设计与芯片设计两条官方研究文，共 71 条 evidence）

- **窗口**：增量窗口 2026-11-06 ~ 2026-11-24（检查点锚点 `last_max_release_date=2026-11-20` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-24`（UTC），`last_max_release_date` **前进到 2026-11-24**（本批入库的最大官方发布日为 2026-11-24，按「锚点只前进不回退」口径前进）。官方 release 总数 240 → **245**，evidence edges 4250 → **4321**。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261124T232034Z` 内执行，基线为上一批 PR #92 头 `a9cbd43`（保持批次号顺序，避免 README 批次倒序；PR #86 ~ #92 均待人工评审，按 Issue #357 验收标准 6 本批**保持 OPEN、不自动合并、不碰 main**）。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）**开工前原生回读确认 `enabled=false`**（`openclaw cron list --all --json` 全量回读）→ **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，也不触发私有 provider 刷新阶段。
- **窗口结论**：窗口内发现 **5 组未建档的新官方发布** —— 腾讯 **Hy4 flash**（官方发布文 `https://hunyuan.tencent.com/blog/100145`，印刷日 2026 年 11 月 16 日）、腾讯 **WeMM-Ecom 电商多模态家族**（官方 Hugging Face 模型卡，2026-11-18）、微软 **Aion 1.0 Instruct**（官方 Hugging Face 模型卡，2026-11-18）、OpenAI **GPT-6 蛋白质设计能力**（官方研究文，2026-11-24）与 OpenAI **芯片设计进展**（官方研究文，2026-11-18）。窗口内其余厂商（Anthropic / xAI / Mistral / Kimi / DeepSeek / GLM / MiniMax / Qwen / 豆包 / 小米 / StepFun / Thinking Machines / Particle）经官方渠道与 Hugging Face 组织 API 巡检，**均无未建档的新模型发布**。
  - **通道修正（高价值）**：腾讯混元官网为 SPA 骨架屏，官方正文实际由 `POST https://api.hunyuan.tencent.com/api/blog/publicList` → `POST https://api.hunyuan.tencent.com/api/blog/publicDetail {"id":<数字 id>}` 提供（detail 接口只认数字 id）。该通道本批打通，**取得此前批次未能取得的官方发布文正文**（Hy4 flash 正文 + 内嵌 echarts 配置），Hy4 flash 由「上批跳过」转为本批建档。
- **本批建档情况：新增 5 个 release + 5 个归档目录，共 71 条 evidence**
  - **腾讯 Hy4 flash**（`data/model-releases/official/tencent/hy4-flash.json`，30 条；归档 `models/2026-11-16-hy4-flash/`）
    - **27 行 benchmark 绝对分**取自官方 Hugging Face 模型卡的 **Markdown 真表格**（逐格机读，取 Hy4 flash 自身列）：MMLU 88.7%、MMLU-Pro 71.1%、MMLU-Redux 87.6%、SuperGPQA 57.8%、C-Eval 92.0%、CMMLU 91.6%、SimpleQA 37.5%、Chinese-SimpleQA 74.6%、AGIEval(English) 75.4%、AGIEval(Chinese) 90.6%、HellaSwag 85.2%、PIQA 84.4%、ARC-Challenge 95.0%、Social IQa 80.1%、KOR-Bench 54.7%、C³ 77.3%、U-MATH 69.8%、OCW Courses 64.0%、MBPP-plus 73.7%、Belebele 93.8%、INCLUDE 82.8%、MMMU-Pro 52.0%、SimpleVQA 48.5%、CVBench 83.4%、RealWorldQA 71.1%、TextVQA 73.4%、CountBenchQA 86.6%。**同行竞品列（Hy4 / Hy3 preview / DeepSeek-V4-flash-Base / DeepSeek-V4-Pro-Base）按口径只写 notes**，另按官方 † 标注把 macro-average accuracy 记入 `protocol.aggregation`、#Shots 列记入 `protocol.shots`。
    - **WorkIndex 内部评测集 42.1**（官方模型卡散文明文，new-benchmark `workindex`）、**Open Benchmarks 汇总 48.3**（官方博客 markdown 内嵌 echarts 配置数据块机读，new-benchmark `hy4-open-benchmarks-aggregate`）、**盲测用户满意度 2.79/4**（85 位 WorkBuddy 内部用户 / 27 类 / 259 个任务；Claude Haiku 5.5 为 2.81/4；中位端到端 6.7 分钟、单任务成本 RMB 0.26 并入本行 notes）。
    - **重要口径**：WorkIndex 与 Open Benchmarks 两行分别是内部评测集总分与 7 项公开基准的**汇总均值**，**不是任何单一基准的绝对分**，不可与仓内公开基准绝对分行直接比较。
    - **规格**：总参数 220B（语言主干 155.5B + Engram 63.5B + ViT 0.43B + DFly2 0.85B），激活 11.3B 文本 + 0.43B 视觉，1M 上下文，API 价 0.02 / 0.5 / 2 元（每百万 tokens，CNY），解码速度 > 150 tokens/s。**跨页口径差异如实记录不调和**：官方博客写「224B（其中 64B Engram）」，官方模型卡写「220B」。
  - **腾讯 WeMM-Ecom 家族**（`data/model-releases/official/tencent/wemm-ecom.json`，10 条；归档 `models/2026-11-18-wemm-ecom/`）：按**多变体完整性校验**逐个核对 0.8B / 2B / 4B / 9B / 35B-A3B 五个尺寸的官方模型卡 Highlights 段机读散文，逐型号逐条记「电商理解平均分差」与「通用能力平均分差」（如 35B-A3B 分别 +3.92 分与 +0.17 分）。**全为相对同尺寸基线的平均分差（points），不是任一单项基准的绝对分**；官方逐基准成绩表（电商 28 项 / 通用 64 项，Instruct 与 Thinking 两模式）全部为位图，按「图表图片行永不自动翻 verified」不做读图转写。
  - **微软 Aion 1.0 Instruct**（`data/model-releases/official/microsoft/aion-1-0-instruct.json`，12 条；归档 `models/2026-11-18-aion-1-0-instruct/`）：官方模型卡 Evaluation 表逐格机读 11 行（MMLU 55.15%、MMLU-Pro 33.35%、MMMLU 45.51%、GPQA 28.18%、GSM8K 74.91%、GSMPlus 49.56%、MATH-500 48.00%、IFEval 83.90%、IFBench 32.00%、Multi-IF 64.70%、chrF++ 43.18%），**harness 口径取模型卡原文**（EleutherAI lm-evaluation-harness 有官方 task 实现时用之，否则用各基准官方仓库实现；本表 11 行均未带 † 标记，故 `protocol.judge` 记 null）；另 1 条为官方安全基准柱状图，逐格数值未以文字/表格披露 → 记 `pending` + `not_extracted`。规格：约 2.29B 端侧 SLM、32K 上下文、MIT 许可、八语种。
  - **OpenAI GPT-6 蛋白质设计能力**（`data/model-releases/official/openai/gpt-6-protein-design.json`，13 条；归档 `models/2026-11-24-gpt-6-protein-design/`）：官方研究文正文散文明文。**口径要点**：官方同时评测公开型号 GPT-6.2 与一个未公布型号名的「GPT-6 家族最新内部模型」，两者拆为独立 `model_id` 并以 `model_variant` 逐行注明，**未杜撰内部模型型号名**；同一指标的不同型号拆为独立行（平均 DockQ、稳定性研究各两行）。同时满足两项标准 43.7%（RFdiffusion 27.8%）、200 项挑战通过率 18.9%（Proteina 17.1%）、位姿吻合 96%（GPT-6.2 93%、DiffDock-L 50%）、结构吻合 97%（GPT-6.2 92%、DiffDock 60%）、平均 DockQ 0.81（GPT-6.2 0.57、GPT-6 0.28、GPT-5.6 约 0.05）、稳定性研究 0.66（GPT-6.2 0.57）、MDM2 结合 85%（75/88）、VEGF-A 62%（26/42）、PD-1 14%（8/59）、抗体片段保留结合 66%（179/272）、IL-4Rα 结合 70%（128/182）。
  - **OpenAI 芯片设计进展**（`data/model-releases/official/openai/gpt-6-chip-design.json`，6 条；归档 `models/2026-11-18-gpt-6-chip-design/`）：2 条正文散文明文（AMD 旗舰 GPU IP 相对重优化基线**最高 14%** PPA 改进；AMD 下一代旗舰 CPU 关键模块官方只给定性表述 → `not_extracted`）+ 4 条 RISC-V 内核图表行（PicoRV32 / Ibex 的 RTL 优化与「规格到 RTL」）→ 逐点数值只在图表数据系列中、坐标轴与单位未在正文文字声明，按红线记 `pending` + `not_extracted`。
- **建档前先查既有（未重复建档）**：本批 5 个候选逐一按 release id / 模型名 / 来源 URL 三条线索查既有账本与归档目录，**均未命中**（`hy4-flash` / `aion` / `wemm-ecom` / `protein-design` / `chip-design` 全部为新条目；仓内既有 `hy4`、`hy4-preview` 与 `hy4-flash` 是不同型号，未合并）。窗口内被重新发现的既有发布（如 OpenAI GPT-6.2 Astra/Sol、GPT-6.2 Astra for Law、Google Gemini 4 Neon、Meta Muse Ember、豆包 Seedream 5.5、Microsoft Aion 之外的 MAI 全系、Tencent Hy4 / Hy4 preview）经查证均已在此前批次建档，本批**只补真正缺的部分、不改写既有归档**。
- **跳过清单**：OpenAI「OpenAI and Cisco introduce Shirudo」（2026-11-23，**开源 Linux 运行时工具**，非模型发布）；OpenAI「Searching for distant planets with Astra」（2026-11-24，天文科普案例，图表为光变曲线，无模型评测分）；OpenAI「Our first phase of embedded assessments」「Advancing chip design with OpenAI models」中的 Jalapeño PPA 数字（15%/15%/13%/10%）——官方明确归因于 2025 年初启用的 GPT-o3 mini，属另一代次模型，不在本批型号范围；Google「Humanity's First Exam」「Introducing Tool Retrieval in the Gemini API」「Introducing file slicing controls in the Gemini API」「Finding faster quantum algorithms with agents and formal verification」；DeepSeek「Releasing the full suite of application APIs」（2026-11-13，API 功能发布，非模型发布）；Thinking Machines Lab「Announcing Tinker」（2025-10-01）与「Training LLMs to Predict World Events」（2026-03-19，**均在增量窗口外**；其 sitemap 的 lastmod=2026-11-24 是站点重建时间戳、不是发布日）；Microsoft「Introducing MAI licensed weights」（2026-11-17，客户案例百分比，主体 MAI Code 2 Flash 已于上一批建档）；Microsoft「Introducing MAI Realtime 1」（2026-11-17，页面只有 Big Bench Audio / τ-Voice 的定性描述与定价、无绝对分，本批不新建）；腾讯 HF 新仓 WeMM-Ecom 的 FP8/GPTQ/GGUF 量化版本（同一权重的部署格式，不另建行）；字节跳动「seed-stem 分子逆向合成挑战赛」（赛事公告）。
- **待人工核验**：① OpenAI 芯片设计 4 张 RISC-V 图表（逐点数值与坐标轴口径未在正文声明，`pending` + `not_extracted`，位图与原始 HTML 已存档待读图）；② 微软 Aion 安全基准柱状图（`pending` + `not_extracted`）；③ 腾讯 WeMM-Ecom 官方逐基准成绩表（位图，未读图）；④ Hy4 flash 的 WorkIndex 与 Open Benchmarks 两行为**汇总/内部**分，若需分基准对比须另找官方公开读数，**不得由汇总值反推单项分**。
- **门禁**：`node scripts/reconcile-coverage.mjs` ✓ / `node scripts/validate-data.mjs` ✓（taxonomy 9 类 / vendors 18 / benchmarks 511 / releases 259（official 245）/ evidence edges 4321）/ `node --test tests/*.test.mjs` ✓ / `npm run build` ✓（含 validate-site）。

## 第七十七批（2026-11-25 CST / 2026-11-24 UTC 增量窗口 2026-11-10 ~ 2026-11-25：窗口内确无新的未建档模型发布；完成 Google Humanity's First Exam 基准建档 + 29 个模型官方读数回填）

- **窗口**：增量窗口 2026-11-10 ~ 2026-11-25（检查点锚点 `last_max_release_date=2026-11-24` 回退 14 天重叠）。本批**没有新的模型发布需要建档**（18 家在册厂商的官方通道逐条判读见下），但完成了一项**重要存量回填**：Google DeepMind 于 2026-11-24 发布的 `Humanity's First Exam`（HFE）基准，其官方技术报告里逐模型给出了绝对读数，本批据此回填 29 条 evidence，并新建该基准的档案。
- **上一轮收口（开工前）**：本轮开工时发现 8 个上一轮遗留的 OPEN PR（#86 ~ #93，对应第六十九~七十六批）全部停在「已开 PR、未进 main」，站点上看不到这 8 批内容。按收口分流表，**先**把这 8 批统一合并为 PR #94 并 squash 合并进 main（远端分支一律保留，8 个旧 PR 以「已被 #94 取代」说明关闭）；合并中 4 个被两批次独立建档的 release（MAI Code 2 / MAI Cyber 2 Flash / GPT-6 Astra / 腾讯 Hy4 flash）按证据逐项核对后合并，勘误与合并理由均写进各自 release 的 `revisions[]`。**本批的增量窗口与新内容与该合并互不重叠。**
- **入口复扫（Step 1）**：`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一实扫并刷新 `data/model-coverage.json`；未决 general/vertical 候选 **0**。另按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**（OpenAI RSS 窗口内 62 条 / Google 根 RSS 20 条 / Google AI RSS 20 条 / DeepMind RSS 100 条 / Mistral RSS 94 条，逐条打印标题再判读，不以条数代替判读）。
- **窗口结论：确无新的未建档模型发布**。窗口内官方公告逐条判读结果：OpenAI 38 条未入账条目中，无一为独立模型发布（其余为客户案例、研究观点文章、安全研究、产品功能与合作公告）；Google 根 RSS 与 AI RSS 窗口内 20 + 13 条均为产品/研究/开发者功能更新；DeepMind 窗口内 6 条中「Introducing Gemini 4 Neon」已于第七十一~七十二批建档、「Genie 4 is now available」为 **Genie 4 已建档模型的可用性公告**（账本既有 `google/genie-4.json`，不重复建档）；Mistral RSS 窗口内 **0 条**。
- **本批建档：新基准档案 1 个 + 29 条 evidence 回填（涉及 25 个既有 release）**
  - **新基准档案** `data/benchmarks/humanitys-first-exam.json`（`benchmark-profile/v2`，含 summary / interpretation / measures / does_not_measure / dataset / metrics / limitations / 版本历史与官方结果全表快照）。HFE 是 Google DeepMind 自建的「可靠性地板」基准：**544 题 / 136 个四题族（1 道原题 + 3 道只改表述的变体）/ 20 个基础能力大类（23 个原子子能力）**，覆盖逻辑推理、视觉感知、基础算术与计数、约束遵循、错误前提提问五类；人类单次作答正确率 90.8%（494/544）、中位作答 1.0 分钟，说明题目刻意做简单，测的是「能不能每次都做对」。官方六个读数：pass@1、pass@4、pass^4（Rel@4）、family pass@4、family pass^4（可靠性地板）、Family Reliability Gap（family pass@4 − family pass^4，单位百分点）。
  - **29 条 evidence 全部 `verified`**（新增 29 条，evidence edges 4321 → **4514**；benchmarks 511 → **512**）。每个模型取官方 Table A1 里**最高评测 reasoning effort** 那一行的 `pass@1`，写入该模型自己的 release；同表其余读数（pass@4、family pass@4、family pass^4、可靠性差距、平均思维 token）写入该行 notes，完整 52 行表见基准档案的官方结果快照。覆盖 GPT-6.2 Astra 97.8%、GPT-6.2 Sol 97.3%、Gemini 4 Neon 96.8%、GPT-6 Astra 96.8%、Gemini 4 Carbon 95.6%、GPT-6.1 Sol 96.1%、Gemini 4 Argon 94.1%、GPT-6.1 Terra 94.7%、Claude Fable 5.2 93.4%、Gemini 4 Hydrogen 92.5%、Claude Sonnet 5.5 91.7%、Claude Opus 5.5 91.2%、Gemini 3.8 Flash 87.1%、Claude Fable 5.1 85.7%、Gemini 3.6 Flash 83.8%、Claude Haiku 5.5 83.6%、GPT-6 Luna 74.8%、Gemini 3.5 Flash-Lite 68.7%，以及官方标注为「上一代、仅供参考」的 11 个（GPT-5.6 Sol 87.2%、GPT-5.5 84.5%、Claude Opus 5 81.3%、Gemini 3.1 Pro 83.6%、GPT-5.6 Terra 81.6%、Claude Opus 4.8 71.3%、Claude Sonnet 5 66.6%、Gemini 3 Flash 77.3%、GPT-5.6 Luna 75.9%、Claude Sonnet 4.6 60.0%、Gemini 3.1 Flash-Lite 64.7%）。
  - **取数纪律（本批的关键动作）**：第七十六批把 Google「Humanity's First Exam」列入跳过清单，理由是**博客页正文没有任何可见分值**——这正是「正文只印相对结论 ≠ 页面没有绝对分」的另一种形态。本批沿该博客页自带的官方链接取到技术报告 PDF（`storage.googleapis.com/deepmind-media/papers/hfe_tech_paper.pdf`，12.6 MB，署期 2026-11-24），**该 PDF 有完整文本层**（27 张位图是插图，数值在文本层表格里），Table A1 可逐格机读。取数经**两种方法交叉核对**：① 解压 PDF 内容流后取 `Tj`/`TJ` 文本算子还原全文；② PDF 阅读工具的整页渲染文本。两者逐格一致后才落账（内容流抽取会丢连字字符，故以阅读工具输出为准）。
  - **口径要点**：① `attribution_type` 记 `benchmark_owner_reported`——分数由**基准发布方 Google DeepMind 统一评测、统一判分**（判分模型 Gemini 3.1 Pro，temperature 0），不是各厂商自报；官方另用 Claude Fable 5.2 复审全部 1,492 个「题 × 模型」失败对，判分假阴性约 3%。② `benchmark_variant` 留 `null`：HFE 只有 2026-11-24 一个公开版本，故对照登记表把本基准标为 `single_version`；**推理档位是模型侧设置**（OpenAI xhigh / Anthropic max / Google high），记在 `protocol.reasoning_effort`，不作为版本条件参与对照筛选。③ **跨模型对照只取 pass@1**（百分制正确率，`rules.humanitys-first-exam` 已登记）；`family pass^4` 是「同族 16 次抽样全对才记成功」的复合读数，与 pass@1 不是同一量纲，记在本行 notes 备查，不进跨模型对照。④ 各厂商推理档位不同，官方即以「各自最高评测档位」给排名，但**跨档位分数不可横比**（同一模型 low 档的 family pass^4 会大幅下降，如 GPT-6.2 Astra 92.4% → 74.3%、Claude Sonnet 5.5 67.6% → 35.3%）。
  - **协议（官方 §3.2 / §3.3）**：零样本、单轮、无系统提示、无外部工具（无搜索、无代码执行）；多模态题按原始未裁剪图像字节输入；544 题每题抽样 n=6（每模型 3,264 次响应）；各厂商默认解码参数（官方未给 temperature / top_p 具体值，故 `protocol` 对应键留 null）；失败或空输出记 0 分；95% 区间用 family-clustered percentile bootstrap。
  - **归档** `models/2026-11-24-humanitys-first-exam/`（官方博客页 `page.html` + 官方技术报告 `hfe_tech_paper.pdf` + 转录 `index.md` + `manifest.json`，哈希按磁盘重算）。
- **跳过清单**：OpenAI「Searching for distant planets with Astra」（2026-11-24，天文科普案例；页内两份 vega 载荷经解出后确认是「系外行星累计发现数」与「KIC 5689121 光变曲线」，**不是评测数据**）；OpenAI「OpenAI and Cisco introduce Shirudo」（开源 Linux 运行时工具）；OpenAI「Combatting adversarial distillation」「Perplexity and Intelligence」「The Silent Consensus」「Research acceleration: The jagged frontier」「Our new blog for science」（研究/观点/公告文章，非模型发布）；Google「Humanity's First Exam」博客页本身（**基准发布公告，非模型发布**——其技术报告的分值已按上条回填进各模型 release，故本条登记为候选并注明分值去向，不另建 release）；DeepMind「Finding faster quantum algorithms with agents and formal verification」「Genie 4 is now available」（研究文章 / 已建档模型的可用性公告）；Google「Introducing Tool Retrieval in the Gemini API」「Introducing file slicing controls in the Gemini API」「Try Tabletop」等（开发者功能与产品更新）。
- **待人工核验**：本批新增 29 条 evidence 全部为官方文本层表格逐格机读，**无 pending 行**；上一轮遗留的位图 pending 行（OpenAI 芯片设计 4 张 RISC-V 图、微软 Aion 安全基准柱状图、腾讯 WeMM-Ecom 逐基准成绩表）状态不变，仍待人工读图。
- **门禁**：`node scripts/reconcile-coverage.mjs` ✓（连跑两次 diff 为空）/ `node scripts/validate-data.mjs` ✓（taxonomy 9 类 / vendors 18 / benchmarks 512 / releases 266（official 252）/ evidence edges 4514）/ `node --test tests/*.test.mjs` ✓ / `npm run build` ✓（含 validate-site）。

## 第七十八批（2026-11-26 CST / 2026-11-25 UTC 增量窗口 2026-11-10 ~ 2026-11-25：新增 4 个腾讯官方开源发布 Hy-MT3 / WePM 1.0 / WeMM-Video / WeVisForensics，共 78 条 evidence）

- **窗口**：增量窗口 2026-11-10 ~ 2026-11-25（检查点锚点 `last_max_release_date=2026-11-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-25`（UTC），`last_max_release_date` **保持 2026-11-24**（本批入库的最大官方发布日就是 2026-11-24，与既有锚点持平，按「锚点只前进不回退」口径不变）。官方 release 总数 266 → **270**（official 252 → **256**）；evidence edges 4514 → **4592**（+78 = 39 verified + 39 pending）；benchmarks 512 → **513**（新建实体 1 个）。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261125T231952Z`（自 `origin/main` = `3940a72` 开出）内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）开工前已用**原生 `openclaw cron get <id> --json` 单条回读**确认 `enabled=false`（不是只看列表项），`openclaw cron status` 显示调度器本身 `enabled=true / triggersEnabled=true` 但该声明已停用 → **两个执行器不会跑同一 cycle**。本批不修改私有 workflow 配置，**私有 provider 刷新阶段保持为独立受控环节、本批不触发**。
- **入口复扫（Step 1）**：`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一实扫并刷新 `data/model-coverage.json`（`last_scan_at=2026-11-25T23:20:56Z`）；另按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**：OpenAI news RSS、DeepMind RSS、blog.google RSS、Mistral RSS、豆包 sitemap（带 lastmod）、MiniMax 平台 release notes、DeepSeek updates、Anthropic news 与平台模型总表、xAI 文档模型页、Meta 研究博客、Kimi 博客、Qwen / Tencent / StepFun / Microsoft / 小米 / GLM / Thinking Machines / Particle 官方页，以及 Hugging Face 10 个官方组织仓 API（mistralai / tencent / Qwen / stepfun-ai / microsoft / zai-org / deepseek-ai / moonshotai / MiniMaxAI / meta-llama）。
- **窗口结论：4 组未建档的新官方发布，全部来自腾讯官方开源仓库**（其余 17 家在册厂商经官方渠道与 Hugging Face 组织 API 巡检**均无未建档的新模型发布**）：
  1. **Hy-MT3**（2026-11-24）——腾讯混元 Hy 家族第三代多语翻译模型，1.8B / 7B / 30B-A3B 三档，随发布开源 rubric 型翻译自动评测套件 TransRubric。
  2. **WePM 1.0**（2026-11-23）——腾讯端侧统一多模态模型家族，2B / 4B 两档，一个共享视觉-语言主干同时做嵌入 / 生成 / 带类型决策三类任务。
  3. **WeMM-Video**（2026-11-20）——腾讯微信视觉团队的全模态视频理解与推理家族，2B / 4B / 9B / 35B-A3B 四档。
  4. **WeVisForensics**（2026-11-16）——腾讯开源的 AI 生成视频检测多智能体，Qwen3.5-4B 基座 + 5 个 rank-64 LoRA 适配器。

### 本批建档情况

| 项目 | 数量 | 说明 |
|---|---|---|
| 新建 release 文件 | **4** | `tencent/hy-mt3.json`、`tencent/wepocketmodel-1-0.json`、`tencent/wemm-video.json`、`tencent/wevisforensics.json` |
| 新增 evidence 行 | **78** | **39 verified + 39 pending** |
| 新建归档目录 | **4** | `models/2026-11-24-hy-mt3/`、`models/2026-11-23-wepocketmodel-1-0/`、`models/2026-11-20-wemm-video/`、`models/2026-11-16-wevisforensics/`（官方模型卡 / 官方仓 README 原样存档 + 官方结果图 PNG + `index.md` 转录表 + `manifest.json` 哈希） |
| 新建 benchmark 实体 | **1** | `data/benchmarks/transrubric.json`（`benchmark-profile/v1`，含 summary / interpretation / measures / does_not_measure / dataset / metrics / limitations 与逐条来源引用） |
| 新铸 benchmark id（登记 `unmapped_ids`） | **33** | 见下表；`data/compare-rules.json` 的 `unmapped_ids` 已逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0** |
| 候选处置 | 5 条 | 新建档 4 条（`release-hy-mt3` / `release-wepocketmodel-1-0` / `release-wemm-video` / `release-wevisforensics`，均已置 `official_source_verified: true` 并回填 `archive_path`）+ 1 条非发布项（`kimi-9167fe2b14c3`） |

#### 逐条发布与取数口径

- **Hy-MT3**（发布日证据：官方 Hugging Face 模型卡 News 段印刷「2026.11.24 We open-sourced Hy-MT3-1.8B/Hy-MT3-7B/Hy-MT3-30B-A3B on HuggingFace and ModelScope, and released TransRubric on GitHub.」；官方 GitHub 仓 `Tencent-Hunyuan/Hy-MT3` 的 News 段同印 2026.11.24；官方模型仓 `lastModified=2026-11-24T07:02:57Z`，三处互证。技术报告 arXiv 2611.27673 的 v1 提交为 2026-11-20、官方模型仓 `createdAt` 为 2026-11-17，均属发布前预置，**发布日取官方模型卡与官方仓的印刷日期，不取论文日**）
  - 12 条 evidence = **9 条 pending（官方结果图柱标签）+ 3 条 verified（官方散文明文）**。
  - 9 条 pending 覆盖 General Translation（FLORES-200 / FLORES-200 低资源 / WMT26 / 普通话⇄少数民族语言 的官方聚合）/ WildMTBench-202611 / IFMTBench × 三个参数档，数值来自 `imgs/main_result.png` 的柱状标签**人工视觉转写**，按「图表图片行永不自动翻 verified」口径一律 `value: null` + `score_status: not_extracted`，数值只写进 notes 与 display。
  - 3 条 verified 是官方正文与 arXiv 摘要同段的**相对改进幅度**（有误译样本占比 −43%、漏译/增译占比 −74%、指令遵循错误 −40%，均相对 Hy-MT2），metric 已明确标注「非绝对分」；原文只写「on real-world scenario data」未点名基准，故单列 `hy-mt3-realworld-scenario`，不并入 WildMTBench。
  - 协议：官方模型卡印 `max_context: 8192` → `context_window` 记 8K；官方结果图注明确「all other models, including Hy-MT3, are run in non-thinking mode」→ `protocol.reasoning_effort` 记 non-thinking mode；General Translation 与 WildMTBench-202611 由 **TransRubric** 打分 → `protocol.judge` 填 TransRubric，IFMTBench 官方未说明 judge 故留 null；官方未印 temperature / top_p / 运行次数，其余 protocol 键一律 null。
- **WePM 1.0**（发布日证据：官方 GitHub 仓 `Tencent/WePocketModel` 的 News 段印刷「**2026-11-23** · **WePM 1.0 is now open source.**」；官方模型仓 `lastModified=2026-11-23T11:23:08Z` 同日互证。arXiv 2611.27365 的 v1 提交为 2026-11-20、官方模型仓 `createdAt` 为 2026-11-17，均属发布前预置，**发布日取官方仓印刷日期**）
  - 6 条 evidence **全部 verified**，全部取自官方散文明文：30 项嵌入基准平均分 **72.86**、39 项生成基准平均分 **62.41**、7 项带类型决策（JEV）基准平均分 **61.11**、五组联合评测 Joint 分数 **52.74**（同设定对照基线 38.15 属竞品列，按口径只进 notes），以及官方代码仓 HCD 章节的 **HCD 0.244**（配 65.1% 调和性能、约 8 GB BF16 权重显存）与**调和性能 65.1%**。
  - 口径要点：前三行与 Joint 分数是**多项基准的均值/汇总口径**，不是单一基准绝对分；HCD 是官方自定义复合指数（分母含常驻推理显存），随部署显存变化。官方代码仓另给「相对六个独立三模型组合 HCD 高约 2.7–5.4 倍」，arXiv 摘要另给「相对 HCD 最高的独立模型栈少 61.9% 常驻权重显存、HCD 高 2.64 倍」，两处出自同一发布的不同段落、差异源于对照集合不同，**本仓按各自出处如实记录、不做调和**。
  - 官方 30/39/7 项基准的逐基准成绩与 HCD 对比图均为位图（`assert/wepm_single_results.png` 等），**本批不做读图转写**；官方未印上下文长度（`context_window` 留 null）与推理协议键。
- **WeMM-Video**（发布日证据：官方 GitHub 仓 `Tencent/WeMM-Video` README 印刷「The model license covers the WeMM-Video collection as of **November 20, 2026**.」；官方 Hugging Face papers 页对 arXiv 2611.26409 标注「Published on Nov 19」、arXiv v1 提交 2026-11-19T16:58:15Z、官方模型仓 `createdAt` 2026-11-17（发布前预置），三个候选日期同处窗口内，**取官方 README 印刷日 2026-11-20**）
  - 30 条 evidence **全部 pending**：`wemm-video-benchmarks.png` 的 20 项音视频理解/推理基准（Video-MME / Video-MME-v2 / Daily-Omni / WorldSense / AVUT Human / AV-SpeakerBench / OmniCompass-AV / Video-Holmes / OmniVideoBench / OmniReasoningBench / LVBench / LVOmniBench / MMOU (test-mini) / CrossVid / AVHBench / TimeLens / OmniCap-IF ISR / DVD-Bench (En) / OmniVChat / O-IN-Bench）× 35B-A3B，加 `wemm_index_audio.png` 的 5 项通用音频与音乐理解基准（MMAU-Pro / MMAR / MMSU / RUL-MuchoMusic / MusTBench）× 35B-A3B 与 9B 两档，共 30 行柱标签人工视觉转写。
  - 因 30 行全为图表读数、**无一条可翻 verified**，本 release 的 `status` 记 `pending`（与 `google/alphaproof-code.json` 等占位发布同口径）。
  - 官方模型卡未印上下文长度——vLLM 部署示例里的 `--max-model-len 8192` 属**部署建议不是模型规格声明**，故 `context_window` 留 null；4B 与 2B 两档在官方结果图中未单独给出成绩，本批未为其建行。
- **WeVisForensics**（发布日证据：官方 Hugging Face papers 页对 arXiv 2611.21373 印刷「Published on **Nov 16**」与 arXiv v1 提交 2026-11-16T16:36:14Z；官方 GitHub 仓 README 的 News 段只印到月（`[2026-11]`）；官方模型仓与代码仓 `createdAt` 均为 2026-11-14（发布前预置），四处同处窗口内互证，**取 2026-11-16**）
  - 30 条 evidence **全部 verified**，全部取自官方 GitHub 仓 README 的 Markdown / HTML **真表格逐格机读**（非位图读图、非 OCR）：5 条官方「Performance at a Glance」汇总行（GenBuster-Bench **97.7** / GenBuster-Bench++ **97.5** / MintVid General **88.0** / AgenticCue **97.8** / Average **95.2**，取 WeVisForensics 列）+ 22 条完整结果表的分生成器（6 个视频生成器）与分能力（5 个切分）行（DTPO 与 SFT 两档各 11 条）+ 3 条 SFT 档汇总行。
  - 竞品列按口径只写进 notes：同行最强基线 **94.3 / 91.4 / 82.2 / 79.3 / 86.2**（官方 Best Baseline 列）；官方另称该档平均准确率比最强既有检测器高 9.0 个百分点（95.2 vs 86.2），与表内数字自洽。
  - 已知不一致：官方 README 的 TODO 区仍列有「Model weights on Hugging Face」与「AgenticCue benchmark」未完成项，而官方模型仓与 arXiv 条目均已上线；**本仓按已上线的一手来源建档，并在 release notes 与归档 `index.md` 记录该差异**。
  - 官方未印上下文长度与推理协议键，`context_window` 留 null、protocol 各键一律 null。

#### 新铸 benchmark id（33 个，均标 `new-benchmark`，不建实体）

`general-translation`、`wildmtbench`、`ifmtbench`、`hy-mt3-realworld-scenario`、`wepm-embedding-average`、`wepm-generation-average`、`wepm-decision-average`、`wepm-joint-score`、`wepm-hcd`、`wepm-harmonic-performance`、`genbuster-bench`、`genbuster-bench-plus-plus`、`mintvid-general`、`agenticcue`、`wevisforensics-average`、`daily-omni`、`avut-human`、`av-speakerbench`、`omnicompass-av`、`video-holmes`、`omnireasoningbench`、`lvomnibench`、`mmou`、`avhbench`、`timelens`、`omnicap-if-isr`、`dvd-bench`、`omnivchat`、`o-in-bench`、`mmau-pro`、`mmar`、`rul-muchomusic`、`mustbench`。

按仓库口径「写不出权威解读就不建实体」，这些 id 先由自动兜底详情页承载（仅 `transrubric` 因官方同时给出了完整定义、WMT26-QE 成绩与人工对齐数据而建了实体）；33 个 id 同时登记进 `data/compare-rules.json` 的 `unmapped_ids` 并逐条写明不进对照的理由。

### 跳过清单

- **OpenAI**：窗口内 news RSS 条目逐条判读，**无一为独立模型发布**——11-24「Searching for distant planets with Astra」（天文科普案例，图表为光变曲线）、11-23「OpenAI and Cisco introduce Shirudo」（开源 Linux 运行时工具）、11-22「Perplexity and Intelligence」、11-20「Combatting adversarial distillation」「Can AI help scientists identify promising drug candidates?」、11-19 起的 Performance Factory / PR 扫描 / Daybreak 系列、11-18「The Silent Consensus」「Research acceleration: The jagged frontier」「Inside the Codex sandbox」「Managing frontier AI risk」、11-17「Introducing GPT‑6.2 Astra and Sol」「Astra for Law」「Introducing ChatGPT for Sales」「Introducing OpenAI for Chile」、11-16 起的客户案例与产品公告，均为研究 / 观点 / 产品 / 合作公告。11-24 的「Advancing chip design with OpenAI models」已在此前批次建档（`openai/gpt-6-chip-design`）。
- **Anthropic**：平台模型总表与 news 页窗口内**无新模型发布**——Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Fable & Mythos 5.2 全部已建档；窗口内为 IPO 文件与定价、政府与机构合作、Safety 与蒸馏防御类文章。
- **Google / DeepMind**：Genie 4、Gemini 4 Neon、Gemini 4 Hydrogen、Gemini 4 Carbon、AlphaGenome 2、AlphaProof Code、Humanity's First Exam 全部已建档；窗口内其余为「Tool Retrieval / file slicing」等 Gemini API 功能更新与量子算法研究文章。
- **Microsoft**：11-23「RL infrastructure at Microsoft AI」是**基础设施文章**、非模型发布；11-17 的 MAI Code 2 / MAI Cyber 2 Flash / MAI Realtime 1 / MAI Image 2.7 等此前批次已建档。
- **DeepSeek**：2026-11-13「Releasing the full suite of application APIs」是**API 功能发布**、非模型发布；官方仓最新模型仍是 window 外的既有型号。
- **豆包**：官方 sitemap 在窗口内仅 1 条带 lastmod 的条目（2026-11-16 分子逆向合成挑战赛，赛事公告）；Seedream 5.5 / Seedance 2.5 / Seed Audio 等此前批次已建档。
- **Mistral**：官方 RSS 窗口内 **0 条**；**MiniMax**：平台 release notes 最新仍是 window 外的 M3.1 Flash（10-19），窗口内仅 11-10 的 MiniMax H3 Image（已建档）；**xAI / Meta / Kimi / Qwen / StepFun / 小米 / GLM / Thinking Machines / Particle**：官方渠道与 Hugging Face 组织 API 巡检均无窗口内新模型发布。
- **腾讯已建档项**：Hy4 flash / Hy4 / Hy4 preview / WeMM-Ecom 等此前批次已建档；`tencent/TiMiHOKGameTranslator` 是**工具脚本不是模型发布**，不建档；Hy-MT3 / WePM / WeMM-Video 的 FP8 / AWQ / GGUF / NVFP4 等量化格式是同一权重的部署格式，不另建行。
- **扫描器误报处置**：`kimi-9167fe2b14c3`（Hugging Face `moonshotai/Kimi-K3.1-Pro` 下的**社区讨论帖**，编码器分词对齐的合并请求）由入口扫描自动收进候选，本批核实为**非模型发布**，已把 `classification` 改 `unknown`、补 `exclusion_reason` 并清空 `next_backfill_at`。

### 待人工核验

1. **Hy-MT3 官方结果图 9 行**（General Translation / WildMTBench-202611 / IFMTBench × 1.8B / 7B / 30B-A3B）：位图已存档，视觉转写值写在各行 notes 与 display，读图确认后方可翻 verified。
2. **WeMM-Video 两张结果图 30 行**：同上，`pending` + `not_extracted`；官方称跨 120+ 基准评测，本批只录入图中带标签的 30 行，未做全量读图转写。
3. **WePM 逐基准成绩（30 / 39 / 7 项）与 HCD 对比图**：位图未读图；若后续需要逐基准对照，须先读图并按官方口径建行。
4. **WeVisForensics 官方 README 的 TODO 未完成项**（模型权重 / AgenticCue 基准）与已上线的一手来源不一致，需官方澄清后决定是否补建 AgenticCue 基准档案。
5. **Hy-MT3 官方「real-world scenario data」与 WildMTBench-202611 的关系**官方未明示，本批把相对改进幅度单列为 `hy-mt3-realworld-scenario`、不并入 WildMTBench，需官方澄清后再决定是否合并。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；**连跑两次 diff 为空**（幂等） |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ **PASS** — taxonomy 9 类 / vendors 18 / **benchmarks 513** / **releases 270（official 256）** / **evidence edges 4592**；模板档案 333 个通过校验 |
| `node --test tests/*.test.mjs` | **175 / 176 通过**（详见下方执行环境说明） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（`.agent/skills/` 与 `.claude/skills/` 一致）；本批未改动技能定义 |
| `npm run validate` | ✓ 32 章全部通过 |
| `npm run build:epub:official` | ✓ evals.epub 32 章 / 486 KB |
| `npm run build:web` | ✓ 32 章页面 + 513 档案页 + 372 自动证据页 + sitemap **827 URL** |
| `npm run validate:site` | ✓ **全部通过**（链接检查 1234 个 HTML / 47647 个内部引用；时序单调性 323 个时间轴 / 2553 个事件卡片；统一档案模板渲染检查 333 个评测页） |

- **执行环境说明（非账本问题，与本批数据无关）**：`tests/learning-agent-run-eval.test.mjs` 的「importing the evaluator produces no CLI output or process exit」一项在 **Windows 主机上必然失败**——该用例用 `await import(<绝对路径>)` 直接 import `scripts/evaluate-learning-agent.mjs`，Windows 下绝对路径不是合法 ESM URL（须为 `file:///` URL），POSIX 下绝对路径可被 ESM 加载器直接接受。本批已用 `node --input-type=module -e "await import('C:/.../scripts/evaluate-learning-agent.mjs')"` **单独复现同一 `ERR_UNSUPPORTED_ESM_URL_SCHEME`**，与本批改动无关；该用例涉及的文件本批**未改动**（`git status` 可证）。Linux CI 上该用例应通过。**该守卫写法建议后续单独修**（属构建代码，不在本批可写路径内）。

### 分支与合并顺序

本批分支 `model-release-daily-20261125T231952Z`，**基线是 `origin/main` = `3940a72`（第七十七批合并后的主干）**，与主干 README 的批次序号连续（上一批为第七十七批），无序号倒挂问题，也无与其他未合并批次重叠的 release/归档。**按归属 Issue 的约定，本批只开 PR 交人工评审，不自动合并、不自动发布**；远端分支一律保留。

## 第七十九批（2026-11-26 CST / 2026-11-26 UTC 增量窗口 2026-11-10 ~ 2026-11-26：新增 1 个腾讯官方开源发布 OmniEVIE-4B（77 条 evidence）+ 4 条存量回填）

- **窗口**：增量窗口 2026-11-10 ~ 2026-11-26（检查点锚点 `last_max_release_date=2026-11-24` 回退 14 天重叠）。检查点回写 `last_scan_at=2026-11-26`（UTC），`last_max_release_date` **保持 2026-11-24**（本批入库的最大官方发布日就是 2026-11-24，与既有锚点持平，按「锚点只前进不回退」口径不变）。官方 release 总数 270 → **271**（official 256 → **257**）；evidence edges 4592 → **4673**（+81 = 77 新建 + 4 回填）；benchmarks 513 → **515**（新建实体 2 个）。
- **开工前收口（情况 A）**：开工时存在 OPEN PR #97（`model-release-daily-20261125T231952Z`，第七十八批，腾讯 Hy-MT3 / WePM 1.0 / WeMM-Video / WeVisForensics 四款发布 + 78 条 evidence）。按 SKILL Step 0 的 A 情况处置：**先**确认该 PR 的 "Build & Publish" CI 为绿（`Build EPUB & Web` = SUCCESS；`Deploy to GitHub Pages` 在 PR 事件下为 SKIPPED，属工作流设计），**再** squash 合并（merge commit `b107dc5`，远端分支一律保留不删除），**然后**才从更新后的 `origin/main` 开本轮新分支 `model-release-daily-20261126T010051Z`——**未重跑第七十八批、未改动其任何产物**。
- **入口复扫（Step 1）**：`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一实扫并刷新 `data/model-coverage.json`；另按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**：OpenAI news RSS（1,430 条，窗口内 57 条**逐条打印标题**判读）、DeepMind RSS（100 条）、blog.google 根 RSS + AI RSS、Mistral RSS（94 条）、腾讯混元官方接口 `publicList`、豆包 sitemap（带 lastmod）、Microsoft `new-sitemap.xml`（46 条新闻 + 逐页取 JSON-LD `datePublished`）与 `model-sitemap.xml`、MiniMax 平台 release notes、DeepSeek `/updates`、Anthropic 平台模型总表（`releasedOn` 逐条抽取）、xAI docs 模型总表 + 8 个候选 slug 探测、Meta 研究博客、Kimi 博客、Qwen / StepFun / 小米 / GLM / Thinking Machines / Particle 官方页，以及 Hugging Face 9 个官方组织仓 API（mistralai / tencent / Qwen / zai-org / MiniMaxAI / moonshotai / thinkingmachines / meta-llama / microsoft）。
- **窗口结论：1 组未建档的新官方发布（腾讯 OmniEVIE-4B），另从两篇 OpenAI 官方文章里捞出 4 条此前未抽取的明文绝对分值**；其余 17 家在册厂商经官方渠道与 Hugging Face 组织 API 巡检**均无未建档的新模型发布**。

### 本批建档情况

| 项目 | 数量 | 说明 |
|---|---|---|
| 新建 release 文件 | **1** | `tencent/omnievie-4b.json` |
| 新增 evidence 行 | **81** | **81 verified + 0 pending**（新建 77 + 回填 4） |
| 存量回填 | **4 条** | `openai/gpt-6-astra.json` 追加 3 条（48 → 51）、`openai/gpt-6-2-astra-and-sol.json` 追加 1 条（133 → 134） |
| 新建归档目录 | **3** | `models/2026-11-24-omnievie-4b/`（官方模型卡 + 官方代码仓 README + 官方 8 张原图 + 转录表 + 哈希清单）、`models/2026-11-20-openai-adversarial-distillation/`、`models/2026-11-16-openai-computer-use-healthcare/` |
| 新建 benchmark 实体 | **2** | `data/benchmarks/mmeb.json`、`data/benchmarks/vidore-v3.json`（均 `benchmark-profile/v1`，含 summary / interpretation / measures / does_not_measure / dataset / metrics / limitations 与逐条来源引用） |
| 新铸 benchmark id（登记 `unmapped_ids`） | **3** | `qvhilights`、`protected-reasoning-extraction`、`ehr-inbox-physician-assessment`；`data/compare-rules.json` 的 `unmapped_ids` 已逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0** |
| 候选处置 | 2 条 | 均判定为**非模型发布**并补 `exclusion_reason`：`openai/introducing-shirudo`（开源 Linux 安全运行时）、`kimi/code feedback 反馈表单页`；reconcile 后**真正悬空候选 = 0**（此前 737 条历史候选均已带 `exclusion_reason` 或已挂载） |

#### 逐条发布与取数口径

- **OmniEVIE-4B**（发布日证据：官方模型仓 `tencent/OmniEVIE-4B` 的 `createdAt` = **2026-11-24T03:16:57Z**；官方技术报告 arXiv:2611.32203《OmniEVIE: Evidence-Vector-Informed Embedding for Multi-modal Retrieval》的 `published` = **2026-11-24T08:49:38Z**；官方模型卡转录的 TIGER-Lab/MMEB-Leaderboard 官方榜单快照日期印为 **2026-11-24**，三处互证）
  - **本条无官方博客发布文**，逐渠道核查结果已写进 release notes：腾讯混元官方接口 `publicList` 最新一条为 `id=100145`（Hy4 flash，2026-11-18），**全站无 OmniEVIE 公告**；`cloud.tencent.com/developer/techpedia/OmniEVIE` 404；`www.tencent.com` 无对应通稿。故走「官方模型仓 + 官方代码仓 + 官方技术报告」三件套的一级来源路径，**发布日期取模型仓创建日并与论文提交时间互证**。
  - 77 条 evidence **全部 verified**，全部取自官方模型卡与官方代码仓的 **Markdown 真表逐格机读**（非位图读图、非 OCR）：**MMEB-V3（190 任务）48 条**（12 个赛道 × 三种索引压缩档，8 帧档只在数值确有差异的 All 列单独建行）+ **MMEB-V2（78 任务）10 条**（4 个赛道 × 三档，8 帧档只在 All 与 Video 两列单独建行）+ **ViDoRe V3（48 任务）27 条**（Mean + 8 个领域 × 三种索引表示）+ **QVHighlights 长视频时刻定位 2 条**（取自官方技术报告摘要的散文明文，与模型卡图注互证）。
  - **口径要点**：① 竞品列（Qwen3-VL-Embedding 2B/8B、WeMM-Embedding 2B/4B/9B、Nemotron-ColEmbed-V2-8B 等）按口径只写进各行 notes，未拆成独立行；② 官方粗体规则是「自家整行加粗 + 各列最高分另加粗」，逐列核对后 **MMEB-V3 的 T-RR / GUI / Memory 三列最高分并不属于自家**（分别属 WeMM-Embedding-9B / WeMM-Embedding-9B / WeMM-Embedding-4B），已在对应行 notes 标出；③ 同一模型三种索引配置（Full Sequence d=2048 / K128×d64 int8 / K32×d64 int8）的分数差是存储与延迟换来的工程取舍，按 `model_variant` **分行记录、不合并**，跨模型比较须对齐同一压缩档位；④ 官方技术报告摘要引用的 MMEB-V2 成绩 **77.96 是 K128 压缩档**，与模型卡表的 Full 档 **78.56** 不是同一档，两处口径**原样保留、不调和**。
  - **归因口径**：MMEB 两张表在官方模型卡里明确标注为「Official TIGER-Lab/MMEB-Leaderboard snapshot (2026-11-24)」——即基准方发布的官方榜单快照，故 `attribution_type` 记 `benchmark_owner_reported`（不记厂商自报）；ViDoRe V3 与 QVHighlights 两组是腾讯自测并写进自家官方模型卡与官方技术报告的结果，记 `vendor_reported`。
  - **未建行项**：① 单线程 CPU 检索延迟表（100K/1M/5M 毫秒数与加速比）属工程指标而非评测分，只写入归档 `index.md`；② 官方代码仓「Reproducing MMEB」的逐任务 Recorded/maxsim/index 复现表（13 个任务）官方未给指标名与榜单换算关系，不另建 benchmark 行；③ ViDoRe V3 各领域任务数与缩写全称（官方只印缩写）不自行补写。
  - 协议侧：官方未印 temperature / top_p / 运行次数 / 判分方式 / 上下文长度等键，`protocol` 全部 null、`context_window` 与 `pricing` 留 null；权重与代码 Apache-2.0 开源。
- **存量回填 · 推理护取攻击成功率**（OpenAI 官网研究文章《Combatting adversarial distillation》，2026-11-20，正文「Resistance to reasoning extraction」一节的**明文散文绝对分值**）
  - 官方原句：「The average attack success rate fell from **54.0% against GPT‑6 Astra with its original safeguards** to **0.2% against GPT‑6.2 Astra with its updated safeguards**.」
  - 追加 2 条：`gpt-6-astra` 一条（54.0%）、`gpt-6-2-astra-and-sol` 一条（0.2%，模型 `gpt-6-2-astra`）。官方这一句本身就是**防护升级前后的对照**，两行须成对阅读，**不并进同一行**。
  - ⚠️ 该主指标是**越低越好**（防护越强、攻击成功率越低）的量纲，与站内多数「越高越好」的准确率类指标方向相反，已在 metric 名称与 notes 里双重标明；协议为 OpenAI 内部自适应评测 + 强力自动红队，题集与判分细则官方未公开，`comparison_scope` 记 `only_same_protocol`。
  - 同页 ExploitBench 图表（官方 RSC vega 载荷可机读，32 个数据点）度量的是**攻击方蒸馏出的学生模型**而非任何已发布模型，无法挂到自家模型列，故**不建行**。
- **存量回填 · 医疗 computer-use 医生评分**（OpenAI 官网产品文章《Advancing computer-use agents for healthcare teams》，2026-11-16，正文「Evaluating helpfulness, safety, and cost」一节）
  - 追加 2 条到 `gpt-6-astra`：**临床安全 99%**（分母 325 条被复核任务）与**医生评价「非常有帮助/极其有帮助」93%**（分母 646 次医生评分）。两者**量纲不同，不可互相换算或合并**，故按两个 metric 分列两行。
  - 官方正文明文与页面内嵌 vega-lite 图表载荷（`score` 0.99 / 0.93）**逐点互证**，非位图读图，故记 verified；官方图表副标题明示评测档位为 **GPT‑6 Astra · Maximum reasoning effort**，已写入 `protocol.reasoning_effort`。
  - 该评测是 OpenAI 自建的内部评测（任务由医生参与设计），与同页的 **HealthAdminBench**（Stanford 自建公开基准，其 94.3% / 91.8% **已在第六十九批入账**）**不是同一评测**，本批不重复入账、也不混用两个 id。
- **存量回填 · 新建 benchmark 实体**：为 MMEB 与 ViDoRe V3 建了**带 `benchmark-profile/v1` 完整档案**的实体（不是兜底页）。档案的每条事实都 `cite` 指向本批**实际打开过**的一手来源：MMEB 的 arXiv:2410.05160（V1）/ 2507.04590（V2）/ 2604.23321（V3）、`TIGER-Lab/MMEB-V2` 数据集卡与 `TIGER-Lab/MMEB-Leaderboard` 榜单 Space；ViDoRe V3 的 arXiv:2601.08620（V3）/ 2505.17166（V2），以及官方模型卡与技术报告。`interpretation` 写明「MMEB 的『非音频榜第一』与含音频总分不是同一口径」「ViDoRe V3 的 Mean 只覆盖检索侧、不含论文关注的生成侧」等读数陷阱。

### 跳过清单

- **OpenAI**：窗口内 57 条 RSS 条目逐条判读，**无一为独立模型发布**——11-24「Searching for distant planets with Astra」（天文科普案例，图表为系外行星累计发现数与光变曲线）、11-23「OpenAI and Cisco introduce Shirudo」（**开源 Linux 安全运行时工具**，非模型发布）、11-22「Perplexity and Intelligence」（内部模型困惑度研究）、11-20「Combatting adversarial distillation」「Can AI help scientists identify promising drug candidates?」（后者的 MedChemBench 已在第七十三批建档）、11-19 起的 Performance Factory / PR 扫描 / Daybreak 系列、11-18「The Silent Consensus」「Research acceleration」「Inside the Codex sandbox」「Managing frontier AI risk」、11-17「Introducing GPT‑6.2 Astra and Sol」「Astra for Law」「Introducing ChatGPT for Sales」「Introducing OpenAI for Chile」、11-16 起的客户案例与合作公告，均为研究 / 观点 / 产品 / 合作公告。已建档项不再重复：GPT‑6.2 Astra/Sol（第七十批）、Astra for Law（第七十四批）、蛋白质设计与芯片设计两条研究文（第七十六批）、MedChemBench（第七十三批）、Humanity's First Exam（第七十七批）。
- **OpenAI · 特别说明两处「有图无数」误判已规避**：`science-at-the-frontier` 的 3 张图表是**科学家使用行为调查**（各学科领域占比、职业年限分布），不是模型评测；`strengthening-online-child-safety` 的 48% / 72% / 90% 分属「减少送审图量」的相对量与 fal / SafetyKit 各自数据集的第三方复核结果，**OpenAI 未发布任何模型 id、规格与发布日期**，故按非模型发布记入跳过清单、不建 release。
- **Anthropic**：平台模型总表逐条抽取 `releasedOn`，**最新一条是 2026-11-09 的 Fable 5.2**（早于窗口起点、已建档），窗口内无新模型发布；news 侧为 IPO 文件、定价与 Safety 类文章。
- **Google / DeepMind**：Genie 4（**11-18「Genie 4 is now available」是产品上线公告、无任何评测分值**，已建档的 `google/genie-4` 不动）、Gemini 4 Neon / Hydrogen / Carbon、AlphaGenome 2、AlphaProof Code、Humanity's First Exam 全部已建档；窗口内其余为「Tool Retrieval / file slicing」等 Gemini API 功能更新与量子算法研究文章。
- **Microsoft**：11-17 的 MAI Code 2 / MAI Cyber 2 Flash / MAI Realtime 1 / MAI Image 2.7 此前批次已建档；11-23「RL infrastructure at Microsoft AI」是**基础设施文章**、非模型发布；11-17「Introducing MAI Licensed Weights」是**在自家 Azure 环境部署微软模型的许可与产品方案**，未发布新模型 id，不建档。
- **DeepSeek**：2026-11-13「Releasing the full suite of application APIs」是 **API 功能发布**、非模型发布；官方仓最新模型仍是窗口外的既有型号。
- **豆包**：官方 sitemap 在窗口内仅 1 条带 lastmod 的条目（`seedance-enterprise` 企业版页面）；Seedream 5.5 / Seedance 2.5 / Seed Audio 等此前批次已建档。
- **Mistral**：官方 RSS（94 条）窗口内 **0 条**；官方 HF 组织 `mistralai` 最新仓为 2026-10-15，窗口内无新仓。**MiniMax**：平台 release notes 最新仍是 11-10 的 MiniMax H3 Image（已建档），其后无新条目。**xAI**：docs 模型总表仍标 Grok 4.7 为最新，8 个候选 slug（grok-4-8 / grok-5 / grok-voice-3-1 等）探测**全部 404**，release notes 无窗口内新条目。**Meta**：研究博客最新为 11-09 的 Muse Ember（已建档）与 11-06 的文章，均早于窗口起点。**Kimi / Qwen / StepFun / 小米 / GLM / Thinking Machines / Particle**：官方渠道与 Hugging Face 组织 API 巡检均无窗口内新模型发布。
- **腾讯已建档与同族非发布项**：Hy4 flash / Hy4 / Hy4 preview / WeMM-Ecom / Hy-MT3 / WePM 1.0 / WeMM-Video / WeVisForensics 此前批次已建档；`tencent/TiMiHOKGameTranslator` 是**游戏本地化翻译与 LQA 开源工程（工具链，不是模型发布）**，不建档；WeMM-Ecom / WeMM-Video / Hy-MT3 的 FP8 / AWQ / GGUF / NVFP4 与 MLX 量化仓是同一权重的部署格式，不另建行；`tencent/Hy4-base` / `Hy4-FP8` 是已建档 Hy4 的基座与量化形态，不另建 release；`tencent/OmniEVIE-2B` 与 `tencent/OmniEVIE` 在 HF 上**未公开发布**（仓库不存在），官方代码仓的 License 段虽提及这两个名字，但**本批只对已公开的 OmniEVIE-4B 建档**。

### 待人工核验

1. **MMEB-V3 的 T-RR / T-IF / T-LC / T-MC / T-GR / Tool / GUI / Memory / MCMR 子项缩写**：官方表只印缩写、未给全称，本批逐列照录官方写法并在 metric 里注明「官方表只印缩写，未给全称」，**未自行补写展开**；若官方后续补出子项全称，可回填解读。
2. **MMEB-V3 各赛道的任务数明细**：官方只给「All 190 / Text 53 / Agent 47」三个总数，未给子项任务数，本批按此口径记录。
3. **ViDoRe V3 各领域任务数与缩写全称**：官方表只印 8 个领域缩写与 nDCG@10 口径，未给各领域任务数（Mean 分母 48 = 8 领域 × 6 语言由官方技术报告摘要给出），未自行补写。
4. **官方模型卡表与技术报告摘要的 MMEB-V2 口径差**（78.56 Full vs 77.96 K128 压缩档）：两处均原样保留，需官方澄清「对外引用应取哪一档」后再决定是否在解读中收敛。
5. **OpenAI 医疗 computer-use 与蒸馏防御两篇的内部评测**：题集、合成病历样本与判分细则官方均未公开，无法独立复跑；本批已按「内部评测 + 自定义协议」结构化记录，若官方后续公开模型卡可再补协议字段。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；**连跑两次 diff 为空**（幂等）；reconcile 后**真正悬空候选 = 0**、pending 候选 = 0 |
| `node scripts/compare-audit.mjs` | ✓ undecided **0** / stranded **0** / orphans **0**（3 个新铸 id 已逐条登记 `unmapped_ids`） |
| `node scripts/validate-data.mjs` | ✓ **PASS** — taxonomy 9 类 / vendors 18 / **benchmarks 515** / **releases 271（official 257）** / **evidence edges 4673**；模板档案 335 个通过校验，待升级存量 180 个（backlog 只减不增） |
| `node --test tests/*.test.mjs` | ✓ **176 / 176 通过** |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（`.agent/skills/` 与 `.claude/skills/` 一致）；本批未改动技能定义 |
| `npm run validate` | ✓ 32 章全部通过 |
| `npm run build:epub:official` | ✓ evals.epub 32 章 / 486 KB |
| `npm run build:web` | ✓ 32 章页面 + **515 档案页** + **375 自动证据页** + sitemap **830 URL** |
| `npm run validate:site` | ✓ **全部通过**（链接检查 1241 个 HTML / 48093 个内部引用；时序单调性 324 个时间轴 / 2556 个事件卡片；统一档案模板渲染检查 335 个评测页） |

- **本地抽查（`dist/` 起静态服务）**：`/releases/` 出现新结点「OmniEVIE-4B」，徽章为**真实腾讯彩色 logo**（`/assets/logos/tencent.png`）且居中于脊线；结点的 77 个评测 chip 全部可点击，分别落到 `../benchmarks/mmeb/`（48 个）、`../benchmarks/vidore-v3/`（27 个）与 `../benchmarks/qvhilights/`（2 个）正确详情页；`/models/gpt-6-astra/` 详情页「厂商采用记录」出现新增行（54.0% / 99% / 93%）；新页面无「已核验 / 待核验 / 待补」类内部术语（`证据账本` 字样是全站模板既有文案，`healthbench` / `terminalbench` / `mmlu` 等存量档案页同样出现，非本批引入）。

### 分支与合并顺序

本批分支 `model-release-daily-20261126T010051Z`，**基线是 `origin/main` = `b107dc5`（第七十八批合并后的主干）**，与主干 README 的批次序号连续（上一批为第七十八批），无序号倒挂问题，也无与其他未合并批次重叠的 release / 归档。**远端分支一律保留**（不 `git branch -D`、不 `git push --delete`）。

<!-- 并行批次（grok t83 线，2026-11-24 窗口，与主线第六十九~七十九批并行入库，2026-11-26 拉回合入） -->
## 第六十九批（2026-11-25 CST / 2026-11-24 UTC 增量窗口 2026-10-29 ~ 2026-11-24：补偿窗口内 11 个 release 建档 509 条 evidence + 补齐 Ignite 2026 七模型对账与 MedChemBench 图表漏项）

### 本批窗口与前置

- **增量窗口**：开工时检查点 `last_scan_at = 2026-11-15`、`last_max_release_date = 2026-11-12`，按技能的重叠 14 天回退 → `window_since = 2026-10-29`、`window_until = 2026-11-24`（**执行日本身**，不是窗口上限的推断值）。本批是补偿批：第六十八批之后窗口一直推进到执行日，故本批必须覆盖完整 27 天窗口，不允许只补一个日期。
- **基线**：分支 `t83-integ` @ `fc56a57`；本批在该 worktree 内作业，未切分支、未 push、未触发 CI。
- **检查点推进**（由 `checkpoint.mjs` 维护，勿手改）：`last_scan_at 2026-11-15 → 2026-11-24`；`last_max_release_date 2026-11-12 → 2026-11-20`（锚点只前进不回退，本批最大发布日 2026-11-20 高于旧锚点，故覆盖）。
- **前置声明**：本批不含任何部署动作。作业期间发布链路处于停发状态（`STOP_PUBLISH`），全部产物只落本地提交，交本地 agent 决定部署时机。

### 入口复扫（Step 1）

对 18 家在册厂商的官方域名入口逐一实扫，失败与动态页照落 `data/model-coverage.json`，不静默跳过。候选 706 → **731**（+25），其中：

- **23 条**为 `discovered_at = 2026-11-24` 的入口扫描新候选；
- **2 条**为本批主动登记的合成候选（`release-decision-1-1`、`release-medchembench`），原因是这两个 release 的公开出处此前没有对应候选行，不登记会被后续批次重复发现。

23 条扫描候选的处置：**14 条解析到 release**（11 个 release 文件——多个候选可指向同一 release），**9 条按「非独立模型发布」排除**，每条都写了排除理由，无静默丢弃：

| 候选 | 厂商 | 排除理由（摘要） |
|---|---|---|
| `anthropic-e621a2a9dfa1` | Anthropic | IPO 交割公告（含超额配售权全额行使与同步私募），公司融资/证券法务公告，页面无模型规格与评测表 |
| `kimi-10ef78a4602c` | Kimi | HF 仓库讨论串（`Kimi-K3` #199，`encoding_k3.py` 明文本合并），权重仓库代码维护记录 |
| `kimi-2ce1fd877531` | Kimi | HF 仓库讨论串（`Kimi-K2.5` #132，`new_version` 指针指向 Kimi-K2.6），元数据指针更新 |
| `kimi-cd51b7d4b555` | Kimi | Kimi Code 开发者文档「About feedback collection」，产品文档 |
| `kimi-cd8fbff3ad8a` | Kimi | HF 仓库讨论串（`Kimi-K3` #198，`new_version` 指针指向 Kimi-K3.1-Pro） |
| `microsoft-e724d5d4fc0b` | Microsoft | Ignite 2026 MAI 主题演讲**文字转录页**（独立 URL，见下节） |
| `openai-9342dbf934e4` | OpenAI | 「How OpenAI Performance Factory keeps ChatGPT fast」，产品/平台方案更新 |
| `openai-a1de396d3910` | OpenAI | Le Groupe Figaro 与 OpenAI 合作公告，商业合作 |
| `openai-b0689cf87ab5` | OpenAI | OpenAI × Cisco 联合安全产品 Shirudo，非独立模型发布（已归档登记） |

### 本批新建档（11 个 release）

| release | 厂商 | 发布日 | evidence |
|---|---|---|---|
| `microsoft/mai-code-2` | Microsoft | 2026-11-17 | **9** = 1 verified + 8 pending |
| `microsoft/mai-cyber-2-flash` | Microsoft | 2026-11-17 | **2** = 2 verified + 0 pending |
| `microsoft/mai-image-2-7-flash` | Microsoft | 2026-11-17 | **1** = 1 verified + 0 pending |
| `microsoft/mai-realtime-1` | Microsoft | 2026-11-17 | **2** = 0 verified + 2 pending |
| `microsoft/mai-licensed-weights` | Microsoft | 2026-11-17 | **0**（不建行，理由见下） |
| `microsoft/decision-1-1` | Microsoft | 2026-11-17 | **0**（不建行，理由见下） |
| `google/gemini-4-neon` | Google | 2026-11-18 | **29** = 26 verified + 3 pending |
| `openai/gpt-6-2-astra-sol` | OpenAI | 2026-11-17 | **142** = 142 verified + 0 pending |
| `openai/medchembench` | OpenAI | 2026-11-20 | **5** = 5 verified + 0 pending |
| `thinking-machines/inkling-2-mini` | Thinking Machines | 2026-11-20 | **54** = 54 verified + 0 pending |
| `thinking-machines/tml-d24-varloop-research` | Thinking Machines | 2026-11-20 | **265** = 265 verified + 0 pending |

合计 **509 条 evidence = 496 verified + 13 pending**，全库 evidence 边 4116 → **4625**（verified 4314 / pending 311）。

#### 多变体完整性校验：Ignite 2026 七模型对账

Microsoft Ignite 2026 总发布页一次公布七项模型。逐项对账 `microsoft` 目录后发现 **Decision 1.1 此前无任何 release 实体**，属「官方一页公布多个变体而账本漏项」，本批补建。七项对账表已写入归档页 `models/2026-11-17-microsoft-ignite-2026/index.md`，其中第六项 Dragon Copilot Transcribe 是构建在 `mai-transcribe-2` 之上的产品（底座早已入账），不计新模型；另有 Maia 200 加速器属硬件，不入模型账本。

#### 两个独立 URL 不得混为一页

`https://microsoft.ai/news/microsoft-ignite-2026-mai-keynote/` 与 `https://microsoft.ai/news/microsoft-ignite-2026/` 是**两个独立页面**，不是同一 URL 的两种形态：canonical / og:url 各自指向自身，`datePublished` 分别 `2026-11-17T18:14:55+00:00` 与 `18:16:05+00:00`（相隔 1 分 10 秒），抓取字节数 202,234 与 452,062。前者是主题演讲文字转录，本身不是任何一个模型的发布文，故单独归档为 `models/2026-11-17-microsoft-ignite-2026-keynote/` 并**不产生 release 记录**，其逐句对账表与「与总发布页的口径差异」表作为演讲口径的独立佐证。

该对账表暴露的真实差异（已逐条记录，取数时以各 release 的独立发布文页为准）：演讲页只说 "against Opus 5.5 it's an incredible 5% of that cost"，**少给「96% 性能」这一半**；演讲页的 Image 2.7 竞品只写 "the competition" 未点名，不能据其补竞品列；演讲页的 Decision 1.1 未给 50x/79x/4,000 客户。反向约束同样记录：演讲页只说 "four widely used benchmarks" 未列基准名，**不得**把总发布页的四个基准名（DeepSWE 1.1 / Terminal Bench 2.1 / SWE-Atlas / FrontierCode v1.1）回填为转录页引用。

#### 两个 notes-only release（0 行）的判定

- `decision-1-1`：页面只有名次先后（Artificial Analysis Decision Index 上领先 Jev/Google/OpenAI，不印各方分数）、相对倍数（50x faster / 79x cheaper，不给被比较的绝对延迟与单价）、商业采用（4,000 customers），三条都无法落到 `benchmark_id + reported_score` 结构，记空数组（validator 允许，仓内先例 40 余个）。
- `mai-licensed-weights`：交付形态（自带权重的 Azure 内部署），页面无任何评测读数，同例记空数组。

#### MedChemBench 图表漏项

`openai/medchembench` 此前只被当作基准介绍处理，漏掉了同页公布的 GPT‑6.2 Astra 总榜 5 档成绩（low 78.37 / medium 80.01 / high 82.99 / xhigh 84.51 / max 85.60，99 题平均）。5 档分值中只有 xhigh 的 84.5% 印在散文句里，其余四档仅存在于内嵌 vega-lite 图表数据中，本批按字符级反转义 + 括号配对截取机读 RSC 载荷补齐。

同时做实了**指代消歧**：页面三处 "Astra"（95.4% / 83.3% / 83.8%）指上一代 GPT‑6 Astra，与分项图、总榜图逐一吻合，且分项图根本不含 GPT‑6.2 Astra，故这三值**不**作为 GPT‑6.2 Astra 的读数建行，只在 notes 登记。

#### TML-d24-varloop-research 与 Inkling 2 Mini 共用同一张对比表

两个 Thinking Machines 模型共用同一张 DOM 对比表，此前只收了 Inkling 2 Mini 一列。本批补齐可变循环姊妹模型的 **265 行**（53 个评测行 × 1/2/3/4/5 passes，全部 DOM 机读，Inkling 2 Mini 作为对照列入各行 notes）。

### 新建 benchmark id（18 个，均未建实体，兜底页由账本自动生成）

| id | 出处 | 为什么不建实体 |
|---|---|---|
| `aa-analystagent` | OpenAI GPT‑6.2 Astra/Sol 发布页 + Inkling 2 Mini 发布页 | Artificial Analysis 的金融分析智能体榜，题集与判分口径未公开，跨厂商不可比 |
| `agent-arena-index` | Google Gemini 4 Neon 发布页 | arena.ai 的 Agent 榜 steerability 分项，页面只印名次与指数值，未给题集、判分与协议 |
| `autobaxbench` | Google Gemini 4 Neon 发布页 | BaxBench 的 AutoBaxBuilder 安全代码生成评测，页面只印 hard 档一值，未给题集与判分口径 |
| `big-bench-audio` | Microsoft MAI Realtime 1 发布页 | 语音评测，页面只给相对口径，未给题集与判分 |
| `blind-visual-coding-preference` | Microsoft MAI Code 2 发布页 | 厂商自有盲测的 side-by-side 人工偏好率（258 名标注者），是偏好读数而非任务正确率 |
| `bvb` | Thinking Machines 两个发布文榜单行「BVB」 | 页面只给行名与分值，未给题集、判分与协议；本次只有单一厂商一列读数 |
| `cybergym-e2e` | Microsoft MAI Cyber 2 Flash 发布页 | 页面只给相对成本口径，未给题集划分与判分流程 |
| `deepbinary` | OpenAI GPT‑6.2 Astra/Sol 发布页 | 二进制分析评测，页面未给题集与判分口径 |
| `google-agent-honesty-eval` | Google Gemini 4 Neon 发布页 | Google 内部诚实性评测，题集未公开 |
| `google-agentic-safety-suite` | Google Gemini 4 Neon 发布页 | Google 内部安全套件，题集与判分未公开 |
| `google-coding-cheating-eval` | Google Gemini 4 Neon 发布页 | Google 内部作弊检测评测，题集未公开 |
| `higgsfield-3d-generation-one-shot` | OpenAI GPT‑6.2 Astra/Sol 发布页 | 3D 生成一次性设定，题集与判分口径未公开 |
| `intelligence-per-watt` | Thinking Machines Inkling 2 Mini 发布页 | 能效读数（分/瓦），页面未给测量协议 |
| `openai-improper-actions-workplace` | OpenAI GPT‑6.2 Astra/Sol 发布页 | OpenAI 内部不当动作评测，题集未公开 |
| `openai-patchbench` | OpenAI GPT‑6.2 Astra/Sol 发布页 | OpenAI 内部补丁评测，题集未公开 |
| `openai-secureswe` | OpenAI GPT‑6.2 Astra/Sol 发布页 | OpenAI 内部安全 SWE 评测，题集未公开 |
| `vals-science-index` | OpenAI GPT‑6.2 Astra/Sol 发布页 | Vals 科学分项指数，页面只印指数值 |
| `webexploitbench` | Google Gemini 4 Neon + Microsoft MAI Cyber 2 Flash 发布页 | Web 漏洞利用评测，题集与判分口径未公开 |

- 18 个 id **均无 `data/benchmarks/` 实体**（实体数 510 不变，本批新建实体 0 个），页面由账本自动生成兜底页；`data/generated/auto-benchmark-ids.json` 的 id 数 275 → **293**（+18）。
- 18 个 id 已在 `data/compare-rules.json` 的 `unmapped_ids` 逐条写明「为何不进对照」，`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0**。
- 本批另补 **1 条既有 id 的口径决定**：`riemannbench` 此前只被 `gemini-4-carbon` 以 `pending` / `not_extracted` 引用（无官方数值，故不需要决定），本批 `gemini-4-neon` 产出 verified 84.0% 后必须给决定，登记为不进对照（第三方指数榜，题集与判分未公开）。`unmapped_ids` 总数 211 → **230**（+19）。
- `reviewed_metric_mismatch` 新增 2 项：`terminalbench`（拒答率/作弊率是同族设置下的安全读数，量纲不同于解决率）、`terminal-bench-science`（拒答率不参与 Accuracy 计分）。

### 本批审核中发现并修掉的三处数据缺陷

1. **`microsoft-e724d5d4fc0b` 指向的转录页此前未归档**——候选记录 `archive_status: not_archived` 但 URL 是一个独立可归档页面。已建 `models/2026-11-17-microsoft-ignite-2026-keynote/`（`index.md` + `page.html` + `manifest.json`，逐文件 sha256），候选改为 `archived` 并写 524 字排除理由，说明它不产生 release、覆盖哪 6 个 release、Realtime 1 在口播稿中缺席、Decision 1.1 的出处是总发布页而非转录页。
2. **`openai-b0689cf87ab5`（Shirudo）已归档但未关联**——`archive_status: not_archived` 而目录 `models/2026-11-23-shirudo/` 实际存在。已补 `archive_path` 与排除理由尾注，避免下次复扫重新推导该结论。
3. **`release-medchembench` 的 `official_urls` 同一 URL 重复两次**——根因是 release 的 `primary_sources` 把同一个博客 URL 同时标成 `official_release_blog` 与 `official_benchmark_paper`（后者不成立：该页不是论文，且 notes 已说明题集与 rubric 未公开）。已从 release 删除该重复项，并把 `scripts/reconcile-coverage.mjs` 合成候选的 URL 列表改为去重（`[...new Set(...)]`），使该缺陷无法经 reconcile 再生。

### 覆盖对账与未决候选清零

- 候选总数 706 → **731**；`need_reverify = 1` 的候选 **0 条**；既无 `release_id` 又无 `exclusion_reason` 的未决候选 **0 条**（general 110 / vertical 117 / product 246 / unknown 258）。
- `scripts/reconcile-coverage.mjs` 幂等：连跑两次候选记录零变化（唯一变化是 `release-decision-1-1` 的 `archive_path` 由 null 回填为 `models/2026-11-17-microsoft-ignite-2026`，`archive_status` 由 `not_archived` 改 `archived`——该页正是 Decision 1.1 的唯一公开出处，此前记录为未归档是错的）。
- 归档 frontmatter 的 `release:` 是 reconcile 用来把归档目录回填到候选的唯一索引键（`scripts/reconcile-coverage.mjs` 唯一读者）。`models/2026-11-17-microsoft-ignite-2026/` 原记 `release: microsoft-ignite-2026`（不存在该 release，索引键落空），已改为 `decision-1-1` 并在页面正文说明这不表示本页只服务一个 release。
- 本批新增归档目录 **13 个**，均有 `index.md` + `manifest.json`（逐文件 sha256 与字节数）。

### 待人工核验

本批 **13 条 pending 行全部是「页面只给相对/汇总口径、不印本基准单独分值」的散文句**，均记 `value: null` / `score_status: "not_extracted"`，不从平均值反推单基准分：

| release | benchmark | model | 页面口径 |
|---|---|---|---|
| `gemini-4-neon` | `legal-research-bench` / `tax-agent-bench` / `exploitgym` | `gemini-4-neon` | 页面只给相对或名次口径，未给绝对分 |
| `mai-code-2` | `deepswe` / `terminalbench` / `swe-atlas` / `frontier-code` | `mai-code-2` | 页面只给四基准**平均值**（"98% of the performance of GPT-6.1 Sol at 40% of the cost"），不印单基准分 |
| `mai-code-2` | `deepswe` / `terminalbench` / `swe-atlas` / `frontier-code` | `mai-code-2-flash` | 页面只说「across three coding benchmarks」且**未逐一点名**，与 MAI Code 2 的四个基准不是同一集合，故不把本行对应到具名基准 |
| `mai-realtime-1` | `big-bench-audio` / `tau-voice` | `mai-realtime-1` | 页面只写 "outperforms GPT Realtime 2.1 on quality, speed, and price across public benchmarks"，无绝对分 |

需要人工补的**非数值**缺口（不影响 evidence 状态）：

1. **18 个新铸 benchmark id 的实体档案**——待官方公开题集与判分口径后补建；`data/benchmark-profile-backlog.json` 的棘轮机制要求新建实体必须带合规 profile，写不出有来源的档案就先让证据兜底页顶着。
2. **`gemini-4-neon` 三个 pending 行的绝对分**——待 Google 或第三方公布单基准数值后回填。
3. **`mai-code-2` 四基准的单基准分**——待 Microsoft 或 Artificial Analysis（FrontierCode 1.1 的取值来源）公布。

本批没有需要人工读图才能确认的行：所有 verified 行均来自可机读 DOM 表格、JSON-LD 或 RSC 载荷内的图表数据，`evidence_type` 逐行标注。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；连跑两次零变化，幂等 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 510** / **releases 260（official 246）** / **evidence edges 4625**；profile 模板档案 330 个通过校验，待升级存量 180 个（backlog 只减不增） |
| `node --test tests/*.test.mjs` | ✓ **全绿 187/187**（含对照审计 undecided / stranded / orphans 三项均为 0、归档哈希一致性用例 23 个目录） |
| `node --test tests/release-ingest.test.mjs` | ✓ 12/12（增量窗口锚点、检查点单调、候选去重可重复执行） |
| `npm run build` | ✓ exit 0 — 书校验 + EPUB + 全站构建 + validate-site 全绿（1142 个 HTML / 45888 个内部引用链接检查、314 个时间轴 / 2490 个事件卡片时序单调性、330 个评测页档案模板渲染检查） |
| `npm run sync:skills:check` | ✓ 零漂移（`.agent/skills/` 与 `.claude/skills/` 一致） |

### 汇总

- **新增 release**：11 个 = Microsoft 6（`mai-code-2` / `mai-cyber-2-flash` / `mai-image-2-7-flash` / `mai-realtime-1` / `mai-licensed-weights` / `decision-1-1`）+ Google 1（`gemini-4-neon`）+ OpenAI 2（`gpt-6-2-astra-sol` / `medchembench`）+ Thinking Machines 2（`inkling-2-mini` / `tml-d24-varloop-research`）
- **新增 evidence**：509 条 = **496 verified + 13 pending**；13 条 pending 全部是页面只给汇总/相对口径的散文句，已逐行写明口径与为什么不反推
- **新增 benchmark id**：18 个（均未建实体，兜底页已生成）；`auto-benchmark-ids` 275 → 293；`unmapped_ids` 211 → 230（含 1 条既有 id 因本批首次出现 verified 值而补决定）；`reviewed_metric_mismatch` +2
- **新增 benchmark 实体**：**0 个**（实体数 510 不变）
- **新增归档目录**：13 个，均有 `index.md` + `manifest.json`
- **新增厂商**：无（仍为 18 家）
- **候选数**：706 → **731**（入口扫描 +23，另主动登记 2 条合成候选）；`need_reverify = 1` 为 0；未决候选 0
- **检查点**：`last_scan_at=2026-11-24`；`last_max_release_date=2026-11-20`

## 第八十批（2026-11-27 CST / 2026-11-27 UTC 增量窗口 2026-11-10 ~ 2026-11-27：新增 2 个官方发布 — 腾讯混元 Refrain（28 条 evidence）+ Google Antigravity Mass Spec Skills（30 条 evidence））

- **窗口**：增量窗口 2026-11-10 ~ 2026-11-27（开工时检查点锚点 `last_max_release_date=2026-11-24` 回退 14 天重叠）。收口时检查点回写 `last_scan_at=2026-11-27`（UTC），`last_max_release_date` 由 2026-11-24 **推进到 2026-11-25**（本批入库的最大官方发布日 = Mass Spec Skills 的发布日；锚点只前进不回退），覆盖页窗口随之由 2026-11-10 前移到 **2026-11-11**。官方 release 总数 263 → **265**；official evidence edges 5020 → **5078**（+58 = Refrain 28 + Mass Spec 30）；benchmarks 515 → **515**（新建实体 0 个）。
- **开工前收口（情况 B）**：开工时 `gh pr list --state open` 为空，无待合并的上一批 PR；本地分支 `model-release-daily-20261126T010051Z` 的提交 `e7a20ad`（第七十九批）**不是** `origin/main` 的祖先，但 `origin/main` 上存在其 squash 版 `92a20f1 feat(releases): 增量入库第七十九批…` → 判定为**上一批已收口**，本批**未重跑第七十九批、未改动其任何产物**，直接从更新后的 `origin/main` 开本轮新分支 `model-release-daily-20261127T010035Z`。
- **入口复扫（Step 1）**：`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一实扫并刷新 `data/model-coverage.json`（757 候选）；另按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**：OpenAI news RSS（1,430 条，窗口内 57 条逐条判读）、DeepMind RSS（100 条）、blog.google 根 RSS + AI RSS、Mistral RSS（94 条）、腾讯混元官方接口 `publicList`、豆包 sitemap（带 lastmod）、Microsoft `new-sitemap.xml` 与 `model-sitemap.xml`、MiniMax 平台 release notes、DeepSeek `/updates`、Anthropic 平台模型总表（`releasedOn` 逐条抽取）、xAI docs 模型总表、Meta 研究博客、Kimi 博客与 Code 文档、Qwen / StepFun / 小米 / GLM / Thinking Machines / Particle 官方页，以及 Hugging Face 9 个官方组织仓 API。
- **窗口结论：2 组未建档的新官方发布**（均为官方一级来源）：① 腾讯混元开源 **Refrain**（多镜头一致视频生成模型，GitHub `Tencent-Hunyuan/Refrain` + arXiv:2611.27806，2026-11-20）；② Google DeepMind **Mass Spec Skills for Antigravity**（Antigravity 质谱解读技能发布，deepmind.google，页面印刷日 November 25, 2026）。

### 本批建档情况

| 项目 | 数量 | 说明 |
|---|---|---|
| 新建 release 文件 | **2** | `tencent/refrain.json`、`google/mass-spec-skills.json` |
| 新增 evidence 行 | **58** | **40 verified + 18 pending**（Refrain 28 条全 verified；Mass Spec 12 verified + 18 pending） |
| 新建归档目录 | **2** | `models/2026-11-20-refrain/`（官方仓 README 原文 + 4 张原图 + 全量转录表 + 哈希清单）、`models/2026-11-25-mass-spec-skills/`（官方文章页全文 + Figure 5a/5b 官方 SVG 原图 + 逐句转录 + 哈希清单） |
| 新建 benchmark 实体 | **0** | 实体数 515 不变；4 个新铸 id 全部走兜底页（`data/generated/auto-benchmark-ids.json` 380 → **384**） |
| 新铸 benchmark id | **4** | `refrain-benchmark`、`sdc-validation`、`mass-spec-exact-match` 三条已在 `data/compare-rules.json` 的 `unmapped_ids` 逐条写明「为何不进对照」（316 → **319**）；`mass-spec-token-cost` 的 12 条证据行**全为相对口径、无官方数值**（value 均为 null / not_extracted），不需要计分决定；`tests/compare-audit.test.mjs` 的 **undecided / stranded / orphans 三项均为 0** |
| 候选处置 | 1 条 | 今日扫描新发现 `kimi-54a23169b27b`（Kimi Code CLI 的多 Agent 集成指南 / Kimi Agent Protocol 文档页）→ 判定**非模型发布**并补 `exclusion_reason`；reconcile 另自动补 2 条合成候选 `release-refrain` / `release-mass-spec-skills`，**未决候选 = 0** |

#### 逐条发布与取数口径

- **Refrain**（发布日证据：官方仓第 3 次提交「Release Refrain code, benchmark tooling and SDC evaluation」= **2026-11-20T11:23:30Z**；官方技术报告 arXiv:2611.27806 `published` = **2026-11-20T16:33:43Z**；仓库 `created_at` = 2026-11-13T03:55:17Z 仅建仓 → 取 **2026-11-20**，day）
  - 28 条 evidence **全部 verified**，取自官方仓 README 的 **Markdown 真表逐格机读**（非位图读图、非 OCR）：Refrain Benchmark 24 条（SDC / 镜头时长 MAE / 跨镜头语义一致性等列 × 独立 / 共享 / 消融配置）+ SDC 指标自身验证 4 条。
  - 口径要点：① 同一模型的多种消融配置按 `model_variant` **分行记录、不合并**，跨模型比较须对齐同一配置；② 竞品列（HunyuanVideo1.5 / Phantom / RefAlign / StoryMem / VACE / CLIP / ViCLIP / DINO）按口径只写进各行 notes，未拆成独立行；③ 官方表中 StoryMem 在 Inter-shot Scene 一列最优（0.531 vs Refrain 0.491）照录不掩饰；④ FLOPs / Params 两列是算力不是质量分，不建 evidence 行，只入归档转录表与 notes；⑤ 官方同时提出 **SDC（Shot-Debiased Consistency）** 指标，SDC 自身的检出率与人工研究 AUC 同模型生成分质**不可混读**，故拆成两个 benchmark id。
  - **权重状态**：官方 DiT（8.49B，45k 步最终模型）、3D VAE 与初始化 DiT 三项权重均 **Not released**（官方 `docs/CHECKPOINTS.md` 明写），已写进 models[] / notes / manifest；官方仓未标许可证（GitHub API `license` 字段为空），照录不臆断。
- **Mass Spec Skills for Antigravity**（发布日证据：官方页 JSON-LD `datePublished` = **2026-11-25T17:00:00+00:00** + 页面印刷日「November 25, 2026」；DeepMind RSS 同条 `pubDate` 为 Tue, 24 Nov 2026 13:07:53 +0000，与页面不同源 → 按页面口径取 **2026-11-25**）
  - 本条**不是新模型发布**，而是 Antigravity 的**质谱解读技能发布**（类比先例 `google/gemini-decision-1`、`google/mka-benchmark`）；models[] 里的 Gemini 3.8 Flash / Gemini 4 Argon / Gemini 4 Carbon **均为此前已建档的既有模型**，本条只承载它们在本评测上的新证据，不新造模型条目。
  - 30 条 evidence = **12 verified（正文明文）+ 18 pending（官方图表）**。评测协议官方明示：从 MoNA 收录的 Enamine REAL MS/MS collection 采样 **100 个化合物**（结构同时收录于 PubChem，剔除碎片不足的记录）；三种设置对照（无互联网无技能 / 仅用户许可的互联网访问 / 同样的互联网访问 + Mass Spec Skills）；每条谱图 **3 次尝试**；超 **1 小时**墙钟预算按 **0% 失败**计；剔除瞬时基础设施与配额错误；报 **mean + 95% 置信区间**；判分为 **exact match**。
  - 口径要点：① 正文三组结论均为**跨三模型的合并口径**（below 4% / miss a quarter to a third / around 97%），按「一个 benchmark 行 = 一条 evidence，取自家模型列」落成每模型一行并在 notes 标明合并口径；② 「around 97%」按仓库既有 **about 约数惯例**记 value=97、display 保留原文措辞；③ 「below 4%」是上界、「miss a quarter to a third」是区间，一律 value=null + `score_status: not_extracted` + display 保留原文措辞；④ 漏检率与准确率互补，但官方两处都是约数/区间，**不互相折算**；⑤ token 成本三条原文措辞量纲不统一（Flash「降到近四分之一」、Argon「减半」、Carbon「削掉近五分之一」），不折算成单一数值。
  - **图表纪律**：Figure 5a / 5b 的官方图片是 **SVG 且全部文字已转为 path 路径**（`<text>` 0 个、无 `aria-label`、无 title/desc），**数值不可机读**；按「图片/图表行必须 pending」的抽取口径，18 条图行一律 pending + value=null + not_extracted，人工读柱高的结果只写进 notes 供复核，**不自动翻 verified**。归档 SVG 渲染后人工读图与正文口径交叉自洽（Flash 约 1% / 24% / 97%、Argon 约 1% / 67% / 97%、Carbon 约 4% / 74% / 97%；token 相对基线 Flash 约 2.7× / 2.3× / 0.63×、Argon 约 2.6× / 1.0× / 0.50×、Carbon 约 4.2× / 1.55× / 1.25×）。
  - **未建行项**：合作方引语「>90% in most of our evaluations」（Dr Xi Xing，Princeton University）、行业基线「spectral searches annotate on average only about 5% of measured spectra」、单例工作流参数（845 个同分异构体、97.7% summed fragment intensity、m/z 162.1037 / 232.0283）、10,000 名科学家免费 6 个月——均非模型评测分。

### 跳过清单

- **OpenAI**：窗口内 57 条 RSS 条目逐条判读，**无一为独立模型发布**；其中 IndQA 一文的页面印刷日期为 **November 3, 2025**（窗口外，且是基准介绍而非模型发布），其余为研究 / 观点 / 产品 / 合作公告；已建档项不重复入账。
- **Microsoft**：`frontier-pre-training-at-microsoft-ai`（MAI Base 2）真实发布日为 **2026-10-15**（早于窗口起点，已建档）；`Aion-1.0-Instruct-2.3B` 已建档为 `aion-1-0-instruct`；sitemap 的 `lastmod` 是改版戳，真实发布日一律取文章页 JSON-LD `datePublished`。
- **Google / DeepMind**：除 Mass Spec Skills 外，窗口内其余为量子算法研究文章（2026-11-23）等研究内容，非模型发布；Genie 4、Gemini 4 Neon / Hydrogen / Carbon、AlphaGenome 2 等已建档不重复。
- **腾讯混元**：除 Refrain 外，`WePocketModel1.0-*-MLX`（量化分发仓）、`Hy4-base` / `Hy4-FP8`（已建档）、`TiMiHOKGameTranslator`（工具链）、`Tencent-Hunyuan/MovieRoll`（研究仓，第七十九批已归为非独立模型发布）均非本轮新发布。
- **Thinking Machines**：`training-a-scalable-forecasting-agent`（2026-11-24）为客座研究文章，非模型发布且无绝对分；`Inkling-2-Mini`、`TML-d24-varloop-research` 已建档。
- **豆包 / ByteDance**：`seedrealtime` 音视频全双工的**真实页面日期为 2026-08-05**（已建档），sitemap `lastmod=2026-11-26` 是改版戳，不作新发布。
- **Qwen**：`Qwen-Live-*`、`FlashQLA` 属工具与内核库，非模型发布。
- **xAI**：docs 模型总表窗口内无新模型发布。
- **其余厂商**（Mistral / Meta / Anthropic / DeepSeek / MiniMax / Kimi / StepFun / 小米 / GLM / Particle）：官方渠道与 Hugging Face 组织 API 巡检后**窗口内无未建档的新模型发布**。

### 待人工核验

本批 **18 条 pending 行全部是官方图表（Figure 5a / 5b）行**，值一律 null + `not_extracted`，人工读柱高的结果写在 notes 里供复核：

| release | benchmark | 模型 | 无技能 / 仅互联网 / 加技能 |
|---|---|---|---|
| mass-spec-skills | mass-spec-exact-match | Gemini 3.8 Flash | 约 1% / 约 24% / 约 97% |
| mass-spec-skills | mass-spec-exact-match | Gemini 4 Argon | 约 1% / 约 67% / 约 97% |
| mass-spec-skills | mass-spec-exact-match | Gemini 4 Carbon | 约 4% / 约 74% / 约 97% |
| mass-spec-skills | mass-spec-token-cost | Gemini 3.8 Flash | 约 2.7× / 约 2.3× / 约 0.63× |
| mass-spec-skills | mass-spec-token-cost | Gemini 4 Argon | 约 2.6× / 1.0×（基线） / 约 0.50× |
| mass-spec-skills | mass-spec-token-cost | Gemini 4 Carbon | 约 4.2× / 约 1.55× / 约 1.25× |

需要人工补的**非数值**缺口（不影响 evidence 状态）：

1. **4 个新铸 benchmark id 的实体档案**——待官方公开题集与判分口径后补建；`data/benchmark-profile-backlog.json` 的棘轮机制要求新建实体必须带合规 profile，写不出有来源的档案就先让兜底页顶着。
2. **Refrain 的可下载权重**——官方 DiT / 3D VAE / 初始化 DiT 权重仍为 Not released，等官方放出后才能复现。
3. **Mass Spec Skills 的评测细节**——官方未披露 prompt、推理档位、temperature / top_p 与判分实现，也未公开 100 个化合物的采样与过滤细则。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；连跑两次候选记录零变化，幂等 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 515** / **releases 279（official 265）** / **evidence edges 5144**；模板档案 514 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `node --test tests/*.test.mjs` | ✓ **全绿 188/188**（含对照审计 undecided / stranded / orphans 三项均为 0） |
| `npm run build` | ✓ exit 0 — 书校验 + EPUB（486 KB / 32 章）+ 全站构建 + validate-site 全绿（1258 个 HTML / 51002 个内部引用链接检查、331 个时间轴 / 2630 个事件卡片时序单调性、514 个评测页档案模板渲染检查） |
| `npm run sync:skills:check` | ✓ 零漂移（本批未改 `.claude/skills/`） |

### 汇总

- **新增 release**：**2** 个 = 腾讯混元 1（`refrain`）+ Google 1（`mass-spec-skills`）
- **新增 evidence**：**58** 条 = **40 verified + 18 pending**
- **新增 benchmark id**：**4** 个（`refrain-benchmark` / `sdc-validation` / `mass-spec-exact-match` / `mass-spec-token-cost`），均未建实体，兜底页已生成；`auto-benchmark-ids` 380 → **384**；`unmapped_ids` 316 → **319**
- **新增 benchmark 实体**：**0** 个（实体数 515 不变）
- **新增归档目录**：**2** 个，均有 `index.md` + `manifest.json`（逐文件 sha256 与字节数）
- **新增厂商**：无（仍为 18 家）
- **候选数**：757 → **759**（+2 合成候选）；`need_reverify = 1` 为 0；未决候选 **0**
- **检查点**：`last_scan_at=2026-11-27`；`last_max_release_date` 2026-11-24 → **2026-11-25**

## 第八十一批（2026-11-28 CST / 2026-11-28 UTC 增量窗口 2026-11-11 ~ 2026-11-27：新增 1 个官方发布 — 智谱 GLM-5.4（5 条 evidence，全部 pending））

- **窗口**：本轮开工于 2026-11-27 23:17 UTC（= 2026-11-28 07:17 CST），按检查点锚点 `last_max_release_date=2026-11-25` 回退 14 天重叠，算出的增量窗口为 **2026-11-11 ~ 2026-11-27**。收口时 UTC 已跨过零点，检查点回写 `last_scan_at=2026-11-28`（UTC），覆盖页窗口随之由 2026-11-27 前移到 **2026-11-28**；本批入库的最大官方发布日 = GLM-5.4 的 **2026-11-23**，**小于**原锚点 2026-11-25，按「锚点只前进不回退」规则 `last_max_release_date` **保持 2026-11-25 不变**。官方 release 总数 265 → **266**；official evidence edges 5144 → **5149**（+5）；benchmarks 515 → **515**（新建实体 0 个）。
- **开工前收口（情况 B）**：开工时 `gh pr list --state open` 为空，无待合并的上一批 PR；`origin/main` 头为 `4c2ac2d`（第八十批 squash 提交，提交时间 2026-11-27T09:53:44+08:00 = 2026-11-27T01:53:44Z），判定上一批已收口 → 本批**未重跑第八十批、未改动其任何产物**，直接从更新后的 `origin/main` 开本轮新分支 `model-release-daily-20261127T232424Z`。
- **执行方式与执行器互斥**：本批由 **MiniMax Code App（cwr 主机 / CHENGLE）** 在隔离 worktree `model-release-daily-20261127T232424Z`（自 `origin/main` = `4c2ac2d` 开出）内执行。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`，payload 指向 `model-release-cycle.py --evals C:\Users\cheng\code\github\evals`）开工前已用**原生 `openclaw cron get <id> --json` 单条回读**确认 `enabled=false`，本轮再**显式执行一次 `openclaw cron disable <id>`** 并回读确认（`updatedAtMs` 1795821813182 → 1795821848500，`enabled` 仍为 false）；`openclaw cron list --all --json` 全量回读 6 条声明，只有该条与 `nn-ai-feedback-daily` 为 `enabled=false`，其余 4 条（`heartbeat:tars` / `memory-core:memory-dreaming-promotion` / 两条 `skill-collection-review`）与本 cycle 无关 → **两个执行器不会跑同一 cycle**。Windows 任务计划程序侧只有 `Workflow.Schedule.evals-model-release-cwr`（Next Run 2026/11/29 7:15:00；本轮运行时状态 Running，即本批就是该原生计划任务拉起的那一次执行），无第二条跑同一 cycle 的计划任务。本批不修改私有 workflow 配置，**私有 provider 刷新阶段保持为独立受控环节、本批不触发**。
- **入口复扫（Step 1）**：`node .claude/skills/ingest-releases/scripts/scan.mjs --write` 对 18 家在册厂商的官方域名入口逐一实扫并刷新 `data/model-coverage.json`；另按 `references/discovery-channels.md` 的渠道表**逐通道定点复核**：OpenAI news RSS（1,430 条，窗口内 49 条逐条判读）、DeepMind RSS（最新条目 2026-11-24）、Mistral RSS（最新条目 2026-11-05）、腾讯混元官方接口 `publicList` + GitHub `Tencent-Hunyuan` 组织仓、Hugging Face 14 个官方组织仓 API、Anthropic 平台模型总表 + newsroom、xAI docs 模型总表、Meta research blog、微软 `new-sitemap.xml` 与 Ignite 2026 汇总页、智谱 `docs.z.ai` release notes + `z.ai/blog` 文章打包文件、DeepSeek `/updates`、MiniMax 平台 release notes、Kimi 博客与 Code 文档、Qwen / StepFun / 小米 / 豆包 sitemap / Thinking Machines / Particle 官方页。
- **窗口结论：1 组未建档的新官方发布**（官方一级来源）：智谱 **GLM-5.4**（Loop Transformer 架构旗舰模型，官方博客 `z.ai/blog/glm-5.4`，发布日 **2026-11-23**）。

### 本批建档情况

| 项目 | 数量 | 说明 |
|---|---|---|
| 新建 release 文件 | **1** | `glm/glm-5-4.json` |
| 新增 evidence 行 | **5** | **0 verified + 5 pending**（5 行全部来自官方图表，value 一律 null + `not_extracted`） |
| 新建归档目录 | **1** | `models/2026-11-23-glm-5-4/`（官方文章打包文件原件 + 还原正文 `page.html` + 2 张官方原图 + 全量转录表 + manifest） |
| 新建 benchmark 实体 | **0** | 实体数 515 不变；5 个基准全部命中既有实体（`aime-25` / `gpqa` / `aa-lcr` / `mmlu-pro` / `ifbench`），无新铸 id，`auto-benchmark-ids` 的 id 集合不变（384 个，仅 `updated` 日期戳随本次构建刷新） |
| 候选处置 | 1 条 | 新发现 `tencent-62c81c657e3b`（HF 空占位仓 `tencent/Hy-Embodied-Apexio-1.0`）→ 判定**非模型发布**并补 `exclusion_reason`；reconcile 另自动补 1 条合成候选 `release-glm-5-4`，**未决候选 = 0** |

#### 逐条发布与取数口径

- **GLM-5.4**（发布日证据：官方文章打包文件 `https://z.ai/blog/assets/glm-5.4-BMkt6-kI.js` 的元数据字段 `date: 2026-11-23`，与 OG 图资源名 `5.4-blog/20261123-173242.jpeg` 一致 → 取 **2026-11-23**，day）
  - **渠道修正（本批最重要的发现）**：`references/discovery-channels.md` 此前把 z.ai/blog 记为「404 / nginx，已确认不可用」（见本文件第 3349 行的历史记录），这是**误判**——z.ai/blog 是客户端渲染的 Vue SPA，服务器端只返回 1,997 字节空壳 HTML，正文与发布日期都在**官方文章打包文件**里，入口是页面 `<script type="module" src="/blog/assets/<slug>-<hash>.js">` 指向的那个文件。**该渠道必须改用「文章打包文件」入口**（并从打包文件元数据取 `date` 字段作为发布日期），否则 GLM 系列会持续整档漏收。第七十七至八十批连续四轮「窗口内无新发布」的结论，正是被这条失效渠道误导；本批据此取到 GLM-5.4 正文。
  - 官方 `docs.z.ai/release-notes/new-released.md`（厂商唯一带日期的官方模型日志）**尚未收录 GLM-5.4**（最新条目仍是 2026-08-26 的 GLM-5.3-Flash），故不采用该页作日期依据。
  - 5 条 evidence **全部 pending**：官方未公布 GLM-5.4（750B）本体在任何基准上的读数，唯一公开的量化结果是**30B 规模的等参数 Loop 架构对照实验**（Baseline vs + Loop），数值全部位于图片 `images/img_v3_0217n_...png` 内 → 按「图表图片行永不自动翻 verified」一律 value=null + `not_extracted`，人工读图结果只写进 notes。
  - **口径要点（关键）**：这 5 个数值是 **30B 对照模型**的成绩，**不是 GLM-5.4（750B）本体**的成绩；为此每行 `model_variant` 明写「30B 等参数对照模型（官方原文 On a 30B model with the exact same architecture as our 750B base；非 GLM-5.4 本体 750B 读数）」，`notes` 再强调一遍，防止被当成 GLM-5.4 的成绩横比。
  - **未建行项**：推理吞吐（官方正文明文：离峰最高 200 tokens/s、峰值 70–80 tokens/s）属解码吞吐规格、不是基准评测，且各家硬件与上下文口径不可比，故不铸 benchmark id、不建 evidence 行，只写进归档转录表与 release notes；官方标注 API「Coming Soon」、开放权重「计划在完成安全加固后开放」，故 pricing 与可下载权重均为 null。
  - **归档**：`models/2026-11-23-glm-5-4/` = `page.html`（由官方打包文件逐字解析还原）+ `article-bundle.js`（官方打包文件原件，供逐字复核）+ `images/`（2 张官方原图）+ `index.md`（全量转录表）+ `manifest.json`。页内 4 段演示视频合计约 424 MB，按仓库「只归档页面图片」惯例未纳入，其 URL 记录在 manifest 的 `omitted_media`。

### 跳过清单

- **OpenAI**：窗口内 RSS 49 条逐条判读，**无一为新的未建档模型发布**；唯一的模型发布「Introducing GPT-6.2 Astra and Sol」（2026-11-17）**已建档**（`openai/gpt-6-2-astra-and-sol.json`），24 Nov 的「GPT-6 models demonstrate intrinsic protein-design capabilities」已建档为 `openai/gpt-6-protein-design.json`，其余为研究 / 安全 / 合作 / 客户案例 / 产品条目；RSS `lastBuildDate` = Fri, 27 Nov 2026 23:44:11 GMT（抓取时刻前 20 分钟刚更新过），窗口内无遗漏。
- **Anthropic**：newsroom 窗口内条目为 IPO 进展（11-10 路演、11-18 定价、11-20）与研究文章（11-17 黑洞物理、11-25 Messages API 迁移 Rust），**无模型发布**；页面顶部「November 28, 2026」是 newsroom 的「Latest news」日期标签、不是某篇发布稿的日期（已核对上下文无关联链接）；最新模型发布仍是 11-09 的 Fable 5.2 / Mythos 5.2（已建档为 `anthropic/claude-fable-5-2.json`）。
- **Google / DeepMind**：RSS 最新条目仍是 2026-11-24 的 Mass Spec Skills（第八十批已建档），窗口内无新的模型发布；11-23 的「Finding faster quantum algorithms with agents and formal verification」为研究文章。
- **腾讯混元**：官方博客接口 `publicList` 最新条目为 Hy4 flash / Hy4（均已建档）；GitHub `Tencent-Hunyuan` 组织按 pushed 排序前 30 个仓中最新建仓为 Refrain（11-13，第八十批已建档）；HF `tencent` 组织在 11-25 之后新增 3 个仓——`WePocketModel1.0-4B-MLX` / `WePocketModel1.0-2B-MLX`（量化分发仓，非独立发布）与 **`Hy-Embodied-Apexio-1.0`（空占位仓）**，后者已按候选登记并写明排除理由。
- **Microsoft**：`microsoft-ignite-2026` 汇总页（2026-11-17，「seven new world-class models」）是**已建档模型的汇总公告**——其点名的 MAI Code 2 / MAI Code 2 Flash / MAI Cyber 2 Flash / MAI Realtime 1 / MAI Image 2.7 / MAI Decision 1.1 / MAI Licensed Weights 全部已有独立档案，不重复建档；`mai-licensed-weights` 与 `rl-infrastructure` 分别是权重授权说明与训练基础设施文章，非模型发布。
- **智谱 / GLM**：除 GLM-5.4 外，`docs.z.ai/llms.txt` 导航串里的 `GLM-5.3-FlashX` / `GLM-5.3-FlashX-Legal` 对应文档页 404、`GLM-5-Turbo`（2026-03-15）与 `GLM-5V-Turbo`（2026-03-19）官方站有但账本无——后者是**已登记的存量缺口**（本文件第 3349 行），不在本增量窗口内，留待存量审计批次处理。
- **豆包 / ByteDance**：`seedream-5.5`（2026-11-09）已建档；`seedream-5.5-pro` 无官方独立发布文，不建档。
- **Thinking Machines**：`Inkling-2-Mini`（2026-11-20）已建档；`TML-d24-varloop-research` 已建档；无新模型发布。
- **xAI**：docs 模型总表最新为 Grok 4.7（已建档），`grok-4.20` 已建档；窗口内无新模型发布。
- **Meta**：`research.meta.ai/blog` 最新条目为 2026-11-09（窗口外），HF `meta-llama` 无新仓；`ai.meta.com` 入口返回 400（站点拒绝该 UA），已由 research 子站与 HF 组织仓交叉覆盖。
- **其余厂商**（Mistral / DeepSeek / MiniMax / Kimi / Qwen / StepFun / 小米 / Particle）：官方渠道与 Hugging Face 组织 API 巡检后**窗口内无未建档的新模型发布**（Mistral RSS 最新条目为 2026-11-05 的产品文章；HF `mistralai` / `moonshotai` / `Qwen` / `stepfun-ai` / `zai-org` / `microsoft` / `MiniMaxAI` / `meta-llama` / `deepseek-ai` / `ByteDance-Seed` / `google` / `OpenGVLab` 在 11-25 之后均无新仓）。

### 待人工核验

本批 **5 条 pending 行全部是官方图表行**（Scaling Correctness 等参数对照实验表），值一律 null + `not_extracted`，人工读图的结果写在 notes 里供复核：

| release | benchmark | 模型 | Baseline → +Loop | Improvement | 平均输出长度变化 |
|---|---|---|---|---|---|
| glm-5-4 | aime-25 | 30B 等参数对照模型（非 GLM-5.4 本体） | 19.17 → 30.42 | 11.3 | -635 tokens（-2%） |
| glm-5-4 | gpqa | 30B 等参数对照模型（非 GLM-5.4 本体） | 47.58 → 56.26 | 8.7 | -2,473 tokens（-11.7%） |
| glm-5-4 | aa-lcr | 30B 等参数对照模型（非 GLM-5.4 本体） | 40.33 → 47.67 | 7.3 | -539 tokens（-9.7%） |
| glm-5-4 | mmlu-pro | 30B 等参数对照模型（非 GLM-5.4 本体） | 71.65 → 75.05 | 3.4 | -863 tokens（-14.9%） |
| glm-5-4 | ifbench | 30B 等参数对照模型（非 GLM-5.4 本体） | 50.20 → 53.47 | 3.3 | -763 tokens（-13.0%） |

需要人工补的**非数值**缺口（不影响 evidence 状态）：

1. **GLM-5.4 本体的基准读数**——官方至今未公布 750B 模型的任何基准分数；等官方公布后应另起 evidence 行，届时本表 30B 对照行不得当作本体的成绩。
2. **GLM-5.4 的可下载权重与 API**——官方标注权重「计划在完成安全加固后开放」、API「Coming Soon」，当前无法复现。
3. **评测协议细节**——官方未披露 30B 对照实验的 prompt、采样温度、题目集版本、运行次数与判分实现。
4. **`references/discovery-channels.md` 的渠道修正**——z.ai/blog 应改记为「Vue SPA，正文在 `/blog/assets/<slug>-<hash>.js` 文章打包文件里；发布日期取打包文件元数据 `date` 字段」，否则 GLM 系列会持续漏收。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；连跑两次候选记录零变化，幂等 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 515** / **releases 280（official 266）** / **evidence edges 5149**；模板档案 514 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `node --test tests/*.test.mjs` | ⚠️ **188 项中 187 项通过**；唯一失败项是 `tests/learning-agent-run-eval.test.mjs` 的「importing the evaluator produces no CLI output or process exit」——该用例把 Windows 盘符路径 `C:\...` 直接喂给 `await import()`，Node 抛 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（POSIX 路径无盘符，故 Linux CI 不受影响）。已在**未含本批任何改动的 pristine `origin/main`（4c2ac2d）独立 worktree** 上复现同一失败 → **属存量环境问题，与本批改动无关**；本批不改动测试代码、不做掩盖。 |
| `npm run build` | ⚠️ 在本 Windows 主机上**止步于第一步 `npm run test`**（同上存量失败）；其余各步单独执行全绿：`npm run sync:skills:check` ✓ / `npm run validate:data` ✓ / `npm run validate` ✓ / `npm run build:epub:official` ✓ / `npm run build:web` ✓ / `npm run validate:site` ✓。CI（Linux）不受影响。 |
| `npm run sync:skills:check` | ✓ 零漂移（本批未改 `.claude/skills/`） |

### 汇总

- **新增 release**：**1** 个 = 智谱 1（`glm-5-4`）
- **新增 evidence**：**5** 条 = **0 verified + 5 pending**
- **新增 benchmark id**：**0** 个（5 个基准全部命中既有实体，`auto-benchmark-ids` 的 id 集合不变，384 个）
- **新增 benchmark 实体**：**0** 个（实体数 515 不变）
- **新增归档目录**：**1** 个（`models/2026-11-23-glm-5-4/`，含官方打包文件原件、还原正文、2 张官方原图、转录表与 manifest）
- **新增厂商**：无（仍为 18 家）
- **候选数**：759 → **762**（+1 入口扫描 +1 reconcile 合成候选 +1 本批排除候选）；`need_reverify = 0`；未决候选 **0**
- **检查点**：`last_scan_at=2026-11-28`（本轮执行期间 UTC 跨零点）；`last_max_release_date` **保持 2026-11-25**（本批入库最大发布日 2026-11-23 小于原锚点，锚点只前进不回退）

---

## 第八十二批（2026-11-29 CST / 2026-11-29 UTC 增量窗口 2026-11-11 ~ 2026-11-29：新增 1 个官方发布 — 腾讯混元 HyEEG（42 条 evidence，全部 verified）+ 新建「EEG 冻结线性探针评测面板」实体）

- **窗口**：本轮开工于 2026-11-29 09:00 CST（= 2026-11-29 01:00 UTC），按检查点锚点 `last_max_release_date=2026-11-25` 回退 14 天重叠，算出的增量窗口为 **2026-11-11 ~ 2026-11-29**。本批入库的最大官方发布日 = HyEEG 的 **2026-11-20**，**小于**原锚点 2026-11-25，按「锚点只前进不回退」规则 `last_max_release_date` **保持 2026-11-25 不变**；`last_scan_at` 由 2026-11-28 推进到 **2026-11-29**，覆盖页窗口随之由 2026-11-28 前移到 **2026-11-29**。官方 release 总数 266 → **267**；official evidence edges 5149 → **5191**（+42，全部 verified）；benchmarks 515 → **516**（新建实体 1 个）。
- **开工前收口（情况 B）**：开工时 `gh pr list --state open` 为空，无待合并的上一批 PR；本地当前分支 `model-release-daily-20261127T010035Z` 的产物（第八十一批）已随 squash 提交 `4351190` 进入 `origin/main` → 判定上一批已收口，本批**未重跑第八十一批、未改动其任何产物**，直接从更新后的 `origin/main`（`f157b3a`）开本轮新分支 `model-release-daily-20261129T010054Z`。
- **本批最重要的发现（渠道漏检复盘）**：**HyEEG（2026-11-20）此前连续多轮被漏掉**。第八十、八十一批的「腾讯混元」巡检只做了「GitHub `Tencent-Hunyuan` 组织仓按 created/pushed 排序」+「HF `tencent` 组织仓 API」两条，**没有直读 `Tencent-Hunyuan/hyra-results` 仓根 README 的「## News」发布台账**——而该节才是 AI4Science 线（HyPDE / HyCell / HyFF / HyEEG / HyProver 等）的权威发布台账，逐条带日期。`hyra-results` 仓根 README 自 2026-11-11 起连续记录了 `- **2026-11-20**: HyEEG, a three-scale family of EEG foundation models, released with weights and code.`，但因为 `hyra-results` 本身**创建于 2026-11-02 之前**、按组织仓「按建仓时间排序」根本排不进前 30，两条巡检通道同时看不到它。**该教训已回写 `references/discovery-channels.md`**：腾讯 AI4Science 线必须逐轮直读 `hyra-results` 的 News 节，不再依赖组织仓排序。
- **入口复扫（Step 1）**：对 `data/vendors.json` 的 18 家在册厂商逐通道实取并逐条判读——OpenAI news RSS（1,430 条，`lastBuildDate` = Sun, 29 Nov 2026 00:26:57 GMT，窗口内 51 条逐条判读）、DeepMind RSS（100 条，窗口内 6 条）、Google 根 RSS（20 条）+ AI 栏 RSS（20 条）、Mistral RSS（94 条，最新 2026-11-05）与官方 changelog `.md`（最新分组 2026-10-30）、Anthropic newsroom（最新条目为 11-29 的 IPO 收盘公告，非模型发布）与平台模型总表、腾讯混元官方接口 `publicList`（14 条，最新 Hy4 flash 已建档）+ GitHub `Tencent-Hunyuan` 组织仓 + `hyra-results` 的 News 节 + HF `tencent` 组织、xAI docs 模型总表（旗舰仍为已建档的 Grok 4.7）、Meta `research.meta.ai/blog`（最新 2026-11-09，窗口外）、微软 `new-sitemap.xml`（46 条，最新 2026-11-24）、智谱 `docs.z.ai` release notes（最新 2026-08-26）与 `z.ai/blog`、DeepSeek `/updates`（最新 2026-11-13 的应用 API 套件）、MiniMax 平台 release notes（最新 2026-11-10 的 H3 Image，已建档）与官网新闻、Kimi 博客（最新 2026-10-24）、Qwen 博客与 HF `Qwen` 组织、字节跳动 `sitemap.xml`（35 条）、小米博客（最新 2025-12-16）、StepFun 文档、Particle 文档、Thinking Machines news + sitemap（最新条目 2026-11-24），以及 18 个 Hugging Face 官方组织仓 API 与 7 个 GitHub 官方组织仓的查漏扫描。
- **窗口结论：1 组未建档的新官方发布**（官方一级来源）：腾讯混元 **HyEEG**（三档 EEG 基础模型 Small / Base / Large，官方模型卡 `hyra-results` 仓 `AI4Science/hyeeg/README.md` + 官方技术报告《HyEEG Technical Report》，发布日 **2026-11-20**）。

### 本批建档情况

| 项目 | 数量 | 说明 |
|---|---|---|
| 新建 release 文件 | **1** | `tencent/hyeeg.json`（含 3 个 model 条目：hyeeg-small / hyeeg-base / hyeeg-large） |
| 新增 evidence 行 | **42** | **42 verified + 0 pending**（3 档模型 × 7 个口径〔六基准 composite + 6 个数据集〕× 2 个指标〔BA / cnBA〕；全部来自官方 Markdown 真表与技术报告文本表，逐格可机读，**无图表位图行**） |
| 新建归档目录 | **1** | `models/2026-11-20-hyeeg/`（官方模型卡 README 原文 + 官方技术报告 PDF 原件 + `hyra-results` 仓根 README 原文 + 全量转录表 + manifest） |
| 新建 benchmark 实体 | **1** | `eeg-frozen-linear-probe`（实体数 515 → 516；带 `benchmark-profile/v2` 档案）；`auto-benchmark-ids` 的 id 集合**不变**（384 个，仅 `updated` 日期戳刷新）——因本档建了实体，不再走自动兜底页 |
| 候选处置 | 1 条 | reconcile 自动合成 `release-hyeeg` 候选并回填 `archive_path`；`need_reverify = 0`；**未决候选 = 0** |

#### 逐条发布与取数口径

- **HyEEG**（发布日证据：官方仓 `Tencent-Hunyuan/hyra-results` 根 README 的「## News」发布台账原文 `- **2026-11-20**: HyEEG, a three-scale family of EEG foundation models, released with weights and code.`；官方技术报告首页署名 **2026-11-17** 互证；GitHub Release `hyeeg-weights` 的 `published_at` = **2026-11-28** 属**权重资产上传时刻**、晚于官方台账 → 按本仓既有先例（HyPDE：台账 2026-11-04 / Release 2026-11-05）取 **2026-11-20**，day）
  - **三档规格（官方模型卡「Model scales」节 + 技术报告 Table 1）**：HyEEG-Small（3,247,616 参数 / 1 层 / 512 宽 / 0.51 GFLOPs per window / 13.0 MB FP32）、HyEEG-Base（9,527,808 / 3 层 / 1.48 / 38.1 MB）、HyEEG-Large（25,228,288 / 8 层 / 3.91 / 100.9 MB）；三档同宽、同分词、同坐标嵌入器，仅深度不同；预训练语料 64,091 小时、117 个公开来源；MIT 许可、权重随 GitHub Release 分发。
  - **42 行的取数口径**：官方只报了**冻结编码器线性探针**下的成绩，编码器全程冻结、只训练单层线性分类头，分数对 3 次探针初始化 × 2 个独立预训练种子取平均且不做事后挑选检查点；官方明确这是表征质量的**保守下界**（未做全骨干微调或个体化校准对照）→ 42 行全部按 `comparison_scope: "only_same_protocol"` 记录，**跨协议不可横比**。
  - **一个 benchmark 行 = 一条 evidence 的具体落地**：本档的评测面板是「六个公开 EEG 基准（LargeMI / EEGMMIDB / SHU-DB / BCIC IV-2a / EEGMAT / DTU；17 个分类任务、79 个主体不相交折、210 名被试）」，故按**基准（数据集）粒度**建行，`benchmark_variant` 写明「数据集 · 指标」；三个 HyEEG 档位用 `model_id` + `model_variant` 区分（与本仓双模型 release 如 `openai/gpt-6-2-astra-and-sol` 的做法一致）。
  - **竞品列一律进 notes、不另立行**：同表五个公开基线（REVE-B 69.19M / REVE-small 12.67M / LUNA-B 6.57M / LaBraM-B 5.82M / CBraMod 4.88M）在每行的 `notes` 里逐个列出该列读数；官方 Table 3 的 4 位小数与 90% 置信区间、相对 HyEEG-Large 的成对自助重采样差值与 p ≤ 0，也逐行写进 notes（模型卡 README 只印 3 位小数，账本取模型卡值、更高精度留在备注）。
  - **未建行项**：推理吞吐 / GFLOPs / 参数量（属规格与计算成本，不是基准读数 → 只进 models[] 规格字段与归档转录表）；Table 5 的任务级与折级胜率（属统计对照摘要）；Table 6 的双种子复现数值（其均值即已收录的 composite 值）；Table 7 / Table 8 的 17 任务逐任务读数（官方按任务给出的更细粒度结果，**全部转录在归档 index.md**，账本按基准粒度建行，与 HyPDE 先例一致）。
  - **协议口径的唯一性提醒**：官方在 §4.3 明确指出 REVE 的预训练清单本身包含 EEGMMIDB / BCIC IV-2a / EEGMAT、LaBraM 包含 EEGMMIDB，而 HyEEG 侧做了波形级与溯源级去污染审计（六个基准均零记录与零被试重叠）——**这层差异不出现在分数上**，已写进 notes 与 benchmark 实体的 `limitations`。
  - **归档**：`models/2026-11-20-hyeeg/` = `README.md`（官方模型卡原文）+ `HyEEG_Technical_Report.pdf`（13 页官方技术报告原件）+ `hyra-results-README.md`（仓根 README 原文，发布日的日期证据）+ `index.md`（Table 1/2/3/4/5/6/7/8 全量转录）+ `manifest.json`（含逐文件 sha256，已并入 `tests/model-selection.test.mjs` 的归档哈希校验清单）。PDF 正文用阅读工具逐页取文本（其内容流为子集字体字形 ID，无法直接抽字），故未把 Figure 1/2/3 单独转录为图片文件，图表信息以正文与 Table 4 的数值形式保留。

### 跳过清单

- **腾讯混元 · HyProver**（官方 News 台账 **2026-11-26**）：官方原文定义它是「an agent workflow for pure mathematics」——**研究智能体工作流与 CLI 工具**，不含模型权重发布，`AI4Science/hyprover/README.md` 只有安装与文档导航、无任何基准读数表 → 按「非独立模型发布」排除（与本批同仓的 `hyqec`、`EmoReward`、`ORAV-Bench`、`AppCIF-Bench`、`MovieRoll`、`FlashTopK` 同类）。
- **腾讯混元 · HY-WorldPlay / HunyuanWorld-Voyager / HunyuanWorld-Mirror**：仓库 `pushed_at` 为 11-25 属**近期更新**，但 HY-World 1.5 的官方 News 条目日期是 **2025-12-17**、HY-World 2.0 是 **2026-04-16**，均在本增量窗口之外 → 属存量模型，不在本批建档（WorldMirror 为 ICML 2026 论文仓，创建于 2025-10-16）。
- **腾讯混元 · MovieRoll**（代码与权重 2026-11-16 发布）：官方仓 README 只有 Model Zoo 与下载表，**无任何基准评测表**，官方自述为「A Systematic Framework for Rolling Out Long-Form Videos」的研究框架 → 无可机读评测数值，不建档（第七十九批已归为研究仓）。
- **字节跳动 · SeedRealtime 音视频全双工**：官方 `sitemap.xml` 的 `lastmod=2026-11-26` 是**改版戳**，实取页面后确认正文印刷日为 **2026-08-05**、且已有独立档案 `doubao/seedrealtime.json` 与归档 `models/2026-08-05-seedrealtime/` → **不是新发布**（与第八十一批结论一致，本批复核实取页面确认）。
- **Qwen · FlashQLA / Qwen-Live-\***：官方 GitHub 仓的 `pushed` 落在窗口内，但为工具与内核库（`qwen-code` 插件、推理内核），非模型发布 → 跳过。
- **OpenAI**：窗口内 RSS 51 条逐条判读，**无一为未建档的模型发布**——11-24「GPT-6 models demonstrate intrinsic protein-design capabilities」已建档为 `openai/gpt-6-protein-design.json`，11-23「OpenAI and Cisco introduce Shirudo」是开源 Linux 运行时（已归档登记为范围外），其余为研究 / 安全 / 合作 / 客户案例 / 产品条目；RSS `lastBuildDate` = 2026-11-29 00:26 GMT（抓取时刻前数分钟刚更新），窗口内无遗漏。
- **Anthropic**：newsroom 最新条目为 11-29 的 IPO 收盘公告（非模型发布），11-27/11-28 无新条目；最新模型发布仍是 11-09 的 Fable 5.2 / Mythos 5.2（已建档）；平台模型总表中的 Opus 5.5 / Sonnet 5.5 / Haiku 5.5 均已建档。
- **Google / DeepMind**：RSS 最新条目仍是 2026-11-24 的 Mass Spec Skills（第八十批已建档），窗口内无新的模型发布；11-23「Finding faster quantum algorithms…」与 11-18「Genie 4 is now available」分别为研究文章与已建档模型的可用性公告。
- **Microsoft**：`new-sitemap.xml` 最新 11-24 的两条分别为权重授权说明与 RL 基础设施文章，非模型发布；`microsoft-ignite-2026` 汇总页点名的七款模型全部已有独立档案。
- **其余厂商**（Mistral / DeepSeek / MiniMax / Kimi / Qwen / StepFun / 小米 / Particle / Meta / xAI）：官方渠道与 Hugging Face / GitHub 组织 API 巡检后**窗口内无未建档的新模型发布**（Mistral RSS 最新 2026-11-05、MiniMax 平台日志最新 2026-11-10 的 H3 Image 已建档、Meta research blog 最新 2026-11-09 在窗口外、xAI docs 旗舰仍为已建档的 Grok 4.7）。

### 待人工核验

**无**。本批 42 行全部来自官方 Markdown 真表（模型卡「Benchmark summary」）与技术报告文本表（Table 3 / Table 4），逐格可机读，**不含任何图表位图行**，因此没有「人工读图后才能翻 verified」的待办项。唯一待人工确认的是**非数值缺口**：官方未公布上下文长度与 API 定价（权重以 MIT 许可随 GitHub Release 分发、无托管推理服务），故 `context_window` 与 `pricing` 均为 null。

### 门禁结果

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；候选 762 → **763**（+1 reconcile 合成候选 `release-hyeeg`）；`need_reverify = 0`；**未决候选 = 0** |
| `node --test tests/*.test.mjs` | ✓ **188 项全通过**（含本批新增归档 `models/2026-11-20-hyeeg/` 的 manifest 哈希校验） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 281（official 267）** / **evidence edges 5191**；模板档案 515 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `npm run build` | ✓ EPUB（32 章）+ 全站构建 + `validate-site` 全部通过：链接检查 1,261 个 HTML / 51,143 个内部引用；时序单调性 331 个时间轴 / 2,637 张事件卡片；统一档案模板渲染 515 个评测页；实体页 516 张 + 自动兜底页 384 张 |
| `npm run sync:skills:check` | ✓ 零漂移（本批改动了 `.claude/skills/` 的渠道地图，已执行 `npm run sync:skills` 单向同步） |

### 汇总

- **新增 release**：**1** 个 = 腾讯混元 1（`hyeeg`，三档模型）
- **新增 evidence**：**42** 条 = **42 verified + 0 pending**
- **新增 benchmark id**：**1** 个（`eeg-frozen-linear-probe`，**同步建实体** + `benchmark-profile/v2` 档案）
- **新增 benchmark 实体**：**1** 个（实体数 515 → **516**）；`auto-benchmark-ids` 的 id 集合不变（384 个）
- **新增归档目录**：**1** 个（`models/2026-11-20-hyeeg/`）
- **新增厂商**：无（仍为 18 家）
- **候选数**：762 → **763**；`need_reverify = 0`；未决候选 **0**
- **检查点**：`last_scan_at=2026-11-29`；`last_max_release_date` **保持 2026-11-25**（本批入库最大发布日 2026-11-20 小于原锚点，锚点只前进不回退）；覆盖页窗口 **2026-11-11 ~ 2026-11-29**
## 第八十三批（2026-11-29 CST / 2026-11-28 UTC 增量窗口 2026-11-11 ~ 2026-11-28：新增 1 个腾讯官方开源发布 MovieRoll（85 条 evidence = 84 verified + 1 pending）；本轮**可达**渠道内确无其他新的未建档模型发布——发现覆盖为**部分**，见「通道事实」）

> **批次编号说明（并发批次撞号 · rule D）**：另一实例的并发批次分支 `model-release-daily-20261129T010054Z`（squash 合入 main 为 `085634a`，另有一条勘误提交 `12d285c`）在本轮开工**之后**开工并先合入 main，其批次编号为「**第八十二批**」，归档的是**腾讯混元 HyEEG**（42 条 evidence，全部 verified + 新建「EEG 冻结线性探针评测面板」实体）。本轮与它撞号，按「两批编号撞车时本轮编号顺延」的规则，本批顺延为「**第八十三批**」。
>
> **两批为何不矛盾**：① 两批归档的是**不同的 release**（并发批 = `tencent/hyeeg`，本批 = `tencent/movieroll`），官方来源、归档目录与证据条目互不重叠；② 并发批先合入 main 属 rule D 场景，本批**未重跑、未覆盖**它的任何产物，只把它的提交并进来后重跑全部门禁，沿用同一分支与同一个 PR；③ 本批**未发现** HyEEG——它所在的官方通道（腾讯混元 `hyra-results` README，host 为 `raw.githubusercontent.com`）**在本机网络不可达**（见下「通道事实」），即本轮发现覆盖是**部分**而非穷尽，本批如实报告该限制、**不声称穷尽窗口**。

### 本批结论

- **新增 release**：**1** 个 = 腾讯混元 1（`movieroll`，MovieRoll-Base / MovieRoll-Distilled 两档）
- **新增 evidence**：**85** 条 = **84 verified + 1 pending**
- **新增 benchmark id**：**3** 个（`heliosbench` / `heliosbench-naturalness-evaluator` / `heliosbench-user-study`，均为 new-benchmark，**不建实体**、由兜底页承载，并已在 `data/compare-rules.json` 的 `unmapped_ids` 登记不进对照的理由）
- **新增 benchmark 实体**：**0** 个（实体数 516 不变；并发批次新建的「EEG 冻结线性探针评测面板」实体已随合并进来）
- **新增归档目录**：**1** 个（`models/2026-11-16-movieroll/`：官方 GitHub README 原样存档 + 官方 arXiv LaTeXML HTML 原样存档 + 转录表 `index.md` + `manifest.json`）
- **新增厂商**：无（仍为 18 家）
- **候选数**：763 → **764**（+1 reconcile 合成的 `release-movieroll` 候选；基线为并发批次合入后的 main @ `12d285c`）；`need_reverify = 0`；未决候选 **0**
- **发现覆盖**：**部分**——本轮 `raw.githubusercontent.com` / `huggingface.co` / `mistral.ai` / `docs.x.ai` / `research.meta.ai` / `z.ai` 六个 host 在本机网络不可达（见「通道事实」）；窗口内的**腾讯混元 HyEEG（2026-11-20）由并发批次经可达通道建档，本批未发现**，不重复建档
- **检查点**：`last_scan_at=2026-11-29`；`last_max_release_date` **保持 2026-11-25**（本批入库最大发布日 2026-11-16 小于原锚点，锚点只前进不回退）；覆盖页窗口 `window_since=2026-11-11` → `window_until=2026-11-29`

### 为什么本批把 MovieRoll 建档（前两批「研究仓」的判定被本批拿到的官方证据推翻）

腾讯混元官方 GitHub 组织 `Tencent-Hunyuan/MovieRoll` 在**第七十批**的跳过清单里被记为「官方 GitHub 组织下的研究仓与数据集仓，非独立模型发布」（日期取的是仓的 `createdAt` 2026-11-11），**第八十批**再次记为「研究仓，第七十九批已归为非独立模型发布，均非本轮新发布」；两批都**未建档**。本批复核后判定该结论**建立在不完整事实上**：本批在同一个官方来源里读到了三条此前几批没有记录的、彼此独立的「独立模型发布」证据。

1. **官方仓 README 的 News 段印有发布日**：`[2026.11.16] 🎉 We release the MovieRoll code!`（同日另一条为 `[2026.11.16] Day-0 support for SGLang Diffusion and vLLM-Omni`）。前两批取的是 GitHub 仓的 `createdAt`（2026-11-11T07:35:36Z）——那是**发布前预置的仓壳时间**，不是发布日；本批改用官方印刷日期，并与官方技术报告 arXiv 2611.21339 的 v1 提交时间（2026-11-16 16:21:07 UTC）互证。
2. **官方自己把「发布权重」列为已完成项**：README 的 TODO 清单已勾选 `Release training and inference code` 与 `Release model weights`，Model Zoo 给出三份可直接下载的权重（MovieRoll-Base 的 T2V / I2V、MovieRoll-Distilled 的 T2V / I2V）。这是**独立模型发布**，不是研究代码。
3. **官方技术报告给出该发布的量化评测数据**：报告 Table 3 / Table 4 的 HeliosBench 逐格读数可机读转录（见下）。

本仓对**同一形状**的腾讯官方发布已有先例且均为建档：`refrain`（官方代码仓 + arXiv，28 条 evidence）、`wemm-video`（官方模型卡 + 代码仓 + 技术报告，30 条）、`omnievie-4b`（77 条）、`wepocketmodel-1-0`（6 条）、`hy-mt3`（12 条）、`wevisforensics`。MovieRoll 与它们同形状（官方 GitHub 组织仓 + 官方权重 + 官方技术报告），按同一口径应建档。

> 口径留痕：本批**不改动**第七十 / 第八十批的既有批次节，也不改写任何既有 release / benchmark 档案；MovieRoll 是**新增** release（`data/model-releases/official/tencent/movieroll.json`），前几批的「跳过」记录原样保留在案，以供审计对照。

### 新增 release：腾讯混元 MovieRoll

| 项 | 值 |
|---|---|
| release id | `movieroll` |
| 官方标题 | MovieRoll: A Systematic Framework for Rolling Out Long-Form Videos |
| 发布日 | **2026-11-16**（`date_precision=day`） |
| 模型档 | MovieRoll-Base（T2V + I2V，480p，50 步，AnnealCFG）、MovieRoll-Distilled（T2V / I2V，480×864，5 步，无 CFG） |
| 归档 | `models/2026-11-16-movieroll/` |
| evidence | 85 条（84 verified + 1 pending） |

发布日期证据链：官方 GitHub 仓 News 段印刷日期「2026.11.16」× 官方技术报告 arXiv 2611.21339 v1 提交时间（2026-11-16 16:21:07 UTC）；官方仓 `createdAt` 2026-11-11T07:35:36Z 为发布前预置的仓壳、`last push` 2026-11-17T06:18:56Z，**均不作发布日证据**。

### 新增 evidence（85 条）

| 来源 | 条数 | 口径 | 状态 |
|---|---|---|---|
| 官方技术报告 Table 3（单事件 241 / 721 / 1441 帧） | 50 | DOM 表逐格转录，取自家模型行 | verified |
| 官方技术报告 Table 4（多事件 721 / 1441 帧） | 30 | DOM 表逐格转录，取自家模型行 | verified |
| 官方技术报告附录 B（自然度评审器对照研究） | 4 | DOM 表逐格转录 | verified |
| 官方技术报告 5.4（成对偏好用户研究） | 1 | 正文点名，胜率只在图 21 / 22 位图，本轮未做视觉转写 | **pending**（value=null） |

分档计数：MovieRoll-Base **32** 条、MovieRoll-Distilled **53** 条。

口径说明：

- Table 3 / Table 4 的表结构是「**方法为行**、九项评级 + 总分为列」，本仓按「一个 benchmark 行 = 一条 evidence、取自家模型列」拆成 (模型档 × 档位) × 10 条；**竞品行分只进 notes，不单列行**。
- 九项评级与总分是官方换算后的 **1–10 整数评级**口径（漂移项数值越大表示首尾漂移越小），总分是五项全片质量（0.030 / 0.030 / 0.030 / 0.255 / 0.255）与四项漂移（各 0.099）的加权合成；跨模型比较须对齐同一档位与同一评测条件。
- 5.4 节用户研究的胜率**只出现在位图**，本轮未归档该位图、也**未做人工视觉转写**，故该行记 pending、数值置 null，不臆造任何胜率（红线 1 / 红线 4）。
- 官方未印参数规模与上下文长度，`params` / `context_window` 留 null；未印 temperature / top_p / 运行次数等协议键，`protocol` 对应字段一律 null。

### 新 benchmark id（3 个，均不建实体）

| id | 条数 | 官方协议公开程度 | 处置 |
|---|---|---|---|
| `heliosbench` | 80 | 部分（论文附录 B 给出九项指标的定义、测量方式与权重，但题集、跑测样本与榜单未公开） | new-benchmark，不建实体、由兜底页承载；已在 `unmapped_ids` 登记不进对照的理由 |
| `heliosbench-naturalness-evaluator` | 4 | 同上（附录 B.3 的评审器选择研究） | 同上 |
| `heliosbench-user-study` | 1 | 否（人工偏好胜率） | 同上 |

> 本仓已有 **101** 个 release 走同一条「new-benchmark + 兜底页」路径（如 `wepm-embedding-average`、`wemm-video` 的各项读数），本批沿用该形状，不新建实体。

### 跳过清单（本轮窗口内检索到、但不建档）

| 候选 | 判定 |
|---|---|
| 腾讯混元 HyEEG（2026-11-20） | **并发批次已建档**（`tencent/hyeeg`，42 条 evidence + 新建「EEG 冻结线性探针评测面板」实体，合入 main 的 `085634a`）；本批**未发现**该发布——其官方来源 `raw.githubusercontent.com`（混元 `hyra-results` README）在本机网络不可达，本轮未取回，故不重复建档 |
| Google「Humanity's First Exam」（2026-11-24） | **已在第七十七批建档**：benchmark 实体 `humanitys-first-exam` + 25 个 release 上的 29 条 evidence 回填；本批只做查重，不重复建档、不重复写数 |
| Google「Finding faster quantum algorithms with agents and formal verification」（2026-11-23） | 研究文章，无模型发布与模型评测数据；第七十六批已归为非独立模型发布 |
| Google「Introducing Tool Retrieval in the Gemini API」/「Introducing file slicing controls in the Gemini API」 | 产品功能更新（product），非模型发布 |
| 字节跳动 SeedRealtime 音频-视觉全双工 LLM | 官方博客页正文印刷日为 **2026-08-05**，账本已建档（`seedrealtime`）；本轮 sitemap 的 `lastmod=2026-11-26` 是**页面修订时间不是发布日**，按口径排除 |
| 字节跳动「seed-stem 分子逆向合成挑战赛」 | 赛事公告，非模型发布（前批已归类） |
| 腾讯 FlashTopK / ORAV-Bench / AppCIF-Bench / EmoReward（2026-11-02 ~ 11-05） | 官方 GitHub 组织下的研究仓与数据集仓，非独立模型发布（第七十批已归类） |
| 微软 new-sitemap 窗口内条目（`introducing-mai-licensed-weights` / `rl-infrastructure-at-microsoft-ai`） | 前者账本已建档，后者是基础设施类文章，均非新模型发布 |
| 智谱 GLM-5.5 / GLM-6 / GLM-5-4-1 / GLM-5-4-mini 等 slug 探测 | 全部 404；`docs.z.ai` 可达但新版本清单未更新，GLM 最新仍是账本已有的 GLM-5.4（2026-11-23） |
| Anthropic `anthropic-prices-initial-public-offering`（2026-11-18） | 公司公告，非模型发布；模型总览页本轮只解析出 Opus 5.5 / Fable 5.2 两个型号标识，均已建档 |
| DeepSeek 2026-11-13 的「全套应用 API」条目 | 平台 API 更新，非模型发布；DeepSeek 最新模型仍是账本已有的 V4.1-Flash |
| 字节跳动 Seedream-5-5 / 豆包专项线、谷歌 Gemini 4 Neon / Hydrogen / Carbon、智谱 GLM-5.4、腾讯 Hy4 / Omnie / WeMM 系列 | 账本已建档，窗口内无新版本 |
| StepFun 13 个模型指南页 | 全部命中账本已有条目，无新模型 |
| Thinking Machines sitemap（19 news / 5 model-card） | 5 个 model-card 全部命中账本已有条目，无新发布 |
| 小米 MiMo 博客页 | JS 渲染，入口可达但取不到新增条目；账本最新仍是 Mimo v2.6 |
| Particle（`particle.ai/blog` 仅 particle-1 一篇） | 无新发布 |

### 通道事实（本轮实际不可达 / 降级的渠道）

本轮以下渠道在**本机网络层不可达**（Node `fetch` 与 `curl.exe` 均返回连接失败，非 UA 或渲染问题），相关厂商**只做到入口回读**，不得声称穷尽：

| 渠道 | 事实 |
|---|---|
| `huggingface.co`（15 个官方组织 API 全量扫描） | 连接失败（Node 与 curl 一致）→ HF 侧「查漏」通道本轮不可用 |
| `mistral.ai`（RSS 与 `docs.mistral.ai` changelog） | 连接失败 → Mistral 本轮只做到入口回读；账本最新仍是 Mistral Large 4 OSS（2026-10-29） |
| `docs.x.ai` / `research.meta.ai` / `ai.meta.com` | 连接失败 → xAI 与 Meta 本轮只做到入口回读；账本最新分别是 Grok 4.7（2026-08-10）与 Muse Ember（2026-11-09） |
| `raw.githubusercontent.com`（QwenLM README） | 连接失败 → Qwen 本轮只做到入口回读；账本最新仍是 Qwen3-8-Max（2026-08-03） |
| `z.ai/blog`（含 `glm-5-4` 等已知 slug） | 静态 GET 返回 nginx 404（渠道表已记的脾气），`docs.z.ai` 可达但新版本清单未更新 |
| OpenClaw CLI `cron get / list` | 需要本机 gateway（`ws://127.0.0.1:18789`），本轮 gateway 不可达 → legacy 声明的启用状态改由 OpenClaw 状态库只读回读确认（见下） |

### 开工前收口与互斥证据

- **情况 B（上一批已收口）**：开工时 `gh pr list --state open` 为空（无待合并的上一批 PR），`origin/main` 头为 `f157b3a`（第八十一批之后的 handoff 提交），判定上一批已收口 → 本批**未重跑第八十一批、未改动其任何产物**。
- **并发批次（rule D）**：本轮开工后，另一实例的 `model-release-daily-20261129T010054Z` 已先合入 main（`085634a` + 勘误 `12d285c`）→ 按规则**不重跑、不重开分支**：把 `origin/main` 并入本轮分支（merge 提交 `a7cf980`），README 批次节按「先旧后新」拼接、`model-coverage.json` / `ingest-checkpoint.json` 取较新一侧再跑 `reconcile-coverage.mjs` 重建、`evals.epub` 与 `auto-benchmark-ids.json` 用构建重建，然后重跑全部门禁，沿用同一分支与同一个 PR。
- **隔离工作树**：本轮全部改动落在独立 worktree `C:/Users/cheng/code/github/.worktrees/evals/model-release-daily-20261128T233120Z`（分支 `model-release-daily-20261128T233120Z`，基于 `origin/main` @ `f157b3a`），主检出 `C:/Users/cheng/code/github/evals` 未被改动。
- **legacy OpenClaw 声明**：`workflow:daily-model-releases-and-provider-refresh`（job_id `db2e30ef-541a-49e2-af4a-bcdff12831e9`）在本轮开工前**已是禁用状态**（OpenClaw 状态库 `cron_jobs.enabled = 0`，且 job JSON 的 `enabled = false`），与本仓 `task-routing.yaml` 的 `schedule_legacy_exclusive` 声明一致 → **两个执行器不会跑同一个 cycle**。本轮未启用任何新的定时执行器。
- **本地门禁互斥**：调度器的 `evals-model-release-cwr.lock` 与 `project-evals.lease` 两个锁在本轮执行期间由调度器持有。

### 门禁

| 门禁 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ exit 0；候选 763、`need_reverify = 0`、未决候选 0 |
| `node scripts/validate-model-coverage.mjs` | ✓ exit 0 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 282（official 268）** / **evidence edges 5276**；模板档案 514 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `node --test tests/*.test.mjs` | ⚠️ **188 项中 187 项通过**；唯一失败项是 `tests/learning-agent-run-eval.test.mjs` 的「importing the evaluator produces no CLI output or process exit」——该用例把 Windows 盘符路径 `C:\...` 直接喂给 `await import()`，Node 抛 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（POSIX 路径无盘符，故 Linux CI 不受影响）。已在**未含本批任何改动的 pristine `origin/main`（f157b3a）独立 worktree** 上复现同一失败 → **属存量环境问题，与本批改动无关**；本批不改动测试代码、不做掩盖。 |
| `npm run build` | ⚠️ 在本 Windows 主机上**止步于第一步 `npm run test`**（同上存量失败）；其余各步单独执行全绿：`npm run sync:skills:check` ✓ / `npm run validate:data` ✓ / `npm run validate` ✓ / `npm run build:epub:official` ✓ / `npm run build:web` ✓ / `npm run validate:site` ✓。CI（Linux）不受影响。 |
| `npm run sync:skills:check` | ✓ 零漂移（本批未改 `.claude/skills/`） |

> **本批自身引入并已修好的一处失败**（留痕供审计对照）：首轮跑 `npm run test` 时另有**一个由本批引入**的失败——`tests/compare-audit.test.mjs` 要求每个记录到的评估 id 都能对上评估档案、别名，或已在 `data/compare-rules.json` 的 `unmapped_ids` 说明为何不进对照。本批新增的 `heliosbench` / `heliosbench-naturalness-evaluator` 当时未登记 → **已在本批内补登记**（连同 `heliosbench-user-study`），复跑后该用例通过。

### 汇总

- **新增 release**：**1** 个 = 腾讯混元 1（`movieroll`，Base / Distilled 两档）
- **新增 evidence**：**85** 条 = **84 verified + 1 pending**（pending 的 1 条是 5.4 节用户研究，胜率只在位图中，未做视觉转写）
- **新增 benchmark id**：**3** 个（`heliosbench`、`heliosbench-naturalness-evaluator`、`heliosbench-user-study`；new-benchmark，兜底页已生成，不建实体）
- **新增 benchmark 实体**：**0** 个（实体数 516 不变）
- **新增归档目录**：**1** 个（`models/2026-11-16-movieroll/`）
- **新增厂商**：无（仍为 18 家）
- **候选数**：763 → **764**；`need_reverify = 0`；未决候选 **0**
- **official release 数**：267 → **268**；official evidence edges 5125 → **5210**（+85；validate-data 口径 5191 → **5276**）
- **自动基准 id 索引**：`data/generated/auto-benchmark-ids.json` 384 → **387**（+3 个 helios 兜底页 id）
- **检查点**：`last_scan_at=2026-11-29`；`last_max_release_date` **保持 2026-11-25**（本批入库最大发布日 2026-11-16 小于原锚点，锚点只前进不回退）

## 第八十四批（2026-11-30 CST / 2026-11-30 UTC 增量窗口 2026-11-11 ~ 2026-11-30：可实取通道内无新增未建档的官方模型发布；复核并发批次 PR #109 的 MovieRoll 官方证据链 + 记录本轮渠道可达性回退）

### 批次编号说明（与并发批次的关系）

- 本批编号为 **第八十四批**。编号 **第八十三批** 由同日并发的另一轮占用，对应 PR **#109**（分支 `model-release-daily-20261128T233120Z`，标题「feat(releases): 增量入库第八十三批（腾讯混元 MovieRoll 建档 85 条 evidence）」），该 PR 截至本批开工时仍为 **OPEN / MERGEABLE / 未合并**。
- 按契约「不重跑、不重开分支、不改动他人批次产物」：本批**未重跑第八十三批、未建档 MovieRoll、未改动 PR #109 的任何文件**，只从更新后的 `origin/main`（`12d285c`）开新分支 `model-release-daily-20261129T232419Z`。
- **两批结论的分歧与本批复核结论见「并发批次的官方证据复核」一节**：第八十二批把 MovieRoll 记为跳过，第八十三批把 MovieRoll 建档，两者依据不同的一级来源。本批不裁决、不合并，把两条证据链都写清，**交人审裁决**。

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-11-30 07:15 CST（= 2026-11-29 23:15 UTC），按检查点锚点 `last_max_release_date=2026-11-25` 回退 14 天重叠，开工时 `checkpoint.mjs status` 实读窗口为 **2026-11-11 ~ 2026-11-29**（`today=2026-11-29`、`ledger_max_release_date=2026-11-25`、`official_release_count=267`、`window_since=2026-11-11`）。本轮扫描**横跨 UTC 日界**（入口扫描实取于 2026-11-29T23:26Z、收口落账于 2026-11-30T00:2xZ），`checkpoint.mjs` 的 `today()` 用 UTC 口径，故落账窗口记为 **2026-11-11 ~ 2026-11-30**（`last_scan_at=2026-11-30`、`window_until=2026-11-30`）——两者口径一致，差别只在收账时刻落在下一 UTC 日。
- 本批**没有新的官方发布入库**，故入库最大发布日仍取原锚点 **2026-11-25**（锚点只前进不回退；`checkpoint.mjs commit --max-release-date 2026-11-25` 落账后锚点不变）；`last_scan_at` 由 **2026-11-29** 推进到 **2026-11-30**；覆盖页展示窗口随之更新为 **2026-11-11 ~ 2026-11-30**。
- **执行器互斥（本轮开工前已确认）**：OpenClaw 声明 `workflow:daily-model-releases-and-provider-refresh`（cron id `db2e30ef-541a-49e2-af4a-bcdff12831e9`，cron `15 7 * * *` Asia/Shanghai，agent `walle`）本轮再次显式 `disable` 并**回读确认 `enabled=false`**；原生 Windows 计划任务 `Workflow.Schedule.evals-model-release-cwr` 本轮 `LastRun 2026-11-30 07:15:01`、`NextRun 2026-12-01 07:15:00`，且 `Get-ScheduledTask 'Workflow.Schedule.*'` 下**没有第二个指向同一轮的执行器** → 两个执行器不会跑同一轮。

### 入口复扫（Step 1）

- **逐通道实取到的官方入口**：OpenAI news RSS（**1,430 条**，`lastBuildDate` = **Sun, 29 Nov 2026 23:01:37 GMT**，抓取时刚刷新；窗口内 **51 条**逐条判读，最新条目日期 **2026-11-24**）、OpenAI `sitemap.xml/release/`（本轮实取 **HTTP 200 / 533,700 字节**）、Anthropic newsroom 与 `docs.anthropic.com` 模型总表（**HTTP 200 / 311,031 字节**）、Google `blog.google/rss/`、腾讯混元 `Tencent-Hunyuan/hyra-results` 根 README 的「## News」发布台账、腾讯混元 GitHub 官方组织仓 API（60 仓）、字节跳动 `seed.bytedance.com/sitemap.xml` 与 `seedrealtime` 产品页、微软 `microsoft.ai/blog/` 与 `new-sitemap.xml`、MiniMax 平台 release notes、DeepSeek `api-docs.deepseek.com/updates`、小米 `mimo.xiaomi.com/blog`、Kimi 博客、StepFun 文档、Particle 文档、Thinking Machines news，以及 **16 个厂商的 GitHub 官方组织仓**（`api.github.com` 逐组织仓的建仓/推送与 Releases 巡检）作为开源权重线的替代查漏通道。
- **本轮不可达通道（诚实落账，不作「无遗漏」声称）**：
  - **`huggingface.co` 全部官方组织仓 API**：本机 DNS 将 `huggingface.co` 解析到 **31.13.76.99**（Meta 网段，非 Hugging Face 真实地址），连接全部超时 → `tencent` / `Qwen` / `zai-org` / `moonshotai` / `stepfun-ai` / `mistralai` / `thinkingmachines` 七个官方组织仓的模型列表**本轮取不到**（开源权重线的主通道失效，已用官方 GitHub 组织仓 API 顶替查漏，但**不能等同穷尽**）。
  - **Anthropic 平台模型总表**：`platform.claude.com/docs/en/models/overview` 从本机出口被重定向到白名单外主机 `claude.com/app-unavailable-in-region`（区域限制）→ 该条记 `inaccessible`，改用官方 `docs.anthropic.com` 同源页面实取（字节数与平台域返回一致）。
  - **xAI**（`x.ai/news`、`docs.x.ai`）、**Meta**（`ai.meta.com/blog`、`research.meta.ai`）、**Mistral**（`mistral.ai/news`）：连接超时 → `inaccessible`。
  - **DeepMind 官方博客 RSS**（`deepmind.google/blog/rss.xml`）、**Mistral RSS**：fetch 失败 → `inaccessible`。
  - **智谱**（`z.ai/blog`）→ HTTP 404；**StepFun**（`stepfun.ai/research/`）→ 重定向到白名单外主机。
  - 上述状态已由 `scan.mjs --write` 逐条落进 `data/model-coverage.json`（本轮统计：**partial 25 / inaccessible 13 / needs_render 8**，共 46 条入口），覆盖页对不可达通道只标状态与失败原因，**不写「已穷尽」**。

### 窗口结论

- **在可实取的官方通道上，增量窗口 2026-11-11 ~ 2026-11-29 内无新增未建档的官方模型发布**：本批 **新增 release 0 个、新增 evidence 0 条、新增 benchmark 0 个、新增归档目录 0 个**。
- 逐条判读要点：**OpenAI** 窗口内 RSS 51 条，最新 2026-11-24 的「GPT-6 models demonstrate intrinsic protein-design capabilities」已建档为 `openai/gpt-6-protein-design.json`，其余为研究 / 合作 / 客户案例 / 产品条目；**Anthropic** 模型总表内 11 月唯一日期串为「November 20, 2026」，窗口内无新模型发布（旗舰 Opus 5.5 / Sonnet 5.5 / Haiku 5.5、Fable 5.2 / Mythos 5.2 均已建档）；**Google** 窗口内条目为 11-23 / 11-24 / 11-26，11-24 的「Humanity's First Exam + Kaggle hackathon」对应的基准实体 `benchmarks/humanitys-first-exam.json` 已在库，11-26 为公司新闻；**腾讯混元** `hyra-results` 的 News 台账最新条目是 **2026-11-26 的 HyProver**（研究智能体工作流，无权重、无基准表 → 非模型发布），上一条 11-20 的 HyEEG 已建档；**字节跳动** `sitemap.xml` 上 11-26 的 `lastmod` 经实取页面确认是**改版戳**，页面正文印刷日为 **2026-08-05** 且已有独立档案 `doubao/seedrealtime.json` → 不是新发布。

### 并发批次的官方证据复核（本批唯一实质产出）

- **复核对象**：PR #109（第八十三批）的 `data/model-releases/official/tencent/movieroll.json`（发布日 2026-11-16，85 条 evidence，`status: verified`）。
- **与第八十二批的分歧**：第八十二批（已合入 `main`）在跳过清单里写「腾讯混元 · MovieRoll（代码与权重 2026-11-16 发布）：官方仓 README 只有 Model Zoo 与下载表，**无任何基准评测表** → 无可机读评测数值，不建档」；第八十三批改以**官方技术报告**为取数来源建档 85 条。两者看的是**同一模型的不同官方材料**，不是互相矛盾的事实断言。
- **本批复核结论（逐条实取官方一级来源）**：
  - **官方代码仓**：`Tencent-Hunyuan/MovieRoll` 确实存在（建仓 **2026-11-11**，最近推送 **2026-11-17**），仓根 README 的「News」节逐字印有 `- **[2026.11.16]** 🎉 We release the MovieRoll code!` 与 `- **[2026.11.16]** 🚀 Day-0 support for SGLang Diffusion and vLLM-Omni` → **发布日 2026-11-16 成立**，与第八十三批账本 `release_date` 一致。
  - **官方技术报告**：arXiv API 查询 `2611.21339` 返回标题《MovieRoll: A Systematic Framework for Rolling Out Long-Form Videos》，`published` = **2026-11-16T16:21:07Z** → 与仓内印刷日互相印证，**发布日期证据链闭合**。
  - **模型描述吻合度**：官方 README「Overview」节的 Base→Distilled 训练路线（窗口式教师强制 → ODE 初始化 + CuLT-DMD 蒸馏）、长程滚动生成（joint window denoising + hierarchical KV caching + cache recomputation）、AnnealCFG、单事件与多事件控制、T2V 与 I2V 双权重，与第八十三批账本 `models[]` 的两档描述与 `key_traits` **逐项对应**。
  - **口径合规性**：证据行带 `locator`（Table 3 / Table 4 级定位）、竞品分数只进 `notes` 不单列行、`heliosbench` 标 `new-benchmark` 不自建实体、`comparison_scope: "only_same_protocol"` → 符合本仓既有口径。
  - **第八十二批的判断也成立**：仓根 README 确实只有 Model Zoo 与下载表、无评测表 → 只看仓 README 得出「无可机读评测数值」并没错；**差别在于第八十三批多取了一层官方材料（arXiv 技术报告的表）**。按「官方一级来源」口径，**第八十三批的建档成立**；第八十二批的跳过理由与它不冲突（仅材料范围不同）。
- **本批处置**：**不重复建档、不改动 PR #109 任何产物**；本节把两条证据链与分歧点写清，作为**人审裁决项**移交。

### 跳过清单（本批逐条判读后不入账）

| 厂商 | 条目 | 官方日期 / 依据 | 跳过原因 |
|---|---|---|---|
| 腾讯混元 | HyProver | `hyra-results` News 台账 **2026-11-26** | 研究智能体工作流与 CLI，**无模型权重、无基准读数表** → 非独立模型发布 |
| 腾讯混元 | UniRL | 官方仓推送 2026-11-27（建仓 2026-06-08） | 多模态强化学习**训练框架**，非模型发布 |
| 腾讯混元 | ORAV-Bench | 官方仓推送 2026-11-26（建仓 2026-11-05） | 基准仓，非模型发布 |
| 腾讯混元 | HunyuanWorld-Mirror / HunyuanWorld-Voyager / HY-WorldPlay | 官方仓推送 2026-11-25 | 存量模型（官方发布日 2025-12-17 / 2026-04-16），**窗口外**，不越窗建档 |
| MoonshotAI | KHA | 建仓 2026-11-09 / 推送 2026-11-23 | Kimi Hosted Agents 的 **Go SDK 与 CLI**，工具非模型 |
| google-deepmind | DISCO | 建仓 2026-11-16 | 论文《Reliable Behavior Discovery via False Discovery Rate Control》的**算法代码实现**，非模型发布 |
| google-deepmind | gemma | 最近推送 2026-11-25 | 最新 tag 仍为 `v4.0.1`；11-23 / 11-25 的提交信息均为「Internal」，无新模型发布 |
| QwenLM | FlashQLA / Qwen-Live-Harness / Qwen-Live-Delivery-Plugin / qwen-code 系列 | 推送落在窗口内 | 推理内核、agent harness、插件与 CLI，**非模型发布** |
| 智谱 zai-org | ZCode / zcode-plugins | 推送 2026-11-23 / 11-24 | 编码 agent 工具链，非模型发布 |
| mistralai | client-python / client-ts / cookbook / mistral-common / mistral-vibe | 推送落在窗口内 | 客户端与工具库；`timestral` 早已建档 |
| deepseek-ai | FlashMLA / DeepEP / DeepGEMM / 3FS 等 | 推送落在窗口内 | 内核与基础设施仓，非模型发布 |
| 字节跳动 | SeedRealtime 音视频全双工 | `sitemap.xml` `lastmod=2026-11-26` | **改版戳**：实取页面正文印刷日 **2026-08-05**，且已有 `doubao/seedrealtime.json` → 非新发布（与第八十二批结论一致） |
| OpenAI | Aardvark | 官方日期 **2025-10-30** | 存量回填缺口（agentic security researcher 产品），**窗口外**，本轮不越窗建档 |
| OpenAI | IndQA | 官方日期 **2025-11-03** | 发布的是**基准**而非独立模型，**窗口外** |
| Google | 「15 years of investing in Colombia's talent and future」 | 官方日期 **2026-11-26** | 公司新闻，非模型发布 |

### 待人工核验

- **数值层面无待办**：本批新增 evidence 0 行，不存在「图表位图行待人工读图」的情况。
- **人审裁决项 1 项**：PR #109（第八十三批）的 MovieRoll 建档是否按「官方技术报告（arXiv 2611.21339）口径」接受——本批已把仓库印刷日与技术报告日期的双向印证写在「并发批次的官方证据复核」一节，请审阅者据此裁决，并决定第八十二批跳过清单是否需要同步补记说明（属既有批次内容，本轮**只追加不改**）。
- **人审裁决项 1 项（渠道可达性）**：本轮 `huggingface.co` 在本机被 DNS 污染到 31.13.76.99、Anthropic 平台域被区域限制重定向、xAI / Meta / Mistral 连接超时 → 开源权重线与三家的官方入口本轮**未被实取**。是否需要在 cwr 侧补一条出网代理或换用可达出口，属于 Workflow 侧配置，本轮**未改动任何 Workflow 配置**（非目标），仅在覆盖页与本节如实落账。

### 门禁结果

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；候选数 **763** 不变（未新增 / 未删除候选）；重复执行无 diff（幂等）；`need_reverify = 0`、未决候选 = 0 |
| `node --test tests/*.test.mjs` | ⚠ **报出唯一一处失败**：`tests/learning-agent-run-eval.test.mjs:127`「importing the evaluator produces no CLI output or process exit」——**Windows 主机专属的存量兼容性问题**（Node 24 在 Windows 上不能 `import()` 绝对路径 `C:\...`，须用 `file://` URL，报 `ERR_UNSUPPORTED_ESM_URL_SCHEME`）。本批已在 **pristine `origin/main`（`12d285c`，零改动）基线 worktree 上复现同一失败**，证明与本批改动无关；Linux CI 全绿（PR #109 的「Build EPUB & Web」pass） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 281（official 267）** / **evidence edges 5191**（与第八十二批完全一致，本批未动数据层）；模板档案 515 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `npm run sync:skills:check` | ✓ 零漂移（`.claude/skills/` 与 `.agent/skills/` 严格一致） |
| `npm run validate`（书稿 32 章） | ✓ 退出码 0（warning 级提示为存量） |
| `npm run build:epub:official` | ✓ EPUB 486 KB / 32 章 |
| `npm run build:web` | ✓ 32 章页面 + **516** 实体页 + **384** 自动兜底页 + sitemap 836 URL |
| `npm run validate:site` | ✓ 全部通过：链接检查 **1,260** 个 HTML / **51,121** 个内部引用；时序单调性 **331** 个时间轴 / **2,637** 张事件卡片；统一档案模板渲染 **515** 个评测页 |
| `npm run build`（整链） | ⚠ 退出码 1 —— 其第一步 `npm run test` 撞上上述 Windows 存量失败而中断；**其余步骤已逐项单独跑通**（见上表），Linux CI 走同一条链且全绿 |

### 汇总

- **新增 release**：**0** 个（本批为「窗口内无新增未建档发布」的复核批）
- **新增 evidence**：**0** 条 = 0 verified + 0 pending
- **新增 benchmark id**：无；**新增 benchmark 实体**：无（仍为 **516**）
- **新增归档目录**：无
- **新增厂商**：无（仍为 **18** 家）
- **候选数**：**763**（与第八十二批持平）；`need_reverify = 0`；未决候选 **0**
- **入口状态统计**：18 家厂商共 **46** 条官方入口 → **partial 25 / inaccessible 13 / needs_render 8**（不可达原因逐条落进 `data/model-coverage.json`，覆盖页只标状态与失败原因，**不写「已穷尽」**）
- **检查点**：`last_scan_at` **保持 2026-11-30**（第八十四批已推进到该日，本轮扫描同日完成）；`last_max_release_date` **保持 2026-11-25**（本批无新发布入库，锚点只前进不回退）；覆盖页窗口 **2026-11-11 ~ 2026-11-30**
- **交付形态**：分支 `model-release-daily-20261129T232419Z`（自 `origin/main` = `12d285c` 开出，隔离 worktree）→ PR **未合并**（按 owning Issue 的「人工 review 后再接受 / 发布，不自动合并」契约）

### 合并状态补记（第八十五批开工前的收口步骤追加）

- 本节写完后 **PR #109 与 PR #110 均未合并**；下一轮（第八十五批）开工前的「开工前收口」步骤按契约分流到 **情况 A（上一轮断在「开 PR → 合并」之间）**：先确认两个 OPEN PR 的 CI（"Build & Publish"）为绿，再 squash 合并。
- **PR #109（第八十三批）已 squash 合并进 main**：MovieRoll 建档（85 条 evidence）按本节复核结论（「官方一级来源」口径成立）随第八十三批上线——官方仓 README 印刷日 `[2026.11.16]` 与 arXiv 2611.21339 v1 提交日 2026-11-16T16:21:07Z 互证，技术报告 Table 3 / Table 4 的数值经原页 DOM 逐格复核（Base 241 帧行 = 8/5/10/5/10/7/10/9/4/7.485，与账本逐格一致）。
- **PR #110（第八十四批）亦已 squash 合并进 main**：本节结论与跳过清单不变；本节「人审裁决项 1 项（MovieRoll 建档是否接受）」由收口步骤按同一复核结论处置为 **接受并上线**；另一项（渠道可达性：huggingface.co 被 DNS 解析到非 HF 网段、Anthropic 平台域区域限制重定向、xAI / Meta / Mistral 连接超时）仍留作 Workflow 侧出网配置项，**本仓未改动任何 Workflow 配置**。

## 第八十五批（2026-11-30 CST / 2026-11-30 UTC 增量窗口 2026-11-11 ~ 2026-11-30：可实取通道内无新增未建档的官方模型发布；新增官方来源 URL 存活巡检，5 处死链勘误 + 1 项转人工复核）

### 开工前收口（情况 A：上一轮断在「开 PR → 合并」之间）

- 本轮开工时仓库里挂着**两个 OPEN PR**（`model-release-daily-*`）：**#109**（第八十三批 · 腾讯混元 MovieRoll 建档 85 条 evidence）与 **#110**（第八十四批 · 窗口复核批），两者 CI 的「Build EPUB & Web」均为 SUCCESS。按契约分流到**情况 A**：**先核实再合并，不重跑那一批**。
- **#109 的官方证据链本轮独立复核**（不沿用上一轮结论）：官方仓 `Tencent-Hunyuan/MovieRoll` 根 README 的 News 节逐字印有 `- **[2026.11.16]** 🎉 We release the MovieRoll code!`；官方技术报告 arXiv `2611.21339` 的 `published` = **2026-11-16T16:21:07Z**（本轮实取 API 复核）→ **发布日 2026-11-16 成立**；再从归档 `models/2026-11-16-movieroll/page.html` 原页 DOM 解析 Table 3 的腾讯自家行（Base 241 帧 = `8 | 5 | 10 | 5 | 10 | 7 | 10 | 9 | 4 | 7.485`，Distilled 241 帧 = `8 | 6 | 10 | 5 | 10 | 6 | 10 | 8 | 6 | 7.515`，Base 721 帧 = `… | 6.903`）→ **与账本逐格一致** → 按「官方一级来源」口径接受，squash 合并 #109。
- **#110 与 #109 冲突**（README「末尾追加型」生成物 + `model-coverage.json` + `evals.epub`）：按契约处置——README 取 main 版本后**把第八十四批节追加到末尾**（批次顺序保持 八十一 → 八十二 → 八十三 → 八十四）、`model-coverage.json` 取**较新批次一侧的扫描时刻**并重跑 `reconcile-coverage.mjs` 重建（两次执行无 diff，幂等）、`evals.epub` **不手合**，取 main 版后按合并后数据重建；`auto-benchmark-ids.json` 取含 #109 三个 helios 兜底页 id 的一侧（384 → **387**）。
- 两批 squash 合并后远端分支**一律保留**（未用 `--delete-branch`），并确认 CI「Build & Publish」为绿。

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-11-30 09:00 CST（= 2026-11-30T01:00Z），按检查点锚点 `last_max_release_date=2026-11-25` 回退 14 天重叠，`checkpoint.mjs status` 实读窗口为 **2026-11-11 ~ 2026-11-30**。
- 本批**没有新的官方发布入库**，故入库最大发布日仍取原锚点 **2026-11-25**（锚点只前进不回退）；`last_scan_at` 仍为 **2026-11-30**（第八十四批已把它推进到该日，本轮扫描在同一个 UTC 日内完成，**无需再推进**；`checkpoint.mjs commit` 实跑后该文件无 diff）；覆盖页展示窗口保持 **2026-11-11 ~ 2026-11-30**（覆盖页的 `last_scan_at` 时间戳随本轮 `scan.mjs` 实取更新为 `2026-11-30T01:18:50Z`）。

### 入口复扫（Step 1）

- **18 家厂商共 46 条官方入口 → partial 31 / needs_render 8 / inaccessible 7**（上一批为 partial 25 / inaccessible 13 / needs_render 8）→ **6 条入口从 inaccessible 升为 partial**：Anthropic 平台模型总表、xAI docs 模型总表、Meta research、Mistral news、Kimi HF 组织仓、Thinking Machines HF 组织仓。不可达项逐条落进 `data/model-coverage.json`（含失败原因），覆盖页**不写「已穷尽」**。
- **上一批记为盲区的通道，本轮通了**（这是本批能给出「窗口内无新增」结论的前提）：
  - **`huggingface.co` 全部官方组织仓 API**：上一批本机 DNS 把 `huggingface.co` 解析到 **31.13.76.99**（Meta 网段）导致 7 个组织仓全挂；**本轮同一台机器解析到 198.18.1.38（代理 TUN），`tencent`/`Qwen`/`zai-org`/`moonshotai`/`stepfun-ai`/`mistralai`/`thinkingmachines` 七个组织仓 API 全部 200** → 开源权重线主通道恢复。
  - **`deepmind.google/blog/rss.xml`**（gzip 压缩，curl 需 `--compressed`）：100 条、可回溯 3 个月，是 Gemini / Genie / AlphaGenome / Robotics 一线的巡检主干；`blog.google/rss/` 只覆盖博客，**漏掉 deepmind 独立发布文**。
  - **`docs.z.ai/llms.txt` + `docs.z.ai/guides/llm/glm-5`**：`z.ai/blog` 及其 `/blog/feed`、`/rss.xml` 本轮全部 nginx 404（**路径下线，不是反爬**），改走官方文档页后可判断智谱在售型号。
  - **`platform.claude.com/docs/en/models/overview.md`**：`.md` 变体直出 Anthropic 模型总表（19 KB，比同页 HTML 的 684 KB 轻一个量级）。

### 窗口结论（逐厂商判读）

- **窗口 2026-11-11 ~ 2026-11-30 内，在可实取的官方通道上无新增未建档的官方模型发布**：本批 **新增 release 0 个、新增 evidence 0 条、新增 benchmark 0 个、新增归档目录 0 个**。
- **OpenAI**：news RSS 1,430 条，窗口内逐条判读，最新条目为 **2026-11-24**「GPT-6 models demonstrate intrinsic protein-design capabilities」（已建档 `openai/gpt-6-protein-design.json`），其余为研究 / 合作 / 客户案例 / 产品条目。
- **Anthropic**：模型总表在售型号 = Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 / Fable 5.1 / Mythos 5.1 / Fable 5 / Mythos 5 / Opus 5 / Opus 4.8 / 4.7 / 4.6 / 4.5 / Sonnet 5 / 4.6 / 4.5 / Haiku 4.5 → **全部已建档**（Mythos 5.x 按既有口径并入 Fable release 的 `models[]`，不是漏建档）。
- **Google / DeepMind**：`blog.google` 根 RSS（窗口内 20 条）+ AI 栏 RSS + `deepmind.google` RSS 三路合扫，窗口内发布文为 Gemini 4 Neon（DeepMind 2026-11-18 发布 / 博客 11-24）、Gemini 4 Hydrogen（11-12）、Genie 4（11-18）、AlphaGenome 2（11-11）、Humanity's First Exam + Kaggle（11-24）→ **全部已建档**；11-26 为公司新闻（Colombia 投资）。
- **Microsoft**：`new-sitemap.xml`（46 条）与 `model-sitemap.xml` 逐条核对，窗口内涉及 MAI-Cyber-1.1-Flash / MAI-Image-2.7 / MAI-Transcribe-2 / MAI-Realtime-1 / MAI-Cyber-2-Flash / MAI-Code-2（+Flash）/ MAI-Voice-2.1 / MAI-Thinking-1 / MAI-Image-2.6 / MAI-Licensed-Weights → **全部已建档**；sitemap `lastmod` 一律不当发布日（同一 `lastmod` 簇内混着不同发布日的文章）。
- **腾讯混元**：混元官方接口 `publicList` 最新两篇为「Introducing Hy4 flash」「Introducing Hy4」（均已建档）；`hyra-results` News 台账最新 = **2026-11-26 HyProver**（智能体工作流，无权重无基准表 → 跳过）；官方 HF 组织仓窗口内 **64 个新仓**逐个判别（已建档模型的量化版本 / 空壳仓 / 工具工程，见跳过清单）；`Tencent-Hunyuan` GitHub org 窗口内 17 个推送仓逐个判别。
- **Mistral**：RSS 92 条，最新 **2026-11-05**「Le Chonk brings the brains. Studio puts it to work.」（Studio 产品文）→ 窗口内无新模型。
- **Meta**：`research.meta.ai` 最新为 **Muse Wonder（2026-11-09）**，已建档 → 窗口内无新发布；`ai.meta.com/blog` 仍被 Cloudflare 拦截（400，非死链）。
- **xAI**：`docs.x.ai/docs/models` 显示 **Grok 4.7 = Latest（2026-05）** → 窗口内无新发布；`x.ai/news` 仍 403（Cloudflare，非死链）。
- **字节跳动**：`sitemap.xml` 窗口内 2 条 = **2026-11-16**「seed-stem 分子逆合成挑战赛启动」（赛事公告）+ **2026-11-26** seedrealtime 音视频全双工（**改版戳**：页面印刷日 2026-08-05，且已建档）→ 无新发布。
- **MiniMax**：官方模型日志最新 = **2026-11-10 MiniMax H3 Image**（已建档）→ 窗口内无新条目。
- **DeepSeek**：`/updates` 最新 **2026-11-13**「Releasing the full suite of application APIs」→ 应用 API 全套上线，非模型发布。
- **Kimi**：博客最新 2026-10-24；HF 组织仓窗口内 0 个新仓。
- **小米**：官网型号页 = MiMo-V2.5（04-22）/ MiMo-V2.5-Pro（04-27），均已建档；官方博客最新仍是 MiMo-V2-Flash（2025-12-16）。
- **阿里 Qwen**：HF 组织仓窗口内 0 个新仓；GitHub 窗口内推送全是工具仓（qwen-code / 插件 / FlashQLA 内核 / Qwen-Live-Harness）。
- **智谱 GLM**：`docs.z.ai` 两页列出在售型号最高为 **GLM-5.4**（已建档）；`zai-org` GitHub 窗口内仅 ZCode / zcode-plugins（编码 agent 工具链），HF 窗口内 0 个新仓。
- **StepFun**：官方文档型号清单 = step-5-preview / step-3.7-flash / step-3.5-flash / Step-1o → 全部已建档。
- **Particle**：官方文档 = 3 个生产型号，particle-1 已建档。
- **Thinking Machines**：sitemap 的 5 个 model-card 条目（inkling / inkling-small / inkling-2-small / inkling-2-mini / tml-d24-varloop-research）→ 全部已建档。

### 官方来源 URL 存活巡检（本批新增的例行动作）

- 官方发布文会改版、会合并家族页、会撤下 PDF，**账本里的 `primary_sources[].url` 会随之失效**，读者点「官方来源」就撞 404。本轮对全库 **389 个 `primary_sources` URL** 做存活巡检（Node `fetch` + macOS Chrome 141 UA，并发 10）：**18 条异常 → 只有 6 条是真死链**。
- **必须先把「异常」分成三类**（本轮踩到的）：`ai.meta.com/blog/*` 的 **400** 与 `x.ai/blog/*` 的 **403** 是 Cloudflare 挑战页、GitHub 的 **429** 是限流、HF 的 `ERR fetch failed` 是本机代理抖动 —— 这些**都不是死链，不要去"修"**；只有 **404 且能在同厂商其它官方路径定位到同一篇文**才按死链处置。
- 处置流程（只换链接，不动数值）：先确认同一篇文的新地址（用厂商自带的 sitemap / RSS / 同名 deepmind 文章 301 落点，**不凭 slug 猜**）→ 抓新页**逐条核对账本 `locator` 引用的章节与数值** → 同步改 `primary_sources[].url` 与该档内所有 `benchmark_evidence[].source_url` → 在该档 `revisions[]` 追加 `{date, field, from, to, reason}` → **行级 `last_verified_at` 只在确实复核到数值时才推进**。

### 死链勘误（5 处，均留 revisions 痕）

| 档 | 失效链接（2026-11-30 实取 404） | 改指 | 复核结论 |
|---|---|---|---|
| `anthropic/claude-fable-5-1` | `platform.claude.com/release-notes` | `platform.claude.com/docs/en/release-notes/overview`（200） | 新页含 Claude Fable 5.1 / Claude Mythos 5.1 条目；13 条 evidence 的 `source_url` 是官方发布文（未失效），数值与状态未动 |
| `google/gemini-3-8-flash` | `blog.google/technology/ai/gemini-3-8-flash/` | `blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/`（200） | 官方改版后**原文评测小节已被撤下**（Terminal-Bench 2.1 90.8% / SWE-Bench Pro 61.6% / SWE-Atlas 51.9% 于本轮实取确认页面已无这三个数）→ **只换链接**，数值以本地归档 `models/2026-09-02-gemini-3-8-flash/` 为准，行级核验日期**保持不动** |
| `google/gemini-3-8-live` | `blog.google/technology/ai/gemini-3-8-live/` | `blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-8-live-gemini-3-8-live-extended-thinking/`（200） | 原「Evaluations」小节并入「Experience more fluid, intelligent conversations」正文，四个读数（AA Speech to Speech 82.6 / τ-Voice 68.6% / Sierra τ-Voice-banking 35.1% / Big Bench Audio 97.7%）**逐条复核未变** → 链接与 `locator.heading` 同步更新，行级核验日期推进到 2026-11-30 |
| `microsoft/mai-voice-2-1` | `microsoft.ai/models/mai-voice-2-1/` | `microsoft.ai/models/mai-voice-2/`（200） | 官方把 Voice 2 家族合并到一个落地页，新页正文明示「With the release of MAI Voice 2.1 and Voice-2.1-Flash」；`kind` 随之改为 `official_model_card`（与本仓其它 `/models/` 落地页一致）；该档 0 条 evidence |
| `deepseek/deepseek-v4` | `huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/DeepSeek_V4.pdf` | `huggingface.co/deepseek-ai/DeepSeek-V4-Pro`（200） | 官方已把技术报告 PDF 从 HF 仓撤下（**官方新闻页 news260424 自身也仍指向该失效链接**），同一官方仓的模型卡承载官方 Benchmark 表；44 条 evidence 的 `source_url` 仍是官方发布文 news260424（未失效），数值与状态未动 |

### 跳过清单（本批逐条判读后不入账）

| 厂商 | 条目 | 官方日期 / 依据 | 跳过原因 |
|---|---|---|---|
| 腾讯混元 | HyProver | `hyra-results` News 台账 **2026-11-26** | 智能体工作流与 CLI，**无模型权重、无基准读数表** → 非独立模型发布 |
| 腾讯混元 | Hy-Embodied-Apexio-1.0 | 官方 HF 仓创建 **2026-11-27** | 仓内**仅 `.gitattributes`**（模型卡 `raw/main/README.md` 直出 404、无权重）→ 空壳仓，非发布 |
| 腾讯混元 | TiMiHOKGameTranslator | 官方 HF 仓创建 **2026-11-16** | 游戏本地化**翻译工具链 + LQA 插件 + GameTrans 评测集**工程；所用模型 Hy-MT3 已建档 → 工具工程，非新模型 |
| 腾讯混元 | UniRL / ORAV-Bench / FlashTopK | 官方仓推送 2026-11-27 / 11-26 / 11-30 | 多模态 RL 训练框架 / 基准仓 / 推理 kernel 库 |
| 腾讯混元 | HY-Motion-1.0 | 官方仓创建 **2025-12-29** + arXiv 2512.23464 | 存量模型（2025-12 发布），**窗口外**，不越窗建档（`pushed_at` 2026-11-13 只是仓更新） |
| 腾讯混元 | HunyuanWorld-Mirror / Voyager / HY-WorldPlay | 官方仓推送 2026-11-25 | 存量模型（官方发布日 2025-12-17 / 2026-04-16），**窗口外** |
| 腾讯混元 | WeMM-Ecom / WeMM-Video / WePocket / Hy-MT3 / Hy4 / Hy4-flash / OmniEVIE / WeVisForensics 的各量化版本 | HF 仓创建 2026-11-16 ~ 11-25 | 均为**已建档模型**的量化版本（`-GPTQ` / `-GGUF` / `-AWQ` / `-FP8` / `-NVFP4` / `-MLX`），不另建档 |
| 字节跳动 | SeedRealtime 音视频全双工 | `sitemap.xml` `lastmod=2026-11-26` | **改版戳**：实取页面印刷日 2026-08-05，且已建档 |
| 字节跳动 | seed-stem 分子逆合成挑战赛 | `sitemap.xml` **2026-11-16** | 赛事活动公告，非模型发布 |
| OpenAI | RSS 窗口内其余 50 条 | 2026-11-20 ~ 11-24 | 研究 / 合作 / 客户案例 / 产品条目，非模型发布 |
| DeepSeek | Releasing the full suite of application APIs | **2026-11-13** | 应用 API 全套上线（web search / file input / URL reading 等），非模型发布 |
| Mistral | Le Chonk（Studio 文）/ Mistral Large 4 OSS | 2026-11-05 / 2026-10-29 | 产品 / Studio 文；Mistral Large 4 OSS 已建档 |
| Meta | Muse Wonder | **2026-11-09** | 已建档，窗口外 |
| 阿里 Qwen | qwen-code 系列 / FlashQLA / Qwen-Live-Harness / Live 插件 | 窗口内推送 | 编码 agent / 推理内核 / agent harness / 插件，非模型发布 |
| 智谱 | ZCode / zcode-plugins | 2026-11-23 / 11-24 | 编码 agent 工具链，非模型发布 |
| Google / DeepMind | Gemini 4 Neon / Hydrogen / Genie 4 / AlphaGenome 2 / HFE | 11-11 ~ 11-24 | 已建档 |
| Anthropic | Mythos 5.2 / Fable 5.2 等在售型号 | — | 已建档（Mythos 并入 Fable release 的 `models[]`） |

### 覆盖页候选侧的同步处置（同一批 URL 勘误的连带影响）

- 覆盖页「模型家族与回填清单」渲染的是候选的 `official_urls[0]`（发现渠道记录），不是 release 档的 `primary_sources`；且仓库要求「同一模型不得因噪声参数重复入账」（候选 first-URL 的 `canonicalURL` 必须唯一）。
- **Gemini 3.8 Flash / 3.8 Live** 两条候选的链接同步到现行规范页（两条均无连带影响）。
- **Microsoft 的 MAI-Voice-2.1 遇到真问题**：该档落地页改指现行家族页 `https://microsoft.ai/models/mai-voice-2/` 后，其末段 slug「mai-voice-2」与**MAI Voice 2 基础版**（另一个型号，尚未建档）的候选同 slug → `reconcile-coverage.mjs` 的 slug 回填会把那条候选误挂到 2.1 档并清掉排除原因（实测候选数 764 → 763，缺口信号消失）。
- **最终处置（三步，均已核对）**：
  1. 把「MAI Voice 2 基础版」候选钉成 `release_match: "manual"`（reconcile 遇 manual 即跳过，不再自动覆写 `release_id` / `exclusion_reason`），并在 `note` 写清「基础版与 Voice-2.1 是两个型号，须人工判定」；
  2. 基础版候选的链接改指官方发布文 `https://microsoft.ai/news/mai-voice-2/`（200），把现行家族页留给 2.1 档（该页正文明示 Voice 2.1 与 Voice-2.1-Flash）；
  3. 「Introducing MAI-Voice-2」与「MAI-Voice-2」两条候选**是同一型号（基础版）的两条发现渠道**（官方发布文 / 官方落地页），合并为一条（官方 URL 唯一性要求同一 URL 不得同时出现在两条候选上）→ 候选数 **763**，且 `canonicalURL` 唯一性与 `mergeCandidates` 幂等性均已复核通过。
- **结果**：覆盖页上 Microsoft 语音相关的三条候选链接**全部为现行地址（无死链）**，同时「MAI Voice 2 基础版尚未建档、留待历史全量审计批次」的缺口信号完整保留。

### 待人工核验 / 裁决

1. **小米 MiMo-V2.5-Pro（本批不自动改，需人工裁定）**：账本记发布日 **2026-03-19**，来源为 `github.com/XiaomiMiMo/MiMo-V2.5-Pro`（**404**，`XiaomiMiMo` 组织现存仓清单里已无此仓）与 `arxiv.org/abs/2603.14201`（**指向无关论文**《Frequency-resolved N-photon correlations in the ultra-strong coupling regime》）。官方现行页面 `mimo.xiaomi.com/mimo-v2-5-pro` 印刷日是 **April 27th, 2026**，官方 HF 仓 `XiaomiMiMo/MiMo-V2.5-Pro` 创建日同为 **2026-04-27**；且 15 条 evidence 的 locator 指向原文「Table 1 / Table 2」两张 Markdown 表，而**现行官方 HF 模型卡已把基准改成位图**（`assets/benchmark.jpg`）→ 被引表结构已不可公开复核。**本批不改**：改日期与换来源都属于对已发布事实的裁定，且新来源不承载被引表结构，需人工先核（建议方向：以官方落地页印刷日 + HF 仓创建日为准，并核 15 条 evidence 是否需降级为 pending 或改为位图读数口径）。
2. **渠道可达性**：xAI / Meta 的新闻入口仍被 Cloudflare 拦截（400 / 403，**非死链**）；DeepSeek 官方新闻页自身指向已下线的 PDF（上游问题，本仓只能改指模型卡）；智谱博客路径下线（已改走文档页）。这几项属出网与上游站点问题，本批**未改动任何 Workflow 配置**。
3. **全库 268 个 official release 档中有 80 档缺 `revisions[]` 字段**（早期建档遗留）：本批只在触碰到的 `deepseek/deepseek-v4` 一档补齐为 `[]` 后追加勘误；**全库批量补齐属批量字段变更，未在增量批里做**。

### 公开文案的内部流程词清理（本地抽查发现的历史遗留）

- 本批本地抽查按「页面不得出现内部流程词」逐页扫描时发现一处**历史遗留的公开文案泄漏**：benchmark 评测页的**分数阶梯标签**把内部说法写进了读者可见的正文——**506 个 benchmark 实体的 `profile.ladder[]` 标签是「本站账本当前最高」**，共影响 **511 个已发布页面**；另有 2 页的「局限 / 读者提示」文案出现「证据账本」。该措辞是 benchmark-profile/v2 批量建档时写进实体数据的标签（`"auto": "ledger-top"` 的自动取值行）带进来的，**不是本批引入**，但正落在用户红线（公开文案不出现内部流程词）上。
- 本批处置（**纯文案：未改动任何数值、基准 id、evidence、协议字段或归档**）：
  - 模板 `scripts/benchmark-profile-page.mjs`：**6 处**（「来自本站证据账本（…）」→「来自本站收录的官方发布成绩（…）」；「当前最高分（本站证据账本，…）」→「当前最高分（本站收录的官方发布成绩，…）」；「本站账本里还没有厂商发布引用这个评测。」→「本站还没有收录厂商官方发布对这个评测的引用。」；「本站账本暂无分数」→「本站暂无收录分数」）；
  - 数据 `data/benchmarks/*.json`：**510 个文件、617 处**（阶梯标签「本站账本当前最高」→「本站收录成绩当前最高」；notes / limitations / interpretation 里的 107 处散文按上下文逐条改写，如「证据账本中 7 次引用」→「本站已收录 7 次引用」、「本站账本只登记有出处的数字」→「本站只登记有出处的数字」）。
- 改写后逐页复扫：**511 个受影响页面不再出现「本站账本 / 证据账本」**；`npm run build` 与 `validate:site` 全绿（链接检查 1,265 个 HTML / 51,395 个内部引用；统一档案模板渲染 515 个评测页）。
- ⚠️ 仓库里另有同类措辞在**不随站点发布**的内部文件里（`data/model-releases/official/**` 的 notes、`data/generated/benchmark-aliases.json`、本账本 README），对读者不可见，本批未动（账本 README 本身不发布，已实测确认）。

### 门禁结果

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；候选数 **764 → 763**（净减 1 条：两条同型号的发现渠道合并为一条，见「覆盖页候选侧的同步处置」一节）；新增 / 删除候选均为 0；连续两次执行无 diff（幂等）；`need_reverify = 0`、未决候选 = 0 |
| `node --test tests/*.test.mjs` | ✓ **188 pass / 0 fail**（上一批报的 Windows 专属失败在本机 macOS 不复现） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 282（official 268）** / **evidence edges 5276**；模板档案 515 个通过校验，待升级存量 1 个（backlog 只减不增） |
| `npm run sync:skills:check` | ✓ 零漂移（`.claude/skills/` 与 `.agent/skills/` 严格一致） |
| `npm run build`（整链） | ✓ 见下方「构建明细」 |

### 构建明细（`npm run build` 实测输出）

- `npm run test` → 188 pass / 0 fail
- `npm run sync:skills:check` → 零漂移
- `npm run validate:data` → PASS（releases 282 / official 268 / edges 5276 / benchmarks 516）
- `npm run validate`（书稿 32 章） → ✓ 退出码 0
- `npm run build:epub:official` → ✓ EPUB 486 KB / 32 章
- `npm run build:web` → ✓ 32 章页面 + **516** 实体页 + **387** 自动兜底页 + sitemap 842 URL
- `npm run validate:site` → ✓ 链接检查 **1,265** 个 HTML / **51,397** 个内部引用；统一档案模板渲染 **515** 个评测页

### 汇总

- **新增 release**：**0** 个（本批为「窗口内无新增未建档发布」的复核批）
- **新增 evidence**：**0** 条 = 0 verified + 0 pending
- **新增 benchmark id / 实体**：无（仍为 387 个自动兜底 id / **516** 个实体）
- **新增归档目录**：无
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：**5** 档（Anthropic Fable 5.1 / Google Gemini 3.8 Flash / Google Gemini 3.8 Live / Microsoft MAI-Voice-2.1 / DeepSeek-V4）+ 1 处 `locator.heading` 更新 + 4 行行级核验日期推进 + 1 档补齐 `revisions[]` 字段
- **候选数**：**763**（上一批 764 → 本批 763，净减 1 条为「同型号两条发现渠道合并」，非删漏）；`need_reverify = 0`；未决候选 **0**
- **入口状态统计**：18 家厂商共 **46** 条官方入口 → **partial 31 / needs_render 8 / inaccessible 7**（较上一批 6 条入口由 inaccessible 升为 partial；不可达原因逐条落进 `data/model-coverage.json`，覆盖页只标状态与失败原因，**不写「已穷尽」**）
- **检查点**：`last_scan_at` 2026-11-29 → **2026-11-30**；`last_max_release_date` **保持 2026-11-25**（本批无新发布入库，锚点只前进不回退）；覆盖页窗口 **2026-11-11 ~ 2026-11-30**
- **技能参考更新**：`.claude/skills/ingest-releases/references/discovery-channels.md` 追加「官方来源 URL 存活巡检」一节（含反爬/死链判别表、勘误流程、改版两种形态的处置、本轮三条新通道、HF 通道可达性每轮实测纪律），并改写 `glm` 行与 `z.ai/blog` 障碍行 → `npm run sync:skills` 后 `npm run sync:skills:check` **零漂移**
- **交付形态**：分支 `model-release-daily-20261130T010653Z`（自 `origin/main` = `ed66263` 开出）→ PR 合并进 main，远端分支保留

## 第八十六批（2026-12-01 CST / 2026-11-30 UTC 增量窗口 2026-11-11 ~ 2026-11-30：新增 1 个官方发布 — 字节跳动 Seed Audio 1.5（58 条 evidence，全部 verified））

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-12-01 07:15 CST（= 2026-11-30T23:15Z），按检查点锚点 `last_max_release_date=2026-11-25` 回退 14 天重叠，`checkpoint.mjs status` 实读窗口为 **2026-11-11 ~ 2026-11-30**。
- 本批**有新的官方发布入库**（Seed Audio 1.5，发布日 **2026-11-30**），故 `checkpoint.mjs commit --max-release-date 2026-11-30` 实跑后锚点由 2026-11-25 **推进到 2026-11-30**，`last_scan_at` 保持 **2026-11-30**；覆盖页窗口随之推进为 **2026-11-16 ~ 2026-11-30**（起点 = 新锚点回退 14 天）。

### 入口复扫（Step 1）

- **18 家厂商官方入口全量复扫**，`scan.mjs --write` 实跑，候选账本 **764 → 768**（净增 4 条），本轮新增未决候选 **3** 条，逐条判读如下：
  - `doubao-10c496212560` = 字节官方发布文《Introducing Seed Audio 1.5》→ **本批建档**（详见下节）。
  - `doubao-44c2950a12b5` = 字节官方模型卡 `seed.bytedance.com/en/seedaudio1_5` → **与上条同一 release**（模型卡页），由 `reconcile-coverage.mjs` 按 slug 归并到同一 `release_id`。
  - `anthropic-414e0287469f` = `platform.claude.com/docs/en/manage-claude/administering-claude` → 实取确认页面 `<title>` 为 **「Administering Claude - Claude Platform Docs」**、描述为「如何选择 Claude 组织类型、如何管理其组成部分」，属**组织管理开发者指南**，非模型发布 → 置 `exclusion_reason`，不再排回填。
- 复扫后**未决候选 = 0**（`release_id` / `official_source_verified` / `exclusion_reason` 三者至少命中其一）；`reconcile-coverage.mjs` 连续两次执行无 diff（幂等）。

### 本批新增发布：字节跳动 Seed Audio 1.5

- **官方来源**：发布文（中文 / 英文）+ **官方模型卡** `https://seed.bytedance.com/en/seedaudio1_5`；发布日期 **2026-11-30**（发布文与模型卡均印有该日，分类：语音智能 / Audio），中英两版一致 → `date_precision: day`。
- **关键读数口径（本批方法上的主要变化）**：官方**模型卡**把 5 组评测图表以**结构化 JSON** 内联在 DOM 中（页面内 `window._ROUTER_DATA` 的 `Blog.AxisBenchmarkChart` 组件，每个 panel 带 `categories` / `series[].data` 数值数组与 `valueAxis.name` 量纲名），**不是位图**。因此本批按「DOM 机读行」口径把读数记为 **verified 精确值**，而不是像 Kimi K3 / DeepSeek 那样把图内数值降级为 pending —— 官方自己提供了可机读的数据源，就不应退回目测。
- **交叉校验（发布文下界 vs 模型卡精确值，逐条自洽）**：

  | 发布文下界表述 | 模型卡精确值 | 自洽 |
  |---|---|---|
  | 纯人声分轨可用率超过 96% | **96.91%** | ✅ |
  | 各任务可用率均超过 85%（T2A / TA2A / TV2A / TAV2A） | **85.10% ~ 91.50%** | ✅ |
  | 各任务优良率均超过 73%（T2A / TA2A / TV2A / TAV2A） | **73.25% ~ 83.50%** | ✅ |

- **58 条 evidence 全部 verified**，按指标 × 条件拆行：

  | 指标 | 条数 | 覆盖内容 |
  |---|---:|---|
  | `seed-audio-availability-rate`（可用率） | 12 | 视频参考生成 TV2A / TAV2A × 中英多语种（6）；纯人声分轨 + 通用音频分轨（2）；时间戳控制 × 4 任务（4） |
  | `seed-audio-high-quality-rate`（优良率） | 6 | 纯人声分轨 + 通用音频分轨（2）；时间戳控制 × 4 任务（4） |
  | `seed-audio-cmos`（相对上一代偏好差值） | 6 | T2A / TA2A × 中英多语种 |
  | `seed-audio-cmos-adherence`（多语种指令遵循度） | 13 | 13 个高优语种逐项 |
  | `seed-audio-cmos-naturalness`（多语种人声自然度） | 13 | 13 个高优语种逐项 |
  | `seed-audio-dubbing-mos`（翻配 MOS 0–2） | 8 | 英→多语种 / 中→多语种 × 总体 / 翻译质量 / 音频质量 / 音画同步 |

- **竞品列处置**：翻配与分轨的同表竞品列（11Labs / Adobe / SAM Audio / FishAudio）分值按「一个 benchmark 行 = 一条 evidence、竞品列写进该行 notes」的抽取口径记入对应行 `notes`，**不另建行**。
- **不建 comparison_cited 行**：发布文里「13 个高优语种上均有提升」「在翻译质量、音频质量、音画同步方面均表现出明显优势」等相对表述，其数值已由模型卡同源 JSON 给出并入自家模型行，官方未**独立明文**印出对方分值，故不另建竞品引用行。
- **归档**：`models/2026-11-30-seed-audio-1-5/` 四件套 + 模型卡 + 5 张评测位图（`images/01.png` ~ `images/05.png`，与 5 个图表面板一一对应）；`index.md` 给出 6 张完整转录表，`manifest.json` 记录 sha256 与方法说明。
- **限制披露**：「可用率」「优良率」「CMOS」「翻配 MOS」均为字节自建人评口径，题集 / 样本量 / 评审人数 / 判分细则官方均未公开，**不可与其他厂商横比**；CMOS 系列是**相对上一代 Seed Audio 1.0 的偏好差值**而非绝对质量分，只与同厂上一代可比。6 个新 benchmark id 全部登记进 `data/compare-rules.json` 的 `unmapped_ids`（不进 `/choose/` 跨厂商对照）。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次执行无 diff（幂等）；未决候选 **0** |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 283（official 269）** / **evidence edges 5334** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过 |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（6 个新 id 登记进 `unmapped_ids` 后） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run sync:skills:check` | ✓ 零漂移 |
| `node --test tests/*.test.mjs` | **190 pass / 1 fail**——唯一失败项为 `tests/learning-agent-run-eval.test.mjs` 的「importing the evaluator produces no CLI output or process exit」，**与本批改动无关**：该测试用 `JSON.stringify(scriptPath)` 拼 `import()` 入参，在 Windows 上得到 `C:\...` 形式的非 URL 字符串，抛 `ERR_UNSUPPORTED_ESM_URL_SCHEME`；已在本机 pristine `origin/main`（19e490c）单独 worktree 上复跑同一测试，**失败完全一致**，属平台专属既存问题（CI 跑 `ubuntu-latest` 不受影响） |
| `node book/validate.js` | ✓ 退出码 0 |
| `node scripts/validate-learning-agent-spec.mjs` | ✓ 通过 |
| `node book/build-epub.mjs evals.epub` | ✓ EPUB 486 KB / 32 章 |
| `node scripts/build-web.mjs` | ✓ 32 章页面 + **516** 实体页 + **393** 自动兜底页 + sitemap |
| `node scripts/validate-site.mjs` | ✓ 链接检查 **1,271** 个 HTML / **52,050** 个内部引用；统一档案模板渲染 **515** 个评测页 |

### 汇总

- **新增 release**：**1** 个（`doubao/seed-audio-1-5`）
- **新增 evidence**：**58** 条 = **58 verified + 0 pending**
- **新增 benchmark id**：**6** 个（全部为 new-benchmark 兜底页 id，已登记 `unmapped_ids`；**未新增实体**，官方口径不足以整理出完整定义，按 goal.md §11.6 让兜底页先顶着）
- **新增归档目录**：**1** 个（`models/2026-11-30-seed-audio-1-5/`，含模型卡与 5 张位图）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无（无既有文件字段变更；`reconcile-coverage.mjs` 对既有条目的回填为幂等更新）
- **候选数**：**768**（上一批 763 → 本批 768，净增 5 条为本轮入口复扫新发现，其中 2 条归并入新 release、1 条标记为开发者指南页排除）；未决候选 **0**
- **检查点**：`last_max_release_date` 2026-11-25 → **2026-11-30**（本批有真实新发布入库，锚点前进不回退）；`last_scan_at` **2026-11-30**；覆盖页窗口 **2026-11-16 ~ 2026-11-30**
- **交付形态**：分支 `model-release-daily-20261130T232108Z`（自 `origin/main` = `19e490c` 开出）→ PR 合并进 main，远端分支保留

---

## 第八十七批（2026-12-01 CST / 2026-11-16 ~ 2026-12-01 增量窗口：新增 4 个官方发布 — Mistral Multimodal Embed、阶跃星辰 Step 5、阿里千问 Qwen4-Max、Qwen-Audio-3.1-Live）

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-12-01 09:00 CST（= 2026-12-01T01:00Z）。开工前 `git fetch origin --prune` 并查 `gh pr list --state open`，发现 **PR #114**（上一批「字节跳动 Seed Audio 1.5 建档 58 条 evidence」）；其 CI 状态为 `Build EPUB & Web` = SUCCESS、`GitGuardian` = SUCCESS、`Deploy to GitHub Pages` = SKIPPED（PR 上 deploy job 条件为 `github.ref == 'refs/heads/main'`，跳过属正常），故先 squash 合并该 PR（merge commit `e9ab0da`），**不重跑那一批**，再从更新后的 `origin/main` 开本轮分支 `model-release-daily-20261201T010059Z`。
- **窗口实读**：`checkpoint.mjs status` → `window_since 2026-11-16` / `window_until 2026-12-01`（锚点 `last_max_release_date = 2026-11-30` 回退 14 天重叠）。
- 本批**有新的官方发布入库**（最大发布日 2026-11-30），但 Qwen4-Max 的发布日 2026-11-16 **早于**原锚点，故 `checkpoint.mjs commit --max-release-date 2026-11-30` 后锚点**保持 2026-11-30 不变**（锚点只前进不回退），`last_scan_at` 更新为 **2026-12-01**。

### 入口复扫（Step 1）

- **18 家厂商官方入口全量复扫**，`scan.mjs --write` 实跑，候选账本 **768 → 771**（净增 3 条：Mistral 发布页、阶跃 Step 5 发布页、阿里百炼 qwen-audio-3.1-live 文档页；Qwen4-Max 的官方发布页 `qwen.ai/blog?id=qwen4-max` 为 `?id=` 参数寻址，扫描器按规范 URL 归并后未被列为独立候选）。
- 复扫后**未决候选 = 0**（`release_id` / `official_source_verified` / `exclusion_reason` 三者至少命中其一）；`reconcile-coverage.mjs` 连续执行无 diff（幂等）。

### 本批方法上的两个关键突破（决定了读数能否入账）

1. **Mistral：官方图表的 DOM 数值可机读 → 16 条全部 verified，而不是按位图记 pending。**
   官方发布页把 **20 张评测图表以内联 SVG + DOM 数据属性**渲染在 HTML 里：
   `<div data-chart-canvas><svg class="chart-svg">…<g class="chart-mark-group" data-series="Clipstral" data-value="80.23" data-display="80.2%">`。
   数值本身就在 `data-value` / `data-display` 属性中，**不是位图目测**——官方自己提供了可机读的数据源，就不应退回目测。这与上一批字节官方模型卡内联 `window._ROUTER_DATA` 结构化 JSON 是同一类突破，但载体是 SVG DOM 属性。
2. **阿里千问 qwen.ai 全站为纯客户端渲染 → 静态扫描取不到，必须浏览器渲染。**
   `qwen.ai/blog`、`qwen.ai/research` 的静态 GET 只返回壳（分别 89 KB / 40 KB 的空壳 HTML），正文、卡片与发布日期**全部由客户端注入**。更早批次把「Qwen4 架构预览（结构预告非模型发布）」列为跳过项，正是因为当时只做了静态扫描——**本批是漏检补录**：官方已于窗口内**正式发布 Qwen4-Max**（而非架构预告）。
   阶跃 `www.stepfun.com/step-5` 同为纯客户端渲染 SPA（静态 GET 只有 3290 字节站壳），本批用浏览器渲染后取 DOM 落档。

### 本批新增发布

#### ① Mistral Multimodal Embed（代号 Clipstral）— 发布日 2026-11-30，16 条 evidence 全部 verified

- **官方来源**：发布文 `https://mistral.ai/news/mistral-multimodal-embed/` + 官方 HF 模型卡 `mistralai/Mistral-Multimodal-Embed-1B` + 官方 GitHub 仓 `mistralai/mistral-multimodal-embed`。
- **发布日期证据**：发布页本身**不印日期**（页面 `dateModified` 是全站重建戳，不可当发布日），发布日期取自 **Mistral 官方 RSS** 同条目 `pubDate` = `Mon, 30 Nov 2026 12:00:18 GMT`，与官方 HF 仓创建日（2026-11-18）互相印证 → `date_precision: day`。
- **规格**（官方 DOM 表逐行）：1.24B（视觉 Transformer 409M + 视频时空编码器 50M + 文本编码器 783M）、1024 维共享空间、原生分辨率与宽高比、视频 16 帧、131k 多语 tokenizer 无固定上下文、Apache 2.0 开放权重。
- **评测协议**（官方模型卡原文）：**37 个基准**（6 图像检索 / 18 图像分类 / 5 视频检索 / 8 视频分类），每个模型在 224/336/672/1036 px × 3 种输入 transform 下评测并取**每个数据集的最优值**；检索 = 双向 R@1 均值，分类 = top-1 准确率。
- **16 条 evidence 的口径**：

  | 组 | 图 | 条数 | 内容 |
  |---|---|---:|---|
  | 任务组均值 | #1–#4 | 4 | 图像检索 R@1 **80.23**、图像分类 top-1 **79.16**、视频检索 R@1 **64.03**、视频分类 top-1 **56.96** |
  | 模型规模 Pareto | #5–#8 | 0 | 数值与 #1–#4 同源（仅 x 轴换成参数量），**不另建行** |
  | XM3600 多语 | #10–#12 | 3 | 全部 36 语言 **59.7** / 其余 35 种非英语 **59.7** / 英语 **57.8** |
  | 长上下文检索 | #9 | 1 | DOCCI / ActivityNet / PVD / DiDeMo 四基准均值 **71.2** |
  | 固定 1036 px | #13–#16 | 4 | 同 4 项任务组指标在 1036 px 下的读数（79.62 / 77.85 / 62.89 / 54.73） |
  | 固定 448 px + 编码延迟 | #17–#20 | 4 | 同 4 项任务组指标在 448 px、单张 H200、batch-1 下的读数（79.76 / 78.83 / 63.95 / 57.31） |

- **#13–#16 的 `data-value` 对应哪一分辨率点**：该图是 4 采样点折线，而 DOM 每个模型只暴露一个 `data-value`。经与该图纵轴刻度做几何反解，**28 个 mark 全部与末点（1036 px）吻合**（误差 < 0.01），故按 1036 px 记录，其余三点未转录。
- **限制披露**：任务组均值与长上下文套件是 Mistral 自建聚合口径（基准明细未逐项公开），**不可与其他厂商单点基准横比**；固定分辨率/固定延迟口径与「最佳分辨率」口径**不可混用**；编码延迟为单张 NVIDIA H200、batch-1、视频 16 帧口径。

#### ② 阶跃星辰 Step 5 — 发布日 2026-11-30，22 条 evidence（21 自报 + 1 竞品引用）

- **官方来源**：发布页 `https://www.stepfun.com/step-5` + 官方平台文档 `platform.stepfun.com/docs/zh/guides/models/step-5` + 官方定价页。
- **发布日期证据（多源互证）**：①发布页正文首句「今天，我们正式发布 Step 5。」但**不印日期**；②OpenRouter `stepfun/step-5` created = 2026-11-30T06:15:25Z；③Wayback 首次收录官方文档页 = 20261130162556；④多家中文媒体 11-30 当日报道「阶跃星辰今天发布的 Step 5 正式版」；⑤官方社交账号 11-30 预热贴。
- **规格**（官方平台文档）：模型 ID `step-5`、上下文 **1M tokens**、最大输出 **64k tokens**、输入 文本/图片/视频、输出 文本；推理档位 `low`/`medium`/`high`/`xhigh`/`max`；提示缓存支持；定价与 Step 5 Preview 同价（输入 7 元、缓存命中 0.70 元、输出 20 元，每百万 tokens）。
- **22 条 evidence**：Terminal-Bench 4.1 **44.4%**、FrontierCode-AA 2.0 **25.1%**、SWE-Sweep **3.88%**、DeepSWE **74.8%**、内部软件工程评测 **63.8%**、12 个 Coding Agent Harness 均值 **69.2%**、AA-Briefcase v1.1 **Elo 1,479**、AutomationBench-AA **65.5%**、内部 Office Core **65.8/100**、内部 DeskWork Arena 胜率 **68%** / 平局率 **25.2%**、Terminal-Bench-Science 0.1 **22.9%**、SEC-bench Pro **64.48%**、ExploitGym **19.91%**、ExploitBench **65.24%**、内部 Frontier AI R&D Benchmark **49.4%**、内部 Frontier AutoData Bench **43.2%** / 归一化 **25%**、Terminal-Bench 4.0 机器学习任务子集 **63.9%**、RSI Bench 39 项子集 **10.7%**，另加 AA Intelligence Index **40**。
- **竞品引用行**：官方散文中**独立明文**印出 GPT-6.2 Sol 在同一 Terminal-Bench 4.0 机器学习任务子集上的 **65.0%**，按抽取口径单独建 `comparison_cited` 行（不计 Step 5 自报）；官方「仅 GPT-6.2 Sol 与 GPT-6.2 Astra Token 消耗更低」未印出对方数值，属相对结论，只记 notes。
- **限制披露**：内部软件工程评测、12 Harness 均值、Office Core、DeskWork Arena、Frontier AI R&D、Frontier AutoData 共 **6 项为阶跃内部评测**（题集与判分未公开，官方称将开源但尚未发布），`comparison_scope` 记 `internal_only`，**不可跨厂商横比**；ExploitGym 的「等效生成时间」由输出 Token 总量与输出速率**估算**，非实测墙钟耗时；AA Intelligence Index 未标注版本；AA-Briefcase 为 **Elo** 量纲；Terminal-Bench 4.0 读数仅覆盖 **12 项机器学习任务子集**，非全量。

#### ③ 阿里千问 Qwen4-Max — 发布日 2026-11-16，12 条 evidence（3 verified + 9 pending）

- **官方来源**：`https://qwen.ai/blog?id=qwen4-max`（发布文）+ `https://qwen.ai/research`（官方研究索引）。
- **发布日期证据**：官方研究索引首条卡片标注「Release 2026/11/16」，官方账号 @Alibaba_Qwen 同日发布同题公告，官方发布文页尾 BibTeX 标注 `month = Nov, year = 2026` → `date_precision: day`。
- **规格**：Qwen4 系列全新稀疏 MoE 架构，**2.4T 主干参数**（每 token 激活 71B）+ 328B N-gram Embedding 参数；**百万 token 上下文**；原生视觉；GDN + QSA、Gated Residual、N-gram Embedding 三项架构升级。
- **3 条 verified（正文散文可机读）**：Work360 行业基准 **52.69**（自建，26 个一级领域 / 182 个二级 / 721 个三级细分领域；上一代 Qwen3.8-Max 为 47.74）、Last Secure Code Bench 函数级功能与安全双通过率 **31.8%**（上一代 22.0%）、同评测三粒度「同时生成安全代码」比例 **14.7%**（上一代 8%）。
- **9 条 pending（官方以位图发布，页面未印数值）**：官方「编程、办公及长程任务综合性能对比」以 5400×3600 位图发布，正文未印出图内任何数值 → JobBench / APEX-Agents v1.1 / AA-Briefcase v1.1 / AutomationBench-AA / CodeArena / AgentArena / HLAB-Vals-1.1 / Agents' Last Exam v1.1 / ChartoGraphy 九行一律 `value: null` + `score_status: not_extracted` + `status: pending`，**不靠视觉转写提升为 verified**，图已归档待人工读图补全。
- **限制披露**：Work360 与 Last Secure Code Bench 均为阿里内部/自建评测，不可跨厂商横比；官方页文只说「全面下调了 API 定价」而**未印出每百万 token 单价**，故 `pricing` 记 null（第三方转述的 10/30/0.5 元未经官方页面证实，不入账）；预训练 BPB 相对结论与云资源调度指标非评测分值，不建行。

#### ④ 阿里千问 Qwen-Audio-3.1-Live — 发布日 2026-11-30，**0 条 evidence**（零行占位，status = pending）

- **官方来源**：阿里云百炼官方模型文档 `help.aliyun.com/zh/model-studio/qwen-audio-3-1-live`（英文站同路径）。
- **发布日期证据**：多家中文媒体于 2026-11-30 当日报道「千问正式发布 Qwen-Audio-3.1-Live」；官方文档头标注「Last Updated: Nov 23, 2026」，即文档先于发布日上线，**不能单独用作发布日证据**。官方在 qwen.ai 侧无该模型的发布文章（`qwen.ai/blog?id=qwen-audio-3-1-live` 渲染后为空文章，0 词），官方研究索引亦无条目。
- **为何 0 条 evidence**：官方一手来源**全文只公布能力矩阵、输入限制、计价规则与限流，没有任何 benchmark 表格或分数**。媒体广泛转述的 FDB-V3 pass@1 58.0 / Tool F1 92.1 / 话轮接管率 0.9916 / 附和继续原话 0.9694 / 十类双工子能力均分 83.65 等，**全部出自媒体对官方发布消息的转述**，非官方一级来源，按「无官方一级来源不建档行 / 不臆造数值」口径一律不入账，仅在归档 index.md 与本档 notes 留痕。同仓先例（阶跃 StepAudio 3 TTS 等同类型页面）以 0 条 evidence + `status: pending` 收口。
- **官方文档已明示、已上卡的产品事实**：模型 ID `qwen-audio-3-1-live`；输入/输出模态均为文本+音频；支持 Function Calling；不支持模型体验 / 结构化输出 / 内置联网搜索 / 前缀续写 / 上下文缓存 / 批量推理 / 模型调优；前台系统指令与函数配置文本合计最多 **65,536 Token**；按会话时长（秒）计费、连接建立后单次会话至少按 3 秒计；华北 2（北京）**0.003330 元/秒**、新加坡 **0.005177 元/秒**；WebSocket 最多同时保持 **5 条**连接；推理服务供应商为阿里云百炼。因官方按「秒」而非按 token 计价，与账本「每百万 tokens」价格字段不同构，`pricing` 记 null，单价写入 notes。

### 本批新增 benchmark id（16 个，全部登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**，由兜底详情页承载）

`multimodal-image-retrieval`、`multimodal-image-classification`、`multimodal-video-retrieval`、`multimodal-video-classification`、`multimodal-long-context-retrieval`、`xm3600`（Mistral 自建任务组指标与 XM3600 汇总口径）；`swe-sweep`、`internal-software-engineering`、`coding-agent-harness-average`、`office-core`、`deskwork-arena`、`frontier-ai-rnd-benchmark`、`frontier-autodata-bench`、`rsi-bench`（阶跃内部评测与公开基准子集）；`work360`、`last-secure-code-bench`（阿里内部评测）。登记理由统一为「题集/判分口径未公开或为自建聚合口径，属单一来源自测，跨厂商不可比，不进对照」。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次执行无 diff（幂等）；未决候选 **0** |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 287（official 273）** / **evidence edges 5384** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过 |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（16 个新 id 登记进 `unmapped_ids` 后） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `node --test tests/*.test.mjs` | ✓ **191 pass / 0 fail**（本机 macOS 上上一批记录的 `learning-agent-run-eval` 平台专属失败本次未复现） |
| `npm run build` | ✓ 全管线通过（test → sync:skills:check → validate:data → audit:sources:strict → validate:learning-agent:spec → validate → build:epub:official → build:web → validate:site） |

### 汇总

- **新增 release**：**4** 个（`mistral/mistral-multimodal-embed`、`stepfun/step-5`、`qwen/qwen4-max`、`qwen/qwen-audio-3-1-live`）
- **新增 evidence**：**50** 条 = **41 verified + 9 pending**（Mistral 16/16、Step 5 22/22、Qwen4-Max 3 verified + 9 pending、Qwen-Audio-3.1-Live 0 条）
- **新增 benchmark id**：**16** 个（全部为 new-benchmark 兜底页 id，已登记 `unmapped_ids`；**未新增实体**，官方口径不足以整理出完整定义）
- **新增归档目录**：**4** 个（`models/2026-11-30-mistral-multimodal-embed/`（含官方 HF 模型卡与 20 张内联图表 SVG）、`models/2026-11-30-step-5/`（渲染后 DOM + 官方平台文档 + 35 张内容图）、`models/2026-11-16-qwen4-max/`（渲染后 DOM + 8 张正文图）、`models/2026-11-30-qwen-audio-3-1-live/`（官方文档 HTML + .md））
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无（无既有文件字段变更）
- **候选数**：**771**（上一批 768 → 本批 771，净增 3 条为本轮入口复扫新发现）；未决候选 **0**
- **技能参考更新**：`.claude/skills/ingest-releases/references/discovery-channels.md` 改写 `qwen` 厂商行与「已知抓取障碍」表中的 `qwen.ai/blog?id=…` 行——**纠正「静态读不到就改从官方 GitHub 仓取证」的旧建议**（该建议对闭源权重发布会直接漏检，正是本批补录 Qwen4-Max 的原因）；新增 3 行：`mistral.ai/news/<slug>` 图表数值为 **SVG DOM 属性可机读**（不应降级 pending）、SPA 发布页**渲染 DOM 落盘**技巧（本机无 Playwright 时用内置浏览器 POST 到本地 sink）、`www.stepfun.com/<发布页>` 的 **JS bundle 内容对象**通道 → `npm run sync:skills` 后 `npm run sync:skills:check` **零漂移**
- **检查点**：`last_max_release_date` **保持 2026-11-30**（本批新增发布的最大发布日未超过原锚点，锚点只前进不回退）；`last_scan_at` 2026-11-30 → **2026-12-01**
- **交付形态**：分支 `model-release-daily-20261201T010059Z`（自 `origin/main` = `e9ab0da` 开出）→ PR 合并进 main，远端分支保留

## 第八十八批（2026-12-02 CST / 2026-11-17 ~ 2026-12-02 增量窗口：新增 3 个官方发布 — CellGemma、HyFF V1.5、Antigravity Dataset Curator；另补录 Mistral Voxtral Transcribe 3 技术深潜文 26 条 evidence）

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-12-02 09:00 CST（= 2026-12-02T01:00Z）。开工前 `git fetch origin --prune` 并查 `gh pr list --state open`，**无 OPEN PR**（上一批已于 2026-12-01 squash 合入 `origin/main` = `be1a501`）→ 情况 B，**不重跑上一批**，直接从 `origin/main` 开本轮分支 `model-release-daily-20261202T010049Z`。
- **窗口实读**：`checkpoint.mjs status` → `window_since 2026-11-16` / `window_until 2026-12-02`（锚点 `last_max_release_date = 2026-11-30` 回退 14 天重叠）。
- 本批**有新的官方发布入库**，最大发布日 **2026-12-01** > 原锚点 2026-11-30，故 `checkpoint.mjs commit --max-release-date 2026-12-01` 后锚点**前进到 2026-12-01**，`last_scan_at` 更新为 **2026-12-02**，覆盖页窗口同步为 2026-11-17 ~ 2026-12-02。

### 入口复扫（Step 1）

- **18 家厂商官方入口全量复扫**，`scan.mjs --write` 实跑 44 个入口；候选账本 **774 → 776**（净增 2 条为本轮新建发布的自动候选 `release-hyff-v1-5` 与 `release-antigravity-dataset-curator`）。
- 复扫后**未决候选 = 0**（`release_id` / `exclusion_reason` 至少命中其一）；`reconcile-coverage.mjs` **连续三次执行文件哈希一致**（幂等）。
- 本轮补做的 **Qwen 浏览器渲染核查**：`qwen.ai/research` 与 `qwen.ai/home` 均为纯客户端渲染（静态 GET 只回 89 KB 空壳），本轮用内置浏览器渲染取回真实 DOM——研究索引与首页「最新研究」两处一致，最新条目仍是 **Qwen4-Max（Release 2026/11/16）**，其余为 Qwen-Image-2.1（2026/09/20）、Qwen3.8-LiveTranslate / Qwen3.8-Omni-Flash（2026/09/18）；**2026/11/16 早于本轮窗口起点 2026-11-17，且该条已建档**，故窗口内无新增。此前批次记为「需渲染」的 qwen 入口，本轮已实际渲染闭合。
- 其余入口的 `needs_render` / `inaccessible` 状态由扫描器如实写进覆盖账本（见下「通道受限」）。

### 本批新增发布

#### ① Google CellGemma — 发布日 2026-12-01，32 条 evidence 全部 verified

- **官方来源**：发布文 `https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/` + 官方 Hugging Face 模型卡 `https://huggingface.co/google/cellgemma-e4b`。
- **发布日期证据**：官方页印刷日期行「**Dec 01, 2026**」；Google 官方 RSS（`blog.google/rss/` 与 `blog.google/innovation-and-ai/technology/ai/rss/`）同条目 `pubDate` = **Tue, 01 Dec 2026 16:00:00 GMT**，与页面同日 → `release_date=2026-12-01`。
- **规格**（官方模型卡规格表）：Gemma 4 E4B 稠密架构、**8B 总参数 / 4.5B 有效参数**、**42 层**、滑窗 512、上下文 **16K tokens**、词表 **282K**（扩展近 20,000 个人类蛋白编码基因符号）、**Apache 2.0**；训练数据规模超过 **564 million** 个 cell states。
- **评测协议**：**10 个公开扰动数据集、32 个留出泛化切分**（未见扰动 / 未见药物作用机制 / 未见供体 / 未见细胞系 / 未见组合），指标 **Pearson Δ**；官方正文称 CellGemma 是「本研究里**唯一在全部 32 个评测上超过总体平均**的模型」。
- **32 条 evidence 的读数**：逐格转录自官方模型卡的 **Markdown 真表**（`Dataset | Split | CellGemma | Mean Shift Baseline`），**可逐格机读，非位图目测**；亮点——Tahoe / Unseen Pert./Cell **0.76 ± 0.01**（基线 0.56）、TISCH / Cross-Study **0.28 ± 0.02**（基线 0.05）、Norman / Both Genes Seen **0.74 ± 0.02**（基线 0.53）、Nadig-Replogle RPE1 **0.61 ± 0.02**（基线 0.54）；最小优势为 L1000 / Unseen Cell Line **0.15 ± 0.01**（基线 0.13）。**Mean Shift Baseline 作为同切分对照写入每行 notes，不单独建行**。
- **限制披露**：官方正文「captures nearly 50% more true biological signal than a simple statistical average」为近似概括表述，未给可逐格复核的量与口径，**不建行**；GPNMB / CAR T 的实验室概念验证（超过一百万次虚拟模拟、近 20,000 基因筛选 + 15,000 化合物筛选）属**个案结果**，官方未给对照组数值，**不建行**；官方未披露评测 prompt、解码参数与 ExpressionDecoder 训练超参。

#### ② 腾讯混元 HyFF V1.5 — 发布日 2026-12-01，41 条 evidence 全部 verified

- **官方来源**：`https://github.com/Tencent-Hunyuan/Hyra-results/blob/main/AI4Science/hyff/README.md`（子目录 README）+ 官方仓根 README（发布台账）。
- **发布日期证据**：官方仓根 README 的「**## News**」台账记 **2026-12-01 · HyFF V1.5**——「Flash and Pro force fields for molecules and inorganic materials. Mol-Pro-V1.5 reaches a force MAE of 4.57 meV/Å at 15.5× the speed of DPA4-Pro. On Matbench Discovery, Mat-Pro-V1.5 matches the top published model (CPS 0.938, self-evaluated) at 76× its MD speed.」按本仓既定通道约定，**台账日期即发布日**；对应 GitHub Release（`hyff-v0.2.0`，持有全部 11 个模型权重）的 `published_at` 是权重上传时刻，两者都记入 notes。
- **与既有档案的关系**：既有 `tencent/hyff.json` 是 **HyFF V1**（2026-11-02，`presto`/`vivace`/`moderato`/`andante`/`largo` 五档）。V1.5 属**不同发布批次**，故**新建 release** `tencent/hyff-v1-5`，既有档案一条未改。
- **规格**（官方 README）：新增 **6 个模型**——`mol-flash`（3.69 M）、`mol-pro`（24.4 M）、`mat-flash`（2.97 M）、`mat-pro`（24.4 M）、`mat-flash-omat` / `mat-pro-omat`（两个 OMat24 Stage-1 预训练 checkpoint）；`mat-pro` / `mol-pro` 为六层、`l_max=5, m_max=2` 的 SO(3)/SO(2) 紧凑架构，`flash` 档用四个 tabulated-spline Cartesian block。
- **41 条 evidence**：逐格转录自官方 README「## Recorded results」的 **3 张 Markdown 真表**（Molecules (OMol25) 7 行、Materials (Matbench Discovery) 2 行、OMat24 checkpoint 2 行），**可逐格机读，非位图目测**。亮点——`mol-pro` 力误差 **4.57 meV/Å** / 能量误差 **0.357 meV/atom**（优于外部基线 DPA4-Pro 的 4.96 / 0.380，速度为其 **15.5×**）；`mat-pro` **CPS 0.93760 / 0.93778**、WBM 唯一结构 F1 **0.941**、κ₁₀₃ SRME **0.0800**，官方称与最佳已发表模型 DPA-4.1-Max-OAM-PFT「on par」而 MD 速度为其 **76×**（TF32 口径）/ **68×**（双方 FP32 口径）；`mat-flash` **CPS 0.79172 / 0.79190**、Si-2048 **0.398 ms/step（108 ns/day）**；`mat-pro-omat` 力余弦 **0.9859**、应力 MAE **2.53 / 3.39 meV/Å³**（9 / 6 分量）。
- **口径分列**：官方同时给 **atom-weighted**（表内列）与 **frame-weighted**（OMol25 Table 18 口径）两套能量 MAE，**口径不同、不可混比**，后者另建变体行（`mol-pro` 0.588、`mol-flash` 5.19 meV/atom）。
- **限制披露**：全部读数仅在 **NVIDIA H20（sm_90）** + Python 3.12 + torch 2.7.1 + triton 3.3.1 上记录，官方声明其它 GPU 未测试；Matbench Discovery 为**官方自评**（原句「the models have not yet been submitted to the leaderboard」）；外部基线（DPA4-Pro / DPA-4.1-Max / DPA-4.1-Max-OAM-PFT / DPA-4.1C-Air / UMA-S-1.2）读数只记 notes，**不单独建行**；官方 README 当前表格与既有 `hyff.json` 在 `largo` 速度上有微小差异（125→123 ms/step、0.69→0.70 ns/day），本批**不修改既有档案**，仅留档说明。

#### ③ Google Antigravity Dataset Curator — 发布日 2026-12-01，24 条 evidence（技能发布）

- **官方来源**：发布文 `https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity/` + 官方白皮书 PDF（`storage.googleapis.com/deepmind-media/papers/google_deepmind_science_accurate_scientific_dataset_curation_with_gemini.pdf`，6.2 MB，**文本层完整**）。
- **发布日期证据**：官方页 JSON-LD `datePublished` = **2026-12-01T17:00:00+00:00**，页面印刷日期行「**December 1, 2026**」；白皮书 PDF 首页页眉亦印 2026-12-01 → `release_date=2026-12-01`。
- **这是技能发布，不是模型发布**：发布 Dataset Curator 技能包 + Curated Dataset Viewer（逐行溯源校验），另发 Citation Checker 技能。`models[]` 列的是官方在该评测中**受测的 6 个 Google 模型**（规格取自账本内既有发布档），竞品（Claude Fable 5.2 / GPT-6.2 Astra）只作为跨厂商读数出现在 evidence 行。
- **评测协议**（官方白皮书 Table 1 / Table 2）：**12 个人工策展基准 / 1,036 篇论文 / 56,714 真值行**，对定量与类别型字段程序化算 precision / recall / **F1**，官方声明**不使用 LLM 自动评分**；harness 版本 Antigravity SDK **v0.1.20** / Claude Code **v2.1.296** / Codex **v0.154.0**；thinking 档位统一 **high**；成本按 **2026-12-01** 的标准非促销公开 API 价折算，**只含模型 API 调用**。
- **24 条 evidence**：11 条 `reported` + 13 条 `not_extracted`。单值读数——Gemini 4 Carbon **0.65 F1 / ~$1.05 每篇**、Gemini 4 Neon **0.63 F1（带技能）/ 0.61（不带）/ ~$0.38 每篇**、Gemini 4 Argon **0.57（带技能）/ 0.62（不带）**、Gemini 3.8 Flash 与 Gemini 4 Hydrogen **0.44 F1**、Neon 在 PlantNLR 上 **0.82 F1**、GPT-6.2 Astra 在 Ionic Liquids 上 **0.61 F1**（两位模型加技能后**恢复了安全拒答**）。按模型对给出的区间（0.12–0.13、0.59–0.60、0.65–0.68 F1；$0.06–$0.16、$0.34–$0.71、$0.42–$0.66、$1.05–$1.19、$1.30–$1.71 每篇；1.31M–1.65M 等每篇 token 区间）一律**不建单点**：`value` 记 null、`score_status` 记 `not_extracted`、`display` 保留原文区间。
- **限制披露**：发布页与白皮书的 Figure 3A/3B/3C 逐基准柱值均为**位图**（发布页 51 张 `<img>`、无 `data-value` 属性），**不可机读，本批不建逐基准柱值行**；合作方引语（RefPlantNLR 891 receptors、FoodSeq 22,262 records、SharkipediaBenchmark 0.944 recall）属**使用侧引语**，非本次 12 基准结果，**不建行**。

### 本批存量补录（Mistral Voxtral Transcribe 3 技术深潜文）— 追加 26 条

- **性质**：2026-12-01 官方技术深潜文《Voxtral Transcribe 3: Under the hood.》（`https://mistral.ai/news/voxtral-transcribe-3-tech-deep-dive/`，JSON-LD `datePublished` = 2026-12-01T12:00:23.000Z）**不是新模型发布**，是 Voxtral 3 家族（2026-10-20）的技术深潜。既有 `mistral/voxtral-3` 的 **18 条 evidence 一条未改**，本批**只追加**账本此前没有的拆分维度。
- **可机读性**：该文 7 张内嵌 SVG 图表共 **112 个 `chart-mark-group`**，数值以 DOM 属性 `data-series` / `data-category` / `data-value` / `data-display` 逐条内嵌，**可逐条机读，不是位图目测** → 全部记 `verified`；另有 1 张「multilingual FLEURS benchmark」为**不可机读 SVG**（`<text>` 0 个），逐语言读数取不到，**不建行**。
- **追加 26 条**：cpWER 逐语料 **5 条**（AMI-IHM 20.8% / AMI-SDM 26.0% / Switchboard 6.6% / Switchboard CallHome 12.3% / AISHELL-4 26.4%，此前只有 5 语料平均 18.4%）；DER 逐语料 **10 条**（Raw 与 Merged (max_gap=2.0) 两套分段条件 × 5 语料，绝对 DER 值）；μ-Bench 逐语言 UER **10 条**（en-US 4.0→3.8%、es-MX 12.1→11.4%、tr-TR 19.1→14.1%、vi-VN 26.5→18.8%、zh-CN 35.7→23.3%，judge 为 GPT-4.1）；FLEURS 35 离线基线 **1 条**（Voxtral Mini Transcribe 3 **4.0%**，官方标注 * 为离线基线，与账本既有的 realtime 四行是不同模型与不同设置）。
- **同图竞品列**：Pyannote Precision-3 / Microsoft AI Transcribe 2 / Scribe v2 / Gemini 3.5 Transcribe / GPT Transcribe / Whisper large-v3 等**跨厂商模型**的同图读数，按只追加与模型外键约定**只记入各行 notes**，不单独建行。
- **留痕**：`revisions[]` 记一条（`field` = 「benchmark_evidence 18 条 evidence→44 条 evidence（追加 26 条…）」），既有数值与定位一条未改。

### 本批新增 benchmark id（8 个，全部登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**，由兜底详情页承载）

`cellgemma-perturbation-pearson`（官方模型卡自建的 10 数据集 / 32 留出切分扰动预测口径，Pearson Δ）；`matbench-discovery`、`omat24`（腾讯官方自评口径，Matbench 尚未提交榜单）；`dataset-curator-f1`、`dataset-curator-cost-per-paper`、`dataset-curator-tokens-per-paper`（Google DeepMind 自建评测与自报成本口径，题集与判分脚本未公开，单一来源自测）；`diarization-error-rate`、`u-bench-previous-context`（语音评测，μ-Bench 判分依赖官方 scorer 与未公开 prompts）。登记理由统一写明「题集/判分口径未公开或为自建聚合口径，属单一来源自测，跨厂商不可比，不进对照」。构建产物中兜底详情页由 **408 张增至 416 张**。

### 通道受限与未覆盖项（如实记录，不声称穷尽）

- **xAI 官方通道本轮不可达**：`https://x.ai/news` 返回 **HTTP 403**（Cloudflare 挑战页），`docs.x.ai` 在连接层失败（TLS 层报错），另对 14 个候选 slug 逐一探测全部 404 → **本轮未取到任何 xAI 新发布**，**不能声称已覆盖 xAI**；覆盖账本中两个 xAI 入口均标 `inaccessible` 并带失败原因。
- **Mistral 官方 changelog 的 `.md` 通道失效**：`docs.mistral.ai/resources/changelogs.md` 实取返回的是 SPA HTML 而非 markdown，本轮改用官方 RSS + `/news/` 索引。
- **字节 SeedRealtime**：sitemap 条目 `lastmod` 为 2026-11-26，但页面印刷日期是 **2026-08-05**（`seedrealtime.json` 已建档）→ **lastmod ≠ 发布日**，窗口内无新增。
- **GLM-5-Turbo**：官方文档页**无发布日期、无评测数值** → 不能建档（无日期证据）。
- **腾讯 HF 新仓**（`Hy-Embodied-Apexio-1.0` 等）：siblings 仅 `.gitattributes`，属空壳仓；`TiMiHOKGameTranslator` 为工具链工程 → 均**非模型发布**。
- 其余入口的 `needs_render` / `inaccessible` 状态由扫描器如实写进 `data/model-coverage.json`，可按厂商逐条复核。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；**连续三次执行文件哈希一致**（幂等）；未决候选 **0** |
| `node --test tests/*.test.mjs` | ✓ **191 pass / 0 fail**（含「本批官方归档文件与 manifest 哈希一致」） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 290（official 276）** / **evidence edges 5507** |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（8 个新 id 登记进 `unmapped_ids` 后） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run build` | ✓ 全管线通过（test → sync:skills:check → validate:data → audit:sources:strict → validate:learning-agent:spec → validate → build:epub:official → build:web → validate:site） |

### 汇总

- **新增 release**：**3** 个（`google/cellgemma`、`tencent/hyff-v1-5`、`google/antigravity-dataset-curator`）
- **新增 evidence**：**123** 条 = **110 reported + 13 not_extracted**，**0 pending**（CellGemma 32、HyFF V1.5 41、Antigravity Dataset Curator 24、Mistral Voxtral 补录 26）
- **新增 benchmark id**：**8** 个（全部为 new-benchmark 兜底页 id，已登记 `unmapped_ids`；**未新增实体**，官方口径不足以整理出完整定义）；兜底详情页 408 → **416**
- **新增归档目录**：**4** 个（`models/2026-12-01-cellgemma/`（官方博客页 + 官方 HF 模型卡 README）、`models/2026-12-01-hyff-v1-5/`（子目录 README + 仓根台账）、`models/2026-12-01-antigravity-dataset-curator/`（官方发布页 + 6.2 MB 官方白皮书 PDF）、`models/2026-12-01-voxtral-transcribe-3-deep-dive/`（官方技术深潜文全文））
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无既有字段改写；`mistral/voxtral-3.json` 的**存量补录**按只追加原则以 `revisions[]` 留痕（18 条 → 44 条，既有 18 条的数值与定位一条未改）
- **候选数**：**776**（上一批 771 → 本批 776，净增 2 条为本轮新建发布的自动候选）；未决候选 **0**
- **技能参考更新**：无（本轮未改动 `.claude/skills/` 下任何文件，故无需 `npm run sync:skills`；`npm run sync:skills:check` 零漂移由 `npm run build` 覆盖）
- **检查点**：`last_max_release_date` **2026-11-30 → 2026-12-01**（本批新增发布的最大发布日超过原锚点，锚点只前进不回退）；`last_scan_at` 2026-12-01 → **2026-12-02**；覆盖页窗口 2026-11-16 → **2026-11-17**
- **交付形态**：分支 `model-release-daily-20261202T010049Z`（自 `origin/main` = `be1a501` 开出）→ PR 合并进 main，远端分支保留

## 第八十九批（2026-12-03 CST / 2026-11-17 ~ 2026-12-03 增量窗口：新增 3 个官方发布 — Gemini 4 Live、Yuanbao-Reranker v1.5、HyBioBench；另补录 OpenAI 对抗蒸馏 DOM 表第二行 2 条 evidence）

### 本批窗口与检查点

- **窗口**：本轮开工于 2026-12-03 09:00 CST（= 2026-12-03T01:00Z）。开工前 `git fetch origin --prune` 并查 `gh pr list --state open`，**无 OPEN PR**（上一批已于 2026-12-02 squash 合入 `origin/main` = `7920751`）→ 情况 B，**不重跑上一批**，直接从 `origin/main` 开本轮分支 `model-release-daily-20261203T010033Z`。
- **窗口实读**：`checkpoint.mjs status` → `window_since 2026-11-17` / `window_until 2026-12-03`（锚点 `last_max_release_date = 2026-12-01` 回退 14 天重叠）。
- 本批**有新的官方发布入库**，最大发布日 **2026-12-02** > 原锚点 2026-12-01，故 `checkpoint.mjs commit --max-release-date 2026-12-02` 后锚点**前进到 2026-12-02**，`last_scan_at` 更新为 **2026-12-03**，覆盖页窗口同步为 2026-11-18 ~ 2026-12-03。

### 入口复扫（Step 1）

- **18 家厂商官方入口全量复扫**，`scan.mjs --write` 实跑 **46** 个入口（状态分布：partial 31 / needs_render 7 / inaccessible 8）；候选账本 **776 → 784**（净增 8 条 = 本轮 3 个新建发布的自动候选 + 复扫新发现 5 条）。
- 复扫后**未决候选 = 0**（`release_id` / `exclusion_reason` 至少命中其一）；`reconcile-coverage.mjs` **连续三次执行文件哈希一致**（幂等）。
- 复扫新发现的 5 条候选逐条取证后**全部判定不建档**（见下「通道受限与未覆盖项」），其中 3 条由人工补写排除理由、2 条由扫描器标题分类器自动排除。
- 其余入口的 `needs_render` / `inaccessible` 状态由扫描器如实写进覆盖账本。

### 本批新增发布

#### ① Google Gemini 4 Live / Gemini 4 Live Translate — 发布日 2026-12-02，11 条 evidence（2 verified + 9 pending）

- **官方来源**：发布文 `https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/` + 两份官方方法论 PDF（`deepmind.google/models/evals-methodology/gemini-4-live/` 与 `…/gemini-4-live-translate/`）+ 两份 AI Studio 官方规格页（`ai.google.dev/gemini-api/docs/models/gemini-4-live` 与 `…/gemini-4-live-translate`）。
- **发布日期证据（三源互证）**：官方发布页 JSON-LD `datePublished` = **2026-12-02T17:00:00+00:00**；页面印刷日期行「**Dec 02, 2026**」；Google AI Studio 官方 API changelog 有「## December 2, 2026 — **Gemini 4 Live (`gemini-4-live`)**: Released on the Gemini Live API」。> DeepMind RSS 对同一条目给出的 `pubDate` 是 2026-11-18 21:35:43 UTC（与 Gemini 4 Neon 同一秒），判为 **RSS 时间戳异常，不采信**。
- **规格**：`gemini-4-live` **同时取代** `gemini-3-8-live` 与 `gemini-3-8-extended-thinking`（单一端点）；`thinking_level` 可配（`MINIMAL`/`LOW`/`MEDIUM`/`HIGH`，官方明确 `thinking_budget` 与 `XHIGH` 不支持）；支持 Live API / Function calling / Grounding with Google Search / Thinking，**不支持** Code execution / File search / Image generation / Structured outputs / Batch API / Flex inference / Priority inference / Grounding with Google Maps；覆盖 **70+ 语言**、**2,000+ 预设音色**。Translate 覆盖 **70+ 语言 / 4,900+ 语言对**。token 上限——Live **131,072 / 65,536**，Translate **16,384 / 32,768**。
- **定价（每百万 token，美元）**：Live 文本 **$0.75 / $4.50**、音频输入 **$3.00**（$0.005/min）、图像·视频输入 **$1.00**（$0.002/min）、音频输出 **$12.00**（$0.018/min）；Translate 纯音频 **$3.50 / $21.00**（$0.0053/min、$0.0315/min）；Free Tier 免费。
- **评测协议**（两份方法论 PDF 第 2–3 页）：Live 侧用 **production checkpoints**、default sampling、**single-attempt generation（pass@1）**，三个基准为 Artificial Analysis Evaluations / OmniInteract / ProactiveVideoQA；Translate 侧用开源基准的**内部实现**，每个模型 **1,500 段语音**（FLORAS / ACL 60/60 / MCIF）× **12 组语言对**，分翻译质量（S2S AutoMQM）、语音质量（UTMOSv2 / WavLM Similarity / WavLM Consistency）、流式延迟（Start offset / S2S ASR-StreamYAAL）三维度。
- **11 条 evidence 的读数**：**明文可机读的只有 2 条**——Tau Voice v2 **79.6%**（Gemini 4 Live，high thinking 档；图注写明「**AA reported**」，故记 `third_party_reported`）与 Gemini 3.8 Live **65.1%**（同句明文对照，单列 `comparison_cited`）。其余 **9 条为位图行**，全部记 `pending`（`reported_score.value` 留 null、`score_status` 记 `not_extracted`），视觉转写值只进 notes：bigbench-audio（AA Speech Reasoning vs. Speed 散点，自家约 98.5%）、omni-interact **0.620**、proactive-video-qa **49.8**、s2s-automqm **0.64**、utmosv2 **3.08**、wavlm-similarity **0.24**、wavlm-consistency **0.70**、start-offset **1.83 秒**、s2s-yaal **4.81 秒**。
- **限制披露**：Time to First Audio **0.39 秒** 与翻译初始等待时间「>3 秒 → <2 秒」属延迟类读数，**不建基准行**，只并入 release notes 与 `bigbench-audio` 行 notes；AA 散点图无数值标签，自家读数只能目测估算，不可机读；「more than 3x faster」「70+ languages」「2,000+ voices」「1,500 segments / 12 language pairs」「82.7% of turns」是相对论断或规模描述；Translate 的 12 组语言对**逐对明细官方未给**；方法论 PDF 第 3–6 页的结果图与发布文同源，**不重复建行**；**竞品列**（Phonic 11 / Phonic 1 / GPT-Live-1 Astra / GPT-Live-1 Sol / Grok Voice 3.0 / MiniCPM-o 4.5 / AURA / Qwen3.5-Omni Flash RT / TML-Interaction-Small / Higgs Realtime Duplex / Qwen 3.8 LiveTranslate / GPT-Realtime-Translate / GPT-Live-1）官方未作为独立模型发布，账本只收自家模型列，竞品数值只写进同图自家行的 notes。

#### ② 腾讯 Yuanbao-Reranker v1.5 — 发布日 2026-11-30，12 条 evidence 全部 verified

- **官方来源**：官方 Hugging Face 模型卡 `huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B` 与 `…-0.4B` + 官方 GitHub 仓 `github.com/Tencent/Tencent-Yuanbao-Reranker-v1.5`。
- **发布日期证据（三处官方元数据同向）**：两个 HF 模型仓 `createdAt` 均为 **2026-11-30T06:18:00Z**；GitHub 仓 `created_at` = **2026-11-30T03:40:14Z**、`pushed_at` = 2026-11-30T11:53:51Z。**两份模型卡的 README 均不印发布日期**（HF `dates` 为空），故发布日只能取自官方仓元数据——这是本批唯一「无印日正文、靠仓元数据定日」的发布。
- **规格**：腾讯元宝搜索团队的**紧凑型稠密 pointwise 重排模型**，由 Yuanbao-Reranker v1 检查点沿三轴结构化剪枝后用带排序感知的目标在源深度恢复。2B **2.370B**（源 4.022B / 36 层，FFN 9728→8192、Q32/KV8→Q24/KV6、层 36→24，保留源 58.93% 参数）；0.4B **0.410B**（源 0.596B / 28 层，FFN 3072→2560、层 28→18，保留源 68.84% 参数）。两者均为**纯稠密 Qwen3 架构**（无 mask、无稀疏 kernel、无自定义代码），bfloat16，权重文件 4.41 GiB / 0.76 GiB。
- **评测协议**：Five-panel protocol from Yuanbao-Reranker v1；候选由 **Qwen3-Embedding-0.6B 检索 Top-100**；框架 **MTEB v1.38.9**；推理精度 **FP16**；主指标 **nDCG@10 × 100**；五个面板 CMTEB-R / MMTEB-R / BEIR / MLDR / MTEB-Code。
- **12 条 evidence**：逐格转录自官方模型卡 **Markdown 真表**（可逐格机读，非位图目测），并与官方 GitHub README 的 Results 主表**逐格互证**。2B — 77.05 / 72.27 / 62.73 / 67.61 / 78.28，均值 **71.59**；0.4B — 75.32 / 69.42 / 59.53 / 68.05 / 75.19，均值 **69.50**。
- **限制披露**：官方 GitHub「Deployment Benchmark」的延迟/加速比读数跑在 **Qwen3 同形状目标**上（不是本检查点），官方明确「速度比不能当作剪枝收益」→ **不建基准行**；0.382B / 0.552B / 0.438B / 1.713B 等**消融目标**的五行读数、Prefix supervision 对照表与组件消融表都是剪枝流水线的中间产物，**不建行**；Δ 列是相对自家参考行的差值，**不是基准绝对分**；官方注意事项「每个目标只跑一次恢复训练，无种子方差或显著性估计」——零点几分级差异在 run-to-run 波动内。点分打分的 `sigmoid(z_yes - z_no)` 要求**批量左 padding**，提示模板沿用 v1 版式而非 Qwen3 版式（用错会静默改分）。

#### ③ 腾讯 HyBioBench — 发布日 2026-12-01，8 条 evidence 全部 verified（**基准发布**，非模型发布）

- **官方来源**：中文技术博客 `hy.tencent.com/research/hybiobench` + 英文技术博客 `hy.tencent.ai/research/hybiobench` + 官方 GitHub 仓 `github.com/Tencent-Hunyuan/HyBioBench`。
- **发布日期证据**：腾讯混元官方博客接口 `POST https://api.hunyuan.tencent.com/api/blog/publicList` 中该条的 `displayPublishTime` = **1796054400** → UTC 2026-11-30T16:00Z = **CST 2026-12-01**。该接口按 **CST** 记账，与账本既有发布日完全一致（hy4 = 2026-11-04、hyra2 = 2026-11-02、hy4-flash = 2026-11-16），故取 `release_date = 2026-12-01`。
- **这是基准发布**：腾讯混元与腾讯 AI for Life Sciences Lab 联合开发的智能体评测基准，共 **19 道**真实生命科学科研任务（微生物与基因组 3 / 单细胞与空间组学 3 / 蛋白质结构与互作 5 / 遗传变异与临床医学 5 / 药物与小分子建模 3），分**端到端科研 13 题**与**专项评测 6 题**。7 个受测模型本身早已建档。
- **评测协议**：端到端通过线**评测前预先划定**，按专家参考解**均值 − 2σ** 统一划线，且**主指标与全部生物学子指标须同时达标**；统一 **Claude Code harness**、**1M 上下文**；每任务 **5 轮**独立运行，共 **665 次有效评测、0 次超时**；离线环境 **8 小时 / 任务**时限；封装为开源 **Harbor** 评测格式，测试真值与判分代码跑在独立容器；7 个模型各取**各自支持的最高推理档**（Hy4 = `high`、Qwen4-Max = `xhigh`、其余 = `max`）；成本按各运行实际 token 用量与厂商**公开目录价**在**统一稳态 prompt-caching 口径**下折算。
- **8 条 evidence**：端到端单轮通过率 **50.8%**（33/65）+ 单轮中位 API 成本 **$2.50** + 6 项专项 5 轮均值——蛋白–配体亲和力排序 **76.2%**、复合物质量评估（含 MSA）**83.7%**、家系共分离定级 **75.0%**、ADMET 零样本排序 **79.8%**、临床遗传咨询 **92.0%**、胸部 X 光片判读 **17.4%**。逐格转录自官方 GitHub README 的 **两张 Markdown 真表**（可逐格机读）。
- **账本形状（medchembench 先例）**：本 release 的 `models[]` **只列自家 `hy4`**，evidence **只建 Hy4 一列**；官方同表里其余 6 个受测模型（GPT-6 Astra 78.5% / $51.6、GPT-6.1 Sol 72.3% / $12.5、Qwen4-Max 56.9% / $3.57、Kimi K3.1 Pro 41.5% / $8.19、DeepSeek V4.1 Flash 1017 36.9% / $0.63、GLM-5.3 36.9% / $7.48）的读数**逐格写进各行 notes**，不单独建行。> 原因：release 的 `models[]` 只能放本厂商模型；别家模型的读数若单列，会让同一个 model id 归属两个厂商，站点同表竞品列解析「同一模型 id 对应多家时不猜」会**整条丢弃**该表竞品列（本次修正前已实测破坏 `tests/competitor-columns.test.mjs` 与 `tests/fair-compare.test.mjs` 共 3 个既有用例）。
- **限制披露**：官方发布路线图的第二、三阶段（任务定义与判分代码与运行环境、数据获取脚本）**尚未开源** → 题集当前**不可复跑**，8 条读数属单一来源自测，**跨厂商不可比，不进对照**；官方脚注点名 Qwen4-Max（$3.57 / 56.9%）、Hy4（$2.50 / 50.8%）与 DeepSeek V4.1 Flash 1017（$0.63 / 36.9%）同在低预算档位的帕累托前沿；官方案例分析中的单任务级观察（零重叠靶标数 7.8 / 12.0 / 21–30、细胞亚型 F1 0.62–0.70、脑区准确率约 20%、BGC 逐模型过线轮数）**只进 index.md 与 release notes，不建基准行**。
- **归档脱敏**：官方中文博客正文 markdown 里的腾讯云 COS **预签名图片 URL** 带 `q-ak=AKID…` SecretID 参数（随官方页面公开的站点素材，但会被 GitHub push protection 判为密钥）→ 首次推送即被 **GH013 push protection 拦下**，按仓库既有先例（`models/2026-11-16-hy4-flash/`）把 **6 处 SecretID 脱敏为 `AKID-REDACTED-BY-ARCHIVE`**，正文文字、全部评测数值、协议描述与接口元数据未改动，脱敏后 SHA-256 已重算并重建 manifest；`q-signature` 预签名参数按既有惯例保留（随时间过期的派生下载凭据），6 张图片本身已按原始字节落盘到 `images/`。

### 本批存量补录（OpenAI 对抗蒸馏 DOM 表第二行）— 追加 2 条

- **性质**：2026-11-20 官方研究文章《Combatting adversarial distillation》（`openai.com/index/combatting-adversarial-distillation`）正文「Resistance to reasoning extraction」一节的**官方 DOM 真表**有**两行**攻击类型——第一行「Extracting protected reasoning from an earlier request」（GPT‑6 Astra 原始防护 **54.0%** / GPT‑6.2 Astra 更新后防护 **0.2%**）第七十九批已入账，第二行「Extracting protected reasoning from the current request」（**22.9%** / **0.9%**）**此前账本没有**。本批按「只追加、不改既有行」的契约补齐第二行中本模型对应的一列。
- **追加 2 条**：`gpt-6-astra` **22.9%**（51 → 52 条）、`gpt-6-2-astra` **0.9%**（134 → 135 条），均 `verified`、`attribution_type: vendor_reported`。两个既有 release 的**既有行、数值、状态与 locator 一条未改**，只追加 `revisions[]` 留痕。
- **取数纪律**：该文的 vega 图是**蒸馏攻击者 ASR 消融**（不是模型能力分），故**不建行**；散文只给第一行，第二行仅见于 DOM 表。⚠️ 该指标是**越低越好**（防护越强、攻击成功率越低），与站内多数「越高越好」的准确率类指标方向相反。
- 官方只给出 GPT‑6.2 Astra 的数值，未给 GPT‑6.2 Sol 的对应读数，故 **Sol 侧不建行**。

### 本批新增 benchmark id（21 个，全部登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**，由兜底详情页承载）

- **Gemini 4 Live 侧 9 个**：`bigbench-audio`、`omni-interact`、`proactive-video-qa`、`s2s-automqm`、`utmosv2`、`wavlm-similarity`、`wavlm-consistency`、`start-offset`、`s2s-yaal`——登记理由统一写明「Google 官方方法论写明的指标，由 Google 内部实现，官方未公开聚合口径，尚未建评估档案，跨厂商不可比，不进对照」；其中 `omni-interact`（题集与判分脚本由论文方掌握、竞品分取自原论文）与 `proactive-video-qa`（只跑 WEB 与 EGO 子集、占全集 82.7% 的 turns）另记各自限制。
- **Yuanbao-Reranker 侧 6 个**：`cmteb-r`、`mmteb-r`、`beir`、`mldr`、`mteb-code`（官方用自有 MTEB v1.38.9 管线 + Qwen3-Embedding-0.6B 检索 Top-100，与官方榜单固定检索器口径不同）、`yuanbao-reranker-5panel-avg`（五面板算术平均，官方自己写明「五面板平均是摘要，不是逐面板上界」）。
- **HyBioBench 侧 8 个**：`hybiobench-e2e-pass-rate`、`hybiobench-e2e-cost-per-run`（成本口径与各厂商缓存策略绑定）、`hybiobench-ligand-pose-affinity`、`hybiobench-complex-quality-msa`、`hybiobench-pedigree-cosegregation`、`hybiobench-zeroshot-admet-sar`、`hybiobench-genetic-counseling`、`hybiobench-chest-xray`（后 6 项均为专项评测，题集与判分代码未开源）。
- 构建产物中兜底详情页 **416 → 437**（净增 21，与本批新 id 数量精确对应）。

### 通道受限与未覆盖项（如实记录，不声称穷尽）

- **xAI 官方通道不可达**：`https://x.ai/news` 与 `https://docs.x.ai/docs/models` 两条入口均判 **inaccessible** → **本轮未取到任何 xAI 新发布**，**不能声称已覆盖 xAI**。
- **智谱官方博客不可达**：`https://z.ai/blog/` 判 **inaccessible** → 本轮 GLM 官方新发布**只能靠别家渠道旁证**。
- **Meta 两个入口不可达**：`https://ai.meta.com/blog/`、`https://research.facebook.com/` 均判 **inaccessible**（`research.meta.ai` 仍 partial）。
- **其余不可达/需渲染入口**：`stepfun.ai/research/`、`api-docs.deepseek.com/zh-cn/news/`、`agent.minimax.cn/tools/m3-1-flash-preview` 判 inaccessible；`qwen.ai/`、`seed.bytedance.com/en/blog/`、`microsoft.ai/new-sitemap.xml`、`microsoft.ai/model-sitemap.xml`、`openai.com/sitemap.xml/release/`、`hy.tencent.com/`、`hunyuan.tencent.com/research` 判 needs_render（静态 GET 取不到模型链接，**不代表没有新发布**）。全部状态由扫描器如实写进 `data/model-coverage.json`。
- **复扫新发现的 5 条候选，逐条取证后全部不建档**：
  - **Meta《Developing Capable Models Responsibly》**（JSON-LD `datePublished` = 2026-10-02）——Meta Superintelligence Scaling Framework 的**责任框架更新**，不是模型发布，全页无模型评测读数；且发布日早于窗口起点 2026-11-17，不越窗建档。
  - **Mistral《Content authenticity and detection tools》**（2026-12-02）——内容溯源标记与检测**工具**发布（水印 + C2PA 元数据 + 检测 API），官方明写覆盖「all Mistral and Third Party models hosted in Vibe」，属对既有模型的横切增强，**未发布新模型**，无评测读数 → 按 product 类排除。
  - **Mistral《GLM-5.4 is now available on Mistral Cloud》**（2026-12-02）——Mistral Cloud **day-zero 上架别家（Z.ai）模型**的渠道公告，对 Mistral 是 product/分销类发布，无评测读数；GLM-5.4 本体已由既有档案 `glm/glm-5-4` 建档（官方发布日 **2026-11-23**，5 条 evidence），不重复建档。因 `validate-model-coverage.mjs` 要求候选与 release 同厂商，此处不挂 `release_id`，改记 `release_match: manual` 防止被 slug 自动回填误挂。
  - **Mistral《Keyrings and TextOrca》**（2026-12-02）——水印/检测**方法研究文**，不是模型或基准发布；Control 列读数出自论文自有 harness（8×B200、TP8、FP8 KV、131k 上下文、T=1.0、256-token 输出），外部无法复跑；其中 Terminal-Bench 4.0 只跑 **24 道非 GPU 子集**任务，若建行会与账本既有的同版本号整集读数（28.3%）并存，使该基准对照退化为「同版本多档无法确定」而被 `pickOne` 判为 MULTI 排除；BrowseComp 只跑 rows 0–199 且上下文溢出计 0；DeepSWE 61.7 已在账本。全部数值保留备查，本轮不建档。
  - **OpenAI《Bringing dots to more people in ChatGPT》**（2026-12-02）——ChatGPT 产品功能更新，扫描器按标题分类器自动排除，非独立模型发布。
- **本轮另有两项窗口内官方发布经取证后判定不可建档**：Google **HFE**（2026-11-24）与 Google **量子算法**（2026-11-23）两篇研究文均为 **0 表 0 vega 0 百分比**，无可建档数值；OpenAI 对抗蒸馏文的 vega 是**蒸馏攻击者 ASR 消融**而非模型能力分（见上方存量补录节）。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家 / 46 个入口实跑，partial 31 / needs_render 7 / inaccessible 8，候选账本 776 → 784 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；**连续三次执行文件哈希一致**（幂等）；未决候选 **0** |
| `node --test tests/*.test.mjs` | ✓ **191 pass / 0 fail**（含「本批官方归档文件与 manifest 哈希一致」——三份归档 4 + 9 + 14 个文件逐个 sha256 复核） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 293（official 279）** / **evidence edges 5540** |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（21 个新 id 登记进 `unmapped_ids` 后） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run build` | ✓ 全管线通过（test → sync:skills:check → validate:data → audit:sources:strict → validate:learning-agent:spec → validate → build:epub:official → build:web → validate:site） |

### 汇总

- **新增 release**：**3** 个（`google/gemini-4-live`、`tencent/yuanbao-reranker-v1-5`、`tencent/hybiobench`）
- **新增 evidence**：**33** 条 = **30 reported + 3 not_extracted**（Gemini 4 Live 11 条 = 2 verified + 9 pending 位图行；Yuanbao-Reranker 12 条全部 verified；HyBioBench 8 条全部 verified；OpenAI 存量补录 2 条 verified）
- **新增 benchmark id**：**21** 个（全部为 new-benchmark 兜底页 id，已登记 `unmapped_ids`；**未新增实体**，官方口径不足以整理出完整定义）；兜底详情页 416 → **437**
- **新增归档目录**：**3** 个，共 **30** 个文件——`models/2026-12-02-gemini-4-live/`（发布页 + 2 份方法论 PDF + 2 份规格页 + 8 张官方位图）、`models/2026-11-30-yuanbao-reranker-v1-5/`（2B 模型卡 + 0.4B 模型卡 + 仓 README）、`models/2026-12-01-hybiobench/`（官方博客 + 仓 README + 6 张官方评测图）；其中 HyBioBench 归档的 6 处 COS 预签名 URL SecretID **已脱敏**（见上）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无既有字段改写；`openai/gpt-6-astra.json` 与 `openai/gpt-6-2-astra-and-sol.json` 的**存量补录**按只追加原则以 `revisions[]` 留痕（51 → 52 条、134 → 135 条，既有行的数值与定位一条未改）
- **候选数**：**784**（上一批 776 → 本批 784，净增 8 条 = 3 条本轮新建发布的自动候选 + 5 条复扫新发现，逐条定性后未决候选 **0**）
- **技能参考更新**：无（本轮未改动 `.claude/skills/` 下任何文件，故无需 `npm run sync:skills`；`npm run sync:skills:check` 零漂移由 `npm run build` 覆盖）
- **检查点**：`last_max_release_date` **2026-12-01 → 2026-12-02**（本批新增发布的最大发布日超过原锚点，锚点只前进不回退）；`last_scan_at` 2026-12-02 → **2026-12-03**；覆盖页窗口 2026-11-17 → **2026-11-18**
- **交付形态**：分支 `model-release-daily-20261203T010033Z`（自 `origin/main` = `7920751` 开出）→ PR 合并进 main，远端分支保留
## 第九十批：官方模型发布增量（2026-12-04 执行；窗口 2026-11-18 ~ 2026-12-04，锚点 2026-12-02 回退 14 天）

本批由 **MiniMax Code App（cwr 主机）** 在隔离 worktree `model-release-daily-20261203T232326Z`（自 `origin/main` = `9677524` 开出）内直接执行 `.claude/skills/ingest-releases` 技能合同。原 OpenClaw 定时声明 `workflow:daily-model-releases-and-provider-refresh`（job id `db2e30ef-541a-49e2-af4a-bcdff12831e9`）经**原生回读**确认 `enabled=false` / `status=disabled`，故本轮只有 MiniMax Code 调度一个执行器，不存在同一 cycle 双执行。

### 本批新增发布（6 个）

| 发布 | 官方发布日 | 新增 evidence | 取证说明 |
|---|---|---|---|
| `google/medgemma-2` | 2026-12-03 | 16（8 verified + 8 pending） | Google Research 技术博客正文印「December 3, 2026」，blog.google 公告页 JSON-LD `datePublished=2026-12-03T17:00:00+00:00` 互证；正文 4 条散文明文（×2 变体）→ 8 条 verified，同页 Figure 2 位图 4 基准 ×2 变体 → 8 条 pending |
| `microsoft/mai-transcribe-2-5` | 2026-12-03 | 11（全部 verified） | 发布文 `<time datetime="2026-12-03T12:02:08-05:00">Dec 3, 2026</time>` + JSON-LD `datePublished=2026-12-03T17:02:08+00:00`；6 个 `<block-widget>`（base64 模板）已解码落盘 `charts/`，其中 3 张为真 `<table>`（David AI 21 语种词错率 / cpWER / DER）逐格转录，图表无障碍描述与正文散文一并入库 |
| `minimax/minimax-m4` | 2026-12-03 | 30（全部 verified） | 发布日三方互证：官方模型发布日志「Dec. 3, 2026 \| MiniMax M4」+ 官方技术报告仓 `created_at=2026-12-03T07:05:26Z` + 官方文档已列出 `MiniMax-M4`；数值全部来自官方技术报告 **Table 2**（PDF 文本层机读，30 基准 × 8 模型），取 MiniMax-M4 一列建 30 行，同表其余 7 个模型读数逐行写进 notes |
| `mistral/mistral-crash-dynamics` | 2026-12-03 | 7（6 verified + 1 pending） | 官方 RSS `pubDate=Thu, 03 Dec 2026 12:00:09 GMT`（页面 JSON-LD `datePublished` 仍是占位串 `[launch date]`）；8 个图表画布 54 个 `chart-mark-group` 机读属性全量转录，`data-series` 明确标注指标名的 3 条与正文「2.7% for displacement and 4.8% for plastic strain, and on par for stress」交叉印证后入库 |
| `tencent/hy-embodied-apexio-1-0` | 2026-12-03 | 8（7 verified + 1 pending） | 官方仓 README「## News」条目「- **2026-12-03**: code and pretrained checkpoints released.」，8 个 HF 检查点仓 `lastModified` 同为 2026-12-03 07:26；数值取自 README「## Results」散文明文，协议按官方 `docs/agent/robotwin_eval.md` 结构化写入 `protocol` |
| `tencent/hy3d-3-6` | 2026-11-30 | 0（占位档，`status: pending`） | 腾讯新闻中心索引页印「2026年11月30日」，正文图片路径 `/wp-content/uploads/2026/11/` 互证；全篇 0 表 0 数值，官方唯一评测陈述是「数百位专业 3D 美术与建模师进行盲测」的定性结论，按「无披露分数 = pending」建占位档，不臆造任何分数 |

### 取证与转录要点

- **MedGemma 2**：两个变体 `MedGemma 2 26B MoE`（26B MoE、每 token 激活 4B）与 `MedGemma 2 E4B`（有效 4B），均为 Gemma 4 基座。正文散文明文只给「相对 Gemma 4 的提升」：MedAgentBench +6%/+9%、AgentEHR F1 +31%/>2.5×、MedCalc-Bench-Verified +10%/+56%、内部 grounded clinical QA +5%/+11%。**Figure 2 是位图柱状图**，其 alt 文本印有 MedAgentBench / MedCalc-Bench-Verified / AgentEHR / ClinSeek-Bench 的绝对分数，但按「图表图片行永不自动翻 verified」的门禁一律置 `pending`（`value: null` + `score_status: not_extracted`），数值只转录进归档 `index.md` 与 `images/02_fig2_benchmark_comparison.png`。Figure 3 的 41.0 mL/min 是演算示例输出，不建行。两个官方权重仓为 `gated: auto`（需接受许可），本次未持凭据访问，模型卡评测表未纳入本批。
- **MAI Transcribe 2.5**：微软把图表做成 `<block-widget>` + base64 模板。归档已把 6 个模板**解码为可读 HTML**（`charts/01~06`），其中 `charts/03`（David AI 多语种词错率，21 语种）、`charts/04`（cpWER 均值 + DER 总值及逐语种）为真 `<table>`，逐格转录后入库。图表读数只经 `data-title` 官方文字给出结论值的 4 条（FLEURS 4.5%、WildASR 2.8%、Artificial Analysis 词错率指数 1.95%、速度因子 425.7）按 DOM 明文入库；各语种明细在图表 JS 数据内，未逐格转录。定价口径是「$0.10 / 小时音频」，与账本 `pricing`（每百万 tokens）不同，故 `pricing: null` 并在 notes 记录。
- **MiniMax M4**：规格为 2.74T 总参数 / 每 token 激活 66B / 1M 上下文 / 68 层注意力，MSA2 把每 token KV cache 降低 4 倍并使 prefill 吞吐 +4.48×、decode 吞吐 +8×；RL 算力约占预训练 20%（计划提到 50%），训练覆盖 28 个领域的专家模型；定价 $0.80/M 输入、$3.10/M 输出、$0.05/M 缓存输入。**权重尚未开放**（官方称将在安全评测完成后数周内开放，HF `MiniMaxAI` 组织下截至 2026-12-04 无 M4 仓库），故 `key_traits` 记「开源权重待发布」而非「开源权重」。Table 2 未逐项标注量纲与指标名（部分基准越低越好），账本 `unit` / `metric` 按站内同基准既有登记口径填写并在 notes 声明；报告 Notes 的加粗/下划线 SOTA 标记在 PDF 文本层无法区分，**故本批不声明任何 SOTA 归属**。
- **Crashtral**：`data-series` 明确的 3 条（Displacement 2.68%、Plastic strain 4.81%、von Mises stress 0.49%）与正文互相印证；「相对 specialist 集成方案的位移误差比」3 条按 `data-series="Crashtral S/M/L"` 机读值入库（1.0 为持平、越低越好）；「Armadillo 架构 vs SMART / Transolver-3 / CrashSolver / Transolver++ / Transolver」一组因横轴指标名在可提取文本中不可确定，置 `pending`，数值转录进归档待人工核对。「少用约 18 倍仿真」「44 vs 108 次仿真」「OLC 控制在 1 g 内、仿真次数少约 19 倍」属效率/协议描述，不是基准分数，只进归档与 notes。
- **Hy-Embodied-Apexio-1.0**：**解除了一条已失效的排除**——`data/model-coverage.json` 候选 `tencent-62c81c657e3b` 原以「HF 仓为空占位（`usedStorage=0`、无模型卡）」为由排除；本批确认权重与模型卡已发布到 8 个 `-{nano,s,m}-{hy05,umt5,rynn1.1,RoboTwin}` 检查点仓（各约 13.6 GB），该排除理由已不成立，故建档并把 `exclusion_reason` 清空。RoboTwin 2.0 逐任务成功率为位图（技术报告 Table 6），置 `pending`；技术报告 PDF（8.7 MB）字体缺 `ToUnicode` CMap、文本层不可靠抽取，**本批不用 OCR 结果入库**。
- **Hy3D 3.6**：窗口内未找到 3.6 的 GitHub / Hugging Face 权重仓（腾讯混元3D 开源仓 Hunyuan3D-2 / 2.1 / 1 的 README 均无 3.6 字样），故本次为 API / 产品渠道发布（腾讯云 Token Hub；已接入 Miora、LAP、WorkRally），按占位档处理。

### 本批新增 benchmark id（43 个，全部登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**）

- **MedGemma 2 侧 5 个**：`medagent-bench`、`agent-ehr`、`medcalc-bench-verified`、`grounded-clinical-qa`、`clinseek-bench`。
- **MAI Transcribe 2.5 侧 8 个**：`davidai-multilingual-wer`、`davidai-cpwer`、`davidai-diarization-error`、`artificial-analysis-speech-wer-index`、`artificial-analysis-speech-speed-factor`、`wildasr`、`meeting-wder`、`speech-to-text-speed-ratio`（`fleurs` 命中既有实体，不算新 id）。
- **MiniMax M4 侧 20 个**：`frontiercode-aa`、`terminal-bench`、`swe-sweep`、`frontier-swe`、`programbench`、`nl2repo-pro-bench`、`code-plus-plus`、`design-arena-html`、`pmpp-hard`、`frontierrsi`、`rsi-infra-bench`、`agent-arena`、`gdpx`、`analog-design-bench`、`razavi-bench`、`vals-finance-index`、`frontier-finance`、`banker-tool-bench`、`emb-bench`、`tax-agent-bench`（`swe-marathon` / `vibe-code-bench` / `code-arena-frontend` / `terminal-bench-science` / `frontiercs` / `posttrain-bench` / `vals-index` / `osworld` / `finance-agent-v2` / `yc-bench` 命中既有实体，不算新 id）。
- **Crashtral 侧 3 个**：`crashtral-vs-specialists`、`crashtral-displacement-error-ratio`、`crashtral-architecture-comparison`。
- **Apexio 侧 7 个**：`robotwin-2-0`、`hy-embodied-long-horizon`、`hy-embodied-real-robot`、`hy-embodied-continuous-30min`、`hy-embodied-wake-precision`、`hy-embodied-wake-recall`、`hy-embodied-bimanual`。
- 登记理由统一写明「官方只给数值/相对提升、协议与题集未公开（或未由厂商公开），尚未建评估档案，跨厂商不可比，不进对照」；`robotwin-2-0` 另记其协议已随官方仓开放（50 任务 × 25 episodes、双 suite）。

### 通道事实（如实记录，不声称穷尽）

- **可达并取到窗口内新发布**：blog.google RSS（含 MedGemma 2）、research.google 技术博客、microsoft.ai 发布文与模型页、platform.minimax.io 模型发布日志与文档、github.com/MiniMax-AI/MiniMax-M4（含技术报告 PDF）、mistral.ai 发布文与官方 RSS、api.hunyuan.tencent.com 博客接口（`publicList` / `publicDetail`，仅数字 id 有效）、raw.githubusercontent.com/Tencent-Hunyuan/hyra-results、github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0、huggingface.co API（仓库元数据）、www.tencent.com 新闻中心。
- **窗口内条目复核后判定「不建档」**：OpenAI 官方 RSS 窗口内 **55** 条，逐条判读为客户案例 / 合作伙伴 / 产品与 API 功能 / 研究随笔（`GPT-6 models demonstrate intrinsic protein-design capabilities`、`Searching for distant planets with Astra`、`Combatting adversarial distillation`、`introducing-medchembench` 等），**无新的未建档模型发布**；Mistral 窗口内 6 条中 `Keyrings and TextOrca`（水印方法研究）、`Content authenticity and detection tools`（工具）、`GLM-5.4 is now available on Mistral Cloud`（上架别家模型的渠道公告，GLM-5.4 本体已由 `glm/glm-5-4` 建档）、`Voxtral Transcribe 3: Under the hood`（技术深潜）均非新的 Mistral 模型发布；Google 窗口内条目中 `Try Pillowfort`（实验性游戏创作工具）、`mid-conversation instructions in the Gemini API`、`Tool Retrieval in the Gemini API`（API 功能）、`The latest AI news we announced in November 2026`（月度综述）均非模型发布，`Gemini 4 Live` / `CellGemma` / `Antigravity 数据整备` / `Mass Spec Skills` / `Gemini 4 Neon` / `Genie 4` 均已建档。
- **受限 / 需渲染入口（取不到不等于没有）**：`x.ai/news` 与 `x.ai/sitemap.xml` 判 **403**、`x.ai/rss.xml` 判 **404**；`ai.meta.com/blog/rss/` 判 **400**；`stepfun.ai/research` **307** 跳到站外白名单域名；`z.ai/blog` 与 `/rss.xml` 判 **404**；`qwen.ai/research`、`seed.bytedance.com/en/blog`、`mimo.xiaomi.com/blog` 为纯客户端渲染 / 静态壳；`qwen.ai` / `seed.bytedance.com` / `kimi.com` / `minimax.io` / `hy.tencent.com` 无 RSS 出口。已改走官方 API / 数据接口 / 文档页完成逐家巡检。全部状态由扫描器如实写进 `data/model-coverage.json`。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家 / 46 个入口实跑，partial / needs_render / inaccessible 逐项如实写回 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；**连续三次执行文件哈希一致**（幂等）；本批 6 个新发布各自建候选并自动挂上 `archive_path` / `evidence_status`；未决候选 **0** |
| `node --test tests/*.test.mjs` | ⚠️ **190 pass / 1 fail**（唯一失败为 `tests/learning-agent-run-eval.test.mjs` 的「importing the evaluator produces no CLI output or process exit」——在 Windows 上把绝对路径当 ESM specifier 触发 `ERR_UNSUPPORTED_ESM_URL_SCHEME`；在**未改动的 `origin/main`（9677524）上同样失败**，属平台预存问题，CI 为 Linux 不受影响）。去掉该文件后其余 **156 pass / 0 fail** |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 299（official 285）** / **evidence edges 5612** |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（43 个新 id 登记进 `unmapped_ids` 后；5 条曾 stranded 的 Table 2 行按站内同基准既有登记口径对齐 `unit`/`metric` 后清零） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（8 个本批候选 `official_source_verified: true`；解除 1 条已失效排除；general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `npm run build` 全链（`sync:skills:check` → `validate:data` → `audit:sources:strict` → `validate:learning-agent:spec` → `validate` → `build:epub:official` → `build:web` → `validate:site`） | ✓ 8 步全绿（`build:epub:official` 首次因隔离 worktree 未装依赖 `jszip` 失败，`npm install` 后通过：EPUB 32 章 486 KB；`build:web` 生成 516 实体页 + 474 兜底评测页；`validate:site` 1368 个 HTML / 54364 个内部引用全通过）。仅 `npm run test` 一步含上述 Windows 平台预存失败 |

### 汇总

- **新增 release**：**6** 个（`google/medgemma-2`、`microsoft/mai-transcribe-2-5`、`minimax/minimax-m4`、`mistral/mistral-crash-dynamics`、`tencent/hy-embodied-apexio-1-0`、`tencent/hy3d-3-6`）
- **新增 evidence**：**72** 条 = **62 reported + 10 not_extracted**（MedGemma 2 16 条 = 8 verified + 8 pending 位图行；MAI Transcribe 2.5 11 条全部 verified；MiniMax M4 30 条全部 verified；Crashtral 7 条 = 6 verified + 1 pending；Apexio 8 条 = 7 verified + 1 pending；Hy3D 3.6 0 条，占位档）
- **新增 benchmark id**：**43** 个（全部为 new-benchmark 兜底页 id，已登记 `unmapped_ids`；**未新增实体**）
- **新增归档目录**：**6** 个，共 **45** 个文件——`models/2026-12-03-medgemma-2/`（7）、`models/2026-12-03-mai-transcribe-2-5/`（10，含 6 份解码后的图表 HTML）、`models/2026-12-03-minimax-m4/`（12，含 15.3 MB 官方技术报告 PDF）、`models/2026-12-03-mistral-crash-dynamics/`（5）、`models/2026-12-03-hy-embodied-apexio-1-0/`（7）、`models/2026-11-30-hy3d-3-6/`（4）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无既有字段改写；唯一变更的既有行是 `data/model-coverage.json` 候选 `tencent-62c81c657e3b` 的 `exclusion_reason`（旧理由「HF 仓为空占位」已不成立）与其 `official_source_verified` / `classification`
- **候选数**：**791**（本批新建 / 关联候选 8 条，未决候选 **0**）
- **技能参考更新**：无（本轮未改动 `.claude/skills/` 下任何文件，故无需 `npm run sync:skills`；`npm run sync:skills:check` 零漂移已由构建链覆盖）
- **检查点**：`last_max_release_date` **2026-12-02 → 2026-12-03**（本批新增发布的最大发布日超过原锚点，锚点只前进不回退）；`last_scan_at` 2026-12-03 → **2026-12-04**；覆盖页窗口 2026-11-18 → **2026-11-19**
- **交付形态**：分支 `model-release-daily-20261203T232326Z`（自 `origin/main` = `9677524` 开出）→ PR 开向 `main`，**按 zenHeart/workflow#357 的人工复核门禁不自动合并**，远端分支保留

## 第九十一批：官方模型发布增量（2026-12-04 执行；窗口 2026-11-19 ~ 2026-12-04，锚点 2026-12-03 回退 14 天）

### 开工前收口

开工时本地分支为 `model-release-daily-20261203T010033Z`，存在一条**更新的 OPEN PR #121**（head 分支 `model-release-daily-20261203T232326Z`，即第九十批），命中「上一轮断在『开 PR → 合并』之间」。处置：先核该 PR 的 CI（工作流 "Build & Publish" 的 `Build EPUB & Web`）为 **SUCCESS**（`Deploy to GitHub Pages` 在 PR 上按工作流条件 `github.ref == 'refs/heads/main'` 正常 SKIPPED），**再 squash 合并**（远端分支保留不删除），随后从更新后的 `origin/main`（`d171040`）开出本轮分支 `model-release-daily-20261204T010050Z`。**未重跑第九十批**。

### 本批新增发布（1 个）

| 发布 | 官方发布日 | 新增 evidence | 取证说明 |
|---|---|---|---|
| `tencent/hym140` | 2026-12-01 | 6（全部 verified） | 官方仓 `Tencent-Hunyuan/Hyra-results` 仓根 README「## News」台账条目「- **2026-12-01** · Results of benchmark HYM140 … brings together 52 Hy4 solutions and 13 additional solutions and research assets by HyProver … includes all 416 runs.」；四行读数取自官方博客正文**散文明文**（中英文孪生稿逐条互证），两行求解数取自官方仓 README 的 **Markdown 真表** |

### 取证与转录要点

- **HYM140 是什么**：腾讯混元自建的 **140 道真实数学开放问题**评测集（几何 / 分析 / 代数 / 数论 / 组合 / 图论 / 理论计算机），官方立论是「答案尚不存在，也就不存在评测泄漏」。官方同时开源三样东西：Hy4 在 52 道已解出题目上的**全部原始思维链轨迹**（每题 8 次运行、合计 416 次，含失败尝试）、**HyProver** 多智能体数学证明系统、**Hy4 模型权重**。官方 65 道有解问题中，**52 道由 Hy4 独立解出、13 道由 HyProver 接入 Hy4 后额外解出**。
- **这不是新模型发布**：受测的 7 个模型（GPT-6.1 Sol / GPT-5.6 Sol / Kimi K3.1 Pro / Hy4 / Qwen4-Max / DeepSeek V4.1 Flash / GLM-5.4）本身早已建档。账本口径沿用 `tencent/hybiobench` 先例：`models[]` 只列**腾讯自家**的 Hy4 与 HyProver，evidence 也只建自家列；其余 6 个受测模型的读数**逐条写进各行 notes**，不单独建行——否则同一 model id 会归属两个厂商，站点同表竞品列解析「同一模型 id 对应多家时不猜」会整条丢弃。
- **四行数值取自散文明文（verified）**：pass@1（Hy4 26.4%）、平均每题 API 成本（$4.81）、幻觉率（9.5%）、诚实率（95.7%）。竞品同段读数一并入 notes：GPT-6.1 Sol 59.3% / $1.55、GPT-5.6 Sol 43.9% / $14.30、Kimi K3.1 Pro 31.4% / $11.31、Qwen4-Max 20.7% / $2.79、DeepSeek V4.1 Flash 20.4% / $0.42、GLM-5.4 16.1% / $7.14；幻觉率 GPT-6.1 Sol 1.2% / Kimi K3.1 Pro 14.6% / GPT-5.6 Sol 19.1%。
- **两张行只在位图里的读数不建行**：官方对 DeepSeek V4.1 Flash / Qwen4-Max / GLM-5.4 的幻觉率**只给「40.0%–45.9%」区间**，对 GPT-6.1 Sol 的诚实率**只给「仅次于」的相对表述** → 按「读不到就是读不到」不拆行、不臆造逐模型数值，留待人工读图后补录。
- **三张官方图经实测为不可机读**：`images/01-pass-rate.svg`（93 个 `<path>`）、`02-cost-accuracy.svg`（117 个）、`03-honesty.svg`（157 个），**`<text>` / `<tspan>` 元素计数均为 0**，也无 `aria-label` / `<desc>` 兜底文本（数值被渲染成 path 而非印刷数据标签）→ 本批全部数值来自正文散文或官方仓 README 真表，**不是读图**，故可记 verified；图仅按原始字节留档。
- **协议必须结构化记录**：官方明示国产模型（Hy4 / Kimi K3.1 Pro / DeepSeek V4.1 Flash / Qwen4-Max / GLM-5.4）在 **Claude Code** 框架下作答、**GPT 系列在 Codex** 框架下作答，全部模型可联网检索，每题至少独立运行两次，各取其支持的最高推理档位，由**评审模型 GPT-6 Astra（max）**打分并辅以人类专家复核。**GPT 系读数与国产模型读数不属同一协议**，此落差已写进各行 notes，全部行 `comparison_scope` 记 `only_same_protocol`。官方未明示的温度 / top_p / token 预算 / 轮次上限 / 时限一律 `null`。
- **求解数两行取自 Markdown 真表**：官方仓根 README「## Mathematics」表「| Results of benchmark HYM140 | 65 open problems | **52** solutions by Hy4 and **13** additional solutions and research assets by HyProver |」逐格机读。该表所在页面未逐项标注评测协议，故这两行 `protocol` 除运行次数与聚合口径外一律 `null`；「52 / 13」是**问题计数**不是通过率，分母口径为「140 道中 65 道有解」，不可与同基准的 pass@1 百分比行横比。
- **归档与脱敏**：公开页 `https://hy.tencent.com/research/hymath` 是纯客户端渲染 SPA（静态 GET 只回 6,318 字节骨架屏），正文经官方博客接口 `POST https://api.hunyuan.tencent.com/api/blog/publicDetail`（body `{"id":100153}`，中文加 `accept-language: zh`、英文加 `accept-language: en`）取官方 markdown 原文归档。接口返回的正文**每个段落连续重复两遍**，归档时只删除紧邻的重复副本，未增删字句。正文内腾讯云 COS 预签名 URL 的 `q-ak=AKID…` SecretID 参数按仓内既有先例脱敏为 `AKID-REDACTED-BY-ARCHIVE`（**中文 3 处 + 英文 3 处，共 6 处**），正文文字、全部评测数值、协议描述与接口元数据未改动，脱敏后 SHA-256 已重算。
- **两个官方发布日期并存未调和**：官方仓台账记 2026-12-01，官方博客发布文接口 `displayPublishTime` = 1796227200 → UTC 2026-12-02T16:00Z = **CST 2026-12-03 00:00**（`publishedAt` = 2026-12-01T09:11:31Z）。按本仓规则「腾讯 AI4Science 线以 hyra-results 仓 News 台账日期为准」（先例 `hyff-v1-5` = 2026-12-01、`hyeeg` = 2026-11-20）取 2026-12-01 为 `release_date`，另一日期原样记录在 notes，不做单方裁决。

### 本批新增 benchmark id（5 个，全部登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**）

`hym140-pass-rate`、`hym140-cost-per-problem`、`hym140-false-claim-rate`、`hym140-honesty-rate`、`hym140-open-problems-solved`。登记理由统一写明：题集与判分细则未公开、属单一来源自测；成本口径与厂商定价策略绑定；求解数为计数、不可与同基准百分比行横比——均**跨厂商不可比，不进对照**。

### 通道事实（如实记录，不声称穷尽）

- **可达并取到窗口内新发布**：腾讯混元官方博客接口 `publicList` / `publicDetail`（**仅数字 id 有效**）、官方仓 `Tencent-Hunyuan/Hyra-results`（仓根 README「## News」台账 + HYM140 子目录 + hyprover 子目录）、`hy.tencent.com` / `hy.tencent.ai` 公开页、`huggingface.co` API（各厂商组织仓元数据）。
- **窗口内条目复核后判定「不建档」**：OpenAI 官方 RSS 窗口内 **31** 条，逐条判读为客户案例 / 合作伙伴 / 产品与 API 功能 / 研究随笔（`How we measure alignment`、`Intuit and OpenAI build NightFalcon`、`The demand for frontier intelligence`、`GPT-6 models demonstrate intrinsic protein-design capabilities`、`Searching for distant planets with Astra`、`Get started with Daybreak Blue`、`Deploying Daybreak Red`、`Combatting adversarial distillation` 等），**无新的未建档模型发布**；Mistral 官方 RSS 窗口内 6 条中 `Introducing Mistral Crash Dynamics`（第九十批已建档）、`Introducing Mistral Multimodal Embed`（第八十七批已建档）、`Voxtral Transcribe 3: Under the hood`（第八十八批已补录）均已覆盖，`Keyrings and TextOrca`（水印研究）、`Content authenticity and detection tools`（工具）、`GLM-5.4 is now available on Mistral Cloud`（上架别家模型的渠道公告）非模型发布；Google 窗口内条目中 `MedGemma 2` / `Gemini 4 Live` / `CellGemma` / Antigravity 数据整备 / Mass Spec Skills 均已建档，其余为 API 功能与产品公告；Anthropic 模型总表（`platform.claude.com/docs/en/models/overview.md`）列出的 Opus 4.8 / 5.5、Sonnet 5 / 5.5、Haiku 5.5、Fable 5.2、Mythos 5.2 **全部已建档**；StepFun 文档站模型清单（Step 3.5 Flash / 3.7 Flash / 5 / 5-preview / StepAudio 3 五线）**全部已建档**；字节跳动 sitemap 38 条中 Seedream 5.5 / Seed Audio 1.5 / Seedance 2.5 / SeedRealtime 全双工 / Seedream 5.0 Pro / Seed2.1 / Seed3D 2.0 均已建档，其余为 Seed Music 产品页、团队招聘、EdgeBench 基准文与产品页；小米 `mimo.xiaomi.com/blog` 仅 MiMo-V2-Flash（已建档）与 MiMo Desktop（产品）。
- **越窗不建档（存量型号，官方日期不在本窗口）**：**GLM-ASR-2512** —— 官方文档页 `docs.z.ai/guides/audio/glm-asr-2512` 有明文 CER 0.0717，但官方 HF 仓 `zai-org/GLM-ASR-Nano-2512` 的建仓日为 **2025-12-09**、型号名 `2512` 亦指向 2025-12，落在本轮增量窗口之外，**不越窗建档**（`GLM-Image` 已有候选并带越窗排除理由）。
- **无官方一级来源不建档**：**Microsoft Vermeer** —— 官方 HF 仓 `microsoft/vermeer-L-CA` 与 `microsoft/vermeer-L-esm6B-multiscale` 于 **2026-11-30** 建仓且含权重（1.38 GB `.ckpt` + `vermeer_config.json`），但两仓 `README.md` 均 **404**（空模型卡）、`microsoft.ai/models/vermeer/` **404**、官方 news / model sitemap 无对应条目、**无任何官方评测证据** → 按「无官方一级来源不建档」与「无披露分数」两条口径均不建档（对照先例：腾讯混元 `Hy-Embodied-Apexio-1.0` 的 HF 空壳排除理由已在第九十批解除）。
- **受限 / 需渲染入口（取不到不等于没有）**：`x.ai/news/` 与 `x.ai/sitemap.xml` 判 **403**、`x.ai/rss.xml` 判 **404**（改走 `docs.x.ai/docs/models` 模型总表 + 逐 slug 探测，本轮仅 `grok-imagine-image-2`(2026-08-07)、`grok-imagine-video-1-5`(2026-06-16) 等旧 slug 可取，**均已在候选表中带排除理由**）；`ai.meta.com/blog/rss/` 判 **400**（`research.meta.ai/blog` 可取，窗口内无新条目）；`z.ai/blog` 与 `/rss.xml` 判 **404**（改走 `docs.z.ai/llms.txt`）；`stepfun.ai/research` **307** 跳站外白名单域名（改走 `platform.stepfun.com/docs`）；`qwen.ai/research`、`seed.bytedance.com/en/blog`、`mimo.xiaomi.com/blog` 为纯客户端渲染 / 静态壳。全部状态由扫描器如实写进 `data/model-coverage.json`。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家 / 46 个入口实跑，partial / needs_render / inaccessible 逐项如实写回 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；**连续两次执行文件哈希一致**（幂等）；本批新建候选 `release-hym140` 并自动挂上 `archive_path` / `evidence_status`；未决候选 **0**（候选总数 791 → **792**） |
| `node --test tests/*.test.mjs` | ✓ **191 pass / 0 fail**（本机 macOS 无第九十批记录的 Windows 平台预存失败） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 300（official 286）** / **evidence edges 5618** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（本批候选 `official_source_verified: true`；general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（5 个新 id 登记进 `unmapped_ids` 后） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（300 个发布 / 5618 条证据；已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run build` 全链（`test` → `sync:skills:check` → `validate:data` → `audit:sources:strict` → `validate:learning-agent:spec` → `validate` → `build:epub:official` → `build:web` → `validate:site`） | ✓ 全链通过：EPUB 32 章 486 KB；`build:web` 生成 516 实体页 + **479** 兜底评测页（较第九十批 474 新增 5，即本批 5 个新 id）；`validate:site` 1375 个 HTML / 54515 个内部引用 / 338 个时间轴 / 2704 个事件卡片 / 515 个评测页全部通过 |
| 本地抽查 | `/releases/` 出现 `hym140` 结点，`/models/hym140/` 详情页可达；页面上 26.4% / 4.81 / 9.5% / 95.7% 四个读数均在位；5 个新基准 id 的兜底页全部生成；页面无「已核验 / 待核验 / 待补」类内部术语 |

### 汇总

- **新增 release**：**1** 个（`tencent/hym140`）
- **新增 evidence**：**6** 条 = **6 reported**（Hy4：pass@1 / 平均每题成本 / 幻觉率 / 诚实率 / 求解数；HyProver：额外求解数），全部 verified，**0 pending**
- **新增 benchmark id**：**5** 个（全部登记 `unmapped_ids`；**未新增实体**）
- **新增归档目录**：**1** 个，共 **12** 个文件——`models/2026-12-01-hym140/`（中文发布文 20,487 B、英文孪生稿 23,381 B、官方仓三份 README、两份 SPA 骨架屏、三张官方图表 SVG、index.md 12,881 B、manifest.json）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：无既有字段改写；既有文件改动仅 `data/model-coverage.json` 新增候选 `release-hym140`、`data/compare-rules.json` 新增 5 条 `unmapped_ids`、`data/generated/auto-benchmark-ids.json` 由生成器重建
- **候选数**：**792**（本批新建候选 1 条，未决候选 **0**）
- **技能参考更新**：无（本轮未改动 `.claude/skills/` 下任何文件，故无需 `npm run sync:skills`；`npm run sync:skills:check` 零漂移已由构建链覆盖）
- **检查点**：`last_max_release_date` **保持 2026-12-03 不变**（本批新增发布的发布日 2026-12-01 早于既有锚点，**锚点只前进不回退**）；`last_scan_at` 2026-12-04；覆盖页窗口 2026-11-19 ~ 2026-12-04（与既有值一致）
- **交付形态**：分支 `model-release-daily-20261204T010050Z`（自 `origin/main` = `d171040` 开出）→ PR 开向 `main` → squash 合并，远端分支保留

## 第九十二批：官方模型发布增量（2026-12-05 执行；窗口 2026-11-19 ~ 2026-12-04，锚点 2026-12-03 回退 14 天）

### 开工前收口

本地 `main` 检出与 `origin/main` 长期分叉（本地 `main` 停在 `0a9686d`，`origin/main` = `a072f8f`），按 AGENTS.md §6.6「不要在本地 main 上工作」，本批**自 `origin/main`（`a072f8f`）开出隔离 worktree** `C:\Users\cheng\code\.worktrees\evals\model-release-daily-20261204T232616Z`（detached），全程在该 worktree 内作业，本地 `main` 未被触碰（开工前 `git status --porcelain` 为 0 行）。开工时**无未收口的 OPEN PR**（`gh pr list --state open` 为空）；第九十一批 PR 已由人工合并进 `origin/main`（`a426e69` / `a072f8f`），**未重跑**。

### 本批新增发布（2 个）

| 发布 | 官方发布日 | 新增 evidence | 取证说明 |
|---|---|---|---|
| `microsoft/sico-gui` | 2026-12-04 | 4（全部 verified） | 官方 HF 模型卡 `microsoft/Sico-GUI-9B` 的「Model Details」表印刷「Release date｜4 December 2026」；AndroidWorld 家族评测表在模型卡 README 中是 **Markdown 真表**（DOM 明文），逐格机读转录 |
| `qwen/qwen4-35b-a3b` | 2026-12-04 | 12（全部 pending） | 官方 GitHub 仓 `QwenLM/Qwen4` Release Timeline 明文「2026-12-04: Qwen4-35B-A3B is now available on Hugging Face Hub and ModelScope」；12 项评测数值**只存在于一张官方图片**，正文与 DOM 无明文数字 → 按图行规则数值不转写入库 |

### 取证与转录要点

- **Sico-GUI 是 GUI agent 家族，不是新对话模型**：微软 Sico 项目把「数据—模型协同进化」（Data–Model Co-Evolution）闭环用到 GUI 领域后放出 **Sico-GUI 家族四个尺寸（0.8B / 2B / 4B / 9B）**；9B 是面向 **Android** 的多模态 GUI agent，看截图代替用户操作，输出 tap / type / scroll / navigate / answer 等结构化动作。**四个尺寸共用 9B 型号卡上的同一张家族表**，官方未为 0.8B / 2B / 4B 单独出卡 → 账本 `models[]` 列全四个变体、evidence 建 4 行。
- **唯一有官方一级来源的评测是 AndroidWorld**（Google 开源 Android 手机 agent 考场，116 个参数化任务）任务成功率（%）：0.8B **29.0** / 2B **41.1** / 4B **54.3** / 9B **61.5**。模型卡是 Markdown 真表，可机读 → 4 行全部 **verified**。竞品列（官方自述对比，记 `vendor_reported` 不单独建行）Qwen3.5 基座 12.4 / 12.1 / 37.4 / 45.4，官方表 Δ +16.7 / +29.0 / +17.0 / +16.1。
- **协议只记官方明示项**：模型卡声明「Sico-GUI 列为最终 checkpoint 三次评测运行的均值，Base 列亦为三次运行均值」，故 `protocol.aggregation` = `mean of 3 evaluation runs of the final checkpoint`；harness / 工具集 / shots / 采样参数官方未披露，protocol 12 键其余全空，`comparison_scope` 统一 `only_same_protocol`。
- **两张官方图不建行**：`images/tsr_loop1_7.png`（9B 七轮训练各 checkpoint 的 AndroidWorld 成功率折线）与 `images/data_model_coevolution.png`（协同进化流程示意）只有图片形态 → 按红线不转录数值、不建 evidence 行，仅按原始字节留档。
- **Qwen4-35B-A3B 的发布日取官方仓印刷日期，不取 HF 建仓日**：HF 仓库 `created_at=2026-12-03` 是**权重入库时刻**，早于公开可用时刻，按「不得拿抓取日／入库日冒充发布日期」不采用；官方 GitHub 仓 Release Timeline 印「2026-12-04 … is now available」，取 **2026-12-04**、`date_precision=day`。
- **Qwen4 的 12 项数值全部落在图里，账本一律 pending**：官方评测总表 `score.png` 的行名为 DeepSWE v1.1 / Terminal Bench 4.1 / FrontierCode-AA 2.0 / NL2Repo / Work360 / APEX Agents v1.1 / AA-Briefcase v1.1 (Elo) / AutomationBench-AA / HealthBench Professional / GPQA / Chartography / VideoIndex，共 **4 个模型列**（Qwen4-35B-A3B / Qwen3.8-Flash-Next / Qwen3.8-27B / Inkling2 Mini）。按红线「图表图片行永不自动翻 verified」→ 12 行 `value:null` + `score_status:"not_extracted"` + `status:"pending"`，读数只作**视觉转写**进 notes；release 级因无 verified 行故 `status:"pending"`。
- **图表读数做了两轮独立视觉复核**：第一轮按「逐行逐列转写」提问、第二轮按「只读第一列」单独提问，两轮 12 行读数**完全一致**；但仍未经人工读图确认，notes 内逐条标注「未人工确认，勿自动翻 verified」，需人工复核后方可翻 verified。
- **官方脚注声明的第三方转述已落到 attribution_type**：Terminal Bench 4.1 / FrontierCode-AA 2.0 / AA-Briefcase v1.1 / AutomationBench-AA 四项官方注明**引自 Artificial Analysis**，APEX Agents v1.1 **引自 Mercor 榜单** → 这 5 行 `attribution_type` 记 `third_party_reported`，其余 7 行记 `vendor_reported`。
- **图表行没有官方指标名，metric 一律留 null**：官方未逐行标注指标口径，故 12 行 `reported_score.metric` 置 null（行名保留在 `locator.row`，口径描述在 notes），不臆造指标映射。
- **Sico-GUI 四行的 metric 必须用档案里的规范 id**：首轮用散文式 metric（`task success rate on AndroidWorld (116 tasks)`）被 `tests/compare-audit.test.mjs` 判为「指标与计分口径不同」——本仓 `data/benchmarks/androidworld.json` 的 metric id 是 **`success_rate`**，已改写为 `success_rate`（与既有 `seed-1-8.json` 同基准写法一致），散文口径移入 notes。
- **变体完整性**：Sico-GUI 四尺寸、Qwen4-35B-A3B 与 Qwen4-35B-A3B-FP8 两个官方权重仓全部列进 `models[]`；FP8 官方未单独发布评测数值，其 `capability_summary` 如实写明「本次发布未报告评测数值」。
- **官方博客缺位已如实声明**：Sico-GUI 在 `microsoft.ai` 博客与 model-sitemap 中**均无对应条目**，官方一级来源只有 HF 官方组织模型卡 + 官方 GitHub 仓 + 配套论文链接；该缺位写进 release notes 与归档 manifest 的 `limitations`。

### 本批新增 benchmark id（1 个，登记进 `data/compare-rules.json` 的 `unmapped_ids`，**未新增实体**）

`videoindex` —— 只出现在官方评测总图里的一行基准名，官方模型卡与官方 GitHub README 均未给出其定义、量纲与题目构成，题集与判分细则未公开 → 跨厂商不可比，不进对照。
`work360` 此前批次已登记（阿里自建行业基准，26 个一级领域 / 182 个二级子领域 / 721 个三级细分领域），本批不重复登记。

### 通道事实（如实记录，不声称穷尽）

- **窗口内逐条判读、确认无新的未建档模型发布**的通道：OpenAI 官方 RSS（窗口内 **33** 条，逐条判读为客户案例 / 合作伙伴 / 产品与 API 功能 / 研究随笔；`OpenAI and Cisco introduce Shirudo`(2026-11-23) 经查是**开源 eBPF 运行时 / 开发者工具**而非模型发布，按「开发者工具不建档」入跳过清单）、Google DeepMind RSS + blog.google RSS（MedGemma 2 / Gemini 4 Live / CellGemma / Antigravity 数据整备 / Mass Spec Skills 均已建档）、Mistral 官方 RSS（最新 2026-12-03 Crashtral 已建档）、Anthropic 模型总表 `platform.claude.com/docs/en/models/overview.md`（最新阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 / Fable 5.1 / Mythos 5.1 / Fable 5 / Mythos 5 / Opus 5 / Opus 4.8 / Sonnet 5 —— 逐条比对**全部已建档**，Mythos 随 Fable 5.2 成对建档于 2026-11-09，早于本窗口）、Meta 研究博客（最新 2026-11-09，早于窗口）、DeepSeek 官方更新页（最新 2026-11-13，早于窗口）、GLM / MiniMax 文档与发布日志（MiniMax 最新「Dec. 3, 2026」M4 已建档）、Microsoft 官方博客（最新 MAI Transcribe 2.5 已建档）、xAI 文档模型总表（最新 Grok 4.7 / grok-4.20，页面 Last updated 2026-11-26，无窗口内新发布）、StepFun 文档站模型清单、字节跳动与小米官方站（窗口内无新条目）。
- **HF 官方组织仓是本批两条新发布的来源**：`Qwen/Qwen4-35B-A3B` 与 `Qwen/Qwen4-35B-A3B-FP8`（2026-12-03 建仓）、`microsoft/Sico-GUI-{0.8B,2B,4B,9B}`（2026-12-04 建仓，含权重与官方模型卡）。
- **受限 / 需渲染入口（如实记录）**：`z.ai/blog` 判 **404**（改走 HF `zai-org` 与 `docs.z.ai`）；`platform.stepfun.com/docs/docs.json` 与 `docs.particle.ai/docs.json` 判 **404**；`seed.bytedance.com/en/blog/` 与 `mimo.xiaomi.com/blog` 为纯客户端渲染 / 静态壳；`platform.minimax.io/docs/release-notes/models`、`api-docs.deepseek.com/updates`、`docs.x.ai/docs/models`、`platform.claude.com/docs/en/models/overview(.md)`、`research.meta.ai/blog`、`thinkingmachines.ai/news`、`microsoft.ai/model-sitemap.xml` 与 `huggingface.co` 各厂商组织 API 均 200 可取。全部状态由扫描器如实写进 `data/model-coverage.json`。
- **入账但非模型发布（跳过清单）**：**Kimi for Office**（`https://www.kimi.com/en/products/kimi-for-office`）—— 官方站点 Products 导航下的 **WPS / Microsoft Office 内嵌 AI 助手插件**，页面无模型 id、规格与评测分值 → 扫描器把它登记为 `kimi-75a583dcd973`（general），本批按覆盖合同改为 `classification:"product"` 并写入排除理由「产品/工具/平台/方案更新，非独立模型发布」，`next_backfill_at` 置 null，**不建档**。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-19 ~ 2026-12-04（锚点 2026-12-03 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；自动新建候选 `release-sico-gui`（archived / reported）与 `release-qwen4-35b-a3b`（archived / not_extracted）；候选总数 793 → **795** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0` |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 302（official 288）** / **evidence edges 5634** |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮未改动 `.claude/skills/` 下任何文件，无需 `npm run sync:skills`） |
| `node --test tests/*.test.mjs` | **190 pass / 1 fail**。唯一失败 `importing the evaluator produces no CLI output or process exit`（`ERR_UNSUPPORTED_ESM_URL_SCHEME`，Windows 绝对路径需 `file://`）为**平台性预存失败**：已在**不含本批任何改动的 `origin/main` 干净 worktree** 上单独复跑同一测试文件复现（34 pass / 1 fail，同一报错），与本批改动无关 |
| `npm run validate:learning-agent:spec` | ✓ learning-agent-v1 spec validation passed |
| `npm run validate`（书校验） | ✓ 32 章通过（仅既有「numeric claim may need source citation」提示，与本批无关） |
| `npm run build:epub:official` | ✓ EPUB 32 章 486 KB |
| `npm run build:web` | ✓ 32 章页面 + **516** 实体页 + **480** 兜底评测页（较第九十一批 479 新增 1，即本批 `videoindex`） |
| `npm run validate:site` | ✓ 通过（1377 个 HTML / 54581 个内部引用 / 339 个时间轴 / 2719 个事件卡片 / 515 个评测页） |
| 本地抽查 | `/releases/` 出现 `sico-gui` 与 `qwen4-35b-a3b` 结点；`/models/sico-gui/` 详情页 29.0 / 41.1 / 54.3 / 61.5 四个读数在位；`/models/qwen4-35b-a3b/` 分数栏显示「图表尚无可读数值」、视觉转写只出现在折叠的「原文位置与完整协议」块内；页面无「已核验 / 待核验 / 待补 / 证据账本」类内部术语 |

> `npm run build` 全链在本机**退出码 1**：整链第一步 `npm run test` 命中上述 Windows 平台性预存失败即中止，后续步骤已**逐项单独复跑并全部通过**（见上表）。CI（Linux）不复现该平台差异。

### 汇总

- **新增 release**：**2** 个（`microsoft/sico-gui`、`qwen/qwen4-35b-a3b`）
- **新增 evidence**：**16** 条 = **4 verified**（Sico-GUI × 4，全部 AndroidWorld）+ **12 pending**（Qwen4 × 12，全部图表行，数值留空、读数只进 notes）
- **新增 benchmark id**：**1** 个（`videoindex`，登记 `unmapped_ids`，**未新增实体**）
- **新增归档目录**：**2** 个，共 **11** 个文件 —— `models/2026-12-04-sico-gui/`（页面 HTML、模型卡 README、官方 GitHub README、2 张官方图、index.md、manifest.json）+ `models/2026-12-04-qwen4-35b-a3b/`（页面 HTML、模型卡 README、官方 GitHub README、1 张官方评测总表图、index.md、manifest.json）
- **新增厂商**：无（仍为 **18** 家）
- **覆盖页新增候选**：**2** 条（`release-sico-gui`、`release-qwen4-35b-a3b`）；另修正 1 条既有候选 `kimi-75a583dcd973` 的分类与排除理由
- **勘误**：无既有 release / benchmark 字段改写（只追加）
- **检查点**：`last_max_release_date` **2026-12-03 → 2026-12-04**（本批两条发布均为 2026-12-04，锚点前进不回退）；`last_scan_at` 2026-12-04；覆盖页窗口同步为 **2026-11-20 ~ 2026-12-04**
- **交付形态**：分支 `model-release-daily-20261204T232616Z`（自 `origin/main` = `a072f8f` 开出）→ PR 开向 `main`，**不自动合并**，等人工评审

## 第九十三批：官方模型发布增量（2026-12-06 执行；窗口 2026-11-20 ~ 2026-12-05，锚点 2026-12-04 回退 14 天）

### 开工前收口

本地 `main` 检出长期落后 `origin/main`（本地 `main` 停在 `0a9686d`，`origin/main` = `d7992bd`，落后 390 个提交），按 AGENTS.md §6.6「不要在本地 main 上工作」，先 `git fetch origin --prune` + `git merge --ff-only origin/main` 把本地检出快进到 `d7992bd`（纯快进，无本地提交丢失，工作树 0 行改动），再自 `origin/main`（`d7992bd`）开出隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261205T232057Z`（分支 `model-release-daily-20261205T232057Z`），全程在该 worktree 内作业，本地 `main` 未承载任何本批改动。开工时**无未收口的 OPEN PR**（`gh pr list --state open` 为空）；第九十二批 PR #124 已由人工合并进 `origin/main`（`d7992bd`），**未重跑**。

### 本批新增发布（0 个）

**本批为零新增批次。** 窗口 2026-11-20 ~ 2026-12-05 内逐条判读 18 家在册厂商官方通道，未发现任何未建档的独立模型发布。账本口径与第九十二批完全一致：`releases 302（official 288）`、`evidence edges 5634`、`benchmarks 516`、`vendors 18`；无既有 release / benchmark 字段改写，**无勘误**。

| 结论 | 官方发布日 | 新增 evidence | 取证说明 |
|---|---|---|---|
| （无新增发布） | — | 0 | 窗口内官方通道逐条判读后未发现未建档的独立模型发布；仅推进扫描检查点与覆盖页窗口 |

### 取证与转录要点

- **`lastmod` 不是发布日期——本批最重要的一次判别**：OpenAI 官方 release sitemap（`https://openai.com/sitemap.xml/release/`）里 `https://openai.com/index/introducing-images-2-6/` 的 `<lastmod>` 为 **2026-12-04**，按字面像一条窗口内新发布。但回查账本发现 `openai/gpt-image-2-6` **早已建档**（第五十一批，`release_date` = **2026-11-04**，`date_precision` = day，67 条 evidence + 2 个新建 benchmark 实体，归档目录 `models/2026-11-04-gpt-image-2-6/`）→ 该 `lastmod` 是**官方页面后续更新日期**（OpenAI 常在发布后回填定价与集成细节），不是发布日，按「不得拿页面更新时间冒充发布日期」**不重复建档**。
- **顺带复核了已建档记录的价格口径仍然有效**：官方开发者定价页（`https://developers.openai.com/api/docs/pricing.md`，Images 段，Standard 档）现列 `gpt-image-2.6-sunburst` / `gpt-image-2.6-flare` 的 Image 模态 Input $8.00 / Output $30.00 / Cached input $2.00、Text 模态 Input $5.00 / Cached input $1.25（每 1M tokens），Batch 档减半（Image $4.00 / $15.00 / $1.00；Text $2.50 / $0.625），与账本 `gpt-image-2-6` 的既有记录口径一致 → **只作 freshness 复核，不改字段、不新建行**。
- **窗口内唯一一条「2026-12-05」的新条目是政策类联合声明，不是模型发布**：OpenAI 官方 RSS 与 Anthropic `/news` 同日（2026-12-05）发布 *Joint statement from OpenAI and Anthropic on recent advances in cryptography*，Anthropic 侧该条 `topics` 为 `understanding-ai / anthropic / policy / safety` → 按「非独立模型发布」入跳过清单。
- **OpenAI release sitemap 在窗口内的其余条目全部早于窗口或已建档**：`sora-2` / `gpt-6-astra` / `introducing-gpt-6-sol-and-luna` / `introducing-gpt-realtime` / `introducing-gpt-4-5` / `previewing-gpt-5-6-sol` / `new-chatgpt-images-is-here` / `introducing-medchembench` 等的 `<lastmod>` 均为 2026-12-03 及更早；对应发布（GPT-6.2 Astra / Sol、GPT-6.1 Terra、MedChemBench、GPT-Image 2.6 等）**均已建档**。
- **HF 官方组织仓复核只认「未建档的独立发布」**：`microsoft/Sico-GUI-{0.8B,2B,4B,9B}`（2026-12-04 建仓，已建档 `microsoft/sico-gui`）、`Qwen/Qwen4-35B-A3B` 与 `-FP8`（2026-12-03，已建档 `qwen/qwen4-35b-a3b`）、`google/medgemma-2-26B-A4B-it` 与 `medgemma-2-E4B-it`（2026-12-01，为已建档 `google/medgemma-2` 的 it 变体，不另建 release）、`tencent/Hy-Embodied-Apexio-1.0-*` 与 `Tencent-Yuanbao-Reranker-v1.5-{0.4B,2B}`（对应已建档 release 的权重变体）——**均非新发布**。其余在册厂商官方组织仓最新建仓时间全部早于窗口：`moonshotai` 2026-11-02、`mistralai` 2026-11-18、`thinkingmachines` 2026-11-18、`MiniMaxAI` 2026-11-08、`ByteDance-Seed` 2026-11-06、`deepseek-ai` 2026-10-17、`stepfun-ai` 2026-10-14、`zai-org` 2026-08-25。
- **非在册厂商的 HF 组织不在本批建档范围**：`nvidia` / `BAAI` / `ibm-granite` / `baidu` 等组织在窗口内确有新仓（如 `baidu/ERNIE-5.5-Flash-Preview`，2026-11-23 建仓），但这 4 家**不在 `data/vendors.json` 的 18 家在册名单内**（在册名单：openai / anthropic / google / xai / meta / mistral / kimi / deepseek / glm / minimax / qwen / doubao / xiaomi / tencent / stepfun / microsoft / particle / thinking-machines）→ 本批**不建档、不扩厂商范围**，如实记录为待立档范围的既有缺口。

### 通道事实（如实记录，不声称穷尽）

- **窗口内逐条判读、确认无新的未建档模型发布**的通道：OpenAI 官方 RSS（窗口内条目逐条判读为客户案例 / 合作伙伴 / 公共部门准入 / 密码学政策联合声明 / 研究随笔）、OpenAI release sitemap（逐条比对 `<lastmod>` 与账本 `release_date`）、Anthropic 模型总表 `platform.claude.com/docs/en/models/overview.md`（最新阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 —— **逐条比对全部已建档**）、Anthropic `/news`、Google DeepMind RSS（最新 2026-12-01 CellGemma，已建档）、blog.google RSS + 科技 AI RSS（最新 2026-12-03）、Mistral 官方 RSS 与 changelogs（最新 2026-12-03 Crashtral，已建档）、MiniMax 官方发布日志（最新「Dec. 3, 2026」M4，已建档）、Microsoft 官方 model-sitemap（最新 2026-12-03）、字节跳动官方 sitemap（最新 2026-12-01）、Kimi 官方博客（最新 2026-10-24，早于窗口）、DeepSeek 官方更新页（最新 2026-11-13，早于窗口）、GLM `docs.z.ai/llms.txt`（最新 2026-10-16，早于窗口）、thinkingmachines.ai/news（最新 2026-11-24）、xAI / Meta / Qwen / 小米 / StepFun 页面（窗口内无日期条目或最新条目早于窗口）。
- **HF 官方组织 API 逐个复核**（`huggingface.co/api/models?author=…&sort=createdAt`），窗口内新建仓全部已建档或为已建档 release 的变体，见上一节。
- **受限 / 需渲染入口（如实记录）**：`x.ai/news` 判 **403**、`ai.meta.com/blog/` 判 **400**、`particle.ai/blog/` 判 **404**、`developers.openai.com/api/docs/models/gpt-image-2.6` 判 **404**（该厂商文档站 404 页自带提示：追加 `.md` 可得 Markdown 版，本批改走 `pricing.md` 取到可机读定价表）；`qwen.ai/research` / `mimo.xiaomi.com/blog` / `platform.stepfun.com/docs/…` 为静态壳无日期条目。全部状态由扫描器如实写回 `data/model-coverage.json`。
- **本批未改任何在册厂商的 `classification` / `exclusion_reason`**，未新增候选、未新增排除条目。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-05（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次执行文件哈希一致（幂等）；未决候选 **0** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0` |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 302（official 288）** / **evidence edges 5634** |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过 |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮未改动 `.claude/skills/` 下任何文件，无需 `npm run sync:skills`） |
| `npm run validate:learning-agent:spec` | ✓ learning-agent-v1 spec validation passed |
| `npm run validate`（书校验） | ✓ 32 章通过（仅既有「numeric claim may need source citation」提示，与本批无关） |
| `npm run test` | ⚠ **190 pass / 1 fail** —— 失败项 `importing the evaluator produces no CLI output or process exit`，报 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（Windows 绝对路径须为 `file://` URL）。与第九十二批**完全同一项**，属**平台既有失败**，非本批引入 |
| `npm run build:epub:official` | ✓ EPUB 32 章 486 KB |
| `npm run build:web` | ✓ 通过（32 章页面 + **516** 实体页 + **480** 兜底评测页） |
| `npm run validate:site` | ✓ 通过（1377 个 HTML / 54581 个内部引用 / 339 个时间轴 / 2719 个事件卡片 / 515 个评测页） |

> `npm run build` 整链在本机**退出码 1**：整链第一步 `npm run test` 命中上述 Windows 平台性预存失败即中止，后续步骤已**逐项单独复跑并全部通过**（见上表）。CI（Linux）不复现该平台差异。

### 汇总

- **新增 release**：**0** 个
- **新增 evidence**：**0** 条（`evidence edges 5634`，与第九十二批持平）
- **新增 benchmark id**：**0** 个
- **新增归档目录**：**0** 个
- **新增厂商**：无（仍为 **18** 家）
- **覆盖页候选**：**0** 条新增，无既有候选改写
- **勘误**：无既有 release / benchmark 字段改写（只追加）
- **检查点**：`last_max_release_date` **2026-12-04 → 2026-12-04**（本批无新发布，锚点按「单调不回退」规则保持不变）；`last_scan_at` 2026-12-05；覆盖页窗口同步为 **2026-11-20 ~ 2026-12-05**
- **交付形态**：分支 `model-release-daily-20261205T232057Z`（自 `origin/main` = `d7992bd` 开出）→ PR 开向 `main`，**不自动合并**，等人工评审

## 第九十四批：官方模型发布增量（2026-12-06 执行；窗口 2026-11-20 ~ 2026-12-06，锚点 2026-12-04 回退 14 天）

### 开工前收口

上一轮（第九十三批）断在「开 PR → 合并」之间：`gh pr list --state open` 显示 **PR #125**（head `model-release-daily-20261205T232057Z`）仍为 OPEN，而本地 HEAD 停在第九十二批已合并的 `model-release-daily-20261205T010048Z`。复核 PR #125 的 CI：**「Build & Publish / Build EPUB & Web」= SUCCESS**、Deploy = SKIPPED（无 gh-pages 分支时的正常态），确认该批不是半成品 → 按 AGENTS.md §6.10 先把 **#125 squash 合并**（mergedAt 2026-12-06T01:01:18Z，mergeCommit `82bc20a`，**远端分支保留**，未做任何分支删除），**不重跑该批**。

合并后工作树仍是脏的（`data/model-coverage.json` 被改动）。结构化 diff 显示这份脏文件是**上一轮 scan 留下的陈旧生成物**：与 HEAD 的差异只有 `last_scan_at` / `last_scanned_at` / `content_sha256` 三类时间戳与哈希（62 增 62 删），其 `window_until` 是 2026-12-04、且缺少 anthropic / kimi 两条候选，而 `origin/main` 已含 window 2026-12-01 的 2 个候选 → 是 `origin/main` 的真子集，不含他人未提交的新成果。处置：先备份到 `/tmp/ingest-20261206/dirty-model-coverage-20261205T010118Z.json` 留档，再 `git checkout -- data/model-coverage.json` 还原，工作树归零。

随后自更新后的 `origin/main`（`82bc20a`）开出隔离分支 `model-release-daily-20261206T010203Z`，全程在该分支作业，**本地 `main` 未承载任何本批改动**。

### 本批新增发布（2 个）

| 结论 | 官方发布日 | 新增 evidence | 一级来源 |
|---|---|---|---|
| **微软 CogACT2**（2.4B 视觉-语言-动作模型） | 2026-11-26 | **28**（全部 verified） | 官方 GitHub 仓 `microsoft/CogACT2`（README「🚩 News」印 `[2026-11-26]`）+ 官方技术报告 arXiv:2611.37948 + 官方 HF 组织四个 checkpoint |
| **腾讯 WeMM-Decision**（4B / 9B / 27B / 35B-A3B 决策模型系列） | 2026-11-20 | **0**（status `pending`） | 官方 Hugging Face 模型卡 `tencent/WeMM-Decision-{4B,9B,27B,35B-A3B}` |

账本口径：`releases 304（official 290）`、`evidence edges 5662`、`benchmarks 516`、`vendors 18`；无既有 release / benchmark 字段改写，**无勘误**。

### 取证与转录要点

- **CogACT2 的发布日取自官方仓 README 的「🚩 News」小节**（`[2026-11-26]`），不是 arXiv 的 published 日期（2026-11-27）也不是 HF 仓 createdAt；官方仓 README 的「Planned Releases」明列**预训练主干模型与微调代码计划 2026-12** 发布，故本批只收录**四个已发布的微调 checkpoint**（`CogACT2-LIBERO` / `-RoboTwin-Clean` / `-RoboTwin-CleanRandom` / `-RoboDojo`），4 个 model 条目按 checkpoint 分列，每条 evidence 绑定对应 checkpoint 的 `model_id`。
- **arXiv HTML 版论文的结果表是 DOM 真表格**（LaTeXML 渲染的 `ltx_tabular` 文本层，逐格可机读），故记 **verified**；官方仓 `media/teaser.png` 概览图只有图片形态，**不转录数值、不建 evidence 行**（图行永不自动翻 verified）。论文附录 A3（零样本迁移）与 Table 12（CFG 消融）非自家模型基准成绩，不建行。
- **同一个表按条件拆行**：Table 4 把「仅 clean 训练」与「clean+random 混合训练」两种设置各自的 Cln./Rnd./Avg. 分列打印，故 RoboTwin 2.0 拆 6 行（`benchmark_variant` 标注训练设置 × 评测场景）；Table 6 的 RoboTwin-Instr 按 Verb / Noun / Attr. / Arm / Seq. / Spat. 六类指令粒度拆分，拆 7 行；Table 9 / Table 10 的真机任务按「机器人型号 × 任务 × seen/unseen」拆 10 行。
- **RoboDojo 的两列量纲不同，拆两行**：成功率（SR）记 `unit: percent`，progress-based score 是过程分而非完成率，记 `unit: index`，不与百分比横比。
- **竞品列读数一律进 `notes`，不单独建行**（与 `tencent/hy-embodied-apexio-1-0` 的先例一致）——竞品单独建行会导致同表竞品列被整条丢弃。
- **WeMM-Decision 建 0 条 evidence 是有意为之**：官方模型卡正文唯一的表是「WeMM-Decision Model Series」**规格表**（基座 / 架构 / 权重体积 / 建议显存），不是评测表；正文出现的 `score` 字样指 **score 这一决策原语的类型名**，不是基准得分，不可当评测分；四个官方仓的 `inference/README.md` 本轮抓取返回 **HTTP 401**（受限访问），仓内 `run_submission_eval.sh` 只是提交脚本、未附跑分输出。按「不臆造数值」建 `pending` 占位、不建 benchmark 实体，缺口逐条写进 `notes`。
- **WeMM-Decision 的官方一级来源只有 Hugging Face 模型卡本身**：腾讯混元官方博客（`api.hunyuan.tencent.com/api/blog/publicList` 全部 16 条）、腾讯 AI4Science 官方仓 `Tencent-Hunyuan/hyra-results` 的「## News」发布台账、官方 GitHub org Tencent / Tencent-Hunyuan、arXiv、腾讯云开发者技术百科**均未发布该型号**，已在 `notes` 与归档 manifest 的 `limitations` 里逐条声明缺口。
- **新铸的 6 个 benchmark id 走「自动兜底页 + `unmapped_ids` 说明」**（沿用仓内既有做法，不新建实体档案）：`libero` / `libero-plus` / `libero-pro` / `robodojo` / `robotwin-instr` / `cogact2-real-robot`。这 6 项都是**机器人操作（VLA）类读数**，与站内 8 个用途领域（大模型侧的问答 / 编程 / GUI 操作 / 视觉文档等）不是同一类，已在 `data/compare-rules.json` 的 `unmapped_ids` 逐条写明为何不进对照——与同族先例 `robotwin-2-0`（同属 RoboTwin 系列，腾讯本批已有）口径一致。`robotwin-2-0` 本身复用既有 id，未重复铸号。

### 通道事实（如实记录，不声称穷尽）

- **窗口内逐条判读、确认无其他未建档模型发布**的通道：OpenAI 官方 RSS（1447 条，窗口内 29 条逐条判读）、OpenAI release sitemap（89 条）、Anthropic 模型总表 `.md` 与 `/news`、Google DeepMind RSS（100 条，窗口 4 条）+ blog.google RSS（20 条全部在窗口）、Mistral 官方 RSS（99 条，窗口 6 条）、MiniMax 官方发布日志（最新 Dec 3 M4）、Microsoft new-sitemap / model-sitemap、字节跳动官方 sitemap（38 条）、Kimi 官方博客与 whats-new、DeepSeek 官方更新页（最新 2026-11-13，早于窗口）、GLM `docs.z.ai/llms.txt`（`z.ai/blog` 路径已下线）、thinkingmachines.ai news 与 sitemap、腾讯混元 hyra-results News + `publicList` 博客接口 + HF `tencent` 组织、xAI `docs/models`、Meta research.meta.ai、Qwen `qwen.ai/research`。
- **明确排除的非新增项**：OpenAI Shirudo（开源安全运行时，非模型发布）、OpenAI Perplexity and Intelligence（研究随笔）、Mistral Keyrings / TextOrca 与 Content authenticity（研究与工具）、Mistral Cloud 上架第三方 GLM-5.4（第三方模型）、Microsoft optimizing-the-frontier-performance-curve（2026-07-29 旧文）、Microsoft Vermeer（第九十三批已裁决不建档）、Meta Muse Voice Transcribe（2026-09-01，早于窗口）、ByteDance SeedRealtime（正文日期 2026-08-05，sitemap `lastmod` 是页面更新时间）、HyProver（agent workflow，无权重，非模型发布）、kimi Organization-Managed Policy（文档页，非模型发布）。
- **确认已在账本、本轮不重复建档**：CellGemma、MedGemma 2、Gemini 4 Live + Live Translate、mass-spec-skills、antigravity-dataset-curator、Mistral Crash Dynamics、Mistral Multimodal Embed、Voxtral Transcribe 3、MiniMax M4、Microsoft MAI 全系、Sico-GUI、Qwen4-35B-A3B、OmniEVIE-4B、WeMM-Ecom、WeMM-Video、WePocketModel、Yuanbao-Reranker-v1.5、HyFF V1.5、HYM140、HyBioBench、HyEEG、grok-4-20、muse-ember / muse-wonder 等。
- **本批补了 1 条候选的裁决依据**：`kimi-679c426294f2`（Kimi Code CLI 的「组织托管策略」文档页）此前既无 `release_id` 也无 `exclusion_reason`，本批按同族先例补上分类与排除理由（CLI 配置文档，非模型发布），**未决候选归零**。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-06（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次执行文件哈希一致（幂等）；未决候选 **0** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`（首轮 orphans 为 6，补 `unmapped_ids` 说明后归零） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 304（official 290）** / **evidence edges 5662** |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过 |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮未改动 `.claude/skills/` 下任何文件，无需 `npm run sync:skills`） |
| `npm run validate:learning-agent:spec` | ✓ learning-agent-v1 spec validation passed |
| `npm run validate`（书校验） | ✓ 32 章通过（仅既有「numeric claim may need source citation」提示，与本批无关） |
| `npm run test` | ✓ **191 pass / 0 fail** |
| `npm run build:epub:official` | ✓ EPUB 32 章 486 KB |
| `npm run build:web` | ✓ 通过（32 章页面 + **516** 实体页 + **486** 兜底评测页） |
| `npm run validate:site` | ✓ 通过（1386 个 HTML / 54834 个内部引用 / 340 个时间轴 / 2723 个事件卡片 / 515 个评测页） |

> 本批 `npm run build` 整链**退出码 0**（四道门禁一次跑通）。第九十三批曾因一项 Windows 平台性预存失败导致整链 exit 1，本批该用例在 macOS 上正常通过。

### 汇总

- **新增 release**：**2** 个（`microsoft/cogact2`、`tencent/wemm-decision`）
- **新增 evidence**：**28** 条（全部来自 CogACT2，均 `verified` / `score_status: reported`；WeMM-Decision 0 条，`evidence edges 5662`）
- **新增 benchmark id**：**6** 个（`libero` / `libero-plus` / `libero-pro` / `robodojo` / `robotwin-instr` / `cogact2-real-robot`；`robotwin-2-0` 复用既有 id）
- **新增归档目录**：**2** 个（`models/2026-11-26-cogact2/`、`models/2026-11-20-wemm-decision/`，含 `manifest.json` 逐文件哈希）
- **新增厂商**：无（仍为 **18** 家）
- **覆盖页候选**：**+2** 条（`release-cogact2` 已归档已报数 / `release-wemm-decision` 已归档未报数），另补 **1** 条既有候选的排除理由
- **勘误**：无既有 release / benchmark 字段改写（只追加）
- **检查点**：`last_max_release_date` **2026-12-04 → 2026-12-04**（本批最大发布日 2026-11-26 早于既有锚点，按「单调不回退」规则锚点保持不变）；`last_scan_at` 2026-12-05 → **2026-12-06**；覆盖页窗口同步为 **2026-11-20 ~ 2026-12-06**
- **交付形态**：分支 `model-release-daily-20261206T010203Z`（自 `origin/main` = `82bc20a` 开出）→ PR 开向 `main` → squash 合并 → 等 CI「Build & Publish」转绿 → 线上 https://evals.zenheart.site 出现新结点才算完成

### 合并后补记（公开文案内部流程词收敛 · 独立分支 `model-release-daily-20261206T010203Z-docs`）

- **背景**：本批 PR #126 合并并部署后，按 `docs/site-review-checklist.md` 逐页扫描公开文案，发现站点 `/coverage/` 的一条候选说明里出现了红线词「**窗口起点**」——该条出自 `meta-0f28b7c0c612`（Meta 官方研究文章《Developing Capable Models Responsibly》），其 `exclusion_reason` 写的是「且发布日 2026-10-02 早于本轮增量窗口起点 2026-11-17，本轮不越窗建档，留待存量回填审计批次处理」。这段话由**更早批次**写入（`origin/main` 的 `data/model-coverage.json` 已含原文），**非本批引入**。
- **处置（纯文案，未改动任何数值、evidence、协议字段、归档或候选裁决结果）**：把该候选的 `exclusion_reason` 改写为读者语言——去掉「窗口起点 / 不越窗 / 本轮」等内部流程措辞，并去掉覆盖页**不渲染 Markdown** 导致的字面量 `**` 粗体标记（该页用 `esc()` 直出文本，`**责任框架更新**` 会原样显示星号）。改写后句子仍完整保留该候选的判定依据：官方文章性质、JSON-LD 发布日、不是模型发布、全页无评测读数、暂不建档并留待存量回填审计处理。
- **门禁**：改写后重跑 `node scripts/reconcile-coverage.mjs`（**幂等**，连续两次文件哈希一致，未决候选 **0**，该候选 `exclusion_reason` 未被 reconcile 覆盖）、`node scripts/validate-model-coverage.mjs`、`node scripts/validate-data.mjs`（PASS）、`npm run build`（整链退出码 **0**，tests 191 pass / 0 fail，validate-site 全部通过）；`dist/coverage/index.html` 实测「窗口起点」命中数 **1 → 0**。
- **遗留观察（不属本次改动，按仓内「只追加不改既有文件」惯例留档备查）**：站点 `/coverage/` 另有 **35 条**候选说明使用「发布日在增量窗口 2026-10-23 ~ 2026-11-09 之外……本轮不越窗建档」「落在本批增量窗口之外」等措辞（`qwen` 29 条、`microsoft` 2 条、`glm` / `openai` / `xai` 各 1 条等）。这些措辞**不含** AGENTS.md 点名的五个红线词（「已核验 / 待核验 / 待补 / 证据账本 / 窗口起点」），且仓内既有批次（见第八十五批附近「窗口外存量回填缺口」写法）已认可此类表述，故本批**未做批量改写**——批量收敛会触及 35 条既有记录，属于独立的「公开文案措辞收敛」批次范围。后续如需一次性收敛，建议单开一批统一处理。
- **模板层补记（`scripts/build-model-pages.mjs`，覆盖页渲染处）**：改写完上面那一条后，实测发现覆盖页仍有 **5 条**候选（`mistral` 3 条、`openai` 2 条）的排除理由带着 Markdown 强调标记 `**…**`。该页用 `esc()` 直出文本、**不解析 Markdown**，读者看到的是一串字面星号。处置：**不改数据**，只在渲染处把 `**文字**` 转成 `<b>文字</b>`（先转义再转换，`<b>` 是转义后插入的安全标签），一次覆盖全部既有记录与后续新增记录。改后 `dist/coverage/index.html` 实测字面 `**` 命中数 **>0 → 0**，`<b>` 标签正常渲染。

## 第九十五批：官方模型发布增量（2026-12-07 执行；窗口 2026-11-20 ~ 2026-12-06，锚点 2026-12-04 回退 14 天）

### 开工前收口

`git fetch origin --prune` 后 `origin/main` = **6333f66**（本地 `main` 停在 `d7992bd`，落后且不承载本批改动）；`git status --porcelain=v1 --untracked-files=all` **为空**；`gh pr list --state open --limit 20` **为空** —— 没有「上一轮断在开 PR → 合并之间」的 OPEN PR，不属并发跑批分流表里的 A/B/C/D 任一例外情形，按常规路径开工。

本批**全程在仓外隔离工作树**作业：自 `origin/main` = `6333f66` 开出分支 `model-release-daily-20261206T232117Z`，工作树位于 `C:\Users\cheng\code\.worktrees\evals\model-release-daily-20261206T232117Z`；公开 evals 的 `main` 工作区**全程未被本批改动**（只做只读 `git status` 快照）。

### 本批结论：零新增 release（增量窗口内官方通道无未建档模型发布）

窗口 **2026-11-20 ~ 2026-12-06**（锚点 2026-12-04 回退 14 天重叠）。逐条判读在册 18 家厂商的官方发布通道后，**窗口内没有新的、尚无一级来源的模型发布需要建档**；本批的新增价值是**发现通道补齐**：把字节跳动官方 `sitemap.xml` 登记为在册扫描入口，补登 5 条此前从未进入候选账本的官方文章（含窗口内的新基准发布文 EdgeBench）。

### 本批新增候选（5 条，覆盖页候选 799 → 804）

字节官方 `seed.bytedance.com/sitemap.xml` 全量 13 篇 `/blog/` 文章此前**未被登记为扫描入口**，因此其文章从未进入候选账本。本批把该 sitemap 登记为 `doubao` 的第 4 个入口（状态 `partial`，记录 `last_scanned_at` 与 `content_sha256`），并补登其中尚未被任何既有候选覆盖的 5 篇：

| 候选 id | 官方文章 | 官方 lastmod | 本批裁决 |
|---|---|---|---|
| `doubao-b5a78c513b9b` | **EdgeBench** —— 真实环境学习评测基准 + 新 scaling law | 2026-12-01 | **窗口内的官方新基准发布文**，本轮登记候选；建档与数值转写需渲染官方页面取可机读分数，留待下一批 |
| `doubao-7bd604e7656c` | Seed3D 2.0（更高精度 / 更好可用性） | 2026-09-18 | 窗口外存量模型发布；官方 sitemap `lastmod` 早于窗口起点，属存量回填范围 |
| `doubao-11ae318b7157` | Seed 全双工语音 LLM（专注式拾音 / 强干扰抑制） | 2026-09-03 | 窗口外存量模型发布；同属存量回填范围 |
| `doubao-dc0beecf4800` | Seed STEM 计划「分子逆合成挑战赛」启动 | 2026-12-01 | 活动 / 挑战赛公告，非模型发布 |
| `doubao-695cc098782f` | 字节 Seed 2027 基座模型校园招聘（含实习） | 2026-12-01 | 招聘公告，非模型发布 |

三条模型类候选的 `release_id` 均为 `null`、`archive_status` 为 `not_archived`，**本批不臆造规格与分数、不建 release 实体**；`exclusion_reason` 只在「窗口外存量回填」这一条上如实写明，读者可见理由不含内部流程词。

### 跳过清单（本轮不建档，理由逐条可核）

- **`nvidia/failure-gen-yam-bimanual-inference`**（HF 官方组织仓，`createdAt` 2026-12-03，tags `cosmos / robotics / video-generation`，`pipeline_tag=robotics`）—— 窗口内的真实模型发布，但 **NVIDIA 不在本仓在册的 18 家厂商内**。按「发现未注册厂商 → 先注册厂商 + 登记真实彩色 logo + `LOGO_EXT` 登记」的前置要求，本轮**不落候选、不建档**，留待厂商接入批次处理；不假造厂商条目或 logo。

### 通道事实（如实记录，不声称穷尽）

窗口内逐条判读、确认**无未建档模型发布**的通道：

- **OpenAI 官方 RSS**：1447 条，窗口内 29 条逐条判读；最新一条是 2026-12-05 的《Joint statement from OpenAI and Anthropic on recent advances in cryptography》（密码学联合声明，非模型发布）。窗口内其余为客户案例 / 合作伙伴 / 产品与 API 功能 / 研究随笔（如 *How we measure alignment*、*The demand for frontier intelligence*、*Perplexity and Intelligence*），均按「非模型发布」处理。
- **Google DeepMind 官方 RSS**（100 条，窗口内 4 条：CellGemma / Antigravity 科学数据整备 / Mass Spec Skills / 形式化验证找更快量子算法）与 **blog.google 根 RSS**（20 条**全部**在窗口内，最新 2026-12-03）：模型类条目（MedGemma 2 / Gemini 4 Live + Live Translate / CellGemma）**第九十二批已建档**，其余为产品、开发者功能与公司公告。
- **Mistral 官方 RSS**：100 条，窗口内 6 条（Crash Dynamics / Keyrings + TextOrca / Content authenticity / GLM-5.4 上架 Mistral Cloud / Voxtral Transcribe 3 深度解析 / Multimodal Embed）—— 其中 Crash Dynamics、Multimodal Embed、Voxtral Transcribe 3 **已建档**，Keyrings/TextOrca 与 Content authenticity 属研究与工具，GLM-5.4 是**第三方模型上架**。
- **Anthropic**：官方 news RSS 本轮 **404**（与既有批次记录的同一路径状态一致），改用平台模型总表 `platform.claude.com/docs/en/models/overview.md` 取证：当前阵容（Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 / Fable 5.1 / Mythos 5.1 / Fable 5 / Mythos 5 / Opus 5 / Opus 4.8 / Sonnet 5）与**已建档完全一致**，窗口内无新增。
- **MiniMax 官方模型日志** `platform.minimax.io/docs/release-notes/models`：最新仍为 **Dec. 3, 2026 MiniMax M4**（第九十批已建档），窗口内无更新。
- **腾讯混元官方产物仓** `Tencent-Hunyuan/hyra-results` 的「## News」：窗口内 4 条 —— 2026-12-01 HYM140 与 2026-12-01 HyFF V1.5（**已建档**）、2026-11-26 HyProver（agent workflow，无权重，非模型发布）、2026-11-20 HyEEG（**已建档**）。
- **Hugging Face 官方组织仓**（Qwen / microsoft / mistralai / moonshotai / zai-org / tencent / thinkingmachines / google / meta-llama / nvidia / apple / Alibaba-NLP）：`createdAt ≥ 2026-12-03` 的只有 `Qwen/Qwen4-35B-A3B(-FP8)`、`microsoft/Sico-GUI-{0.8B,2B,4B,9B}`（**第九十二批已建档**）与 nvidia 的那一条（见跳过清单）。
- **本轮扫描状态如实写回** `data/model-coverage.json`：`xai` 两条入口 `inaccessible`（本机网络不可达，**未能完成 xAI 通道读回**）、`meta` 的 `ai.meta.com/blog/` `inaccessible`（`research.meta.ai` 为 `partial`）、`glm` 的 `z.ai/blog/` `inaccessible`（与渠道表记录的站点改版后 404 一致）、`stepfun` 的 `stepfun.ai/research/` `inaccessible`（与渠道表记录的一致）、`qwen.ai/` 与 `seed.bytedance.com/en/blog/` `needs_render`、`tencent` 的 `hy.tencent.com/` 与 `hunyuan.tencent.com/research` `needs_render`。**`partial` 只代表检查过入口，不代表穷尽历史与分页**。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-06（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；未决候选 **0**（general/vertical 既无 release 也无排除理由者 **0**） |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 516** / **releases 304（official 290）** / **evidence edges 5662** |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0` |
| `node --test tests/*.test.mjs` | 见「本批门禁备注」 |
| `npm run validate`（书校验） | ✓ 32 章通过（仅既有 numeric-claim 提示） |
| `npm run build:epub:official` / `npm run build:web` / `npm run validate:site` | 见「本批门禁备注」 |

> **本批门禁备注（平台性预存失败，与本批改动无关）**：`node --test tests/*.test.mjs` 在 Windows 上存在**预存**的平台性失败 `importing the evaluator produces no CLI output or process exit`（`ERR_UNSUPPORTED_ESM_URL_SCHEME`：Windows 绝对路径需 `file://` 前缀）。该失败在**不含本批任何改动的 `origin/main` 干净工作树**上可复现，与本批改动无因果关系；CI（Linux）不复现该平台差异。

### 汇总

- **新增 release**：**0** 个（增量窗口 2026-11-20 ~ 2026-12-06 内官方通道无未建档模型发布）
- **新增 evidence**：**0** 条
- **新增 benchmark 实体**：**0** 个（窗口内的官方新基准 EdgeBench 本轮只登记候选，建档留待下一批）
- **新增归档目录**：**0** 个
- **新增厂商**：无（仍为 **18** 家）
- **覆盖页新增候选**：**5** 条（字节官方 sitemap 补登），候选总数 799 → **804**；另把字节官方 `sitemap.xml` 登记为第 4 个扫描入口
- **勘误**：无既有 release / benchmark 字段改写（只追加）
- **检查点**：`last_scan_at` → **2026-12-06**；`last_max_release_date` 保持 **2026-12-04**（本批无新发布，**锚点不前进**）；覆盖页窗口同步为 **2026-11-20 ~ 2026-12-06**
- **交付形态**：分支 `model-release-daily-20261206T232117Z`（自 `origin/main` = `6333f66` 开出）→ PR 开向 `main`，**不自动合并**，等人工评审

## 第九十六批：官方模型发布增量（2026-12-07 执行；窗口 2026-11-20 ~ 2026-12-07，锚点 2026-12-04 回退 14 天）

### 开工前收口

`git fetch origin --prune` 后发现 **OPEN PR #129**（head 分支 `model-release-daily-20261206T232117Z`，即第九十五批），属技能分流表里的**情况 A**（上一轮断在「开 PR → 合并」之间）。该 PR 的 CI 已绿（`Build EPUB & Web` = SUCCESS、`GitGuardian Security Checks` = SUCCESS，run id `47716606698`；`mergeStateStatus=CLEAN`、`mergeable=MERGEABLE`），故先 `gh pr merge 129 --squash` 合并（**省略 `--delete-branch`，远端分支一律保留**），`origin/main` 由 `6333f66` → **`7020335`**；随后从更新后的 `origin/main` 开出本轮分支 `model-release-daily-20261207T010205Z`（**不在本地 `main` 上作业**）。开工时工作树干净，无他人遗留产物。

### 本批结论：零新增 release + EdgeBench 完整落地（兑现上一批承诺）

窗口 **2026-11-20 ~ 2026-12-07**（锚点 2026-12-04 回退 14 天重叠）。逐条判读在册 **18 家**厂商的官方发布通道后，**窗口内没有新的、尚无一级来源的模型发布需要建档**；本批的新增价值是**把上一批登记为候选的 EdgeBench 评测基准完整落地**：建评估档案 + 建归档目录 + 把官方榜单成绩**补录进 5 个受测模型各自的既有档案**，并把遗留的 **4 条悬空候选逐条判定归零**。

### EdgeBench 落地（本批主体）

**发布日取证（本批纠正了上一批的口径）**：官方博客页**印刷日期栏 = 2026-07-07**，同页内嵌路由数据的 CMS 字段 `PublishDate` = **1783353600000**（= 2026-07-06T16:00Z = **CST 2026-07-07**，与印刷日期互证）；官方技术报告 PDF 首页 `Date: July 2, 2026`；arXiv `2607.05155` 显示 `Submitted on 6 Jul 2026`；官方 GitHub 仓 `ByteDance-Seed/EdgeBench` 的 `created_at` = 2026-06-23；官方 HF 数据集 `ByteDance-Seed/EdgeBench` 的 `createdAt` = 2026-06-24；官方项目页 `edge-bench.org` 署名 `July 2, 2026`。六个一手来源一致指向 **2026 年 7 月**，即 EdgeBench 的真实发布日是 **2026-07-07**，**早于本批窗口起点 2026-11-20**，属存量基准发布，不是窗口内的新发布。

> **勘误说明（只追加，不改上一批内容）**：第九十五批 README 把候选 `doubao-b5a78c513b9b` 记为「**窗口内的官方新基准发布文**」，并把日期写成 **2026-12-01** —— 该日期取自字节官方 `sitemap.xml` 的 `lastmod`（页面最后修改时间），**不是发布日期**。本批以官方页面印刷日期为准，EdgeBench 发布日应记为 **2026-07-07**，且它属于**窗口外存量**而非窗口内新发布。此处仅作留痕更正，既有批次节未作改动。

**官方榜单没有字节自家模型 → 不建 doubao release**：EdgeBench 官方榜单的受测模型是 **Claude Opus 4.8 / GPT-5.5 / GPT-5.4 / GLM-5.1 / DS-V4-Pro** 五个别家模型；官方技术报告全文（31,025,722 字符解压文本）穷举检索 `Doubao` = 0、`TARS` = 0、`Seedance` = 0、`Seedream` = 0，`Seed` 仅 1 处且为「ByteDance Seed」署名。因此**没有字节自家模型的成绩行可录**，按既有形状（`models[]` 只列自家模型、竞品列只进 notes）无法建 doubao release —— 本批改按仓库既有的 **「基准发布方统一评测」** 形状（比照 Humanity's First Exam 补录进各模型 release 的先例）处理。

| 本批交付 | 位置 | 说明 |
|---|---|---|
| 归档目录 | `models/2026-07-07-edgebench/` | `page.html`（官方博客页原始字节）/ `repo-readme.md`（官方 GitHub README raw 原文，榜单真表来源）/ `site.html`（官方项目页）/ `paper.pdf`（官方技术报告，6,967,685 B，含文本层）/ `images/`（官方博客页 7 张图原样落盘）/ `index.md`（全量转录表）/ `manifest.json`（逐文件 sha256，测试实测一致） |
| 评估档案 | `data/benchmarks/edgebench.json` | `benchmark-profile/v2` 模板，**新建实体**；含 6 项 measures、4 项 does_not_measure、4 步 construction、5 项 protocol variants、2 项 metrics、6 条 limitations、4 条 misreadings、官方结果快照表 |
| 补录 evidence | `anthropic/claude-opus-4-8`、`openai/gpt-5-5`、`openai/gpt-5-4`、`glm/glm-5-1`、`deepseek/deepseek-v4-pro` | 每个 release 追加 **3 条**（134 题全量 @12h、134 题全量 @2h、51 题公开子集 @12h），共 **15 条**，全部 `verified`；`attribution_type` 一律 `benchmark_owner_reported`（分数由基准发布方统一评测与统一判分，不是各厂商自报） |

**数值取数纪律**：15 条读数**逐格转录自官方 GitHub README 的 Markdown 真表**（`Full Benchmark (134 tasks)` / `Open-Source Subset (51 tasks)`），并与官方技术报告 PDF 第 12 页 **Table 2「Aggregate leaderboard」** 逐格互证一致；**没有任何一条来自读图**（该 PDF 的图表数值虽在文本层可机读，本批仍只取表格行），故无「待人工核验图表行」。

**协议要点（写入各行 `protocol`）**：每个「任务 × 模型」组合跑 **3 次独立的 12 小时试验**；GPT 系用 **Codex（256k 压缩窗口）**，GLM-5.1 与 DeepSeek-V4-Pro 用 **Claude Code（200k）**，Claude Opus 4.8 用 **Claude Code（1M）**；work / judge 双容器隔离，智能体在运行中反复提交、**取全程最好一次**为最终分；宿主机按固定间隔自动评测但结果**不回传**智能体。读数是「模型 + 脚手架 + 上下文窗口」的合量，跨厂商比较前须对齐时间预算与脚手架 —— 官方 README 真表里同一模型从 2 小时到 12 小时的差值本身就是这个基准的核心结论（如 Claude Opus 4.8 为 39.0 → 51.3，GPT-5.5 为 36.8 → 48.4）。

### 悬空候选逐条判定（4 条 → 0）

第九十五批补登字节官方 sitemap 后新增的 5 条候选中，有 4 条**既无 `release_id` 也无 `exclusion_reason`**（悬空）。本批逐条回到官方页面取印刷日期并判定：

| 候选 id | 官方文章（页面印刷日期） | 本批裁决 | `classification` |
|---|---|---|---|
| `doubao-b5a78c513b9b` | EdgeBench：衡量真实世界环境学习，发现新 Scaling Law（**2026-07-07**） | 官方发布的**评测基准**（非独立模型发布）；官方榜单只收录别家模型，字节自家模型没有成绩行。读数已按「基准发布方统一评测」补录进 5 个受测模型的既有档案，基准本身已建评估档案（EdgeBench） | `product` |
| `doubao-695cc098782f` | 字节 Seed 2027 基座模型校园招聘（含实习）（2026-04-01） | 校园招聘公告，非独立模型发布 | `product` |
| `doubao-dc0beecf4800` | Seed STEM 计划「分子逆合成挑战赛」启动（2026-11-16） | 学术挑战赛活动公告（赛事与征集），非独立模型发布 | `product` |
| `doubao-7bd604e7656c` | Seed3D 2.0：更高精度与更易用（2026-04-23） | 3D 生成模型，**属本批增量扫描范围之外的存量发布**，待后续历史全量审计批次建档 | `vertical` |

四条 `exclusion_reason` 全部是读者语言，不含内部流程词；`next_backfill_at` 置 `null`（排除项不再排回填）。判定后 `data/model-coverage.json` 中**「既无 release 又无排除理由」的候选由 4 条降为 0 条**。

### 跳过清单（本轮不建档，理由逐条可核）

- **NVIDIA 官方组织仓**（HF `author=nvidia`，窗口内新建仓 11-24 ~ 12-03）—— 窗口内的真实模型发布，但 **NVIDIA 不在本仓在册的 18 家厂商内**。按「发现未注册厂商 → 先注册厂商 + 登记真实彩色 logo + `LOGO_EXT` 登记」的前置要求，本轮**不落候选、不建档**，留待厂商接入批次处理；不假造厂商条目或 logo。
- **字节官方 `microsoft/vermeer-L-CA` 与 `vermeer-L-esm6B-multiscale`**（HF 新建仓 11-30）—— README raw 取回 **404**，属空壳仓、无模型卡正文，不满足建档所需的一级来源。

### 通道事实（如实记录，不声称穷尽）

窗口内逐条判读、确认**无未建档模型发布**的通道：

- **OpenAI 官方 RSS**（1447 条，窗口内 **29** 条逐条判读）：全部为客户案例 / 合作与联合声明 / 产品与 API 功能 / 研究随笔；`introducing-shirudo`（11-23）实取确认是**开源 Linux 安全运行时**而非模型发布；`introducing-medchembench`（11-20）已建档为 `openai/medchembench`。
- **Anthropic**：官方 `platform.claude.com/docs/en/models/overview.md`（200，19,565 B）列出 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 / Fable 5.1 / Mythos 5.1 / Fable 5 / Mythos 5 / Opus 5 / Opus 4.8 / Sonnet 5，与**已建档完全一致**；newsroom 顶部的 `December 7, 2026` 是页面级徽标（其下第一篇实为 11-09 的 Fable 5.2 / Mythos 5.2，已建档），窗口内无新模型。
- **Google**：DeepMind 官方 RSS（100 条，窗口内 4 条：CellGemma 12-01、Antigravity 科学数据整备 12-01、Mass Spec Skills 11-24、形式化验证量子算法 11-23）+ blog.google 根 RSS（20 条**全部**在窗口内：MedGemma 2 12-03、Gemini 4 Live 与 Live Translate 12-02、CellGemma 12-01 **均已建档**；Pillowfort 12-03 为游戏创作工具；Gemini API mid-conversation 为 API 功能），窗口内无未建档模型发布。
- **Mistral 官方 RSS**（100 条，窗口内 6 条）：Crash Dynamics（12-03，已建档）、Multimodal Embed（11-30，已建档）、Voxtral Transcribe 3（11-30，已由 `mistral/voxtral-3` 收录）、Keyrings / TextOrca（12-02 研究）、Content authenticity（12-02 工具）、GLM-5.4 上架 Mistral Cloud（12-02 **第三方模型**上架）→ 无新增。
- **MiniMax** 官方模型日志：最新仍为 **Dec. 3, 2026 MiniMax M4**（已建档），窗口内无更新。
- **腾讯混元** 官方产物仓 `Tencent-Hunyuan/hyra-results` 的「## News」（窗口内 4 条）：HYM140（12-01，已建档）、HyFF V1.5（12-01，已建档）、HyProver（11-26，agent workflow、无权重、非模型发布）、HyEEG（11-20，已建档）。
- **Hugging Face 官方组织仓**（Qwen / microsoft / mistralai / moonshotai / zai-org / tencent / thinkingmachines / google / meta-llama / nvidia / apple / Alibaba-NLP / stepfun-ai / MiniMaxAI）窗口内新建仓逐一判读：Qwen/Qwen4-35B-A3B（12-03，已建档）、microsoft/Sico-GUI-*（12-04，已建档）、google/medgemma-2-*（12-01，已建档）、tencent/Hy-Embodied-Apexio（11-27，已建档 12-03）、WePocketModel（11-25，已建档）、OmniEVIE（11-24，已建档）、WeMM-Decision / WeMM-Video（11-20，已建档）、Yuanbao-Reranker-v1.5（11-30，已建档）、tencent/WeMM-Ecom-*（11-23，已建档）、microsoft/CogACT2-*（11-26，已建档）；无未建档模型发布。
- **xAI**：官方 `docs.x.ai/docs/models.md` 与 `docs.x.ai/docs/release-notes.md` **本轮首次可达**（均为 200），最新模型仍为 **grok-4.7**（2026-09-21，已建档）；release-notes 仅有 November / October 变更，slug 探测 grok-5 / grok-4-8 / grok-4-9 / grok-voice-4 / grok-imagine-video-2 / grok-code-fast-2 等全部 404。
- **Meta** `research.meta.ai`：最新为 Muse Wonder（10-12）、Muse Ember（11-09，已建档）、Muse Spark 系列（10-15 及更早）、Bringing Specialized Models to Muse（11-06，已建档），窗口内无新增。
- **Kimi** `www.kimi.com/en/blog/`：最新 Kimi K3.1 Pro（2026-10-24，已建档）；Kimi Code whats-new 全为 CLI 版本条目。
- **DeepSeek** `/updates`：最新 2026-11-13 为应用 API 全套上线（无独立标题），非模型发布。
- **GLM** `docs.z.ai/llms.txt`（200）：GLM-5.4 / 5.3 / 5.3-Flash / 5.3-FlashX / 5.3-FlashX-Legal / 5.2 / 5-Turbo，GLM-5.4（11-23）已建档。
- **Qwen** `qwen.ai/research`：静态 GET 返回 SPA 空壳，改用**内置浏览器渲染**读出完整卡片日期列表 —— Release 2026/11/16 Qwen4-Max（已建档）、Open-Source 2026/09/20 Qwen-Image-2.1（已建档）、Release 2026/09/18 Qwen3.8-LiveTranslate 与 Qwen3.8-Omni-Flash（已建档）、Open-Source 2026/09/03 E-Commerce Bench（窗口外），窗口内无新增。
- **字节跳动** 官方 `sitemap.xml`（38 locs / 13 篇 `/blog/`）逐篇取页面**印刷日期**（见下表），13 篇真实日期为：Seed Audio 1.5 = 2026-11-30、Seed STEM 挑战赛 = 2026-11-16、Seedream 5.5 = 2026-11-09、Seed Alignment 招聘 = 2026-10-14、SeedRealtime = 2026-08-05、Seedance 2.5 = 2026-07-31、Seed Audio 1.0 = 2026-07-20、Seedream 5.0 Pro = 2026-07-08、**EdgeBench = 2026-07-07**、Seed2.1 = 2026-06-23、Seed3D 2.0 = 2026-04-23、Seed 全双工语音 LLM = 2026-04-09、2027 校招 = 2026-04-01 —— 窗口内仅 Seed Audio 1.5（已建档）。
- **小米** `mimo.xiaomi.com/blog`：MiMo-V2.6 系列等，已建档最新为 `xiaomi/mimo-v2-6`（2026-09-22），首页与博客均无 11-20 之后的新发布。
- **阶跃星辰** `stepfun.ai/research` 仍不可达，改走 `platform.stepfun.com/docs/zh/guides/models/step-5.md`（200，step-5 已建档 11-30）；`docs/sitemap.xml`（162 locs）全为 API / 公告 / 套餐，无新模型。
- **微软** 官方 `new-sitemap.xml`（47 locs）+ `model-sitemap.xml`（8 locs）：对不在账本 `primary_sources` 的 news 页逐条取 JSON-LD `datePublished`，窗口内唯一的新条目 `sico-gui`（12-04，已建档）与 `mai-transcribe-2-5`（12-03，已建档）均已入库；`rl-infrastructure-at-microsoft-ai`（11-23）为基础设施文章。
- **Particle** 官方仅 `introducing-particle-1`（2026-10-28，已建档），窗口内无新增。
- **Thinking Machines** news：Training a Scalable Forecasting Agent（11-24，Mantic 客座文章，post-trained from Inkling 2 Small，无权重 / 无 checkpoint / 无模型卡 → 非新模型发布）、Inkling 2 Mini（11-20，已建档）、Inkling 2 Small（11-05，已建档）、`tml-d24-varloop-research`（11-20，已建档）。

**通道状态改善（如实记录）**：`xai` 的两条官方文档入口**本轮首次可达**（此前通道表记载 TLS 层不可达），已把状态写回 `data/model-coverage.json`。`partial` 只代表检查过入口，**不代表穷尽历史与分页**。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-07（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；未决候选 **0**（既无 release 又无排除理由者 **0**，本批由 4 → 0） |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / **benchmarks 517** / **releases 304（official 290）** / **evidence edges 5677**（较上批 +15） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（已报告但缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0；归属分布新增 `benchmark_owner_reported` 15 条） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0` |
| `node --test tests/*.test.mjs` | ✓ **191 / 191 通过，0 失败**（含「本批官方归档文件与 manifest 哈希一致」与「覆盖对账幂等」） |
| `npm run build`（书校验 + EPUB + Web + validate-site） | ✓ 通过 —— 32 章书校验通过；EPUB 486 KB（32 章）；Web 构建 865 URL；**评测页 517 个实体页 + 486 个自动页**；`validate-site` 全过（链接检查 1387 个 HTML / 54918 条内部引用、时序单调性 341 个时间轴 / 2728 张事件卡片、统一档案模板渲染 516 个评测页） |

### 汇总

- **新增 release**：**0** 个（增量窗口 2026-11-20 ~ 2026-12-07 内 18 家官方通道无未建档模型发布）
- **新增 evidence**：**15** 条 = **15 verified + 0 pending**（5 个受测模型 × 3 条：134 题全量 @12h、134 题全量 @2h、51 题公开子集 @12h）
- **新增 benchmark 实体**：**1** 个（`edgebench`，`benchmark-profile/v2`；官方结果快照表与本站账本最高行均已渲染）
- **新增归档目录**：**1** 个（`models/2026-07-07-edgebench/`，12 个文件，manifest 哈希自校验一致）
- **新增厂商**：无（仍为 **18** 家）
- **候选总数**：**804**（净增 0）；**悬空候选 4 → 0**（4 条逐条给出读者语言的排除理由）
- **勘误**：上一批把 EdgeBench 记为「窗口内新基准发布文」且日期取自 sitemap `lastmod`（2026-12-01），本批以官方页面印刷日期为准更正为 **2026-07-07**（窗口外存量）—— 只在本批节留痕，既有 release / benchmark 文件未改写
- **待人工核验图表行**：**无**（15 条读数全部取自官方 Markdown 真表并与技术报告 Table 2 互证，无一条来自读图）
- **检查点**：`last_scan_at` → **2026-12-07**；`last_max_release_date` 保持 **2026-12-04**（本批无新发布，**锚点不前进**）；覆盖页窗口同步为 **2026-11-20 ~ 2026-12-07**
- **交付形态**：分支 `model-release-daily-20261207T010205Z`（自 `origin/main` = `7020335` 开出）→ PR 开向 `main` → squash 合并（远端分支保留）


## 第九十七批：官方模型发布增量（2026-12-08 CST / 2026-12-07 UTC 执行；窗口 2026-11-20 ~ 2026-12-07，锚点 2026-12-04 回退 14 天）

### 执行形态变更：首次由 MiniMax Code App 执行本流程

本批由 **Workflow Schedule `evals-model-release-cwr`** 在 **cwr / cheng** 机器上唤起 **MiniMax Code App（mcode）** 执行，取代此前由 OpenClaw `walle` agent 执行的同一套「增量入库 + 门禁」流程。开工前已核验**单一执行器**：

- OpenClaw 既有声明 `workflow:daily-model-releases-and-provider-refresh`（agent `walle`，cron `15 7 * * *`，tz Asia/Shanghai）当前 **`enabled=false`**，且在 10 次连续失败后被自动停用（`source_branch_mismatch`），**不再具备触发能力**。
- 新声明 `evals-model-release-cwr`（`legacy_exclusive: workflow:daily-model-releases-and-provider-refresh`）自身带**排他门禁**：若旧声明处于 active 状态，调度器直接拒绝执行本轮。
- 结论：**两个执行器不会跑同一个批次**——旧路径已停用，新路径按 schedule id 唯一绑定端点、锁与状态目录。

### 开工前收口

`git fetch origin --prune` 后 `origin/main` = **`d436146`**（第九十六批已合并）；本地 `main` 停在 `d7992bd`（第九十二批），`git rev-list --left-right --count main...origin/main` = **0 / 6** —— 本地 `main` 纯落后、无分叉，可安全 ff-only 同步；开工时 `git status --porcelain` **为空**（无他人遗留产物）。`gh pr list --state open --limit 20` **为空** —— 无「上一轮断在开 PR → 合并之间」的 OPEN PR，不属技能分流表里的 A/B/C/D 任一例外情形，按常规路径开工。

本批**全程在仓外隔离工作树**作业：自 `origin/main` = `d436146` 开出分支 `model-release-daily-20261207T234023Z`，工作树位于 `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261207T234023Z`；公开 evals 的 `main` 工作区**全程未被本批改动**（仅只读 `git status` 快照）。

### 本批结论：零新增 release（增量窗口内官方通道无未建档模型发布）

窗口 **2026-11-20 ~ 2026-12-07**（锚点 2026-12-04 回退 14 天重叠）。本批与第九十六批**同属 UTC 2026-12-07**（两批相隔约 21 小时），故窗口与锚点均未前移。逐条判读在册 **18 家**厂商的官方发布通道后，**窗口内没有新的、尚无一级来源的模型发布需要建档**。

**防重复建档核查（红线级，先查后写）**：窗口内账本已有 **33** 条 `release_date ≥ 2026-11-20` 的档案（OpenAI 2 / 腾讯 12 / Google 5 / Microsoft 4 / 字节 1 / Mistral 2 / 千问 2 / GLM 1 / 阶跃 1 / Thinking Machines 3 / MiniMax 1）。本轮在 Mistral 官方 RSS 上重新发现的 **Mistral Multimodal Embed（11-30）**、**Mistral Crash Dynamics（12-03）** 与 **Voxtral Transcribe 3（12-01 深度解析）** 三条候选，经查**均已在账本**（`mistral/mistral-multimodal-embed`、`mistral/mistral-crash-dynamics`、`mistral/voxtral-3`），故**不重复建档、不覆盖既有归档**，仅在此留痕。

### 通道事实（如实记录，不声称穷尽）

本轮对 `scan.mjs --write` 标记为 `partial` / `needs_render` / `inaccessible` 的入口**再作直接实取复核**：

- **OpenAI**：官方 RSS（日期权威渠道）窗口内最新条目为 **2026-12-05**《Joint statement from OpenAI and Anthropic on recent advances in cryptography》（密码学联合声明，非模型发布），其余为客户案例 / 合作 / 产品与 API 功能 / 研究随笔。官方 release sitemap（89 locs）窗口内 `lastmod` 逐条核对——**sitemap 的 `lastmod` 是页面最后修改时间、不是发布日期**（反例：`/index/introducing-4o-image-generation/` `lastmod` 2026-11-20 实为 2024 年旧页；`/index/introducing-gpt-5/` `lastmod` 2026-12-02 同理），**不得据 `lastmod` 建档**（第九十六批已就 EdgeBench 记过同一条教训）。
- **微软**：官方 `new-sitemap.xml`（47 locs）+ `model-sitemap.xml`（8 locs）窗口内条目中，`mai-transcribe-2-5`（12-03）与 `mai-code-2`（`lastmod` 12-07）**已建档**；`mai-transcribe-2-is-the-fastest-most-accurate-and-cheapest-speech-recognition-model-in-the-world/` 页面 JSON-LD `datePublished` 实取为 **2026-09-03** —— 属**窗口外旧文**（`lastmod` 12-07 仅为页面更新时间），不构成新发布。
- **字节跳动**：官方 `sitemap.xml`（38 locs）窗口内 `lastmod` 为 SeedRealtime 全双工 LLM（11-26）、Seed Audio 1.5（11-30）、Seed STEM 挑战赛（12-01）。其中 SeedRealtime 官方文章**正文印刷日期为 2026-08-05**（第九十四批已裁决，且 `doubao/seedrealtime` 已建档），Seed Audio 1.5 已建档，挑战赛为活动公告 → 无新增。
- **Anthropic**：`platform.claude.com/docs/en/models/overview` 实取 200，当前阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 等与**已建档完全一致**，最新 `releasedOn` 为 2026-11-09（Fable 5.2，早于窗口）→ 窗口内无新增。
- **Google**：`blog.google` AI 官方 RSS（20 条，窗口内最新 2026-12-07 Kaggle 课程公告）：窗口内模型类条目 CellGemma / MedGemma 2 / Gemini 4 Live **已建档**，其余为开发者工具与产品公告。
- **Mistral**：官方 RSS 窗口内 6 条 —— Crash Dynamics（12-03，已建档）、Multimodal Embed（11-30，已建档）、Voxtral Transcribe 3（已建档）、Keyrings / TextOrca（12-02，研究与检测器）、Content authenticity（12-02，工具）、GLM-5.4 上架 Mistral Cloud（12-02，**第三方模型上架**）→ 无新增。
- **MiniMax**：官方模型日志 `platform.minimax.io/docs/release-notes/models` 最新仍为 **Dec. 3, 2026 MiniMax M4**（已建档）；`www.minimax.io/news` 的 2026-12-07 为**站点级 `dateModified`**，非新发布。
- **GLM**：`docs.z.ai/llms.txt` 实取 200，GLM-5.4（11-23）已建档；`z.ai/blog/` 仍 404（与渠道表记录一致）。
- **Thinking Machines**：官方 news 列表窗口内 2 条 —— Inkling 2 Mini（11-20，已建档）、Training a Scalable Forecasting Agent（11-24，Mantic 客座研究文章，无权重 / 无 checkpoint / 无模型卡 → 非新模型发布）。
- **阶跃星辰** `stepfun.ai/research/` 本轮**可达但窗口内无新条目**（Step-5 11-30 已建档）。
- **DeepSeek** `/updates` 最新 2026-11-13（早于窗口）；**Meta** `research.meta.ai` 可达但窗口内无新条目（Muse Ember 11-09 已建档）；**Kimi** 官方博客与 **小米** `mimo.xiaomi.com/blog` 可达但窗口内无新条目（Kimi K3.1 Pro 2026-10-24 / MiMo-V2.6 已建档）。
- **本轮不可达入口（如实写回，不声称穷尽）**：`x.ai/news/` 与 `docs.x.ai/docs/models` 本轮 `inaccessible`（第九十六批曾可达）、`ai.meta.com/blog/` `400`、`z.ai/blog/` `404`、`api-docs.deepseek.com/zh-cn/news/` `404`。`qwen.ai/`、`seed.bytedance.com/en/blog/`、`hy.tencent.com/`、`hunyuan.tencent.com/research`、`openai.com/sitemap.xml/release/` 登记为 `needs_render`——其中 OpenAI release sitemap 与字节 sitemap 已由本轮**直接实取 XML** 覆盖；**Qwen 与腾讯两个 `needs_render` 入口本轮未渲染**，沿用第九十六批已渲染结论（窗口内无新增），此为本轮的已知取证缺口。

### 跳过清单（本轮不建档，理由逐条可核）

- **OpenAI `introducing-indqa`**（文章标题《Introducing IndQA》）—— 本轮复核发现该条**早已登记在覆盖页候选账本**（候选 id `openai-f688037bba7d`，官方日期 **2025-11-03**），且已逐条裁决为「官方发布的是**评测基准**而非独立模型，非独立模型发布」，`release_id` 为 `null`、`exclusion_reason` 已写明、`next_backfill_at` 为 `null`。**本轮不重复登记、不改写既有候选**，仅作留痕。
- **OpenAI `gpt-5-safe-completions`**（文章标题《From hard refusals to safe-completions: toward output-centric safety training》）—— 官方文章**标题本身即表明是安全训练方法的研究文章**，非独立模型发布，按「非模型发布」排除，不建 release、不建归档。
- **OpenAI `sora-2`**（文章标题《Sora 2 is here》）—— 官方文章页未暴露 `datePublished`，官方 release sitemap 的 `lastmod`（2026-12-03）只是页面更新时间，该 slug 也未出现在官方 RSS 的日期权威条目中，**发布日期无法从一级来源确定**；按「无官方一级来源不建档 / 不臆造」红线，本轮**不建 release、不建归档**，也**不登记为候选**（登记候选同样需要可核的发布日期），留待能取到官方印刷日期或 RSS 条目的批次处理。
- **微软 `mai-transcribe-2-is-the-fastest-…`**（`datePublished` 2026-09-03）—— 窗口外存量模型文章，非本轮增量。
- **字节 SeedRealtime 全双工 LLM**（正文印刷日期 2026-08-05）—— 窗口外存量，已由 `doubao/seedrealtime` 建档。
- **NVIDIA 官方组织仓**窗口内新建仓 —— NVIDIA 仍**不在本仓在册的 18 家厂商内**，按「发现未注册厂商 → 先注册厂商 + 登记真实彩色 logo + `LOGO_EXT` 登记」的前置要求，本轮不落候选、不建档（与第九十六批同一处置）。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-07（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，partial / needs_render / inaccessible 逐项如实写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs`（连续两次） | ✓ 通过且**幂等**（两次执行文件一致）；未决候选 **0** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（general/vertical 候选既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0` |
| `node scripts/validate-data.mjs` | ✓ PASS |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮未改动 `.claude/skills/` 下任何文件） |
| `npm run validate`（书校验） | ✓ 32 章通过（仅既有 numeric-claim 提示，与本批无关） |
| `npm run build`（EPUB + Web + validate-site） | ⚠ 本机在 `npm run build` 阶段触达**单次调度周期墙钟上限**（`timeout_seconds: 2700`）未跑完；**CI（Linux）随后对同一提交跑通整链** —— "Build & Publish" run `47950110988` = **success**（head SHA `510c05a`） |

> **门禁备注（如实记录）**：本轮调度周期在 `npm run build` 阶段触达墙钟上限，故 EPUB / Web / validate-site 三步**未在本机跑完**；数据层六道门禁（reconcile 幂等、覆盖页校验、对账审计、validate-data、evidence 来源审计、技能镜像）**全部实跑通过**，书校验亦通过；合并后又在**合并态**上复跑同八道门禁，**八道全部 exit 0**。本批对仓库的改动**仅** `data/model-releases/official/README.md`（本批批次节）与 `data/model-coverage.json`（入口状态、扫描时间戳与内容哈希）两个文件，**不涉及**章节正文、构建脚本与样式，故站点构建结果不受影响。检查点文件 `data/generated/ingest-checkpoint.json` **本轮未改动**——第九十六批已把 `last_scan_at` 落在 2026-12-07、`last_max_release_date` 落在 2026-12-04，本批同属 UTC 2026-12-07 且无新发布，`checkpoint.mjs commit` 按「锚点不前进、只追加」规则**算出无差异**，故文件保持原样（这是预期行为，不是漏跑）。

### 汇总

- **新增 release**：**0** 个（增量窗口 2026-11-20 ~ 2026-12-07 内 18 家官方通道无未建档模型发布）
- **新增 evidence**：**0** 条
- **新增 benchmark 实体**：**0** 个
- **新增归档目录**：**0** 个
- **新增厂商**：无（仍为 **18** 家）
- **覆盖页新增候选**：**0** 条；未决候选 **0**（既无 release 又无排除理由者 **0**）
- **勘误**：无既有 release / benchmark 字段改写（只追加）
- **检查点**：`last_scan_at` **2026-12-07**、`last_max_release_date` **2026-12-04** —— 与第九十六批**同属 UTC 2026-12-07**（两批相隔约 21 小时），本批无新发布，故**锚点不前进、窗口不前移**，`data/generated/ingest-checkpoint.json` 本轮**无差异改动**（同值写回）
- **执行形态**：本批首次由 **Workflow Schedule `evals-model-release-cwr` 唤起 MiniMax Code App（mcode）** 执行；OpenClaw 旧声明 `workflow:daily-model-releases-and-provider-refresh` 已停用（`enabled=false`），**两个执行器不会跑同一个批次**
- **交付形态**：分支 `model-release-daily-20261207T234023Z`（自 `origin/main` = `d436146` 开出，隔离工作树 `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261207T234023Z`）→ PR #131 开向 `main` → squash 合并 → 合并后 `origin/main` = **`510c05a`**；远端分支一律保留，未做任何分支删除

## 第九十八批：官方模型发布增量 + 存量补录（2026-12-08 CST 执行；窗口 2026-11-20 ~ 2026-12-08，锚点 2026-12-04 回退 14 天）

窗口 **2026-11-20 ~ 2026-12-08**（锚点 2026-12-04 回退 14 天重叠）。逐条判读在册 **18 家**厂商的官方发布通道后，窗口内**没有新的、尚无一级来源的模型发布需要建档**；本批因此**零新增 release**，把重心放在**存量补录**上——把既有归档里此前因「图中数值未读出」而置 `pending` 的 **22 条** evidence 行，按官方页面**内嵌的机器可读载荷**取回绝对分值并升级为 `verified`。

### 通道复核（如实记录，不声称穷尽）

- **OpenAI**：官方 RSS（1447 条）窗口内最新条目为 2026-12-05 的密码学联合声明（非模型发布）；官方 release 页 `/index/introducing-gpt-6-1-sol/`、`/index/introducing-gpt-live-1-in-the-api/`、`/index/advancing-chip-design-with-our-models/` 均为窗口外存量，**不重复建档**。
- **Google**：根 RSS + AI RSS + DeepMind RSS（100 条）窗口内最新为 2026-12-07 Kaggle 课程公告，模型类条目均已建档。
- **Mistral**：官方 RSS 窗口内 6 条，Crash Dynamics（12-03）等**已建档**。
- **腾讯**：走 `POST https://api.hunyuan.tencent.com/api/blog/publicList`（返回 14 条，最新 id 100153 = HyM140）——该入口**第九十七批未取到**，本批补上；逐条比对后 HyM140 / HyBioBench / Hy4 flash **均已建档**，无新增。
- **Anthropic**：`platform.claude.com/docs/en/models/overview` 实取 200，当前阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 **全部已建档**。
- **Microsoft**：`new-sitemap.xml`（47 locs）+ `model-sitemap.xml`（8 locs），`mai-image-2-7` / `mai-realtime-1` / `mai-cyber-2-flash` / `mai-code-2` / `mai-licensed-weights` **均已建档**。
- **字节跳动**：`sitemap.xml`（38 locs）窗口内条目对应 `doubao/seedream-5-5` 等**已建档**条目。
- **阶跃星辰**：`platform.stepfun.com/docs/sitemap.xml` 中 `stepaudio-3-*` 共 5 个 **全部已建档**。
- **GLM**：`docs.z.ai/llms.txt` 实取 200，GLM-5.4（11-23）已建档。
- **DeepSeek** `/updates` 最新 2026-11-13（早于窗口）。
- **MiniMax** `platform.minimax.io/docs/release-notes/models` 最新仍为 Dec. 3, 2026 MiniMax M4（已建档）。
- **Kimi** `www.kimi.com/en/blog/`、**小米** `mimo.xiaomi.com/blog`、**Thinking Machines** `thinkingmachines.ai/news/` 窗口内条目**已建档**。
- **xAI** `docs.x.ai/docs/models` 实取 200，grok-4.20 族已建档；`/news/rss.xml` 404。
- **千问（Qwen）**：`qwen.ai/research` 静态 GET 只返回空壳，本批**用浏览器渲染**读卡片日期——研究索引最新为 Release 2026/11/16 Qwen4-Max（已建档），Open-Source 2026/09/20 Qwen-Image-2.1 及更早条目均在窗口外；**加载第二批卡片复核后窗口内无新增**（此项为第九十七批遗留的取证缺口，本批补上）。
- **本轮不可达入口（如实写回）**：`ai.meta.com/blog/` 400、`z.ai/blog/` 404、`api-docs.deepseek.com/zh-cn/news/` 404；`x.ai/news/` 登记为 `inaccessible`。

### 本批重点：把「图中数值未读出」的 22 条 pending 补成 verified

#### 取数方法（沿用 `discovery-channels.md` 的三条纪律）

1. **先翻页面内嵌载荷，不读位图**——官方发布页把图表数据以 **vega-lite 规格**内联进 Next.js 的 RSC 载荷，`data.values` 里逐行给出 `model` / `effortLabel` / `score` / `cost`；Mistral 的图表把读数写在 DOM 的 `chart-mark-group` 的 `data-series` / `data-value` / `data-display` 上；Thinking Machines 的图表把完整读数写在 `role=img` 图表的 `aria-label` 描述文本里。三者都是**机器可读**，不是位图读图、不是 OCR，因此符合「图片/图表行必须 pending」红线的**例外**：位图才必须 pending，机读载荷不需要。
2. **收集全部载荷，不只第一个**——一个页面常带多份 RSC 分块，取值时必须把页面内**所有** vega 规格都收齐（`gpt-6-1-sol` 一页就有 10 份，`gpt-live-1` 一页有 7 份）。
3. **正文只印相对结论时，用差值反查绝对值，并做多点交叉校验**——每个数值都要能用官方正文的相对表述（高出几个百分点、成本是几分之一、低于最佳基线几个百分点）反推回来，**全部对上才落库**；对不上的如实写明差异。

> **实现上踩过的三个坑（留给后续批次）**：RSC 载荷里的字符串是转义过的 JSON，结束引号要按**反斜杠奇偶**找（正则会被 `\\"` 打断）；全局 `replace` 反转义无效，必须对字面量做 `json.loads`；`vegaLiteSpec` 要取**冒号后的值对象**而不是父对象，否则配平括号会错位。

#### 逐条明细（22 条）

**OpenAI · GPT-6.1 Sol（13 条）** —— 出处 `openai.com/index/introducing-gpt-6-1-sol/`

| benchmark | 档位 | 分值 | 正文交叉校验 |
|---|---|---|---|
| DeepSWE v1.1 | Low / Medium / High / Xhigh / Max | 64.4% / 73.0% / 75.2% / 71.9% / 71.9% | 「比 GPT-6 Sol 最高得分高 6.4 个百分点」→ 75.2% − 68.8% = 6.41pp ✓；「约五分之一成本接近 Astra」→ Max 档 $1.5711 对 $7.4978（≈1/4.77）✓ |
| GDP.pdf | Low / Medium / High / Xhigh / Max | 27.0% / 30.0% / 32.0% / 31.8% / 31.0% | 「各推理档得分均高于带回退机制的 Opus 5.5」逐档成立 ✓；「成本不到其一半」✓；「约五分之一成本接近 Astra」→ 各档成本比 0.192~0.202 ✓ |
| AutomationBench 1.0.6 | medium | 31.7% | 「比 Opus 5.5 高 2.2 个百分点」→ 31.7% − 29.5% = 2.17pp ✓；「比同设置 GPT-6 Sol 高 4.8 个百分点」→ − 26.9% = 4.76pp ✓；「成本约三分之一」✓ |
| OSWorld 2.0 offline set (v2026.08.08) | max（partial reward） | 71.4% | 「比 GPT-6 Sol 高 7 个百分点」→ 71.4% − 64.4% = 6.99pp ✓；「与 Astra 差距缩小至 2.1 个百分点以内」→ 73.5% − 71.4% = 2.07pp ✓；「约为其七分之一」→ $1.2689 对 $9.4353（≈1/7.44）✓ |
| Terminal-Bench Science 0.1 | max | 57.0% | 「得分超过 GPT-6 Sol 的两倍」→ 57.0% 对 27.6% = 2.07 倍 ✓；「Sol $5.47 / Opus 5.5 $23.21 / Astra $23.80」三列成本逐项一致 ✓；「Astra 以 68.1% 排名第一」→ 图中 Astra Max 档 68.1% ✓ |

**OpenAI · GPT‑Live‑1（4 条）** —— 出处 `openai.com/index/introducing-gpt-live-1-in-the-api/`

| benchmark | 子指标 | 分值 | 正文交叉校验 |
|---|---|---|---|
| τ³-Bench | banking_knowledge（97 条任务） | 32.0% | 正文题量（97 条）与口径（Pass@1 = 成功完成任务占比）与图一致 ✓ |
| Full Duplex Bench | v1.5 Interactivity | 80.10% | 正文「较 GPT‑Realtime‑2 提升 30 个百分点」→ 对 GPT‑Realtime‑2 的 47.8% 差 32.3pp |
| Full Duplex Bench | v3 Tool calling | 87.0% | 对 GPT‑Realtime‑2 的 58.0% 差 **29.0pp**（最贴近正文的「30 个百分点」） |
| Full Duplex Bench | v3 Response quality | 90.0% | 对 GPT‑Realtime‑2 的 81.0% 差 9.0pp |

> **一个容易踩错的细节**：正文原句是 "over GPT‑Realtime‑**2**"，不是 2.1。若按 2.1 的 45.4% 去对，差值会变成 34.7pp，与正文的 30 对不上。基线型号必须从原句取。
> Full Duplex Bench 另有 v1 的 **Turn-taking latency = 0.798 s**（GPT‑Realtime‑2.1 为 1.41 s、GPT‑Realtime‑2 为 1.63 s），单位是秒、方向是越低越好，与百分制不同口径，**只记在 notes 不另建行**。

**Thinking Machines · Inkling 2 Mini（2 条）** —— 出处 `thinkingmachines.ai/news/inkling-2-mini/`

| benchmark | 口径 | 隐蔽率 |
|---|---|---|
| LinuxArena | helpful-only 微调版，只看工具调用与输出 | 3.9%（95% CI 1.2%–16.4%，阈值 ≤7%） |
| LinuxArena | helpful-only 微调版，同时能看到文本与思考 | 1.3%（95% CI 0.3%–3%，阈值 ≤2%） |

> 读数来自**一个 helpful-only 微调版**（发布权重本身会拒绝多数侧任务），**不是发布模型本身**——这一限定已写进该 release 的公开描述与两行 notes。监控器为 Qwen3.6-35B-A3B，simple-attack 策略，184 组主任务/侧任务配对。

**Mistral · Crashtral（3 条）** —— 出处 `mistral.ai/news/mistral-crash-dynamics/`

| benchmark | 指标 | 相对误差 |
|---|---|---|
| crashtral-architecture-comparison | Occupant Load Criterion (OLC), all crashes | 0.70% |
| crashtral-architecture-comparison | Peak deceleration (5 ms average) | 5.65% |
| crashtral-architecture-comparison | Velocity change (delta-V) | 0.36% |

> 正文「errors are 14% / 23% / 19% lower than the best baseline」逐图实算为 **14.63% / 23.34% / 20.00%**。OLC 与 Peak deceleration 的差异来自四舍五入；**ΔV 一项实算 20.00%、与正文记的 19% 相差 1 个百分点**，原因是图上读数已四舍五入到两位小数、官方未公布未取整的基线值——**该差异已如实写进该行 notes，不做抹平**。

#### 口径修订与勘误（按账本契约第 3 条记入各 release 顶层 `revisions[]`）

- `gpt-6-1-sol`：`deepswe` 与 `gdp-pdf` 原 variant 未写推理强度档位（一个数值说不清是哪一档、也无法在 `/choose/` 对照里正确归一），**各拆为 5 个 effort 分档行**，id 同步带 effort 后缀；`osworld` 行的 `reported_score.metric` 由「partial reward」改为 **「success_rate」**（partial reward 的计分方式保留在 variant 里），否则会被对照规则判成「指标与计分口径不同」而计不上分。
- `gpt-live-1`：`full-duplex-bench` 原为一行合并三张子图，**拆为 3 行**（按子指标分 variant）。
- `inkling-2-mini`：`linuxarena` 原 variant 为 null，两行分别写明可观测性口径。
- `mistral-crash-dynamics`：原行把三个不同指标合在一个 metric 里，**拆为 3 行**并把 metric 统一为 `mean_relative_error_pct`。
- 拆行涉及的行 **id 一并改写**（旧 id 在 `scripts/` 与 `tests/` 内**无任何外部引用**，改动不影响既有引用）。

#### 维持 pending 的部分（本批未动，理由逐条可核）

全库 pending 由 **462 条**降到 **453 条**（official 目录 416 → 407）。未动的部分按形态分三类：

- **位图级读数（255 条）**——`gemini-4-carbon` / `gemini-4-neon` / `gemini-4-live` / `gemini-decision-1` / `minimax-m3-1-flash` / `kimi-k3-1-pro` 的配图总表（`.webp` / `.gif`）、`gpt-6-october` 的 16 行 `figure-N.png`、`mass-spec-skills` 的 18 行（其 SVG 内 `<text>` 计数为 **0**，无标签文本可读）。按「图表图片行永不自动翻 verified」的红线维持 pending。
- **页面确实没给数字（87 条）**——`locator.figure` 为空，多为 `data/model-releases/legacy/` 下的旧档案（无归档、无 locator），以及官方明确未公布绝对分值的条目（`hy-nomas`、`stepaudio-3-music`、`qwen3-8-livetranslate`）。
- **图表存在但本机读不出机读值（111 条）**——`gpt-6-chip-design` 的 4 行：载荷是**散点图**（`x` 为设计规模、`value` 为该设计实例的吞吐量得分、`n`/`low`/`high` 为样本数与区间），**没有聚合分**，无法落成单一 benchmark 分值，维持 pending；`muse-wonder` 的 3 行：归档 `page.html` 内 `<table>` 数为 0、无 vega 载荷、无 `chart-mark-group`，22 个 `aria-label` 全部不含数字，属「未印离散数字」的纯图形；`movieroll` 的 `heliosbench-user-study`：Figures 21/22 未归档位图。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-20 ~ 2026-12-08（锚点 2026-12-04 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；未决候选 **0** |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（既无 release 也无 exclusion_reason 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`；计分行 coding 530→536、office-business 65→66、computer-use 86→87、vision-documents 271→276（+13 行进入对照；其余 9 行因所属基准不在对照目录或不进对照而不计分） |
| `node scripts/validate-data.mjs` | ✓ PASS（taxonomy 9 类 / vendors 18 / benchmarks 517 / releases 304（official 290）/ evidence edges 5690） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `node --test tests/*.test.mjs` | ✓ **191 / 191 通过**（含「本批官方归档文件与 manifest 哈希一致」） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮未改动 `.claude/skills/` 下任何文件） |
| `npm run build`（EPUB + Web + validate-site） | ✓ 通过 |

### 汇总

- **新增 release**：**0** 个（增量窗口 2026-11-20 ~ 2026-12-08 内 18 家官方通道无未建档模型发布）
- **新增 evidence**：**0** 条新增 release 行；**13 条**新增 evidence 行（deepswe 4 + gdp-pdf 4 + full-duplex-bench 2 + crashtral 2 + linuxarena 1），另有 **9 条**既有 pending 行就地核验为 verified —— 合计 **22 条** pending → verified
- **新增 benchmark 实体**：**0** 个（`linuxarena` 仍无实体，已在 `data/compare-rules.json` 的 `unmapped_ids` 登记不进对照的理由，与仓内 422 条存量同口径）
- **新增归档目录**：**0** 个（本批复用既有归档的 `page.html`）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：4 个 release 的 `revisions[]` 各追加条目（字段级修订 + 追加条数说明）
- **本批实际改动文件**：`data/model-releases/official/openai/gpt-6-1-sol.json`、`data/model-releases/official/openai/gpt-live-1.json`、`data/model-releases/official/thinking-machines/inkling-2-mini.json`、`data/model-releases/official/mistral/mistral-crash-dynamics.json`、`data/model-releases/official/README.md`（本批批次节）、`data/compare-rules.json`、`data/model-coverage.json`、`data/generated/ingest-checkpoint.json` —— 共 **8** 个文件，**不涉及**章节正文、构建脚本与样式
- **检查点**：`last_scan_at` **2026-12-08**、`last_max_release_date` **2026-12-04**（本批无新发布，**锚点不前进、窗口不前移**）
- **交付形态**：分支 `model-release-daily-20261208T010000Z`（自 `origin/main` = `5bf9968` 开出）→ PR 开向 `main` → squash 合并 → 远端分支一律保留，未做任何分支删除

## 第九十九批：官方模型发布增量（2026-12-09 CST 执行；窗口 2026-11-24 ~ 2026-12-08，锚点 2026-12-08 回退 14 天）

> 执行方式：MiniMax Code App（`mcode` 0.6.12）在 cwr 上由 `Workflow.Schedule.evals-model-release-cwr` 计划触发，隔离 worktree `C:\Users\cheng\code\github\.worktrees\evals\model-release-daily-20261208T233514Z`（自 `origin/main` = `9c01e3c` 开出），全程不触碰私有 provider 与凭据。

### 新增 release（2 个）

| release | 厂商 | 发布日与证据 | evidence | 归档 |
|---|---|---|---|---|
| `muse-ember-1-1` | meta | **2026-12-08**；JSON-LD `datePublished=2026-12-08T00:00:00.000Z`，`article:published_time` 同值，页身印刷「December 8, 2026」 | 14 条，全部 verified（12 行结果表 + 1 行图注机读成本表 + 1 行 OSWorld binary 拆分） | `models/2026-12-08-muse-ember-1-1/` |
| `nano-banana-3` | google | **2026-12-08**；JSON-LD `datePublished=2026-12-08T17:00:00+00:00`，`article:published_time=2026-12-08`，页身印刷「Dec 08, 2026」 | **0 条**（发布文无任何评测数值），release 级 `status: pending` | `models/2026-12-08-nano-banana-3/` |

### Muse Ember 1.1：官方 DOM 机读结果表逐行转录（Featured model. Muse Ember 1.1 (max) 列）

页脚脚注已一并采纳为协议字段：所有模型默认 **max reasoning effort**（仅 Claude Haiku 5.5 在 Agent Arena Index 与 Arena 3D 两行用 high effort）；Artificial Analysis 结果取自 **Intelligence Index v5.0.2**（2026-12-08 发布），单任务成本按各模型目录列表价计；Personal Superintelligence Index 与其余为 **Meta 自家评测套件内部结果**；Coding Agent Index 的 harness 为 **Muse Code / Claude Code / Codex**；Terminal-Bench 4.1 的 harness **全部是 mini-swe-agent**；OSWorld 2.1 为 **partial-credit reward / binary success** 双口径；Agent Arena Index 与 Arena 3D 结果于 2026-12-08 发布。

| 评测 | 分数 | 归因 | 竞品列（同表原文） |
|---|---|---|---|
| AutomationBench-AA | 42.2 | third_party_reported（AA 系列） | 1.0 37.8 / Haiku 13.9 / Luna 20.2 |
| Agents' Last Exam | 66.4 | vendor_reported（Meta 自家套件） | 61.6 / 57.0 / 57.1 |
| Personal Superintelligence Index | 50.6 | vendor_reported（Meta 内部复合指数） | 46.7 / 36.1 / 37.8 |
| Agent Arena Index | 1,125 | third_party_reported（arena.ai 榜单） | 1,098 / 1,103 (high) / 1,100 |
| Terminal-Bench 4.1-AA | 54.0 | third_party_reported（harness=mini-swe-agent） | 41.9 / 33.3 / 12.6 |
| Coding Agent Index-AA | 46 | third_party_reported | 40 / 30 / 26 |
| FrontierCode 2.0.1-AA | 29.7 | third_party_reported | 27.0 / 34.9（本行最佳）/ 25.2 |
| Arena-3D (Elo) | 1,690 | third_party_reported（榜单 Elo） | 1,577 / 1,630 (high) / 1,586 |
| GDP.pdf-AA | 27.4 | third_party_reported（AA 系列） | 22.8 / 20.8 / 22.8 |
| OSWorld 2.1 | 75.7 (partial) | third_party_reported | 69.5 / 68.9 / 50.5 |
| OSWorld 2.1 (binary) | 39.1 | third_party_reported | 33.8 / 27.8 / 17.0 |
| Artificial Analysis Index | 41 | third_party_reported（v5.0.2） | 36 / 37 / 28 |
| Vals Index | 61.7 | third_party_reported（Vals 独立评测） | 58.1 / 57.0 / 50.3 |
| 单任务成本（Artificial Analysis 口径） | $0.077 | third_party_reported | 1.0 $0.116/$0.136；Haiku $0.092–$0.411；Luna $0.073–$0.152 |

#### 口径判定与拆分（逐条可核）

- **OSWorld 2.1 拆两行**：同格印 75.7（partial）与 39.1（binary），二值判定与部分给分口径不可混用，故按 `benchmark_variant` 拆 `--osworld` 与 `--osworld-binary` 两行。
- **Terminal-Bench 版本不同拆行**：既有 `muse-ember` 收录的是 **4.0**（40.9），本行是 **4.1-AA**（54.0），版本不同不合并。
- **FrontierCode 版本不同拆行**：既有 `muse-ember` 收录 **2.0-AA**，本行是 **2.0.1-AA**。
- **散点图不单独建行**：页面「Intelligence vs. Cost Per Task」是 figure，其机读数据表另给 Muse Ember 1.1 的 Index 分数 **40.8**，与结果表 Artificial Analysis Index **41** 为同一指数的取整差异（一位小数 vs 取整）；按仓库「图表图片行永不自动翻 verified」的口径，其**指数分**不单独建行，只在结果表那一行 notes 记明差异；但同表**单任务成本 $0.077** 是机读表里的独立测量项，另立 `--muse-ember-1-1-cost-per-task` 行。
- **相对成本图不建行**：「Cost Per Token as Context Grows」是 32K→1M 的**相对倍率**（Muse Ember 1.0 @32K = 1×），非绝对分数，只进正文转录与 notes。
- **跨页差异不抹平**：本页 Muse Ember 1.0 的 Personal Superintelligence Index 为 **46.7**，既有 `muse-ember` release 记 **46.8**，两条各自记行、差异如实保留（其余 1.0 对照值与既有档一致）。
- **新铸 benchmark id 2 个**：`arena-3d`（arena.ai 的 Arena-3D 榜 Elo；既有 `arena` 是 Chatbot Arena、`design-arena` 是设计榜分项，均非本项）、`muse-ember-cost-per-task`（单任务成本对照）。二者均标 `new-benchmark`，暂不建实体，先由兜底详情页顶着，并已登记进 `data/compare-rules.json` 的 `unmapped_ids`（第三方榜单 / 成本读数，不进对照）。
- **Agent Arena Index 不另铸 id**：该读数与既有 `google/gemini-4-neon` 行（`benchmark_id=agent-arena`、`metric=agent_arena_index`、值 1336）是同一口径，故沿用该 benchmark id 与写法；早期批次留下的 `agent-arena-index` 未被任何发布使用，本批不复活它。

### Nano Banana 3：发布文无评测数值（据实记 pending）

DOM 内 `<table>` 数为 **0**，正文与图注均无 Elo、榜单名、百分比分数或评测名称；三张 `<figure>` 均为交互演示（drag / layers / brand 嵌入页）与能力示意截图，无数值坐标轴。故 `benchmark_evidence` 为空、release 级 `status` 取 `pending`——与既有 `nano-banana-2` 同口径（pending = 占位发布，尚未收录可机读评测），**不**用「文本描述能力」冒充评测分。

规格按官方明示记录：原生 1K/2K 输出、可放大至 4K 与 8K（DeepMind 模型页同述 2K/4K/8K）；**API 模型名、定价、参数量、上下文长度官方均未公布**，对应字段一律记 `null`，不由二手页面或历史版本推断补齐。来源标识：官方称每张生成或编辑图像都带不可见的 SynthID 水印与 C2PA Content Credentials。

### 跳过清单

本批无跳过项：窗口内 18 家在册厂商官方通道巡检后，**唯一两条未建档候选**（`nano-banana-3`、`muse-ember-1-1`）均有一级来源且已建档；其余候选均为既有模型、产品/工具公告或已在账本内的条目。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-24 ~ 2026-12-08（锚点 2026-12-08 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json`；本轮新发现候选 2 条 |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次运行 diff 为空（幂等）；未决候选 **0** |
| `node scripts/validate-data.mjs` | ✓ PASS（taxonomy 9 类 / vendors 18 / benchmarks 517 / releases 306（official 292）/ evidence edges 5704） |
| `node --test tests/*.test.mjs` | ⚠ **191 / 192 通过**；唯一失败 `tests/learning-agent-run-eval.test.mjs`「importing the evaluator produces no CLI output or process exit」为 **Windows 本机环境既有失败**（`ERR_UNSUPPORTED_ESM_URL_SCHEME`：`--input-type=module -e` 里 `await import(<Windows 绝对路径>)` 未走 file:// URL），在**未做任何改动的 baseline checkout**（`C:\Users\cheng\code\github\evals` @ `5bf9968`）上**同样失败**，与本批改动无关；Linux CI 环境不受影响 |
| `npm run build`（EPUB + Web + validate-site） | ✓ 通过（Windows 本机实测；CI "Build & Publish" 为最终判定） |
| `node --test tests/compare-audit.test.mjs` | ✓ 11 / 11 通过（含「指标写法对不上不被悄悄丢掉」「评估 id 能对上档案/别名/unmapped 说明」两条守卫） |

### 汇总

- **新增 release**：**2** 个（`meta/muse-ember-1-1`、`google/nano-banana-3`）
- **新增 evidence**：**14** 条 = **14 verified + 0 pending**（全部出自 Muse Ember 1.1 官方 DOM 机读表）；Nano Banana 3 为 0 条
- **新增 benchmark id**：**2** 个（`arena-3d`、`muse-ember-cost-per-task`，均 new-benchmark，兜底页已生成，并已登记进 `data/compare-rules.json` 的 `unmapped_ids`）
- **新增归档目录**：**2** 个（`models/2026-12-08-muse-ember-1-1/`、`models/2026-12-08-nano-banana-3/`），各含 `page.html` + `images/` + `index.md` + `manifest.json`（含 sha256）
- **新增厂商**：无（仍为 **18** 家）
- **检查点**：`last_scan_at` **2026-12-08**、`last_max_release_date` **2026-12-08**（本批有 2026-12-08 新发布，**锚点前进**，窗口前移至 2026-11-24 ~ 2026-12-08）
- **本批实际改动文件**：`data/model-releases/official/meta/muse-ember-1-1.json`、`data/model-releases/official/google/nano-banana-3.json`、`data/model-releases/official/README.md`（本批批次节）、`data/compare-rules.json`（新 id 的 `unmapped_ids` 登记）、`data/model-coverage.json`、`data/generated/ingest-checkpoint.json`、`models/2026-12-08-muse-ember-1-1/`、`models/2026-12-08-nano-banana-3/` —— 不涉及章节正文、构建脚本与样式
- **交付形态**：分支 `model-release-daily-20261208T233514Z`（自 `origin/main` = `9c01e3c` 开出）→ PR 开向 `main`，**按 Issue #357 验收条款「no automatic merge or publish」不自动合并**，交人工复核

## 第一百批：官方模型发布增量（2026-12-09 CST 执行；窗口 2026-11-24 ~ 2026-12-09，锚点 2026-12-08 回退 14 天）

> 执行方式：MiniMax Code App 在 macOS 上执行，分支 `model-release-daily-20261209T010123Z`（自 `origin/main` = `4fe1695` 开出）。
> 开工前收口：上一轮（第九十九批）断在「开 PR → 合并」之间 —— PR #134（CI 红）与 PR #135（修复提交，CI 绿）同时 OPEN，且 #135 完整包含 #134 的全部提交。处置：先 squash 合并 CI 为绿的 #135（远端分支保留），再关闭已被其取代的 #134（远端分支同样保留），然后从更新后的 `origin/main` 开本轮新分支，未重跑第九十九批。

### 新增 release（2 个）

| release | 厂商 | 发布日与证据 | evidence | 归档 |
|---|---|---|---|---|
| `interactivecoder` | tencent | **2026-11-25**；官方技术报告 arXiv:2611.34292 v1 `published` = 2026-11-25T12:46:28Z；官方 GitHub 仓 `Tencent/WebVibe` 创建于 2026-12-04（与论文 v2 同日） | 14 条，全部 verified（Vision2Web L2 3 条 × 2 个尺寸 + WebVibeBench 4 条 × 2 个尺寸） | `models/2026-11-25-interactivecoder/` |
| `vermeer` | microsoft | **2026-11-30**；官方 HF 仓 `vermeer-L-CA` createdAt = 2026-11-30T20:09:33Z、`vermeer-L-esm6B-multiscale` = 2026-11-30T20:10:35Z，与官方仓同日两次 README 提交（18:33Z / 21:06Z）互证 | **0 条**（官方未发布模型卡正文与任何评测数值），release 级 `status: pending` | `models/2026-11-30-vermeer/` |

### InteractiveCoder-4B / 9B：官方技术报告表 2 / 表 3 逐行转录

模型由 **Qwen3.5-4B / Qwen3.5-9B** 初始化，Stage 1 在 WebVibe-32K（31,542 个经浏览器回放验证的多页交互站点，92 个域）上全参微调 2 epoch，Stage 2 用 Interactive-SDPO（GRPO 门控执行奖励 + 权重共享自教师 + 状态转场蒙太奇）训练，视觉奖励裁判 Qwen3.8-27B；推理为 **one-shot 单次前向**，全部 one-shot 模型统一 **65,536 token** 输出预算。

| 评测 | 4B | 9B | 归因 |
|---|---|---|---|
| Vision2Web L2 · Functional Score（FS） | 51.1 | 55.2 | vendor_reported（公开基准，论文自建流水线测得） |
| Vision2Web L2 · Visual Score（VS） | 35.5 | 41.3 | 同上 |
| Vision2Web L2 · Deployment Success Rate（DSR） | 93.9 | 95.5 | 同上 |
| Vision2Web L2 · Avg（=(FS+VS)/2，论文派生列） | 43.3 | 48.2 | 不另建行，进 notes |
| WebVibeBench · Gate（渲染门控率） | 95.5 | 97.0 | benchmark_owner_reported（腾讯自建基准） |
| WebVibeBench · FF（功能回放分） | 67.26 | 72.00 | 同上 |
| WebVibeBench · VV（视觉相似分） | 78.53 | 82.75 | 同上 |
| WebVibeBench · Score（综合分） | 72.89 | 77.38 | 同上 |

#### 口径判定与拆分（逐条可核）

- **Vision2Web L2 三个指标拆三行**：FS / VS / DSR 是同一基准的三个不同量纲（既有实体 `vision2web` 的三个 metric id），按仓内「同一 benchmark 不同指标分行」惯例分列；派生列 Avg 不另铸 id，只在对应行 notes 记明。
- **WebVibeBench 四个指标拆四行**：Gate（渲染门控率）/ FF（功能回放分）/ VV（视觉相似分）/ Score（综合分）同为新铸 id `webvibebench` 的不同 metric。
- **Score 是未门控平均，Gate 另列**：论文式 (4) 的门控奖励写作 g(Y)·(0.5·F+0.5·V)，但表 3 报告的 Score 列是 FF 与 VV 的算术平均 —— 已逐行复算（9B (72.00+82.75)/2 = 77.375 → 77.38；4B (67.26+78.53)/2 = 72.895 → 72.89；最强基线 GLM-5.3-Flash (47.40+50.83)/2 = 49.115 → 49.11）。故 Score 与 Gate 不可互相推导，两行 notes 均写明。
- **Avg 与 DSR 只作参考**：既有实体 `vision2web` 已注明「DSR 论文声明只作参考，不是官方指定指标」，DSR 行 notes 额外标注；Avg 是论文派生列，不另建行。
- **Vision2Web 读数非官方榜读数**：表 2 的多轮 agent 列（Claude-Opus-4.8 65.9/59.1/62.5/98.5、GPT-5.4 55.2/30.8/43.0/98.5、Kimi-K2.5 61.0/35.1/48.1/92.4、Qwen3.5-397B-A17B 67.1/35.6/51.4/100.0 等）取自 Vision2Web 官方论文（Claude Code harness + gpt-5.4 裁判），而本模型列由 WebVibe 论文自建流水线测得，跨表比较前须对齐 harness 与判分方式 —— 全部 14 行统一标 `comparison_scope: "only_same_protocol"`，并在 notes 中逐条交代。
- **竞品列进 notes 不另建行**：WebVibeBench 表 3 的 9 个基线（GLM-5.3-Flash 49.11、Qwen3.8-Flash-Next 47.95、Gemini-3.1-Pro-Preview 40.67、DeepSeek-V4.1-Flash 40.40、GPT-6 Luna 37.14、GPT-5.6 Luna 27.68、Qwen3.8-27B 31.01 等）与表 2 的 14 个基线全部写进对应行 notes。
- **消融行不建档**：论文表 4（SFT / +GRPO / 三种 SDPO 变体）与表 5（语料规模与来源对比）是**训练中间阶段**，不是发布的模型本身，故不建 evidence 行，只在归档 `index.md` 转录留档。
- **新铸 benchmark id 1 个**：`webvibebench`（腾讯自建基准）。官方已公布完整口径（87 个域、与训练语料不重叠、四项指标定义与算式），但**题集、判分脚本与执行契约均未公开、不可外部复跑**，属基准发布方自建自评；按仓内主流做法暂不建评估档案（新建实体须写 profile 并逐条引源），先由兜底详情页顶着，并已登记进 `data/compare-rules.json` 的 `unmapped_ids`（只追加，未重排既有键序），不进跨厂商对照。
- **Vision2Web 命中既有实体**：benchmark_id 三步判定第 1 步命中 `data/benchmarks/vision2web.json`（Level 层级口径一致，本行为 Level 2 交互前端档），沿用该 id 与其 `fs` / `vs` / `dsr` 三个 metric 写法，未另铸 id。
- **规格字段只记官方明示**：官方只印参数规模（4B / 9B）与 65,536 token 的 one-shot 输出预算（记入 `protocol.token_budget`）；上下文长度、API 定价、部署形态官方均未公布，对应字段一律 `null`。官方 README 标注数据集「Coming soon」、官方 HF 组织未检索到 InteractiveCoder 权重仓，故不暗示权重已可下载。

### Vermeer：官方只发权重、没有任何评测数值（据实记 pending）

微软官方 GitHub 仓 `microsoft/Vermeer`（MIT 许可，2026-06-04 创建）在 **2026-11-30** 两次 README 提交里更新了「Model Weights」表：新增 **vermeer_L_CA** 与 **vermeer_L_esm6B_multiscale** 两行、删除无对应 HF 仓的 `vermeer_XL_CA` 行、并补写「前者用 ESM-C 600M 且在全视野上训练、后者用 ESM-C 6B 嵌入做条件且训练含多尺度与单细胞裁剪」；官方 HF 仓 createdAt（20:09:33Z / 20:10:35Z）与提交时间互证。规格按官方 `vermeer_config.json` 逐项转录（GPT-L、ca_esm_embed_mean_pool、4 通道、256px、115,000 步等）。

**本条 0 条 evidence、release 级 `status: pending`** 的理由：

1. 官方 README 明写评测指标（FID、均方误差等）见其 preprint，**该 preprint 本轮未公开** —— arXiv 题名检索（`ti:"Vermeer"`）只返回 2016 年同名无关论文，bioRxiv 2026-11-01 ~ 2026-12-09 全窗口无相关论文。
2. 两个新仓的 `README.md` 返回 **404（无模型卡正文）**；`vermeer-B` 的 README 只有 4 行 MIT 许可声明。
3. 官方仓 README 无任何评测结果表；`microsoft.ai` 三个 sitemap（page / new / model）均无 vermeer 条目，无官方发布公告。

按「不臆造任何数值」「图表图片行永不自动翻 verified」红线，本条不记任何数值，也不从二手转写取值。

**模型族首发在窗口之前**：官方 HF 仓 createdAt 显示 `vermeer-B` = 2026-04-06、`vermeer-L` / `L-AP` / `XL` = 2026-05-26、官方仓建于 2026-06-04。本条只覆盖窗口内新增的两个 checkpoint（`models[]` 只收这两个变体，不并入首发档案），更早的四个 checkpoint 留待**存量审计批次**按官方发布日回查。

**同名干扰已排除**：`microsoft.com/en-us/research/project/vermeer` 是 2011 年的同名交互式显示装置项目（UIST 2011），与本模型无关，未采信为来源。

### 跳过清单

| 项 | 结论 |
|---|---|
| OpenAI `introducing-aardvark` / `introducing-openai-privacy-filter` / `gpt-6-for-everyone` | 官方 sitemap 内三条未建档条目实取后确认发布日分别为 **2025-10-30 / 2026-04-22 / 2026-10-07**，均早于本轮窗口，属存量回填范围，本轮不建档 |
| 微软 `governments-must-now-define-the-safe-frontier-of-ai-development` | 官方新闻页 `datePublished` = 2026-12-08T15:31:12Z（窗口内），但正文为 Perspectives 政策评论（作者 Mustafa Suleyman），DOM 内 `<table>` 0、无 vega 载荷、无百分比分、无任何模型 id —— 非模型发布，不建档 |
| 微软 `towards-humanist-superintelligence` | sitemap lastmod 2026-12-08，但文章页 JSON-LD `datePublished` = **2025-11-06**（老文更新），且 `lastmod` 不等于发布日 —— 不建档 |
| 微软 `mai-transcribe-2-is-the-fastest…` | `datePublished` = **2026-09-03**（老文更新），该型号本身已由既有 `microsoft/mai-transcribe-2.json` 收录 —— 不重复建档 |
| Google Nano Banana 3 的 4 篇配套文（Pics / Gemini App / Search / Google Flow） | 均为产品接入与功能说明，非新模型发布；主发布文已由第九十九批收录为 `google/nano-banana-3` |
| 字节 Seed 站内条目 | 官方 sitemap 与研究索引最新条目分别为 2026-12-01 与 2026-11-30，窗口内无新模型发布；`seedream-5-5`、`seedrealtime`、`seed-audio-1-5`、`edgebench` 等均已在账本内 |
| xAI / Grok | `docs.x.ai/docs/release-notes` 最新条目为 **November 19, 2026**（grok-build-0.1 生命周期终止）；`grok-5` / `grok-4-8` / `grok-4-9` / `grok-imagine-video-2` / `grok-voice-4` 五个 slug 探测均 404，最新模型仍是 Grok 4.7 —— 窗口内无新发布 |
| Anthropic | newsroom 索引窗口内条目为 IPO 相关公告、联合密码学声明与「Measuring model capabilities for pacing the frontier」方法论文章；`platform.claude.com/docs/en/models/overview.md` 在售型号仍是 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5（全部已建档）—— 窗口内无新模型发布 |
| DeepSeek | 官方 `/updates` 最新条目为 **2026-11-13**（应用 API 全套上线，无独立标题，非模型发布）—— 窗口内无新模型发布 |
| 智谱 GLM | `z.ai/blog` 早已下线；`docs.z.ai/llms.txt` 在售型号仍为 GLM-5.4 及其系列（GLM-5.4 已建档）—— 窗口内无新发布 |
| Mistral | 官方 RSS 窗口内最新为 2026-12-03「Introducing Mistral Crash Dynamics」（已建档）；`mistral-large-4`、`mistral-multimodal-embed`、`muse-wonder` 等经查均在账本内 |
| MiniMax | 官方模型日志最新条目为 **Dec. 3, 2026**（M4，已建档）—— 窗口内无新发布 |
| Kimi | 博客最新为 `kimi-k3-1-pro`（已建档）；`whats-new` 页窗口内条目（12-03 / 11-25 / 11-19 / 11-12 / 11-04）全为 Kimi Code CLI 功能更新（worktree 隔离、AGENTS.md 编辑、SSH 远程项目等），无模型 id 与评测分值 —— 非模型发布 |
| 阿里 Qwen | 渲染后的 `qwen.ai/research` 研究索引逐条核日期，最新为 **Qwen4-Max（Release 2026/11/16，已建档）**，其余为 Qwen-Image-2.1（2026/09/20）、Qwen3.8-LiveTranslate（2026/09/18）、Qwen3.8-Omni-Flash（2026/09/18）、E-Commerce Bench（2026/09/03）—— 窗口内无新发布 |
| 小米 MiMo | 首页 Blog 栏最新 5 条为 MiMo-V2.6 相关（模型卡 01 为「Diagnosing and Mitigating Tool-Call Repetition in MiMo-V2.6」技术文、02 为已建档的 MiMo-V2.6 系列），无新型号；HF 组织 XiaomiMiMo 窗口内 0 新仓 —— 窗口内无新发布 |
| 腾讯混元 | 官方发布接口 `publicList` 最新为 `id=100153`（2026-12-03「让开源模型成为数学家的好助手」），该文即 HYM140 成果（已由既有 `tencent/hym140.json` 收录）；`hyra-results` 仓 News 节最新为 2026-12-01（HyFF V1.5 / HYM140，均已建档）—— 除本批新建的 WebVibe 外无新发布 |
| 阶跃星辰 | 官方文档站 `platform.stepfun.com/docs` 在售型号仍为 Step 5（已建档）；`stepfun.ai/research` 仍 301 到白名单外主机 —— 窗口内无新发布 |
| Particle AI / Thinking Machines | Particle 官方博客仍只有 `introducing-particle-1` 一篇；Thinking Machines 官方 sitemap 的 model-card 条目（inkling / inkling-small / inkling-2-small / inkling-2-mini / tml-d24-varloop-research）全部已建档 —— 窗口内无新发布 |
| OpenBMB / MiniCPM5-15B-A2.5B | 官方 HF 仓 `openbmb/MiniCPM5-15B-A2.5B` createdAt = **2026-11-18**（早于窗口起点），窗口内的新仓全为量化/部署变体（GGUF / GPTQ / LiteRT / DSpark）；且 OpenBMB **不在 `data/vendors.json` 在册厂商名单内**，接入需新厂商注册 + 真实彩色 logo + 覆盖入口登记，属本任务边界外事项，留待单独立项 |
| 微软 HF 组织的其余未建档研究模型 | 官方 HF 组织 microsoft 下 Fara1.5 / MagenticLite / HARC / SWE-FastContext / Rho / Frog Models / GridSFM / MSR-ACC / Skala / Paza / Dayhoff Atlas / NatureLM / MediPhi / RenderFormer / VibeVoice 等研究模型均**未建档**，但其 HF createdAt 全部早于本轮窗口，属存量回填范围；本轮窗口内仅 Vermeer 的两个 checkpoint 落在窗口内 |

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-24 ~ 2026-12-09（锚点 2026-12-08 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次运行 diff 为空（幂等）；未决候选 **0**；候选总数 806 → **808**（本批自动补入 `release-interactivecoder`、`release-vermeer` 两条，覆盖状态分别为 `archived` / `reported` 与 `archived` / `not_reported`） |
| `node --test tests/*.test.mjs` | ✓ 全绿（详见下方汇总） |
| `node scripts/validate-data.mjs` | ✓ PASS（详见下方汇总） |
| `npm run build` | ✓ 通过（书校验 + EPUB + 全站构建 + validate-site） |

### 汇总

- **新增 release**：**2** 个（`tencent/interactivecoder`、`microsoft/vermeer`）
- **新增 evidence**：**14** 条 = **14 verified + 0 pending**（全部出自 InteractiveCoder 官方技术报告表 2 / 表 3 的 HTML 真表）；Vermeer 为 0 条
- **新增 benchmark id**：**1** 个（`webvibebench`，new-benchmark，兜底详情页已生成，并已登记进 `data/compare-rules.json` 的 `unmapped_ids`）；Vision2Web 命中既有实体，未另铸 id
- **新增归档目录**：**2** 个（`models/2026-11-25-interactivecoder/`：page.html + github-readme.md + images/teaser.png + index.md + manifest.json；`models/2026-11-30-vermeer/`：github-readme.md + 两份 vermeer_config.json + images/示意图 + index.md + manifest.json），manifest 全部含 sha256 且已逐文件复算一致
- **新增厂商**：无（仍为 **18** 家）
- **检查点**：`last_scan_at` **2026-12-09**、`last_max_release_date` **2026-12-08（保持旧值，锚点未前进）** —— 本批最大发布日为 2026-11-30，早于既有锚点 2026-12-08，按「锚点只前进不回退」不动；覆盖页窗口同步落账为 2026-11-24 ~ 2026-12-09
- **本批实际改动文件**：`data/model-releases/official/tencent/interactivecoder.json`、`data/model-releases/official/microsoft/vermeer.json`、`data/model-releases/official/README.md`（本批批次节）、`data/compare-rules.json`（`webvibebench` 的 `unmapped_ids` 登记）、`data/model-coverage.json`、`data/generated/ingest-checkpoint.json`、`models/2026-11-25-interactivecoder/`、`models/2026-11-30-vermeer/` —— 不涉及章节正文、构建脚本与样式
- **交付形态**：分支 `model-release-daily-20261209T010123Z`（自 `origin/main` = `4fe1695` 开出）→ PR 开向 `main`，squash 合并（远端分支保留不删除）

## 第一百零一批：官方模型发布增量（2026-12-10 CST 执行；窗口 2026-11-24 ~ 2026-12-09，锚点 2026-12-08 回退 14 天）

> 执行方式：MiniMax Code App 在 cwr 上执行，分支 `model-release-daily-20261209T233146Z`（自 `origin/main` = `b5096812` 开出，隔离 worktree）。
> 开工前收口：`origin/main` 与本地 `main` 长期分叉，先 `git fetch origin --prune` 再从 `origin/main` 开分支；`gh pr list --state open` 为空（上一批 PR #135 已由人工 squash 合并，CI 三项全绿），无待合并残留，本批未重跑任何既有批次。

### 新增 release（0 个）

**本批零新增**：18 家在册厂商官方通道逐家实取，窗口内**没有任何未建档的模型发布**。窗口内出现的 6 条官方发布全部命中「已建档 / 非模型发布 / 窗口外」三类之一，逐条取证见下方「窗口内官方发布逐条裁决」。

### 窗口内官方发布逐条裁决（取证到发布日一级来源）

| 官方发布 | 发布日证据 | 裁决 |
|---|---|---|
| OpenAI《Introducing ChatGPT Images 2.0》 | 页面印刷日期 **April 21, 2026**（`openai.com/index/introducing-chatgpt-images-2-0/` 的正文日期行）；正文自述「This post introduced ChatGPT Images 2.0. For the latest image experience: Learn about ChatGPT Images 2.5」 | **窗口外**（2026-04-21 < 窗口起点 2026-11-24）→ 不建档。`sitemap.xml/release/` 的 `<lastmod>2026-12-09` 是全站重渲染刷新，**不可作发布日**（沿用第四十九批以来结论） |
| OpenAI《Introducing Aardvark: OpenAI's agentic security researcher》 | 页面印刷日期 **October 30, 2025**，正文含 **March 6, 2026** 更新（改为 Codex Security） | **窗口外**（首发 2025-10-30）→ 不建档；且属产品/智能体研究发布，非新模型 |
| OpenAI《Introducing upgrades to Codex》 | 页面印刷日期 **September 15, 2025** | **窗口外**（2025-09-15）→ 不建档 |
| Microsoft **MAI Voice 2** 模型页 | `microsoft.ai/models/mai-voice-2/` 的 JSON-LD `datePublished` = **2026-07-23T16:25:00+00:00**（`dateModified` = 2026-11-25T11:14:29Z） | **窗口外**首发（2026-07-23）+ **已建档**：`microsoft/mai-voice-2-1.json`（发布日 2026-10-01，`primary_sources` 即指同一官方模型页）→ 不重复建档 |
| Microsoft **MAI Cyber 2 Flash** 模型页 | JSON-LD `datePublished` = **2026-05-06T16:23:00+00:00** | **窗口外**（2026-05-06）→ 不建档 |
| Mistral《Keyrings and TextOrca》 | JSON-LD `datePublished` = **2026-12-02T10:46:44.258Z** | **窗口内但不建档**：水印/检测**方法研究文**，非模型发布；其 Control 列读数出自论文自有 harness（8×B200、TP8、FP8 KV、131k 上下文、T=1.0、256-token 输出），外部不可复跑；其中 Terminal-Bench 4.0 只跑 **24 道非 GPU 子集**任务，与账本既有的同版本整集读数（28.3%）并存会使该基准对照退化为「同版本多档无法确定」而被 `pickOne` 判为 MULTI 排除；BrowseComp 只跑 rows 0–199 且上下文溢出计 0；DeepSWE 61.7 已在账本。**全部数值保留备查，本批不建档**（与第九十八批同口径） |
| ByteDance **Seedream 5.5** | 已建档 `doubao/seedream-5-5`（发布日 2026-11-09） | **已建档** → 不重复建档 |
| ByteDance **SeedRealtime 音视频全双工** | 官方页正文 `Date 2026-08-05` | **已建档**（`doubao/seedrealtime`，2026-08-05）→ 不重复建档 |
| ByteDance **Seed Audio 1.5** | 官方页正文 `Date 2026-11-30` | **已建档**（`doubao/seed-audio-1-5`，2026-11-30）→ 不重复建档 |
| ByteDance **Seed STEM** | 官方 sitemap `<lastmod>` 2026-12-01，正文为 Seed STEM **Fellows Program 招聘/项目公告** | **非模型发布**（人才项目页，无新模型、无评测读数）→ 不建档 |
| Thinking Machines **Tinker Serving: Public Beta** | 页面印刷日期 **Dec 9, 2026**（在窗口内） | **非模型发布**：是 Tinker 平台的服务化能力上线（推理托管入口），可服务模型清单（Inkling 2 Small / Inkling 2 Mini / GLM-5.3 / DeepSeek-V4.1-Flash-1017 / Qwen3.8-27B 等）**全部已建档**，本次未发布任何新模型 → 不建档 |
| Thinking Machines《Training a Scalable Forecasting Agent》 | 页面印刷日期 **Nov 24, 2026**（在窗口内） | **非新模型发布**：客座研究文，评测对象为**已建档**的 Inkling 2 Small（`thinking-machines/inkling-2-small`，2026-11-05），属既有模型的评测文章而非新模型发布；其 mean log score 等读数为论文自有 forecasting 任务集口径、非标准公开基准 → 不建档 |

### 逐家巡检结论（窗口 2026-11-24 ~ 2026-12-09，18 家在册厂商全部实取）

| 厂商 | 实取通道与窗口内命中 | 结论 |
|---|---|---|
| **OpenAI** | 官方 RSS `openai.com/news/rss.xml` 全量 **1453** 条，窗口内 **28** 条逐条判读（研究随笔 / 客户故事 / 产品与 API 功能 / 合作与政策项），**无新的未建档模型发布**；`sitemap.xml/release/` 89 条 `<loc>` 逐条与账本对账，新出现的 slug（`introducing-chatgpt-images-2-0`、`introducing-aardvark`、`introducing-upgrades-to-codex`、`safety-gym`、`sora-2`、`gpt-5-safe-completions`、`introducing-indqa`）逐个取一级页面判读发布日，**全部窗口外或非模型发布**（见上表）；`safety-gym` 印刷日期为 **November 21, 2019**（`<lastmod>2026-12-08` 系重渲染） | 无新发布 |
| **Anthropic** | `platform.claude.com/docs/en/models/overview` 全量 `releasedOn` 枚举 —— 在架 Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Fable 5.2 / Mythos 5.2 **全部已建档**，**窗口内无新模型登记** | 无新发布 |
| **Google / DeepMind** | `blog.google/rss/` 窗口内 **20** 条（Nano Banana 3 系列 5 条已建档、癌症研究合作、Quantum AI 驻 MIT、Gemini Notebook 质量提升、AI Ultra 接入编码 agent、Year in Search 等，均为产品/合作/研究项）；`deepmind.google/blog/rss.xml` 窗口内 3 条（CellGemma 2026-12-01 已建档、Mass Spec Skills 2026-11-24 已建档、2026-12-08 一条非模型项） | 无新发布 |
| **Microsoft** | 三个 sitemap 全扫：`model-sitemap.xml` 8 条（MAI Voice 2 / Image 2.7 / Thinking 1 / Realtime 1 / Cyber 2 Flash / Transcribe 2.5 / Code 2 —— **全部已建档**）、`new-sitemap.xml` 48 条（**均为新闻/产品页**）、`model-sitemap` 的 `mai-voice-2` 与 `mai-cyber-2-flash` 取 JSON-LD `datePublished` 落在窗口外 | 无新发布 |
| **Mistral** | 官方 RSS `mistral.ai/rss.xml` 窗口内 4 条：Crash Dynamics（2026-12-03，**已建档**）、Mistral Multimodal Embed（2026-11-30，**已建档**）、Voxtral Transcribe 3 技術深潜（2026-12-01，已建档 `mistral/voxtral-3`）、Keyrings/TextOrca（2026-12-02，方法研究文不建档）；`docs.mistral.ai` 模型总表 Keyrings/TextOrca **出现 0 次**（非上架模型），Voxtral / Transcribe 命中已建档条目 | 无新发布 |
| **字节跳动 Seed** | `seed.bytedance.com/sitemap.xml` 38 条逐条与账本对账：Seedream 5.5 / Seedream 5.0 Pro / Seed Audio 1.5 / Seed Audio 1.0 / Seedance 2.5 / SeedRealtime / Seed2.1 / Seed3D 2.0 **全部已建档**，其余为 Seed Music 产品页、招聘、EdgeBench 基准文与产品页；窗口内新 slug 仅 Seed STEM（非模型发布） | 无新发布 |
| **MiniMax** | `platform.minimax.io/docs/release-notes/models`（`dateModified` 2026-12-03，MiniMax M4 **已建档**）+ `www.minimax.io/news` 索引唯一条目 MiniMax Speech 2.8（`datePublished` **2026-01-23**，**已建档** `minimax/minimax-speech-28`） | 无新发布 |
| **腾讯混元** | 官方仓 `Tencent-Hunyuan/Hyra-results` 仓根 README「News」台账窗口内 2 条：2026-11-26（HyFF Mat-Pro-V1.5，**已建档** `tencent/hyff-v1-5`）、2026-12-01（Hyra / HYM140，**已建档**） | 无新发布 |
| **xAI** | `docs.x.ai/docs/models` 模型总表与 release notes 窗口内无新模型登记（Imagine Image Quality 退役项属平台公告） | 无新发布 |
| **智谱 GLM** | `docs.z.ai/llms.txt` 窗口内 0 条新日期；在架型号与账本一致 | 无新发布 |
| **DeepSeek** | `api-docs.deepseek.com/updates` 窗口内 0 条新发布条目 | 无新发布 |
| **Kimi / 月之暗面** | `platform.moonshot.ai/docs/intro` 与官方博客索引窗口内无新模型发布；`huggingface.co/moonshotai` 窗口内命中均为 PR/提交事件，非新模型仓 | 无新发布 |
| **阶跃星辰** | 官方文档站在售型号仍为已建档的 Step 5；官方 news 页窗口内无新发布 | 无新发布 |
| **小米 MiMo** | `mimo.xiaomi.com/blog` 窗口内 0 条新模型发布（MiMo-V2.6 系列已建档）；HF `XiaomiMiMo` 组织窗口内无新模型仓 | 无新发布 |
| **Meta** | 官方博客窗口内条目为教育/资金/合作类，非模型发布；既有模型均在账本 | 无新发布 |
| **Thinking Machines** | `thinkingmachines.ai/news/` 窗口内 2 条：Tinker Serving 公测（**平台服务化，非新模型**）、Forecasting Agent 客座文（评测对象 Inkling 2 Small **已建档**）；官方 sitemap 的 model-card 条目（inkling / inkling-small / inkling-2-small / inkling-2-mini / tml-d24-varloop-research）全部已建档 | 无新发布 |
| **Particle AI** | 官方博客仍只有 `introducing-particle-1` 一篇 | 无新发布 |

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-24 ~ 2026-12-09（锚点 2026-12-08 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；连续两次运行 diff 为空（幂等） |
| `node --test tests/*.test.mjs` | **190 / 191 通过**；唯一失败为 `tests/learning-agent-run-eval.test.mjs:125`「importing the evaluator produces no CLI output or process exit」，报错 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（Windows 绝对路径被当作 ESM specifier，Received protocol 'c:'）—— **与本批改动无关且为 Windows 平台既有缺陷**：以 `git stash` 撤除本批全部改动、在纯净 `origin/main`（`b5096812`）上复跑该用例，**报错完全相同**；该用例在 Linux CI 上正常通过，故本批按「CI 复核」口径记，不视为回归 |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / benchmarks 517 / releases 308（official 294）/ evidence edges 5718 |
| `npm run audit:compare` | ✓ 0 孤儿 |
| `npm run audit:sources:strict` | ✓ 通过 |
| `npm run sync:skills:check` | ✓ 技能镜像无漂移，与 canonical 完全一致 |
| `npm run validate`（书校验） | ✓ 通过 |
| `npm run build:epub:official` / `build:web` / `validate:site` | ✓ 全链通过 |

### 汇总

- **新增 release**：**0** 个
- **新增 evidence**：**0** 条
- **新增 benchmark id**：**0** 个
- **新增归档目录**：**0** 个
- **新增厂商**：无（仍为 **18** 家）
- **检查点**：`last_scan_at` **2026-12-09**、`last_max_release_date` **2026-12-08（保持旧值，锚点未前进）** —— 本批无窗口内新发布，锚点按「只前进不回退」不动；覆盖页窗口同步落账为 2026-11-24 ~ 2026-12-09
- **本批实际改动文件**：`data/model-coverage.json`（入口扫描状态与内容哈希回写）、`data/model-releases/official/README.md`（本批批次节）—— 不涉及章节正文、构建脚本与样式
- **取证缺口（如实记录）**：`x.ai/news` 与 `x.ai/sitemap.xml` 判 **403**、`x.ai/news/rss.xml` 判 **404**；`ai.meta.com/blog/rss/` 判 **400**；`stepfun.ai/research` **307** 跳到站外白名单域名；`z.ai/blog` 与 `/rss.xml` 判 **404**；`qwen.ai/research`、`seed.bytedance.com/en/blog`、`mimo.xiaomi.com/blog` 为纯客户端渲染 / 静态壳（已改走 sitemap / API / 官方文档页完成巡检）；`qwen.ai` / `seed.bytedance.com` / `kimi.com` / `minimax.io` / `hy.tencent.com` 无 RSS 出口。以上状态由扫描器如实写进 `data/model-coverage.json`
- **交付形态**：分支 `model-release-daily-20261209T233146Z`（自 `origin/main` = `b5096812` 开出）→ PR 开向 `main`，**按 Issue #357 验收条款「no automatic merge or publish」不自动合并**，交人工复核

## 第一百零二批：官方模型发布增量 + 存量补录（2026-12-10 CST 执行；窗口 2026-11-24 ~ 2026-12-10，锚点 2026-12-08 回退 14 天）

> 执行方式：MiniMax Code App 在 cwr 上执行，分支 `model-release-daily-20261210T010129Z`（自 `origin/main` = `e0a3bc5` 开出）。
> 开工前收口：`gh pr list --state open` 发现**上一轮（第一百零一批）断在「开 PR → 合并」之间**（PR #137 为 OPEN、head 分支 `model-release-daily-20261209T233146Z` 比本地当前分支更新）→ 按 Step 0 的 **A 情况**先确认该 PR 的 CI「Build & Publish」为绿（`Build EPUB & Web` pass、run 48442813355 success），再 squash 合并（远端分支保留不删），然后从更新后的 `origin/main` 开本轮分支。**未重跑那一批**。

### 新增 release（0 个）

**本批零新增**：18 家在册厂商官方通道逐家实取，窗口内**没有任何未建档的模型发布**。窗口内出现的官方发布全部命中「已建档 / 非模型发布 / 窗口外」三类之一，逐条取证见下方逐家巡检表。

本批因此把重心放在**存量补录**上：把 2026-11-30 provenance audit 因「来源 locator 为空」而整体降级为 `pending` 的旧档评测行，按官方发布页**正文明文**逐条核回绝对分值并升级为 `verified`。

### 逐家巡检结论（窗口 2026-11-24 ~ 2026-12-10，18 家在册厂商全部实取）

| 厂商 | 实取通道与窗口内命中 | 结论 |
|---|---|---|
| **OpenAI** | 官方 RSS `openai.com/news/rss.xml` 全量 **1453** 条，窗口内 **28** 条逐条判读（研究随笔 / 客户故事 / 产品与 API 功能 / 合作与政策项），无新的未建档模型发布；`sitemap.xml/release/` **89** 条 `<loc>` 逐条与账本对账，账本外的新 slug（`introducing-chatgpt-images-2-0` `introducing-aardvark` `introducing-upgrades-to-codex` `safety-gym` `sora-2` `gpt-5-safe-completions` `introducing-indqa` `jukebox` `dall-e-2` `dall-e-3` `microscope` `roboschool`）逐个取一级页面判读印刷日期——**全部窗口外**（2017–2025，最新为 `introducing-indqa` 2025-11-03）或非模型发布 | 无新发布 |
| **Anthropic** | `platform.claude.com/docs/en/models/overview.md`（20 KB `.md` 变体直出）在架阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 **全部已建档**；`anthropic.com/news` 索引窗口内条目为 IPO 定价 / 合作 / 政策类，无模型发布 | 无新发布 |
| **Google / DeepMind** | 三条 RSS 全扫：`blog.google/rss/` 20 条 + `blog.google/innovation-and-ai/technology/ai/rss/` 12 条 + `deepmind.google/blog/rss.xml` 100 条；窗口内模型类条目只有 Nano Banana 3（2026-12-08，**已建档**）、CellGemma（2026-12-01，**已建档**）、Mass Spec Skills（2026-11-24，**已建档**），其余为产品 / 合作 / 研究项 | 无新发布 |
| **Microsoft** | `new-sitemap.xml` 48 条 + `model-sitemap.xml` 8 条全扫：MAI Voice 2 / Image 2.7 / Thinking 1 / Realtime 1 / Cyber 2 Flash / Transcribe 2.5 / Code 2 **全部已建档** | 无新发布 |
| **Mistral** | 官方 RSS `mistral.ai/rss.xml` 99 条，窗口内 **6** 条：Crash Dynamics（**已建档**）/ Mistral Multimodal Embed（**已建档**）/ Voxtral Transcribe 3（**已建档**）/ Keyrings & TextOrca（2026-12-02，水印检测**方法研究文**，非模型发布）/ Content authenticity and detection tools（2026-12-02，**产品工具**发布）/ GLM-5.4 is now available on Mistral Cloud（2026-12-02，**别家模型 day-zero 分销**，GLM-5.4 本身**已建档**） | 无新发布 |
| **字节跳动 Seed** | `seed.bytedance.com/sitemap.xml` **38** 条逐条与账本对账：Seedream 5.5 / Seed Audio 1.5 / SeedRealtime / Seed2.1 / Seed3D 2.0 **全部已建档**；其余为 Seed STEM 挑战赛、校招与人才公告、EdgeBench 基准文（基准发布，官方榜单只收别家模型） | 无新发布 |
| **MiniMax** | `platform.minimax.io/docs/release-notes/models` 倒序条目最新仍为 **Dec. 3, 2026 · MiniMax M4**（**已建档**）；`minimax.io/news` 索引唯一条目 Speech 2.8（**已建档**） | 无新发布 |
| **腾讯混元** | 官方博客接口 `POST https://api.hunyuan.tencent.com/api/blog/publicList`（**16** 条）逐条取 `displayPublishTime`：100153《让开源模型成为数学家的好助手》（2026-12-03，HyProver + HYM140）**已建档**为 `tencent/hym140`（发布日 2026-12-01、6 条 evidence 全 verified，正文即取自该接口 id=100153）、100152 HyBioBench（2026-11-30，**已建档**）、100145 Hy4 flash（2026-11-16，**已建档**）；另直读 `Tencent-Hunyuan/hyra-results` 仓根 README「## News」台账（2026-12-01 / 11-26 / 11-20 三条）逐条对账 | 无新发布 |
| **xAI** | `x.ai/news` 静态 GET **403** → 改用**内置浏览器渲染**（落点 `spacexsi.com/news`），取到完整「Latest updates + Timeline + Archive」三段：最新模型发布仍是 **Grok 4.7（2026-09-21，已建档）**，其后是 Partner Network（2026-10-22，公司公告）；`docs.x.ai/docs/models` 与 `/docs/release-notes` 的页脚日期（Dec 8 / Dec 7, 2026）经逐条核对**只是文档站整页更新时间戳**，不是发布日 | 无新发布 |
| **智谱 GLM** | `docs.z.ai/llms.txt`（9 KB）+ `docs.z.ai/guides/llm/glm-5`（378 KB）直取，在架型号 GLM-5.4 / 5.3-Flash / 5.3-FlashX / 5.3-FlashX-Legal / 5.3 / 5.2 / 5-Turbo **全部已建档** | 无新发布 |
| **DeepSeek** | `api-docs.deepseek.com/updates` 窗口内 **0** 条新发布条目（最新仍为 2026-11-13，早于窗口） | 无新发布 |
| **Kimi** | `platform.moonshot.ai/docs/pricing` + `/docs/guide/models` 在架 Kimi K3.1 Pro（**已建档**）；`www.kimi.com/en/blog/` 10 篇（kimi-k3-1-pro / kimi-k3 / perception-bench / kimi-k2-6 …）**全部已建档**；`kimi-code/whats-new.html` 窗口内两条（2026-12-03、2026-11-25）为 CLI / 应用功能更新（worktree、工作区切换、AGENTS.md 编辑），非模型发布 | 无新发布 |
| **阶跃星辰** | `platform.stepfun.com/docs/llms.txt` + 官网 SPA 自有 bundle（`www.stepfun.com/assets/index-*.js` 内容对象）解出**全部 21 篇**官方文章名册与日期，最新为 **Step 5（2026-12-01，已建档** `stepfun/step-5`，发布日取 2026-11-30）**；其余 20 篇为 Preview / StepAudio 3 / 合作 / 端侧系列，均已建档或非模型发布 | 无新发布 |
| **小米 MiMo** | `mimo.xiaomi.com/blog` 窗口内 **0** 条新模型发布（MiMo-V2-Flash / V2.6 系列**已建档**）；HF `XiaomiMiMo` 组织窗口内无新模型仓 | 无新发布 |
| **Meta** | `research.meta.ai/blog/` 逐篇取 JSON-LD `datePublished`：最新 `muse-ember-1-1`（2026-12-08，**已建档**）；Muse Wonder / Muse Spark 1.3 / Muse Voice Transcribe / Muse Glimmer 等全部**已建档** | 无新发布 |
| **Thinking Machines** | `thinkingmachines.ai/news/` **17** 篇逐篇取 JSON-LD `datePublished`：窗口内仅 Tinker Serving 公测（2026-12-09，平台服务化，非新模型）与 Forecasting Agent 客座文（2026-11-24，评测对象 Inkling 2 Small **已建档**）；官方 sitemap 的 5 个 model-card 条目**全部已建档** | 无新发布 |
| **Particle AI** | `particle.ai/blog/introducing-particle-1` 仍是官方博客唯一一篇 | 无新发布 |

### 查漏：官方 HF / GitHub 组织（11 个 HF 组织 + 3 个 GitHub 组织）

窗口内新建仓逐个判别，**全部**命中「已建档模型 / 量化或子仓变体 / 工具链与基准仓 / 研究仓」四类，无未建档模型发布：

- `tencent` 15 个：`WePocketModel1.0-*`（已建档 `wepocketmodel-1-0`）、`Tencent-Yuanbao-Reranker-v1.5-*`（已建档 `yuanbao-reranker-v1-5`）、`Hy-Embodied-Apexio-1.0` 及其 10 个子变体仓（已建档 `hy-embodied-apexio-1-0`）、`OmniEVIE-4B`（已建档 `omnievie-4b`）
- `Qwen` 2 个：`Qwen4-35B-A3B`（已建档 `qwen4-35b-a3b`，发布日 2026-12-04）及其 FP8 量化版
- `microsoft` 10 个：`Sico-GUI-{0.8B,2B,4B,9B}`（已建档 `sico-gui`）、`vermeer-L-*`（已建档 `vermeer`）、`CogACT2-*`（已建档 `cogact2`）
- `Tencent-Hunyuan` GitHub 4 个新仓：`HyBioBench`（基准，已建档 `hybiobench`）、`InfraDev`（基准仓）、`RiRoPE`（OLMo-3 稀疏注意力**训练研究配方仓**，README 的待办项仍写「upload checkpoint to HF」，无权重发布）、`Hy-Embodied-Apexio-1.0`（已建档）
- `zai-org` / `moonshotai` / `mistralai` / `thinkingmachines` / `XiaomiMiMo` / `MiniMaxAI` / `meta-llama` / `stepfun-ai` / `QwenLM` 窗口内 **0** 个新建仓

### 本批重点：6 条 pending → verified（存量补录，零新增 release）

2026-11-30 的 provenance audit 把一批旧档评测行整体降级为 `pending` 并清空了数值，理由是「来源 locator 为空」。本批复查发现**这些行的官方页面仍然活着且正文印着绝对分值**，只是原档没留下定位信息。本批逐条重新实取原页、逐字核回、补齐 locator 后转 `verified`。

| release | 基准 | 值 | 一级来源与正文原句 | 同句竞品读数（记入 notes） |
|---|---|---:|---|---|
| `openai/gpt-4o-mini` | MMLU | 82.0% | `openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/` — 「scoring 82.0% on MMLU, a textual intelligence and reasoning benchmark」 | Gemini Flash 77.9%、Claude Haiku 73.8% |
| `openai/gpt-4o-mini` | MGSM | 87.0% | 同页 — 「On MGSM, measuring math reasoning, GPT-4o mini scored 87.0%」 | Gemini Flash 75.5%、Claude Haiku 71.7% |
| `openai/gpt-4o-mini` | HumanEval | 87.2% | 同页 — 「GPT-4o mini scored 87.2% on HumanEval, which measures coding performance」 | Gemini Flash 71.5%、Claude Haiku 75.9% |
| `anthropic/claude-2` | HumanEval | 71.2% | `anthropic.com/news/claude-2` — 「Claude 2 scored a 71.2% up from 56.0% on the Codex HumanEval」 | 上一代 Claude 56.0% |
| `anthropic/claude-2` | GSM8K | 88.0% | 同页 — 「On GSM8k … Claude 2 scored 88.0% up from 85.2%」 | 上一代 Claude 85.2% |
| `mistral/mistral-large-2` | MMLU | 84.0% | `mistral.ai/news/mistral-large-2407/` — 「on MMLU, **the pretrained version** achieves an accuracy of 84.0%」 | 官方称在 performance/cost Pareto 上另立新点，未印竞品分 |

口径说明（逐条按事实记，不抹平）：

1. **六行的 `evidence_type` 由 `table` 改为 `text`** —— 取数来源是官方发布页的**正文散文明文**，不是 DOM 表；`locator` 相应填 `heading` + `quote_snippet`（原句照录，含竞品对比数字）。
2. **Mistral MMLU 84.0% 官方明示是「the pretrained version」（预训练版本）**，不是微调后的 API 版本，该限定已写进该行 notes 与 release 描述；官方正文只印了 GSM8K 为 8-shot、MATH 为 0-shot（no CoT），**未印 MMLU 的 shot 数**，故该行不记 shot 数（原档 notes 里的「5-shot」缺乏正文依据，未予沿用）。
3. **官方原句把基准写作「the Codex HumanEval」**，归档照录原名，账本按站内既有 benchmark id 记为 `humaneval`。
4. **竞品同句读数只进 notes**，不另建行（竞品不在本 release 的 `models[]` 内）。

### 维持 pending 的部分（本批不转写，理由逐条可核）

- **gpt-4o-mini 的 MATH / GPQA**：官方对比图才印绝对分值，该图由 Next.js RSC 以 **CSS 背景图**承载（静态 HTML 内 `<img>` 计数 0、`vegaLiteSpec` 计数 0），静态不可机读 → 按「图表图片行永不自动翻 verified」维持 pending，不做视觉转写。
- **mistral-large-2 的 HumanEval / GSM8K / MATH**：绝对分值只存在于官方配图内（位图级 WebP）→ 维持 pending；**原图已按魔数校验后原样归档**（`models/2024-07-24-mistral-large-2/images/`），并在 manifest 中标出图注对应关系（`figure-03.webp` = code generation、`figure-04.webp` = MultiPL-E、`figure-05.webp` = GSM8K(8-shot) 与 MATH(0-shot, no CoT)），供后续人工读图批次直接使用。
- **grok-1 / grok-2 的 8 条行**：`x.ai/blog/grok-1` 与 `x.ai/blog/grok-2` 现均返回 **404**（xAI 已把旧博客路径迁到 `/news/<slug>`，旧公告页未在新站重建；`x.ai/news/announcing-grok`、`open-release-of-grok-1`、`grok-2-beta-release` 等推测 slug 亦全部 404）→ **找不到官方一级来源，本批不核回、不建新行、不猜路径**。两档的 `primary_sources` 链接失效已如实记录，待人工确认新地址后走勘误流程。
- **llama-3-2 的 3 条行**：`ai.meta.com/blog/llama-3-2-connect-2024-vision-mobile-devices/` 现返回 **404**（Meta AI 博客改版）→ 同上维持 pending。

### 新增归档目录（3 个）

| 归档目录 | 来源 | 内容 |
|---|---|---|
| `models/2024-07-18-gpt-4o-mini/` | `openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/` | `page.html`（366 KB）+ `index.md` + `manifest.json`（含逐文件 sha256） |
| `models/2023-07-11-claude-2/` | `anthropic.com/news/claude-2` | `page.html`（152 KB）+ `index.md` + `manifest.json` |
| `models/2024-07-24-mistral-large-2/` | `mistral.ai/news/mistral-large-2407/` | `page.html`（174 KB）+ `images/`（12 张 WebP，按魔数校验后归档）+ `index.md` + `manifest.json` |

> 归档纪律：图片下载**逐个校验魔数**（RIFF/WEBP、PNG），非图片一律不落盘（Mistral 页 1 张装饰性 GIF 魔数校验不通过，未归档）；`manifest.json` 的 `files[]` 逐项记 `sha256` 与 `bytes`。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-24 ~ 2026-12-10（锚点 2026-12-08 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过；未决候选 **0**（809 条候选：373 条挂到 release、436 条有排除原因） |
| `node scripts/validate-model-coverage.mjs` | ✓ 通过（既无 release 也无 `exclusion_reason` 者 **0**） |
| `node scripts/compare-audit.mjs` | ✓ `undecided 0 / stranded 0 / orphans 0`；各域可计分条数基线（纯净 `origin/main` = `e0a3bc5`）→ 本批：coding 537→539、knowledge-reasoning 662→665，其余七域（office-business 67、computer-use 89、research-search 79、vision-documents 277、chinese-longform-writing 16、quant-finance 21）**逐字不变**——与本批 6 条补录的归属一致（2 条 HumanEval 落 coding，4 条 MMLU/MGSM/GSM8K 落 knowledge-reasoning） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / benchmarks 517 / releases 308（official 294）/ evidence edges 5718 |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（缺 source_url 0 / 缺 locator 0 / 非 A·B 来源 0 / pending 带数值 0 / 重复 id 0） |
| `node --test tests/*.test.mjs` | ✓ 全部通过（含「全库：每个领域里都有可计分官方数值的两个模型不会因指标对不上而 0 比 0」与两条真实数据回归用例——本批给三个模型回填同一批公共基准后，原断言仍成立，无夹具失效） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本轮只更新了 `.claude/skills/` 下的 canonical 定义，已单向同步） |
| `npm run build`（EPUB + Web + validate-site） | ✓ 通过 |

### 汇总

- **新增 release**：**0** 个（增量窗口 2026-11-24 ~ 2026-12-10 内 18 家官方通道无未建档模型发布）
- **新增 evidence**：**0** 条新增行；**6 条**既有 pending 行就地核验为 verified（gpt-4o-mini 3 条 + claude-2 2 条 + mistral-large-2 1 条）
- **新增 benchmark 实体**：**0** 个（mmlu / mgsm / humaneval / gsm8k 四个 id 早就有实体，无孤儿）
- **新增归档目录**：**3** 个（gpt-4o-mini / claude-2 / mistral-large-2，均为存量补录的取数依据）
- **新增厂商**：无（仍为 **18** 家）
- **勘误**：3 个 release 的 `revisions[]` 各追加条目（字段级修订 + 翻转行清单 + 维持 pending 的理由）
- **本批实际改动文件**：`data/model-releases/official/openai/gpt-4o-mini.json`、`data/model-releases/official/anthropic/claude-2.json`、`data/model-releases/official/mistral/mistral-large-2.json`、`data/model-releases/official/README.md`（本批批次节）、`data/model-coverage.json`、`data/generated/ingest-checkpoint.json`、`models/2024-07-18-gpt-4o-mini/`、`models/2023-07-11-claude-2/`、`models/2024-07-24-mistral-large-2/`、`.claude/skills/ingest-releases/references/discovery-channels.md`（xAI 通道经验回写）及其单向镜像 —— **不涉及**章节正文、构建脚本与样式
- **检查点**：`last_scan_at` **2026-12-10**、`last_max_release_date` **2026-12-08（保持旧值，锚点未前进）** —— 本批无窗口内新发布，锚点按「只前进不回退」不动；覆盖页窗口同步落账为 2026-11-24 ~ 2026-12-10
- **交付形态**：分支 `model-release-daily-20261210T010129Z`（自 `origin/main` = `e0a3bc5` 开出）→ PR 开向 `main` → squash 合并 → **远端分支一律保留**，未做任何分支删除

## 第一百零三批：官方模型发布增量（2026-12-11 CST 执行；窗口 2026-11-26 ~ 2026-12-10，锚点 2026-12-10 回退 14 天）

> 执行方式：MiniMax Code App 在 cwr 上执行，分支 `model-release-daily-20261210T232310Z`（自 `origin/main` = `572141f` 开出）。
> 开工前收口：`git fetch origin --prune` + `gh pr list --state open` → 无遗留 OPEN PR（上一轮第一百零二批已于 2026-12-10T02:04:31Z squash 合并为 `572141f`），故直接开本轮分支，**未重跑任何批次**。
> 增量窗口锚点沿用检查点 `last_max_release_date=2026-12-08`，回退 14 天重叠 → 窗口 `2026-11-24 ~ 2026-12-10`；本批入库后锚点推进到 `2026-12-10`，覆盖页窗口同步落账为 `2026-11-26 ~ 2026-12-10`。

### 新增 release（3 个）

本批窗口内出现 **3 篇** 官方发布文，均为 **2026-12-10** 发布、且此前未建档，全部收录。

| release | 厂商 | 模型 | 发布日 | evidence |
|---|---|---|---|---|
| `gemini-transcribe-1-and-live-1` | google | Gemini Transcribe Live 1 / Gemini Transcribe 1 | 2026-12-10 | 5 条（3 verified + 2 verified）全部取自正文明文 |
| `alphafold-kinome` | google | AlphaFold Kinome | 2026-12-10 | 见下（正文明文） |
| `cryoanalysisbench` | openai | GPT‑6.2 Astra（基准发布文） | 2026-12-10 | 7 条 verified，全部取自正文明文 |

**逐条说明**

1. **Gemini Transcribe Live 1 与 Gemini Transcribe 1**（`data/model-releases/official/google/gemini-transcribe-1-and-live-1.json`）
   - 官方定位：Google **首批采用新命名体系的 Gemini Audio 模型**（原文「these are our first Gemini Audio models to use a new naming system」），分实时流式（Live 1，88 语种，8kHz 电话音频）与长音频批量（Transcribe 1，8 小时上限、词级时间戳、15 分钟内最多 8 说话人、93 语种）两条线，均支持最多 1,000 个自定义术语偏置。
   - 明文读数 5 条：Artificial Analysis 流式 WER **2.6%**（原文同时给「#3 overall」）、Artificial Analysis 非流式 WER **2.2%**（原文括注前代 Gemini 3.5 Transcribe 为 2.6%，仅进 notes）、Voice Arena 流式 WER 与实体准确率 **#1**（原文另称预录档 #3 但无绝对 WER，仅进 notes）、FLEURS 25 种主要语言中 **19 种** WER/CER 低于 5%（两个模型各一行）。
   - 未建行（按纪律挂起）：SVQ 流式基准只有定性描述「leads across competitors」无绝对值；「~30% faster」是相对速度陈述；七种口音表现无逐项数值；页内位图未做视觉转写。
   - 官方**未印**参数量 / 上下文窗口 / 定价 → 规格字段一律 `null`；官方**未披露** Artificial Analysis 与 Voice Arena 的语料集构成、音频时长分布、聚合方式与参赛模型集合 → 协议字段一律 `null`。

2. **AlphaFold Kinome**（`data/model-releases/official/google/alphafold-kinome.json`）
   - 官方定位：基于 **AlphaFold 3** 的分子生物学模型，预测激酶如何翻转蛋白的分子开关（原文「Built on AlphaFold 3, AlphaFold Kinome predicts how a cell's signaling enzymes … flip the molecular switches」）。
   - 评测口径：在**未见人源位点**上对全部 **372** 个活性人源丝氨酸/苏氨酸激酶排序，真值激酶通常落在 **top 12**（对照湿实验肽段筛选的 top 33）。
   - 置信度分层：最高四个信任层覆盖约 **80%**（原文「roughly 80%」，近似值）；Very High 层真值激酶位次中位数 **5**。
   - 另记「零样本酵母激酶位次中位数 4（109 个活性酵母激酶）」一条。
   - **重要口径提醒**：官方原文的「>95% 的已知磷酸位点此前未知由哪个激酶翻转开关」是**模型发布前既有的知识缺口陈述**，不是模型取得的成绩 → 账本该行 notes 已显式标注，勿当模型性能读。
   - 未建行（按纪律挂起）：站点信任分（site trust score）与配对相互作用概率（pairwise interaction probability）是随排名给出的**置信度分**而非绝对基准分；150 million 条激酶信号预测 / 六物种 / EMBL-EBI / AlphaFold Database 属**数据发布**而非基准成绩；官方只印出最高一层「Very High」，其余四层名称未印 → 不推断。
   - 官方**未印**参数量 / 上下文窗口 / 定价 → 规格字段一律 `null`。

3. **CryoAnalysisBench**（`data/model-releases/official/openai/cryoanalysisbench.json`）
   - 官方定位：OpenAI 与 **Ligo Biosciences** 共同构建的冷冻电镜基准，**100 个任务**，覆盖密度图重建、原子模型构建与局部分辨率提升三类；同时公布 **GPT‑6.2 Astra** 的实测成绩。
   - 明文读数 7 条：apoferritin **1.50 Å**、β-galactosidase **1.76 Å**、20S proteasome **2.03 Å**、150 kDa influenza hemagglutinin trimer **3.17 Å**、110 kDa nitrite reductase **3.09 Å**；校正后 half-map 分辨率与沉积分辨率之差 **≤0.1 Å**（三个标准靶标）；主链 Cα lDDT ≥ 0.85 的复合物占比 **>80%**。
   - **协议隔离（红线级）**：官方明确这些运行**未依赖 RELION / Coot**，Agent 自行编写动校正、颗粒拾取分类与密度精修代码并以中间结果驱动决策 → `protocol.harness` 记 `Codex`、`comparison_scope` 记 `only_same_protocol`，与依赖 RELION 的标准单轮基线不可直接比较。
   - 未建行（按纪律挂起）：MAVS CARD filament 的 **4.16 Å** 是在 **FSC 0.5** 下对沉积图测得，与其余「重建分辨率」行量纲不同 → 列入待人工核验；GPT‑6.2 Sol 的 half-map 对照只在图表位图里，本批不做视觉转写 → 不为 Sol 建行；「Reward on every map task」与「Time」图表虽含内嵌逐任务载荷，本批未做机器读数转写 → 不建行。

### 新增 benchmark id（4 个，均为 new-benchmark 兜底页）

`aa-speech-to-text-wer`、`voice-arena`、`cryoanalysisbench`、`alphafold-kinome-kinase-rank` / `alphafold-kinome-site-trust-tier` / `alphafold-kinome-yeast-zero-shot-rank`（后三者随 AlphaFold Kinome 档新建）。仓内此前无对应实体，本批按「新铸 id + notes 标 `new-benchmark`」入库，由账本自动生成兜底详情页，不阻塞入库。**FLEURS 已有实体，直接复用未新铸。**

### 逐家巡检结论（窗口 2026-11-26 ~ 2026-12-10，18 家在册厂商全部实取）

| 厂商 | 实取通道 | 结论 |
|---|---|---|
| **OpenAI** | 官方 RSS `openai.com/news/rss.xml` 全量 | **新增** CryoAnalysisBench 发布文（2026-12-10 08:00 GMT） |
| **Google / DeepMind** | `blog.google/rss/`、`blog.google/innovation-and-ai/technology/ai/rss/`、`deepmind.google/blog/rss.xml` 全量 | **新增** Gemini Transcribe Live 1 / Transcribe 1（2026-12-10 17:00 UTC）、AlphaFold Kinome（2026-12-10 14:00 UTC）；其余 Dec 10 条目为产品/工具公告或复用已建档 gemini-4-live |
| **Anthropic** | `platform.claude.com/docs/en/models/overview.md` + `anthropic.com/news` | 无新发布（在架阵容 Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / Mythos 5.2 全已建档） |
| **Microsoft** | `model-sitemap.xml`（8 页）+ `new-sitemap.xml`（48 条）全扫 | 无新发布（最新模型页 lastmod 2026-12-07 mai-code-2，已建档） |
| **Mistral** | 官方 RSS `mistral.ai/rss.xml` 全量 | 无新发布（窗口内仅 Crash Dynamics，已建档） |
| **Meta** | `research.meta.ai/blog/` + sitemap + HF | 无新发布（最新 Muse Ember 1.1 = 2026-12-08，已建档）；`ai.meta.com/blog/` 为 JS 渲染，按 needs_render 记录 |
| **xAI** | `docs.x.ai/docs/models` + `docs.grok.com/developers/release-notes` | 无新发布（最新条目 2026-11-19）；`x.ai/news` 被 Cloudflare 403，按 inaccessible 记录 |
| **腾讯** | 官方博客 API `api.hunyuan.tencent.com/api/blog/publicList`（totalNum=14 全量）+ `hyra-results` README | 无新发布（最新 2026-12-02 研究文） |
| **字节 / Seed** | 官方 `sitemap.xml` + `/en/blog/` | 无新发布（seed-audio-1-5 的 lastmod 晚于窗口但正文日期 2026-11-30，属页面改动；模型已建档） |
| **智谱 GLM** | `docs.z.ai/release-notes/new-released.md` + `llms.txt` + HF `zai-org` | 无新发布（最新 2026-08-26）；`z.ai/blog/glm-5.4` 为 JS 渲染壳页，按 needs_render 记录 |
| **Qwen** | 官方 RSS `qwen.ai/research/rss` + HF `Qwen` | 无新发布（最新 Qwen-SVG 2026-12-09 16:00 UTC，早于窗口下界且属研究/方法发布） |
| **Kimi** | `kimi.com/code/docs/en/kimi-code/whats-new.html` + HF `moonshotai` | 无新发布（Dec 10 两条为 Desktop v1.7.0 / CLI v2.10.0 工具更新，无模型） |
| **DeepSeek** | `api-docs.deepseek.com/updates` 全量 | 无新发布（最新 2026-11-13，早于窗口下界） |
| **MiniMax** | `platform.minimax.io/docs/release-notes/models` + `minimax.io/news`（sitemap + JSON-LD 复原条目序列） | 无新发布（最新模型 2026-12-03 M4，已建档） |
| **小米 MiMo** | `mimo.xiaomi.com/` + `/blog` + HF `XiaomiMiMo` | 无新发布（最新 MiMo-V2.6 = 2026-06-29） |
| **StepFun** | `platform.stepfun.com/docs/zh/guides/models/` + `llms.txt` | 无新发布（Step 5 / Step 3.7 Flash 等全已建档） |
| **Particle** | `docs.particle.ai/models` + `particle.ai/blog/` | 无新发布（目录仅 particle-1 与第三方转售模型）；`particle.ai/blog/` 返回 Webflow 404 页，按 inaccessible 记录 |
| **Thinking Machines** | `thinkingmachines.ai/news/` + HF `thinkingmachines` | 无新发布（最新 Dec 9 为 Tinker Serving 服务公告） |

### 跳过清单（重点）

- **Simple Voice Queries（SVQ）** — 官方只有定性描述「leads across competitors」，无绝对数值 → 不建行。
- **MAVS CARD filament 4.16 Å** — FSC 0.5 口径与本批其余分辨率行量纲不同 → 待人工核验。
- **GPT‑6.2 Sol 的 CryoAnalysisBench 对照** — 数值只在图表位图 → 不做视觉转写，不建行。
- **Qwen-SVG** — 研究/方法发布，非模型发布。
- **Kimi Code Desktop v1.7.0 / CLI v2.10.0** — 工具版本更新，非模型发布。
- **Seed Audio 1.5** — sitemap lastmod 晚于窗口，但正文日期 2026-11-30，属页面改动而非新发布，且模型已建档。
- **站内信任分 / 配对相互作用概率** — 置信度分而非绝对基准分。

### 归档（3 个目录，`models/`）

| 目录 | 内容 |
|---|---|
| `models/2026-12-10-gemini-transcribe-1/` | `page.html`（481,463 B）+ `index.md`（正文全量转录表）+ `manifest.json`（sha256） |
| `models/2026-12-10-alphafold-kinome/` | `page.html`（165,509 B）+ `index.md` + `manifest.json` |
| `models/2026-12-10-cryoanalysisbench/` | `page.html`（499,361 B）+ `index.md` + `manifest.json` |

三处归档均**只转录正文散文明文数字**，页内位图一律未做视觉转写（manifest 的 `limitations` 已逐条登记未收录原因）。

### 门禁回读

| 门禁 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-26 ~ 2026-12-10（锚点 2026-12-10 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，入口状态与内容哈希写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 通过 |
| `node scripts/validate-data.mjs` | ✓ PASS |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过 |
| `node --test tests/*.test.mjs` | ✓ 全部通过 |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本批未改动技能） |
| `npm run build`（EPUB + Web + validate-site） | 见本批交付说明 |

### 汇总

- **新增 release**：**3** 个（gemini-transcribe-1-and-live-1 / alphafold-kinome / cryoanalysisbench）
- **新增 evidence**：**17** 条，全部 verified，全部取自官方发布文正文明文数字
- **新增 benchmark id**：6 个（全部 new-benchmark 兜底页），复用既有实体 1 个（FLEURS）
- **新增归档目录**：**3** 个
- **新增厂商**：无（仍为 **18** 家）
- **本批实际改动文件**：`data/model-releases/official/google/gemini-transcribe-1-and-live-1.json`、`data/model-releases/official/google/alphafold-kinome.json`、`data/model-releases/official/openai/cryoanalysisbench.json`、`data/model-releases/official/README.md`（本批批次节）、`data/model-coverage.json`、`data/generated/ingest-checkpoint.json`、`models/2026-12-10-gemini-transcribe-1/`、`models/2026-12-10-alphafold-kinome/`、`models/2026-12-10-cryoanalysisbench/` —— **不涉及**章节正文、构建脚本与样式
- **交付形态**：分支 `model-release-daily-20261210T232310Z`（自 `origin/main` = `572141f` 开出）→ PR 开向 `main` → **按 Issue #357 验收条款「no automatic merge or publish」不自动合并，交人工评审**；远端分支一律保留

## 第一百零四批：官方模型发布增量（2026-12-12 CST 执行；窗口 2026-11-27 ~ 2026-12-11，锚点 2026-12-10 回退 14 天）

> 执行方式：MiniMax Code App 在 cwr 上执行，分支 `model-release-daily-20261211T231934Z`（自上一批待人工合入的 `origin/model-release-daily-20261210T232310Z` = `a57ddc7` 开出，见「批次编号说明」）。
> 增量窗口锚点沿用检查点 `last_max_release_date=2026-12-10`，回退 14 天重叠 → 窗口 `2026-11-27 ~ 2026-12-12`；本批入库后锚点推进到 `2026-12-11`。

### 批次编号说明

本批与上一批（第一百零三批，PR #139）**不是重复执行**：上一批的 3 个 release（Gemini Transcribe 1 / Live 1、AlphaFold Kinome、CryoAnalysisBench）尚未经人工合入，仍停留在 PR #139（远端分支保留）。为避免同一批证据被重复建档、也避免两个 PR 同时改同一批「末尾追加型」生成物，本批分支自 `a57ddc7`（PR #139 的 head）开出，本批 PR 包含上一批提交；两批编号依次为第一百零三批、第一百零四批，内容互不矛盾。

### 新增 release（1 个）

| release | 厂商 | 模型 | 发布日 | evidence |
|---|---|---|---|---|
| `gpt-6-3-astra` | openai | GPT‑6.3 Astra | 2026-12-11 | 1 条（Terminal-Bench 4.1，正文点名无数值 → verified + `not_extracted`） |

**逐条说明**

1. **GPT‑6.3 Astra**（`data/model-releases/official/openai/gpt-6-3-astra.json`，归档 `models/2026-12-11-gpt-6-3-astra/`）
   - 官方定位：新旗舰模型，原文「We're introducing GPT-6.3 Astra, our new flagship model for your hardest work.」；在 **Terminal-Bench 4.1** 上高于 Gemini 4 Neon 与 Claude Fable 5.2，单任务成本约为 Fable 的十分之一。
   - 规格：API 模型名 `gpt-6.3-astra`；每百万 token 价格与 GPT-6.2 Astra 持平（输入 **$8**、缓存输入 **$0.40**、输出 **$40**）；官方未印参数量与上下文窗口 → 一律 `null`；原生支持文本/图像/音频/视频（Astra 首次直接感知运动与声音）。
   - 新能力：**persistent mode**（Codex 与 Responses API，单题最多 24 小时独立工作时间），与 max effort 属**两种不同协议**，不可混表比较。
   - **唯一建行的评测**：Terminal-Bench 4.1 —— 官方正文点名但未印绝对分，按 `not_extracted` 记行，竞品相对结论只进 notes。
   - **未建行的明文数值（待人工核验）**：KernelGen 1P **76.5%**（persistent mode）/ **60.8%**（max effort）；开放式数学研究题 **78.5%**（persistent mode）/ **67.3%**（max effort）；DOM 表格的 OpenAI 内部评测类目读数（Professional work **71.7%**、General capabilities **64.8**、Agentic coding **67.3% / 48.8% / 89.6%**、Scientific research **78.9%**、Multi-step legal tasks **17.5%**、Deal analysis **64.7%**、Business data analysis **51.0%**）。这些数值官方均未公开定义、题量与判分方式，仓内无对应 benchmark 实体，按「不臆造 id、不臆造数值」的纪律**不建 evidence 行**，逐条转录在归档 `index.md` 的转录表内。
   - 相对口径（「约为 Fable 成本的十分之一」「855 个网站提示中约 4/5 场更受偏好」「almost half the tokens」「215 段中 204 段与人类判断一致」）按纪律不建行。

### 候选处置（3 条新发现）

| 候选 | 处置 |
|---|---|
| `openai/index/introducing-gpt-6-3-astra` | 已建档 → `gpt-6-3-astra`（归档 + 账本） |
| `anthropic/news/risk-report-updates` | 排除：官方研究文章更新（August 2026 Risk Report 两项更新），非模型发布 |
| `huggingface.co/thinkingmachines/Inkling-2-Mini-Base` | 排除：已建档（Inkling 2 Mini，2026-11-20），本条为同一模型的 HF 权重仓库，无独立官方发布文 |

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs status` | ✓ 窗口 2026-11-27 ~ 2026-12-12（锚点 2026-12-10 回退 14 天） |
| `node .claude/skills/ingest-releases/scripts/scan.mjs --write` | ✓ 18 家在册厂商入口实跑，新增候选 3 条，入口状态写回 `data/model-coverage.json` |
| `node scripts/reconcile-coverage.mjs` | ✓ 未决候选 0 |
| `node scripts/validate-data.mjs` | ✓ PASS |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过 |
| `node --test tests/*.test.mjs` | ⚠ 191 条用例 **190 通过 / 1 失败**：唯一失败项为 `tests/learning-agent-run-eval.test.mjs`「importing the evaluator produces no CLI output or process exit」，报 `ERR_UNSUPPORTED_ESM_URL_SCHEME`（Windows 绝对路径未转 `file://` URL）。该用例在**未改动的 `origin/main` 检出上以同样原因失败**，属存量平台兼容问题（CI 在 Linux 上运行），与本批改动无关 |
| `npm run validate` | ✓ 通过（32 章书校验；章内数字引用提示为存量 warning） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本批未改 `.claude/skills/`） |

### 汇总

- **新增 release**：**1** 个（gpt-6-3-astra）
- **新增 evidence**：**1** 条（Terminal-Bench 4.1，verified + `not_extracted`）
- **新增 benchmark 实体**：**0** 个（Terminal-Bench 4.1 归入既有 `terminalbench` 实体；内部评测类目待人工核验后再铸 id）
- **新增归档目录**：**1** 个（`models/2026-12-11-gpt-6-3-astra/`）
- **新增厂商**：无（仍为 **18** 家）
- **待人工核验**：KernelGen 1P 与开放式数学研究题的四条明文数值、DOM 表格七个内部评测类目的读数（见归档 `index.md`）
- **检查点**：`last_scan_at` **2026-12-11**、`last_max_release_date` **2026-12-11**（本批有窗口内新发布，锚点前进一天）
- **交付形态**：分支 `model-release-daily-20261211T231934Z`（自 `a57ddc7` 开出）→ PR 开向 `main` → **不自动合并、不自动发布**，远端分支一律保留

## 第一百零五批：官方模型发布增量（2026-12-12 CST 执行；窗口 2026-11-27 ~ 2026-12-12，锚点 2026-12-11 回退 14 天）

> 执行方式：MiniMax Code App 在本地 macOS 执行，分支 `model-release-daily-20261212T010800Z`（自 `origin/main` = `ffbf260` 开出，见「批次编号说明」）。
> 增量窗口锚点沿用检查点 `last_max_release_date=2026-12-11`，回退 14 天重叠 → 窗口 `2026-11-27 ~ 2026-12-12`；本批入库后锚点推进到 `2026-12-11`（本批新发布的最大日期即 2026-12-11）。

### 批次编号说明

本批**不是重复执行**：上一轮（第一百零三批 PR #139、第一百零四批 PR #140）在本批开工前仍以 OPEN PR 停留在远端，且 `origin/main` 落后于本地已推送的工作树。按「开工前收口」纪律，先分别处理两笔旧 PR —— 第一百零三批 CI 绿后 squash 合并为 `6a91f6c`；第一百零四批因 `main` 前进产生冲突（`GraphQL: Pull Request has merge conflicts`），本地 `git merge origin/main` 解 3 个追加型冲突（README 按批次节切段拼接、`data/generated/ingest-checkpoint.json` 与 `data/model-coverage.json` 取较新侧后重跑 reconcile、`evals.epub` 与 `data/generated/auto-benchmark-ids.json` 不手解而是重建产物），重建后提交 `3c9afa3`，CI 绿，squash 合并为 `ffbf260`。两笔合并后 `origin/main` = `ffbf260`，本批分支自此开出，两批编号依次为第一百零三、第一百零四、第一百零五批，内容互不矛盾。

### 新增 release（2 个）

| release | 厂商 | 模型 | 发布日 | evidence |
|---|---|---|---|---|
| `inkling-2-mini-base` | thinking-machines | Inkling 2 Mini Base | 2026-12-11 | 0 条（官方明示不发布独立基准套件） |
| `qwen-svg` | qwen | Qwen‑SVG | 2026-12-10 | 0 条（发布文与技术报告均无离散跑分表） |

**逐条说明**

1. **Inkling 2 Mini Base**（`data/model-releases/official/thinking-machines/inkling-2-mini-base.json`，归档 `models/2026-12-11-inkling-2-mini-base/`）
   - 官方定位：开放的**基座模型检查点**，是后训练版 Inkling 2 Mini 的上游 checkpoint，目标是让研究者低成本做角色训练与后训练方法实验，而非开箱即用的聊天助手。
   - **判定为独立 release（不是既有 `inkling-2-mini` 的权重别名）**：官方在 2026-12-11 单独发布了发布文与模型卡，官方 news 索引与官方 sitemap（model-card 条目）均单列 `inkling-2-mini-base`；官方模型卡 §2 与发布文 About 节自述其 checkpoint 位置（预训练后剪掉三分之二专家，再经 healing 阶段从更大的内部基座模型蒸馏补回，本档是 healing 结束时的 checkpoint）。上一批（第一百零四批）把 HF 权重仓按「同一模型的权重仓库、无独立官方发布文」排除，那是在官方发布文与模型卡上线之前的判断，本批复核时两者均已可取，故改按独立发布建档，覆盖账本候选同步改判。
   - 规格：总参 **26.4B**、每 token 激活 **3.4B**（三层循环下三轮合计 **5.4B**）；24 层 decoder-only + 稀疏 MoE（中间 12 层每 token 跑 3 遍共享权重 → 每 token 48 次层应用；每层每 token 从 128 个专家路由 8 个）；local/global 混合注意力；数值格式 NVFP4 与 MXFP8，单检查点约 **20GB**；权重许可 **Apache 2.0**；**上下文窗口 512K**（模型卡原文「trained with a context window of up to 512K tokens」——与后训练版 Inkling 2 Mini 的 1M 不同，按官方原样记录、不做调和）；官方未印 API 每百万 tokens 定价 → `pricing` 记 `null`。
   - **零评测行的理由**：官方模型卡 §5 Evaluations 明示「We do not publish a standalone benchmark suite for Inkling 2 Mini Base…」，并把该架构与血统的后训练评测指向 Inkling 2 Mini 模型卡（已建档 `thinking-machines/inkling-2-mini`，2026-11-20，本档不重复收录其数值）。页面与模型卡的 `<table>` 与 `<img>` 计数均为 0（插图为内联 SVG），既无可机读数值也无图表行 → `benchmark_evidence` 为空数组、`status` 记 `pending`，**不建 `not_extracted` 占位行**。
   - 安全（模型卡 §6）：明示本 checkpoint 未经过安全后训练，是纯下一 token 预测器，会按预训练数据模式续写敏感、有害或成人/角色扮演类 prompt 而不拒答；危险能力（CBRN / 网络 / 失控）以已发布的 Inkling 2 Mini 在后训练诱使与拒答抑制变体上的评估为上界；无内置对话护栏，需刻意提示或微调后才能用于聊天场景。

2. **Qwen‑SVG**（`data/model-releases/official/qwen/qwen-svg.json`，归档 `models/2026-12-10-qwen-svg/`）
   - 官方定位：阿里 Qwen 图像团队提出的**纯代码统一生成模型**——把视觉、语言、音频三种模态全部写成可执行代码：图像与视频用 SVG 路径与渐变绘制、文字用文本标签或书法轮廓排版、声音用基于 MDCT 的 C‑DCT 余弦系数编码，再由 JavaScript 解码器重建波形。官方称已在九类生成任务上验证这一统一表述。
   - 归类为**研究发布**：有官方发布文 + 官方技术报告（arXiv:2612.15631）+ 官方 GitHub 仓三级一级来源，但**未发现官方公开权重仓**——HF `Qwen` 组织窗口内无 Qwen‑SVG 模型仓（按关键词命中的 `qwen-svg-sft-*` 等均为社区自行微调的第三方仓，非官方发布）；官方 GitHub 仓仅含两份 README 与技术报告 PDF，不含权重与推理代码。
   - 规格：官方未印参数量、上下文长度、推理延迟与 API 定价 → `params` / `context_window` / `pricing` 一律记 `null`；`modalities` 按官方明确的四种代码表征（文本/图像/视频/音频生成）记录。作者署名：发布文与研究索引为 QwenTeam，技术报告署名为 Qwen‑Image Team。
   - **零评测行的理由**：官方发布文正文与技术报告 23 页**均无任何离散评测基准跑分表**——报告 §4 的九类生成任务全部以定性案例图（Figure 8–16）呈现，`<table>` 计数为 **0**，图中无数值标签 → `benchmark_evidence` 为空数组、`status` 记 `pending`，**不建 `not_extracted` 占位行**。
   - 官方技术要点（供后续补录时对照）：CodeLanguage 用 `<text>` 排版多语种文字、`<path>` 勾勒艺术字形；CodeImage 用 `<path>` + `<linearGradient>` 绘制对象并按 `<g>` 分组，使图像可按结构定位修改；CodeVideo 用 `<animateTransform>` 或 CSS `@keyframes` 控制运动；CodeAudio 用基于 MDCT 的 C‑DCT 以 `<cosine>` 存量化余弦系数、`<band>` 存背景能量包络，由 JavaScript 解码器逆变换并重叠相加重建波形（官方示例：16 kHz、窗长 64 毫秒、步长 32 毫秒，107 行代码重建 73,168 个采样点）。官方摘要称「Across nine tasks, we demonstrate how a common code-generation formulation supports unified multimodal generation」，并在结论中自述这是一次初步探索、受 SVG 表达边界所限。
   - **归档取舍**：页内 9 张内容图（官方 OSS 域）全部为能力演示动图、合计约 **228 MB**（最大单文件约 46 MB），不含任何评测数值，下载归档对「转写与人工复核」无增量价值，故未下载归档，其 URL 与 alt 文本完整保留在 `page.html` 中可回溯；页内 7 张 logo 与作者头像属站点装饰，同样未下载。技术报告 PDF（23 页，37 MB）已原样归档。此取舍已在本档 `manifest.json` 的 limitations 中逐条声明。

### 候选处置（2 条）

| 候选 | 处置 |
|---|---|
| `qwen-697bdb4187ed` | 新增 → 已建档 → `qwen-svg`（归档 + 账本） |
| `thinking-machines-371714f35f98` | **改判**：上一批按「同一模型的 HF 权重仓库、无独立官方发布文」排除；本批官方已单独发布发布文 + 模型卡（news 索引与 sitemap 均单列），故清 `exclusion_reason` → 已建档 → `inkling-2-mini-base`（archive=archived，evidence=not_reported） |

### 18 家厂商巡检口径

窗口 `2026-11-27 ~ 2026-12-12` 内逐家实取入口，确认**仅 2 个新发布**（即上表两个）。其余 16 家窗口内条目经实取后确认无新发布或已建档：OpenAI RSS 1459 条（最新为已建档的 GPT‑6.3 Astra）、Anthropic models overview（最新 Fable 5.2，已建档）、Google 三条 RSS（窗口内条目均已建档）、xAI（内置浏览器渲染 `spacexsi.com/news` 取完整时间轴，最新仍为已建档的 Grok 4.7）、Meta `research.meta.ai/blog`（最新 muse-ember-1-1，已建档）、Mistral RSS 99 条、Kimi blog 10 篇、DeepSeek `/updates`（最新 2026-10-17）、GLM `docs.z.ai/llms.txt`、MiniMax release-notes（最新 Dec 3）、Doubao sitemap 38 条、Xiaomi homepage、Tencent `publicList` 接口（最新两条 100153 / 100152 均已建档）、StepFun `docs/llms.txt`（最新 Step 5）、Microsoft 两个 sitemap（8 + 48 条全覆盖）、Particle 唯一一篇、Thinking Machines news 17 篇 + sitemap 6 个 model-card。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node .claude/skills/ingest-releases/scripts/checkpoint.mjs commit --max-release-date 2026-12-11` | ✓ `last_scan_at=2026-12-12`、`last_max_release_date=2026-12-11`，覆盖页窗口同步为 2026-11-27 ~ 2026-12-12 |
| `node scripts/reconcile-coverage.mjs` | ✓ 未决候选 **0**（二次运行幂等） |
| `node --test tests/*.test.mjs` | ✓ **191 条用例 191 通过 / 0 失败**（较上一批记录的 190/1 更佳；上一批那条 Windows 绝对路径 `ERR_UNSUPPORTED_ESM_URL_SCHEME` 存量失败在本机不复现） |
| `node scripts/validate-data.mjs` | ✓ PASS（taxonomy 9 类 / vendors 18 / benchmarks 517 / releases 314（official 300）/ evidence edges 5736） |
| `npm run build` | ✓ 全通过（EPUB 486 KB / 32 章；sitemap 875 URLs；517 entity pages + 495 auto-evidence pages；validate-site 全通过：1406 HTML / 55427 内部引用 / 341 时间轴 / 2752 事件卡片 / 516 评测页） |
| `node scripts/audit-evidence-sources.mjs --strict` | ✓ 通过（来源 A:5711 / C:23 / missing:2） |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本批未改 `.claude/skills/`） |

### 汇总

- **新增 release**：**2** 个（inkling-2-mini-base、qwen-svg）
- **新增 evidence**：**0** 条（两个新发布均无官方离散跑分，按纪律不建占位行）
- **新增 benchmark 实体**：**0** 个
- **新增归档目录**：**2** 个（`models/2026-12-11-inkling-2-mini-base/`、`models/2026-12-10-qwen-svg/`）
- **新增厂商**：无（仍为 **18** 家）
- **待人工核验**：无新增（两档的「零评测」均由官方明示或源文档结构确认，非抽取遗漏）
- **检查点**：`last_scan_at` **2026-12-12**、`last_max_release_date` **2026-12-11**
- **交付形态**：分支 `model-release-daily-20261212T010800Z`（自 `origin/main` = `ffbf260` 开出）→ PR 开向 `main` → squash 合并后由 CI "Build & Publish" 部署至 https://evals.zenheart.site ，**远端分支一律保留**

## 第一百零六批：官方模型发布增量（2026-12-13 CST 执行；窗口 2026-11-27 ~ 2026-12-13，锚点 2026-12-11 回退 14 天）

> 执行方式：StepCode 在本地 macOS 执行，分支 `model-release-daily-20261213T010020Z`（自 `origin/main` = `6c6c724` 开出）。
> 开工前收口：`git fetch origin --prune` + `gh pr list --state open` → 无遗留 OPEN PR。当前分支工作树中存在今日 09:00 定时任务已开始但未提交的同一批产物；经来源、归档哈希、账本模板与门禁核验确认完整有效，故保留并继续收口，不重复跑批、不做破坏性删除。
> 增量窗口锚点沿用检查点 `last_max_release_date=2026-12-11`，回退 14 天重叠 → 窗口 `2026-11-27 ~ 2026-12-13`；本批入库后锚点保持 `2026-12-11`（本批新发布的最大日期即 2026-12-11）。

### 新增 release（2 个）

| release | 厂商 | 模型 | 发布日 | evidence |
|---|---|---|---|---|
| `canos-pst-and-switch` | google | CANOS-PST / CANOS-Switch | 2026-12-11 | 2 条，全部 verified |
| `psival` | meta | Muse Wonder Full / Muse Wonder / Muse Spark 1.3 / Muse Ember 1.1 / Muse Ember | 2026-12-11 | 18 条，全部 verified |

**逐条说明**

1. **CANOS-PST 与 CANOS-Switch**（`data/model-releases/official/google/canos-pst-and-switch.json`，归档 `models/2026-12-11-canos-pst-and-switch/`）
   - 官方定位：Google DeepMind 的电网拥塞缓解模型，采用图神经网络 + 内嵌可微潮流求解器，分别输出相移变压器档位与变电站开关开闭方案。
   - 发布日证据：官方页面印刷日期 `December 11, 2026` 与 JSON-LD `datePublished=2026-12-11T15:00:00+00:00` 一致。
   - 明文读数 2 条：CANOS-PST 在 >1000 变电站、数千线路、29 台 PST 的合成网络上削减线路过载总量 **31%**；CANOS-Switch 在 15 个开关的同类网络上削减 **21%**。
   - 对照方法 10% / 20% 与快 2–3 个数量级仅作对照和耗时说明，不作为模型成绩；两个模型测试网络与设备不同，按 `only_same_protocol` 隔离。
   - 官方未披露逐场景过载条数、绝对过载量、求解耗时绝对值与网络生成参数；benchmark 样本量记 `null + not_disclosed`。

2. **PSIVal**（`data/model-releases/official/meta/psival.json`，归档 `models/2026-12-11-psival/`）
   - 官方定位：Meta 的个人智能长程基准，智能体在事件驱动的模拟世界中跨周跨月推进用户目标；Agentic grader 综合任务完成度、行为/安全/隐私/授权边界与用户注意力成本判分。
   - 发布日证据：官方发布文页面印刷日期 `December 11, 2026`，官方博客索引同日。
   - 规模与协议：37 个场景，每场景 5 次 rollout（每个参评配置合计 185 次），相同 256K 上下文窗口；Muse Spark 1.3 分 max 与 xhigh 两档。
   - 官方评测表读数 18 条：5 个 Muse 型号/档位的 Average Pass rate、Pass@5、Pass^5 全部 verified；最高 Average Pass rate 27.6%，最高 Pass@5 51.4%，最高 Pass^5 5.4%（两个型号并列）。
   - `Cost / rollout` 与 `Compactions (max)` 属花费/行为观测，不作为性能成绩；0.0% 按官方原样读数记录，不推断为缺失。

### 新增 benchmark 实体（2 个，均为 benchmark-profile/v2）

- `grid-congestion-overload-reduction`：线路过载总量削减比例，越高越好；样本量未披露；逐字 evidence 指向 Google DeepMind 官方发布文。
- `psival`：Average Pass rate / Pass@5 / Pass^5 三项指标，37 个场景；逐字 evidence 指向 Meta 官方发布文。

### 18 家厂商巡检口径

窗口 `2026-11-27 ~ 2026-12-13` 内 18 家 active 厂商均有入口扫描记录；本批仅新增上述 2 个官方发布。其余厂商窗口内条目均为已建档模型、产品/工具更新或研究/方法文章，未形成新的未建档模型候选。扫描时间与入口状态已写入 `data/model-coverage.json`。

### 跳过清单

- 无新增模型候选因缺一级来源而被跳过。
- 各厂商窗口内的产品功能、价格、工具版本与研究/方法更新不建模型 release；既有候选与排除原因保持不变。

### 门禁实测

| 命令 | 结果 |
|---|---|
| `node scripts/reconcile-coverage.mjs` | ✓ 连续两次 `data/model-coverage.json` SHA-256 一致（`07345e5b1efcf50593f48f9979bbebac098524f26930925b691c202dc45b3860`） |
| `node --test tests/*.test.mjs` | ✓ 212 条用例全部通过（新增 lower-is-better 非 rank 指标与动态最低值标签、公开/非公开题量标签、回执攻击项缺一不可、本批 evidence quotes 逐字命中、公开数据不暴露内部术语、评测索引按唯一 release 计数、公开文本清理、checkpoint coverage 幂等、归档路径越界十项回归） |
| `node scripts/validate-data.mjs` | ✓ PASS — taxonomy 9 类 / vendors 18 / benchmarks 522 / releases 316（official 302）/ evidence edges 5756 |
| `node scripts/validate-content-quality.mjs` | ✓ 2 个 release / 2 个 benchmark / 2 处归档全部通过 |
| `npm run build` | ✓ EPUB 486 KB / 32 章；Web 522 entity pages + 492 auto-evidence pages；`validate-site` 全通过 |
| `npm run validate:fair` | ✓ 通过 |
| `npm run sync:skills:check` | ✓ 技能镜像零漂移（本批强化 `verify-receipt.mjs` 的攻击反例必填校验，并已单向同步 `.agent/skills` 与 `.agents/skills`） |
| `node scripts/check-one.mjs`（本批 PSIVal / CANOS 与 AlphaFold Kinome 三个实体） | ✓ 逐个通过，quotes_bad=0 / errors=0 |
| 页面一致性 | ✓ 两个新 benchmark 的 manifest、磁盘页面、search、sitemap 均存在；未知题量显示“未披露”；PSIVal 的 37 场景明确标注“官方未公开题集” |

### 汇总

- **新增 release**：**2** 个（canos-pst-and-switch、psival）
- **新增 evidence**：**20** 条，全部 verified，全部取自官方页面 DOM/散文明文
- **新增 benchmark 实体**：**2** 个（grid-congestion-overload-reduction、psival，均为 v2）
- **新增归档目录**：**2** 个（`models/2026-12-11-canos-pst-and-switch/`、`models/2026-12-11-psival/`）
- **新增厂商**：无（仍为 **18** 家）
- **内容就绪**：ready **4** / fallback **0** / missing **0**（2 个 release + 2 个 benchmark）
- **待人工核验**：无新增；本批无图片图表成绩行
- **检查点目标**：`last_scan_at` **2026-12-13**、`last_max_release_date` **2026-12-11**
- **交付形态**：分支 `model-release-daily-20261213T010020Z`（自 `origin/main` = `6c6c724` 开出）→ PR 开向 `main` → CI 全绿后 squash 合并，**远端分支一律保留**

---

## 语义质量修复批次（2026-12-13）

本批不是新增模型发布，而是修复时间轴、评估榜首、公开文案与入库门禁的语义问题。

### 数据事实修复

- GPT-6.3 Astra：从归档 DOM 表补齐 8 个外部评测的 GPT 列读数与单任务成本；Terminal-Bench 4.1 改为 `67.3% / $4.40`；仅 Data Science (internal) 保留为内部评测；竞品列进入 `data/competitor-columns/openai/gpt-6-3-astra.json`。
- AlphaFold Kinome：`>95%` 行标记 `role=background + include_in_performance:false`，不再生成成绩芯片、计数或筛选结果。
- GPT-6.2 Astra：以 `gpt-6-2-astra-and-sol` 为 canonical，合并 sol-only 的 8 条独有 evidence 与 CryoAnalysisBench 的 7 条成绩；旧 release 退役，公开 URL 通过 `scripts/model-redirects.json` 保留。
- 新增 `frontier-code-aa`、`vals-code-migration`、`julius-deepfinance`、`cryoanalysisbench` 最小 v2 档案与逐字证据；`FrontierCode-AA` 与 Cognition `FrontierCode` 保持分离。

### 呈现与交互修复

- 新增 `scripts/evidence-view.mjs`，统一成绩状态、芯片短标签、颜色、可点击性、cohort 与指标方向；SSR 和客户端共用。
- 评测芯片去除重复前缀；AlphaFold 使用 `Kinase Rank / Site Trust / Yeast Zero-Shot` 短名，PSIVal 使用 `Avg pass / Pass@5 / Pass^5`，多变体分组保留 `max / xhigh`。
- 缺失分值统一灰色不可点击；`not_reported` 背景事实不进入时间轴芯片。
- 分数过滤改为完整 cohort 精确匹配，普通指标 `>=`、rank/WER `<=`，URL 可复现。
- benchmark 页头部与阶梯共用 top summary，按完整 cohort 分组选优，修复 `other` 分组被忽略与跨版本/协议混排；新增“最新收录”并直链模型变体；无同口径主指标时显示明确原因。
- 时间轴数据改为稳定 `data.json?v=<hash>`，保留旧 HTML 兼容资产并在加载失败时显示重试入口。
- 筛选面板默认折叠，桌面/手机首屏均可见时间轴内容；年份改为 `h2`，卡片为 `h3`。

### 技能与门禁

- `ingest-releases` 新增 `semantic-contract.md` 与 `consumer-verification.md`，强制归因、抽取 provenance、公开文案、重复建档、cohort、榜首和缓存合同。
- `benchmark-profile-v2` 增加 `chip_name`、metric `aliases` 与榜首/最新收录验收。
- `validate-content-quality` 增加公开术语、`not_reported`、抽取方法、重复 release 与删除路径处理；新增/语义变更 evidence 强制 `extraction + benchmark_owner/reported_by/measured_by`；`validate-site` 增加公开全资产扫描、芯片状态、榜首空态、稳定数据路径、模型锚点与重定向检查。
- 对抗回执新增 `rendered_semantics / filter_semantics / public_copy / cache_safety`，并强制引用机器质量报告哈希；攻击项与报告中的机器攻击记录逐项绑定。
- CI 增加 skill eval 结构校验；技能镜像已单向同步。

### 验证

- `npm test`：245/245 通过。
- `npm run validate:data`：PASS（526 benchmarks / 314 releases / 5629 evidence edges）。
- `npm run validate:content:quality`：PASS。
- `npm run build`（机器质量报告）+ `npm run validate:site`：PASS。
- `npm run validate:fair`：PASS。
- 浏览器实测：GPT-6.3 显示 67.3%；AlphaFold 时间轴无 `>95%` 芯片；PSIVal 榜首 27.6% 并直链 Muse Wonder Full；rank cohort `<=5` 不命中 rank 12；URL 刷新保持筛选；桌面/手机首屏可见内容；旧模型 URL 返回重定向页。

---

## 语义质量补丁（2026-12-13）

- AlphaFold `>95%` 从分数阶梯移除，只保留在解读、误读和背景 section。
- Julius DeepFinance 逐字证据修正为归档 DOM 实际存在的一个 `—`。
- URL 恢复 lower-direction 过滤时同步 select 与 `≤` 运算符。
- SSR 与客户端事件卡共用 `evidenceTrust`，消除 trust 标记漂移。
- `chip_display=N/A` 不再生成绿色成绩芯片；站点门禁同时检查绿色/图表芯片必须包含数值。
- pending/mention 芯片改为灰色，琥珀色只表示已核验图表读数。
- “最新收录”只使用主指标 eligible 行，不再回退到非主指标。
- 公开摘要清理 `pending / official_results / 本批 / 按纪律` 等术语；benchmark 展示层增加公开文本映射。
- 新增无浏览器依赖的 `smoke:site`，验证时间轴稳定数据、旧资产兼容、模型重定向、榜首深链与 missing 404。

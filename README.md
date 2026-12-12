# evals.zenheart.site

> 一本面向**初级前端工程师**的大模型评估入门电子书。
> 让一个懂 JavaScript/TypeScript、不懂 AI 训练的人，只通过这本书就能完全理解：
> 1. 什么是评估、为什么需要评估、标准流程和核心原理；
> 2. 主流模型厂商每次公布模型性能时涉及哪些评估（每个评估的：实现原理 / 评估策略 / 价值作用）；
> 3. 评估的主流实践和框架；
> 4. 如何设计自己的自定义评估。

- **在线阅读**：[https://evals.zenheart.site](https://evals.zenheart.site)
- **评估大全**：[https://evals.zenheart.site/benchmarks/](https://evals.zenheart.site/benchmarks/)
- **下载 EPUB**：[https://evals.zenheart.site/evals.epub](https://evals.zenheart.site/evals.epub)
- **源码**：[https://github.com/zenHeart/evals](https://github.com/zenHeart/evals)

> ### 🔧 仓库维护 / 接手 agent 入口
>
> **[`docs/handoff/v2-upgrade-20261124-t83/README.md`](docs/handoff/v2-upgrade-20261124-t83/README.md)**
> —— benchmark-profile/v2 存量升级与 2026-11-24 增量窗口的交接包。含：
> 8 步门禁链的预期输出与已落库回显、引文账本与逐字核验方法（含干净 clone 实测记录）、
> ingest-checkpoint 边界、23 候选逐项状态、发布台账与遗留项。
>
> **接手第一句**：先跑该文件的 §2 门禁链（8 步，预期全绿），
> 再读 `AUDIT-REPORT.md` 看审核结论，最后按 `manifests/README.md` 的账目决定下一步。
> **未部署、未推 `main`**——push 到 `main` 会触发 GitHub Pages 自动部署，需单独授权。

## 站点内容

- **《大模型评估入门》**：32 章（chapter-00 术语速查 + 四大块：建立框架认知 / 方法论与标准流程 / 厂商发布评测全景 / 评估框架实战），提供在线阅读与 EPUB 下载。
- **评估大全**：516 个 benchmark 的参考库（测什么、怎么测、分数含义、厂商采用记录），数据源为 `data/benchmarks/` 实体层。每个 benchmark 都有独立详情页（/benchmarks/<id>/），由构建自动生成。
- **模型能力选择器**：`/choose/` 按编程、办公、电脑操作、调研、知识推理、视觉文档、写作和量化金融八个领域比较模型。支持双模型同题对照，也支持多个候选的综合与专项排序。引用权重、固定范围归一化、版本与测试条件匹配、覆盖率和证据状态都会显示在结果中。跨版本、来源不足或指标不一致的记录保持待核验状态，不进入强制排名。
- **外部采用信号**：`data/external-validation/openrouter-usage.json` 登记 OpenRouter 周榜的 tokens processed 口径和时间窗。它只作为独立热度信号，不进入能力分，也不与官方或第三方评测重复计权。
- **学习 Agent 评估证据**：从 [第 21 章 §21.13](book/chapters/chapter-21-rag-agent-eval.md) 阅读报告合同，查阅 [learning-agent-v1 规范实例](data/eval-specs/learning-agent-v1.json)、[JSON Schema](data/eval-specs/learning-agent-v1.schema.json) 与 [结构校验器](scripts/validate-learning-agent.mjs)；跨仓目标见 [workflow#651](https://github.com/zenHeart/workflow/issues/651)。结构校验通过不代表真实运行已验收或能力已掌握。

## 读者画像

- 1–3 年经验的前端工程师（React / Vue / TypeScript）
- 会写 Node.js，可能用过 OpenAI / Anthropic API
- 完全不懂 AI 训练/微调/RLHF
- 看过 LLM 厂商技术报告，但看不懂里面的评估表
- 想从零理解"评估"是什么，怎么自己写一个小评估

## 仓库结构

```
evals/
├── .claude/skills/                    # 技能唯一可编辑源
├── .agent/skills/                     # 兼容镜像，由 sync:skills 生成
├── .agents/skills/                    # Codex / Antigravity 镜像，由 sync:skills 生成
├── book/                              # 书籍源
│   ├── chapters/                      # 32 个章节 Markdown（chapter-00 ~ chapter-31）
│   ├── cover/                         # 封面
│   ├── epub-content/                  # EPUB 中间产物（构建生成）
│   ├── AGENTS.md                      # 写作规范
│   ├── outline.md                     # 完整大纲
│   ├── metadata.yaml                  # 元信息 + 四大块分组 + 章序
│   ├── preprocess.js                  # EPUB 预处理
│   ├── build-epub.mjs                 # EPUB 构建脚本
│   └── validate.js                    # 书籍校验门禁
├── data/                              # 实体化数据层（构建唯一数据源）
│   ├── benchmarks/                    #   benchmark 实体（每评测一个 JSON，当前 516 个）
│   ├── taxonomy.json                  #   类别本体与枚举
│   ├── vendors.json                   #   厂商注册表（当前 18 家）
│   ├── model-releases/
│   │   ├── official/                  #   官方发布证据（release + evidence edge）
│   │   └── legacy/                    #   由 v1 adoption[] 迁移的历史引用（pending，不计公开数）
│   └── generated/                     #   构建生成（迁移报告等），禁止手改
├── scripts/
│   ├── build-web.mjs                  # 书籍站点构建（首页/书台/章节/实战入口/404/sitemap）
│   ├── build-benchmarks-hub.mjs       # 评估大全构建（explorer + 独立详情页）
│   ├── site-shell.mjs                 # 共享站点壳（主导航/topbar/footer/主题，唯一来源）
│   ├── load-data.mjs                  # 构建期数据加载层（builders 唯一取数入口）
│   ├── content-readiness.mjs          # ready/fallback/missing 内容就绪策略
│   ├── validate-site.mjs              # 站点门禁（封面/交叉引用/schema/链接/隐私/readiness）
│   ├── validate-data.mjs              # 数据门禁（schema/外键/枚举/唯一性）
│   ├── validate-content-quality.mjs   # 新/变更内容严格模板、来源、归档与路径安全
│   ├── audit-evidence-sources.mjs     # 证据来源完整性、状态一致性与域名审计
│   ├── sync-skills.mjs                # canonical 技能到两个发现目录的同步与漂移检查
│   └── migrate-data.mjs               # v1 单文件 → 实体层的一次性迁移脚本（已完成）
├── research/                          # 调研素材（不发布；validate:site 保证不进 dist/）
├── deploy/                            # 部署文档
├── .github/workflows/                 # CI：build-epub.yml（构建 + GitHub Pages 发布）
├── dist/                              # 构建产物（GitHub Pages 发布内容，禁止手改）
├── package.json
└── README.md
```

## 内容源 vs 生成产物

- **改内容请改源**：章节在 `book/chapters/`，章序与分组在 `book/metadata.yaml`，大纲在 `book/outline.md`，评估大全数据在 `data/benchmarks/`（benchmark 实体）与 `data/model-releases/`（发布证据）。
- **`dist/` 全部由构建生成**（书籍页面、评估大全、样式、搜索索引），任何手动修改都会被下一次构建覆盖。禁止直接编辑 `dist/`。

## 本地构建

```bash
# 1. 安装依赖
npm ci --ignore-scripts

# 2. 校验书籍结构
npm run validate

# 证据来源完整性与状态一致性
npm run audit:sources:strict

# 3. 完整构建：书籍校验 → EPUB → 站点 → 站点门禁
npm run build
```

也可以单独执行：

```bash
npm run build:web            # 只构建书籍站点到 dist/
npm run build:epub:official  # 只构建 evals.epub
npm run validate:site        # 只跑站点门禁
npm run audit:sources        # 输出来源 URL、locator、状态矛盾与域名统计
```

## 部署

CI（`.github/workflows/build-epub.yml`）在 `main` 分支推送时自动：

1. 安装依赖，校验书籍结构（`node book/validate.js`）
2. 构建 `evals.epub` 与站点 `dist/`
3. 将 `dist/` 内容 + `evals.epub` 发布到 GitHub Pages（自定义域名 `evals.zenheart.site`）

## 如何补 benchmark

1. 新建 `data/benchmarks/<id>.json`（每评测一个文件）。必填字段：`id`（URL 安全的 kebab-case slug，即详情页路径）、`name`、`categories`（取值须在 `data/taxonomy.json` 的 `categories` 中）、`summary`（测什么）、`official_sources`（数组，含 `{ kind: "site" | "paper", url }`）；常用可选字段：`full_name`、`aliases`、`default_protocol.raw`（怎么测）、`interpretation`（分数含义）、`status`（`active` / `rolling` / `near-saturation` / `historical` / `superseded` / `deprecated`）、`measures` / `does_not_measure`、`last_verified_at`、`content_status`。
2. 未核验的信息留 `null`，不编造。
3. 跑 `npm run build`。`validate:data` 校验 schema/外键/枚举，`validate:content:quality` 校验新/变更内容的模板、来源、归档与路径安全，`validate:site` 校验 readiness manifest、详情页、禁用语义与内部链接，不通过则构建失败。

## 数据源逻辑（账本模型：记录冻结 + 窗口视图）

- **记录模式冻结**：release 与 evidence edge 的 schema 保持稳定，历史记录永不改形、不重写。
- **时间轴是视图不是数据**：`/benchmarks/releases/` 与各详情页的采用表、引用计数，全部由 `scripts/load-data.mjs` 在构建时从记录现算，无任何手写副本。
- **全景历史收录**：覆盖自 2022 年底大模型爆发至今全部核心模型发布与评测证据；对未披露量化跑分的模型同样完整建档并提供官方出处与架构说明。
- 后续更新只有三种动作，互不干扰：

| 动作 | 操作 | 波及面 |
|---|---|---|
| 新发布 | 新增 1 个 release JSON（含 evidence） | 零改动，所有视图自动长出 |
| 核验完成 | 只翻转对应 evidence 的 `status` + 补 `locator` | 该条进入公开计数 |
| 厂商勘误 | 修订字段值，同时在 release 的 `revisions[]` 追加 `{ date, field, from, to, reason }` | 留痕，不静默覆盖（goal §18.3） |

## 如何补模型发布证据

1. 新建 `data/model-releases/official/<vendor>/<release-id>.json`（结构见现有 `data/model-releases/official/` 样例）：release 记录 + 每个被引用 benchmark 一条 `benchmark_evidence`（含 `benchmark_id`、`source_tier`、`locator`、`reported_score`、`protocol`）。
2. 证据纪律：分数在图片表格读不出 → `status: "pending"` 且不计入公开引用数；未公布分数 → `reported_score.value: null`，禁止 `"-"`；厂商引用竞品的行标 `attribution_type: "comparison_cited"`。
3. 勘误已有记录时：改值 + 在该 release 的 `revisions[]` 追加一条 `{ date, field, from, to, reason }`，`validate:data` 会校验其完整性。
4. 新厂商先在 `data/vendors.json` 登记注册表条目。
5. 跑 `npm run build`，两个 validator 把关。

## 引用本书

```
ZenHeart. (2026). 大模型评估入门：从前端工程师视角看 Eval (v2.0.0). 
https://evals.zenheart.site
```

## 许可

软件代码按 [MIT License](LICENSE) 发布。贡献方式见 [CONTRIBUTING.md](CONTRIBUTING.md)，安全问题见 [SECURITY.md](SECURITY.md)。引用厂商基准数据、论文、模型卡和第三方榜单时，仍须遵守各原始数据集与来源的许可协议。


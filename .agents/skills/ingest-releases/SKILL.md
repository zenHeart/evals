---
name: ingest-releases
description: evals 仓的模型发布增量入库流程：自动发现自上个时间结点（上次扫描检查点/账本最新发布日）以来新发布的主流模型，抓取官方发布文归档到 models/，按既有账本模板写入 data/model-releases/official/，通过 ready/fallback/missing 内容就绪策略、严格质量门禁与独立对抗验收后更新模型发布时间轴和评估大全。只要用户提到"增量捞取/扫描/入库新模型、更新模型发布、时间轴更新、评估排行更新、补最新模型、跑一次入库"，都应使用本技能——即使用户没有说出"入库"两个字。
---

# 模型发布增量入库（ingest-releases）

## 你在做什么，为什么这样做

这个站点的每一处展示——时间轴结点、评测详情页的"厂商采用记录"、引用排行、卡片计数——全部是构建时从**证据账本**（`data/model-releases/` + `data/benchmarks/`）现算的派生视图。所以本技能只做一件事：**把新发布的官方评测证据写进账本**，然后让构建与门禁保证站点正确。不要手动改任何 HTML/构建产物。

账本纪律（记录模式冻结、只追加、勘误走 `revisions[]`）与抽取口径（分数怎么分级、图表行为何必须 pending）的唯一所有者是
`data/model-releases/official/README.md` 的「账本契约」「抽取口径」两节——**动手前先读这两节**，本技能不复制其内容。

**dry-run 模式**：用户说"先看看有什么新的/别写文件/dry-run"时，只执行第 0、1 步并输出候选清单，不写任何文件。

## 内容就绪合同（写账本前判定）

`scripts/content-readiness.mjs` 是页面是否可发布的唯一判定来源：

| 状态 | 条件 | 页面行为 |
|---|---|---|
| `ready` | 官方来源 + 实质模型身份/评估定义；允许零量化评测 | 正常详情页与可点击入口 |
| `fallback` | 真实来源 + 可定位证据，但档案或分数尚未完整 | 明确标注的摘要详情页，可点击 |
| `missing` | 无官方来源、占位记录、无实质内容 | 不生成详情页；所有入口灰色不可点击 |

合法零评测模型（如 AlphaProof、Inkling 2 Mini Base）必须保留；无来源 placeholder（如 Grok 4.20）不得生成公开页面。上下文数字、发布前知识缺口、成本或名次不得伪装成模型性能分数。

记录语义、归因、抽取 provenance、公开文案、芯片短标签、筛选 cohort、榜首与缓存合同的唯一执行入口是 `references/semantic-contract.md`；消费者路径验收按 `references/consumer-verification.md`。动手前必须读完这两份合同。

## Step 0 · 前置与增量窗口

1. **开工前收口**（先做，不要跳过）：

```bash
git fetch origin --prune
git status --porcelain
git branch --show-current
gh pr list --state open --limit 20
```

按三种情况分流，**不要**一律"停止并报告"：

| 情况 | 判据 | 动作 |
| --- | --- | --- |
| A 上一轮断在「开 PR → 合并」之间 | 存在 OPEN PR，且其 head 分支是比本地当前分支更新的 `model-release-daily-*` | **先**确认那个 OPEN PR 的 CI（"Build & Publish"）为绿，**再** squash 合并它（远端分支保留不删除）；然后从更新后的 `origin/main` 开本轮新分支。**不要**重跑那一批 |
| B 上一轮已收口 | 当前分支是已合并的 `model-release-daily-*`，且没有 OPEN PR | 直接从 `origin/main` 开本轮新分支；当前分支的产物已在 main 里，不要重复提交 |
| C 别人留下的脏工作树 | `git status --porcelain` 非空 | **立即停止并报告**：不 stash、不切换分支、不覆盖别人的产物 |
| D **同日并发跑批**（另一实例把同一任务跑了一遍并先合入 main） | `git fetch origin --prune` 后 `git log -1 --format=%cI origin/main` 的时间**晚于本轮开工时间**，且其提交信息是另一条批次的 `model-release-daily-*`；典型症状是本轮 PR 一开就 `mergeable: CONFLICTING`、或 `gh run list --branch <本轮分支>` 查不到自己的 workflow 运行 | **不要重跑、也不要重开分支**：`git merge origin/main` 把并发批次并进来，冲突按「只追加」处理（见下），再重跑全部门禁后继续用原 PR |

**D 的冲突处置（三处各有规矩，不要手合）**：

- `data/model-releases/official/README.md`：双方都是「往文件末尾追加批次节」→ 取 main 的版本，再把本轮批次节**追加到末尾**；两批编号撞车时**本轮编号顺延**（如 main 已是「第六十一批」则本轮编「第六十二批」），并在本批节开头加一段「批次编号说明」写清并发分支名、对方结论与两批为何不矛盾。
- `data/model-coverage.json`：多为自动合并；合并后**必须重跑 `node scripts/reconcile-coverage.mjs`** 并确认幂等（连续两次 diff 为空），确认对方的候选与本轮的候选都在。
- `evals.epub` 等**二进制产物**：永不手合——取 main 的版本后按合并后的数据**重新 `npm run build`** 生成。

2. **分支策略**：一律 `git switch -c model-release-daily-<UTC时间戳，如 20261029T010113Z> origin/main`。
   - **禁止使用本地 main**：它与 origin/main 长期分叉且已落后数十个提交，一律不用。
   - 禁止 `git branch -D`、禁止 `git push --delete`、禁止删除任何远端分支或历史：**远端分支一律保留**。
   - 本机 git 身份已按仓库配好（local `zenheart <zenheart_register@163.com>`），直接 commit 即可；若仍报 Author identity unknown，用 `git config --local` 按 `git log -1 --format='%an <%ae>'` 设成仓库既有身份，**不要写全局配置**。
   - **分支与工作树收口**：默认只清理 `git branch --merged origin/main` 确认 ancestry-merged 且不在 worktree 中的本地分支；squash 合并分支、脏 worktree、`local/batch12-stale-base` 与 `origin/snapshot/v2-upgrade-handoff-20261116` 默认必须保留。只有用户明确要求“只留 main”时，才先把脏工作树改动提交为临时保存 commit、导出 git bundle 与二进制 patch 到任务工件目录，再移除干净 worktree；远端分支一律保留。

3. 记录基线 commit。独立入库要求干净；与用户授权的 issue 修复同批执行时，记录任务开始时的状态并仅提交本任务变更，不回滚或混入无关工作。
4. 计算扫描窗口：

```bash
node .claude/skills/ingest-releases/scripts/checkpoint.mjs status
```

输出里的 `window_since → window_until` 就是本次发现窗口（锚点回退 14 天重叠，防止发布文事后补印日期或搜索索引滞后）。

## Step 1 · 发现增量发布

对 `data/vendors.json` 中每家在册厂商（tier 1 必扫、tier 2 低频扫），按 `references/discovery-channels.md`
的渠道表检索窗口内的新模型发布。要求：

- 每条候选记录：厂商、模型名、**官方发布文 URL**、发布日期及其证据（publishedTime / 页面印刷日 / RSS / slug+HF 互证）。
- 渠道表里的旁证手段（OpenRouter created、HF createdAt）只用来**查漏**与佐证日期，不单独作为证据。
- 找不到官方一级来源的传闻/聚合站跑分 → 不入账，记入报告的「跳过清单」（先例：GLM-4）。
- 模型分类为 `general / vertical / product / unknown`。翻译、语音、图像、视频、OCR 等专项模型必须允许建档；分类只影响任务适配与分数比较，不是排除条件。纯定价、开发者工具或应用功能更新按 product 记录排除原因。
- **厂商全产品线监测（防遗漏铁律）**：不可将厂商等同于单一旗舰品牌。如 Google 必须覆盖 Gemini 与 Gemma 开源双线；字节跳动必须覆盖豆包与 Seedance/Seedream/SeedRealtime/Seed Audio 专项全模态；微软必须覆盖 MAI 图像/语音/转录与 Phi；Meta 必须覆盖 Llama 与 Muse；Mistral 必须覆盖通用、端侧 Small、OCR 文档智能与代码。
- **多变体完整性校验**：官方页面或模型卡包含多个尺寸/参数变体时，必须逐列逐行核对大表（如 Gemma 4 涵盖 E2B/E4B/12B Unified/26B/31B，严禁遗漏中间列）。人工后增变体使用 `release_match: "manual"`，不误并首发档案。
- 运行 `node .claude/skills/ingest-releases/scripts/scan.mjs --write`，按在册厂商官方域名白名单扫描入口，并把失败/空壳与未扫描分别记录到 `data/model-coverage.json`。此脚本只发现候选，不证明来源内容或模型身份。动态页需 reader/浏览器降级并记录方法。
- **双轨发现机制**：增量窗口仅用于发现近期新发布（过去 14 天）；存量回填审计由 `node scripts/reconcile-coverage.mjs` 常态对账，不受增量窗口排除，防止历史模型永久滑脱。
- 每个 active vendor 都必须有入口状态、扫描时间、失败原因及候选清单；partial 只代表检查过入口，不能声称穷尽历史与分页。

dry-run 到此为止：输出候选清单后结束。

## Step 2 · 逐发布建档

对每个候选，**先归档、后写账本**（`models/` 是一切转写与复核的依据）：

0. **建档前先查既有（防重复建档，红线级）**：写任何文件之前，先按 release id、模型名、来源 URL 三条线索查既有账本与归档目录：
   `ls data/model-releases/official/<vendor_id>/`、`ls models/ | grep -i <slug>`、以及全库 grep 候选标题关键词。
   **「本轮窗口内新发现」≠「账本未覆盖」**——窗口只管发现，不管是否已入库。
   2026-11-14 实测踩坑：OpenAI LifeVal（2026-11-02）在窗口内被重新发现，动手前若不查，
   会重复新建 `openai/lifeval` release（与第四十八批的 18 条 evidence 重复）并**覆盖**既有的
   `models/2026-11-02-lifeval/` 归档。查证后发现第四十八批已建 benchmark 实体 + 把 evidence 补录进
   GPT-5.4/5.5/5.6/6-Astra 四个 release + 已建归档 → 本批撤回重建，不重复写数。
   **判断口径**：若既有档已用另一种形状覆盖同一批证据（如「benchmark 实体 + 补录进各模型 release」而非「单独建一个 release」），
   以既有形状为准，只补真正缺的部分，**不改写既有归档**。
1. **抓取原文**，按降级链：web reader → 备用 reader → 无头浏览器渲染后直读 DOM。
   渠道表已标明各家脾气；"正文有 Evaluations 章节却看不到分数"时先怀疑渲染漏了表格/图片，不要判定为无数据。
2. **归档**到 `models/YYYY-MM-DD-<model-slug>/`（page.html + images/ + index.md 转录表 + manifest.json），
   结构与 frontmatter 见 `references/release-schema.md` §2。
   日期完全未知时归档为 `models/undated-<slug>/`，`release_date: null`；不得拿抓取日冒充发布日期。
3. **写 release JSON** `data/model-releases/official/<vendor_id>/<release-id>.json`：
   逐字段模板、edge id 双连字符约定、protocol 12 键全列见 `references/release-schema.md` §1。
   **models[] 必须带全规格与概述字段**（params / context_window / pricing / modalities / capability_summary / key_traits）——
   时间轴卡片直接渲染它们；capability_summary 按 schema 文档的撰写口径结合评估数据写成读者能懂的一两句。
   **Release 顶层 5 大强校验门禁字段**必须全齐：`retrieved_at`、`last_verified_at`、`status`、`notes`、`revisions: []`。
   关键纪律（README 口径的执行摘要）：
   - 一个 benchmark 行 = 一条 evidence，取**自家模型列**；竞品列进 `data/competitor-columns/`，不得写进自家自报行。
   - 抽取前先检查 DOM 表格、嵌入 JSON/vega-lite `data.values`、PDF 文本层，最后才读图；每条 evidence 写 `extraction.method` 与 `checked[]`。
   - 散文/DOM 表明文 → `verified`；图表图片行 → `pending` + 视觉转写只进 notes（OCR 不翻 verified）；
     正文点名但无数值 → verified + `score_status:"not_extracted"`，且必须证明 DOM 表格与嵌入数据均无对应数值。
   - 缺失一律 `null` + score_status，全库禁止 `"-"` 占位（校验器强制）。
   - `benchmark_owner`、`reported_by`、`measured_by` 与 `attribution_type` 分开记录；外部 benchmark 被厂商引用不得写成“内部评测”。
   - `comparison_cited` 可以存在，但必须排除自报计数、权重和芯片；同表竞品值使用 competitor-columns。
   - **Agentic Harness 与协议隔离**：自报高分若使用了自定义 Agentic 脚手架（如 retained reasoning、compaction、测试期纠错循环），必须在 `protocol.harness` 和 `protocol.tools` 明示，在 `notes` 交代与官方标准单轮基线的差距，并标 `comparison_scope:"only_same_protocol"`，严禁混淆。
   - 协议字段只记页面明示值，未写即 null；部署建议不是评测协议。
   - 同一 benchmark 不同条件/版本 → 拆 variant 行；跨页冲突不调和，各自记行 + notes 标注。
4. **benchmark id 三步判定**（既有实体 → 别名表归并 → 新铸 id 标 `new-benchmark`）见 `references/release-schema.md`；
   能整理出完整定义时，必须按 `benchmark-profile-v2` 技能新建 `data/benchmarks/<id>.json`，并建立逐字证据语料；只有真实来源与定位、尚不足以成实体时才保留 `fallback` 摘要页。不得为缺失内容创建空页面。
5. **发现未注册厂商** → 按 `references/discovery-channels.md` 末节接入（注册 + 真实彩色 logo + LOGO_EXT 登记）。

## Step 3 · 门禁（顺序执行，全绿才继续）

```bash
node scripts/reconcile-coverage.mjs
node --test tests/*.test.mjs
node scripts/validate-data.mjs    # 数据层：外键、枚举、edge id、对账不变量
node scripts/validate-content-quality.mjs  # 新/变更文件严格模板、来源、归档、路径安全
npm run build                     # 书校验 + EPUB + 全站构建 + validate-site（ readiness / 占位文案 / 死链）
```

构建后必须确认 `dist/benchmarks-page-manifest.json` 与磁盘详情页一致；`missing` 项不得出现在 sitemap、搜索或任何可点击入口。

> **环境提示**：在 Windows PowerShell 下调试执行脚本时，避免在命令行直接拼接含反引号或复杂 JSON 的命令，建议写入临时 `.mjs` 或通过参数文件运行；系统维护时严禁使用广谱杀进程命令。

> **本批合法回填可能让「真实数据回归」用例失效**（第七十七批实测：给两个模型回填同一基准 HFE 后，原本断言「没有共同评估」的用例变成 k=1，CI 直接红）。处置顺序：**① 先确认数据变化是有据的**（来源、口径、逐条可核），不是回填出错；② **保住原守卫覆盖**——另找一对仍满足该形状的真实模型对替换夹具（可用引擎本身扫候选对后按新断言筛选），别让「无共同评估/数据不足」这条分支失去真实数据覆盖；③ **新增**一条锁住新能力的用例；④ 用例名与注释写明「因 XX 回填，前提不再成立，换到 YY 对」。**禁止为了让 CI 变绿而删断言或直接把期望改成新结果。**

然后本地起服务（如 `npx serve dist` 或既有预览方式）抽查：

- `/releases/` 时间轴出现新结点，徽章为**真实厂商彩色 logo**且居中于脊线；
- 新结点的评测 chip 文字无重复前缀，多变体分组显示 effort/harness；chip 可点击且落在正确详情页；
- `missing` 项必须是灰色不可点击元素，且没有对应详情页；`pending/未披露` 不得使用绿色或琥珀色；
- 合法零评测模型与 pending 分数 fallback 仍可访问；
- 分数过滤按 benchmark + 版本/变体 + 协议 cohort 精确匹配，rank/WER 方向正确，URL 刷新/后退可复现；
- benchmark 页有数值主指标时，“站内最高”和“最新收录”均非空并直链模型变体；
- 全程无内部流程术语暴露，且 SSR 与客户端虚拟列表的芯片标签/分组一致；
- 按 `references/consumer-verification.md` 完成旧 HTML + 新部署数据的缓存竞态测试。

## Step 4 · 收口

1. 若更新或优化了 `.claude/skills/` 下的技能定义或脚本，执行：

```bash
npm run sync:skills               # 自动单向同步镜像至 .agent/skills/
```

2. 在 `data/model-releases/official/README.md` **末尾追加**本批报告节（只追加，不改既有批次内容；格式沿用既有批次）。
3. 独立 adversarial verifier 按原始用户目标出具 JSON 回执，`verdict` 必须为 `pass`，并包含核心标准证据、机器质量报告路径与 SHA-256、变更文件 SHA-256。回执示例：`docs/handoff/ingest-acceptance/<batch>.json`。回执必须覆盖 README 与技能镜像等最终变更；任意非空字符串不能替代测试/浏览器/缓存攻击证据。
4. 记录扫描检查点（锚点只前进不回退；历史回填不得拉回增量窗口，也不能拿今天冒充发布日期）：

```bash
node .claude/skills/ingest-releases/scripts/checkpoint.mjs commit --max-release-date <本批最大发布日> --adversarial-receipt <回执路径>
```

   回执缺失、非 `pass`、base SHA 不匹配或文件哈希变化时，checkpoint 必须拒绝推进。

   该命令会**一并把覆盖页的展示窗口落账**（`data/model-coverage.json` 的 `window_since` / `window_until` / `last_scan_at`，
   口径与 `checkpoint.mjs status` 完全一致）。这两个字段曾经是纯手写型元数据——每批漏写就让覆盖页长期显示上一批的窗口，
   现已自动化。**收口后仍要在 live 覆盖页 grep 一次窗口字符串复核**（数据改了但页面没跟上＝没做完）。

5. **提交与合并**（不直接 push 到 main）：
   - commit message 沿用仓内风格（中文、`feat:`/`fix:` 前缀、一行说清本批增量）；
   - `git push -u origin <分支名>` → `gh pr create --base main --title "<中文标题>" --body "<本批报告摘要>"` → `gh pr merge <PR号> --squash --subject "<中文标题>" --delete-branch=false`；
   - `--delete-branch=false` 若解析异常就**直接省略该 flag**（默认不删分支），**任何情况下都不得使用 `--delete-branch`**；远端分支一律保留。
   - 推完分支后 GitHub 的 mergeable 会短暂返回 UNKNOWN，等约 10 秒再查，别误判成冲突。
   - **两批同时改同一批「末尾追加型」生成物时的冲突解法**（README 批次节、`model-coverage.json`、`ingest-checkpoint.json`、`evals.epub`、`auto-benchmark-ids.json`）：**不要用 git 的整块拼接**（会把两批的行粘到同一行）。README 按 `## 第N批（` 标题把两个分支原文各切一段、先旧后新拼接；coverage / checkpoint 取较新批次的一侧，再跑 `node scripts/reconcile-coverage.mjs` 重建；epub / web 产物**不手解**，用 `npm run build:epub:official`、`npm run build:web` 重建。冲突块很多时**循环到 `<<<<<<<` 全部消失**，不要只解第一处。

6. **等 CI 绿**：工作流 "Build & Publish"（`gh run list --branch main`、`gh run watch <run-id>`）。
   - CI 失败就读日志定位、修好重推，直到绿；runner 池排队十几分钟是常态，不要因为慢就重复推分支。
   - **REST API 限流（403）读不出结论时**，不要硬等重置，改用不占限流额度的等价证据：① `https://github.com/zenHeart/evals/actions/workflows/build-epub.yml/badge.svg` 的 `<title>`；② `https://github.com/zenHeart/evals/commits/main.atom` 里的发布提交（Publish 是最后一步，它成功才会产生 deploy 提交）。

7. **部署后线上校验**（必须逐条做，不能只看 CI 绿）：

```bash
curl -sL -o /dev/null -w "%{http_code}\n" https://evals.zenheart.site/releases/
curl -sL https://evals.zenheart.site/releases/ | grep -c "<新结点 slug>"
curl -sL -o /dev/null -w "%{http_code}\n" https://evals.zenheart.site/models/<新结点 slug>/
```

   - 本批若还做了**存量补录**（把此前留空的绝对分值补齐），还要在 live 详情页 grep 具体数值，确认每个数值都出现——补录不上线 = 没做完。
   - **GitHub Pages 有 CDN 传播延迟**：CI 绿后站点可能还要 1~5 分钟才反映；此时 Last-Modified 与章节数仍是旧值，先等一会儿再判失败。
   - 本仓部署走 GitHub Pages 官方 action（`actions/deploy-pages`），**远端没有 `gh-pages` 分支**，不要去 fetch 它。
   - **部署步骤的 artifact 可见性**：deploy-pages 读的是 artifact service 的索引，与 REST 列表各自传播（REST 可见 ≠ 索引已跟上），且它只查一次不重试。工作流现已把等待步骤改为「同通道轮询，取不到就 REST 可见 + 90s 沉降」、部署失败自动重试一次，并以「必须产出 page_url」的断言收口。**若 deploy job 仍失败**：先看等待步骤日志走了哪条通道（`ACTIONS_RESULTS_URL` 只注入 action、不注入 `run:` 步骤），再用 `gh workflow run build-epub.yml --ref main` 重投一次部署（workflow_dispatch 也走部署分支），不要改构建脚本。

8. 向用户交付报告。

## 交付报告模板

```
## 增量入库报告（window_since ~ today）
- 新增 release：N 个（逐条：vendor / 模型 / 发布日与证据 / evidence 条数 v✓ p⏳）
- 新增 evidence：X 条 = Y verified + Z pending
- 新厂商：无 / <id>（已注册 + logo）
- 跳过清单：模型 — 原因（无一级来源 / 产品更新 / 纯定价调整）
- 待人工核验：图表行清单（视觉转写值已在 notes，读图确认后翻 verified）
- 新 benchmark id：a、b、c（new-benchmark，fallback 摘要页）/ 新建 v2 实体：…
- 内容就绪：ready N / fallback N / missing N（missing 无详情页且不可点击）
- 对抗验收：pass / 回执路径
- 门禁：validate-data ✓ / validate-content-quality ✓ / build+validate-site ✓ / CI <链接或状态>
```

## 红线（违反任何一条 = 本批无效）

1. 不臆造任何数值：读不到就是 null + 状态标注，宁可留 pending。
2. 无官方一级来源不建档。
3. 只追加：不改既有 release/benchmark 文件（勘误走 `revisions[]`）；`legacy/` 目录冻结。
4. 图表图片行永不自动翻 verified。
5. 厂商图标必须真实彩色 logo，禁止字母占位。
6. 公开文案不出现内部流程词（已核验/待核验/证据账本/窗口起点等），一律读者语言。
7. `missing` 不得生成详情页，也不得出现在搜索、sitemap 或任何可点击入口。
8. 上下文数字、发布前知识缺口、成本、名次或相对结论不得伪装成模型性能分数。
9. 无独立对抗验收 `pass` 回执，不得推进 checkpoint。
10. DOM 表格/嵌入数据有数值时不得标 `not_extracted`；外部 benchmark 不得误写为内部评测。
11. 分数过滤不得跨版本/变体/协议 cohort，rank/WER 必须按越低越好处理。
12. 有数值主指标时榜首不得为空；最新收录不得冒充最高分。
13. 旧 HTML 在新部署后必须仍能加载数据，不得静默退化为首屏少量卡片。

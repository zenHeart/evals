# AGENTS.md — 写作与工程规范

> 本文件给"写这本书的人"（人类或 AI Agent）使用。它约束：
> 1. 写作风格门禁（让初级前端工程师能读懂）
> 2. 章节结构与编号规则
> 3. 校验门禁（CI 必过）
> 4. 工具与文件归属

> **执行合同**：站点交接与验收记录见 [`docs/handoff/`](docs/handoff/) 及 [`docs/site-review-checklist.md`](docs/site-review-checklist.md)。若交接记录与当前数据、校验器或任务目标不一致，以当前可复现事实为准，写作风格与章节结构规范以本文件为准。
> **站点验收**：任何页面/功能交付前，按 [`docs/site-review-checklist.md`](docs/site-review-checklist.md) 的四视角读者任务矩阵实测（学习者/查询者/UI 新人/工程师），覆盖对账以证据账本 id 为准。
> **Agent 技能**：项目技能 canonical 在 `.claude/skills/`（Claude Code 发现目录，唯一事实源）；`.agent/skills/` 与 `.agents/skills/` 是不同 agent 运行时的**单向镜像**（`npm run sync:skills` 生成，勿手改）。严禁在镜像目录中手改代码；CI 通过 `npm run sync:skills:check`（`node scripts/sync-skills.mjs --check`）实施零漂移校验。当前技能：`ingest-releases`——模型发布增量入库（发现窗口内新发布 → 归档 models/ → 写证据账本 → readiness/质量门禁 → 独立对抗验收 → 推送）；`benchmark-profile-v2`——评估实体深度档案与逐字证据核验。

---

## 1. 读者画像（强约束）

- **默认读者**：1–3 年经验的前端工程师（React / Vue / TypeScript）
- **会**：JavaScript / TypeScript / Node.js / 浏览器 API / JSON / HTTP / npm
- **可能用过**：OpenAI / Anthropic / DeepSeek API
- **不会**：梯度 / 反向传播 / 损失函数 / RLHF / 词嵌入 / Transformer 内部
- **不读**：学术论文原文、不看数学公式（除非先翻译成"前端视角"）

**所有解释的归一动作**：用前端熟悉的概念（单元测试、TypeScript type guard、npm 包、CI pipeline）做类比。

---

## 2. 风格门禁

### 2.1 严禁（FAIL 即返工）

- **术语堆砌而不解释**：首次出现 LLM 训练术语必须先解释
  - 错：`"RLHF 通过 reward model 优化 PPO"`，对：`"RLHF ≈ 用人类评分当老师，让模型按评分高低调整自己（前端类比：eslint autofix 用了用户的代码风格样本）"`
- **数学公式裸抛**：必须先口述含义再写公式
- **"显然/易知/不赘述"**：零容忍，立即展开
- **居高临下的训导口吻**（"你应该" / "请注意" / "不要直接" / "还不会就先回"）
- **复制原始论文/官方文档的纯文字段落而不内化**
- **未标注来源的事实性数据**：所有数字必须可追溯到论文/HF 卡片/官方公告

### 2.2 必须做到

- **每个新概念给一个"前端类比"**（≤ 80 字）
- **每个抽象概念给一个 5-30 行的可运行代码示例**（Node.js / TypeScript 优先）
- **每个评估基准给一个真实题目样例**（保留原文，不要改写）
- **每个对比用表格**（横向比较厂商/框架）
- **每章结尾给 3-5 个 "Try It" 实操题**（可立即执行）
- **每章开头标注"概览"**（包含核心技术结论与精准核心节次索引，语言凝练严谨，严禁冗长套话）
- **每章标前置知识依赖**（如"读完第 1-3 章后可读"）

### 2.3 叙述自洽门禁

- 严禁在正文中提前使用后续章节才会定义的术语
- 严禁把写作者脑内的"防自己写错"思路倾倒进正文
- 严禁"X 之所以 Y 是因为 Z。Z 的细节我们后面会讲" — 必须当下说清 Z
- 同名概念必须用同一术语，不能同义反复

### 2.4 引用规范

- 数据集样例必须给原题原文 + 出处链接
- 厂商对比数据必须给报告链接 + 抓取日期（YEAR-MM-DD）
- 数字必须标精度（"约 90%" 而非 "90%"）
- 论文引用用 `[作者 年]` 形式，末尾 References 节给完整 BibTeX 风格条目

---

## 3. 章节结构

### 3.1 文件命名

- `book/chapters/` 下为 chapter-00 到 chapter-31 共 32 章
- 顺序由 `book/metadata.yaml` 控制，不靠字母序

### 3.2 标题层级

- `# 1. 章节标题` — H1 必须以"数字. 空格 标题"开头
- `## 1.1 子节标题` — H2 必须是"章.节 空格 标题"，全章顺序递增
- `### 1.1.1 小节标题` — H3 必须是"章.节.小节 空格 标题"

### 3.3 每章必备小节

```markdown
# N. 章节标题

## N.1 本章目标与读者
（200-300 字：为什么要读 / 学完会什么 / 前置知识）

## N.2 概念引入（前端类比）
（≥1 个前端类比 + ≥1 个代码示例）

## N.3 核心原理
（拆解 + 图示 + 公式翻译）

## N.4 实现细节
（≥1 个可运行示例）

## N.5 实战与陷阱
（≥3 个真实案例 / 错误示范 / 修复方案）

## N.6 验收自测
（5 道题：3 选择 + 2 简答 + 1 实操）

## N.7 延伸阅读
（按可信度分级：⭐⭐⭐ 官方/论文 / ⭐⭐ 主流博客 / ⭐ 个人博客）
```

### 3.4 代码示例规范

- 使用 ` ```typescript ` / ` ```bash ` / ` ```json ` 三种 fence
- 注释用中文，标"运行命令"和"期望输出"
- 涉及 API 密钥时用 `process.env.OPENAI_API_KEY`，**禁止写真密钥**
- 每个示例在文件路径标注是否需要联网/付费

---

## 4. 校验门禁（CI 必过）

`npm run validate` 与 CI 管线会执行：

1. **章节完整性** — `metadata.yaml` 列出的所有 `.md` 文件都存在
2. **标题层级** — H1/H2/H3 必须数字前缀、顺序递增
3. **章节顺序** — 实际文件必须都被 `metadata.yaml` 列出
4. **链接完整性** — 所有相对链接目标文件存在
5. **代码 fence 闭合** — 未闭合即失败
6. **TODO 标记** — 包含 `TODO` / `FIXME` / `XXX` 关键字的章节门禁失败
7. **数据引用** — 含数字但未标 `（来源：...）` 的句子门禁失败（白名单：年份/版本号）
8. **技能镜像零漂移** — `npm run sync:skills:check` 验证 `.agent/skills/`、`.agents/skills/` 与 `.claude/skills/` 严格一致
9. **数据层契约** — `npm run validate:data` 验证模型与发布覆盖矩阵
10. **内容质量契约** — `npm run validate:content:quality` 对新/变更 release、benchmark 与归档执行严格模板、来源、协议、v2、哈希和路径安全门禁；`validate:site` 同时校验 readiness manifest、禁用语义、孤儿页与 sitemap 一致性

**不通过则无法 merge。**

---

## 5. 资产与文件归属

| 资产 | 位置 | 所有权 |
|---|---|---|
| 章节正文 | `book/chapters/` | 本书 |
| 大纲 | `book/outline.md` | 本书 |
| 元数据 | `book/metadata.yaml` | 本书 |
| 封面 SVG | `book/cover/cover.svg` | 本书 |
| 静态资源与 Logo | `assets/` | 本书 / 第三方商标归属 |
| 调研素材 | `research/` | 本书 |
| Canonical 技能 | `.claude/skills/` | 本书（唯一技能事实源） |
| 镜像技能 | `.agent/skills/`、`.agents/skills/` | 本书（只读单向镜像，CI 校验漂移） |
| 部署脚本 | `deploy/` | 本书 |
| 第三方厂商 logo | 仅在文末 References 中使用，引用即署名 | 第三方 |

**禁止**把任何 API 密钥、Cookie、Token、个人数据写入仓库。

---

## 6. 协作流程

1. **修改章节** — 改 `book/chapters/*.md`，跑 `npm run validate`
2. **调整章序** — 改 `book/metadata.yaml` 与 `book/outline.md`，跑 `npm run validate`
3. **新增资源** — 加到 `research/`，在章节中以相对路径引用
4. **修改构建** — 改 `book/build-epub.mjs` / `postprocess.js`，本地跑通后再 push
5. **部署** — 推 `main` 分支即触发 CI；CI 失败查 `.github/workflows/build-epub.yml`
6. **分支策略（入库任务）** — 一律 `git fetch origin --prune` 后从 `origin/main` 开新分支（命名 `model-release-daily-<UTC时间戳>`），**不要在本地 `main` 上工作**：本地 `main` 与 `origin/main` 长期分叉（PR 走 squash/rebase 合并），在其上开分支会把已入库内容重复带入新批次
7. **合并与历史** — 推送分支后开 PR（base=`main`）并 squash 合并；远端分支一律保留，禁止 `git branch -D` / `git push --delete` / `gh pr merge --delete-branch`
8. **工具链 PATH** — `node` / `npm` / `gh` 在 `/usr/local/bin`；非交互 shell 默认 PATH 不含该目录，脚本前先 `export PATH="/usr/local/bin:$PATH"`
9. **每日自动入库** — 已配置定时任务，每天 09:00（Asia/Shanghai）自动跑一轮 `ingest-releases`：从 `origin/main` 开 `model-release-daily-<UTC时间戳>` 分支 → 写账本 → 过门禁 → 开 PR 并 squash 合并 → CI 部署到 https://evals.zenheart.site 。看到这类分支或 PR 属正常产物，**不是待清理的残留**，也不要重复跑同一批次
10. **开工前收口（入库任务第一步）** — 跑批前先 `git fetch origin --prune` 并查 `gh pr list --state open`：若存在**比本地当前分支更新的 `model-release-daily-*` 带 OPEN PR**，说明上一轮断在「开 PR → 合并」之间，**先**确认那个 PR 的 CI（"Build & Publish"）为绿并 squash 合并它（保留远端分支），**再**从更新后的 `origin/main` 开本轮新分支；不要重跑那一批。只有工作树脏（别人留下的改动）才停止并报告（不 stash / 不切换 / 不覆盖）。完整分流见 `.claude/skills/ingest-releases/SKILL.md` Step 0
11. **同一批次补提交也要另开分支** — 给一个**此前已有 PR 被 squash 合并过**的分支再推新提交时，GitHub 可能**不触发 `pull_request` 的 `synchronize` 事件**，于是 required check（"Build EPUB & Web"）永远不跑；`gh pr merge` 报「To have the pull request merged after all the requirements have been met, add the `--auto` flag」并附带**误导性**的「解决 merge 冲突」提示（实为 required status check 未满足，不是冲突）。**处置**：从最新 `origin/main` 开**新分支**（如 `model-release-daily-<ts>-docs`）+ cherry-pick 提交 + 开**新 PR**，`opened` 事件必定触发 workflow；**不要**反复 close/reopen（实测无效）。排查用 `gh api repos/<o>/<r>/actions/runs?head_sha=<sha>` 看 run 是否真的存在——`gh pr checks` 只列已注册的 check，空输出不代表没触发。仓库 workflow 带 `workflow_dispatch` 时可先手工跑一次同一构建内容验证代码，再走新分支开 PR 拿正绿信号（2026-12-01 实测 evals 仓）

---

## 7. 与上游 pi-book 的关系

- **借鉴**：构建管线（`build-epub.mjs` / `validate.js` / GitHub Pages 部署流程）
- **不复制**：封面、章节正文、样式细节
- **不混用**：`metadata.yaml` 的 `pi_repo` 字段在本仓为 `n/a`（非源码复刻型）

---

## 8. 安全与隐私

- **禁止 commit** `.env` / API key / token / 私钥
- **示例代码** 中的密钥必须从 `process.env` 读，且 README 注明
- **数据集样例** 用公开数据集原题，不包含用户数据
- **截图** 禁止包含个人邮箱、私域 ID、未公开的 API 调用记录
- CI 日志中如出现密钥（意外），立即停用并轮换

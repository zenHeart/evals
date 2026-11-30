# 发现渠道与日期取证（增此扫描的检索地图）

在册厂商清单以 `data/vendors.json` 为准（coverage_tier 1 = 必扫，2 = 扫描但预期密度低）。
本表沉淀各厂商**官方发布渠道**与已知站点脾气，来自 `data/model-releases/official/README.md`
各批抓取记录的提炼；新经验请回写本表（渠道地图）与 README（批次证据）两处。

## Tier 1 国际

| vendor_id | 官方发布渠道 | 站点脾气 / 已知坑 |
|---|---|---|
| openai | openai.com/news/；sitemap：`openai.com/sitemap.xml/release/`（slug 权威，**但 lastmod 不可当日期**）；`openai.com/index/<slug>` | WebFetch 常报错→走 web reader；数值多在 vega-lite 组件，从 RSC payload（`self.__next_f.push`）平衡括号解析 `vegaSpec` 取 `title+data.values`，以 `labelValue` 为准并用正文锚点校验；旧 slug 易 404，以 sitemap 为准。**2026-10-25 实测：`/sitemap.xml/release/` 的 84 条 `lastmod` 全是 `2026-10-24T0x`（全站批量重新生成时间戳），不是各文发布/编辑日——只能取 slug 清单，日期一律走 RSS `pubDate`**；且 `openai.com/index/<slug>` **并非一律 403**（如 `terminal-x` 静态 GET 得 365KB 全文，正文明文数值可直接机读），逐个 slug 实取比假设被拦更靠谱。**2026-11-05 实测（发布文正文无评测分时，下探系统卡）**：`openai.com/index/introducing-images-2-6` 剥 script/style 后可见文本仅 8,634 字符、唯一百分比是「50% faster」（速度描述非评测分），且 `vegaLiteSpec`/`vegaSpec` 计数**均为 0**（**RSC vega 通道在此页不适用**）——真正的分值在发布文末尾链接的官方系统卡 `deploymentsafety.openai.com/<slug>`（与官网同属官方域名，A 级来源），其评测表为 DOM 真表格或 DOM 内嵌 `data-data` 数据集，逐格可机读。**2026-11-15 实测（RSC vega 通道的三条纪律，OpenAI 语料的主取数通道）：① 载荷是**转义 JSON**——`self.__next_f.push([1,"…\"vegaLiteSpec\":{…}…"])` 整体是 JS 字符串字面量，直接 `indexOf('vegaLiteSpec')` 后按括号配平会因 `\"` 误判字符串边界而**扫不到任何载荷**；正确做法是**先把整篇 HTML 的 `\\"`→`"`、`\\u003C`→`<` 反转义，再做括号配平 + `JSON.parse`**。② **同一页可能有多份载荷，绝不能只取第一份**：`introducing-gpt-5-2-codex` 有 3 份（SWE-Bench Pro / Terminal-Bench 2.0 / **Professional Capture-the-Flag**），`introducing-new-capabilities-to-gpt-rosalind` 有 5 份（LifeSciBench 总体 / 分工作流 / MedChemBench / **GeneBench** / **LabWorkBench**）——只取第一份会**静默丢掉一半基准**。③ **可见文本里通常一个百分数都没有**，正文只给相对结论（「achieves state-of-the-art performance on SWE-Bench Pro and Terminal-Bench 2.0」）；按「正文有没有百分数」判断会误判为无数值。此外散点图（SWE-Bench Pro 的「任务耗时 vs 准确率」）**没有印刷数据标签**，y 轴刻度按整百分比渲染、精确读数在 tooltip 口径（`.1%`），display 按 tooltip 格式书写并在 notes 附原始浮点值 |
| anthropic | anthropic.com/news/（newsroom 索引带日期）；**模型总表 `platform.claude.com/docs/en/models/overview`**；**单模型页 `platform.claude.com/docs/en/models/<model>/overview`** | 数值几乎全在图片：图片行 pending + 视觉转写进 notes；日期三源互证 = newsroom 索引 + platform.claude.com "Released" 行 + API snapshot id（`claude-x-YYYYMMDD`）。**2026-10-24 实测：newsroom 索引只能静态取到最近 ~26 条且多为政策/合作类；模型存在性以 `platform.claude.com/docs/en/models/overview` 为准**——该页把 specialized models 单列（如 Claude Mythos 5 / 5.1，与 Fable 5 / 5.1 同源同发），只看 newsroom 会漏掉这些型号名。**2026-10-25 实测：单模型页的 SSR HTML 里 `<dt>Released</dt><dd>…</dd>` 对可直接正则解析**，一次拿到 Context window / Max output / 输入输出定价 / Released 日期（Released 字段是**日期精度**的值，如 "June 9, 2026"），是取规格与发布日最快的通道；注意 docs 把 Mythos（Specialized models）与 Fable（Legacy models）分栏单列，但**账本里 Mythos 是作为 Fable release 的 `models[]` 条目收录的**——巡检时别把 Mythos 当成漏建档。**2026-11-15 实测（发布文的评测数值全在位图里，且协议写在页脚不是正文）：① `anthropic.com/news/<slug>` 的评测数值**没有任何 DOM 表**（`<table>` 计数 0、`vegaLiteSpec`/`data-data` 计数 0），核心是一张 **2600×2236 / 2600×2960 的基准对比总表位图**（表内数字是**印刷数字**、可逐格核对 → 按站内 `claude-sonnet-4-5`、`claude-opus-4-6` 的先例记 `evidence_type:"image-transcription"` + `status:"verified"`）；同页另有 8 张**单基准柱状图只有坐标轴刻度、没有印刷数据标签**，读轴刻度等于自己插值，**一律不建行**，数值以总表为准。② **协议在页脚 Footnotes / Methodology 段**：Opus 4.5 的「All evals were run with a 64K thinking budget, interleaved scratchpads, 200K context window, default effort (high), default sampling settings (temperature, top_p), and averaged over 5 independent trials. Exceptions: SWE-bench Verified (no thinking budget) and Terminal Bench (128K thinking budget).」可直接逐行写进 `protocol`（**但官方只说「default sampling settings」而未给数值 → temperature/top_p 记 null**）；Sonnet 4.6 的 Footnotes 逐基准给出 Terminus-2 harness、10 trials、50k 触发的 context compaction 上限、thinking 开/关、判分模型等，**比正文详细得多，取协议要先翻页脚**。③ **同页脚注会给「同一基准的第二个条件值」**（如 ARC-AGI-2 的 high effort 60.4%、BrowseComp-Plus 的 70.48% → 85.30%）→ 按「同一 benchmark 不同条件拆 variant 行」拆行，别并进主行也别丢。④ **跨页冲突常见**：Sonnet 4.6 页的对照表把 Opus 4.5 的 Terminal-bench 2.0 记 59.8%、Opus 4.5 自己页记 59.3%——各自 release 取自身页，另一处只写 notes，不调和。⑤ 单模型文档页（`platform.claude.com/docs/en/models/<model>/overview`）的 `<dt>Released</dt><dd>…</dd>` 与 JSON-LD `datePublished` 一致，是发布日的双源互证；但**该页没有评测数据**，评测只能从 news 页的位图取。 |
| google | blog.google/technology/ai/（301 跳转 innovation-and-ai/technology/ai/）；开发者/开源入口 blog.google/innovation-and-ai/technology/developers-tools/；Gemma 模型卡 ai.google.dev/gemma/docs/core/；产品页 deepmind.google/models/gemini/ 与 deepmind.google/models/gemma/ | **防遗漏要点**：Google 具有 Gemini（专有旗舰）与 Gemma（开放权重）双系列；一页多模型与后增变体极其常见（如 Gemma 4 一表 5 变体：E2B/E4B/12B Unified/26B/31B，严禁漏列中间变体）；早期帖对比表若为 GIF，无头浏览器开 GIF 截稳定帧取证。**2026-11-15 实测：开发者栏 RSS 的 URL 会随站点改版漂移**——`blog.google/technology/developers-tools/rss/` 本轮已 **404**（该路径没有 `/innovation-and-ai/` 前缀），而 `blog.google/rss/`（根 RSS，窗口内 20 条）与 `blog.google/technology/ai/rss/`（窗口内 9 条）仍可用；**根 RSS 的覆盖面比开发者 RSS 更广**，发现通道不必死守单一栏目 RSS，根 RSS + AI RSS 两条即可覆盖同一批发布文。**2026-10-24 实测：`deepmind.google/blog/rss.xml` 是 gzip 压缩的**——`curl` 不加 `--compressed` 会拿到二进制乱码（Node fetch 自动解压，不受影响）；该 RSS 有 100 条、可回溯 3 个月，是 Google 的主巡检通道。**2026-10-28 实测（Gemini 4 Carbon）：发布文正文只印 4 个基准的明文分值，但页面内嵌一张 17 行评测总表图片**（17 基准 × 5 模型列）——「页面有图表」不等于「正文无数值」，也不等于「数值都在正文」；判定顺序仍是先剥 `<script>`/`<style>` 后在可见文本里正则找明文分值，再单独把总表图按 pending + 视觉转写进 notes 逐行落账。**且官方另发评测方法说明 PDF：`deepmind.google/models/evals-methodology/<model>/` 直接返回 `application/pdf`**（最终 302 到 `storage.googleapis.com/deepmind-media/gemini/*.pdf`），里面逐基准写明 harness（如 Antigravity / mini-swe-agent / ALE-Claw / Gemini CUA）、judge、time cap、题集子集与 pass@1 口径——**这是 `protocol` 字段唯一有据可依的来源**，只读发布文会把协议字段全留 null。另注意 `deepmind.google/blog/<slug>` 会 **301 跳转到 blog.google 的规范页**（字节一致），归档只存一份 HTML、别重复下载 |
| xai | x.ai/news/（**索引被 Cloudflare 拦，但 `/news/<slug>` 文章页可直取**）；`docs.x.ai/docs/models`；`docs.x.ai/docs/release-notes` | 页面对 reader 与真实 DOM 内容不一致：默认无头浏览器渲染后扫 SVG `<text>`（图表值以无障碍文本内嵌）；包含 Grok 主模型与 Grok Voice Transcribe 等专项模型。**2026-10-24 实测：`x.ai/news/` 索引 403（Cloudflare），但 `/news/<slug>` 文章页 200**——`grok-4-7`/`grok-4-6`/`grok-voice-3` 均可取，`grok-4-8`/`grok-5`/`grok-voice-transcribe-3` 等 404（用已知 slug 做 sanity check 再信 404）；`/news/rss.xml` 返回应用自身 404 页（说明该路径能绕过 CF 但无此 RSS）；`robots.txt` 指向的 `sitemap.xml` 同样被拦。故**公告流巡检走「docs 模型总表 + slug 探测」**，docs 导航标「Grok 4.7 = Latest」可判断当前旗舰。**2026-10-25 复测：直取 slug 的日期证据可用——`/news/<slug>` 的 JSON-LD `datePublished` 即发布日**；本轮已核验 200 的 slug：`grok-4-7`(2026-09-21)、`grok-voice-3`(2026-10-14)、`grok-imagine-image-2`(2026-08-07)、`grok-imagine-video-1-5`(2026-06-16)、`grok-code-fast-1`(2025-08-28)；404 的：`grok-4-8`/`grok-5`/`grok-imagine-image-2-0`/`grok-imagine-video-1-5-preview`。**注意 docs 模型总表里的模型名与 news slug 不是一一对应**（表里的 `grok-imagine-image-2.0` 对应的 slug 是 `grok-imagine-image-2`），按表名直接拼 slug 会误判 404 |
| meta | ai.meta.com/blog/；research.meta.ai | ai.meta.com 拒多数 reader → Playwright 直读 DOM；覆盖 Llama（开源通用）与 Muse（Muse Image / Muse Video 等多媒体生成）双线；伴随 Evaluation Report PDF 常为 tier-A 补充源 |
| mistral | mistral.ai/news/ + 官方 RSS `https://mistral.ai/rss.xml`（pubDate 可作日期证据）；开发者文档 changelog `https://docs.mistral.ai/resources/changelogs.md`（`.md` 后缀可直取） | 页面常不印日期 → RSS pubDate 取证；覆盖 Mistral/Mixtral（通用）、Mistral Small（端侧小模型）、Mistral OCR（文档智能）、Voxtral（语音）与 Devstral/Robostral 专项线。**评测图表数值在 DOM 里**：`data-chart-canvas` 内每个 `<g class="chart-mark-group">` 带 `data-series` / `data-category` / `data-value` / `data-display` 四个属性，一张图可整体机读（2026-10-20 的 Voxtral 3 页 9 张图、9 个图表全由此路径取得）。静态 HTTP GET 即可拿到完整 HTML，不需要渲染。**注意：官方新闻页只有 92 篇 slug（EN 与 FR 同为 92 条），RSS 也是 92 条——Mistral 的新闻区是「精选」不是全量，专项模型线走博客查不到**（2026-10-08 发布的 `LIDstral-Arabic` / `Voxtral-Mini-4B-Realtime-Arabic` 全程无博客、无 RSS 条目、无 changelog 条目、无 arXiv 论文、无 GitHub 仓、无 API 文档模型页，**只有官方 HF 模型仓**；查漏必须走 HF org API）。官方 changelog 的 `.md` 按 `## YYYY-MM-DD` 分组，可直读某段窗口。**2026-10-26 实测：Mistral 官方发布文会把「图表图片」与「正文散文明文」两种呈现形式混在同一页**——`mistral-large-4` 页既有 2400×1582 的 WebP 评测大图（`/_astro/*.webp`），正文段落里又明文印着 AA Cyber Index 分项 82% / Cybench 93% / DeepSWE v1.1 61.7% / SWE-Atlas-QnA 59.4% / Terminal-Bench 4.0 28.3% / Coding Agent Index 49.8% / AutomationBench 59.9% / Dense 200 42% / Lakera B3 93.3% 共 9 个绝对分值。**所以「页面有图表」绝不能推出「正文无数值」**：第二十二批因此误判该页「只有图片、无离散明文数字」，把 release 建成 0 条 evidence 的 pending 档，直到第三十七批重扫才发现。判定顺序应为：先剥 `<script>`/`<style>` 后在**可见文本**里正则找「数字+%」并逐句核上下文，再看是否另有图表；图表 DOM 路径（`chart-mark-group`）在这类页面通常为 0，但不代表页面无数据。 |

## Tier 1 国内

| vendor_id | 官方发布渠道 | 站点脾气 / 已知坑 |
|---|---|---|
| kimi | www.kimi.com/en/blog/ + www.kimi.com/code/docs/en/kimi-code/whats-new.html（预览版也在此发布）；历史发布走 HF model card（moonshotai org，A 级）；旧域 kimi.ai/blog/ | 索引只挂最近 ~9 篇链接；国内/海外域名存在别名对账；表格有时非 DOM 组件（正文有 Evaluations 却无分数 → 先怀疑渲染遗漏，Playwright DOM 扫描 `table` 与 `img`） |
| deepseek | api-docs.deepseek.com/zh-cn/news/（slug 含日期如 `news250821`）；**公告通道用 `api-docs.deepseek.com/updates`** | 分数常在 webp 图：图行 pending + 视觉转写进 notes；slug 裸格式会重定向到文档首页。**2026-10-25 实测：`/zh-cn/news/` 与 `/news/rss.xml` 静态 GET 都会落到文档首页（"Your First API Call"），只在侧栏留一条 news slug；真正的公告流在 `/updates`**（静态可取，日期串 2026-10-17 / 09-10 / 08-21 / 08-13 / 07-31 / 07-24 / 04-24），判新发布看它，不要只盯 `/news/` |
| glm | **z.ai/blog/（2026-11-30 实测已下线，nginx 404）→ 改走 `docs.z.ai/llms.txt` + `docs.z.ai/guides/llm/glm-5`** | 完整 DOM 表 + 每表独立协议脚注是常见形态（verified 密度最高的来源）；无头浏览器兜底。**2026-11-30 实测：`z.ai/blog`、`/blog/feed`、`/rss.xml` 全部 404（站点改版后博客路径下线），但 `docs.z.ai/llms.txt`（9 KB 模型清单）与 `docs.z.ai/guides/llm/glm-5`（377 KB）均可直取且列出在售型号（本轮为 GLM-5.4 / 5.3 / 5.3-Flash / 5.3-FlashX / 5.3-FlashX-Legal / 5.2 / 5-Turbo）→ 型号有无新发布改用这两个文档页判断，别再把 z.ai/blog 记成唯一通道** |
| minimax | minimax.io/news/（新版）；agent.minimax.cn/tools/* 与 agent.minimax.io/tools/*（Agent/IDE 工具落地页）；platform.minimax.io/docs/release-notes/models（开发者平台模型日志）；旧 /blog/ slug 带时间戳后缀（后缀≠发布时间戳） | **防遗漏要点**：MiniMax 具备多子域矩阵（官网、开发者文档、Agent 工具平台），模型发布形态不仅限于博客长文，亦会作为 Agent 落地页（如 `/tools/m3-1-flash-preview`）或文档日志直接上线；扫描白名单需囊括 `agent.minimax.*` 与 `platform.minimax.io`；JS 渲染站：大结果表多为整图或产品实战案例，无离散基准打分表时行记 pending。**2026-10-24 实测：`platform.minimax.io/docs/release-notes/models` 是唯一带日期的官方模型日志**（`Oct. 19, 2026 / MiniMax M3.1 Flash` 这种「月份. 日, 年 + 模型名 + 一句话」结构，倒序排列，静态 GET 即可取全部条目）——比 `minimax.io/news` 的卡片墙更好取证 |
| qwen | qwen.ai/blog?id=<model>（research 索引分页找 id，勿猜）；旧域 qwenlm.github.io 部分存活 | id 体系不规律（qwen3.8 / qwen3-max 并存，qwen3.7-max 空壳）；多模态有独立 Qwen-Image / Qwen-Omni 线；DOM 表多且机读，必须逐张转录 |
| doubao | seed.bytedance.com/en/blog/ + **seed.bytedance.com/sitemap.xml**（全量博客 URL + lastmod）+ 各专项 Landing Pages（seedream / seedance / seedrealtime / seed audio） | **防遗漏要点**：字节跳动除通用豆包/Seed 外，多模态采用独立品牌前缀（Seedance 视频 / Seedream 图像设计 / SeedRealtime 全双工实时音视频 / Seed Audio 音频创作）；散文少分数、分数图多：图行 pending；正文明确论断行可 verified + not_extracted。**2026-10-24 实测：博客索引是 SPA（静态 GET 只出 11KB 壳），但 `/sitemap.xml` 静态可取**——35 条 URL 覆盖全部模型发布文 + 专项页，配 `<lastmod>`；注意 **lastmod 是页面更新时间不是发布日**（如 seedream 5.0 pro 的 lastmod 2026-09-18 而实际发布日是 2026-07-08），只能用「lastmod 不早于窗口起点」做排除，不能当发布日 |

## Tier 2（扫但预期低频）

| vendor_id | 官方发布渠道 | 备注 |
|---|---|---|
| tencent | **混元官方接口 `api.hunyuan.tencent.com`（首选，见「已知抓取障碍」行）**；hy.tencent.com / hunyuan.tencent.com/research（同一份 SPA 骨架屏）；腾讯官网通稿 `www.tencent.com/zh-cn/tencent-launches-*`；腾讯云技术百科 `cloud.tencent.com/developer/techpedia/<id>`（规格/上下文/定价的官方页）；官方 GitHub 仓 Tencent/*（README DOM 表） | 附录"模型得分"是整图 → pending；正文散文分数可 verified。**2026-10-24 实测：`hy.tencent.com` 全站（/、/blog、/sitemap.xml、/robots.txt）都只回同一份 6.9KB 骨架屏，无内嵌数据**；改走 `tencent` HF 组织 + `Tencent-Hunyuan` 官方 GitHub org（`/orgs/Tencent-Hunyuan/repos?sort=pushed`）。**2026-11-10 实测（重要修正：这条「只能靠 HF/GitHub」的结论不成立，官方发布文其实可取）：混元官网正文由官方接口提供——`POST https://api.hunyuan.tencent.com/api/blog/publicList`（body `{"pageNum":1,"pageSize":30}`）返回文章列表（含数字 id），再用 `POST https://api.hunyuan.tencent.com/api/blog/publicDetail`（body `{"id":<数字 id>}`）取 `data.detail.content`，即 4 万字级官方 markdown 正文（**不是 HTML，是带 `@@@card` 私有语法的 markdown**，正文、封面卡日期 `date = "2026年11月4日"`、`displayPublishTime`、`publishedAt` 全在里面）。⚠️ **detail 接口只认数字 id**：`{"slug":"hy4"}` → 404 空体，`{"id":"hy4"}` → `{"code":1,"msg":"后台服务内部错误"}`，只有 `{"id":100129}` 成功——**别用 slug 直取**。走这条通道才能拿到 Hy4（2026-11-04）正式发布文；只靠 HF+GitHub 的前几批**漏检了它**（发布文有正文分值，HF/GitHub 查漏通道看不到） |**注意 GitHub org 里大量是 benchmark/研究产物而非模型发布**（OmniCapBench、DiagSafe、CL-bench、Prism、HYDRA、UniRL、ExplorationBench、Precise…），只有 AuK、Hy-Nomas、WeVisOne-VL、Hy-Memory 属模型发布；`tencent/Qwen3-8B-DSpine-b16` 是**投机解码 drafter 研究产物**（arXiv 2609.36173，基于 Qwen3-8B），非独立模型发布，不建档。**2026-11-11 实测（新增一条高价值通道，纠正上一批的漏检）：官方仓 `Tencent-Hunyuan/hyra-results`（Hyra 研究智能体的产物仓）是本厂商 AI4Science 线的唯一发现入口**——① 仓根 `README.md` 的「## News」小节逐条带日期（`- **2026-11-04**: 🌊 HyPDE, a 2D foundation model for PDEs, released with weights and code.`），是**发布日的一级证据**（`raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/README.md` 直出）；② 各模型子目录 `AI4Science/<model>/README.md` 的「## Recorded result」节是**Markdown 真表格**（逐格机读，见下节「GitHub raw README 与官方技术报告 PDF」），**不是位图**——上一批据「官方未印可机读数值」把 HyPDE / HyCell / HyFF / HyInv / HyPLM-Flash 五条登记为不建档候选，这个理由已被证伪；③ Hyra 2.0 博客正文走 `publicDetail`（id=100127）取回，`displayPublishTime=1793548800`（= 2026-11-01T16:00Z / 北京时间 2026-11-02）与官方仓 News 的「2026-11-02: Hyra 2.0 blog released」互证。⚠️ **同一仓里也有非模型产物**（`hyqec` 是量子码证明器 + 独立证书检查器、`petty_dimension_five` / `yau_circle_action_conjecture` 是数学论文目录），它们**不是模型发布**，不建 release |
| stepfun | stepfun.ai/research/（DOM 大表）；**`platform.stepfun.com/docs/zh/guides/models/<model>.md`（`.md` 变体直出正文，含模型 ID、计费与明文评测数值）**；static.stepfun.com/blog/<model>/；官方 GitHub 仓（createdAt 作日期证据） | 表注 `*` = 同条件复现语义；自建内部集照录并注明。**2026-10-25 实测：`stepfun.ai/research` 301 跳到白名单外主机（`platform.stepfun.ai`），扫描通道记 inaccessible → 绕行走 `platform.stepfun.com/docs` 的 `.md` 变体**；**`platform.stepfun.com/docs/sitemap.xml` 的 `lastmod` 是站点重建戳（全部模型指南条目同为一天），不可当发布日**——发布日取技术报告或公告（StepAudio 3 取 arXiv 2609.12945 = 2026-09-11） |
| microsoft | microsoft.ai/blog/（news 301 重定向至此）；模型落地页 microsoft.ai/models/*（MAI 系列规格大页）；**官方站点地图 `https://microsoft.ai/sitemap_index.xml` → `new-sitemap.xml`（全部 news 文章 + lastmod）与 `model-sitemap.xml`（模型落地页 + lastmod）** | **防遗漏要点**：覆盖 MAI 系列（MAI-Transcribe 语音转录、MAI-Image 图像生成、MAI-Voice、MAI-Thinking、MAI-Code、MAI-Cyber）与 Phi 系列；正文散文明文分数可 verified，对比表多为整图 → pending；规格直接在落地页印出。**2026-10-25 实测：403 命中不稳定——同一 URL 跨轮次 403/200 都有（第三十四批 321 KB 全文可取、本轮扫描通道为 partial）；每轮先实取再判不可达，不要沿用上一轮的失败结论**。**2026-10-29 实测（403 的真因已定位，并据此开出两条稳定巡检通道）：① 触发挑战的是 `Accept` 头而不是 UA——curl 默认发 `Accept: */*` 直接吃到 CF 挑战页 403，显式带 `-H 'accept: text/html'` 后**同一个 URL 立刻 200 返回全文**（`microsoft.ai/blog/`、`/news/<slug>/`、`/models/<slug>/`、`/sitemap_index.xml` 全部可取，带不带 `sec-fetch-*` 头都可用）；② `sitemap_index.xml` → `new-sitemap.xml` 列出全部 news 文章与 `<lastmod>`，是本厂商最省事的发现通道（`model-sitemap.xml` 列模型落地页，2026-10-27 新增 `mai-cyber-1-1-flash/`），但 **lastmod 不等于发布日**（`mai-code-1-1-flash-br-better-faster` 一文 lastmod 2026-10-07，实际发布日 2026-08-11），**发布日期一律取文章页 JSON-LD 的 `datePublished`**（正文标题下方也印印刷日，两源互证）。另：WP REST API（`/wp-json/wp/v2/posts`、`/wp-json/wp/v2/new/<id>`）**全部 401**（需鉴权），别在它上面浪费时间；模型卡直链命名规律为 `https://microsoft.ai/pdf/<Model-Name>-Model-Card.PDF`（`MAI-Code-1.1-Flash-Model-Card.PDF` 200，但 `MAI-Cyber-1.1-Flash-Model-Card.PDF` 实测 **404**，不是每个模型都有卡）**。**2026-10-30 实测（403 的真正决定因素是 UA 字符串，且「新闻列表页是客户端渲染」导致静态扫描会漏文章）：① 逐项对照实验（同一 URL、同一 Node undici fetch，只换 UA/Accept/redirect 模式）结论是——UA 字符串 `Mozilla/5.0 (Windows NT 10.0; Win64; x64) … Chrome/128.0.0.0` **一律 403**，换成 macOS Chrome 141 或干脆不设 UA（undici 默认）**都 200 拿全文**；`Accept` 头与 `redirect: manual|follow` 都不是决定因素 → **上一条「加 `accept: text/html` 就能过」只是碰巧撞上了当时放行的 UA，不是通则，别再当成稳定绕行方案**；`scan.mjs` 的 UA 已改成 macOS Chrome 141，本厂商扫描通道由 `inaccessible` 升为 `partial`；② **取数走 web reader（web_fetch）或 Node `fetch` 都可通，curl 静态 GET 仍全站 403**（curl 与 Node 的 TLS/UA 指纹不同，CF 对 curl 更严）；③ **新闻列表页 `microsoft.ai/blog/` 的「All stories」是客户端渲染，静态 HTML 里只有精选条目**（DOM 查询 `a[href*="/news/"]` 只命中 `mai-image-2-7-debut` 一条）→ **静态扫描会漏掉绝大多数新闻文章**，必须走 `new-sitemap.xml`（38 条 news URL + lastmod）巡检；这正是本批漏掉 2026-10-22《Building Medical Superintelligence》（MAI-DxO / SDBench）的原因，已补建档并把两个 sitemap 加进覆盖入口** |
| xiaomi | mimo.xiaomi.com/（Rspress 静态站）+ **mimo.xiaomi.com/blog**（博客路由）+ 首页博客卡片清单 | MiMo-V2.6 已入库；首页为发现入口，规格与日期逐页取证；区分 MiMo 开发者平台/桌面端（product）与模型权重。**2026-10-24 实测：站点是 Rspress 生成的纯静态站**——首页 HTML 里直接带博客卡片清单（Research 栏文章带印刷日期，Blog 栏为模型发布文，卡片 01 排最前即最新）；`/blog/<slug>` 路由可静态 GET（`mimo-v2-6`、`mimo-v2-5` 200，`mimo-v2-7` 404）；无 sitemap.xml / robots.txt（均 404） |
| particle | **particle.ai/blog/<slug>**（官方博客，当前仅 `introducing-particle-1` 一篇，由首页导航链入）；**docs.particle.ai**（Mintlify 文档站，`.md` 变体直出正文：`/models.md`、`/reasoning.md`、`/usage-billing.md`、`/models-endpoint.md`）；`/llms.txt`（文档索引） | **2026-10-30 实测（首次接入 Particle AI）：① 发布文日期证据 = 正文署名行的机器可读 `<time datetime="2026-10-28">Oct 28, 2026</time>`**——Webflow CMS 渲染，**无 JSON-LD datePublished / dateModified，也无 article:published_time**；HTML 头部注释里的 `Last Published: …` 是**站点整体发布时刻**（比发布文晚一天），不作日期证据；② **四基准对比 widget 的数值不在静态 DOM 里**：静态 HTML 只含默认选中的第一个基准面板，其余三个由 JS 从内嵌数据载荷渲染——载荷实参在 IIFE 之后，形如 `})({"status":…,"models":[…],"benchmarks":[…]})`，用括号配平截出第一个实参即可 `JSON.parse`；数据结构 `data.benchmarks[].cohorts.all.results[<modelId>]` 下有 `costPerRolloutUsd` / `meanAssistantTokens` / `successRate` / `passedAttempts` / `totalAttempts`，且 `successRate` 恰等于 `passedAttempts/totalAttempts`；③ **载荷内部带 mock/simulated 标记，取值前必须判读**（见「已知抓取障碍」表对应行）；④ 文档站规格/定价走 `.md` 变体最省事，但**发布文脚注与文档当前价不一致**（发布 \$0.30/\$0.006/\$1.20 vs 文档当前 \$0.25/\$0.03/\$1.00），两处分别记录不调和 |
| thinking-machines | **thinkingmachines.ai/news/**（官方 news 索引，Astro 静态站，静态 GET 200，列出全部 `/news/<slug>/` 发布文链接）；**thinkingmachines.ai/sitemap.xml**（含 `/news/<slug>/` 与 `/model-card/<slug>/` 条目）；**thinkingmachines.ai/model-card/<slug>/**（官方模型卡，印 Date of release / 参数 / 上下文 / 许可，并内嵌同一评测总表）；官方 HF 组织 **huggingface.co/thinkingmachines**（权重仓 createdAt 作查漏旁证） | **2026-11-14 实测（存量回填 Inkling / Inkling-Small，本轮补记 4 条经验）：① `sitemap.xml` 同时列出 `/model-card/inkling/`、`/model-card/inkling-small/`——**model-card 条目数比 news 条目少，多出来的 model-card 就是「有模型卡但还没建档」的型号**，是比 news 索引更直接的漏检指示器；② 旧代 **Inkling（2026-07-15）/ Inkling-Small（2026-07-30）** 的 news 页是 **DOM 真表格**（5 张 / 4 张），评测逐格可机读，可按「取自家列、竞品列进 notes」建行；③ **effort 扫描图是内联 SVG**（`class="effort-svg"`、`aria-hidden="true"`），`<text>` 里**只有坐标轴刻度**（"20%/40%/60%/80%" 与 token 刻度），**数据点无数值标签** → 不可机读，各 effort 档位只能人工读图，图行记 pending；④ **官方 HF 模型卡页会被标题分类器判成 product**（`thinkingmachines/Inkling` 的标题是 “Inkling Inkling is a versatile, customizable model…”），**必须回看页面实为模型卡 → 改判并手工关联 release**（用 `release_match:"manual"`，reconcile 会跳过不再自动覆写）** **2026-11-10 实测（首次接入 Thinking Machines Lab，Inkling 2 Small）：① 发布文静态 GET 即含全部评测 DOM `<table>`（12 张，其中 8 张评测表 + 4 张训练披露表），无需渲染；② 日期证据 = `<meta itemprop="datePublished" content="2026-11-05T00:00:00+00:00">`，模型卡「Date of release」互证；③ 无 RSS（`/rss.xml`、`/news/rss.xml` 均 404），发现靠 news 索引 + sitemap；④ 页面「Benchmarking」节列出外部报告值的机构清单（Arena / Artificial Analysis / Datacurve / DesignArena / Scale AI / Surge / Mercor / Thoughtful / Vals），清单内行记 third_party_reported、清单外按字面记 vendor_reported；⑤ 各小节对比表与 Evaluation snapshot 总表数值重复，只按总表建一次行，仅出现在小节表的行另建；⑥ 发布当周权重未上 HF（发布文称完成安全测试后以 Apache 2.0 开放），HF 组织只能作旁证不能作发现主渠道；⑦ 旧代 Inkling（2026-07-14 HF 建仓）/ Inkling Small（2026-07-27 HF 建仓）早于接入日，属存量回填范围** |

## 查漏渠道：官方 HuggingFace / GitHub 组织（**发现新发布的低成本入口**）

官方模型仓是 A 级来源（与官方博客同级），且 `createdAt` 给出候选发布日；按纪律它只用于**查漏与佐证**，正式建档仍需官方发布文 / 模型卡 / 官方仓 README 的日期互证。
`https://huggingface.co/api/models?author=<org>&limit=200&sort=createdAt&direction=-1` 一次即可取回该组织全部模型仓的创建日。

| 厂商 | HF 组织 | 备注 |
|---|---|---|
| Mistral | `mistralai` | 语音 / 端侧 / OCR 专项权重常先于博客上线（`LIDstral-Arabic`、`Voxtral-Mini-4B-Realtime-Arabic` 2026-10-08、`LIDstral-Arabic` 之外还有 `Voxtral-Mini-4B-Realtime-Arabic-WebGPU` space 与 `onnx-community` 的 ONNX 镜像——**后两者是下游社区产物，不是官方发布渠道**）。共同开发方的官方组织（如摩洛哥 `Morocco-MTNRA-Labs`）会镜像同一模型仓，可作「发布已公开」的第二处佐证 |
| 腾讯混元 | `tencent` | `Hy-Memory-*`（记忆写入模型）、`Youtu-Parsing-Omni`（文档解析）**只有模型仓+GitHub 仓，没有博客发布文**，靠这条线才不漏 |
| 阿里 Qwen | `Qwen` | 同一家族的后加速 checkpoint（如 `Qwen-Image-2.1-Turbo`）只在官方仓 README 更新日志里带日期 |
| StepFun | `stepfun-ai` | 多为已建档模型的量化版本（NVFP4 / BF16 / GGUF），量化版不另建档 |
| 微软 | `microsoft` | 窗口内新增多为研究产物模型，不是 MAI / Phi 系列发布 |
| Google | — | Gemma / Gemini 权重不挂在 `google` 组织下，此路查不到 |
| Meta | `meta-llama` | 2025-04 后无新仓；Muse 系列走 `research.meta.ai/blog`（见 Meta 行） |
| 智谱 | `zai-org` | 最新仓为 GLM-5.3 系；`z.ai/blog` 被拦截时用它判断是否真有新模型 |
| DeepSeek / Kimi | `deepseek-ai` / `moonshotai` | 发布密度低，作为兜底 |
| MiniMax | `MiniMaxAI` | 最新仓 Music-3.0 / H3，与新闻页节奏不同步 |

官方 GitHub 仓 README 的**更新日志**是可靠的官方日期证据（同一行写「YYYY.MM.DD: We released …」），比博客页更好取证：
`QwenLM/Qwen-Image-2.1`（2026.10.09 Turbo）、`Tencent-Hunyuan/Hy-Memory`、`TencentCloudADP/youtu-parsing`。

## 已知抓取障碍（别重复踩）

| 站点 | 现象 | 可用绕行 |
|---|---|---|
| `z.ai/blog` | 静态 GET 返回 nginx 404；`/blog/feed`、`/rss.xml` 均 404；无头渲染只得 152 字节挑战页。**2026-11-30 实测：这不是反爬而是路径下线**——`z.ai/` 首页与 `z.ai/models` 都能 200，博客路径整体 404 | 改走 `docs.z.ai/llms.txt` 与 `docs.z.ai/guides/llm/glm-5`（两个文档页本轮均 200，且 `llms.txt` 直接列在售型号）；辅以 `zai-org` 模型仓 + 官方 GitHub 判断有无新模型。**不要再把 z.ai/blog 记成「本轮无法巡检公告」的盲区** |
| `microsoft.ai/blog` / `microsoft.ai/models` / `microsoft.ai/news` / `microsoft.ai/*-sitemap.xml` | 403 Cloudflare 挑战页。**命中不稳定**（2026-10-25 23:19 实测同一 URL 恢复 200、321 KB 全文可取）。**2026-10-29 曾定位到「加 `-H 'accept: text/html'` 即可」，2026-10-30 逐项对照实验推翻**：决定因素是 **UA 字符串**——Windows Chrome 128 那条 UA 一律 403，macOS Chrome 141 或不设 UA 则 200 全文；Accept 头与 redirect 模式均无关。curl 静态 GET 仍全站 403 | **绕行：Node `fetch`（undici）+ macOS Chrome 141 UA 或不设 UA**，同一 URL 即 200 全文；`web_fetch`（web reader）同样可通，两路可交叉核对。`scan.mjs` 的 UA 已改，本厂商扫描通道由 inaccessible 升为 partial。另可用 `new-sitemap.xml`（38 条 news URL + lastmod）/ `model-sitemap.xml`（7 条模型落地页）做发现——**但 lastmod ≠ 发布日**，日期取文章页 JSON-LD `datePublished`。⚠️ **新闻列表页是客户端渲染，静态 HTML 只有精选条目，静态扫描会漏文章**，巡检必须靠 sitemap。`/wp-json/wp/v2/*` 仍 401 需鉴权 |
| `stepfun.ai/research` | 301 跳到白名单外主机 `platform.stepfun.ai`，扫描通道记 `inaccessible`（`redirect host outside official allowlist`） | 改走官方 `platform.stepfun.com/docs/zh/guides/models/*.md`（`.md` 变体可静态 GET，直出正文，含模型 ID、计费与明文评测数值，如 StepAudio 3 ASR 的错误率/CER）；**注意 `platform.stepfun.com/docs/sitemap.xml` 的 `lastmod` 是站点重建戳（全部模型指南条目同为一天），不能当发布日** |
| `qwen.ai/sitemap.xml` | **返回的是 SPA 的 HTML，不是 XML sitemap**（`<url>` 条目数为 0），拿它当 sitemap 解析会得到空结果 | 别在这条路上耗时间；官方 GitHub `QwenLM/Qwen-Image-2.1` 的 README 更新日志是可靠日期来源（2026-10-25 实测最新条目 `2026.10.09` Turbo），配合 `Qwen` HF 组织 |
| GitHub org API 当查漏通道 | `api.github.com/orgs/<org>/repos?sort=pushed` 一次就能取该 org 全部仓的 `created_at`/`pushed_at`，但**org 里大量是 benchmark / 研究产物而非模型发布** | 逐仓人工判别后再决定是否建档。已实测：`Tencent-Hunyuan`（OmniCapBench / DiagSafe / Prism / HYDRA / UniRL / CL-bench / ExplorationBench / Precise 都是基准或研究仓；模型发布仓为 AuK / Hy-Nomas / WeVisOne-VL / Hy-Memory，**2026-11-11 补记 `hyra-results` 也是模型发布仓**——HyPDE / HyCell / HyFF / HyInv / HyPLM-Flash 五个带权重的科学模型都在其 `AI4Science/` 子目录；同仓的 `hyqec` / `petty_dimension_five` / `yau_circle_action_conjecture` 不是模型发布）、`facebookresearch`（InteractiveWorld / AmbiGUI / Memo-Pro-Agent 均为论文或基准仓）、`zai-org` / `QwenLM`（窗口内新建仅 `BlenderWorld`，其余为工具仓） |
| `qwen.ai/blog?id=…` | 正文纯客户端渲染：无头 Chrome 不 hydrate（只见导航壳）、爬虫 UA 也只拿到 SEO 关键词 | 同一模型的规格改从官方 GitHub 仓 README + 官方模型仓取证；索引页只作发现入口 |
| `openai.com/index/<slug>` | 静态 GET 多数时候返回 Cloudflare 验证页，但**不是全部**（2026-10-25 实测 `openai.com/index/terminal-x` 静态 GET 得 365KB 全文，正文明文数值全部可机读）；`https://openai.com/news/rss.xml`（1300+ 条、带 pubDate）**不拦**，全站发现走 RSS | RSS 发现 + 逐个 slug 实取正文；**遇到 403 先换 slug 实取，不要预设整站被拦** |
| `x.ai/news`、`ai.meta.com/blog` | 静态 GET 403/不可达 | 无头 Chrome 渲染（`x.ai` 可行）；Meta 改走 `research.meta.ai/blog`（可静态 GET） |
| **OpenAI 发布文正文无评测分 ⇒ 分值在官方系统卡里**（2026-11-05 实测 `openai.com/index/introducing-images-2-6`） | 发布文剥 `<script>`/`<style>` 后可见文本仅 8,634 字符，**唯一百分比是「generates images 50% faster」（出图速度描述，非评测分）**；页面内 `vegaLiteSpec` / `vegaSpec` 计数**均为 0**（**RSC vega 载荷通道在此页不适用**），也无任何评测图表 | **查发布文末尾的 system card 外链**：`deploymentsafety.openai.com/<slug>` 与 OpenAI 官网**同属官方域名**，是可作 `source_kind: official_system_card` / `source_tier: A` 的一级证据源。系统卡 §3.2.x 的评测表是 DOM 真表格或 DOM 内嵌 `data-data` 数据集，**逐格可机读**。判定顺序：发布文正文 → 页面图表载荷 → **系统卡** |
| **OpenAI 发布文的 RSC vega-lite 通道再次可用（2026-11-14 实测 `openai.com/index/lifeval`）** | 页面**无 DOM 跑分表**（`<table>` 计数 0），但 `self.__next_f.push` 字符串按 JSON 解码后拼起来，**能找到 2 个 `vegaLiteSpec`**，各带 `data.values`（5 行 + 22 行）逐点可机读（`model` / `average_reward` / `reasoning_effort` / `tokens` / `latency` / `api_cost`）；图表由载荷在**客户端**渲染成内联 SVG，静态 HTML 里**没有对应图片文件** | **判定顺序：正文没分 → 剥 script/style 找 `vegaLiteSpec` → 配平截对象读 `data.values`。** 载荷取法：正则抓 `self.__next_f.push([1,"…"])` → `JSON.parse` 反转义 → 拼成大串 → 找 `vegaLiteSpec` 后**按大括号配平**截出对象（注意跳过字符串内的括号）。**这种是 DOM 机读口径，可记 `evidence_type:"text"` / `verified`**，与「位图图表行一律 pending」是两回事，别混用。图表的 `description` 字段常写明聚合口径（如 LifeVal：「averages attempts within each task, then averages the 169 task means equally. No WTP weighting. Percent values are reward multiplied by 100」），**读数换算必须照此执行** |
| **Google 官方博客（blog.google）的评测对照图是 WebP 位图，无任何内嵌数据载荷**（2026-11-14 实测 `blog.google/.../gemini-decisions-api/`） | 页面 `<table>` 计数 0、`vega` / `vegaLite` / `data-data` 计数**全为 0**、无 `__NEXT_DATA__`；评测对照以 `storage.googleapis.com/gweb-uniblog-publish-prod/images/*.webp` 呈现（alt 文本形如「Comparison of the Decisions API and other APIs to benchmark」），**另有 `application/json` 脚本若干但不含评测数值数据集** | **与 OpenAI 的 RSC 通道相反：blog.google 这一路只能按图行处理** —— `evidence_type:"figure"` / `status:"pending"` / `value:null` + `score_status:"not_extracted"`，**视觉转写只进 notes**，待人工读图核验后才可翻 verified。取图时**只取正文图**（带 alt 的 3 张），页脚「相关推荐」缩略图（alt 为空、URL 含 `.fill-300x300.`）不是内容图 |
| **DeepSeek 变更日志 `/updates` 的条目形态**（2026-11-14 实测） | 模型发布会给**独立标题**（如 `DeepSeek-V4.1-Flash Release`、`DeepSeek-V4-Pro Update`、`DeepSeek-V3.2`）；**只有「Date: YYYY-MM-DD」而没有独立标题的条目 = 平台/产品更新**（本轮 2026-11-13 条目正文是 “The full suite of DeepSeek application APIs is now available: web search, file input, URL reading, model safety, ASR, TTS and more.”，属应用 API 全套上线，不建档） | **判据看有没有独立标题，不要只看日期串。** 页面日期证据取 `<meta name="description" content="Date: 2026-11-13">` 与条目 `Date:` 行互证 |
| **Microsoft AI 新闻页的发布日期本轮取不到**（2026-11-14 实测） | `microsoft.ai/news/<slug>/` 的 HTML 里**没有** JSON-LD `datePublished`，正文也**没有**可解析的印刷日（`mai-cyber-1-1-flash` / `mai-image-2-7-debut` / `mai-transcribe-2` 三页均取不到）；只有 `mai-image-2-6` 那种「Updated as of October 27, 2026」的写法 | **拿不到发布日期就不建档**（`release_date` 不得拿抓取日冒充）。本轮这几条因此全部落「跳过清单」，等官方补上日期证据或从其它官方通道（模型卡 PDF / 通稿）取到日期再补 |
| **系统卡里的表有三种形态，取数方式不同**（2026-11-05 实测 `deploymentsafety.openai.com/chatgpt-images-2-6`） | ① **DOM 真表格**（`<table>`）：Table 1 / Table 2，6 行 / 42 行，逐格正则解析；② **图表组件但数值内嵌 DOM `data-data` 属性**（Table 3，`modelNames` / `datasets[].modelScores`），HTML 转义用 `&#34;` 而非 JSON 转义——**这类不是位图，可逐格核对，按 DOM 机读记 verified**；③ 真位图（需人工读图） | 解析 `data-data` 时先做 `&#34;` → `"` 再 `JSON.parse`。⚠️ **带脚注上标的类别标签**（`Other (e.g., religious and public figures) 2`、`Overall 1`）与**带星号的数值**（`75.04%*` / `22.81%*` / `12.70%*` / `87.30%*` / `76.49%*`）——按 `^\d+\.\d+%$` 过滤会**静默丢掉 4 行数据**，必须允许尾部 `*`；类别名取**页面原文**（含 `e.g.`），别自造标签 |
| **RSS `pubDate` 的星期前缀**（2026-11-05 实测 `openai.com/news/rss.xml`） | RFC-822 形式是 `Wed, 04 Nov 2026 00:00:00 GMT`——**先剥掉星期前缀再解析** | 只按 ISO 或「日-月-年」解析会把整条 RSS 的窗口内条目**全部静默丢掉**（本次首次解析窗口内条目数为 0，修正后为 62）。**自检：打印窗口内条目数，为 0 而 RSS 有上千条 ⇒ 日期解析错了，不是真没新发布** |
| **上一轮漏检的复盘：RSS 窗口内条目必须逐条列出标题**（2026-11-05 实测） | 第五十批窗口已覆盖 2026-11-04，却漏掉当天发布的《Introducing Images 2.6》——报告里「11-04 的 6 条」只给了**数量**没给标题，漏了整条而报告仍显示「确无新发布」 | 逐条实取时**打印窗口内每条的标题**，再逐条判读；不能只统计数量、也不能凭记忆复述上一轮结论 |
| **`scan.mjs` 标题分类器把模型发布误判为 product**（2026-11-05 实测） | `classifyTitle` 对标题含 "Product" 的页面判为 `product` 并自动写 `exclusion_reason`（"产品/工具/平台/方案更新，非独立模型发布"）。但 `Introducing Images 2.6` 页虽标「Product Release」，**明确发布了两个新 API 模型 id**（`gpt-image-2.6-sunburst` / `gpt-image-2.6-flare`，官方 API 定价页逐行列价） | **分类结果不可单独作为排除依据**：回看页面是否给出新的模型 id 与定价。若是模型发布，**改判 `classification`（如 `vertical`）、清 `exclusion_reason`、补 `release_id` / `official_source_verified` / `archive_status` / `archive_path` / `evidence_status` / `release_date`** 再入库 |
| **`docs.x.ai` TLS 层不可达**（2026-11-05 实测） | 不是 403 反爬，而是**连接层失败**：Node `fetch` 报 `fetch failed`、curl 报 `SSL_ERROR_SYSCALL` | 改走 `x.ai/news/<slug>` 直取（文章页 200，JSON-LD `datePublished` 即发布日），按已知 slug 做 sanity check 后再信 404；`x.ai/news/` 索引仍 403（Cloudflare） |
| `hy.tencent.com` / `hunyuan.tencent.com` | SPA，只出骨架屏；页面里的 `2026/10/16`、`2026/11/6` 是**站点 build-time**，不是发布日 | **2026-11-10 实测（绕行成功）**：正文走官方接口 `POST https://api.hunyuan.tencent.com/api/blog/publicList`（`{"pageNum":1,"pageSize":30}`，注意带 `origin: https://hunyuan.tencent.com` 与 `accept-language: zh` 头）取列表数字 id → `POST .../api/blog/publicDetail`（`{"id":<数字 id>}`）取 `data.detail.content` 官方 markdown 正文；**detail 接口只认数字 id，slug 会 404 / 报后台错误**。另 `www.tencent.com/zh-cn/tencent-launches-<slug>`（官方通稿，200 全文）与 `cloud.tencent.com/developer/techpedia/<id>`（腾讯云官方规格页，200 全文）是稳定的日期与规格佐证通道。**别因为「SPA 出骨架屏」就判定该厂商发布文不可取**——那正是漏掉 Hy4（2026-11-04）的原因 |
| **腾讯 AI4Science 线：`hyra-results` 仓根 README 的「## News」节是唯一权威发布台账（2026-11-29 实测：HyEEG 连续多批漏检）** | 该仓的 News 节逐条带日期（`- **2026-11-20**: HyEEG, a three-scale family of EEG foundation models, released with weights and code.`），是 AI4Science 线模型发布日的一级证据；**但该仓创建于 2026-11-02 之前**，按「组织仓按 created/pushed 排序」或「只看前 N 个仓」都排不进去 | **每轮必须直读** `https://raw.githubusercontent.com/Tencent-Hunyuan/hyra-results/main/README.md` 的「## News」节——**不能只用 `api.github.com/orgs/Tencent-Hunyuan/repos?sort=pushed` 或 HF `tencent` 组织 API 当腾讯的巡检通道**。2026-11-29 实测：HyEEG（2026-11-20）因这两条通道同时看不到而**连续多轮漏检**（第八十、八十一批的腾讯巡检只做了组织仓排序 + HF 组织 API）；直读 News 节后一次命中。同节还含 HyProver（2026-11-26，**agent 工作流、无权重、无基准表 → 非模型发布**）等条目需逐条判定。News 里的条目日期是**发布日**（权重与代码「released with weights and code」的当天），而 GitHub Release 的 `published_at` 可能更晚（HyEEG：News 2026-11-20 / Release 2026-11-28）→ **以 News 台账日期为准**，与 HyPDE 先例一致 |
| `blog.google` 的三条 RSS（`/rss/`、`/innovation-and-ai/technology/ai/rss/`） | **只暴露最近 20 条**；`?start=20/40/60` 不分页（返回与首屏完全相同的 20 条，文件字节数一致） | Google 的完整时间线靠 `deepmind.google/blog/rss.xml`（100 条，可回溯 3 个月）+ `blog.google/rss/` 定点补；**别把 Google 博客 RSS 当作全量窗口**——单靠它扫窗口会静默漏掉 20 条之前的发布 |
| `openai.com/index/<slug>` 的内嵌 Vega 图表 | 渲染后 SVG 的 `aria-label` **只覆盖部分 mark**（2026-10-22 在 GPT‑Rosalind 页实测：20 个数据 mark 只暴露 15 个，其余 5 个无障碍文本缺失） | 以 RSC payload 的 `vegaLiteSpec.data.values` 为全集来源（`self.__next_f.push` 里解析），SVG 无障碍文本只作交叉校验；缺值时不要用柱体几何反推 |
| **「正文只印相对结论」⇒「页面没有绝对分」（误判）** | 发布页的散文常只印相对结论（比竞品高几个百分点、接近某模型），**但同一页的内嵌 vega 图表里逐「模型 × 推理档位」写着绝对数值**。2026-10-29 实测 `openai.com/index/introducing-gpt-6-1-terra/`：正文对 Agents' Last Exam / MMMU-Pro / OSWorld 2.1 / Terminal-Bench-Science 四项只印相对结论，上一批据此记成 `not_extracted`；解析 RSC payload 后拿到全部绝对分（57.6% / 85.5% / 66.7% / 58.3%），且**与同页散文逐条交叉校验一致**（差值恰 15.0 个百分点、恰 5.0 个百分点） | **判定顺序：散文给不出绝对分时，下一步是翻 RSC payload 的图表数据集，不是直接记 not_extracted。** 解析法：把 `self.__next_f.push([1,"…"])` 里的字符串按 JSON 解码后拼起来，再按大括号配平截出 `vegaLiteSpec` 对象读 `data.values`。**这些数据在归档的 `page.html` 里就有**——不必重抓页面，从归档复核即可。补录时按「每 benchmark 行 = 一条 evidence」只取**一个**推理档位（正文点名或引用的档位；正文未点名的取最高档并在 `protocol.reasoning_effort` 标注），五个档位的完整数值写进归档 `index.md`，竞品同档数值进 `notes` |
| **「页面有图表」⇒「正文无明文数值」（误判）** | 厂商发布文常把**图表图片与正文散文明文**混在同一页：图表给全貌与竞品对比，散文给自家模型的几个关键绝对分值。2026-10-26 实测 `mistral.ai/news/mistral-large-4/` 一页之内既有 2400×1582 的 WebP 大图，正文又明文印着 9 个绝对分值 | **判定顺序固定为：先剥 `<script>`/`<style>` → 在可见文本里正则找「数字 + %」→ 逐句读上下文确认这个数字属于哪个评测 → 再看是否另有图表。** 只有「可见文本里确实没有数值」才可判为纯图表。**第二十二批因此把 Mistral Large 4 建成 0 条 evidence 的 pending 档，直到第三十七批重扫才发现**——存量档位里 `benchmark_evidence: []` 且 release 级 `status:"pending"` 的条目应优先回看 |
| `mistral.ai/news/*` 的 `dateModified` 字段 | **是全站重新生成的时间戳，不是该文的编辑时间**——2026-10-23 实测 `mistral-saba`、`mixtral-8x22b`、`codestral`、`mistral-3`、`le-chat-mistral` 五个页面的 `dateModified` 全是 `2026-10-08T13:46:xx`（相差数秒） | **不可当发布日或编辑日证据**；要日期只认 `datePublished`、RSS `pubDate`、正文印刷日或官方仓创建日。特别提醒：Mistral Saba 是 2025-02-17 的老模型，`dateModified=2026-10-08` 极易被误读成「阿拉伯语模型发布日」 |
| **RSS `pubDate` 的 RFC-822 格式（`Mon, 26 Oct 2026 22:00:00 GMT`）** | 日期是「日-月-年」，不是 ISO 的「年-月-日」。只认 `YYYY-MM-DD` 的解析器会**把整条 RSS 的窗口内条目全部静默丢掉**——2026-10-26 实测 `openai.com/news/rss.xml` 的最新条目正是 `Mon, 26 Oct 2026 22:00:00 GMT`，若按 ISO 解析，GPT-6.1 Terra 这类窗口内新发布会整批漏检 | 解析 `pubDate` / `published` / `updated` 时**必须同时支持三种形状**：① `YYYY-MM-DD`（ISO）② RFC-822 `26 Oct 2026`（日-月-年）③ `October 26, 2026` / `Oct. 26, 2026`（月-日-年）。先统一归一化成 `YYYY-MM-DD` 再做窗口比较。**自检手段**：解析后必须打印「窗口内条目数」，若为 0 而 RSS 有上千条，说明日期解析错了而不是真没新发布 |
| `docs.x.ai/docs/release-notes` 里的 `October 15, 2026` | 该页底部有 `Last updated: October 15, 2026`——这是**文档站整页的更新时间戳**，不是任何一条发布的日期 | 该页的发布条目按标题分组（`October 14` / `October 2` / `September 25` 等月份-日 形式），**只认分组标题**，页脚 `Last updated` 一律忽略 |
| **页面内嵌数据载荷自带 `mock` / `simulated` 标记（误判风险）** | 厂商把评测数据做成前端 widget 时，**数据载荷里可能内嵌「这个值是模拟/占位」的自述标记，而页面正文与可见文案完全不暴露**。2026-10-30 实测 `particle.ai/blog/introducing-particle-1`：载荷顶层 `status: "draft_with_mock_values"`、`costBasis: "cohort_dependent"`，数据点的 `meanAssistantTokensSource` / `accuracySource` 标 `user-supplied-simulated`、`costSource` 标 `user-supplied`，DeepSWE 1.1 的 `medianTokenReductionSource` 标 `mock`；而全文检索 `simulat` / `mock` / `estimate` / `draft` **均无命中**（读者看不到任何提示） | **取值前先判标记再决定建不建行**：① 逐字段看 `*Source` 后缀，被标 `mock` 的字段**不建行、不转录数值**（本例：页面根本不展示的中位 token 降幅）；② 被标 `simulated` 的字段若**页面确实展示**，判据是「展示值与同页散文声明是否逐条吻合」——本例成本/通过率/token 三项与散文的区间声明（28.4%–52.2% 少 token、34.4%–51.6% 少成本）**精确复算吻合**，据此按 DOM 机读口径录入；③ 无论判读结论如何，**把标记原文抄进 notes**，让复核者能看到原样标记，不做改写、不做推测性解释。⚠️ 这条与 OpenAI 的 RSC vega 载荷不同——那里载荷就是对外发布的数据集、无任何保留标记，别把两者的处置混用 |
| **Anthropic `/news` 列表页顶部的日期是「页面级徽标」，不是文章日期**（2026-11-14 实测） | 列表页可见文本开头是 `Latest news November 14, 2026 Announcements Nov 9, 2026 Introducing Claude Fable 5.2 and Claude Mythos 5.2 …`——**`November 14, 2026` 后面跟的是分类词（Announcements）而不是标题**，它属于首屏精选卡片的页面级日期徽标；真正文章的日期是 `Nov 9, 2026`。若用「日期 + 后面最近的文字当标题」的正则配对，会凭空造出一条「11-14 的新发布」 | **必须按 `<a href="/news/...">` 锚点取真实标题**（锚点文本才是标题），日期按「日期 → 其后第一个**非分类词**的标题」配对；日期证据仍以单模型页的 `Released` 行与 API snapshot id 互证。同一批已入库条目可反查：`anthropic/claude-fable-5-2.json` 已是 Fable 5.2 / Mythos 5.2 的档案 |
| **OpenAI 部分发布页的评测图表是 `data-dotcom-chart` 客户端渲染，静态 HTML 里只有空容器**（2026-11-14 实测 `openai.com/index/introducing-gpt-live-1-in-the-api/`） | 评测图表在静态 HTML 中只留下 `<div id="gpt-live-card-1" style="height:400px"></div>` 这类**空容器**，页面里 `vegaLiteSpec` / `vegaSpec` / `"values"` 数据数组**计数全为 0**——**RSC vega 通道在此页不适用**（与上一条 `openai.com/index/lifeval` 可用形成对照） | **逐页判定通道，别按厂商一刀切**：先数 `vegaLiteSpec`/`vegaSpec`，再找 `<div id="...-card-N">` 空容器。两者皆无 ⇒ 该页绝对分值**不可机读**，只能记 `evidence_type:"figure"` / `status:"pending"` / `value:null` / `score_status:"not_extracted"`，视觉转写进 notes 交人工读图。正文里的**排名型明文**（如「ranks #1 on Tau3」）与**相对增量**（如「+30 percentage points over GPT‑Realtime‑2.1」）仍可分别记 `verified`（unit 用 `rank`）与**不可当取值**（差值不是绝对分） |
| **MiniMax 官方博客的基准图 CDN 整体不可取**（2026-11-14 实测 `minimax.io/blog/minimax-m21`） | 发布页正文是 SSR 输出、**明文数值可直接机读**（VIBE average score 88.6）；但承载其余基准数值的 **7 张 `filecdn.minimax.chat/public/*.png` 全部 404**——直连 CDN 404，改走站点图片代理 `https://www.minimax.io/_next/image?url=<encoded>&w=1920&q=75` 与 `&w=3840&q=90` **两种路由同样 404** | **三条路由都试过仍 404 ⇒ 该批基准图本轮不可归档、不可视觉转写**，相关 evidence 行一律 `pending` + `not_extracted`，不从二手转写取数；正文只点名、无法确定基准名称的对比（"core software engineering leaderboards" 等）**不建无名行**，只在批次报告的跳过清单里记录。MiniMax 的**官方 Hugging Face 数据集**（如 `MiniMaxAI/VIBE`：200 题、五子集各 40 题、MIT）是同批发布的一级来源，可用来核对题集口径并支撑新建 benchmark 实体 |


| **本机无头 Chrome**（`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --dump-dom`） | 2026-10-24 实测**完全不出内容**：`--dump-dom` 对 `https://example.com` 都返回 0 字节（`--headless=old`、`--user-data-dir`、`--virtual-time-budget` 三种组合全试过），`perl -e 'alarm N; exec @ARGV'` 强杀后 stdout 仍是空 | 别把时间耗在调无头 Chrome 参数上。改用「静态 GET + 站点自带通道」：sitemap.xml / RSS / 官方文档模型总表 / HF 官方组织 API / GitHub org API——本轮 12 家厂商的巡检全部靠这些静态通道完成 |
| **内置浏览器（`mcp_browser`）读页面** | `open_tab` 正常（能拿到标题与 URL），但 `query`（kind=text / dom / selector）与 `screenshot` 在重页面上**每次都撞满 275s 超时**（x.ai/news、seed.bytedance.com/en/blog/、x.ai/sitemap.xml 全如此）；`inspect` 在 x.ai/news 上 4s 返回但只有 1 个元素（页面没 hydrate） | 浏览器只适合「确认页面存在」，**不适合当取数通道**。取数走静态 HTTP 通道；浏览器单次调用超时要按 275s 预算规划，一轮别超过 2 次 |

> 「上一轮跑批遗留未收口」的判定：开工前若发现**当前本地分支**是某个已合并的 `model-release-daily-*`，且存在**更新的远端 `model-release-daily-*` 带 OPEN PR**，说明上一轮在「开 PR」与「合并」之间断了。不要重跑那一批，也不要当残留清理——先把那个 OPEN PR 合并并确认其 CI 为绿，再从 `origin/main` 开本轮新分支。**完整的 A/B/C 三情况分流与分支策略见 `SKILL.md` Step 0**（那里是正式规则，本条只是判据提示）。

## 图表数值取数：先分清「DOM 可机读」与「只在位图里」

发布页的评测图表有三类，取数方式完全不同，取数前先判类型：

1. **DOM 机读图表**（可逐行核对）：图表组件把每个数据点写成结构化属性，静态抓 HTML 即可取全。
   - Mistral：`data-chart-canvas` → `<g class="chart-mark-group" data-series=… data-category=… data-value=… data-display=…>`
   - xAI：渲染后扫 SVG `<text>`（图表值以无障碍文本内嵌）
   - OpenAI：RSC payload（`self.__next_f.push`）里解析 `vegaSpec` / `vegaLiteSpec` 的 `data.values`，以 `labelValue` 为准（**注意：渲染后 SVG 的 `aria-label` 可能只暴露部分 mark，取全集要回 payload**，见「已知抓取障碍」表）
   这类与本账本既有 `xai/grok-4-6`（locator 记「Also rendered as bar chart; the DOM contains the numeric values」）、`openai/gpt-5-6` 的处理口径一致：DOM 数值可逐行核对，同时在 `locator.figure` 注明「以图渲染但 DOM 内含数值」。
2. **位图图表**（数值只存在于像素）：`img` / 背景图，需人工读图。视觉转写只进 `notes`，数值留 `null` + `score_status:"not_extracted"`。
3. **真表格**：Markdown / DOM `<table>`，逐行转录。

判据是「数值是否已写成可机读的 DOM 结构」，不是「长不长得像图」——柱状图、散点图、雷达图都可能是第 1 类。
**注意**：README「抽取口径」一节现写的是「图片/图表行必须 pending」，字面上可被读成「凡图表一律 pending」；近三批对 DOM 机读图表（xAI SVG 文本、OpenAI vega、Mistral data-value）均按「DOM 明文」记 `verified`。口径措辞是否要收敛，属账本口径变更，需人工裁定后再改，本技能不擅改。

## 官方模型仓 README 原文可直接取（markdown 表格 = 真表格，逐格可机读）

Hugging Face 官方模型仓的 README **原文**可以绕过 SPA 直接取，优先级高于爬仓页 HTML：

- 原文：`https://huggingface.co/<org>/<repo>/raw/main/README.md`（2026-10-26 实测 `tencent/Hy-SimulMT-30B-A3B` 直出 23 KB markdown）
- 仓内图片：`https://huggingface.co/<org>/<repo>/resolve/main/assets/<file>`（同仓 `assets/` 下的评测图可直接归档）

拿到 markdown 后有三条通用价值：

1. **表格是真表格**（第 3 类，见上节）：`| API / Model | FLEURS | CoVoST2 | ACL6060 | RealSI-Sentence |` 这类多列对比表逐格可机读转录，**按「取自家模型列、竞品列进 notes」建行**，不需要读图。
2. **发布日优先取仓内 News 节的印刷日**，而不是仓 `createdAt`：`tencent/Hy-SimulMT-30B-A3B` 的 HF `createdAt` 是 2026-10-22（权重与代码先落地），但模型卡 News 节写明「**2026.10.26 | Release**: …」，发布日取 **2026-10-26**；两者相差 4 天，`createdAt` 只能当「权重上线日」的旁证。
3. **厂商加粗规则要读懂**：模型卡常见「自家整行加粗 + 各列最高分另加粗」的双重加粗。2026-10-26 实测 `tencent/Hy-SimulMT-30B-A3B` 的表注写明「The entire Hy-SimulMT row is bolded to highlight our model; other bolded values indicate the highest score in the corresponding column」——所以**自家行加粗 ≠ 自家每列都最高**（该表 CoVoST2 一列最高是 Qwen3.8-LiveTranslate 82.1，Hy-SimulMT 只有 75.5）。读表时必须逐列看哪个数被单独加粗。

## GitHub raw README 与官方技术报告 PDF：两条常被误判为「无数值」的通道（2026-11-11 实测）

**通道 A：官方 GitHub 仓的 raw README**——`https://raw.githubusercontent.com/<org>/<repo>/main/<path>/README.md` 直出原文 markdown，绕开 GitHub 页面壳。仓根 README 的「## News」小节是**带日期的发布台账**（每条 `- **YYYY-MM-DD**: …released with weights and code.`），子目录 README 的「## Recorded result」节常是**多列 Markdown 真表格**。这类表的取数纪律与 Hugging Face README 完全一致（见上节第 1–3 条）：逐格机读转录、按「取自家列、竞品列进 notes」建行、读懂加粗规则。2026-11-11 实测 `Tencent-Hunyuan/hyra-results` 的 5 个模型 README 全部命中：HyPDE 是 13 数据集 × 3 读法的 VRMSE 表（每格 `HyPDE / Walrus（比值）`）、HyFF 是 5 档 × 力/能误差 + 速度表、HyCell 是 scIB 主表 + 微调标注表、HyPLM-Flash 首段与「Precision」吞吐表、HyInv 首段与加速推理段落。

**通道 B：官方技术报告 PDF——先判「有无文本层」，别凭一次抽取失败下结论**。上一批据「PDF 无文本层」把 HyInv / HyPLM-Flash 的分数全部降级为 pending，**该结论是错的**：两份 PDF 都有完整文本层（字体 + ToUnicode 齐全），Table 1 / Table 2 / Table 3 都是可逐格核对的文本表。

判定「文本层在不在」要用**内容流文本操作符**，而不是「某个抽取命令返回空」：

```bash
node -e "
const fs=require('fs'),zlib=require('zlib');
const buf=fs.readFileSync('report.pdf');
let idx=0;
while(true){
  const i=buf.indexOf('stream',idx); if(i<0)break;
  let j=i+6; if(buf[j]===13)j++; if(buf[j]===10)j++;
  const e=buf.indexOf('endstream',j); if(e<0)break;
  try{ const s=zlib.inflateSync(buf.slice(j,e)).toString('latin1');
       if(/T[jJ]/.test(s)) console.log((s.match(/\((?:[^()\\\\]|\\\\.){6,}\)/g)||[]).slice(0,20).join(' '));
  }catch{}
  idx=e+9;
}"
```

- 打印出成串可读文字 ⇒ **有文本层**，表内数值可逐格转录并记 `verified`（`source_kind: official_technical_report`，`locator.page` 写页码）。
- 只打印出极少或全是乱码 ⇒ 可能真是位图（`/Subtype /Image` 计数高 + 无字体），此时才按 §12.5 走 pending + `not_extracted`，**视觉转写只进 notes**。
- ⚠️ 本机**没有 `pdftotext` / `pdfinfo` / `mutool` / `qpdf`**（`which` 全空），用某条抽取命令失败就断言「无文本层」会误判；PDF 阅读工具（`read` 工具的 `pages` 参数）能给出干净文本，可与内容流抽取交叉互证。
- ⚠️ 内容流抽取会**丢连字字符**（`fi` / `ff` / `fl` 连字变成空缺，如 `Technical` → `echnical`），逐格转录时用阅读工具的输出来核对，不要直接复制丢字的串。

## 客户案例页（customer story）也可能带明文评测数值



厂商官网的「客户案例 / 合作故事」栏目有时会披露**已建档模型**在客户自建评测上的明文数值（如 OpenAI 官网 2026-10-20 的 Terminal X 案例页给出 GPT-6.1 Sol 与资深人类评审一致率 88.6%）。这类页面**不是模型发布文**，因此：

- **不新建 release 条目**（模型发布日期与规格仍以发布文为准），只作为该发布的一条 **evidence** 来源，追加到既有 release 的 `benchmark_evidence[]`，并在 `revisions[]` 记一笔「仅追加、未改既有行」。
- **归因口径**：评测由客户自建自报 → `attribution_type: third_party_reported`（不是 `vendor_reported`），`source_tier: "A"`（页面本身在厂商官方域名）。
- **只有绝对分值才单独建行**；页面只给相对差值（如「较次优模型 +25%」「成本 −30%」）时，不建行，写进该行 `notes`。
- **自定义 Agentic 脚手架必须结构化**：`protocol.harness` 写清客户评测器（如 `Terminal X Eval Agent`），`protocol.run_count` 写评分样本量，`protocol.judge` 写评分器与对照（资深人类评审），`comparison_scope` 统一 `only_same_protocol`，并在 notes 交代与官方标准单轮基线的差距。
- **页面若带私有准则/私有样本**，必须在 notes 与 benchmark 实体 `limitations` 里写明「外部无法复跑、跨机构不可比」。

> 口径归属提醒：以上是「本批按此口径记录」的既成事实，不构成对 `data/model-releases/official/README.md`「抽取口径」一节的修改。**是否把客户案例页纳入常规抽取口径，属账本口径变更，需人工裁定**；下批若遇到同类页面，按本节保持一致，或先报请裁定。

## 旁证与交叉核对（仅作线索，日期与数值一律以官方页为准）

- **OpenRouter**：`https://openrouter.ai/api/v1/models` 各模型 `created` 时间戳——上架日常≈发布日（可差 1-2 天，权重先行或 API 先行时以官方页为准）；也是"这家最近发过什么"的查漏清单。
- **HuggingFace org createdAt**：权重先行于 blog 1-2 天很常见；单独不作为发布日，与官方页互证。
  - **例外（账本既有先例）**：当该模型**没有任何其它官方发布渠道**（无博客 / 无 RSS / 无 changelog / 无论文 / 无 GitHub 仓 / 未进 API 文档）时，官方模型仓的创建日就是「权重与官方模型卡上线日」，可作发布日——先例 `zai-org/GLM-OCR`（第三十批，以权重与模型卡上线日 2026-01-30 为发布日）、`mistralai/LIDstral-Arabic` 与 `mistralai/Voxtral-Mini-4B-Realtime-Arabic`（第三十二批，2026-10-08，两个仓相隔 61 秒属同批发布，并由共同开发方官方 org 在次日镜像佐证）。**用此路径时必须在 notes 写清「已逐一核过哪些渠道均无公告」，别让读者误以为有发布文。**
- **官方 sitemap / RSS**：openai、mistral（RSS pubDate）可作日期一级证据。
- **聚合站**（Artificial Analysis、 Various leaderboards）：**只用来发现线索**。其榜单值若被厂商原页转载，按 `third_party_reported` 记录；聚合站自身的数字不入账。

## 新厂商接入（发现未注册厂商的正式发布时）

1. `data/vendors.json` 注册：kebab-case `id`、`name`、`display_name`、`region`（CN|GLOBAL）、`coverage_tier: 2`、`active: true`。
2. `scripts/fetch-logos.mjs` 的 `DOMAINS` 表加该厂商候选官方域名（1-3 个，按优先级）。
3. 运行 `node scripts/fetch-logos.mjs`（全量重抓，输出到 `assets/logos/`），确认新厂商文件生成且为彩色品牌标。
   - ⚠️ **该脚本是全量重抓，会污染其余厂商的已跟踪 logo**：2026-10-30 实测加一个 `particle` 域就改写了 9 个已跟踪文件（anthropic/deepseek/doubao/google/kimi/microsoft/openai/qwen/stepfun/xai 的 favicon 都变了），并把 `meta.jpg`→`meta.png`、`glm.png`→`glm.svg`、`tencent.png`→`tencent.svg`、`xiaomi.svg`→`xiaomi.png` 改成了**别的扩展名**（旧文件不会被删，于是仓库里同时存在两套）。**处置**：`git checkout -- assets/logos/` 还原全部已跟踪文件，把新生成的、非目标厂商的文件用可恢复方式清掉，**最终只新增目标厂商那一个 logo 文件**。不要把 16 家 logo 的重新抓取结果一起提交——那不是本次改动的范围。
   - 抓下来的 icon 要**确认是真彩色**：2026-10-30 实测 `particle.ai` 的 512×512 Webclip 是真彩色品牌标（解码后 45 个量化色块中 31 个有色相差异，橙/粉/黄/绿/蓝）；单色字形或字母占位一律不合格（见下方图标铁律）。
4. `scripts/vendor-logos.mjs` 的 `LOGO_EXT` 登记实际扩展名（png/jpg）——不登记则站点徽章退化为字母点。
5. 本表 Tier 2 加一行渠道说明。
6. 新厂商接入**必须同步 `data/model-coverage.json` 的 `vendors[]`**（`vendor_id` + `allowed_hosts` + `entries[]`）——`scan.mjs` 遍历的是覆盖文件里的 `vendors[]`，不是 `data/vendors.json`；只改注册表会导致 `validate-data.mjs` 报「<vendor>: 需要唯一的覆盖入口记录」。

图标铁律：**必须真实厂商彩色 logo，禁止字母占位**——这是用户明确红线（GLM/stepfun/阿里曾因字母替换被打回）。

## 官方来源 URL 存活巡检：账本链接会烂，巡检要分清「死链」与「反爬」（2026-11-30 实测）

官方发布文会改版、会合并家族页、会撤下 PDF，**账本里的 `primary_sources[].url` 会随之失效**，读者点「官方来源」就撞 404。本轮对全库 **389 个 `primary_sources` URL** 做了一次存活巡检（Node `fetch` + macOS Chrome 141 UA，并发 10，逐个 GET），18 条异常里**只有 6 条是真死链**。

### 一、必须先把「异常」分成三类，别把反爬当死链去修

| 症状 | 真实含义 | 处置 |
|---|---|---|
| `400`（`ai.meta.com/blog/*`）、`403`（`x.ai/blog/*`） | Cloudflare 挑战页 / 反爬，页面活着 | **不改链接**，在批次报告里记「该入口需渲染或换通道」 |
| `429`（GitHub PDF 链接） | 限流 | 不改，重取即可 |
| `ERR fetch failed`（HF 模型页） | 本机代理抖动（HF 全站此前不可达的那轮也会这样） | 不改，隔轮复测 |
| `404` + **同厂商其它官方路径能定位到同一篇文** | 真死链 | 走下面的勘误流程 |

### 二、真死链的勘误流程（只换链接，不动数值）

1. 先确认**同一篇文**的新地址：优先用厂商自带的 `sitemap.xml` / RSS / 同名 deepmind 文章 301 落点，不要凭 slug 猜。
2. 抓新页确认**账本 `locator` 引用的章节与数值仍在**（逐条核对，不改一个数）。
3. 改 `primary_sources[].url` **和** 该 release 内所有引用同一 URL 的 `benchmark_evidence[].source_url`。
4. 在该 release 的 `revisions[]` 追加 `{date, field, from, to, reason}`，写清「旧地址 → 新地址 + 复核结论」。
5. **行级 `last_verified_at` 只在确实复核到数值时才推进**；只换链接、数值已不在 live 页的，**保持原值**并在 `notes` 注明「数值以 `models/` 归档为准」。
6. ⚠️ **改 URL 会牵动 reconcile 的 slug 回填**：`reconcile-coverage.mjs` 对**没有 `release_id`** 的候选会用 URL 末段 slug 反查 release（`slugOf(official_urls[0])` 命中该 release 的 `primary_sources` 末段即唯一命中 → 自动挂上去并**清掉 `exclusion_reason`**）。本轮实测：`mai-voice-2-1` 档把落地页改指现行家族页 `https://microsoft.ai/models/mai-voice-2/` 后，其末段 slug「mai-voice-2」与**另一型号（MAI Voice 2 基础版）的两条候选**同 slug → 那两条候选被误挂成 2.1、「尚未建档 + 待历史审计」的缺口信号消失（候选数从 764 掉到 763）。
   - **处置**：把「其实是另一个型号」的候选加 `release_match: "manual"`（reconcile 遇 manual 直接 `continue`，不再自动覆写 `release_id` / `exclusion_reason`），并在 `note` 里写清「为什么必须人工判定」；改完**必须核对候选总数与缺口信号都还在**，再跑 `reconcile-coverage.mjs` 验幂等。
   - **反向提醒**：候选 `official_urls[0]` 是「发现渠道」记录，改它同样会触发上述 slug 回填；**同一 URL 不得同时出现在两条候选上**（`tests/release-ingest.test.mjs` 断言「同一模型不得因噪声参数重复入账」），否则要么合并、要么换链接。

### 三、改版会让「官方文 → 数值」的定位失效（两种形态，处置不同）

- **数值被官方撤下**：`Gemini 3.8 Flash` 的官方文改版后**不再展示** Terminal-Bench 2.1 90.8% / SWE-Bench Pro 61.6% / SWE-Atlas 51.9%（2026-11-30 实取确认页面已无这三个数）→ 数值依据改为本地归档 `models/2026-09-02-gemini-3-8-flash/`，`locator` 保留原小节名以便对账，**不推进行级核验日期**。
- **小节改名、数值仍在**：`Gemini 3.8 Live` 把「Evaluations」小节并入「Experience more fluid, intelligent conversations」正文，四个读数（82.6 / 68.6% / 35.1% / 97.7%）逐条复核未变 → 链接与 `locator.heading` 一起更新，行级 `last_verified_at` 推进到实核日。

### 四、本轮实测到的三条新通道

- `platform.claude.com/docs/en/models/overview.md`：**`.md` 变体直出模型总表**（19 KB，比同页 HTML 的 684 KB 轻得多），`Latest models` / `All models` 两张表列出在售型号（含 Mythos / Fable 同源双列）；**判断「Anthropic 有没有新型号」用这份 md，不要去抠 HTML 的 RSC 载荷**。
- `docs.z.ai/llms.txt` + `docs.z.ai/guides/llm/glm-5`：**z.ai/blog 下线后的智谱替代通道**（见上文 glm 行）。
- `deepmind.google/blog/rss.xml`：**gzip 压缩**，curl 不加 `--compressed` 会拿到乱码（Node `fetch` 自动解压）；本轮实测 100 条、可回溯 3 个月，是 Google 系（Gemini / Genie / AlphaGenome / Robotics）的巡检主干——`blog.google/rss/` 只覆盖博客，**漏掉 deepmind.google 的独立发布文**。

### 五、HF 通道可达性每轮必须实测，不要沿用上一轮结论

上一轮 `huggingface.co` 被本机 DNS 解析到 **31.13.76.99**（Meta 网段，非 HF 真实地址），7 个官方组织仓 API 全挂；**同一台机器本轮解析到 198.18.1.38**（代理 TUN），`tencent`/`Qwen`/`zai-org`/`moonshotai`/`stepfun-ai`/`mistralai`/`thinkingmachines` 全部 200。→ **每轮先探一次 DNS + 一个 API，再决定「HF 查漏通道」是否可用**；本轮 HF 通道给出的 67 个窗口内新仓里，只有 2 个是未建档候选（`tencent/Hy-Embodied-Apexio-1.0` = 仅含 `.gitattributes` 的空壳仓；`tencent/TiMiHOKGameTranslator` = 翻译工具链 + 评测集工程），**其余全是已建档模型或量化版本**。

### 六、HF / GitHub 上「看着像模型仓」的仓，多半不是新模型发布

判据（按顺序过）：① 仓里有没有权重或模型卡正文（`/raw/main/README.md` 直出，**404 = 空壳仓**）；② 是不是**已建档模型**的量化版本（`-GPTQ` / `-GGUF` / `-AWQ` / `-FP8` / `-NVFP4` / `-MLX` / `-PE` 后缀）；③ 是不是**工具链 / 框架 / 基准仓 / 插件仓**（翻译工具链、RL 框架、benchmark 仓、coding agent 插件）；④ 才是真正的独立模型发布。**GitHub 仓的 `pushed_at` 不是发布日**——`Tencent-Hunyuan/HY-Motion-1.0` 本轮仍在推送（2026-11-13），但仓创建于 2025-12-29、技术报告是 arXiv 2512.23464（2025-12），属**存量模型**，不越窗建档。

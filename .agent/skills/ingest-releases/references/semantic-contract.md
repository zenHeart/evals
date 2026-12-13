# 语义与消费者合同

本文件是 `ingest-releases` 的记录语义约束。字段形状以 `scripts/validate-data.mjs` 与 `references/release-schema.md` 为准；本文件规定同一记录在页面、筛选、计数和发布时必须保持的含义。

## 1. Evidence 角色

| 角色 | 判定 | 允许的公开呈现 |
|---|---|---|
| `performance` | `status=verified`、`score_status=reported`、有限数值 | 成绩芯片、账本、聚合、筛选 |
| `pending` | `status=pending`、`score_status=not_extracted`、`value=null` | 灰色“图表待核”芯片；不参与聚合/筛选 |
| `mention` | `status=verified`、`score_status=not_extracted`、`value=null`，正文只有定性结论 | 灰色“未披露”芯片；不参与聚合/筛选 |
| `context` | `score_status=not_reported`，或明确 `include_in_performance:false` | 只进入背景说明；不得生成成绩芯片、计数或筛选结果 |
| `cost` | `reported_cost` 有值 | 只进入成本字段/说明；不得当性能分 |
| `relative` | 只有相对结论、无绝对分值 | 只进入 notes/背景；不得生成成绩芯片 |

不变量：

- `not_reported` 永远不进入时间轴芯片、年份归档芯片、瘦身 JSON 芯片数组、公开计数、领域权重和分数过滤。
- `pending` 不得携带数值。
- 绿色只表示“已核验的明文/表格成绩”；琥珀色只表示“图表读数”；灰色表示“未披露/待核/禁用”。
- `.bchip.ok` 必须包含有限数值，不得包含 `-`。

## 2. 归因

分开记录三个概念，不得用一个枚举推断全部：

- `benchmark_owner`：benchmark 的发布/维护方。
- `reported_by`：本次数值的发布方。
- `measured_by`：实际测量方；未披露写 `null`。
- `attribution_type`：保留既有枚举，但计数、权重和芯片必须使用统一判定函数。

规则：

- 外部机构拥有的 benchmark 被厂商发布页引用，不自动变成“厂商内部评测”。
- `comparison_cited` 允许存在，但必须满足：
  - `model_id` 不属于本 release 的 `models[]`；
  - 排除自报公开计数、自报权重和厂商成绩芯片；
  - 进入 `data/competitor-columns/` 或明确的对比区。
- 同一张表同时出现自家模型与竞品时，自家列进 release evidence，竞品列进 competitor-columns；宿主行与竞品行共享版本、指标、单位和 locator。
- 名称相似不等于同一 benchmark：`FrontierCode-AA` 与 Cognition `FrontierCode` 必须使用不同 id/alias。

## 3. 抽取 provenance

每条 evidence 必须记录：

```json
"extraction": {
  "method": "dom_table|dom_chart_data|page_text|pdf_text|figure_visual",
  "checked": ["dom_table", "dom_chart_data", "page_text"]
}
```

新增或语义变更（分数、状态、归因、角色、抽取方式）的 evidence 还必须显式包含 `benchmark_owner`、`reported_by`、`measured_by` 三个键；未知值写 `null`，不得省略。

约束：

- 归档含 DOM 表格时，先解析表格；含 RSC/嵌入 JSON/vega-lite `data.values` 时，先读嵌入数据。
- `dom_table`、`dom_chart_data`、`pdf_text` 命中数值时，`score_status` 必须为 `reported`，`value` 必须为有限数值。
- `not_extracted` 只允许：
  - `status=pending + method=figure_visual + value=null`；
  - `status=verified + method=page_text + value=null + locator.quote_snippet`，且已检查 DOM 表格与嵌入数据均无对应数值。
- 图片/图表视觉转写只进 notes，不自动翻 `verified`。

## 4. 公开文案边界

公开 view 只允许显式公共字段：

- release：标题、日期、模型规格、`capability_summary`、`key_traits`、官方来源、成绩与协议摘要；
- benchmark：名称、摘要、解读、指标、数据集、协议、局限、来源；
- evidence：短标签、分数/状态、来源链接、可比的协议摘要。

`notes`、`locator.quote_snippet`、原始 protocol、revisions、内部审计字段默认不进入公开 view。确需公开的背景事实写入独立公共字段，不得把内部 notes 原样渲染后再做字符串替换。

公开资产禁止出现：`证据账本`、`按纪律`、`本批`、`不建 evidence 行`、`视觉转写`、`待人工核验`、`vega-lite data.values`、`窗口起点`、`已核验/待核验` 等内部流程语言。`OCR` 作为模型能力名称可以出现，但不得用“非 OCR”描述采集过程。

## 5. 重复建档

写入前计算稳定键：

```text
normalize(primary_source_url) + release_date + sorted(model_ids)
```

同键记录已存在时：

- 只补缺失 evidence；
- 不新建重复 release；
- 不覆盖既有归档；
- 独有证据需要合并时，先记录 `revisions[]`，再确定 canonical 记录。

显示标签相同但 model、variant、metric、harness、effort 或来源不同的 evidence 必须保留。只按完整语义键去重：

```text
release_id + benchmark_id + model_id + metric + benchmark_variant
+ model_variant + harness + reasoning_effort + aggregation + source_url
```

## 6. 芯片短标签

保留原始身份字段，新增可选展示字段：

- benchmark：`chip_name`；
- metric：`chip_name`、`aliases[]`；
- evidence：`variant_label`；
- `reported_score`：`chip_display`。

渲染规则：

1. 模型变体只出现在分组标题；分组键至少包含 `model_id + model_variant + reasoning_effort`，需要时纳入 harness。
2. 同一发布只有一个 benchmark 时，芯片显示“指标/变体 + 数值”。
3. 同一发布有多个 benchmark 时，芯片加 `benchmark.chip_name` 短名。
4. 完整 benchmark 名、原始 variant、metric、harness、effort 进入 tooltip。
5. 原始 slug 不得直接作为友好文案；缺省时使用确定性人性化兜底，新/变更数据在歧义场景必须显式写 `variant_label`/`chip_display`。

## 7. 分数筛选 cohort

分数过滤必须匹配完整 cohort，不得只按 `benchmark_id`：

```text
benchmark_id + benchmark_variant + metric + unit + harness
+ reasoning_effort + comparison_scope + attribution_type
```

- 普通指标使用 `>=`；`direction="越低越好"`、rank、WER 等使用 `<=`。
- 多 cohort 未显式选择时禁用分数过滤，或要求用户选择具体 cohort。
- `pending`、`mention`、`context`、`cost`、`comparison_cited` 永不满足分数过滤。
- 搜索、厂商、benchmark、cohort、阈值状态同步 URL query；刷新和后退可复现。

## 8. Benchmark 榜首与最新收录

- “站内最高”只从 eligible performance 行中按主指标选取；metric 匹配只做规范化和显式 alias，多指标 benchmark 不得把空 metric 归入主指标。选优必须按完整 cohort（版本、指标、单位、harness、effort、比较范围、归因）分组，禁止跨 cohort 比较。
- “最新收录”按 `release_date` 倒序独立计算，不得替换最高分。
- 两个卡片都显示模型、分数/状态、日期、口径，并直链对应模型变体页；无模型页时显示禁用状态。
- 无同口径数值时显示明确原因；存在数值主指标时不得渲染空白卡。

## 9. 发布原子性

- 时间轴数据使用稳定路径 + 内容哈希 query，或等价方案；旧 HTML 在缓存期内不得请求已删除资源。
- 发布顺序：写新资产 → 原子替换 index → 验证引用 → 最后回收旧资产；至少保留上一版本。
- 数据加载失败必须显示可重试错误和静态年份入口，不得静默退化为少量卡片。

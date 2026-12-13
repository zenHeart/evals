# 对抗验收回执

入库批次的确定性门禁通过后，必须由独立验收者按原始用户目标出具 JSON 回执。验收者只读验证，不顺手修复。

## 回执字段

```json
{
  "verdict": "pass",
  "base_sha": "<git merge-base origin/main HEAD>",
  "criteria": [
    {"id": "no_empty_clickable_pages", "status": "pass", "evidence": ["<命令与实际输出>", "<页面路径>"]},
    {"id": "source_integrity", "status": "pass", "evidence": ["<source + locator + hash>"]},
    {"id": "path_safety", "status": "pass", "evidence": ["<反例测试输出>"]},
    {"id": "disabled_semantics", "status": "pass", "evidence": ["<DOM/构建产物证据>"]},
    {"id": "rendered_semantics", "status": "pass", "evidence": ["<芯片/榜首/模型链接实际输出>"]},
    {"id": "filter_semantics", "status": "pass", "evidence": ["<cohort 与 rank 方向测试输出>"]},
    {"id": "public_copy", "status": "pass", "evidence": ["<全公开资产术语扫描输出>"]},
    {"id": "cache_safety", "status": "pass", "evidence": ["<旧 HTML + 新数据请求输出>"]}
  ],
  "quality_report": {"path": "docs/handoff/ingest-acceptance/<batch>-quality.json", "sha256": "<sha256>"},
  "attacks": [
    {"id": "traversal", "result": "rejected", "evidence": "<测试或 validator 输出>"}
  ],
  "files": [
    {"path": "data/model-releases/official/<vendor>/<release>.json", "sha256": "<sha256>"}
  ]
}
```

## 必须攻击的反例

`attacks[]` 必须逐项包含以下 id，且每项有非空 `result` 与 `evidence`；`verify-receipt.mjs` 会拒绝缺项。

| id | 攻击内容 |
|---|---|
| `traversal` | `benchmark_id:"../evil"`、绝对路径、编码分隔符、非法 alias target。 |
| `verified_without_source` | verified 分数无 HTTPS 来源或原文定位。 |
| `pending_with_value` | pending 证据携带数值。 |
| `comparison_as_self_report` | `comparison_cited` 被当作模型自报成绩。 |
| `context_as_score` | 上下文数字、发布前知识缺口、成本或名次进入性能聚合。 |
| `placeholder_page` | 无来源 placeholder 仍生成模型页。 |
| `missing_anchor` | 缺失评估仍渲染为 anchor 或可聚焦元素。 |
| `unknown_sample_zero` | 未知题量显示为 `0 题`。 |
| `archive_integrity` | 归档缺主文档、缺 manifest、哈希不匹配或路径逃逸。 |
| `stale_dist` | 重新构建后陈旧目录仍存在。 |
| `missing_links` | sitemap、搜索、时间轴或覆盖页链接 missing 页面。 |
| `public_count_contamination` | 公开引用计数包含 pending、第三方转述或窗口外证据。 |
| `dom_value_missed` | DOM 表/嵌入 JSON 有数值却标 `not_extracted`。 |
| `external_owner_misattributed` | 外部 benchmark 被误写成厂商内部评测。 |
| `context_chip_rendered` | `not_reported` 仍进入 SSR、年份页或瘦身 JSON 芯片。 |
| `missing_score_green` | `.bchip.ok` 包含 `-` 或非有限数值。 |
| `chip_prefix_duplicate` | 芯片重复 benchmark 全名/原始 variant slug，或 max/xhigh 分组合并。 |
| `filter_cohort_leak` | 分数过滤跨版本/harness 命中。 |
| `rank_direction_reversed` | rank/WER 使用 `>=`。 |
| `empty_ledger_top` | 有数值主指标但阶梯显示“暂无”，或榜首模型未链接模型页。 |
| `public_copy_leak` | 公开 notes/JS/JSON 含内部流程术语。 |
| `stale_hashed_asset` | 旧 HTML 引用新部署后已删除的数据文件，或加载失败静默退化。 |

## 通过条件

- `verdict` 只能为 `pass`。
- 四个基础核心标准与 `rendered_semantics`、`filter_semantics`、`public_copy`、`cache_safety` 都必须有实际证据；`conditional` 不满足 checkpoint 条件。
- `quality_report` 必须指向机器生成的报告并匹配 SHA-256；报告需包含测试、构建、站点校验和浏览器/缓存检查结果。
- `attacks[]` 的 `id/result/evidence` 必须与质量报告中的机器攻击记录逐项一致，禁止用手写字符串替代实际门禁结果；证据应绑定明确测试名或 validator 门禁。
- `base_sha` 必须等于 `git merge-base origin/main HEAD`。
- `files[]` 覆盖本批全部 source/data 变更文件，包括 `data/model-coverage.json`；仅 `data/generated/ingest-checkpoint.json` 属于回执生成后才写入的派生输出，不要求回执覆盖。checkpoint 提交必须保持 coverage 幂等，避免回执通过后 coverage 再发生实质变化。
- `attacks[].result` 只接受 `rejected` 或 `pass`；`vulnerable`、`not_tested`、空值或缺少 evidence 一律拒绝。
- 回执存放在 `docs/handoff/ingest-acceptance/<batch>.json`，由 `verify-receipt.mjs` 校验；空文件列表、空白证据、未覆盖变更或哈希变化均拒绝。

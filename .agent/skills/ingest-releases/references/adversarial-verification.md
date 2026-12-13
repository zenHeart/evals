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
    {"id": "disabled_semantics", "status": "pass", "evidence": ["<DOM/构建产物证据>"]}
  ],
  "attacks": [
    {"id": "traversal", "result": "rejected", "evidence": "<测试或 validator 输出>"}
  ],
  "files": [
    {"path": "data/model-releases/official/<vendor>/<release>.json", "sha256": "<sha256>"}
  ]
}
```

## 必须攻击的反例

回执 `attacks[]` 必须逐项包含以下 id，且每项有非空 `result` 与 `evidence`；`verify-receipt.mjs` 会拒绝缺项。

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

## 通过条件

- `verdict` 只能为 `pass`。
- 四个核心标准都必须有实际证据；`conditional` 不满足 checkpoint 条件。
- `base_sha` 必须等于 `git merge-base origin/main HEAD`。
- `files[]` 覆盖本批全部 source/data 变更文件，包括 `data/model-coverage.json`；仅 `data/generated/ingest-checkpoint.json` 属于回执生成后才写入的派生输出，不要求回执覆盖。checkpoint 提交必须保持 coverage 幂等，避免回执通过后 coverage 再发生实质变化。
- `attacks[].result` 只接受 `rejected` 或 `pass`；`vulnerable`、`not_tested`、空值或缺少 evidence 一律拒绝。
- 回执存放在 `docs/handoff/ingest-acceptance/<batch>.json`，由 `verify-receipt.mjs` 校验；空文件列表、空白证据、未覆盖变更或哈希变化均拒绝。

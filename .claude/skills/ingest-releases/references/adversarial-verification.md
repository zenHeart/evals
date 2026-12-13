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

- `benchmark_id:"../evil"`、绝对路径、编码分隔符、非法 alias target。
- verified 分数无 HTTPS 来源或原文定位。
- pending 证据携带数值。
- `comparison_cited` 被当作模型自报成绩。
- 上下文数字、发布前知识缺口、成本或名次进入性能聚合。
- 无来源 placeholder 仍生成模型页。
- 缺失评估仍渲染为 anchor 或可聚焦元素。
- 未知题量显示为 `0 题`。
- 归档缺主文档、缺 manifest、哈希不匹配或路径逃逸。
- 重新构建后陈旧目录仍存在。
- sitemap、搜索、时间轴或覆盖页链接 missing 页面。
- 公开引用计数包含 pending、第三方转述或窗口外证据。
- DOM 表/嵌入 JSON 有数值却标 `not_extracted`。
- 外部 benchmark 被误写成厂商内部评测。
- `not_reported` 仍进入 SSR、年份页或瘦身 JSON 芯片。
- `.bchip.ok` 包含 `-` 或非有限数值。
- 芯片重复 benchmark 全名/原始 variant slug，或 max/xhigh 分组合并。
- 分数过滤跨版本/harness 命中，或 rank/WER 使用 `>=`。
- 有数值主指标但阶梯显示“暂无”，或榜首模型未链接模型页。
- 公开 notes/JS/JSON 含内部流程术语。
- 旧 HTML 引用新部署后已删除的数据文件，或加载失败静默退化。

## 通过条件

- `verdict` 只能为 `pass`。
- 四个基础核心标准与 `rendered_semantics`、`filter_semantics`、`public_copy`、`cache_safety` 都必须有实际证据；`conditional` 不满足 checkpoint 条件。
- `quality_report` 必须指向机器生成的报告并匹配 SHA-256；报告需包含测试、构建、站点校验和浏览器/缓存检查结果。
- `base_sha` 必须等于 `git merge-base origin/main HEAD`。
- `files[]` 覆盖本批全部source/data变更文件；`data/generated/ingest-checkpoint.json` 与 `data/model-coverage.json` 是 checkpoint 派生输出，不要求回执覆盖，checkpoint 前仍须通过 `validate-content-quality`。
- 回执存放在 `docs/handoff/ingest-acceptance/<batch>.json`，由 `verify-receipt.mjs` 校验；空文件列表、空白证据、未覆盖变更或哈希变化均拒绝。

# 证据来源审计记录

审计命令为 `npm run audit:sources:strict`，输入是 `data/model-releases/` 中的全部发布记录与证据边。审计不把模型厂商的对比引用当作模型自报分数，也不把未转录的图表数值当作已核验分数。

## 结果

| 项目 | 数量 |
| --- | ---: |
| 发布记录 | 282 |
| 证据边 | 5,276 |
| `verified` | 4,854 |
| `pending` | 422 |
| `reported` 数值 | 4,795 |
| `not_extracted` | 455 |
| `not_reported` | 26 |
| 来源等级 A | 5,251 |
| 来源等级 C | 23 |
| 缺少来源等级 | 2 |
| 缺少 `source_url` 的已报告数值 | 0 |
| 缺少有效 `locator` 的已报告数值 | 0 |
| 备注与 `verified/reported` 状态矛盾 | 0 |
| `pending` 却带数值 | 0 |
| 重复 evidence id | 0 |

`comparison_cited` 共 338 条。这些记录保留原始发布页证据用于同表核对，比较引擎会按归属字段排除它们的模型自报计分。

## 处理的存量问题

- 迁移自旧 `adoption[]` 且备注明确写出“定位与协议未核验”的分数降为 `pending`，数值改为 `null`。
- 备注写明原文没有该分数、仍待核验的记录降为 `pending`。
- 旧记录中 locator 为空的已报告分数，能从备注中的 `Table N` 得到稳定定位的补充表号，其余降为 `pending`。
- `eeg-frozen-linear-probe` 原有 25 个页面引用缺少账本，已根据仓库归档的 HyEEG 技术报告、模型卡、官方仓库和发布资产补齐 `data/evidence/eeg-frozen-linear-probe.evidence.json`。`verify-cite-coverage` 已通过。

## 后续门禁

`audit-evidence-sources.mjs --strict` 已加入 npm `build` 和 GitHub Actions。未来新增已报告分数时必须同时提供可访问的 HTTPS 来源、有效 locator、数值状态和来源等级，否则构建失败或保持 `pending`。

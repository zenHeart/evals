# 贡献指南

## 开始前

```bash
npm ci --ignore-scripts
npm run sync:skills:check
```

技能正文只编辑 `.claude/skills/`，再运行 `npm run sync:skills` 生成 `.agent/skills/` 与 `.agents/skills/` 镜像。

## 修改与验证

- 章节改动运行 `npm run validate`。
- benchmark 或模型证据改动运行 `npm run validate:data` 与 `npm run audit:sources:strict`。
- 选择器或比较逻辑改动运行 `npm test`、`npm run audit:compare` 与 `npm run audit:fair`。
- 页面改动运行 `npm run build:web` 与 `npm run validate:site`。
- 合并前运行 `npm run build`，它会执行完整测试、来源审计、EPUB 和站点构建。

新增分数必须附 HTTPS 来源、原文 locator、评测版本、指标、单位和核对日期。无法确认的值保留 `pending` 与 `null`，不要用零或占位字符串代替。

提交正文应说明数据来源、验证命令和任何仍待核验的边界。不要提交 `.env`、API 密钥、Cookie、私有运行数据或 `dist/` 手工修改。

# 消费者路径验收

结构门禁通过不等于页面正确。每批收口前必须验证同一证据在 SSR、客户端、筛选、榜首和发布缓存中的含义一致。

## 1. 构建与静态不变量

```bash
npm test
npm run build
npm run validate:site
npm run validate:fair
npm run sync:skills:check
npm run quality:report -- docs/handoff/ingest-acceptance/<batch>-quality.json
```

`quality:report` 会重跑确定性门禁并写出机器报告；对抗回执必须引用该报告的路径与 SHA-256。

额外断言：

- `not_reported` 不出现在 `/releases/`、年份归档和 `releases/data*.json` 的成绩芯片中。
- `.bchip.ok` 全部包含有限数值；缺失分值不是绿色或琥珀色 anchor。
- 芯片不重复 benchmark 全名与原始 variant slug；多变体分组显示 effort/harness。
- 分数过滤 metadata 含 direction 和 cohort；rank/WER 使用 `<=`。
- 有数值主指标的 benchmark 页，“站内最高”和“最新收录”不得为空；模型名链接到对应模型变体页。
- 公开 HTML/JS/JSON/XML 无内部流程术语。
- HTML 引用的每个时间轴数据资源存在。

## 2. 真实浏览器任务

本地起服务后，以四个视角各走一遍：

### 学习者

- 首屏能看到时间轴内容，而不是只有过滤器。
- 芯片文字短、可读；hover 能看到完整 benchmark、版本、harness、effort。
- 模型变体分组不会把 `max` 与 `xhigh` 混在一起。

### 查询者

- 搜模型名、厂商、benchmark 都能得到预期结果。
- 选择 benchmark 后必须再选版本/变体/cohort；不能跨版本命中。
- rank 阈值方向正确；URL 刷新/后退保持同一状态。
- 点击芯片进入非空 benchmark 页；点击榜首模型进入正确模型变体。

### UI 新人

- 360px 与桌面无横向溢出；筛选面板可折叠。
- 明暗主题颜色一致；绿色/琥珀色/灰色图例与实际状态一致。
- 年份为 `h2`，卡片为 `h3`；焦点顺序与 skip-link 正常。

### 工程师

- SSR 首屏与客户端虚拟列表的芯片标签、顺序、分组一致。
- 旧 HTML 在新构建后仍能加载数据；加载失败有可见重试入口。
- 搜索索引、sitemap、readiness manifest 与磁盘页面一致。
- 独立 adversarial receipt 引用机器质量报告，不接受自由文本冒充证据。

## 3. 缓存竞态测试

1. 构建一次，保存 `releases/index.html` 与当时数据 URL。
2. 修改一条无害数据并再次构建。
3. 用旧 HTML 中的数据 URL 发请求，必须返回 200 且 JSON 可解析。
4. 断言旧数据文件被保留，或稳定路径可返回当前兼容数据。
5. 注入数据 404，页面必须显示错误与年份归档入口，不得静默只保留首屏卡片。

## 4. 对抗反例

- DOM 表有 67.3%，evidence 写 `not_extracted` → 拒绝。
- 外部 benchmark 被写成内部评测 → 拒绝。
- `not_reported` 仍生成 chip → 拒绝。
- `.bchip.ok` 文本为 `-` → 拒绝。
- Terminal-Bench 2.0 命中 4.1 过滤 → 拒绝。
- rank 12 命中 `<=5` → 拒绝。
- 有数值账本但阶梯显示“暂无” → 拒绝。
- 公开 notes 含“账本/本批/视觉转写” → 拒绝。
- 旧 HTML 引用已删除数据文件 → 拒绝。

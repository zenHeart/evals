---
vendor: tencent
model: Hy3D 3.6
release: hy3d-3-6
date: 2026-11-30
source: https://www.tencent.com/zh-cn/tencent-launches-hy3d-3-6-to-advance-professional-3d-asset-generation/
fetched_at: 2026-12-04
---

# Hy3D 3.6（腾讯混元，2026-11-30）

## 归档说明

- 官方新闻稿：`page.html` = https://www.tencent.com/zh-cn/tencent-launches-hy3d-3-6-to-advance-professional-3d-asset-generation/
- 正文图：`images/img-01.jpg`
- 腾讯云 API 入口：https://cloud.tencent.com/act/pro/hy3d-3.6

## 评测数据转录

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| （无） | — | 官方发布文只给定性结论：「腾讯内部组织了数百位专业3D美术与建模师进行盲测，结果显示，Hy3D 3.6的几何整体质量、纹理整体质量和可用性显著优于业界同类模型。」页面 0 个 markdown 表、0 个 DOM 表、0 个可机读数值（百分号全部来自 URL 编码的图片文件名），故本次不产生任何数值行，release 状态为 pending |

## 官方描述（转录，非评测分数）

- 定位：面向专业 3D 创作，重点优化高模与基于物理的渲染（PBR）材质贴图生成能力。
- 渠道：已上线腾讯云 Token Hub 提供 API；腾讯 AI 创意智能体 Miora、腾讯游戏专业资产生成平台 LAP、腾讯影视 AI 平台 WorkRally 已接入。
- 架构与后训练：VAE 将几何和纹理压缩为统一的稀疏潜在表示，再由 DiT 生成与参考图相符的几何和纹理；后训练用多专家生产多样化偏好候选，结合优胜样本 SFT 与偏好数据 DPO。
- 生态：自 2024 年 11 月首代开源以来，混元3D 系列社区累计下载量已超过 653 万。

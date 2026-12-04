---
vendor: tencent
model: Hy-Embodied-Apexio-1.0
release: hy-embodied-apexio-1-0
date: 2026-12-03
source: https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0
fetched_at: 2026-12-04
---

# Hy-Embodied-Apexio-1.0（腾讯混元，2026-12-03）

## 归档说明

- 官方仓 README：`repo-readme.md`（含「## News」发布日条目与「## Results」读数）
- 官方评测协议文档：`robotwin_eval.md`、`robotwin-bench-readme.md`
- 图片：`images/01_robotwin-task-success.png`（RoboTwin 2.0 逐任务成功率）、`images/02_architecture.png`

## 规格（官方 README 规格表）

| 档位 | MoT 宽×深（heads） | 视觉编码器 | Cognition-Sys1 | PerAction 参数量 | Action (4-step) | Full Loop (+1-step Pred.) |
| --- | --- | --- | --- | --- | --- | --- |
| nano | 768×16 (12) | DINOv3 ViT-B/16 | HY-Embodied-0.5（4B 总参 / 2.2B 激活） | 0.47B | 7.8 ms | 9.7 ms |
| s | 1024×28 (16) | DINOv3 ViT-L/16 | HY-Embodied-0.5（4B 总参 / 2.2B 激活） | 1.46B | 17.5 ms | 20.6 ms |
| m | 1664×28 (26) | DINOv3 ViT-L/16 | HY-Embodied-0.5（4B 总参 / 2.2B 激活） | 3.26B | 28.1 ms | 34.9 ms |

另有 s（RynnBrain Sys1）与 nano / s / m（UMT5 文本参照版）变体，以及 RoboTwin 2.0 专用检查点 `tencent/Hy-Embodied-Apexio-1.0-m-hy05-RoboTwin`。

## 评测数据转录（README「## Results」散文明文）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| mean task success rate over the 50-task RoboTwin 2.0 suite | 79.4% | 第 40 行："79.4% average success on RoboTwin 2.0"；第 126 行："79.4% average on RoboTwin 2.0 at 28.1 ms per action"。评测协议见 docs/agent/robotwin_eval.md |
| long-horizon task success | 95% | "95% long-horizon success at about 74% lower Cognition-Sys2 cost" |
| 4-round trials · real-robot success rate over 4-round trials | 95% | "95% success on 4-round trials (Harness VLA: 80%)"；同表 Harness VLA 基线 80% |
| successful 30-minute continuous runs | 3/3 | "3/3 30-minute runs (Harness VLA: 1/3)"；同表 Harness VLA 基线 1/3 |
| precision of on-demand wake-up | 95% | "95% precision and 100% event recall (polling baselines: at most 57%)" |
| event recall of on-demand wake-up | 100% | 同上；轮询基线最高 57% |
| success rate on real-robot bimanual skills | 83.3% | "83.3% on real-robot bimanual skills, 16.6 points above π0.5"；π0.5 基线读数为官方自述对比 |

## 评测数据转录（位图）

| 评测 | 分数 | 备注 |
| --- | --- | --- |
| RoboTwin 2.0 逐任务成功率 | （视觉转写） | (视觉转写) `images/01_robotwin-task-success.png`，官方标注为技术报告 Table 6；逐任务数值未入库，待人工逐格核对 |

## 评测协议（官方 docs/agent/robotwin_eval.md）

- 完整套件：50 tasks × 25 episodes per suite，`demo_clean` 与 `demo_randomized` 双 suite
- joint actions，`denoise_steps` 10，`replan_steps` 15（整块重规划），seed 0，`compile` false，`bf16_weights` false
- 指标：50 任务上的平均成功率（%）；真机套件用 4 轮试验，另报 precision / event recall
- 判分辅助：Cognition-Sys2（`gemini-nano-banana-2.1`）在任务开始时移除视图干扰
- 官方提醒：已发布读数使用 `deploy.yml` 策略，不能与 `train.yml` 跑分混用

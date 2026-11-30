---
vendor: tencent
model: MovieRoll（Base / Distilled 两档）
release: movieroll
date: 2026-11-16
source: https://github.com/Tencent-Hunyuan/MovieRoll
fetched_at: 2026-11-29
---

# MovieRoll（腾讯混元官方代码仓 + arXiv 技术报告证据归档）

发布日期证据链：官方 GitHub 仓 Tencent-Hunyuan/MovieRoll 的 News 段印刷日期「**[2026.11.16]** 🎉 We release the MovieRoll code!」，同日另一条为「**[2026.11.16]** 🚀 Day-0 support for SGLang Diffusion and vLLM-Omni」；官方技术报告 arXiv 2611.21339 的 v1 提交时间为 2026-11-16 16:21:07 UTC，两处互证，`date_precision=day`。官方仓 createdAt 为 2026-11-11T07:35:36Z（发布前预置的仓壳）、last push 为 2026-11-17T06:18:56Z，故发布日取官方仓印刷日期，不取仓创建日。

- 官方代码仓（README 原样存档）：https://github.com/Tencent-Hunyuan/MovieRoll （`github-readme.md`）
- 官方技术报告（LaTeXML HTML 原样存档）：https://arxiv.org/abs/2611.21339 （`page.html`）
- 官方权重仓：https://huggingface.co/yunyangge/MovieRoll （个人命名空间，非 tencent 官方组织仓；本轮该站点在本机网络不可达，模型卡未取回）
- 项目页：https://tencent-hunyuan.github.io/MovieRoll/

## 官方定位（原文要点）

- MovieRoll 是「一套用于滚动生成长视频的系统性框架」，从有监督的 Base 模型到少步的 Distilled 模型，训练与推理设计共同降低生成过程中的画质衰减。
- **Base 到 Distilled**：window-wise teacher forcing 训出 MovieRoll-Base；ODE 初始化 + 累积长程调优（CuLT-DMD）产出 MovieRoll-Distilled。
- **长程滚动生成**：联合窗口去噪 + 分层 KV 缓存 + 缓存重算支撑连续生成；Base 档用 AnnealCFG 把引导朝干净端点衰减。
- **单事件与多事件控制**：可由单条提示词或一组有序事件提示词生成，官方释出文本转视频与图像转视频权重。
- 官方 Model Zoo 给出三份权重：MovieRoll-Base（T2V + I2V，480p，50 步，AnnealCFG）、MovieRoll-Distilled（T2V，480×864 / 864×480，5 步，无 CFG）、MovieRoll-Distilled（I2V，同分辨率，5 步，无 CFG）；官方 TODO 清单已勾选「Release training and inference code」与「Release model weights」。

## 评测转录表（官方技术报告 DOM 表逐格转录，机读）

官方报告的 Table 3（单事件 10s / 30s / 60s）与 Table 4（多事件 3 事件 / 6 事件）以「方法为行、九项评级 + 总分为列」呈现；本表逐格取腾讯自家模型行，竞品行只进账本 notes。

| 评测 | 分数 | 备注 |
|---|---|---|
| Single-Event · 241 帧（10s） / MovieRoll-Base / Aesthetic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Dynamic | 5 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Semantic | 5 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Naturalness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Drifting Aesthetic | 7 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Drifting Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Drifting Semantic | 9 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Drifting Naturalness | 4 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Base / Total Score | 7.485 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Aesthetic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Dynamic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Semantic | 5 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Naturalness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Drifting Aesthetic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Drifting Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Drifting Semantic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Drifting Naturalness | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 241 帧（10s） / MovieRoll-Distilled / Total Score | 7.515 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Aesthetic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Dynamic | 4 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Semantic | 5 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Naturalness | 9 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Drifting Aesthetic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Drifting Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Drifting Semantic | 9 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Drifting Naturalness | 2 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Base / Total Score | 6.903 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Aesthetic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Dynamic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Semantic | 4 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Naturalness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Drifting Aesthetic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Drifting Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Drifting Semantic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Drifting Naturalness | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 721 帧（30s） / MovieRoll-Distilled / Total Score | 7.26 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Aesthetic | 7 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Dynamic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Semantic | 4 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Naturalness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Drifting Aesthetic | 6 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Drifting Smoothness | 10 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Drifting Semantic | 8 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Drifting Naturalness | 4 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Single-Event · 1441 帧（60s） / MovieRoll-Distilled / Total Score | 7.032 | Table 3 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Aesthetic | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Dynamic | 2 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Semantic | 2 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Naturalness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Drifting Aesthetic | 6 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Drifting Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Drifting Semantic | 9 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Drifting Naturalness | 1 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Base / Total Score | 6.234 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Aesthetic | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Dynamic | 4 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Semantic | 3 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Naturalness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Drifting Aesthetic | 5 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Drifting Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Drifting Semantic | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Drifting Naturalness | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 721 帧（3 事件） / MovieRoll-Distilled / Total Score | 7.044 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Aesthetic | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Dynamic | 4 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Semantic | 2 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Naturalness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Drifting Aesthetic | 4 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Drifting Smoothness | 10 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Drifting Semantic | 8 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Drifting Naturalness | 6 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Multi-Event · 1441 帧（6 事件） / MovieRoll-Distilled / Total Score | 6.492 | Table 4 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| 自然度评审器 = GPT-5.2 / MovieRoll-Base / GPT-5.2 | 0.4825 | Appendix B 自然度评审器对照表 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| 自然度评审器 = Gemini-2.5-Pro / MovieRoll-Base / Gemini-2.5-Pro | 0.6096 | Appendix B 自然度评审器对照表 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| 自然度评审器 = GPT-5.2 / MovieRoll-Distilled / GPT-5.2 | 0.6096 | Appendix B 自然度评审器对照表 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| 自然度评审器 = Gemini-2.5-Pro / MovieRoll-Distilled / Gemini-2.5-Pro | 0.7979 | Appendix B 自然度评审器对照表 · arxiv_paper · 1–10 整数评级换算后的 HeliosBench 读数 |
| Pairwise 偏好研究 · 单事件与多事件两种设定 / MovieRoll-Distilled / heliosbench-user-study | — | 正文点名但胜率只在图 21/22 位图，本轮未归档位图、未做视觉转写（视觉转写） |

另有附录 B 的自然度评审器对照研究（两套评审器下的方法级自然度得分与排名）与 5.4 节成对偏好用户研究，正文结论已写入账本 notes。

## 限制

- HeliosBench 九项评级与总分均为官方换算后的 1–10 整数评级口径（漂移项数值越大表示首尾漂移越小），跨模型比较须对齐同一档位与同一评测条件；总分为五项全片质量（权重 0.030 / 0.030 / 0.030 / 0.255 / 0.255）与四项漂移（各 0.099）的加权合成。
- 5.4 节成对偏好用户研究的胜率数值只出现在图 21 / 图 22 位图中，本轮未归档该位图、也未做人工视觉转写，故该行记 pending、数值置 null。
- 官方未印参数规模与上下文长度，账本 `params` 与 `context_window` 留 null；未印 temperature / top_p / 运行次数等协议键，`protocol` 对应字段一律 null。
- 权重发布在 Hugging Face 个人命名空间 `yunyangge/MovieRoll`，与本仓其他腾讯条目惯用的 `huggingface.co/tencent/*` 不同，账本按原样记录、不做合并推断。

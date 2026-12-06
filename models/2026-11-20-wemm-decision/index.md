---
vendor: tencent
model: WeMM-Decision
release: wemm-decision
date: 2026-11-20
source: https://huggingface.co/tencent/WeMM-Decision-4B
fetched_at: 2026-12-06
---

# WeMM-Decision（腾讯微信视觉团队多模态决策模型家族）

官方发布载体是 **Hugging Face 官方组织模型卡**（`tencent`），四个尺寸分别建仓，**同一日上线**
（2026-11-20）。四份模型卡正文已归档于本目录（`modelcard-4B.md` / `-9B.md` / `-27B.md` / `-35B-A3B.md`）。

> 说明：本仓账本只收录「官方一级来源」可核的评测数值。**WeMM-Decision 的官方模型卡没有印出任何
> 基准分数**——卡内唯一的数据表是「模型系列规格表」（基座 / 架构 / 权重体积 / 建议显存），
> 不是评测表；`inference/README.md`（仓内推理说明，含评测脚本）在本轮抓取时返回 HTTP 401
> （官方仓设为需鉴权访问），因此本 release **建 0 条 evidence**，全部评测字段留空待人工核验。

## 一、发布内容

- 定位：面向**快速、结构化、单次前向决策**的多模态决策模型系列——直接输出校准过的概率分布、
  置信度与确定性结构化决策，**不做自回归文本生成**（官方卡称 `output_tokens = 0`）。
- 系列规格（官方模型卡「WeMM-Decision Model Series」表逐行原文）：

  | 官方模型仓 | 基座 | 架构 | 权重体积 | 建议显存 |
  | --- | --- | --- | --- | --- |
  | `tencent/WeMM-Decision-4B` | `Qwen/Qwen3.5-4B` | Dense 4B | ~9.1 GB | ≥ 16 GB |
  | `tencent/WeMM-Decision-9B` | `Qwen/Qwen3.5-9B` | Dense 9B | ~16.8 GB | ≥ 24 GB |
  | `tencent/WeMM-Decision-27B` | `Qwen/Qwen3.5-27B` | Dense 27B | ~52.2 GB | ≥ 60 GB |
  | `tencent/WeMM-Decision-35B-A3B` | `Qwen/Qwen3.6-35B-A3B` | MoE 35B（3B 激活） | ~69.3 GB | ≥ 80 GB |

- 三类决策原语（官方卡「Key Capabilities」）：
  - `choice`：最多 255 个自定义选项的多选，输出选中项 + 完整校准概率分布 + 置信度；
  - `noul`：二值判断（yes/no、true/false、合规、验证），输出 `[0, 1]` 区间校准概率；
  - `score`：按 2–10 级有序评分标准打分，输出期望连续分、各级概率分布与置信度。
- 输入模态：文本 + 单张/多张图像（文档、发票、图表、界面截图、自然场景）+ 视频片段（官方卡「Unified Multimodal Understanding」）。
- 自带完整推理栈：权重 + 运行时模块 + 独立 CLI/HTTP 工具，**零外部仓依赖**；仓内附
  PaddleOCR（PP-OCRv6）检测/识别模型做票据类图像的版面与文字抽取。
- 官方卡的典型场景：智能体路由与工作流编排（意图路由、工具/技能选择、动作门控、多智能体分派）、
  多模态文档/界面/视觉校验、自动化评测与打分（model-as-a-judge）、内容审核与风险分级。
- 许可：Apache-2.0（官方仓 LICENSE）。

## 二、评测数据转录

**本 release 无可转录的官方评测数值。**

- 四份官方模型卡正文的全部表格只有一张（系列规格表），无任何基准分数、无成功率、无榜单名次。
- 官方卡正文出现的「score」字样均指 `score` 这一**决策原语的类型名**（rubric-based scoring 的接口名），
  不是基准得分，不可当评测分。
- 仓内 `inference/quickstart.sh`、`inference/run_infer.py`、`run_submission_eval.sh` 等为**评测与推理脚本**，
  官方未随仓发布任何跑分结果；其中 `inference/README.md` 本轮抓取返回 HTTP 401（需鉴权）。
- 因此按「不臆造任何数值」红线，本批 **不建 evidence 行**，账本 `benchmark_evidence` 为空数组，
  release 与各型号的评测字段一律留空。

### 待人工核验清单

1. `tencent/WeMM-Decision-4B` 等四个官方仓的 `inference/README.md`（需鉴权）——若其中印有基准表，
   需人工取数后补录。
2. 官方仓 `run_submission_eval.sh`（13 KB）所对应的评测提交结果——官方未在仓内公开跑分输出。
3. 是否存在腾讯官方博客/论文公告 WeMM-Decision——本轮已核：混元官方博客接口
   （`POST https://api.hunyuan.tencent.com/api/blog/publicList`，16 条）逐条判读无该型号条目；
   腾讯 AI4Science 线官方仓 `Tencent-Hunyuan/hyra-results` 的「## News」发布台账亦无该型号条目。

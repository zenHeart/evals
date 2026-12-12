---
vendor: qwen
model: Qwen-SVG
release: qwen-svg
date: 2026-12-10
source: https://qwen.ai/blog?id=qwen-svg
fetched_at: 2026-12-12
---

# Qwen-SVG（阿里 Qwen 官方发布文证据归档）

发布日期证据链：官方发布文（渲染后）正文文章头部印「**2026/12/10** · 8 分钟 · 1630 词 · QwenTeam」；官方研究索引 API `https://qwen.ai/api/v2/article/retrieval?type=qwen_ai` 中该条的 `extra.date` = `2026-12-10T…+08:00`（与页面印刷日一致）；官方技术报告 arXiv:2602.15631 的 `Submitted on 9 Dec 2026` 作旁证。三源互证，`date_precision=day`。

- 发布文：https://qwen.ai/blog?id=qwen-svg （`page.html`；qwen.ai 全站为纯客户端渲染，静态 GET 只回空壳，故用内置浏览器渲染后取 `document.documentElement.outerHTML` 落盘）
- 官方 GitHub 仓：https://github.com/QwenLM/Qwen-SVG （`README.md` 英文原版、`README.zh-CN.md` 中文原版，仓内仅 3 个文件：两份 README + 技术报告 PDF）
- 技术报告：arXiv:2612.15631《Qwen-SVG: Unified Vision-Language-Audio Generation via Pure Code Representation》（`docs/Qwen-SVG-tech-report.pdf`，从官方仓 `raw.githubusercontent.com/QwenLM/Qwen-SVG/main/Qwen-SVG-tech-report.pdf` 原样下载，23 页）
- arXiv 摘要页：`arxiv-abs.html`
- 发现渠道：官方研究索引（`qwen.ai/research` 渲染后卡片 + 官方 API `qwen.ai/api/v2/article/retrieval?type=qwen_ai`）

## 官方定位（原文要点）

- 标题《Qwen-SVG：以纯代码表示统一生成视觉、语言与音频》（英文题名 Qwen-SVG: Unified Vision-Language-Audio Generation via Pure Code Representation），作者署名 **QwenTeam**，技术报告署名 **Qwen-Image Team**。
- 官方动机：多模态智能的核心挑战是**模态间的语义对齐**——语言以符号承载显式语义，视觉以像素记录时空变化，音频以波形刻画声学动态；视觉与音频通常被映射进隐空间以提取语义，但这种表征**隐式且难以解释**。官方主张用**可执行代码**作为跨模态的统一表征，元素既规定渲染什么，又暴露控制结果的参数。
- 官方自述范围：这是一次「初步探索」，受 SVG 表达边界所限，「尚不足以刻画真实世界的全部复杂性」；目标是探索一种「面向通用智能的新范式」，把多模态世界从隐式连续信号转为**可读、可编辑、可组合、可执行**的结构化代码。

## 四种代码表征（发布文与报告 §3）

- **CodeLanguage（以码书文）**：`<text>` 排版多语种文字（保留可编辑的字符串与版式属性）；`<path>` 勾勒艺术字形轮廓与书写轨迹（官方示例为竖排书法，按字分组，ink 路径描轮廓、median 路径记笔顺）。
- **CodeImage（以码绘形）**：`<path>` 与基本图形构建几何，`<linearGradient>` 等描述光影与材质，`<g>` 按物体/部件分组；官方示例把一碗橘子的切面用三次贝塞尔曲线描出。图像因此不仅能渲染，还能**按结构定位与修改**。
- **CodeVideo（以码赋动）**：`<animateTransform>` 或 CSS `@keyframes` 控制平移、旋转、缩放，关键帧描述物体何时动、怎么动。
- **CodeAudio（以码传声）**：`<cosine>` 存储量化余弦系数，`<band>` 表征低幅噪声背景能量包络；**JavaScript 解码器**读参数、逆变换并重叠相加重建波形。官方示例：16 kHz、窗长 64 毫秒、步长 32 毫秒；一个样例由 **107 行代码重建出 73,168 个采样点**。

## 支持的九类生成任务（报告 §4 与发布文）

自然语言 → CodeLanguage；自然语言 → CodeImage；自然语言 + 像素图 → CodeImage；自然语言 → CodeVideo；自然语言 + 像素图 → CodeVideo；自然语言 + 像素视频 → CodeVideo；自然语言 → CodeAudio；自然语言 → CodeVideo + CodeAudio；自然语言 + 像素图 → CodeVideo + CodeAudio。

报告摘要原话：「Across nine tasks, we demonstrate how a common code-generation formulation supports unified multimodal generation.」

## 技术细节（C-DCT 编码，报告 §3.3）

- CodeAudio 的 **C-DCT（Code-oriented Discrete Cosine Transform）** 基于 MDCT：把波形切成相互重叠的短窗，每窗分解为余弦分量。
- 窗函数与基：报告式 (2) 给出加窗余弦基 `ψ[m,k][n] = w[r]·cos(π/N·(r+1/2+N/2)·(k+1/2))`，`w[r] = sin(π/(2N)·(r+1/2))`；窗长 2N 采样、步长 N，截掉首个 hop 后第 m 帧从输出采样 (m−1)N 起。
- 频率对应：采样率 f_s 下，第 k 个 bin 的中心频率 `f_k = (k+1/2)·f_s/(2N)`。
- 量化与增益：`<cosine>` 行携带绝对帧地址 `at`、带符号量化系数 `bins`（每 run 至多 16 个连续 bin）与增益偏移 `gainOffsetDb`；主分量按 16 帧一组分组，`gainOffsetDb` 与组基 `gainDb` 相加得该帧增益 dB。报告式 (3) 给出系数解码：`â[m,k] = sgn(q)·(10^(g_m/20))·(|q|/9)²`，其中 q ∈ {−9,…,9}。
- 背景分量：`<band>` 记录各频带能量包络随时间的变化；解码器按 dB 插值包络，用随机序列补齐主系数为零的 bin。
- 编辑性：移动一个贝塞尔控制点只改曲率，移动一个余弦系数只改该帧内某个频率分量的幅度（官方示例：27:−3 → 27:−6 使 429.7 Hz 分量幅度变为四倍）。

## 评测

- **本档 benchmark_evidence 为空**：官方发布文正文与技术报告 23 页**均无任何离散评测基准跑分表**——报告 §4 九类任务全部以定性案例图（Figure 8–16）呈现，`<table>` 计数为 0，图中无数值标签。故不建任何评测行（既无可机读数值，也不建 `not_extracted` 占位行）。
- 官方未给参数量、上下文长度、推理延迟与 API 定价，账本对应字段一律记 null。
- 官方未在该发布文中给出与其他模型的横向对比读数。

## 权重与可用性

- **本批未发现官方公开权重仓**：HF `Qwen` 组织窗口内无 Qwen-SVG 模型仓（搜索命中的 `qwen-svg-sft-*` 等均为社区自行微调的第三方仓，非官方发布），官方 GitHub 仓仅含两份 README 与技术报告 PDF，**不含权重与推理代码**。
- 官方发布文提供「点击全屏体验」的可交互演示入口与 GitHub / 项目主页 / 案例库三个链接；技术报告主页链接亦指向该 GitHub 仓。
- 故本档归为**研究发布（research release）**：有官方发布文 + 官方技术报告 + 官方 GitHub 仓三级一级来源，但**尚无公开权重**。

## 取数说明与局限

- 发布文页面为客户端渲染，静态 GET 只返回 SPA 空壳；本档的 `page.html` 是内置浏览器渲染后取 `document.documentElement.outerHTML` 落盘（345 KB），正文与图片 URL 完整，**未经任何内容改写**。
- 页面内 9 张内容图（官方 OSS 域 `ofasys-vgen-shanghai.oss-cn-shanghai.aliyuncs.com/qwen-svg/…`）**未下载归档**：全部为能力演示动图（合计约 228 MB，最大单文件约 46 MB），**不含任何评测数值**，下载归档对「转写与人工复核」无增量价值；其 URL 与 alt 文本完整保留在 `page.html` 中，可按需回溯。页内另有 7 张 logo 与作者头像（`img.alicdn.com` / `qwenlm.github.io`）属站点装饰，同样未下载。
- 技术报告 PDF（37 MB，23 页）已原样归档于 `docs/`，作为方法细节与九类任务的复核依据；其引用列表与正文案例图未做数值转录。
- 官方未印参数量与上下文窗口，账本 `params` / `context_window` 记 null；`modalities` 按官方明确的四种代码表征（文本/图像/视频/音频生成）记录。
- 官方 GitHub 仓创建日 2026-12-08、arXiv 提交日 2026-12-09，均早于发布文印刷日 2026-12-10，仅作旁证；发布日期一律以官方发布文印刷日为准。

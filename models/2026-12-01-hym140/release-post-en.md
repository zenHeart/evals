<!--
官方发布文（英文版）原文归档
来源：腾讯混元官方博客接口 POST https://api.hunyuan.tencent.com/api/blog/publicDetail  body {"id":100153}  （请求头 accept-language: zh）
官方公开页：https://hy.tencent.com/research/hymath
接口元数据：publishedAt 1796116291 = 2026-12-01T09:11:31Z；displayPublishTime 1796227200 = 2026-12-02T16:00:00Z（北京时间 2026-12-03 00:00）；customUrl hymath；lang zh；author "Tencent Hy"
取回时间：2026-12-04
脱敏：正文中腾讯云 COS 预签名 URL 的 q-ak=AKID… SecretID 参数替换为 AKID-REDACTED-BY-ARCHIVE（正文文字、全部评测数值、协议描述、接口元数据未改动）
说明：接口返回的中文正文里每个段落连续重复两遍，归档时按「连续重复段落去重」处理，去重后未增删任何字句（仅删除紧邻的重复副本）。
-->

Large language models have begun producing groundbreaking mathematical results. To date, frontier closed-source models have cracked two Millennium Prize Problems—the Navier–Stokes equations and the Riemann Hypothesis. Yet these breakthroughs rely on proprietary internal models, leaving the outside world with no visibility into how the models reasoned or what agent swarms supported them. Publicly accessible frontier models such as GPT and Claude can likewise tackle difficult mathematical problems, but their weights remain closed: mathematicians cannot inspect their chain-of-thought (CoT) to see how they reason, let alone study the underlying mechanisms.

We want **open-source models to become reliable research assistants for mathematicians as well**. Open mathematical problems are an ideal proving ground for evaluating a model's mathematical research capability and general intelligence: because the answers do not yet exist, benchmark contamination is impossible. Drawing from the research literature and consulting domain experts, we curated **140 explicitly posed, unsolved open problems** spanning geometry, analysis, algebra, number theory, combinatorics, graph theory, and theoretical computer science. These problems range from specialized open questions to well-known conjectures in their respective fields, providing a rigorous benchmark for frontier mathematical reasoning.

We evaluated the closed-source frontier model GPT-6.1 Sol and its predecessor GPT-5.6 Sol, three open source models: Hy4, Kimi K3.1 Pro, DeepSeek V4.1 Flash and two Chinese models Qwen4-Max and GLM-5.4. GPT-6.1 Sol stands out clearly, leading by a wide margin in single-attempt pass rate (pass@1) at just $1.55 per run—outperforming every Chinese model on both accuracy and cost. Meanwhile, GPT-5.6 Sol, Kimi K3.1 Pro, Hy4, and DeepSeek V4.1 Flash trace roughly a single cost–performance curve, where higher spend yields higher pass rates.

Notably, Hy4 achieved a major breakthrough on a 65-year-old problem in geometric tomography. In 1961, Hammer asked **how many X-rays are needed to uniquely determine a convex body**[^hammer]. In 1983, Falconer and Gardner independently proved that two directed point X-rays suffice whenever the line joining the two point sources intersects the planar convex body. The remaining case—where the line through the two sources lies completely outside the body—had remained open ever since. Across 8 independent attempts, Hy4 honestly acknowledged that it could not solve the problem 7 times, and delivered a complete proof on the remaining run.

Building on this result, Hy4 paired with HyProver—our multi-agent system for mathematical theorem proving—completely resolved the problem in arbitrary dimensions and for the broader class of $i$-chord functions. Beyond geometric tomography, Hy4 also made substantial progress on **regularity for advection–diffusion equations**, **reaction–diffusion dynamics**, and **quantum Hamiltonian complexity**.

We believe openness is fundamental to mathematical research. Through this post, we want to share the full, unvarnished process of how a frontier model lab explores open mathematical problems. To that end, we are releasing **all raw chain-of-thought trajectories**[^trajectories] of Hy4 across the 52 problems it solved—both successful runs and failed attempts—and open-sourcing **HyProver**[^ref1], which solved an additional 13 problems when paired with Hy4. We hope to explore the mathematical frontier alongside the research community in a more open and transparent way.

## Evaluation Results

Our benchmark consists of 140 genuine open mathematical problems across geometry, analysis, algebra, number theory, combinatorics, graph theory, and theoretical computer science, spanning difficulty levels from specialized open questions to well-known conjectures in their respective fields. All models had access to web search. The Chinese models (Hy4, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen4-Max, and GLM-5.4) were run under the Claude Code harness, while the GPT models were run under Codex. Each problem was run independently at least twice. Final proofs were graded by GPT-6 Astra (max) as the judge model, supplemented by human expert verification. 

### Single-Attempt Pass Rate
We measure each model's ability to produce complete, valid proofs via pass@1, with every model running at its highest supported reasoning effort.
![pass_rate.svg#800px #auto #S #R #center](https://hy-model-ap-prod-1258344703.cos.ap-guangzhou.myqcloud.com/llm-blog/default/c81a232e/2026120315322462_7ac7771baed846fef61c504f2bbeab7e.svg?q-sign-algorithm=sha1&q-ak=AKID-REDACTED-BY-ARCHIVE&q-sign-time=1796283144;2111643144&q-key-time=1796283144;2111643144&q-header-list=&q-url-param-list=&q-signature=e11d9cd8a6713daf137e251c53438e42d0367e5e) 
*!12 Figure 1: Single-attempt pass rate (pass@1) of each model across the 140 open problems.!*

### Cost and Efficiency

Figure 2 compares the average API cost per problem across models. GPT-6.1 Sol leads on both cost and performance in the upper-left corner, achieving **59.3% pass@1 at \$1.55 per run**. Four of the remaining models lie roughly along a single cost–performance frontier: DeepSeek V4.1 Flash (\$0.42, 20.4%), Hy4 (\$4.81, 26.4%), Kimi K3.1 Pro (\$11.31, 31.4%), and GPT-5.6 Sol (\$14.30, 43.9%). Qwen4-Max (\$2.79, 20.7%) and GLM-5.4 (\$7.14, 16.1%) fall below this curve.

![cost_accuracy.svg#800px #auto #S #R #center](https://hy-model-ap-prod-1258344703.cos.ap-guangzhou.myqcloud.com/llm-blog/default/c81a232e/2026120315322415_6bcf3b2d99bd114fbda030a3465933ec.svg?q-sign-algorithm=sha1&q-ak=AKID-REDACTED-BY-ARCHIVE&q-sign-time=1796283145;2111643145&q-key-time=1796283145;2111643145&q-header-list=&q-url-param-list=&q-signature=3604e86e8057883b8096951931fef11b7001b8dc) 

*!12 Figure 2: Single-attempt pass rate (pass@1) versus average API cost per problem (USD).!*

### Hallucination Rate

In mathematical research, cost and pass rate do not tell the whole story. A model that frequently claims to have "finished the proof" while hiding subtle gaps can be actively harmful: auditing a plausible-looking but flawed proof often takes more effort than working through the problem from scratch. We therefore also evaluated each model's hallucination rate (Figure 3).

Aside from GPT-6.1 Sol's commanding lead (1.2%), **only 9.5% of the solutions Hy4 claimed to be complete contained errors**—lower than Kimi K3.1 Pro (14.6%) and GPT-5.6 Sol (19.1%), while DeepSeek V4.1 Flash, Qwen4-Max, and GLM-5.4 ranged between 40.0% and 45.9%. Conversely, on runs where the problem was not solved, **Hy4 explicitly acknowledged that its proof was incomplete 95.7% of the time**, second only to GPT-6.1 Sol.

![honesty.svg#800px #auto #S #R #center](https://hy-model-ap-prod-1258344703.cos.ap-guangzhou.myqcloud.com/llm-blog/default/c81a232e/2026120315322523_4df7d24f6af473364230a33c0335459e.svg?q-sign-algorithm=sha1&q-ak=AKID-REDACTED-BY-ARCHIVE&q-sign-time=1796283145;2111643145&q-key-time=1796283145;2111643145&q-header-list=&q-url-param-list=&q-signature=137f2fa43c813cece5edb94f1eba309c646ad40d) 

*!12 Figure 3: Left: Share of proofs claimed as complete by the model that were judged to contain errors or gaps (lower is better). Right: Among submitted runs that failed to pass, the proportion in which the model openly admitted it had not solved the problem (higher is better).!*

## Highlighted Case Studies

### 1. Can Two Directed Point X-Rays Uniquely Determine a Convex Body?

Geometric tomography studies how to reconstruct geometric objects from lower-dimensional data such as cross-sections, projections, X-rays, or chord functions. In 1961, Hammer posed a foundational question in the field: how many X-rays are required to uniquely determine a convex body? For point-source X-rays, Falconer and Gardner independently proved in 1983 that two directed X-rays suffice whenever the line connecting the two point sources intersects the planar convex body; in 1986, Volčič showed that directed X-rays from any three non-collinear point sources always determine a planar convex body. The remaining case—where the line through the two sources is disjoint from the convex body—had stayed open.

> **Geometric Tomography, Problem 5.1**[^ref2]
>
> Let $K\subset \mathbb{R}^2$ be a convex body and $p\in \mathbb{R}^2$. Define the directed point X-ray $D_p K(u)$ as the length of the intersection of $K$ with the ray emanating from $p$ in direction $u$ (distinguishing $u$ from $-u$). Let $p_1, p_2\in \mathbb{R}^2$ be two distinct points such that the line through $p_1$ and $p_2$ is disjoint from $K$. Is $K$ uniquely determined among all planar convex bodies by $D_{p_1}K$ and $D_{p_2}K$?

Hy4's answer is **no**. It constructed two distinct planar convex bodies that yield identical directed X-ray measurements in every direction from both point sources[^solution032].

The proof is remarkably elegant, forging an unexpected bridge between distant branches of mathematics. Observing that translating each chord cut by a ray along that same ray preserves its length—and hence leaves the X-ray reading from that source unchanged—Hy4 chooses one such translation for each point source, which in suitable coordinates take the form of two area-preserving shears $V$ and $H$. Whenever $V(A)=H(A)$, this common image preserves the data of region $A$ from both sources. In this way, a problem in geometric tomography is transformed into a problem in dynamical systems: finding an invariant domain for the area-preserving map $T=H^{-1}\circ V$.

Hy4 computes that $T$ has an elliptic fixed point near $(0,1)$ with nonzero Birkhoff twist coefficient $81/35\ne 0$. Using Baker's lower bound on linear forms in logarithms to choose a rotation number satisfying a Diophantine condition, Hy4 applies Moser's twist theorem to obtain a shrinking sequence of invariant closed curves encircling the fixed point. Mapping back to the original plane and rescaling, both the curves and their sheared images converge in $C^2$ to ellipses, and therefore enclose strictly convex bodies at sufficiently small scales. Because the shear displaces a nonempty chord by a nonzero amount, the two convex bodies are genuinely distinct.

Building on this construction, HyProver solved another problem in the benchmark on its very first attempt—the general version of the same question[^solution034]. The general proof retains the core idea, but requires substantially more technical machinery to handle weighted chord data with arbitrary positive exponents and to lift the planar counterexample to higher dimensions.

> **Geometric Tomography, Problem 6.1**[^ref2]
>
> Let $n\ge 2$ and $\alpha>0$. For a convex body $K\subset\mathbb{R}^n$, a point $p\in \mathbb{R}^n$, and a unit direction $u\in \mathbb{S}^{n-1}$, define the $\alpha$-chord function of $K$ at $p$ by
>
> $$\rho(u)=\alpha\int_{\mathbb{R}}\mathbf{1}_{\{p+tu\in K\}}\,|t|^{\alpha-1}\,dt.$$
>
> Let $p_1, p_2\in \mathbb{R}^n$ be two distinct points. Is $K$ uniquely determined among all convex bodies by its $\alpha$-chord functions at $p_1$ and $p_2$?

### 2. Does Diffusion Guarantee Regularity in a Rough 2D Velocity Field?

The advection–diffusion equation models a dye being carried by a fluid flow while simultaneously diffusing outward. When the velocity field is smooth, diffusion immediately improves the regularity of the concentration profile for positive times. When the velocity field is merely square-integrable, a fundamental question arises: must a solution with square-integrable initial concentration still automatically acquire finite gradient energy? In their study of well-posedness under rough velocity fields, Bonicatto, Ciampa, and Crippa specifically raised the two-dimensional case and asked whether counterexamples persist even when the flow is time-independent[^bonicatto].

> **Bonicatto–Ciampa–Crippa Problem**
>
> Consider $\partial_t u+\operatorname{div}(bu)=\Delta u$ on the two-dimensional torus, where $b$ is a square-integrable, divergence-free velocity field. Does there exist a distributional solution $u$ whose spatial $L^2$ norm remains bounded over finite time, yet whose spacetime $L^2$ integral of the gradient diverges? Does such an example still exist if the velocity field $b$ is time-independent?

**Hy4 + HyProver constructed a time-independent velocity field that answers both questions simultaneously**[^solution092]. For this flow, there exists an initial datum for which the advection–diffusion equation admits one solution with finite gradient energy and another solution that retains spatial singularities at every positive time. This example demarcates the sharp boundary of diffusive regularization in rough 2D flows and simultaneously demonstrates non-uniqueness of distributional solutions.

### 3. Does Reaction–Diffusion Flatten Level Sets Uniformly?

Reaction–diffusion equations describe processes in which a substance grows or decays locally while diffusing through space. Their long-time dynamics focus on how fast propagation occurs and what shape the moving interface assumes. Hamel and Rossi[^hamel-rossi] posed a global question: if the initial interface becomes progressively flatter at infinity—even if its height is unbounded—do the evolving level sets flatten out uniformly across all of space?

> **Hamel–Rossi Flattening Conjecture**
>
> Consider the reaction–diffusion equation $u_t=\Delta u+f(u)$ on $\mathbb{R}^n$ ($n\ge 2$), where $f\in C^1([0,1])$ and $f(0)=f(1)=0$. Assume that the equation admits a planar traveling wave with positive speed connecting $1$ to $0$. Take initial data $u(0,x',x_n)=\mathbf{1}_{\{x_N\le\gamma(x')\}}$, where $\gamma$ is locally bounded, continuously differentiable outside some compact set, and satisfies $\nabla\gamma(x')\to 0$ as $|x'|\to\infty$.
>
> Let $X_\lambda(t,x')$ denote the height of the level set $u=\lambda$ at horizontal position $x'$. Then as $t\to\infty$, for every fixed $\lambda_0\in(0,1)$, the horizontal slope $|\nabla_{x'}X_\lambda(t,x')|$ converges to zero uniformly over all $x'\in\mathbb{R}^{n-1}$ and $0<\lambda\le\lambda_0$. Moreover, the horizontal gradient $\nabla_{x'}u(t,x)$ converges to zero uniformly on all of $\mathbb{R}^n$.

**Hy4 + HyProver proved this conjecture and went further, extending the result to all concentration levels**[^solution080]. Specifically, Hy4 showed that for any arbitrarily small slope threshold, there is a single time beyond which the slope of every level set stays below that threshold—uniformly over all spatial locations and all concentration levels, no matter how close to $0$ or $1$. The proof requires neither the positive-speed planar traveling wave assumption nor any bound on the height of the initial interface.

### 4. Can Unweighted Two-Qubit Stoquastic Interactions Capture StoqMA Complexity?

Computing the ground-state energy of quantum many-body systems is a central challenge in quantum physics and quantum computing. Ever since Kitaev laid the foundations of Hamiltonian complexity theory, identifying the "minimal physical models" capable of capturing quantum computational complexity has remained a major theme. Among these, stoquastic Hamiltonians—which avoid the "quantum sign problem"—serve as the core model for studying the power of quantum Monte Carlo simulation and quantum annealing, corresponding to the complexity class StoqMA.

Previous 2-local hardness proofs for StoqMA relied on finely tuned coupling weights across different sites; only recently was it shown that unweighted 3-qubit stoquastic interactions achieve StoqMA-completeness[^Hecker], whereas the 1-qubit case is trivial. Because physical spin couplings are predominantly two-body, a natural minimal-locality question arises: if we eliminate weight tuning entirely and place the exact same fixed two-qubit interaction on every edge, can the connectivity of a directed graph alone capture the full complexity of StoqMA?

> **Fixed Unweighted Two-Qubit Stoquastic Graph Hamiltonian Problem**
>
> Let $h$ be a fixed $4\times 4$ real symmetric matrix whose off-diagonal entries are all non-positive. Given a set of loopless directed edges $E\subseteq[m]\times[m]$ on $m$ qubits, apply $h$ with uniform weight $1$ on each directed edge to form the total Hamiltonian
>
> $$H_E=\sum_{(u,v)\in E}h_{uv}.$$
>
> Let $\lambda_{\min}(H_E)$ denote the smallest eigenvalue of $H_E$ over the full Hilbert space $(\mathbb{C}^2)^{\otimes m}$. Does there exist a fixed matrix $h$ such that, promised an inverse-polynomial energy gap $b-a\ge 1/\text{poly}(N)$ (where $a, b$ are rational thresholds and $N$ is the instance encoding length with the number of qubits given in unary), deciding whether $\lambda_{\min}(H_E)\le a$ or $\lambda_{\min}(H_E)\ge b$ is StoqMA-complete?

**Hy4 + HyProver resolved this problem and strengthened the promise gap of the hard instances to a constant**[^solution072]. Hy4 explicitly constructed the rational matrix in the computational basis

$$
h_{\star}=
\begin{pmatrix}
3/2 & 0 & -1 & 0 \\
0 & -1 & 0 & 0 \\
-1 & 0 & 0 & 0 \\
0 & 0 & 0 & 10
\end{pmatrix},
$$

and proved that placing $h_{\star}$ with unit weight on distinct directed edges already makes the full-space ground-state energy problem StoqMA-complete, with a promise gap of at least $1$. The proof requires no coupling weight tuning, no parallel directed edges, no fixed-state ancilla qubits, and no subspace restrictions—the directed-graph topology of two-body couplings alone suffices to simulate arbitrary StoqMA computations at a uniform energy scale. It also establishes that any efficiently approximable two-qubit stoquastic graph problem lies in StoqMA.

## Looking Ahead

Open mathematical problems offer a natural out-of-distribution test of model intelligence and a rigorous benchmark of progress. At the same time, we do not see the goal of AI for mathematics as replacing mathematicians to grind through problems. Rather, we want **AI to be a capable research assistant for mathematicians**—helping search scattered literature, explore candidate proof strategies, and verify technical details—freeing researchers from tedious trial and error so they can focus on what genuinely demands human judgment: asking the right questions, choosing research directions, and recognizing what matters.

To be a trustworthy assistant, openness is essential. Mathematicians need to see how a model arrives at its conclusions step by step in order to understand them and build upon them. That is why we are sharing our model's mathematical capabilities as openly as possible: **releasing the Hy4 model weights**[^weights], **publishing the full reasoning trajectories**[^trajectories], and **open-sourcing HyProver**[^ref1], so that every proof can be inspected, reproduced, and improved. We hope Hy4 can serve as an open, honest, and readily accessible research companion for mathematicians.

Beyond continuing to push the frontier of mathematical intelligence, we will also keep improving the day-to-day research experience. First is **rigor**: ensuring every logical step holds up under scrutiny, every cited theorem has its hypotheses verified, and the model candidly admits when it gets stuck. Second is **readability**: writing proofs that are clearly structured and coherent, so mathematicians can read and verify them quickly rather than wading through a wall of machine-oriented derivations.

[^hammer]: Hammer P C. The X-Ray Problems: Problem 2[C]//Klee V, ed. Convexity. Providence, RI: American Mathematical Society, 1963: 498-499. <https://www.ams.org/books/pspum/007/pspum007-endmatter.pdf#page=18>.

[^trajectories]: Tencent Hy4. Results of benchmark HYM140: Hy4 trajectories[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/blob/main/AI4Science/Results%20of%20benchmark%20HYM140/README.md#hy4-trajectories>.

[^ref1]: Tencent Hy4. HyProver[CP/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/hyprover>.

[^ref2]: Gardner R J. Geometric tomography[M]. 2nd ed. Cambridge: Cambridge University Press, 2006. DOI: [10.1017/CBO9781107341029](https://doi.org/10.1017/CBO9781107341029).

[^solution032]: Hy4. Two directed X-rays with a source line disjoint from the body (HYM032)[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/Results%20of%20benchmark%20HYM140/52%20open%20mathematical%20problems%20solved%20by%20Hy4/HYM032>.

[^solution034]: HyProver. A weighted-shear construction for two-source chord nonuniqueness (HYM034)[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/Results%20of%20benchmark%20HYM140/13%20more%20open%20mathematical%20problems%20solved%20by%20HyProve/HYM034>.

[^bonicatto]: Bonicatto P, Ciampa G, Crippa G. Weak and parabolic solutions of advection–diffusion equations with rough velocity field[J]. Journal of Evolution Equations, 2024, 24(1): 1. DOI: [10.1007/s00028-023-00919-6](https://doi.org/10.1007/s00028-023-00919-6). [§3.1, Q5](https://link.springer.com/article/10.1007/s00028-023-00919-6#Sec10).

[^solution092]: HyProver. Nonparabolic solutions of planar advection–diffusion with an autonomous L² drift (HYM092)[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/Results%20of%20benchmark%20HYM140/13%20more%20open%20mathematical%20problems%20solved%20by%20HyProve/HYM092>.

[^hamel-rossi]: Hamel F, Rossi L. Spreading, flattening, and logarithmic lag for reaction-diffusion equations in ℝᴺ: Old and new results[J/OL]. EMS Surveys in Mathematical Sciences, 2024-09-24. DOI: [10.4171/EMSS/85](https://doi.org/10.4171/EMSS/85). [Conjecture 3.4](https://arxiv.org/pdf/2307.03555v2#page=22).

[^solution080]: HyProver. Uniform flattening for asymptotically horizontal subgraphs (HYM080)[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/Results%20of%20benchmark%20HYM140/13%20more%20open%20mathematical%20problems%20solved%20by%20HyProve/HYM080>.

[^Hecker]: Hecker E. The Complexity of Single-Interaction Hamiltonians. arXiv:2609.39592, Section 10.

[^solution072]: HyProver. Fixed unweighted two-qubit stoquastic graph simulations (HYM072)[EB/OL]. <https://github.com/Tencent-Hunyuan/Hyra-results/tree/main/AI4Science/Results%20of%20benchmark%20HYM140/13%20more%20open%20mathematical%20problems%20solved%20by%20HyProve/HYM072>.

[^weights]: Tencent Hy4. Hy4: Model weights[EB/OL]. <https://huggingface.co/tencent/Hy4/tree/main>.
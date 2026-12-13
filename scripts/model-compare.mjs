/**
 * 两模型对照（/choose/）的纯函数：浏览器与 Node 测试共用。
 *
 * 规则（与页面「综合分怎么算」一一对应）：
 *
 * 1. 领域目录 catalog(D)：use-case 文件 benchmarks 里声明的评估 ∪ dimensions 引用的评估 ∪ catalog 数组列出的评估。
 *    catalog 是按评估档案（名称、简介、官方来源）逐项筛出的「这一类真实工作」的评估，见各 use-case 的 catalog_note；
 *    没有列出的评估不会被猜进领域。
 * 2. 计分规则 rule(B)（决定能否进入 0–100 综合分）：
 *    - use-case 已声明的评估：沿用其声明；comparison 必须是 cross_model，unit/metric/min/max 齐全。
 *    - 其余目录评估：评估档案 metrics 里恰好有一个「有固定上下界」的指标（range=[min,max]，单位已写明），
 *      且不是 Elo / 胜率 / 竞技场这类相对读数，才用它换算；否则只列原始分数，不进综合分（也不按 0 计）。
 * 3. 权重 cite(B)：至少有一条 B 记录的不同官方发布数（同一发布多个变体只算一次）。
 * 4. 每个模型在每项可计分评估上的状态：
 *    - value：有已核验、官方公布、单位与指标都对得上的数值 → 换算到 0–100；
 *    - missing：完全没有这项评估的记录 → 表格显示「-」，综合分按 0 计；
 *    - pending：只有官方配图里尚未转录的读数（或官方未公布数值）→ 显示「-」，但这一项整体退出这组对照（不按 0）；
 *    - other：有数值但版本、单位或指标对不上 → 这一项整体退出这组对照（不拿真实分数去比假 0）。
 * 5. 综合分 = Σ cite(B)·score(M,B) / Σ cite(B)，Σ 取「本领域全部可计分评估」减去这组对照里整体退出的项。
 *    缺失项的权重不会挪给模型报告过的评估——没报告就是拉低综合分。
 */

import { isSelfReportEvidence, selfReportExclusionReasons } from "./evidence-view.mjs";

const unitOf=u=>u==='%'?'percent':String(u||'').trim().toLowerCase();
const canonMetric=m=>String(m||'').trim().toLowerCase().replace(/-/g,'_').replace(/^pass_at_(\d+)$/,'pass@$1');
/** 「任务通过率」一族：在代码与 Agent 评测里是同一种读数的不同叫法 */
const PASS_FAMILY=['pass_rate','resolve_rate','resolved_rate','task solve rate','pass@1','accuracy','percent_solved','test_pass_rate','task_pass_rate','success_rate','task_success_rate','task_completion_rate','resolution_rate','exact_match','em'];
/** avg@k：k 次采样的平均正确率，就是 pass@1 的多次采样估计，与正确率同一读数（pass@k、cons@k 不是） */
const inPassFamily=m=>PASS_FAMILY.includes(m)||/^avg@\d+$/.test(m);
const normLabel=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
/** Elo、胜率、竞技场分数依赖对手或题池，没有固定 0–100 意义，不换算 */
const RELATIVE=/elo|win.?rate|win.?or.?tie|arena|preference|胜率|对战/i;
const RULE_KEYS=['unit','metric','min','max'];
/**
 * 计分规则登记表（data/compare-rules.json，构建期读入后传给 domainCatalog）：
 *   rules[id] = {decision:'score', unit, metric, min, max, direction, basis} —— 档案没写上下界、但官方主指标明确唯一（正确率 / 通过率 / 解决率）时补的换算规则；
 *   rules[id] = {decision:'reference', reason} —— 逐项核对后明确只作参考（Elo、胜率、双主指标、厂商内部题集等）；
 *   metric_aliases[id] = [官方同义写法…] —— 账本里记录的指标原文，与计分口径是同一个读数（只认整串，不做模糊匹配，单语言切片等不收）。
 */
let RULES={rules:{},metric_aliases:{}};
export function setCompareRules(r){RULES={rules:r?.rules||{},metric_aliases:r?.metric_aliases||{},single_version:r?.single_version||{}};}
const aliasesOf=id=>(RULES.metric_aliases[id]||[]).map(normLabel);
const validRule=r=>r&&RULE_KEYS.every(k=>r[k]!==null&&r[k]!==undefined&&r[k]!=='')&&Number.isFinite(r.min)&&Number.isFinite(r.max)&&r.max>r.min;

/** use-case 已声明评估的计分规则；返回 {rule} 或 {reason} */
export function ruleFromUseCase(r,id){
  if(!r||r.comparison!=='cross_model')return {reason:'仅作参考：各家题目、裁判或口径不统一'};
  if(!validRule(r))return {reason:'没有可靠的 0–100 换算范围'};
  return {rule:{unit:unitOf(r.unit),metric:canonMetric(r.metric),min:r.min,max:r.max,direction:r.direction||'higher',allowNullMetric:true,aliases:aliasesOf(id),source:'use-case'}};
}
/** 登记表里的逐项决定；没有登记返回 null */
export function ruleFromRegistry(id){
  const r=RULES.rules[id];if(!r)return null;
  if(r.decision==='reference')return {reason:r.reason||'仅作参考'};
  if(r.decision==='score'&&validRule(r))return {rule:{unit:unitOf(r.unit),metric:canonMetric(r.metric),min:r.min,max:r.max,direction:r.direction==='lower'?'lower':'higher',allowNullMetric:r.allow_null_metric!==false,aliases:aliasesOf(id),source:'registry'}};
  return null;
}
/** 评估档案 metrics 推出的计分规则；返回 {rule} 或 {reason} */
export function ruleFromEntity(ent,id){
  const ms=(ent?.metrics||[]).filter(m=>m&&typeof m==='object');
  const bounded=ms.filter(m=>Array.isArray(m.range)&&m.range.length===2&&Number.isFinite(m.range[0])&&Number.isFinite(m.range[1])&&m.range[1]>m.range[0]&&m.unit&&m.id&&!RELATIVE.test(m.id+' '+(m.name||'')));
  if(bounded.length!==1)return {reason:bounded.length?'评估档案有多个可换算指标，无法确定用哪一个':'评估档案没有写明固定上下界，不换算成 0–100'};
  const m=bounded[0];
  // 档案只声明了这一个指标时，未写指标名的记录才视为这个指标
  return {rule:{unit:unitOf(m.unit),metric:canonMetric(m.id),min:m.range[0],max:m.range[1],direction:m.direction==='lower'?'lower':'higher',allowNullMetric:(ent.metrics||[]).length===1,aliases:aliasesOf(id),source:'benchmark'}};
}

/**
 * 引用次数：不同官方发布数。
 * 默认保持账本原始计数，quality='verified' 时只把通过共享自报判定、有来源 URL、A/B 来源等级的记录计入权重。
 * 同一发布的多个变体仍只算一次，避免热门发布或重复录入放大权重。
 */
export function citationCounts(releases,benchIds,{quality='all'}={}){
  const out=Object.fromEntries(benchIds.map(id=>[id,0]));
  for(const r of releases||[]){
    const entries=r.evidence||r.benchmark_evidence||[];
    const eligible=quality==='verified'?entries.filter(e=>isSelfReportEvidence(e)&&Boolean(e.url||e.source_url)&&['A','B'].includes(e.source_tier)):entries;
    const seen=new Set(eligible.map(e=>e.benchmark_id));
    for(const id of benchIds)if(seen.has(id))out[id]++;
  }
  return out;
}

/**
 * 领域目录。
 * @param useCase   data/use-cases/*.json
 * @param entities  {id:{name,metrics}}
 * @param cites     {id: 引用次数}（需覆盖全部候选 id）
 * @returns [{id,name,cite,source,eligible,rule,reason}]，按 cite 降序
 */
export function domainCatalog(useCase,entities,cites){
  const ids=new Set(Object.keys(useCase?.benchmarks||{}));
  for(const d of useCase?.dimensions||[])for(const id of d.benchmarks||[])ids.add(id);
  const declared=new Set(ids);
  for(const id of useCase?.catalog||[])ids.add(id);
  return [...ids].map(id=>{
    const uc=useCase.benchmarks?.[id];
    // 先看 use-case 声明，再看逐项登记表，最后才从评估档案的指标声明推导
    const {rule,reason}=uc?ruleFromUseCase(uc,id):(ruleFromRegistry(id)||ruleFromEntity(entities?.[id],id));
    if(rule&&RULES?.single_version?.[id])rule.singleVersion=true;
    return {id,name:uc?.name||entities?.[id]?.name||id,cite:cites?.[id]||0,source:declared.has(id)?'use-case':'catalog',eligible:Boolean(rule),rule:rule||null,reason:reason||null};
  }).sort((a,b)=>b.cite-a.cite||Number(b.eligible)-Number(a.eligible)||a.name.localeCompare(b.name));
}

export function metricMatches(e,rule){
  const m=canonMetric(e.metric);
  if(!m)return Boolean(rule.allowNullMetric);
  if(m===rule.metric)return true;
  if((rule.aliases||[]).includes(normLabel(e.metric)))return true;
  return inPassFamily(rule.metric)&&inPassFamily(m);
}
/** 记录在该规则下能否计分；返回不能的原因（面向读者）或 null */
export function rowIssue(e,rule){
  if(e.status!=='verified'||e.score_status!=='reported'||!Number.isFinite(e.value))return 'pending';
  const excluded=selfReportExclusionReasons(e);
  if(excluded.includes('comparison_cited'))return '来自其他厂商的对比引用，不算该模型自报';
  if(excluded.includes('include_in_self_report_false'))return '该记录已标记为不进入自报成绩';
  if(excluded.includes('include_in_performance_false'))return '该记录已标记为不参与表现统计';
  if(!rule)return '仅作参考';
  if(unitOf(e.unit)!==rule.unit)return '单位与计分口径不同';
  if(!metricMatches(e,rule))return '指标与计分口径不同';
  if(e.value<rule.min||e.value>rule.max)return '数值超出换算范围';
  return null;
}
export function normalizedValue(e,rule){
  const n=100*(e.value-rule.min)/(rule.max-rule.min);
  return rule.direction==='lower'?100-n:n;
}
/** 记录是否属于「官方配图尚未转录 / 官方未公布数值」 */
export const isPending=e=>e.status!=='verified'||e.score_status!=='reported'||!Number.isFinite(e.value);

/**
 * 评测版本：从官方写法里取出版本号（v6、2.0、4.0 等），2 与 2.0 视为同一版本；
 * 没有版本号时取第一个词（如 Public、strict）。日期区间不当作版本号。
 */
/**
 * 会改变分数含义的测试条件：有无工具 / 联网、上下文管理策略、计分方式（partial / strict / binary）、
 * 子集（offline、text-only、image、full set、Diamond、Verified、Public、Pro）。
 * 版本相同但条件不同的分数不配对。
 */
const COND=[
  ['无工具',/\b(?:no|without|w\/o)[\s.\-]*(?:tools?|python|ci|search)\b|\bwithout\s*\/\s*with\b/],
  ['有工具',/(?:\b(?:with|w\/|w\.)[\s.\-]*(?:tools?|python|ci|search)\b|\bpython\s*\+\s*search\b|\bsearch\s*\(|\+\s*code\b)/],
  ['无上下文管理',/\b(?:no|without|w\/o)\s+context\s+manag/],
  ['上下文管理',/(?<!no\s|without\s|w\/o\s)\bcontext\s+manag/],
  ['discard',/\bdiscard/],
  ['partial',/\bpartial\b/],['strict',/\bstrict\b/],['binary',/\bbinary\b/],['loose',/\bloose\b/],
  ['offline',/\boffline\b/],['text',/\btext[\s\-]*(?:only|subset)\b|^text\b|\btext\s*\(/],['image',/\bimage\b/],['full',/\bfull[\s\-]*set\b/],
  ['diamond',/\bdiamond\b/],['main',/\bmain\b/],['extended',/\bextended\b/],['verified',/\bverified\b/],['public',/\bpublic\b/],['pro',/(?:^|[\s,(])pro(?:\b(?!\s*max)|$)/],
];
const DATE=/\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b20\d\d[.\-\/]\d{1,2}\b|\b\d{2}\.\d{2}\s*-\s*\d{2}\.\d{2}\b|\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+20\d\d\b/g;
/** 记录在指标原文里的计分方式（如「Computer use across desktop apps (partial)」、partial_score）同样是测试条件 */
const SCORING_MODE=[['partial',/(?:^|[^a-z])partial(?:[^a-z]|$)/],['binary',/(?:^|[^a-z])binary(?:[^a-z]|$)/]];
export function variantOf(e){
  const raw=String(e.variant||'').trim().toLowerCase();
  const met=String(e.metric||'').trim().toLowerCase();
  const mtags=SCORING_MODE.filter(([t,re])=>re.test(met)&&!COND.find(([k])=>k===t)[1].test(raw)).map(([t])=>t);
  if(!raw&&!mtags.length)return '';
  const tags=[...COND.filter(([,re])=>re.test(raw)).map(([t])=>t),...mtags];
  // 子集规模、多次尝试、轮数上限：同样会改变分数含义
  const sub=raw.match(/\bn\s*=\s*(\d+)|\b(\d+)[\s-]*(?:sample|task)s?\b/);if(sub)tags.push('n'+(sub[1]||sub[2]));
  const k=raw.match(/pass@(\d+)/);if(k&&k[1]!=='1')tags.push('pass@'+k[1]);
  if(/multiple attempts|parallel test-time|best[\s-]of/.test(raw))tags.push('多次尝试');
  const t=raw.match(/(\d+)\s*turns?\b/);if(t)tags.push(t[1]+'轮');
  if(tags.includes('无上下文管理'))tags.splice(tags.indexOf('上下文管理')>>>0,tags.includes('上下文管理')?1:0);
  // v6 与 6、v1.1 与 1.1 是同一版本写法
  const v=raw.match(/\bv(\d+)(?:\.(\d+))?\b/);
  const n=v?null:raw.replace(DATE,' ').match(/(?<![\d/.\-@=])(\d{1,2})(?:\.(\d+))?(?![\d/]|-\d|\s*(?:turns?|k\b|b\b|gb|core|s\b))/);
  let base=v?v[1]+'.'+(v[2]||'0'):n?n[1]+'.'+(n[2]||'0'):'';
  // 没有版本号时，题目时间窗口也是版本的一部分（如 LiveCodeBench 不同日期区间）
  if(!base){const d=raw.match(DATE);if(d)base=d.map(x=>x.replace(/\s+/g,'')).join('~');}
  if(!base&&!tags.length)base=raw.split(/[\s,，(（;；\-]+/).find(Boolean)||'';
  return tags.length?base+'|'+tags.sort().join('+'):base;
}
const isNumericVariant=v=>/^v?\d+(?:\.\d+)?(?:\|.*)?$/.test(v)&&!v.includes('|');
const cmpVariantDesc=(a,b)=>b.localeCompare(a,undefined,{numeric:true});
const settingKey=e=>JSON.stringify([String(e.harness||e.protocol?.harness||'').trim().toLowerCase(),String(e.effort||e.protocol?.reasoning_effort||'').trim().toLowerCase()]);
const groupBy=(rows,f)=>rows.reduce((o,e)=>{(o[f(e)]??=[]).push(e);return o;},{});
const distinct=rows=>[...new Set(rows.map(e=>e.value))];
const MULTI='同一版本下有多档测试设置的分数，无法确定用哪一档';
/** 一侧单独取值：最新版本；同版本多个不同数值（多档设置）时不择优 */
const baseOf=v=>v.split('|')[0];
export function pickOne(rows){
  const vs=[...new Set(rows.map(variantOf))].sort(cmpVariantDesc);
  // 记录里有明确版本号时：取最新版本；最新版本下只有一个分数才用（旧版本的子集 / 条件不影响取最新版）
  const bases=[...new Set(vs.map(baseOf).filter(b=>isNumericVariant(b)))].sort(cmpVariantDesc);
  if(bases.length){
    const R=rows.filter(e=>baseOf(variantOf(e))===bases[0]);
    const rv=[...new Set(R.map(variantOf))];
    if(distinct(R).length===1)return {row:R[0],variant:rv.length===1?rv[0]:bases[0]};
    return {excluded:MULTI};
  }
  // 没有版本号：有工具 / 子集 / 设置等不同写法并存且分数不同，不替用户挑一个
  if(vs.length>1&&distinct(rows).length>1)return {excluded:MULTI};
  const v=vs.find(Boolean)??'';
  const R=rows.filter(e=>variantOf(e)===v);
  if(distinct(R).length===1)return {row:R[0],variant:v};
  return {excluded:MULTI};
}
/** 两侧都有可计分记录：必须在同一个写明的版本上配对 */
export function pairBench(rowsA,rowsB,{singleVersion=false}={}){
  // 登记表标明「只有一个公开版本」的评估（如 HumanEval 164 题）：双方都没写版本也视为同一版本；写了版本 / 条件的仍须一致
  const keep=v=>singleVersion||Boolean(v);
  const va=new Set(rowsA.map(variantOf).filter(keep)),vb=new Set(rowsB.map(variantOf).filter(keep));
  const common=[...va].filter(v=>vb.has(v)).sort(cmpVariantDesc);
  const raw=rows=>[...new Set(rows.map(e=>String(e.variant||'').trim()).filter(Boolean))].join('、');
  if(!common.length)return {excluded:[...va].some(Boolean)&&[...vb].some(Boolean)?'双方报告的评测版本或测试条件不同（'+raw(rowsA)+' / '+raw(rowsB)+'），不能直接对照':'至少一方没有写明评测版本，不能确认是同一版本'};
  const v=common[0];
  const A=rowsA.filter(e=>variantOf(e)===v),B=rowsB.filter(e=>variantOf(e)===v);
  const da=distinct(A),db=distinct(B);
  if(da.length===1&&db.length===1)return {a:A[0],b:B[0],variant:v};
  const sa=groupBy(A,settingKey),sb=groupBy(B,settingKey);
  const same=Object.keys(sa).filter(k=>sb[k]&&k!=='["",""]'&&distinct(sa[k]).length===1&&distinct(sb[k]).length===1);
  if(same.length===1)return {a:sa[same[0]][0],b:sb[same[0]][0],variant:v};
  return {excluded:MULTI};
}

/** 不计入项按真实原因汇总，带项数（结论区与「无法综合对比」共用，不能一律写成「尚未转录」） */
const KIND_TEXT={pending:'官方配图尚未转录出数值',condition:'双方的评测版本或测试条件不同',version:'有一方没写明评测版本',multi:'同一版本下有多档测试设置、无法确定用哪一档',metric:'记录的单位或指标对不上'};
export function excludedText(by){
  return Object.keys(KIND_TEXT).filter(k=>by?.[k]).map(k=>`${by[k]} 项因${KIND_TEXT[k]}`).join('，');
}
/** 一侧在某评估上的原始记录分类 */
function sideRows(m,id,rule){
  const rows=(m?.evidence||[]).filter(e=>e.benchmark_id===id);
  const usable=rule?rows.filter(e=>!rowIssue(e,rule)):[];
  const pending=rows.filter(isPending);
  const other=rows.filter(e=>!usable.includes(e)&&!pending.includes(e));
  return {rows,usable,pending,other};
}
const val=(row,rule,variant)=>({state:'value',row,variant,n:normalizedValue(row,rule)});
const TIE=0.05;

/**
 * 两模型对照主函数。
 * @param domain {title, catalog:[domainCatalog() 项]}
 * @param A,B    {key,name,evidence:[...]}
 * @returns {rows, scored, reference, composite, reason, eligibleCount}
 *   rows: 可计分评估（全部列出），每项 {id,name,cite,status:'scored'|'excluded',a,b,weight,winner,reason}
 *         a/b: {state:'value'|'missing'|'pending'|'other', n?, row?, rows?}
 *   reference: 目录里不可计分的评估中至少一方有记录的项 {id,name,cite,a:rows,b:rows,reason}
 */
export function headToHead(domain,A,B){
  const cat=domain?.catalog||[];
  const eligible=cat.filter(c=>c.eligible);
  const rows=[],reference=[];
  let referenceEmpty=0;
  for(const c of cat){
    const sa=sideRows(A,c.id,c.rule),sb=sideRows(B,c.id,c.rule);
    if(!c.eligible){
      if(sa.rows.length||sb.rows.length)reference.push({id:c.id,name:c.name,cite:c.cite,a:sa.rows,b:sb.rows,reason:c.reason,linkable:c.linkable});
      else referenceEmpty++;
      continue;
    }
    const base={id:c.id,name:c.name,cite:c.cite,rule:c.rule,linkable:c.linkable};
    const stateOf=s=>s.usable.length?null:s.rows.length===0?{state:'missing'}:s.pending.length&&!s.other.length?{state:'pending',rows:s.rows}:{state:'other',rows:s.rows};
    let a=stateOf(sa),b=stateOf(sb),reason=null,variant=null;
    if(!a&&!b){
      const p=pairBench(sa.usable,sb.usable,{singleVersion:c.rule?.singleVersion});
      if(p.excluded){reason=p.excluded;a={state:'other',rows:sa.usable};b={state:'other',rows:sb.usable};}
      else{a=val(p.a,c.rule,p.variant);b=val(p.b,c.rule,p.variant);variant=p.variant;}
    }else{
      for(const [s,who] of [[sa,'a'],[sb,'b']]){
        if((who==='a'?a:b))continue;
        const p=pickOne(s.usable);
        if(p.excluded){reason=p.excluded;if(who==='a')a={state:'other',rows:s.usable};else b={state:'other',rows:s.usable};}
        else{const v=val(p.row,c.rule,p.variant);if(who==='a')a=v;else b=v;}
      }
    }
    // 任一侧是待转录或口径不同：整项退出这组对照（不按 0，也不拿真实分数比假 0）
    const blocked=[a,b].find(x=>x.state==='pending'||x.state==='other');
    if(blocked&&!reason)reason=blocked.state==='pending'?'有一方的分数只在官方配图里，尚未转录出数值':'有一方的记录版本、单位或指标对不上';
    const status=blocked?'excluded':'scored';
    // 不计入的原因类别：供结论区按真实原因汇总（不能一律写成「尚未转录」）
    const kind=status!=='excluded'?null:reason===MULTI?'multi':/版本或测试条件不同/.test(reason)?'condition':/没有写明评测版本/.test(reason)?'version':blocked.state==='pending'&&[a,b].every(x=>x.state!=='other')?'pending':'metric';
    const na=a.state==='value'?a.n:0,nb=b.state==='value'?b.n:0;
    rows.push({...base,status,kind,a,b,variant,reason,na,nb,diff:na-nb,
      // 只在双方都有真实数值时标胜负；「有分 vs 缺失」靠「计 0」提示，不画胜者
      winner:status==='scored'&&a.state==='value'&&b.state==='value'&&Math.abs(na-nb)>1e-9?(na>nb?'a':'b'):null});
  }
  const scored=rows.filter(r=>r.status==='scored');
  const total=scored.reduce((s,r)=>s+r.cite,0);
  for(const r of rows)r.weight=r.status!=='scored'?0:total>0?r.cite/total:1/scored.length;
  let composite=null,reason=null;
  const byKind={};for(const r of rows)if(r.status==='excluded')byKind[r.kind]=(byKind[r.kind]||0)+1;
  if(!A||!B)reason='请选择两个模型';
  else if(A.key&&A.key===B.key)reason='请选择两个不同的模型';
  else if(!eligible.length)reason='这一领域还没有可以换算成 0–100 分的评估';
  else if(!scored.length)reason='这一领域的可计分评估在这组对照里都不计入（'+excludedText(byKind)+'），无法综合对比';
  else{
    const a=scored.reduce((s,r)=>s+r.weight*r.na,0),b=scored.reduce((s,r)=>s+r.weight*r.nb,0);
    const has=w=>scored.filter(r=>r[w].state==='value').length;
    composite={a,b,n:scored.length,of:eligible.length,excluded:rows.length-scored.length,excludedBy:byKind,hasA:has('a'),hasB:has('b'),
      both:scored.filter(r=>r.a.state==='value'&&r.b.state==='value').length,
      single:eligible.length===1?eligible[0]:null,winner:Math.abs(a-b)<TIE?null:a>b?'a':'b',diff:a-b,equalWeights:total===0,totalCite:total};
  }
  return {rows,reference,referenceEmpty,composite,reason,eligibleCount:eligible.length,catalogSize:cat.length};
}

/** 排名只使用构建时全库拟合的能力值。缺少任何要求的领域时保留候选、留空分数。 */
export function rankModels(domains, models) {
  const overall = Array.isArray(domains);
  const requested = overall ? domains : [domains];
  const active = overall ? requested.filter(d => d && !d.estMeta.reference && !d.estMeta.insufficient) : requested;
  const rows = models.map(model => {
    const estimates = active.map(d => d?.est?.[model.key]);
    const usable = estimates.filter((e, i) => e?.n >= 2 && active[i].rankingKeys?.includes(model.key)
      && !active[i].estMeta.reference && !active[i].estMeta.insufficient);
    const complete = active.length > 0 && usable.length === active.length;
    const mean = field => complete ? usable.reduce((sum, e) => sum + e[field], 0) / usable.length : null;
    return {model, score: mean('idx'), low: mean('lo'), high: mean('hi'),
      evidenceCount: estimates.reduce((sum, e) => sum + (e?.n || 0), 0),
      covered: usable.length, rank: null};
  });
  rows.sort((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.model.key.localeCompare(b.model.key));
  let previous;
  let rank;
  for (const [i, row] of rows.entries()) {
    if (row.score === null) break;
    if (row.score !== previous) rank = i + 1;
    row.rank = rank;
    previous = row.score;
  }
  return {models: rows, active: active.map(d => d.title), overall};
}

/** 最大连通分量由全库观测决定，共享协议的评测项连接模型。 */
export function connectedRankingKeys(observations) {
  const groups = new Map();
  const parent = new Map();
  function root(key) {
    while (parent.get(key) !== key) {
      parent.set(key, parent.get(parent.get(key)));
      key = parent.get(key);
    }
    return key;
  }
  const firstModel = new Map();
  for (const {key, item} of observations) {
    if (!parent.has(key)) parent.set(key, key);
    if (!firstModel.has(item)) firstModel.set(item, key);
    else parent.set(root(key), root(firstModel.get(item)));
  }
  for (const key of parent.keys()) {
    const group = root(key);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(key);
  }
  return [...groups.values()].map(keys => keys.sort()).sort((a, b) => b.length - a.length || a[0].localeCompare(b[0]))[0] || [];
}
/** 读写 URL：task / a / b（模型 key = releaseId--modelId） */
export function readCompareParams(params,useCases,models){
  const task=useCases?.[params.get('task')]?params.get('task'):Object.keys(useCases||{})[0]||'';
  // 同一模型在多篇发布里出现时已合并，旧 key 通过 aliases 仍能打开
  const ok=k=>models.some(m=>m.key===k)?k:(models.find(m=>(m.aliases||[]).includes(k))?.key||'');
  const listed=(params.get('models')||'').split(',').map(ok).filter(Boolean);
  const unique=[...new Set(listed)];
  const result={task,a:ok(params.get('a')||'')||unique[0]||'',b:ok(params.get('b')||'')||unique[1]||''};
  Object.defineProperty(result,'models',{value:unique,writable:true,enumerable:false});
  return result;
}
export function compareParams(s){const p=new URLSearchParams();if(s.task)p.set('task',s.task);const all=[...(s.models||[]),s.a,s.b].filter(Boolean);const unique=[...new Set(all)];if(unique.length>2)p.set('models',unique.join(','));else{if(s.a)p.set('a',s.a);if(s.b)p.set('b',s.b);}return p;}
/** 每个模型在领域里有可计分数值的评估数（组合框提示用） */
export function domainCounts(domain,models){
  const c={};
  for(const m of models){let n=0;for(const b of domain.catalog)if(b.eligible&&m.evidence.some(e=>e.benchmark_id===b.id&&!rowIssue(e,b.rule)))n++;if(n)c[m.key]=n;}
  return c;
}
/** 搜索：模型名 / 厂商 / 发布标题，空格分词全部命中；同分时优先本领域有记录的模型、再按发布日期倒序 */
export function searchModels(models,q,domainCount={},limit=30){
  const terms=String(q||'').toLowerCase().split(/\s+/).filter(Boolean);
  const has=m=>(domainCount[m.key]||0)>0?1:0;
  return models.map(m=>{const hay=(m.name+' '+m.vendor_label+' '+(m.release_title||'')+' '+m.key).toLowerCase();return {m,hit:terms.every(t=>hay.includes(t)),starts:terms.length&&m.name.toLowerCase().startsWith(terms[0])?1:0};})
    .filter(x=>x.hit).sort((x,y)=>has(y.m)-has(x.m)||y.starts-x.starts||(domainCount[y.m.key]||0)-(domainCount[x.m.key]||0)||String(y.m.release_date||'').localeCompare(String(x.m.release_date||''))||x.m.key.localeCompare(y.m.key)).slice(0,limit).map(x=>x.m);
}

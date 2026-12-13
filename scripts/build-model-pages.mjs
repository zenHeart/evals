import {mkdirSync,writeFileSync,copyFileSync,readdirSync,rmSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {SHELL_CSS,shellHead,shellTopbar,shellFooter,SHELL_JS} from './site-shell.mjs';
import {esc,MODEL_CSS,evidenceHTML,specsHTML} from './model-ui.mjs';
import {citationCounts,headToHead,domainCatalog,setCompareRules,connectedRankingKeys,rankModels} from './model-compare.mjs';
import {COMPARE_CSS,rankHTML} from './compare-ui.mjs';
import {domainObservations,fitAbility,compactEstimates,buildSameTables,tableWeightFor,tableFitWeightFor,estimateReference} from './fair-compare.mjs';
import {publicEvidenceView} from './load-data.mjs';
import {sanitizePublicText} from './public-text.mjs';
export function selectionData(db){
  const models=db.releases.flatMap(r=>r.model_specs.filter(m=>m.id).map(m=>({...m,key:r.id+'--'+m.id,release_id:r.id,release_date:r.release_date,vendor_id:r.vendor_id,vendor_label:r.vendor_label,region:r.region,readiness:r.readiness,evidence:r.evidence.filter(e=>e.model_id===m.id).map(publicEvidenceView)})));
  return {
    asOf:[db.coverage.window_until,...db.releases.flatMap(r=>r.evidence.map(e=>e.last_verified_at))].filter(Boolean).sort().pop()||new Date().toISOString().slice(0,10),
    useCase:db.useCase,
    useCases:db.useCases,
    models
  };
}
/** /choose/ 专用的瘦身数据：只保留领域目录内评测的记录与对照所需字段（selection-data.json 有数 MB，不适合首屏） */
/** 领域按真实用途划分（「我要拿模型来做 X」），不按学术分类；编程开发数据最充分，作为默认领域 */
const DOMAIN_LABEL={coding:'编程开发','chinese-longform-writing':'文档写作'},DOMAIN_ORDER=['coding','office-business','computer-use','research-search','knowledge-reasoning','vision-documents','chinese-longform-writing','quant-finance'];
const KEEP=['id','benchmark_id','variant','metric','unit','value','display','status','score_status','attribution','include_in_self_report','include_in_performance','harness','effort','source_tier','url','locator_present','protocol_complete','protocol_fingerprint','last_verified_at','comparison_scope'];
/** 领域目录（含引用次数与 0–100 换算规则），构建期算好随数据下发，浏览器不再重复推导 */
export function domainCatalogs(db){
  setCompareRules(db.compareRules);
  const entities=Object.fromEntries(db.benchmarks.map(b=>[b.id,{name:b.name,metrics:b.metrics||[]}]));
  const official=db.releases.filter(r=>r.source_kind);
  const allIds=[...new Set([...Object.keys(entities),...Object.values(db.useCases).flatMap(u=>[...Object.keys(u.benchmarks||{}),...(u.catalog||[])])])];
  const cites=citationCounts(official,allIds,{quality:'verified'});
  return Object.fromEntries(Object.entries(db.useCases).map(([id,u])=>[id,domainCatalog(u,entities,cites).map(b=>({...b,linkable:(db.readiness.benchmarks[b.id]??db.readiness.auto[b.id])?.linkable!==false}))]));
}
export function compareData(db){
  const sd=selectionData(db);
  const catalogs=domainCatalogs(db);
  const inDomain=new Set(Object.values(catalogs).flatMap(c=>c.map(b=>b.id)));
  const titles=Object.fromEntries(db.releases.map(r=>[r.id,r.release_title||'']));
  const models=mergeSameModel(sd.models.filter(m=>m.readiness?.linkable!==false).map(m=>({key:m.key,id:m.id,name:m.name,vendor_id:m.vendor_id,vendor_label:m.vendor_label,release_id:m.release_id,release_date:m.release_date||null,release_title:titles[m.release_id]||'',
    readiness:m.readiness,
    evidence:m.evidence.filter(e=>inDomain.has(e.benchmark_id)).map(e=>Object.fromEntries(KEEP.filter(k=>e[k]!==undefined&&e[k]!==null&&e[k]!=='').map(k=>[k,e[k]])))})));
  // 领域顺序与读者标签：编程数据最充分，作为默认领域；新增领域时在这里补标签即可
  const order=Object.keys(db.useCases).sort((a,b)=>(DOMAIN_ORDER.indexOf(a)+1||99)-(DOMAIN_ORDER.indexOf(b)+1||99));
  const useCases=Object.fromEntries(order.map(id=>{const u=db.useCases[id];return [id,{id,title:DOMAIN_LABEL[id]||u.title,description:u.description,catalog:catalogs[id]}];}));
  // 全库能力估计（构建期拟合一次，随数据下发）：数据太稀的领域不给估计
  // 同表证据：发布页同一张表同一行里的其他模型分数（第三方转述，不并入任何模型的自报记录）
  const tables=buildSameTables(db.competitorColumns||[],models);
  for(const u of Object.values(useCases)){
    // 全库估计也吸收同表竞品列，但只给「自己没有这项自报」的模型补观测；按领域的同表可信度加权（外部验证见 fair-compare-validate.mjs）
    u.tableWeight=tableWeightFor(u.id);u.tableFitWeight=tableFitWeightFor(u.id);
    const observations=domainObservations(u,models,tables,{tableWeight:u.tableFitWeight});
    u.rankingKeys=connectedRankingKeys(observations);
    const fit=fitAbility(observations);
    u.est=compactEstimates(fit);
    // 没有外部榜单可校验、或多数模型只有 1 项可对齐评估的领域：估计仅供参考，不产生间接结论
    u.estMeta={models:Object.keys(fit.models).length,insufficient:fit.insufficient,reference:estimateReference(u.id,u.est)};
  }
  // 题量登记（同题对照的误差估计）：只下发题量，不下发出处说明
  const sizes=Object.fromEntries(Object.entries(db.compareRules?.sample_sizes||{}).filter(([k])=>!k.startsWith('_')).map(([k,v])=>[k,{...(v.n?{n:v.n}:{}),...(v.variants?{variants:v.variants}:{})}]));
  // 同表证据：发布页同一张表同一行里的其他模型分数（第三方转述，不并入任何模型的自报记录）
  return {asOf:sd.asOf,useCases,models,sizes,tables,suggestions:suggestPairs(useCases,models)};
}
/**
 * 同一厂商的同一模型 id 出现在多篇官方发布里（如 GA 公告、评测专文与首发页）时合并成一个可选模型：
 * 记录取并集（完全相同的记录只留一条），key 用记录最多的那篇发布，其余 key 记进 aliases，旧链接仍能打开。
 * 不合并不同的模型 id（变体之间不互相借分）。
 */
export function mergeSameModel(models){
  const groups=new Map();
  for(const m of models){const g=(m.vendor_id||m.vendor_label)+'|'+m.id;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(m);}
  const out=[];
  for(const ms of groups.values()){
    if(ms.length===1){out.push(ms[0]);continue;}
    const p=[...ms].sort((a,b)=>b.evidence.length-a.evidence.length||String(b.release_date||'').localeCompare(String(a.release_date||''))||a.key.localeCompare(b.key))[0];
    const seen=new Set(),evidence=[];
    for(const m of [p,...ms.filter(x=>x!==p)])for(const e of m.evidence){const k=JSON.stringify([e.benchmark_id,e.variant||'',e.metric||'',e.unit||'',e.value??null,e.status,e.score_status]);if(seen.has(k))continue;seen.add(k);evidence.push(e);}
    out.push({...p,evidence,aliases:ms.filter(x=>x!==p).map(x=>x.key)});
  }
  return out;
}
/** 推荐对照：每个领域取「双方都有真实数值」的可计分评估最多、优先跨厂商、发布较新的几组，避免同一模型反复出现 */
export function suggestPairs(useCases,models,limit=4){
  const out={};
  for(const [id,u] of Object.entries(useCases)){
    const ids=new Set(u.catalog.filter(b=>b.eligible).map(b=>b.id));
    const ms=models.filter(m=>m.evidence.some(e=>ids.has(e.benchmark_id)));
    const all=[];
    for(let i=0;i<ms.length;i++)for(let j=i+1;j<ms.length;j++){
      const r=headToHead(u,ms[i],ms[j]);
      if(r.composite&&r.composite.both>0){const [a,b]=String(ms[i].release_date||'')>=String(ms[j].release_date||'')?[ms[i],ms[j]]:[ms[j],ms[i]];all.push({a:a.key,b:b.key,n:r.composite.both,x:a.vendor_label!==b.vendor_label?1:0,d:String(b.release_date||'')});}
    }
    // 优先跨厂商对照（同家族型号互比信息量低），再看双方都有分的项数与发布新旧
    all.sort((x,y)=>y.x-x.x||y.n-x.n||y.d.localeCompare(x.d)||x.a.localeCompare(y.a)||x.b.localeCompare(y.b));
    const used={},pick=[];
    for(const p of all){if(pick.length>=limit)break;if(used[p.a]||used[p.b])continue;used[p.a]=used[p.b]=1;pick.push(p);}
    out[id]=pick;
  }
  return out;
}
function page(title,path,rel,active,body,script='',opt={}){
 return `${shellHead({title,desc:title+' · 查看来源、规格与可比性边界',path,rel,extra:`<style>${SHELL_CSS}${MODEL_CSS}${opt.css||''}</style>`})}</head><body>${shellTopbar(rel,active)}<main id="main-content" class="${opt.mainClass||'model-main'}">${body}</main>${shellFooter()}${SHELL_JS}${script}</body></html>`;
}
function save(dist,path,html){const dir=join(dist,path);mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),html);}
const classificationLabels={general:'通用模型',vertical:'专项模型',product:'产品更新',unknown:'类别未确认'};
export function buildModelPages(db,dist){
 const data=selectionData(db);
 mkdirSync(join(dist,'assets'),{recursive:true});
 for(const f of ['model-selection.mjs','evidence-view.mjs','model-ui.mjs','model-compare.mjs','fair-compare.mjs','compare-ui.mjs','choose-client.mjs','models-client.mjs'])copyFileSync(new URL(f,import.meta.url),join(dist,'assets',f));
 writeFileSync(join(dist,'assets','selection-data.json'),JSON.stringify(sanitizePublicText(data)));
 const cmp=compareData(db);
 writeFileSync(join(dist,'assets','compare-data.json'),JSON.stringify(sanitizePublicText(cmp)));
 const candidateFor=r=>db.coverage.candidates.find(c=>c.release_id===r.id);
 const linkable=db.releases.filter(r=>r.readiness?.linkable!==false);
 const modelDir=join(dist,'models');
 mkdirSync(modelDir,{recursive:true});
 const modelIds=new Set(linkable.map(r=>r.id));
 for(const name of readdirSync(modelDir)){
  if(!modelIds.has(name))rmSync(join(modelDir,name),{recursive:true,force:true});
 }
 const redirects=JSON.parse(readFileSync(new URL('model-redirects.json',import.meta.url),'utf8'));
 for(const [from,to] of Object.entries(redirects)){
  if(!modelIds.has(to))continue;
  const dir=join(modelDir,from);mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,'index.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>模型档案已合并 · 评估大全</title><meta http-equiv="refresh" content="0; url=../${esc(to)}/"><link rel="canonical" href="https://evals.zenheart.site/models/${esc(to)}/"></head><body><p>模型档案已合并到 <a href="../${esc(to)}/">${esc(to)}</a>。</p><script>location.replace("../${esc(to)}/");</script></body></html>`,'utf8');
 }
 for(const r of linkable){
  const c=candidateFor(r);
  const specs=r.model_specs.filter(m=>m.id&&m.name);
  const body=`<a href="../">← 模型目录</a><h1>${esc(r.models.join(' / ')||r.release_title)}</h1><p>${esc(r.vendor_label)} · ${esc(r.release_date||'官方发布日期未说明')}${r.date_precision==='month'?'（仅精确到月）':''} · ${esc(classificationLabels[c?.classification||'unknown'])}</p>
   <p>${r.source_url?`<a href="${esc(r.source_url)}">官方发布来源</a>`:''} · <a href="../../choose/">按需求选型</a> · <a href="../../coverage/">查看覆盖缺口</a>${c?.archive_path?` · <a href="https://github.com/zenHeart/evals/tree/main/${esc(c.archive_path)}">归档与转录记录</a>`:''}</p>
   ${!r.evidence.length?'<div class="notice">所收录官方页面未披露量化评测。此模型仍可查询，但不能据此进入分数排序。</div>':''}
   ${specs.map(m=>`<section class="model-card" id="${esc(m.id)}"><h2>${esc(m.name)}</h2><p>${esc(m.capability_summary||'本发布尚无能力概述。')}</p>${specsHTML(m)}<h3>本变体的评测证据</h3>${evidenceHTML(r.evidence.filter(e=>e.model_id===m.id),'../../',data.asOf)}</section>`).join('')}
   ${r.evidence.some(e=>!specs.some(m=>m.id===e.model_id))?`<section class="model-card"><h2>未关联到本页变体的记录</h2><p>这些记录不会分配给任意模型参与选型。</p>${evidenceHTML(r.evidence.filter(e=>!specs.some(m=>m.id===e.model_id)),'../../',data.asOf)}</section>`:''}`;
  save(dist,'models/'+r.id,page(r.models.join(' / ')||r.release_title,'models/'+r.id+'/','../../','releases',body));
 }
 const cards=db.releases.map(r=>{const c=candidateFor(r);const disabled=r.readiness?.linkable===false;const title=esc(r.models.join(' / ')||r.release_title);return `<article class="model-card${disabled?' is-disabled':''}" data-model data-search="${esc((r.models.join(' ')+' '+r.vendor_label).toLowerCase())}" data-class="${esc(c?.classification||'unknown')}" data-modalities="${esc([...new Set(r.model_specs.flatMap(m=>m.modalities||[]))].join(','))}"${disabled?' aria-disabled="true"':''}><h2>${disabled?title:`<a href="${r.id}/">${title}</a>`}</h2><p>${esc(r.vendor_label)} · ${esc(r.release_date||'日期未说明')}</p><p>${esc(classificationLabels[c?.classification||'unknown'])} · ${esc([...new Set(r.model_specs.flatMap(m=>m.modalities||[]))].join(' / ')||'输入模态未说明')}</p><p>${disabled?esc(r.readiness?.reason||'暂无可公开内容'):r.evidence.length?r.evidence.length+' 条评测记录；是否可比需逐条检查。':'所收录来源未披露量化评测。'}</p></article>`;}).join('');
 save(dist,'models',page('模型目录','models/','../','releases',`<h1>模型目录</h1><p>通用与专项模型都可查询；是否能比较取决于评测证据。<a href="../coverage/">覆盖与缺口</a> · <a href="../releases/">发布时间轴</a></p><form class="model-controls form-row" id="model-filters"><label>搜索模型<input name="q" type="search"></label><label>输入模态<select name="modality"><option value="">全部</option>${['文本','图像','音频','视频'].map(x=>`<option>${x}</option>`).join('')}</select></label><label>模型类别<select name="classification"><option value="">全部</option>${Object.entries(classificationLabels).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label><button type="reset">清除筛选</button></form><p id="model-count" role="status"></p><p id="model-empty" hidden>没有匹配模型，清除筛选可恢复全部目录。</p><div class="model-grid">${cards}</div>`,`<script type="module" src="../assets/models-client.mjs"></script>`));
 const stateLabels={not_scanned:'尚未检查',partial:'已检查入口，历史与分页未穷尽',needs_render:'动态内容尚需读取',inaccessible:'本次读取失败'};
 // 候选排除理由里有人写了 Markdown 强调（**文字**）。覆盖页是直出文本的，不解析 Markdown，
 // 读者会看到一串星号；这里就地转成 <b>，不改数据本身。
 const inlineBold=s=>esc(String(s??'')).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
 const coverage=db.vendors.filter(v=>v.active).map(v=>{const cov=db.coverage.vendors.find(x=>x.vendor_id===v.id);const cs=db.coverage.candidates.filter(c=>c.vendor_id===v.id);return `<section class="model-card"><h2>${esc(v.display_name)}</h2><p>已收录 ${db.releases.filter(r=>r.vendor_id===v.id).length} 场发布；发现 ${cs.length} 条线索。线索尚需逐项确认，不能代表全部模型。</p><ul>${(cov?.entries||[]).map(e=>`<li><a href="${esc(e.url)}">${esc(e.url)}</a>：${esc(stateLabels[e.status])} · ${esc(e.last_scanned_at||'无检查记录')}${e.failure_reason?' · '+esc(e.failure_reason):''}</li>`).join('')}</ul><details><summary>模型家族与回填清单</summary><ul>${cs.map(c=>`<li><a href="${esc(c.official_urls[0])}">${esc(c.family)}</a> · ${c.release_id?(db.releases.find(r=>r.id===c.release_id)?.readiness?.linkable===false?`<span class="is-disabled" aria-disabled="true">暂无可公开档案</span>`:`<a href="../models/${esc(c.release_id)}/">模型档案</a>`):'尚未建档'} · ${inlineBold(c.exclusion_reason|| (c.evidence_status==='not_reported'?'所收录页面没有量化评测':c.archive_status==='archived'?'来源已归档，数值以模型页为准':'需要读取详情并确认是否为模型发布'))}</li>`).join('')||'<li>尚无可确认的模型家族线索，不能据此认定厂商没有发布。</li>'}</ul></details></section>`;}).join('');
 save(dist,'coverage',page('模型覆盖与缺口','coverage/','../','releases',`<h1>模型覆盖与缺口</h1><p>最近检查：${esc(db.coverage.last_scan_at||'尚未开始')}。增量窗口 ${esc(db.coverage.window_since)} 至 ${esc(db.coverage.window_until)}。历史回填独立于此窗口。</p><p class="notice">公开模型目录仍在补全。入口读取成功、模型存在、已建档、已有可比较分数是不同状态；下面逐项显示检查范围和缺口。</p>${coverage}`));
 
 const domains=Object.values(cmp.useCases);
 const byKey=Object.fromEntries(cmp.models.map(m=>[m.key,m]));
 const domainRadios=[{id:'overall',title:'综合能力'},...domains].map((u,i)=>`<label><input type="radio" name="task" value="${esc(u.id)}"${i===0?' checked':''}>${esc(u.title)}</label>`).join('');
 const cbx=(side,label)=>`<div class="cbx" data-side="${side}"><label for="pick-${side}"><span class="tag-${side}" aria-hidden="true"></span>${label}</label><div class="cbx-field"><input id="pick-${side}" name="${side}" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pick-${side}-list" autocomplete="off" spellcheck="false" placeholder="搜索模型名或厂商，如 Claude、Qwen"><button type="button" class="clr" data-clear="${side}" aria-label="清除${label}" hidden>清除</button></div><ul id="pick-${side}-list" role="listbox" aria-label="${label}候选" hidden></ul></div>`;
 const chooseBody = `<p class="eyebrow-mono">模型选型</p><h1>按任务选择模型</h1>
<p class="choose-lead">查看全库排名，或选择模型比较。数据截至 ${esc(cmp.asOf)}。<a href="../coverage/">模型收录范围</a></p>
<form class="picker" id="compare-form">
  <fieldset class="domain"><legend>任务</legend>${domainRadios}</fieldset>
  <div class="duo">${cbx('a','模型 A')}<button type="button" class="swap" id="swap" aria-label="交换模型">⇄</button>${cbx('b','模型 B')}</div>
  <div class="more-models" id="more-models"></div>
  <button type="button" id="add-model">＋ 添加模型</button>
  <p class="sr-only" id="cbx-status" role="status" aria-live="polite"></p>
</form>
<div id="compare" class="cmp">${rankHTML(rankModels(domains,cmp.models),{title:'综合能力'})}</div>
<noscript><p>启用 JavaScript 可切换领域并筛选候选。</p></noscript>`;
 save(dist,'choose',page('按任务选择模型','choose/','../','choose',chooseBody,`<script type="module" src="../assets/choose-client.mjs"></script>`,{css:COMPARE_CSS,mainClass:'model-main choose-main'}));
 return ['/choose/','/models/','/coverage/',...linkable.map(r=>'/models/'+r.id+'/')];
}


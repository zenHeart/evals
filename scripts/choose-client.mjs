/** /choose/：选择领域，支持两模型逐项对照和三至五模型同领域排序。 */
import {headToHead,rankModels,readCompareParams,compareParams,searchModels,domainCounts} from './model-compare.mjs';
import {compareHTML,rankHTML,modelHead} from './compare-ui.mjs';
import {esc} from './model-ui.mjs';

const REL='../';
const SLOTS=['a','b','c','d','e'];
const form=document.querySelector('#compare-form');
const out=document.querySelector('#compare');
const live=document.querySelector('#cbx-status');
const more=document.querySelector('#more-models');
const addButton=document.querySelector('#add-model');
const emptyHTML=out.innerHTML;
let data;
try{data=await fetch(REL+'assets/compare-data.json').then(r=>{if(!r.ok)throw Error(String(r.status));return r.json();});}
catch{out.insertAdjacentHTML('afterbegin','<p class="negative">对比数据暂时无法读取，请刷新重试；模型档案仍可在 <a href="../models/">模型目录</a> 打开。</p>');throw Error('compare-data 读取失败');}
const byKey=new Map(data.models.map(m=>[m.key,m]));
const parsed=readCompareParams(new URLSearchParams(location.search),data.useCases,data.models);
const state={...parsed};
for(const [i,slot] of SLOTS.entries())state[slot]=parsed.models?.[i]||state[slot]||'';
state.models=[];
const syncState=()=>{state.models=[...new Set(SLOTS.map(slot=>state[slot]).filter(Boolean))];more.hidden=state.models.length<=2;addButton.hidden=state.models.length>=SLOTS.length;};
syncState();

const countCache={};
function domainCount(task){return countCache[task]??=domainCounts(data.useCases[task],data.models);}
let counts=domainCount(state.task);

const boxes={};
for(const el of form.querySelectorAll('.cbx')){
  const side=el.dataset.side,input=el.querySelector('input'),list=el.querySelector('[role=listbox]'),clr=el.querySelector('.clr');
  const box={side,input,list,clr,items:[],active:-1};boxes[side]=box;
  let t=0;
  const announce=n=>{clearTimeout(t);t=setTimeout(()=>{live.textContent=n?`找到 ${n} 个模型，用上下方向键选择`:'没有匹配的模型';},350);};
  box.open=()=>{
    const q=input.value.trim();box.items=searchModels(data.models,q,counts,q?30:12);box.active=-1;
    list.innerHTML=box.items.length?box.items.map((m,i)=>{const n=counts[m.key]||0;return `<li role="option" id="opt-${side}-${i}" aria-selected="false" data-i="${i}"><span class="o-n">${esc(m.name)}</span><span class="o-s">${esc(m.vendor_label)}${m.release_date?' · '+esc(m.release_date):''}</span><span class="o-c${n?' has':''}">${n?n+' 项有分':'暂无分数 · 计 0'}</span></li>`;}).join(''):'<li class="o-empty" role="presentation">没有匹配的模型，换个关键词试试</li>';
    list.hidden=false;input.setAttribute('aria-expanded','true');input.removeAttribute('aria-activedescendant');announce(box.items.length);
  };
  box.close=()=>{list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');box.active=-1;};
  box.move=d=>{if(list.hidden)box.open();if(!box.items.length)return;box.active=(box.active+d+box.items.length)%box.items.length;for(const o of list.querySelectorAll('[role=option]'))o.setAttribute('aria-selected',String(+o.dataset.i===box.active));const o=list.querySelector(`#opt-${side}-${box.active}`);input.setAttribute('aria-activedescendant',o.id);o.scrollIntoView({block:'nearest'});};
  box.pick=m=>{state[side]=m?m.key:'';syncState();box.sync();box.close();update();};
  box.sync=()=>{const m=byKey.get(state[side]);input.value=m?m.name:'';clr.hidden=!m;};
  input.addEventListener('input',()=>box.open());input.addEventListener('focus',()=>{input.select();});input.addEventListener('click',()=>{if(list.hidden)box.open();});
  input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229)return;if(e.key==='ArrowDown'){e.preventDefault();box.move(1);}else if(e.key==='ArrowUp'){e.preventDefault();box.move(-1);}else if(e.key==='Enter'){if(!list.hidden){e.preventDefault();const m=box.items[box.active>=0?box.active:0];if(m)box.pick(m);}}else if(e.key==='Escape'){if(!list.hidden){e.preventDefault();box.close();box.sync();}else if(input.value){e.preventDefault();box.pick(null);}}else if(e.key==='Tab'){box.close();box.sync();}});
  input.addEventListener('blur',()=>setTimeout(()=>{if(!el.contains(document.activeElement)){box.close();box.sync();}},120));
  list.addEventListener('pointerdown',e=>e.preventDefault());list.addEventListener('click',e=>{const o=e.target.closest('[role=option]');if(o)box.pick(box.items[+o.dataset.i]);});clr.addEventListener('click',()=>{box.pick(null);input.focus();});
}
function syncBoxes(){syncState();for(const side of SLOTS)boxes[side]?.sync();}
function setTask(task){state.task=task;counts=domainCount(task);syncBoxes();}

for(const r of form.elements.task?.length?form.elements.task:[form.elements.task].filter(Boolean))r.checked=r.value===state.task;
form.addEventListener('change',e=>{if(e.target.name==='task'){setTask(e.target.value);update();}});form.addEventListener('submit',e=>e.preventDefault());
function swap(){[state.a,state.b]=[state.b,state.a];syncBoxes();update();}
document.querySelector('#swap').addEventListener('click',swap);
addButton.addEventListener('click',()=>{syncState();const side=SLOTS.find(s=>!state[s]);if(!side)return;more.hidden=false;boxes[side].input.focus();boxes[side].open();});
out.addEventListener('click',e=>{const s=e.target.closest('[data-pair]');if(s){e.preventDefault();const [task,a,b]=s.dataset.pair.split('|');state.task=task;state.a=a;state.b=b;for(const side of SLOTS.slice(2))state[side]='';for(const r of form.elements.task)r.checked=r.value===task;setTask(task);syncBoxes();update();out.scrollIntoView({block:'start'});return;}if(e.target.closest('#cmp-swap'))swap();const ch=e.target.closest('[data-change]');if(ch){const b=boxes[ch.dataset.change];b.input.focus();b.input.scrollIntoView({block:'center'});b.open();}});
function suggestions(task){return `<ul class="sugg" role="list">${(data.suggestions[task]||[]).map(p=>{const a=byKey.get(p.a),b=byKey.get(p.b);return `<li><a href="?task=${esc(task)}&amp;a=${esc(p.a)}&amp;b=${esc(p.b)}" data-pair="${esc(task)}|${esc(p.a)}|${esc(p.b)}"><b>${esc(a.name)}</b> 对比 <b>${esc(b.name)}</b><small>${esc(a.vendor_label)} / ${esc(b.vendor_label)} · 双方都有分 ${p.n} 项</small></a></li>`;}).join('')}</ul>`;}
function emptyResult(message){out.innerHTML=emptyHTML;out.querySelector('#sugg').innerHTML=suggestions(state.task);out.querySelector('#cmp-empty h2').textContent=message;document.title='选领域，对比模型 · 按需求选型';}
function multiHead(uc,models){return `<div class="rank-head"><div class="tools"><button type="button" id="cmp-swap">⇄ 交换 A 与 B</button>${models.map((m,i)=>`<button type="button" data-change="${SLOTS[i]}">换 ${SLOTS[i].toUpperCase()}</button>`).join('')}</div><p class="rank-head-title">${esc(uc.title)} · ${models.length} 个候选</p></div>`;}
function update(push=true){syncState();if(push)history.replaceState(null,'','?'+compareParams(state));const uc=data.useCases[state.task],selected=state.models.map(k=>byKey.get(k)).filter(Boolean);if(selected.length<2){emptyResult(selected.length?'再选一个模型':'选两个模型开始对比');return;}if(selected.length>2){const res=rankModels(uc,selected);out.innerHTML=multiHead(uc,selected)+rankHTML(res,uc,REL);document.title=`${uc.title} · ${selected.length} 个模型排序 · 按需求选型`;return;}const [A,B]=selected;if(A.key===B.key){emptyResult('请选择两个不同的模型');return;}const res=headToHead(uc,A,B);out.innerHTML=`<div class="cmp-head cmp-grid" role="group" aria-label="对比中的两个模型"><div class="tools"><button type="button" id="cmp-swap">⇄ 交换</button><button type="button" data-change="a">换 A</button><button type="button" data-change="b">换 B</button></div><div class="mh a"><span class="mh-k">A · ${esc(uc.title)}</span>${modelHead(A,REL)}</div><div class="mh b"><span class="mh-k">B</span>${modelHead(B,REL)}</div></div>`+compareHTML(res,A,B,uc,REL,{sizes:data.sizes,tables:data.tables});const ref=out.querySelector('#cmp-ref-wrap');if(ref&&matchMedia('(max-width:720px)').matches)ref.open=false;document.title=`${A.name} 对比 ${B.name} · ${uc.title} · 按需求选型`;}
syncBoxes();update(false);
addEventListener('popstate',()=>{const next=readCompareParams(new URLSearchParams(location.search),data.useCases,data.models);Object.assign(state,next);for(const [i,side] of SLOTS.entries())state[side]=next.models?.[i]||state[side]||'';counts=domainCount(state.task);syncBoxes();update(false);});

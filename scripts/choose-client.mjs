import {headToHead, rankModels, readCompareParams, compareParams, searchModels, domainCounts} from './model-compare.mjs';
import {compareHTML, rankHTML} from './compare-ui.mjs';
import {esc} from './model-ui.mjs';

const form = document.querySelector('#compare-form');
const out = document.querySelector('#compare');
const live = document.querySelector('#cbx-status');
const more = document.querySelector('#more-models');
const template = form.querySelector('.cbx').cloneNode(true);
const response = await fetch('../assets/compare-data.json');
if (!response.ok) {
  live.textContent = '筛选数据暂时不可用，请刷新后重试。';
  throw new Error('模型目录读取失败');
}
const data = await response.json();
const domains = Object.values(data.useCases);
const allTasks = {overall: {title:'综合能力'}, ...data.useCases};
const byKey = new Map(data.models.map(model => [model.key, model]));
const counts = new Map();
const slots = [];
let task;
function domainCount(id) {
  if (!counts.has(id)) {
    const tally = {};
    const relevant = id === 'overall' ? domains : [data.useCases[id]];
    for (const domain of relevant) {
      for (const [key, n] of Object.entries(domainCounts(domain, data.models))) tally[key] = (tally[key] || 0) + n;
    }
    counts.set(id, tally);
  }
  return counts.get(id);
}
function update(writeURL = true) {
  const keys = slots.map(box => box.key).filter(Boolean);
  const selected = keys.map(key => byKey.get(key));
  if (writeURL) {
    const query = compareParams({task, models: keys, a: keys[0], b: keys[1]});
    history.replaceState(null, '', '?' + query);
  }
  const domain = allTasks[task];
  const population = selected.length ? selected : data.models;
  const ranking = rankModels(task === 'overall' ? domains : domain, population);
  out.innerHTML = rankHTML(ranking, domain);
  if (task !== 'overall' && selected.length === 2) {
    const [a, b] = selected;
    const detail = compareHTML(headToHead(domain, a, b), a, b, domain, '../', {sizes:data.sizes, tables:data.tables});
    out.insertAdjacentHTML('beforeend', '<h2>'+esc(a.name)+' 与 '+esc(b.name)+' 的同题对照</h2>'+detail);
  }
  document.title = domain.title + ' · 按任务选择模型';
}
function attach(el) {
  const index = slots.length;
  const input = el.querySelector('input');
  const list = el.querySelector('ul');
  const clear = el.querySelector('.clr');
  const box = {el, input, key: '', sync() {
    input.value = byKey.get(box.key)?.name || '';
    clear.hidden = !box.key;
  }};
  slots.push(box);
  let items = [];
  let active = -1;
  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function open() {
    const selected = new Set(slots.filter(other => other !== box).map(other => other.key));
    const q = input.value === byKey.get(box.key)?.name ? '' : input.value;
    items = searchModels(data.models.filter(m => !selected.has(m.key)), q, domainCount(task), 40);
    list.innerHTML = items.map((m,i) => `<li role="option" aria-selected="false" id="option-${index}-${i}" data-index="${i}"><span class="o-n">${esc(m.name)}</span><span class="o-s">${esc(m.vendor_label)}</span></li>`).join('')
      || '<li role="presentation">没有匹配的模型</li>';
    active = -1;
    list.hidden = false;
    input.setAttribute('aria-expanded','true');
    live.textContent = '显示 ' + items.length + ' 个候选';
  }
  function pick(m) {
    box.key = m?.key || '';
    close();
    box.sync();
    update();
  }
  input.addEventListener('input', open);
  input.addEventListener('focus', () => input.select());
  input.addEventListener('click', open);
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      if (list.hidden) open();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      for (const item of list.querySelectorAll('[role=option]')) item.setAttribute('aria-selected', String(+item.dataset.index === active));
      input.setAttribute('aria-activedescendant', list.children[active].id);
      list.children[active].scrollIntoView({block:'nearest'});
    } else if (e.key === 'Enter' && !list.hidden) {
      e.preventDefault();
      if (items[active < 0 ? 0 : active]) pick(items[active < 0 ? 0 : active]);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      close();
      box.sync();
    }
  });
  input.addEventListener('blur', () => { close(); box.sync(); });
  list.addEventListener('pointerdown', e => e.preventDefault());
  list.addEventListener('click', e => {
    const item = e.target.closest('[data-index]');
    if (item) pick(items[+item.dataset.index]);
  });
  clear.addEventListener('click', () => {pick(null); input.focus();});
  return box;
}
function addSlot() {
  const el = template.cloneNode(true);
  const number = slots.length + 1;
  const input = el.querySelector('input');
  const list = el.querySelector('ul');
  const label = el.querySelector('label');
  input.name = 'candidate-' + number;
  input.id = 'pick-' + number;
  list.id = input.id + '-list';
  label.htmlFor = input.id;
  label.textContent = '模型 ' + number;
  list.setAttribute('aria-label', label.textContent + '候选');
  el.querySelector('.clr').setAttribute('aria-label', '清除' + label.textContent);
  input.setAttribute('aria-controls', list.id);
  more.appendChild(el);
  return attach(el);
}
function restore() {
  const params = new URLSearchParams(location.search);
  if (!params.has('task') && (params.has('a') || params.has('b'))) params.set('task', domains[0].id);
  const parsed = readCompareParams(params, allTasks, data.models);
  task = parsed.task;
  const keys = parsed.models.length ? parsed.models : [parsed.a, parsed.b];
  while (slots.length > 2) slots.pop().el.remove();
  while (slots.length < keys.length) addSlot();
  slots.forEach((box, i) => {box.key = keys[i] || ''; box.sync();});
  for (const radio of form.elements.task) radio.checked = radio.value === task;
  update(false);
}
form.querySelectorAll('.cbx').forEach(attach);
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('change', e => {
  if (e.target.name === 'task') { task = e.target.value; update(); }
});
document.querySelector('#add-model').addEventListener('click', () => addSlot().input.focus());
document.querySelector('#swap').addEventListener('click', () => {
  [slots[0].key, slots[1].key] = [slots[1].key, slots[0].key];
  slots.slice(0,2).forEach(box => box.sync());
  update();
});
addEventListener('popstate', restore);
restore();

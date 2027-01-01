// Liguni Link plugins. GPL-3.0, see LICENSE.
// The page: the automations, the ready-made ones, what ran, the variables, and the editor. It draws what main.js says
// (TwinDesk.onState) and asks it for everything (TwinDesk.call); the fields come from lib/defs.js. Text only: whatever
// comes from a file or a message goes in as textContent.
'use strict';

const $ = (id) => document.getElementById(id);
const main = $('main');
const accent = new URLSearchParams(location.search).get('accent') || '';
if (/^#[0-9a-f]{6}$/i.test(accent)) document.documentElement.style.setProperty('--accent', accent);

let S = null; // the state
let defs = null; // lib/defs.js, the actions and the settings
let apps = null;
let tab = 'list';
let draft = null; // what the editor has
let tested = null;
let review = null; // {text, items}: an import being looked at

function el(tag, props = {}, kids = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k === 'data') Object.assign(e.dataset, v); else if (k.startsWith('aria-') || k === 'role') e.setAttribute(k, v); else e[k] = v; }
  e.append(...[].concat(kids).filter((x) => x !== null && x !== undefined && x !== false && x !== ''));
  return e;
}
const button = (label, onclick, o = {}) => el('button', { type: 'button', className: `btn ${o.kind || ''}`, textContent: label, onclick, ...(o.name ? { 'aria-label': o.name } : {}), ...(o.key ? { data: { key: o.key } } : {}), disabled: !!o.disabled });
const sub = (text, kind = '') => el('div', { className: `sub ${kind}`, textContent: text });

let saying = null;
function say(text, bad) { clearTimeout(saying); $('note').textContent = text; $('note').className = bad ? 'bad' : ''; $('note').hidden = !text; if (text && !bad) saying = setTimeout(() => say(''), 5000); }
async function call(op, args) {
  try { const v = await TwinDesk.call(op, args); say(''); return { v }; } catch (e) { say(e.message.replace(/^Error: /, ''), true); return null; }
}
function sure(title, text, label, go) {
  const d = $('ask');
  d.replaceChildren(el('h3', { textContent: title }), el('p', { textContent: text }), el('div', { className: 'controls' }, [button('Hủy', () => d.close()), button(label, () => { d.close(); go(); }, { kind: 'danger' })]));
  d.showModal();
}
const when = (at) => { const d = new Date(at), today = new Date().toDateString() === d.toDateString(); return d.toLocaleString('vi', today ? { timeStyle: 'short' } : { dateStyle: 'medium', timeStyle: 'short' }); };
const RESULT = { done: ['Hoàn tất', 'good'], nothing: ['Không thực hiện', ''], failed: ['Thất bại', 'bad'], stopped: ['Đã dừng', 'warn'] };
const resultText = (h) => `${RESULT[h.result][0]}${h.why ? `: ${h.why}` : ''}${h.n > 1 ? ` (${h.n} lượt)` : ''}`;

// ---- the frame ----

const TABS = [['list', 'Tự động hóa'], ['examples', 'Mẫu có sẵn'], ['history', 'Lịch sử'], ['vars', 'Biến']];
function drawTabs() {
  $('tabs').replaceChildren(...TABS.map(([id, label]) => el('button', { type: 'button', textContent: label, role: 'tab', 'aria-selected': String(tab === id && !draft && !review), onclick: () => leave(() => { tab = id; draft = review = null; draw(); }) })));
}
const changedDraft = () => draft && JSON.stringify(draft.a) !== draft.was;
function leave(go) { if (changedDraft()) sure('Thoát mà không lưu?', 'Các thay đổi sẽ bị mất.', 'Thoát', go); else go(); }

function draw() {
  if (!S || !defs) return;
  drawTabs();
  $('paused').checked = S.paused;
  $('stopAll').hidden = !S.list.some((a) => a.running);
  const key = document.activeElement && document.activeElement.dataset.key;
  const top = main.scrollTop;
  main.replaceChildren(...(draft ? editor() : review ? importing() : { list, examples, history, vars }[tab]()));
  main.scrollTop = top;
  if (key) { const e = main.querySelector(`[data-key="${CSS.escape(key)}"]`); if (e) e.focus(); }
}

// ---- the list ----

function list() {
  const file = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    if (f.size > 1024 * 1024) return say('Tệp quá lớn', true);
    const text = await f.text();
    const r = await call('import', { text });
    if (r) { review = { text, items: r.v }; draw(); }
  };
  const bar = el('div', { className: 'bar' }, [
    button('Tự động hóa mới', () => edit(null), { kind: 'primary', key: 'new' }), button('Nhập', () => file.click(), { key: 'import' }),
    S.list.length ? button('Xuất tất cả', () => save(null), { key: 'export' }) : null, file,
  ]);
  const note = S.note ? el('p', { className: 'warn', textContent: S.note }) : null;
  if (!S.list.length) return [bar, note, el('div', { className: 'card' }, el('div', { className: 'empty', textContent: 'Chưa có tự động hóa. Hãy tạo mới hoặc bắt đầu từ mẫu có sẵn.' }))].filter(Boolean);
  return [bar, note, el('div', { className: 'card' }, S.list.map(row))].filter(Boolean);
}

function row(a, i) {
  const t = a.whenText.length ? a.whenText.join(' hoặc ') : 'Chạy khi bạn hoặc một tự động hóa khác khởi chạy';
  const info = [
    el('div', { className: 'name', textContent: a.name }), sub(`${t} → ${a.doText.join(', ') || 'chưa có hành động'}`.slice(0, 260)),
    a.problems.length ? sub(a.problems.join('. '), 'warn') : null,
    a.on ? a.warn.map((w) => sub(w, 'warn')) : null,
    a.on && a.loops ? sub('Các bước có thể kích hoạt lại tự động hóa này. Liguni Link sẽ ngăn lần chạy lặp đó.', 'warn') : null,
    a.from === 'import' && a.risks.length ? sub(a.allowed ? 'Đã nhập và được phép làm tất cả các bước' : 'Đã nhập và cần xác nhận trước một số bước', a.allowed ? '' : 'warn') : null,
    a.running ? sub('Đang chạy') : a.last ? sub(`${when(a.last.at)}: ${resultText(a.last)}`, a.last.result === 'failed' ? 'bad' : '') : null,
    a.on && !S.paused && Number.isFinite(a.next) ? sub(`Tiếp theo · ${when(a.next)}`) : null,
  ].flat().filter(Boolean);
  const menu = [
    ['Sao chép', () => call('copy', { id: a.id })], ['Xuất', () => save(a.id)], i ? ['Chuyển lên', () => call('move', { id: a.id, by: -1 })] : null, i < S.list.length - 1 ? ['Chuyển xuống', () => call('move', { id: a.id, by: 1 })] : null,
    a.from === 'import' && a.risks.length ? (a.allowed ? ['Hỏi lại', () => call('allow', { id: a.id, allow: false })] : ['Cho phép các bước', () => allow(a)]) : null,
    ['Xóa', () => sure(`Xóa “${a.name}”?`, 'Không thể hoàn tác.', 'Xóa', () => call('remove', { id: a.id }))],
  ].filter(Boolean);
  const more = el('select', { 'aria-label': `Thêm tùy chọn cho ${a.name}`, data: { key: `more-${a.id}` } }, [el('option', { value: '', textContent: 'Thêm tùy chọn' }), ...menu.map(([l], n) => el('option', { value: String(n), textContent: l }))]);
  more.onchange = () => { const m = menu[Number(more.value)]; more.value = ''; m[1](); };
  const on = el('input', { type: 'checkbox', className: 'switch', checked: a.on, 'aria-label': a.name, data: { key: `on-${a.id}` } });
  on.onchange = async () => { if (!await call('on', { id: a.id, on: on.checked })) on.checked = a.on; };
  return el('div', { className: 'row' }, [el('div', { className: 'text' }, info), el('div', { className: 'controls' }, [
    a.running ? button('Dừng', () => call('stop', { id: a.id }), { key: `run-${a.id}` }) : button('Chạy ngay', () => call('run', { id: a.id }), { key: `run-${a.id}`, name: `Chạy ${a.name} ngay` }),
    button('Chỉnh sửa', () => edit(a), { key: `edit-${a.id}`, name: `Chỉnh sửa ${a.name}` }), more, on])]);
}

function allow(a) {
  const d = $('ask');
  d.replaceChildren(el('h3', { textContent: `Cho phép “${a.name}” thực hiện các bước này mà không hỏi?` }), el('ul', { className: 'lines' }, a.risks.map((r) => el('li', { textContent: `${r.why}: ${r.text}` }))),
    el('p', { textContent: '' }), el('div', { className: 'controls' }, [button('Hủy', () => d.close()), button('Cho phép', () => { d.close(); call('allow', { id: a.id, allow: true }); })]));
  d.showModal();
}

async function save(id) {
  const r = await call('export', id ? { id } : {});
  if (!r) return;
  const url = URL.createObjectURL(new Blob([r.v], { type: 'application/json' }));
  el('a', { href: url, download: 'automations.json' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  say('Tệp chứa địa chỉ, số và văn bản trong các bước. Hãy xem lại trước khi chia sẻ.');
}

// ---- an import, in full ----

function importing() {
  const risky = review.items.some((x) => x.risks.length);
  return [
    el('h2', { textContent: `${review.items.length} mục tự động hóa trong tệp này` }),
    sub('Đây là toàn bộ nội dung. Khi thêm, các mục này mặc định tắt.'), risky ? sub('Các bước được đánh dấu có thể gây hại nếu bị lạm dụng. Liguni Link sẽ hỏi mỗi lần đến khi bạn cho phép tự động hóa đó.', 'warn') : null, el('p'),
    ...review.items.map((x) => el('div', { className: 'card' }, el('div', { className: 'part' }, [
      el('div', { className: 'name', textContent: x.name }), el('ul', { className: 'lines' }, x.lines.map((l) => el('li', { className: `in${Math.min(6, l.in)}`, textContent: l.text }))), sub(x.limits),
      ...x.risks.map((r) => sub(`${r.why}: ${r.text}`, 'warn')), ...(x.problems.length ? [sub(`Cần xử lý trước khi bật · ${x.problems.join('. ')}`)] : []),
    ]))),
    el('div', { className: 'foot' }, [button(review.items.length === 1 ? 'Thêm' : 'Thêm tất cả', async () => { if (await call('import', { text: review.text, add: true })) { review = null; tab = 'list'; draw(); } }, { kind: 'primary' }), button('Hủy', () => { review = null; draw(); })]),
  ].filter(Boolean);
}

// ---- ready-made, history, variables ----

const examples = () => [
  sub('Mẫu vẫn tắt sau khi thêm. Hãy xem và chỉnh sửa trước khi bật.'), el('p'),
  el('div', { className: 'card' }, defs.examples.map((x) => el('div', { className: 'row' }, [
    el('div', { className: 'text' }, [el('div', { className: 'name', textContent: x.name }), sub(x.about)]),
    button('Thêm', async () => { const r = await call('example', { n: x.n }); if (r) { tab = 'list'; draw(); say(`Đã thêm ${x.name} ở trạng thái tắt.`); } }, { name: `Thêm ${x.name}`, key: `ex-${x.n}` }),
  ]))),
];

const stepName = (s) => (defs.actions.find((a) => a.id === s.label) || {}).label || s.label;
const trace = (h) => (h.steps || []).map((s) => el('li', { className: s.ok ? '' : 'bad', textContent: `${s.ok ? '✓' : '✗'} ${stepName(s)}${s.why ? `: ${s.why}` : ''}` }));
const history = () => (S.history.length ? [
  el('div', { className: 'bar' }, button('Xóa lịch sử', () => call('clearHistory'), { key: 'clear' })),
  el('div', { className: 'card' }, S.history.map((h) => el('div', { className: 'row' }, [el('div', { className: 'text' }, [
    el('div', { className: 'name', textContent: h.name }), sub(resultText(h), RESULT[h.result][1]), sub(`${when(h.at)} · Nguồn: ${h.by}${h.ms >= 1000 ? `, ${Math.round(h.ms / 1000)} giây` : ''}`),
    h.steps ? el('details', {}, [el('summary', { textContent: 'Các bước' }), el('ul', { className: 'lines' }, trace(h))]) : null,
  ])]))),
] : [el('div', { className: 'card' }, el('div', { className: 'empty', textContent: 'Chưa có lượt chạy.' }))]);

const vars = () => {
  const all = Object.entries(S.vars);
  return [sub('Biến dùng chung giữa các tự động hóa. Đặt biến trong một bước rồi truy cập bằng {name}.'), el('p'), el('div', { className: 'card' }, all.length ? all.map(([k, v]) => el('div', { className: 'row' }, [
    el('div', { className: 'text' }, [el('div', { className: 'name', textContent: k }), sub(v.slice(0, 300))]), button('Xóa biến', () => call('forget', { name: k }), { name: `Xóa biến ${k}`, key: `var-${k}` })]))
    : el('div', { className: 'empty', textContent: 'Chưa có biến.' }))];
};

// ---- the editor ----

function edit(a) {
  const keep = ['id', 'name', 'on', 'when', 'match', 'if', 'do', 'busy', 'cooldown', 'perMinute', 'limit', 'keepGoing'];
  const x = a ? structuredClone(Object.fromEntries(keep.map((k) => [k, a[k]]))) : { name: '', on: true, when: [make(defs.triggers[0])], match: 'all', if: [], do: [], busy: 'skip', cooldown: 0, perMinute: 20, limit: 10, keepGoing: false };
  draft = { a: x, was: JSON.stringify(x), isNew: !a };
  tested = null;
  say('');
  draw();
  main.scrollTop = 0;
  const n = main.querySelector('input');
  if (n) n.focus();
}
function make(def) {
  const o = { type: def.type };
  for (const f of def.fields) o[f.key] = f.def !== undefined ? f.def : { number: f.min, select: f.options && f.options[0].value, days: [], paths: [], bool: false }[f.type] ?? '';
  if (def.type === 'action') Object.assign(o, { id: '', args: {} });
  if (def.type === 'if') Object.assign(o, { match: 'all', if: [make(defs.conditions[0])], then: [], else: [] });
  if (def.type === 'repeat') o.steps = [];
  if (def.type === 'setting') o.value = '';
  return o;
}

const optionsOf = (l, value) => l.map((o) => el('option', { value: String(o.value), textContent: o.label, selected: o.value === value, disabled: !!o.disabled }));
function pick(l, value, set, name) { const s = el('select', { ...(name ? { 'aria-label': name } : {}) }, optionsOf(l, value)); s.onchange = () => set(l.find((o) => String(o.value) === s.value).value); return s; }
function grouped(l, value, set, name, first) {
  const groups = new Map();
  for (const o of l) { if (!groups.has(o.group)) groups.set(o.group, []); groups.get(o.group).push(o); }
  const s = el('select', { 'aria-label': name }, [first ? el('option', { value: '', textContent: first, selected: !value }) : null, ...[...groups].map(([g, os]) => el('optgroup', { label: g }, optionsOf(os, value)))]);
  s.onchange = () => set(s.value);
  return s;
}

function valuesHere() {
  const names = new Set(['time', 'date']);
  for (const t of draft.a.when) for (const g of (defs.triggers.find((d) => d.type === t.type) || { gives: [] }).gives) names.add(g);
  for (const g of ['choice', 'answer', 'count']) names.add(g);
  const set = [];
  const go = (l) => l.forEach((s) => { if (s.type === 'set' && s.name) set.push(s.name); for (const k of ['then', 'else', 'steps']) if (s[k]) go(s[k]); });
  go(draft.a.do);
  return [...[...names].map((n) => [n, defs.values[n] || n]), ...[...new Set([...set, ...Object.keys(S.vars)])].map((n) => [n, `${n} (biến)`])];
}
// Text a value may go into: the box, and a list that puts {name} where the cursor is.
function withValues(input, put) {
  const s = el('select', { className: 'values', 'aria-label': 'Chèn giá trị' }, [el('option', { value: '', textContent: 'Giá trị' }), ...valuesHere().map(([n, l]) => el('option', { value: n, textContent: l }))]);
  s.onchange = () => {
    if (!s.value) return;
    const t = `{${s.value}}`, at = input.selectionStart ?? input.value.length;
    input.value = input.value.slice(0, at) + t + input.value.slice(input.selectionEnd ?? at);
    s.value = '';
    put(input.value);
    input.focus();
    input.setSelectionRange(at + t.length, at + t.length);
  };
  return s;
}

function recorder(value, set) {
  const b = button('', () => (on ? stop() : start()));
  let on = false;
  const show = () => { b.textContent = on ? 'Bấm tổ hợp phím' : value ? value.replace(/\b(Key|Digit)(?=\w$)/, '') : 'Ghi phím'; b.classList.toggle('recording', on); };
  const key = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.code === 'Escape' && !e.ctrlKey && !e.altKey && !e.metaKey) return stop();
    if (/^(Control|Shift|Alt|Meta|OS)/.test(e.code) || !e.code) return;
    value = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift', e.metaKey && 'Meta', e.code].filter(Boolean).join('+');
    set(value);
    stop();
  };
  function start() { on = true; window.addEventListener('keydown', key, true); show(); }
  function stop() { on = false; window.removeEventListener('keydown', key, true); show(); }
  b.onblur = stop;
  show();
  return el('span', { className: 'with' }, [b, button('Xóa', () => { value = ''; set(''); show(); }, { kind: 'small' })]);
}

function deviceList(f, value) {
  const known = new Map(S.devices.map((d) => [d.id, d.name || 'Một thiết bị']));
  for (const [id, n] of Object.entries(S.names)) if (!known.has(id)) known.set(id, `${n} (chưa kết nối)`);
  if (value && value !== '?' && !known.has(value)) known.set(value, 'Thiết bị không có sẵn');
  return [{ value: '', label: f.none || 'Thiết bị kết nối gần nhất' }, ...(value === '?' ? [{ value: '?', label: 'Chọn thiết bị' }] : []), ...[...known].map(([v, label]) => ({ value: v, label }))];
}

// One control for a field. o: the object that has it.
function control(f, o, redraw) {
  const v = o[f.key], put = (x) => { o[f.key] = x; };
  switch (f.type) {
    case 'number': { const i = el('input', { type: 'number', min: f.min, max: f.max, step: f.min < 1 && f.min > 0 ? 0.1 : 1, value: v ?? '' }); i.oninput = () => put(i.value === '' ? undefined : Number(i.value)); return i; }
    case 'select': return pick(f.options, v, (x) => { put(x); redraw(); });
    case 'bool': case 'switch': { const i = el('input', { type: 'checkbox', className: 'switch', checked: v === true }); i.onchange = () => put(i.checked); return i; }
    case 'time': { const i = el('input', { type: 'time', value: v, required: true }); i.onchange = () => { if (i.value) put(i.value.slice(0, 5)); }; return i; }
    case 'days': return el('span', { className: 'days' }, ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((l, i) => { const d = (i + 1) % 7; const b = button(l, () => { put(o[f.key].includes(d) ? o[f.key].filter((x) => x !== d) : [...o[f.key], d]); b.setAttribute('aria-pressed', String(o[f.key].includes(d))); }, { kind: 'small' }); b.setAttribute('aria-pressed', String(v.includes(d))); return b; }));
    case 'device': return pick(deviceList(f, v || ''), v || '', put);
    case 'keys': return recorder(v || '', put);
    case 'automation': return pick([{ value: '', label: 'Chọn' }, ...S.list.filter((a) => a.id !== draft.a.id).map((a) => ({ value: a.id, label: a.name }))], v, put);
    case 'app': {
      const s = el('select', {}, [el('option', { value: v || '', textContent: v || 'Chọn' })]);
      const fillIn = () => s.replaceChildren(...optionsOf([{ value: '', label: 'Chọn' }, ...(v && !apps.some((x) => x.id === v) ? [{ value: v, label: v }] : []), ...apps.map((x) => ({ value: x.id, label: x.name }))], v || ''));
      if (apps) fillIn(); else TwinDesk.call('apps').then((l) => { apps = l; fillIn(); }, () => {});
      s.onchange = () => put(s.value);
      return s;
    }
    case 'path': case 'paths': {
      const many = f.type === 'paths', i = el(many ? 'textarea' : 'input', { value: many ? (v || []).join('\n') : v || '', spellcheck: false, placeholder: many ? 'Mỗi đường dẫn một dòng' : 'Đường dẫn' });
      if (!many) i.type = 'text';
      i.oninput = () => put(many ? i.value.split('\n').map((x) => x.trim()).filter(Boolean) : i.value.trim());
      return el('span', { className: 'with' }, [i, defs.can.files ? button('Chọn', async () => { const r = await call('pick'); if (r && r.v.length) { put(many ? [...(o[f.key] || []), ...r.v] : r.v[0]); redraw(); } }) : null]);
    }
    default: {
      const long = f.type === 'lines' || f.multiline;
      const i = el(long ? 'textarea' : 'input', { value: v ?? '', maxLength: long ? 4000 : f.max || (f.type === 'url' ? 2000 : 500), spellcheck: false });
      if (!long) i.type = 'text';
      i.oninput = () => put(i.value);
      return f.fill || f.type === 'url' ? el('span', { className: 'with' }, [i, withValues(i, put)]) : i;
    }
  }
}
const WIDE = ['lines', 'url', 'paths', 'days'];
function fields(list, o, redraw) {
  return el('div', { className: 'fields' }, list.filter((f) => !f.show || Object.entries(f.show).every(([k, vs]) => vs.includes(o[k]))).map((f) => {
    const c = control(f, o, redraw);
    const inner = c.matches('input, select, textarea') ? c : c.querySelector('input, select, textarea');
    if (inner) inner.setAttribute('aria-label', f.label || f.key);
    return el('div', { className: `field ${WIDE.includes(f.type) || f.multiline ? 'wide' : ''}` }, [el('span', { textContent: f.label || '\u00a0' }), c, f.hint ? sub(f.hint) : null]);
  }));
}

// A list of blocks with Up, Down and Remove.
function blocks(items, one, what, redraw) {
  return items.map((x, i) => {
    const swap = (j) => { [items[i], items[j]] = [items[j], items[i]]; redraw(); };
    const tools = [
      items.length > 1 && what === 'step' ? button('↑', () => swap(i - 1), { kind: 'small', name: 'Chuyển lên', disabled: !i }) : null,
      items.length > 1 && what === 'step' ? button('↓', () => swap(i + 1), { kind: 'small', name: 'Chuyển xuống', disabled: i === items.length - 1 }) : null,
      button('Gỡ', () => { items.splice(i, 1); redraw(); }, { kind: 'small', name: `Gỡ ${{ step: 'bước', condition: 'điều kiện', trigger: 'sự kiện kích hoạt' }[what]} này` }),
    ];
    return one(x, tools, i);
  });
}
const kinds = (l) => l.map((d) => ({ value: d.type, label: d.label, group: d.group }));

function conditions(o, redraw) {
  return [
    o.if.length > 1 ? el('div', { className: 'with' }, pick([{ value: 'all', label: 'Tất cả các điều kiện' }, { value: 'any', label: 'Bất kỳ điều kiện nào' }], o.match, (v) => { o.match = v; }, 'Số điều kiện cần thỏa mãn')) : null,
    ...blocks(o.if, (c, tools, i) => {
      const def = defs.conditions.find((d) => d.type === c.type);
      return el('div', { className: 'block' }, [el('div', { className: 'head' }, [pick(kinds(defs.conditions), c.type, (v) => { o.if[i] = make(defs.conditions.find((d) => d.type === v)); redraw(); }, 'Điều kiện'), el('span', { className: 'sub' }), ...tools]), fields(def.fields, c, redraw)]);
    }, 'condition', redraw),
    el('div', { className: 'add' }, button('Thêm điều kiện', () => { o.if.push(make(defs.conditions[0])); redraw(); })),
  ].filter(Boolean);
}

const hintOf = (s) => { const d = defs.steps.find((x) => x.type === s.type); return d.hint || ''; };
function steps(items, depth, redraw) {
  const box = blocks(items, (s, tools) => {
    const def = defs.steps.find((d) => d.type === s.type);
    const kids = [el('div', { className: 'head' }, [s.type === 'action' ? actionPick(s, redraw) : el('strong', { textContent: def.label }), el('span', { className: 'sub', textContent: hintOf(s) }), ...tools])];
    if (s.type === 'action') {
      const a = defs.actions.find((x) => x.id === s.id);
      if (a && !a.ok) kids.push(sub(a.why, 'warn'));
      if (a && a.desc) kids.push(sub(a.desc));
      if (a) kids.push(fields(a.fields.map((f) => ({ ...f, max: f.type === 'number' ? f.max : undefined, none: 'Điện thoại kích hoạt hoặc điện thoại kết nối gần nhất', fill: a.id === 'phone.notify' && f.type === 'text' })), s.args, redraw));
      if (s.id === 'text') kids.push(sub('Giá trị không được chèn ở đây vì văn bản nhập có thể chạy lệnh. Hãy dùng bước sao chép văn bản.'));
    } else kids.push(fields(def.fields.filter((f) => f.type !== 'setting'), s, redraw));
    if (s.type === 'setting') kids.push(setting(s, redraw));
    if (s.type === 'if') kids.push(el('div', { className: 'nested' }, conditions(s, redraw)), el('div', { className: 'nested' }, [sub('Thì'), ...steps(s.then, depth + 1, redraw)]), el('div', { className: 'nested' }, [sub('Nếu không'), ...steps(s.else, depth + 1, redraw)]));
    if (s.type === 'repeat') kids.push(el('div', { className: 'nested' }, steps(s.steps, depth + 1, redraw)));
    return el('div', { className: 'block' }, kids);
  }, 'step', redraw);
  const all = defs.steps.filter((d) => d.type !== 'action' && (depth < 4 || !['if', 'repeat'].includes(d.type)));
  const add = grouped([{ value: 'action', label: 'Hành động trên máy tính này hoặc điện thoại', group: 'Hành động' }, ...kinds(all)], '', (v) => { if (v) { items.push(make(defs.steps.find((d) => d.type === v))); redraw(); } }, 'Thêm bước', 'Thêm bước');
  return [...box, el('div', { className: 'add' }, add)];
}
function actionPick(s, redraw) {
  return grouped(defs.actions.map((a) => ({ value: a.id, label: a.label, group: a.group })), s.id, (v) => {
    const a = defs.actions.find((x) => x.id === v);
    s.id = v;
    s.args = {};
    for (const f of a ? a.fields : []) if (f.type === 'number') s.args[f.key] = Math.round((f.min + f.max) / 2); else if (f.type === 'switch') s.args[f.key] = f.key === 'on';
    redraw();
  }, 'Hành động', 'Chọn hành động');
}
function setting(s, redraw) {
  const d = defs.settings.find((x) => x.path === s.path);
  const kids = [pick([{ value: '', label: 'Chọn cài đặt' }, ...defs.settings.map((x) => ({ value: x.path, label: x.label }))], s.path, (v) => { s.path = v; const n = defs.settings.find((x) => x.path === v); s.value = n ? (n.offOnly ? false : n.value) : ''; redraw(); }, 'Cài đặt')];
  if (d) kids.push(control({ key: 'value', type: d.type === 'switch' ? 'bool' : d.type === 'color' ? 'text' : d.type, options: (d.options || []).map((v) => ({ value: v, label: String(v) })), min: d.min, max: d.max }, s, redraw));
  if (d && d.offOnly) kids.push(sub('Tự động hóa chỉ có thể tắt cài đặt này.'));
  return el('div', { className: 'fields' }, kids);
}

function editor() {
  const { a } = draft, redraw = () => { const t = main.scrollTop; draw(); main.scrollTop = t; };
  const name = el('input', { type: 'text', value: a.name, maxLength: 80, placeholder: 'Tên', 'aria-label': 'Tên' });
  name.oninput = () => { a.name = name.value; };
  const triggers = blocks(a.when, (t, tools, i) => {
    const def = defs.triggers.find((d) => d.type === t.type);
    return el('div', { className: 'block' }, [
      el('div', { className: 'head' }, [grouped(kinds(defs.triggers), t.type, (v) => { a.when[i] = make(defs.triggers.find((d) => d.type === v)); redraw(); }, 'Khi'), el('span', { className: 'sub' }), ...tools]),
      def.why && !t.device ? sub(def.why, 'warn') : null, fields(def.fields, t, redraw)]);
  }, 'trigger', redraw);
  const N = (key, label, min, max, hint) => ({ key, type: 'number', label, min, max, hint });
  const card = (title, kids) => [el('h2', { textContent: title }), el('div', { className: 'card' }, el('div', { className: 'part' }, kids))];
  const send = async (more) => { const r = await call('save', { automation: { ...a, ...more } }); if (r) { draft = null; tab = 'list'; draw(); } };
  const t = tested;
  return [
    ...card(draft.isNew ? 'Tự động hóa mới' : 'Tự động hóa', [name]),
    ...card('Khi xảy ra một trong các sự kiện sau', [...(a.when.length ? triggers : [sub('Chưa có sự kiện kích hoạt. Tự động hóa chạy khi bạn bấm Chạy ngay hoặc khi tự động hóa khác gọi.')]), el('div', { className: 'add' }, button('Thêm sự kiện kích hoạt', () => { a.when.push(make(defs.triggers[0])); redraw(); }))]),
    ...card('Chỉ khi', conditions(a, redraw)),
    ...card('Thực hiện', steps(a.do, 0, redraw)),
    ...card('Giới hạn', [fields([
      { key: 'busy', type: 'select', label: 'Khi lượt trước vẫn đang chạy', options: [{ value: 'skip', label: 'Bỏ qua lượt mới' }, { value: 'queue', label: 'Xếp hàng chờ' }, { value: 'restart', label: 'Dừng và chạy lại' }] },
      N('cooldown', 'Số giây giữa các lượt chạy', 0, 86400, '0 để bỏ giới hạn'), N('perMinute', 'Số lượt tối đa mỗi phút', 1, 60), N('limit', 'Số phút tối đa mỗi lượt', 1, 1440), { key: 'keepGoing', type: 'bool', label: 'Tiếp tục nếu một bước thất bại' }], a, () => {})]),
    t ? el('div', { className: 'card' }, el('div', { className: 'part', role: 'status' }, t === 'on' ? sub('Đang thử') : [sub(resultText(t), RESULT[t.result][1]), el('ul', { className: 'lines' }, trace(t))])) : null,
    el('div', { className: 'foot' }, [
      button('Lưu', () => send({}), { kind: 'primary' }), a.on ? button('Lưu và tắt', () => send({ on: false })) : button('Lưu và bật', () => send({ on: true })),
      button('Chạy thử', async () => { tested = 'on'; redraw(); const r = await call('test', { automation: a }); tested = r ? r.v : null; if (draft) redraw(); }, { disabled: t === 'on' }),
      button('Hủy', () => leave(() => { draft = null; draw(); })), el('span', { className: 'text sub', textContent: 'Chạy thử sẽ thực hiện các bước thật với dữ liệu mẫu và bỏ qua mục “Chỉ khi”.' })]),
  ].filter(Boolean);
}

// ---- start ----

$('paused').onchange = () => call('pause', { on: $('paused').checked });
$('stopAll').onclick = () => call('stopAll');
TwinDesk.onState((s) => {
  if (!s) return;
  S = s;
  if (draft || review) { $('paused').checked = S.paused; $('stopAll').hidden = !S.list.some((a) => a.running); return; } // nothing moves under your hands
  draw();
});
TwinDesk.call('defs').then((d) => { defs = d; draw(); }, (e) => say(e.message, true));

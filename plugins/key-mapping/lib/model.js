// Liguni Link plugins. GPL-3.0, see LICENSE.
// A layout of controls ("scheme"): what each kind of control has, the check of a file that says it is one, and the files
// NectarLink makes (docs/guide/mirroring.md there describes them). No I/O.
//   {format: 'twindesk-keymap', version: 1, name, app, note, landscape: [control], portrait: [control]}
//   A control: {type, x, y, …}. x, y and every place: 0 to 1 of the picture, from the left and the top. Lengths (r, far…):
//   parts of the picture's shorter side, so a circle is a circle whatever the screen's shape.
// The editor builds its options from KINDS too, so what can be set and what is accepted are one list.
'use strict';

const K = require('./keys.js');

const FORMAT = 'twindesk-keymap';
const VERSION = 1;
const MAX_FILE = 256 * 1024;
const MAX_CONTROLS = 120; // in each orientation
const MAX_STEPS = 100;
const WAYS = ['landscape', 'portrait'];
const STICKS = [['', 'Không dùng'], ['left', 'Cần trái'], ['right', 'Cần phải']];

const num = (k, label, def, min, max, step, o) => ({ k, label, t: 'num', def, min, max, step, ...o });
const pick = (k, label, options, o) => ({ k, label, t: 'pick', def: options[0][0], options, ...o });
const yes = (k, label, o) => ({ k, label, t: 'yes', def: false, ...o });
const R = (def) => num('r', 'Kích thước', def, 0.02, 1, 0.01);
const ANGLE = num('angle', 'Hướng (độ, 0 sang phải, 90 xuống dưới)', 0, -180, 180, 5);
const SENS = [num('sensX', 'Độ nhạy ngang', 1, 0.05, 10, 0.05), num('sensY', 'Độ nhạy dọc', 1, 0.05, 10, 0.05)];
const RECENTRE = [
  num('range', 'Quãng kéo trước khi đặt lại điểm chạm', 0.35, 0.05, 1, 0.01),
  num('gap', 'Thời gian dừng trước khi đặt lại (ms)', 0, 0, 200, 5),
  num('rest', 'Nhấc ngón khi chuột đứng yên (ms, 0 để tắt)', 0, 0, 5000, 50),
];
const HERO = { k: 'hero', label: 'Nhân vật của bạn', def: [0.5, 0.5] };
const REACH = num('reach', 'Quãng di chuột để đạt biên độ tối đa', 0.35, 0.05, 1.5, 0.05);

// keys: [name, label, where its chip sits: {to: a point} | {r: a length, at: degrees or the name of an angle}, default key]
// points: other places it has. fields: what else can be set; when: shown only while another field has that value.
const KINDS = {
  tap: { label: 'Chạm một điểm', hint: 'Giữ phím để giữ điểm chạm', keys: [['key', 'Phím']], fields: [
    pick('mode', 'Chế độ', [['hold', 'Khi giữ phím'], ['toggle', 'Bấm để giữ, bấm lại để thả'], ['tap', 'Chạm nhanh một lần']]), num('time', 'Thời gian chạm (ms)', 60, 20, 2000, 10, { when: ['mode', 'tap'] })] },
  repeat: { label: 'Chạm lặp lại', hint: 'Chạm liên tục', keys: [['key', 'Phím']], fields: [
    num('rate', 'Số lần chạm mỗi giây', 10, 1, 25, 1), pick('mode', 'Chế độ', [['hold', 'Khi giữ phím'], ['toggle', 'Bấm để bắt đầu, bấm lại để dừng'], ['count', 'Chạm đủ số lần']]), num('count', 'Số lần chạm', 3, 1, 100, 1, { when: ['mode', 'count'] })] },
  dpad: { label: 'D-pad', hint: 'Cần di chuyển', keys: [['up', 'Lên', { r: 'r', at: -90 }, 'KeyW'], ['left', 'Trái', { r: 'r', at: 180 }, 'KeyA'], ['down', 'Xuống', { r: 'r', at: 90 }, 'KeyS'], ['right', 'Phải', { r: 'r', at: 0 }, 'KeyD'], ['fast', 'Di chuyển xa hơn', { r: 'far', at: -45 }]], fields: [
    R(0.18), num('far', 'Quãng xa hơn (chạy)', 0.26, 0.02, 1, 0.01), yes('double', 'Bấm phím hướng hai lần để chạy'), pick('stick', 'Tay cầm', STICKS)] },
  aim: { label: 'Ngắm, xoay và bắn', hint: 'Di chuột để nhìn, bấm để bắn', keys: [['key', 'Bắt đầu hoặc dừng ngắm', null, 'F1'], ['fire', 'Bắn', { to: 'fireAt' }, 'Mouse0'], ['pause', 'Thả chuột', { r: 'range', at: 90 }]], points: [{ k: 'fireAt', label: 'Bắn', def: [0.86, 0.6] }], fields: [
    ...SENS, ...RECENTRE, pick('pauseMode', 'Thả chuột', [['hold', 'Khi giữ phím tương ứng'], ['toggle', 'Bấm để bật, bấm lại để tắt']]), pick('stick', 'Tay cầm', STICKS)] },
  look: { label: 'Nhìn tự do', hint: 'Dùng chuột hoặc phím để nhìn quanh', keys: [['key', 'Nhìn bằng chuột'], ['up', 'Lên', { r: 'range', at: -90 }], ['left', 'Trái', { r: 'range', at: 180 }], ['down', 'Xuống', { r: 'range', at: 90 }], ['right', 'Phải', { r: 'range', at: 0 }]], fields: [
    pick('mode', 'Chế độ', [['hold', 'Khi giữ phím'], ['toggle', 'Bấm để bật, bấm lại để tắt']]), ...SENS, num('speed', 'Tốc độ khi dùng phím', 0.8, 0.05, 5, 0.05), ...RECENTRE, pick('stick', 'Tay cầm', STICKS)] },
  swipe: { label: 'Vuốt', hint: 'Kéo nhanh một lần theo hướng bất kỳ', keys: [['key', 'Phím', { r: 'r', at: 'angle' }], ['back', 'Hướng ngược lại', { r: 'r', at: 'angle', turn: 180 }]], fields: [
    R(0.2), ANGLE, num('time', 'Thời gian (ms)', 120, 20, 3000, 10), yes('stay', 'Giữ điểm chạm đến khi nhả phím')] },
  zoom: { label: 'Thu phóng', hint: 'Chụm hoặc tách hai ngón', keys: [['in', 'Phóng to', { r: 'r', at: 'angle' }], ['out', 'Thu nhỏ', { r: 'r', at: 'angle', turn: 180 }]], fields: [
    R(0.25), ANGLE, num('speed', 'Tốc độ khi giữ', 1, 0.1, 5, 0.1), num('step', 'Mỗi lần bấm hoặc nấc cuộn', 0.15, 0.02, 1, 0.01)] },
  rotate: { label: 'Xoay', hint: 'Xoay bằng hai ngón', keys: [['left', 'Xoay trái', { r: 'r', at: 180 }], ['right', 'Xoay phải', { r: 'r', at: 0 }]], fields: [
    R(0.2), num('speed', 'Tốc độ khi giữ (độ/giây)', 120, 10, 720, 10), num('step', 'Mỗi lần bấm hoặc nấc cuộn (độ)', 15, 1, 180, 1)] },
  walk: { label: 'Di chuyển trong MOBA', hint: 'Đi đến vị trí bấm chuột', keys: [['key', 'Đi về phía con trỏ', null, 'Mouse2'], ['stop', 'Dừng', { r: 'r', at: 90 }]], points: [HERO], fields: [
    R(0.16), pick('mode', 'Chế độ', [['click', 'Bấm để đi tới vị trí đó'], ['hold', 'Khi giữ']]), num('pace', 'Thời gian đi hết cạnh ngắn của màn hình (ms)', 2500, 200, 20000, 100, { when: ['mode', 'click'] })] },
  skill: { label: 'Nút kỹ năng MOBA', hint: 'Giữ, ngắm bằng chuột rồi thả', keys: [['key', 'Kỹ năng'], ['cancel', 'Hủy', { to: 'cancelAt' }]], points: [HERO, { k: 'cancelAt', label: 'Hủy', def: [0.85, 0.2] }], fields: [
    R(0.14), REACH, pick('mode', 'Chế độ', [['aim', 'Giữ để ngắm, thả để tung chiêu'], ['quick', 'Tung chiêu ngay tại con trỏ']])] },
  edge: { label: 'Cuộn ở mép', hint: 'Đưa con trỏ ra mép để di chuyển bản đồ', keys: [['key', 'Bật và tắt (bỏ trống để luôn bật)']], fields: [
    num('margin', 'Độ rộng vùng mép', 0.04, 0.01, 0.3, 0.01), num('speed', 'Tốc độ', 0.8, 0.05, 5, 0.05), num('range', 'Quãng kéo trước khi đặt lại điểm chạm', 0.35, 0.05, 1, 0.01)] },
  scroll: { label: 'Cuộn', hint: 'Cuộn danh sách', keys: [['up', 'Lên', { r: 0.08, at: -90 }], ['down', 'Xuống', { r: 0.08, at: 90 }]], fields: [
    num('amount', 'Số nấc cuộn mỗi lần', 1, 0.1, 10, 0.1), num('rate', 'Số lần mỗi giây khi giữ', 10, 1, 30, 1)] },
  script: { label: 'Chuỗi thao tác', hint: 'Thực hiện nhiều thao tác chạm liên tiếp', keys: [['key', 'Phím']], fields: [
    pick('mode', 'Chế độ', [['once', 'Một lần'], ['hold', 'Lặp lại khi giữ'], ['toggle', 'Lặp lại đến khi bấm lần nữa']])], steps: true },
};
const STEPS = { down: ['finger', 'at'], move: ['finger', 'at', 'ms'], up: ['finger'], tap: ['at', 'ms'], wait: ['ms'], key: ['key', 'ms'] };

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const round = (v) => Math.round(v * 10000) / 10000;
const bad = (why) => { throw new Error(why); };
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max) : '');
const APP = /^[A-Za-z0-9_.-]{0,200}$/;

function unit(v, at) {
  if (typeof v !== 'number' || !(v >= 0 && v <= 1)) bad(`${at}: a number from 0 to 1`);
  return round(v);
}
const place = (v, at) => (isObj(v) ? { x: unit(v.x, `${at}.x`), y: unit(v.y, `${at}.y`) } : bad(`${at}: {x, y}`));
function number(v, min, max, at) {
  if (typeof v !== 'number' || !(v >= min && v <= max)) bad(`${at}: a number from ${min} to ${max}`);
  return round(v);
}

function step(s, at) {
  if (!isObj(s) || typeof s.do !== 'string' || !Object.hasOwn(STEPS, s.do)) bad(`${at}.do: ${Object.keys(STEPS).join(', ')}`);
  const o = { do: s.do };
  for (const f of STEPS[s.do]) {
    if (f === 'finger') { o.finger = number(s.finger === undefined ? 1 : s.finger, 1, 10, `${at}.finger`); if (!Number.isInteger(o.finger)) bad(`${at}.finger: a whole number`); }
    else if (f === 'at') { o.x = unit(s.x, `${at}.x`); o.y = unit(s.y, `${at}.y`); }
    else if (f === 'ms') o.ms = number(s.ms === undefined ? (s.do === 'move' ? 0 : 50) : s.ms, 0, 10000, `${at}.ms`);
    else o.key = K.board(s.key) || bad(`${at}.key: a key of the keyboard`);
  }
  return o;
}

// One control, as it is kept: every field there, nothing else. Throws what is wrong and where.
function control(c, at = 'control') {
  if (!isObj(c)) bad(`${at}: a control`);
  if (typeof c.type !== 'string' || !Object.hasOwn(KINDS, c.type)) bad(`${at}.type: ${Object.keys(KINDS).join(', ')}`);
  const kind = KINDS[c.type];
  const o = { type: c.type, x: unit(c.x, `${at}.x`), y: unit(c.y, `${at}.y`) };
  for (const [k] of kind.keys) {
    if (c[k] === undefined || c[k] === '') { o[k] = ''; continue; }
    o[k] = K.key(c[k]) || bad(`${at}.${k}: not a key this knows`);
  }
  for (const f of kind.fields) {
    const v = c[f.k];
    if (v === undefined) o[f.k] = f.def;
    else if (f.t === 'num') o[f.k] = number(v, f.min, f.max, `${at}.${f.k}`);
    else if (f.t === 'yes') o[f.k] = typeof v === 'boolean' ? v : bad(`${at}.${f.k}: true or false`);
    else o[f.k] = f.options.some((x) => x[0] === v) ? v : bad(`${at}.${f.k}: ${f.options.map((x) => x[0] || '""').join(', ')}`);
  }
  for (const p of kind.points || []) o[p.k] = c[p.k] === undefined ? { x: p.def[0], y: p.def[1] } : place(c[p.k], `${at}.${p.k}`);
  if (kind.steps) {
    const list = c.steps === undefined ? [] : c.steps;
    if (!Array.isArray(list) || list.length > MAX_STEPS) bad(`${at}.steps: up to ${MAX_STEPS} steps`);
    o.steps = list.map((s, i) => step(s, `${at}.steps[${i}]`));
  }
  return o;
}

// A whole scheme → the same, cleaned. Throws a sentence.
function scheme(v) {
  if (!isObj(v)) bad('This isn’t a key mapping');
  if (v.format !== FORMAT) bad('This isn’t a key mapping');
  if (!Number.isInteger(v.version) || v.version < 1) bad('version: a whole number');
  if (v.version > VERSION) bad('This was made by a newer version of Key mapping: update the plugin');
  const o = { format: FORMAT, version: VERSION, name: text(v.name, 60) || bad('name: it needs one'), app: '', note: text(v.note, 500) };
  if (v.app !== undefined) o.app = typeof v.app === 'string' && APP.test(v.app) ? v.app : bad('app: an app’s package name, like com.example.game');
  for (const w of WAYS) {
    const list = v[w] === undefined ? [] : v[w];
    if (!Array.isArray(list) || list.length > MAX_CONTROLS) bad(`${w}: a list of up to ${MAX_CONTROLS} controls`);
    o[w] = list.map((c, i) => control(c, `${w}[${i}]`));
  }
  return o;
}

// NectarLink's profile. Its joystick's r is a part of the picture's width; ours of the shorter side (a 20:9 screen here).
const THEIRS = { MouseLeft: 'Mouse0', MouseMiddle: 'Mouse1', MouseRight: 'Mouse2', MouseX1: 'Mouse3', MouseX2: 'Mouse4' };
function fromNectar(v) {
  const way = v.orientation === 'portrait' ? 'portrait' : v.orientation === 'landscape' ? 'landscape' : bad('orientation: landscape or portrait');
  if (!Array.isArray(v.items) || v.items.length > MAX_CONTROLS) bad(`items: up to ${MAX_CONTROLS}`);
  const theirs = (k) => (typeof k === 'string' && Object.hasOwn(THEIRS, k) ? THEIRS[k] : k);
  const list = v.items.map((c, i) => {
    if (!isObj(c)) bad(`items[${i}]: an item`);
    if (c.type === 'tap') return { type: 'tap', key: theirs(c.key), x: c.x, y: c.y };
    if (c.type !== 'joystick') bad(`items[${i}].type: tap or joystick`);
    const keys = isObj(c.keys) ? c.keys : bad(`items[${i}].keys`);
    const r = Math.min(1, Math.max(0.02, number(c.r, 0, 1, `items[${i}].r`) * (way === 'landscape' ? 20 / 9 : 1)));
    return { type: 'dpad', x: c.x, y: c.y, r, far: r, up: theirs(keys.up), left: theirs(keys.left), down: theirs(keys.down), right: theirs(keys.right) };
  });
  return scheme({ format: FORMAT, version: 1, name: v.name, app: v.app === undefined || v.app === null ? '' : v.app, [way]: list });
}

// What a file has → a scheme. Throws a sentence.
function parse(file) {
  if (Buffer.byteLength(file) > MAX_FILE) bad('The file is too large for a key mapping');
  let v;
  try { v = JSON.parse(String(file).replace(/^\ufeff/, '')); } catch (_) { bad('This isn’t a key mapping'); }
  return isObj(v) && v.format === 1 && Array.isArray(v.items) ? fromNectar(v) : scheme(v);
}
const write = (s) => JSON.stringify(scheme(s), null, 2) + '\n';

// Where each of its keys shows: {x, y} of the picture, and dx, dy in shorter sides from there.
function chips(c) {
  const out = [];
  for (const [k, , at] of KINDS[c.type].keys) {
    if (!c[k]) continue;
    const p = at && at.to ? c[at.to] : c;
    let dx = 0, dy = 0;
    if (at && at.r) {
      const r = typeof at.r === 'number' ? at.r : c[at.r];
      const a = (((typeof at.at === 'string' ? c[at.at] : at.at) + (at.turn || 0)) * Math.PI) / 180;
      dx = r * Math.cos(a); dy = r * Math.sin(a);
    }
    out.push({ x: p.x, y: p.y, dx: round(dx), dy: round(dy), text: K.label(c[k]) });
  }
  return out;
}

// All of them for the picture while playing: what is at one place (a key and a controller's button) in one.
function shown(list) {
  const by = new Map();
  for (const c of list.flatMap(chips)) {
    const at = [c.x, c.y, c.dx, c.dy].join();
    if (by.has(at)) by.get(at).text += ` / ${c.text}`; else by.set(at, c);
  }
  return [...by.values()];
}

module.exports = { FORMAT, VERSION, MAX_FILE, MAX_CONTROLS, MAX_STEPS, WAYS, KINDS, STEPS, APP, control, scheme, parse, write, chips, shown, text };

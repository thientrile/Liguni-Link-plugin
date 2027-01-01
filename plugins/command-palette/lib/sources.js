// Liguni Link plugins, Command palette. GPL-3.0, see LICENSE.
// What the palette finds. Each source is asked when the palette opens and forgotten when it closes; one that fails or is
// switched off in Liguni Link only leaves out its own entries.
//
//   SOURCES  [{id, label, setting, kinds, later, load(x)}]   later: it asks a phone, and only once something is typed
//            load → entries, or {entries, why} when a part of it failed. x: {ctx, used, close}
//   An entry: {id, kind, t: title, s: what's under it, g: group, k: more words to find it by, v: value, ic: icon,
//              off: why it can't, secret: nothing about it is written down, once: never remembered, ops} (ops: steps.js)
'use strict';

const { otpOf } = require('./code.js');
const Power = require('./power.js');

const words = (...a) => a.filter(Boolean).join(' ');
const short = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const errText = (e) => String((e && e.message) || e || 'failed').slice(0, 300);
const ANDROID = 'android';

// Each phone asked by itself: one that doesn't answer doesn't hide what the others said.
async function each(list, fn) {
  const entries = [];
  let why = '';
  await Promise.all(list.map(async (d) => { try { entries.push(...await fn(d)); } catch (e) { why = errText(e); } }));
  return { entries, why };
}
const phones = (ctx) => ctx.phone.devices();
const isOn = (ctx, p) => { try { return ctx.control.get(p) === true; } catch (_) { return false; } };

// ---- actions ----

// The Deck's actions that ask first: they send, start something others see, or can lose work.
const ASK = {
  'phone.sendfile': (v) => ({ title: `Gửi ${v.paths.length} tệp?`, text: v.paths.join('\n'), yes: 'Gửi' }),
  'phone.sendclip': () => ({ title: 'Gửi nội dung trong bảng tạm tới điện thoại?', yes: 'Gửi' }),
  'phone.notify': (v) => ({ title: 'Hiển thị nội dung này trên điện thoại?', text: words(v.title, v.text), yes: 'Gửi' }),
  'win.close': () => ({ title: 'Đóng cửa sổ đang ở phía trước?', yes: 'Đóng', danger: true }),
  'sys.sleep': () => ({ title: 'Cho máy tính này ngủ?', yes: 'Ngủ', danger: true }),
  'script': (v) => ({ title: 'Chạy tập lệnh này?', text: v.path, yes: 'Chạy', danger: true }),
  'obs.stream': () => ({ title: 'Bắt đầu hoặc dừng phát trực tiếp trong OBS Studio?', yes: 'Tiếp tục', danger: true }),
};
const OPTIONAL = ['title'];
// More words to find them by, and the ones that are run again and again: the palette stays for the next Enter.
const WORDS = {
  'media.playpause': 'pause resume music song video spotify', 'media.next': 'skip music song', 'media.prev': 'back music song', 'media.stop': 'music song',
  'volume.up': 'sound louder', 'volume.down': 'sound quieter lower', 'volume.set': 'sound level', 'volume.toggle': 'sound silence speaker', 'mic.toggle': 'mic voice call',
  'bright.up': 'screen brighter', 'bright.down': 'screen dimmer', 'sys.lock': 'computer pc', 'sys.sleep': 'suspend power computer pc', 'sys.screenoff': 'screen monitor', 'sys.screenshot': 'capture screen', 'sys.shotarea': 'capture snip area region', 'sys.darkmode': 'theme light appearance',
};
const WINDOW = 'window snap tile move resize'; // every win.* action
const STAY = ['media.next', 'media.prev', 'volume.up', 'volume.down', 'bright.up', 'bright.down'];
const STEP = { 'volume.up': { step: 6 }, 'volume.down': { step: 6 } }; // as the Deck has them, so nothing is asked
const LEVEL = { 'volume.set': 'volume', 'bright.set': 'brightness' }; // "volume 40"
const NEXT = ['output', 'input']; // without a device: the next one in the system's list

function actions({ ctx }) {
  return ctx.actions.catalog().filter((a) => a.id !== 'macro').map((a) => ({
    id: `a:${a.id}`, kind: 'action', t: a.label, s: a.ok ? a.desc : a.why, g: a.group, k: words(WORDS[a.id], a.id.startsWith('win.') && WINDOW), ic: 'action', level: LEVEL[a.id], ...(a.ok ? {} : { off: a.why }),
    ops: [{
      label: 'Chạy',
      fields: STEP[a.id] ? [] : a.fields.map((f) => ({ ...f, optional: OPTIONAL.includes(f.key) || NEXT.includes(a.id), min: f.min ?? 0, max: f.max ?? 1e6, ...(f.key === 'id' && f.type === 'text' ? { hint: NEXT.includes(a.id) ? 'Bỏ trống để chọn mục tiếp theo' : 'Địa chỉ Bluetooth của thiết bị' } : {}) })),
      ask: ASK[a.id],
      after: !a.id.startsWith('phone.') && !STAY.includes(a.id), // it's for the app in front, not for the palette
      run: async (args) => { const r = await ctx.actions.run({ id: a.id, args: { ...STEP[a.id], ...args } }); if (!r.ok) throw new Error(r.why); return STAY.includes(a.id) ? { stay: true, note: a.label } : undefined; },
    }],
  }));
}

// ---- power ----

function power({ ctx }) {
  if (!ctx.can('exec')) return [];
  return Power.of(ctx.system.os).map((p) => ({
    id: `w:${p.id}`, kind: 'action', t: p.t, s: '', g: 'Nguồn', k: `${p.k} power computer pc`, ic: 'power',
    ops: [{ label: p.t, danger: true, ask: () => ({ title: p.title, text: 'Hãy lưu công việc trước.', yes: p.t, danger: true }), run: p.run }],
  }));
}

// ---- this computer's apps, and its files ----

const act = async (ctx, id, args) => { const r = await ctx.actions.run({ id, args }); if (!r.ok) throw new Error(r.why); };

async function programs({ ctx }) {
  return (await ctx.actions.apps()).slice(0, 2000).map((a) => ({
    id: `o:${a.id}`, secret: true, kind: 'program', t: short(a.name, 100) || a.id, s: '', g: 'Ứng dụng', k: 'open start launch app program', ic: 'app', ops: [{ label: 'Mở', after: true, run: () => act(ctx, 'app', { id: a.id, name: a.name }) }],
  }));
}

// Opening one of these runs it.
const RUNS = /\.(exe|com|scr|msi|bat|cmd|ps1|vbs|vbe|js|jse|wsf|hta|lnk|url|reg|jar|sh|run|command|tool|workflow|app|pkg|desktop|appimage|deb|rpm|py)$/i;
// what: 'screenshots' or 'downloads', when it was found as one of the newest there.
function fileEntry(ctx, f, what) {
  const ops = [{ label: 'Mở', after: true, ask: RUNS.test(f.name) ? () => ({ title: `Chạy ${f.name}?`, text: f.path, yes: 'Chạy', danger: true }) : undefined, run: () => act(ctx, 'open', { path: f.path }) }];
  ops.push({ label: 'Mở thư mục chứa tệp', after: true, run: () => act(ctx, 'open', { path: f.dir }) });
  if (!f.folder) for (const d of ctx.control.devices.list()) if (d.connected) ops.push({ label: `Gửi tới ${d.name || 'thiết bị'}`, ask: () => ({ title: `Gửi ${f.name} tới ${d.name || 'thiết bị'}?`, text: f.path, yes: 'Gửi' }), run: () => ctx.control.send([f.path], d.id) });
  ops.push({ label: 'Sao chép đường dẫn', run: () => ctx.control.clipboard.set(f.path) });
  return { id: `i:${f.path}`, once: true, kind: 'file', t: f.name, s: f.dir, g: what ? { screenshots: 'Screenshot', downloads: 'Download' }[what] : f.folder ? 'Folder' : 'File', k: '', what, when: f.when, ic: f.folder ? 'folder' : 'file', ops };
}

// ---- what plays on a phone ----

// Its buttons only: asking what plays would leave the phone telling it from then on. With media controls off in Liguni Link, that is said when one is pressed.
function playing({ ctx }) {
  return phones(ctx).flatMap((d) => {
    const on = d.name || 'điện thoại';
    const one = (what, t, k, stay) => ({ id: `m:${what}:${d.id}`, secret: true, kind: 'action', t: `${t} trên ${on}`, s: '', g: 'Nội dung đang phát', k: `media music song phone ${k}`, ic: 'phone', ops: [{ label: 'Chạy', run: async () => { if (await ctx.phone.media.act(what, {}, d.id) === false) throw new Error(`${on} chưa kết nối`); return stay ? { stay: true, note: t } : undefined; } }] });
    return [one('toggle', 'Phát hoặc tạm dừng', 'play pause resume'), one('next', 'Bài tiếp theo', 'next track skip', true), one('prev', 'Bài trước', 'previous track back', true)];
  });
}

// ---- devices and layouts ----

function devices({ ctx }) {
  const out = [];
  const { mesh } = ctx.system;
  const page = { label: 'Mở trang thiết bị trong Liguni Link', after: true, run: () => ctx.control.pages.open('overview') };
  for (const d of ctx.control.devices.list()) {
    const name = d.name || 'Thiết bị';
    const one = [];
    const add = (id, t, op, ic = d.phone ? 'phone' : 'computer') => { const o = { label: t, ...op }; one.push(o); out.push({ id: `d:${id}:${d.id}`, secret: true, kind: 'device', t, s: '', g: 'Thiết bị', k: `${d.phone ? 'phone mobile' : 'computer pc mac'} ${{ connect: 'connect', screen: 'open screen', ring: 'ring', lock: 'lock', kvm: 'move keyboard mouse', files: 'send files', clip: 'send clipboard', ringstop: 'stop ringing' }[id]}`, ic, ops: [o], mine: one }); };
    if (!d.connected) {
      if (d.connect) add('connect', `Kết nối tới ${name}`, { run: () => ctx.control.devices.connect(d.id) });
      continue;
    }
    if (d.phone) {
      if (d.os === ANDROID) add('screen', `Mở màn hình ${name}`, { after: true, run: () => ctx.phone.screen(d.id) });
      add('ring', `Đổ chuông ${name}`, { run: () => ctx.phone.ring(true, d.id) });
      if (d.os === ANDROID) add('lock', `Khóa ${name}`, { run: () => ctx.phone.lock(d.id) });
    } else if (mesh) add('kvm', `Chuyển bàn phím và chuột sang ${name}`, { after: true, run: () => { if (!ctx.control.kvm.to(d.id)) throw new Error(`${name} hiện chưa thể nhận bàn phím và chuột`); } });
    if (ctx.pickFiles) add('files', `Gửi tệp tới ${name}`, { fields: [{ key: 'paths', type: 'paths', label: 'Tệp' }], ask: (v) => ({ title: `Gửi ${v.paths.length} tệp tới ${name}?`, text: v.paths.join('\n'), yes: 'Gửi' }), run: (v) => ctx.control.send(v.paths, d.id) }, 'send');
    add('clip', `Gửi bảng tạm tới ${name}`, {
      ask: async () => { const text = await ctx.control.clipboard.get(); if (!text) throw new Error('Bảng tạm trống'); return { title: `Gửi nội dung trong bảng tạm tới ${name}?`, text: text.slice(0, 1000), yes: 'Gửi' }; },
      run: () => ctx.control.clipboard.send(d.id),
    }, 'send');
    if (d.phone) add('ringstop', `Dừng đổ chuông trên ${name}`, { run: () => ctx.phone.ring(false, d.id) });
    one.push(page);
  }
  for (const e of out) { e.ops = [e.ops[0], ...e.mine.filter((o) => o !== e.ops[0])]; delete e.mine; } // Tab: everything of that device
  if (mesh) { try { if (ctx.control.kvm.get().mode === 'driving') out.push({ id: 'd:home', kind: 'device', t: 'Đưa bàn phím và chuột trở về đây', s: '', g: 'Thiết bị', k: 'home return', ic: 'computer', ops: [{ label: 'Đưa về đây', after: true, run: () => ctx.control.kvm.home() }] }); } catch (_) { /* not told */ } }
  return out;
}

const SIDE = { left: 'bên trái', right: 'bên phải', top: 'phía trên', bottom: 'phía dưới' };
function layouts({ ctx, used }) {
  const now = ctx.control.layout.get();
  const out = [];
  const set = async (v) => { const r = await ctx.control.layout.set(v); if (!r.ok) throw new Error(r.why); };
  if (now.side !== undefined) for (const [side, says] of Object.entries(SIDE)) out.push({ id: `l:${side}`, kind: 'layout', t: `Máy tính kia ở ${says}`, s: '', g: 'Bố cục', k: 'arrange screens side', v: now.side === side ? 'Hiện tại' : '', ic: 'layout', ops: [{ label: 'Dùng', run: () => set({ side }) }] });
  else if (Array.isArray(now.cells)) {
    for (const l of used.layouts) {
      out.push({ id: `l:own:${l.name}`, secret: true, kind: 'layout', t: `Bố cục · ${l.name}`, s: '', g: 'Bố cục', k: 'arrange devices', ic: 'layout', ops: [
        { label: 'Dùng', run: () => set(l.value) },
        { label: 'Xóa bố cục này', danger: true, ask: () => ({ title: `Xóa bố cục ${l.name}?`, yes: 'Xóa', danger: true }), run: () => used.dropLayout(l.name) },
      ] });
    }
    out.push({ id: 'l:save', kind: 'layout', t: 'Lưu bố cục thiết bị này…', s: '', g: 'Bố cục', k: 'arrange', ic: 'layout', ops: [{
      label: 'Lưu', fields: [{ key: 'name', type: 'text', label: 'Tên', valid: (v) => v.length <= 60, hint: 'Tối đa 60 ký tự' }],
      run: ({ name }) => { const { cells } = ctx.control.layout.get(); used.saveLayout(name.trim(), { cells: cells.map(({ id, x, y }) => ({ id, x, y })) }); },
    }] });
  }
  return out;
}

// ---- Liguni Link's settings and pages ----

const PAGE = { kvm: 'cursor', keys: 'keyboard', clipboard: 'clipboard', audio: 'audio', notifs: 'notifications', files: 'files', rezume: 'rezume', phone: 'mirror', net: 'connection' };
const LABELS = {
  'files.outboxHours': { 0: 'Không giữ', 1: '1 giờ', 24: '1 ngày', 168: '1 tuần' },
  'phone.maxSize': { 0: 'Như trên điện thoại' },
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const labelOf = (p, v) => (typeof v === 'boolean' ? (v ? 'Bật' : 'Tắt') : (LABELS[p] || {})[v] || (v === '' ? 'Theo hệ thống' : cap(String(v))));

function settings({ ctx }) {
  const pages = ctx.control.pages.list();
  const known = new Set(pages.map((p) => p.id));
  const open = (id) => ({ label: 'Mở trong Liguni Link', after: true, run: () => ctx.control.pages.open(id) });
  const out = pages.filter((p) => !p.page).map((p) => ({ id: `g:${p.id}`, kind: 'page', t: p.title, s: '', g: 'Trang', k: `${p.id} open page liguni link twindesk`, ic: 'page', ops: [open(p.id)] }));
  for (const x of ctx.control.list()) {
    const change = async (v) => { const r = await ctx.control.set(x.path, v); if (!r.ok) throw new Error(r.why); return { stay: true, v: labelOf(x.path, r.value), note: `${x.label}: ${labelOf(x.path, r.value)}` }; };
    const group = x.path.split('.')[0];
    const op = { label: 'Thay đổi' };
    let off = '';
    if (x.type === 'switch') {
      op.label = 'Bật hoặc tắt';
      op.run = () => change(!ctx.control.get(x.path));
      if (x.offOnly && !x.value) off = 'Bạn có thể bật mục này trong Liguni Link';
      else if (x.offOnly) op.ask = () => (ctx.control.get(x.path) ? { title: `Tắt ${x.label}?`, text: 'Chỉ có thể bật lại trong Liguni Link.', yes: 'Tắt', danger: true } : null);
    } else {
      op.fields = [x.type === 'select' ? { key: 'v', type: 'choice', label: x.label, options: x.options.map((o) => ({ value: o, label: labelOf(x.path, o) })) }
        : x.type === 'number' ? { key: 'v', type: 'number', label: x.label, min: x.min, max: x.max, value: String(x.value) }
          : { key: 'v', type: 'text', label: x.label, hint: 'Ví dụ #0a84ff. Bỏ trống để dùng màu hệ thống', optional: true, valid: (v) => /^(#[0-9a-f]{6})?$/i.test(v), value: x.value }];
      op.run = ({ v }) => change(v);
    }
    const to = known.has(PAGE[group]) ? PAGE[group] : 'general';
    // One that can't be switched on from here opens its page instead.
    out.push({ id: `s:${x.path}`, kind: 'setting', t: x.label, s: off, g: 'Cài đặt', k: `${group} setting`, v: labelOf(x.path, x.value), ic: 'setting', off, ops: off ? [open(to)] : [op, open(to)] });
  }
  for (const p of pages) if (p.page) out.push({ id: `f:${p.id}:${p.title}`.slice(0, 200), kind: 'page', t: p.title, s: p.page, g: 'Trang', k: p.words, ic: 'page', ops: [open(p.id)] });
  return out;
}

// ---- the phone's ----

function people({ ctx }) {
  const texts = isOn(ctx, 'hub.messages');
  return each(phones(ctx).filter((d) => d.os === ANDROID), async (d) => (await ctx.phone.calls.contacts('', d.id)).slice(0, 5000).flatMap((c) => {
    const numbers = (Array.isArray(c && c.numbers) ? c.numbers : []).filter((n) => n && typeof n.n === 'string' && /\d/.test(n.n)).slice(0, 20);
    if (!numbers.length) return [];
    const name = short(c.name, 100) || numbers[0].n;
    const to = { key: 'to', type: 'choice', label: 'Số điện thoại', options: numbers.map((n) => ({ value: n.n, label: words(n.n, n.label && `(${n.label})`) })) };
    const call = { label: 'Gọi', fields: [to], ask: (v) => ({ title: `Gọi ${name}?`, text: v.to, yes: 'Gọi' }), run: (v) => ctx.phone.calls.dial(v.to, d.id) };
    const text = { label: 'Nhắn tin', fields: [to, { key: 'text', type: 'text', label: `Nhắn tin cho ${name}`, multiline: true }], ask: (v) => ({ title: `Gửi tới ${name}, số ${v.to}?`, text: v.text, yes: 'Gửi' }), run: (v) => ctx.phone.messages.send(v.to, v.text, d.id) };
    return [{ id: `p:${d.id}:${name}:${numbers[0].n}`, secret: true, kind: 'person', t: name, s: short(numbers.map((n) => n.n).join(', '), 80), g: 'Liên hệ', k: `${numbers.map((n) => n.n.replace(/\D/g, '')).join(' ')} call message text`, ic: 'person', ops: texts ? [text, call] : [call] }];
  }));
}

function apps({ ctx }) {
  return each(phones(ctx).filter((d) => d.os === ANDROID), (d) => ctx.phone.apps.list(d.id).map((a) => ({
    id: `x:${d.id}:${a.id}`, secret: true, kind: 'app', t: short(a.name, 100) || a.id, s: `Trên ${d.name || 'điện thoại'}`, g: 'Ứng dụng điện thoại', k: 'open window', ic: 'app', ops: [{ label: 'Mở trong cửa sổ', after: true, run: () => ctx.phone.apps.open(a.id, d.id) }],
  })));
}

function notifs({ ctx }) {
  return each(phones(ctx), async (d) => (await ctx.phone.notifications.list(d.id)).slice(0, 30).map((n) => {
    const from = short(n.title, 100) || n.appName || n.app;
    const code = otpOf(words(n.title, n.text));
    const ops = [];
    if (code) ops.push({ label: `Sao chép mã ${code}`, run: () => ctx.control.clipboard.set(code) });
    if (n.reply) ops.push({ label: 'Trả lời', fields: [{ key: 'text', type: 'text', label: `Trả lời ${from}`, multiline: true }], ask: (v) => ({ title: `Gửi tới ${from}?`, text: v.text, yes: 'Gửi' }), run: async (v) => { if (await ctx.phone.notifications.reply(n.id, v.text, d.id) === false) throw new Error('Điện thoại không thực hiện được'); } });
    // The app's own buttons can do anything, from Archive to Pay: always asked.
    for (const a of n.actions || []) if (a.label) ops.push({ label: a.label, ask: () => ({ title: `${a.label}?`, text: words(n.appName && `${n.appName}:`, from), yes: a.label, danger: true }), run: () => ctx.phone.notifications.act(n.id, a.i, d.id) });
    ops.push({ label: 'Bỏ qua', run: () => ctx.phone.notifications.dismiss(n.id, d.id) });
    return { id: `n:${d.id}:${n.id}`, once: true, kind: 'notif', t: from, s: short(n.text, 140), g: n.appName || 'Thông báo', k: 'notification', ic: 'bell', ops };
  }));
}

function clips({ ctx }) {
  return ctx.control.clipboard.recent().slice(0, 50).map((c) => ({
    id: `c:${c.at}`, once: true, kind: 'clip', t: c.image ? 'Ảnh' : short(c.text, 100) || 'Trống', s: c.dir === 'in' ? 'Đến từ thiết bị khác' : 'Đã sao chép trên máy này', g: 'Bản sao', k: 'clipboard history copied recent paste', ic: 'clip', ops: [
      { label: 'Sao chép lại', run: () => ctx.control.clipboard.copy(c.at) },
      { label: 'Dán trong ứng dụng trước đó', after: true, run: async () => { await ctx.control.clipboard.copy(c.at); await act(ctx, 'clip.paste', {}); } },
    ],
  }));
}

const SOURCES = [
  { id: 'devices', label: 'Thiết bị', setting: 'devices', kinds: ['device'], load: devices },
  { id: 'actions', label: 'Hành động', setting: 'actions', kinds: ['action'], load: actions },
  { id: 'power', label: 'Nguồn', setting: 'actions', kinds: ['action'], load: power },
  { id: 'playing', label: 'Nội dung đang phát', setting: 'actions', kinds: ['action'], load: playing },
  { id: 'layouts', label: 'Bố cục', setting: 'devices', kinds: ['layout'], load: layouts },
  { id: 'settings', label: 'Cài đặt', setting: 'settings', kinds: ['setting', 'page'], load: settings },
  { id: 'notifs', label: 'Thông báo', setting: 'notifs', kinds: ['notif'], load: notifs },
  { id: 'clips', label: 'Đã sao chép gần đây', setting: 'clips', kinds: ['clip'], load: clips },
  { id: 'apps', label: 'Ứng dụng điện thoại', setting: 'apps', kinds: ['app'], load: apps },
  { id: 'programs', label: 'Ứng dụng', setting: 'programs', kinds: ['program'], later: true, load: programs },
  { id: 'people', label: 'Danh bạ', setting: 'people', kinds: ['person'], later: true, load: people },
];

module.exports = { SOURCES, fileEntry, errText };

// Media Library. GPL-3.0, see LICENSE.
// Its page on a phone: the library of all the computers, and what plays on which. All of it comes from the computer the phone is
// connected to (lib/phones.js, op 'page'); nothing plays on the phone itself, as a page stops when the screen goes off.
'use strict';

/* global TwinDesk */
const $ = (id) => document.getElementById(id);
const phone = TwinDesk.phone || null;
const ICONS = {
  note: 'M9 18V6l10-2v12M9 18a2.500 2 0 1 1-5 0a2.500 2 0 1 1 5 0zM19 16a2.500 2 0 1 1-5 0a2.500 2 0 1 1 5 0z', person: 'M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0zM4 20.500c.6-4 3.800-6 8-6s7.400 2 8 6', disc: 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0zM14.500 12a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0z',
  film: 'M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4', list: 'M4 6h16M4 12h16M4 18h10', tag: 'M4 4h7l9 9-7 7-9-9zM8.200 8.200h.01', pc: 'M4 5h16v11H4zM9 20h6M12 16v4', phone: 'M8 3h8a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 16 21H8a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 8 3zM11 18h2',
  play: 'M8 5v14l11-7z', pause: 'M7 5h3.500v14H7zM13.500 5H17v14h-3.500z', next: 'M6 6l9 6-9 6zM18 6v12', prev: 'M18 6l-9 6 9 6zM6 6v12', mix: 'M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M18 5l2 2-2 2M18 15l2 2-2 2', rep: 'M17 4l3 3-3 3M4 11V9a2 2 0 0 1 2-2h14M7 20l-3-3 3-3M20 13v2a2 2 0 0 1-2 2H4',
  heart: 'M12 20C5 15.500 3 12 3 8.800A4.600 4.600 0 0 1 7.600 4.200c1.900 0 3.400 1 4.400 2.600 1-1.600 2.500-2.600 4.400-2.600A4.600 4.600 0 0 1 21 8.800C21 12 19 15.500 12 20z', plus: 'M12 5v14M5 12h14', dots: 'M6 12h.01M12 12h.01M18 12h.01', back: 'M15 5l-7 7 7 7', down: 'M6 9.500l6 6 6-6', vol: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', check: 'M5 12.500l4.500 4.500L19 7.500', queue: 'M4 6h16M4 11.500h16M4 17h7M17 14v7M13.500 17.500h7',
};
const icon = (n, cls = '') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', `i ${n} ${cls}`); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICONS[n]); s.append(p); return s; };
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
const button = (cls, fn, ...kids) => { const b = el('button', cls, ...kids); b.type = 'button'; b.onclick = () => run(fn(b)); return b; };
const key = (n, label, fn, cls = '', fill = '') => { const b = button(cls, fn, icon(n, fill)); b.setAttribute('aria-label', label); return b; };
const time = (s) => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const many = (n, unit) => `${n.toLocaleString('vi-VN')} ${unit}`;
const words = (...l) => l.filter(Boolean).join(' · ');
const ask = (op, x) => TwinDesk.call('page', { ...x, op });
const lib = (call, ...args) => ask('lib', { call, args });
let toastEnd = 0;
function toast(text, bad) { const t = $('toast'); t.textContent = text; t.className = bad ? 'bad' : ''; t.hidden = false; clearTimeout(toastEnd); toastEnd = setTimeout(() => { t.hidden = true; }, bad ? 5000 : 2200); }
async function run(p) { try { return await p; } catch (e) { toast((e && e.message) || String(e), true); return undefined; } }
const tap = () => { if (phone && phone.haptic) phone.haptic('tap'); };

// ---- pictures: asked for as they come into sight, three at a time, the last 300 kept ----
const pics = new Map(), wanted = [];
let asking = 0;
function pic(id, large) {
  const k = `${id}${large ? '+' : ''}`;
  if (!pics.has(k)) { pics.set(k, new Promise((ok) => { wanted.push({ k, go: () => ask('pic', { id, big: !!large }).then((r) => ok(r && r.b ? `data:${r.type};base64,${r.b}` : ''), () => { pics.delete(k); ok(''); }) }); })); if (pics.size > 300) pics.delete(pics.keys().next().value); pump(); }
  return pics.get(k);
}
function pump() { while (asking < 3 && wanted.length) { asking++; wanted.pop().go().then(() => { asking--; pump(); }); } } // what came into sight last goes first
const sight = new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) { sight.unobserve(x.target); fill(x.target); } }, { rootMargin: '200px' });
async function fill(a) { const url = await pic(a.dataset.id, a.dataset.large); if (!url) return; const i = new Image(); i.alt = ''; i.src = url; a.append(i); }
function art(id, n = 'note', cls = '', large = false) { const a = el('span', `art ${cls}`, icon(n)); if (id) { a.dataset.id = id; if (large) a.dataset.large = '1'; sight.observe(a); } return a; }

// ---- which computer: the one picked here, else one that plays, else the one the phone is connected to ----
let S = null, at = 0, picked = '';
const all = () => (S ? S.players : []);
const player = () => all().find((p) => p.dev === picked) || all().find((p) => p.playing) || all().find((p) => p.dev === S.me) || all()[0] || null;
const pos = (p) => (p.playing && !p.wait ? Math.min(p.len || 1e9, p.pos + (Date.now() - at) / 1000) : p.pos || 0);
function pick(dev) { picked = dev; if (phone && phone.store) Promise.resolve(phone.store.set('dev', dev)).catch(() => {}); draw(); }
const ctl = (x) => { const p = player(); if (!p) throw new Error('Chưa có máy tính nào kết nối.'); return ask('ctl', { ...x, dev: p.dev }); };
async function play(q, from, place, mix) { const p = player(); if (!p) throw new Error('Chưa có máy tính nào kết nối.'); tap(); picked = p.dev; await ask('play', { dev: p.dev, q, ...(from ? { from, pos: place } : {}), mix: !!mix }); if (all().length > 1) toast(`Đang phát trên ${p.name}`); }
async function add(q, next) { const p = player(); if (!p) throw new Error('Chưa có máy tính nào kết nối.'); const r = await ask('add', { dev: p.dev, ...q, next }); toast(next ? 'Sẽ phát tiếp theo' : `${many(r.n, 'mục')} đã được thêm vào hàng đợi`); }

// ---- the pages: {title, q: what the library is asked, kind: groups instead of songs} ----
const TABS = [['songs', 'Bài hát'], ['album', 'Album'], ['artist', 'Nghệ sĩ'], ['lists', 'Danh sách phát'], ['videos', 'Video'], ['genre', 'Thể loại'], ['year', 'Năm']];
const SIGN = { album: 'disc', artist: 'person', genre: 'tag', year: 'tag', show: 'film' };
let tab = 'songs', deep = [], seen = 0; // deep: the pages opened from a tab
const where = () => (deep.length ? deep.at(-1) : $('q').value.trim() ? { find: $('q').value.trim() } : { tab });
const N = 80;

function songRow(x, i, q) {
  const film = !!x.v, sub = film ? words(x.sh && `${x.sh}${x.sn ? ` S${x.sn}` : ''}${x.en ? `E${x.en}` : ''}`, x.y || '', x.l ? time(x.l) : '') : words(x.a, x.b);
  const w = el('span', 'w', el('span', 'one', x.t), el('span', 'one soft', sub)), go = button('go', () => (x.on ? play(q, x.i, i) : toast('Máy tính chứa tệp chưa kết nối', true)), art(x.c || film ? x.i : '', film ? 'film' : 'note', film ? 'wide' : ''), w);
  const r = el('div', `row${x.on ? '' : ' off'}`, go, key('dots', `Tùy chọn cho ${x.t}`, () => more(x, q), 'more'));
  r.dataset.song = x.i;
  return r;
}
// Songs or groups, more of them as the end comes near.
function endless(box, get, one, none) {
  const mine = seen, end = el('div');
  let n = 0, busy = false;
  box.append(end);
  const go = async () => {
    if (busy || mine !== seen) return;
    busy = true;
    try {
      const r = await get(n);
      if (mine !== seen) return;
      end.before(...r.rows.map((x, i) => one(x, n + i)));
      n += r.rows.length; mark();
      if (!n && none) end.before(none());
      if (!r.rows.length || n >= r.total) watch.disconnect(); else { watch.unobserve(end); watch.observe(end); }
    } catch (e) { watch.disconnect(); end.before(el('div', 'none', el('b', '', 'Không tải được'), e.message, button('btn', () => show(true), 'Thử lại'))); }
    busy = false;
  };
  const watch = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) go(); }, { root: $('page'), rootMargin: '600px' });
  watch.observe(end);
  watchers.push(watch);
}
let watchers = [];
const empty = (title, text) => () => el('div', 'none', el('b', '', title), text);
const songs = (box, q, none) => endless(box, (n) => lib('list', { ...q, at: n, n: N }), (x, i) => songRow(x, i, q), none);
const open = (page) => { deep.push(page); page.back = $('page').scrollTop; show(true); };
const inside = (kind, g) => ({ title: g.name || 'Chưa rõ', sub: kind === 'album' ? g.who : '', q: { by: kind === 'show' ? { video: 1, show: g.k } : { [kind]: g.k } } });
function groups(box, kind, q, none) {
  const tiles = kind === 'album', list = tiles ? el('div', 'grid') : el('div');
  box.append(list);
  endless(tiles ? list : box, (n) => lib('groups', { ...q, kind, at: n, n: N }), (g) => {
    const text = [el('span', 'one', g.name || 'Chưa rõ'), el('span', 'one soft', tiles ? g.who || '' : many(g.n, kind === 'show' ? 'tập' : 'bài hát'))];
    if (tiles) return button('', () => open(inside(kind, g)), art(g.c, SIGN[kind], '', true), ...text);
    return el('div', 'row', button('go', () => open(inside(kind, g)), art(g.c, SIGN[kind], kind === 'artist' ? 'round' : ''), el('span', 'w', ...text)));
  }, none);
}
function show(top) {
  seen++; for (const w of watchers) w.disconnect(); watchers = []; for (const w of wanted.splice(0)) pics.delete(w.k); // out of sight before they were asked for
  const box = $('page'), v = where();
  for (const b of $('tabs').children) b.setAttribute('aria-selected', String(!v.find && b.dataset.tab === tab));
  box.replaceChildren();
  if (top) box.scrollTop = 0;
  if (!S || !S.sum) { box.append(el('div', 'none', S ? 'Thư viện đang khởi động…' : 'Loading…')); return; }
  if (v.find) {
    const q = { q: v.find };
    lib('groups', { ...q, kind: 'album', n: 6 }).then((r) => { if (!r.rows.length || where().find !== v.find) return; const g = el('div', 'grid'); g.append(...r.rows.map((x) => button('', () => open(inside('album', x)), art(x.c, 'disc', '', true), el('span', 'one', x.name), el('span', 'one soft', x.who)))); films.before(el('h2', '', 'Album'), g); }).catch(() => {});
    lib('list', { ...q, by: { video: 1 }, n: 10 }).then((r) => { if (r.rows.length && where().find === v.find) films.append(el('h2', '', 'Video'), ...r.rows.map((x, i) => songRow(x, i, { ...q, by: { video: 1 } }))); mark(); }).catch(() => {});
    const films = el('div');
    box.append(films, el('h2', '', 'Bài hát')); songs(box, q, empty('Không tìm thấy bài hát', 'Hãy thử bớt từ hoặc dùng từ khác.'));
    return;
  }
  if (v.q) {
    box.append(el('div', 'head', key('back', 'Quay lại', back), el('b', 'one', v.title)), v.sub ? el('div', 'soft', v.sub) : '',
      el('div', 'acts', button('btn main', () => play(v.q), icon('play', 'f'), 'Phát'), button('btn', () => play(v.q, null, 0, true), icon('mix'), 'Phát ngẫu nhiên')));
    songs(box, v.q, empty('Chưa có gì ở đây', 'Thêm bài hát từ menu ba chấm bên cạnh bài hát.'));
    return;
  }
  const nothing = S.sum.scan ? empty('Đang đọc thư mục…', 'Bài hát sẽ hiện dần ở đây khi được tìm thấy.') : empty('Thư viện trống', 'Trên máy tính, mở Thư viện đa phương tiện và chọn “Thêm thư mục”.');
  if (tab === 'songs') { if (S.sum.songs) box.append(el('div', 'acts', button('btn main', () => play({ sort: 'artist' }), icon('play', 'f'), 'Phát tất cả'), button('btn', () => play({}, null, 0, true), icon('mix'), 'Phát ngẫu nhiên'))); songs(box, { sort: 'artist' }, nothing); } else if (tab === 'videos') {
    if (S.sum.shows) { const g = el('div'); box.append(el('h2', '', 'Phim bộ'), g, el('h2', '', 'Tất cả video')); lib('groups', { kind: 'show', n: 100 }).then((r) => g.append(...r.rows.map((x) => el('div', 'row', button('go', () => open(inside('show', x)), art(x.c, 'film', 'wide'), el('span', 'w', el('span', 'one', x.name), el('span', 'one soft', many(x.n, 'tập'))))))), () => {}); }
    songs(box, { by: { video: 1 }, sort: 'film' }, S.sum.scan ? nothing : empty('Chưa có video', 'Video trong các thư mục bạn thêm trên máy tính sẽ hiện ở đây.'));
  } else if (tab === 'lists') {
    box.append(el('div', 'acts', button('btn', () => newList([]), icon('plus'), 'Danh sách phát mới')));
    if (!S.sum.lists.length) box.append(empty('Chưa có danh sách phát', 'Danh sách bạn tạo ở đây sẽ có trên mọi máy tính.')());
    box.append(...S.sum.lists.map((l) => el('div', 'row', button('go', () => open({ title: l.name, q: { by: { list: l.id } }, list: l.id }), art('', 'list'), el('span', 'w', el('span', 'one', l.name), el('span', 'one soft', many(l.n, 'bài hát')))))));
  } else groups(box, tab, {}, nothing);
}
function back() {
  if (!$('sheet').hidden) { closeSheet(); return true; }
  if (!$('player').hidden) { closePlayer(); return true; }
  if (deep.length) { const { back: y } = deep.pop(); show(true); let n = 0; const mine = seen, to = () => { if (mine !== seen) return; $('page').scrollTop = y; if ($('page').scrollTop < y - 2 && n++ < 20) setTimeout(to, 60); }; to(); return true; }
  if ($('q').value) { $('q').value = ''; show(true); return true; }
  return false;
}
const mark = () => { const p = player(), id = p && p.row ? p.row.i : ''; for (const r of document.querySelectorAll('.row[data-song]')) r.classList.toggle('now', r.dataset.song === id); };

// ---- sheets from below ----
let from = null;
function sheet(title, ...kids) { from = document.activeElement; $('sheet').replaceChildren(el('h3', 'one', title), ...kids); $('sheet').setAttribute('aria-label', title); $('sheet').scrollTop = 0; $('sheet').hidden = $('shade').hidden = false; const f = $('sheet').querySelector('button'); if (f) f.focus({ preventScroll: true }); }
function closeSheet() { $('sheet').hidden = $('shade').hidden = true; if (from && from.isConnected) from.focus({ preventScroll: true }); }
$('shade').onclick = closeSheet;
const item = (n, text, fn, sub, on) => button(`it${on ? ' on' : ''}`, () => { closeSheet(); return fn(); }, icon(n), el('span', 'w', el('span', 'one', text), sub ? el('span', 'one soft', sub) : ''), on ? icon('check') : '');
function more(x, q) {
  const l = q && q.by && q.by.list;
  sheet(x.t, item('play', 'Phát tiếp theo', () => add({ ids: [x.i] }, true)), item('queue', 'Thêm vào hàng đợi', () => add({ ids: [x.i] }, false)),
    item('heart', x.fv ? 'Bỏ khỏi mục yêu thích' : 'Thêm vào mục yêu thích', async () => { await lib('fav', [x.i], !x.fv); x.fv = x.fv ? 0 : 1; toast(x.fv ? 'Đã thêm vào mục yêu thích' : 'Đã bỏ khỏi mục yêu thích'); }),
    item('plus', 'Thêm vào danh sách phát', () => toList([x.i])), l ? item('list', 'Bỏ khỏi danh sách phát này', async () => { await lib('listRemove', l, [x.i]); show(); }) : '');
}
function toList(ids) { sheet('Thêm vào danh sách phát', item('plus', 'Danh sách phát mới', () => newList(ids)), ...S.sum.lists.map((l) => item('list', l.name, async () => { const r = await lib('listAdd', l.id, ids); toast(r && r.added ? `Đã thêm vào ${l.name}` : `Đã có trong ${l.name}`); }, many(l.n, 'bài hát')))); }
function newList(ids) {
  const i = el('input'), f = el('form', '', i), b = el('button', 'btn main', 'Tạo');
  i.placeholder = 'Tên'; i.maxLength = 100; i.setAttribute('aria-label', 'Tên danh sách phát'); b.type = 'submit'; f.append(b);
  f.onsubmit = (e) => { e.preventDefault(); const name = i.value.trim(); if (!name) return; closeSheet(); run(lib('listNew', name, ids).then(() => toast(`${name} created`))); };
  sheet('Danh sách phát mới', f); i.focus();
}
// Where it plays. Another one is picked for what is played next; what plays now can go on there.
function devices() {
  const p = player();
  sheet('Phát trên', ...all().map((d) => item(d.phone ? 'phone' : 'pc', d.name, () => {
    if (!p || d.dev === p.dev || !p.row) return pick(d.dev);
    sheet(d.name, item('play', 'Chuyển nội dung đang phát sang đó', async () => { await ask('move', { from: p.dev, to: d.dev }); pick(d.dev); }, p.row.t), item('pc', 'Chỉ điều khiển', () => pick(d.dev)));
    return undefined;
  }, d.playing && d.row ? words(d.row.t, d.row.a) : 'Chưa phát gì', p && d.dev === p.dev)));
}
async function queue() {
  const p = player();
  if (!p) return;
  const first = Math.max(0, p.i || 0), r = await ask('queue', { dev: p.dev, at: first });
  sheet(`Sắp phát trên ${p.name}`, ...(r.rows.length ? r.rows.map((x, i) => item(i ? 'note' : 'play', x.t, () => ask('ctl', { dev: p.dev, do: 'go', to: first + i }), x.a, !i)) : [el('div', 'none', 'Hàng đợi trống')]), r.total > first + r.rows.length ? el('div', 'soft', `${many(r.total - first - r.rows.length, 'bài hát khác')} sau các bài này`) : '');
}

// ---- what plays ----
let held = 0, shownArt = '', P = null; // held: a finger on a slider, which stays where it is
const slide = (max, label, fn) => { const i = el('input'); i.type = 'range'; i.min = 0; i.max = max; i.setAttribute('aria-label', label); i.oninput = () => { held = Date.now() + 1500; if (i === P.seek) P.now.textContent = time(i.value); }; i.onchange = () => { held = Date.now() + 700; run(fn(Number(i.value))); }; return i; };
function build() {
  P = { dev: el('span', 'one'), t: el('b', 'one'), a: el('span', 'one soft'), now: el('span', 'soft'), len: el('span', 'soft'), art: el('div'), note: el('div', 'soft') };
  P.seek = slide(1, 'Vị trí phát', (v) => ctl({ do: 'seek', to: v })); P.vol = slide(100, 'Âm lượng máy tính', (v) => ctl({ do: 'vol', to: v }));
  P.mix = key('mix', 'Phát ngẫu nhiên', () => ctl({ do: 'mix', on: !player().mix })); P.rep = key('rep', 'Lặp lại', () => ctl({ do: 'rep', how: { off: 'all', all: 'one', one: 'off' }[player().rep] || 'all' }));
  P.play = key('play', 'Phát', () => { tap(); return ctl({ do: 'toggle' }); }, 'play', 'f');
  $('player').append(el('div', 'bar', key('down', 'Đóng', closePlayer), button('dev', devices, icon('pc'), P.dev), key('queue', 'Sắp phát', queue)), P.art, el('div', 'name', el('div', 'w', P.t, P.a), key('plus', 'Thêm vào danh sách phát', () => { const p = player(); if (p && p.row) toList([p.row.i]); })), P.seek, el('div', 'times', P.now, P.len),
    el('div', 'keys', P.mix, key('prev', 'Trước đó', () => { tap(); return ctl({ do: 'prev' }); }, '', 'f'), P.play, key('next', 'Tiếp theo', () => { tap(); return ctl({ do: 'next' }); }, '', 'f'), P.rep), el('div', 'vol', icon('vol'), P.vol), P.note);
}
function closePlayer() { $('player').hidden = true; const g = $('mini').querySelector('.go'); if (g) g.focus({ preventScroll: true }); }
let miniKey = '';
function draw() {
  const p = player(), m = $('mini');
  mark();
  if (!p) { m.hidden = true; miniKey = ''; $('player').hidden = true; return; }
  const k = JSON.stringify([p.dev, p.name, p.row, p.playing, all().length]);
  m.hidden = false;
  if (k !== miniKey) {
    miniKey = k;
    m.replaceChildren(...(p.row ? [button('go', () => { $('player').hidden = false; draw(); }, art(p.row.c || p.row.v ? p.row.i : '', p.row.v ? 'film' : 'note'), el('span', 'w', el('span', 'one', p.row.t), el('span', 'one soft', words(p.row.a, p.name)))), key(p.playing ? 'pause' : 'play', p.playing ? 'Tạm dừng' : 'Phát', () => { tap(); return ctl({ do: 'toggle' }); }, '', 'f'), key('next', 'Tiếp theo', () => { tap(); return ctl({ do: 'next' }); }, '', 'f')]
      : [button('go', devices, icon('pc'), el('span', 'w', el('span', 'one', `Phát trên ${ p.name}`), el('span', 'one soft', all().length > 1 ? 'Chạm để chọn máy tính khác' : 'Chọn nội dung để phát')))]));
  }
  if ($('player').hidden) return;
  if (!p.row) { $('player').hidden = true; return; }
  P.dev.textContent = p.name; P.t.textContent = p.row.t; P.a.textContent = words(p.row.a, p.row.b); P.note.textContent = p.note || '';
  if (shownArt !== p.row.i) { shownArt = p.row.i; P.art.replaceChildren(art(p.row.c || p.row.v ? p.row.i : '', p.row.v ? 'film' : 'note', 'big', true)); }
  P.play.replaceChildren(icon(p.playing ? 'pause' : 'play', 'f')); P.play.setAttribute('aria-label', p.playing ? 'Tạm dừng' : 'Phát');
  P.mix.classList.toggle('on', !!p.mix); P.mix.setAttribute('aria-pressed', String(!!p.mix)); P.rep.classList.toggle('on', p.rep !== 'off'); P.rep.setAttribute('aria-label', { all: 'Lặp lại tất cả', one: 'Lặp lại mục này' }[p.rep] || 'Đã tắt lặp lại'); P.rep.replaceChildren(icon('rep'), p.rep === 'one' ? '1' : '');
  P.len.textContent = time(p.len);
  if (Date.now() < held) return;
  P.seek.max = Math.max(1, Math.round(p.len || 1)); P.seek.value = Math.round(pos(p)); P.now.textContent = time(pos(p)); P.vol.value = p.vol === undefined ? 80 : p.vol;
}
setInterval(() => { const p = player(); if (p && p.playing && !$('player').hidden && !document.hidden) draw(); }, 1000);

// ---- the start ----
build();
$('tabs').append(...TABS.map(([id, label]) => { const b = button('', () => { tab = id; deep = []; $('q').value = ''; show(true); }, label); b.dataset.tab = id; b.setAttribute('role', 'tab'); return b; }));
let typing = 0;
$('q').oninput = () => { clearTimeout(typing); typing = setTimeout(() => { deep = []; show(true); }, 220); };
$('q').onkeydown = (e) => { if (e.key === 'Enter') $('q').blur(); };
function looks() { const l = TwinDesk.look, r = document.documentElement; r.classList.toggle('dark', l ? !!l.dark : matchMedia('(prefers-color-scheme: dark)').matches); if (l && l.accent) r.style.setProperty('--acc', l.accent); }
looks();
if (phone && phone.onBack) phone.onBack(back);
if (phone && phone.store) Promise.resolve(phone.store.get('dev')).then((d) => { if (d && !picked) { picked = String(d); if (S) draw(); } }).catch(() => {});
show();
let rev = '';
TwinDesk.onState((s) => {
  if (!s) return;
  S = s; at = Date.now(); looks();
  const r = s.sum ? JSON.stringify([s.sum.rev, s.sum.scan, s.sum.lists.map((l) => [l.id, l.n, l.name])]) : '';
  if (r !== rev) { const first = !rev; rev = r; const y = $('page').scrollTop; if (first || y < 200) show(first); } // further down the list stays as it is
  draw();
});

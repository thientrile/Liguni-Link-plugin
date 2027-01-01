// Liguni Link plugins. GPL-3.0, see LICENSE.
// Key mapping: a keyboard, mouse or controller plays phone games in Liguni Link's windows of a phone. This part keeps the
// schemes (lib/store.js), knows which one each window plays, and puts ui/play.js (the playing) or ui/editor.js (the
// editor) into it. A window whose app has no scheme gets the button and nothing else: its keys and mouse stay untouched.
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const K = require('./lib/keys.js');
const M = require('./lib/model.js');
const { Store } = require('./lib/store.js');

const ICON = 'M7 7h10a5 5 0 0 1 5 5v2.5a3 3 0 0 1-5.6 1.5l-.9-1.5h-7L7.6 16A3 3 0 0 1 2 14.5V12a5 5 0 0 1 5-5z M7 9.5v4 M5 11.5h4 M15.5 11.5h.01 M18 10.5h.01';
const RULES = 'Một số game trực tuyến cấm gán phím và có thể khóa tài khoản vi phạm. Hãy xem quy định của trò chơi trước.';
const NAMES = Object.fromEntries(Object.entries(M.KINDS).map(([t, k]) => [t, k.keys.map((x) => x[0])]));

exports.activate = (ctx) => {
  const wins = new Map(); // window id → {w, button, play, playing (what it was made of), edit}
  let offs = [];
  let store = null;
  let said = ''; // on the card: what the last press did
  const the = () => (store ||= new Store(ctx.dataDir(), (x) => ctx.log(x)));

  function prefs() {
    const s = ctx.settings();
    const typeKey = K.board(s.typeKey) || 'Backquote';
    return { overlay: s.overlay, opacity: s.opacity / 100, sens: s.sens / 100, invertY: s.invertY, padSens: s.padSens / 100, dead: s.dead / 100, typeKey, typeLabel: K.label(typeKey) };
  }

  // ---- the windows ----

  // What a window plays: made again only when that changed (its layer going lifts every finger).
  function sync(x) {
    const id = x.edit ? '' : the().of(x.w.app);
    const scheme = id ? the().get(id) : null;
    const has = scheme && M.WAYS.some((w) => scheme[w].length);
    const data = has ? { scheme, chips: Object.fromEntries(M.WAYS.map((w) => [w, M.shown(scheme[w])])), keys: NAMES, prefs: prefs(), fingers: x.w.fingers === 1 ? 1 : 10 } : null;
    const key = data ? JSON.stringify(data) : '';
    if (key === x.playing) return;
    x.playing = key;
    if (x.play) { const p = x.play; x.play = null; p.remove(); }
    if (data) try { x.play = ctx.phoneWindow.layer(x.w, { js: 'ui/play.js', css: 'ui/play.css', data }); } catch (e) { x.playing = ''; ctx.log(e.message); }
  }
  const syncAll = () => { for (const x of wins.values()) sync(x); };

  function opened(w) {
    if (w.kind === 'camera' || wins.has(w.id)) return;
    const x = { w, button: null, play: null, playing: '', edit: null };
    wins.set(w.id, x);
    try { x.button = ctx.phoneWindow.button(w, { icon: ICON, title: 'Gán phím', op: 'edit' }); } catch (e) { ctx.log(e.message); }
    sync(x);
    ctx.ui.refresh();
  }
  function start() {
    if (offs.length) return;
    offs = [
      ctx.phoneWindow.on('open', opened),
      ctx.phoneWindow.on('close', (w) => { if (wins.delete(w.id)) ctx.ui.refresh(); }),
      // Another app in front on the phone: its own scheme. The editor stays with the app it was opened for.
      ctx.phoneWindow.on('app', (w) => { const x = wins.get(w.id); if (!x) return; x.w = x.edit ? { ...w, app: x.w.app } : w; x.next = w.app; sync(x); ctx.ui.refresh(); }),
    ];
    for (const w of ctx.phoneWindow.list()) opened(w);
  }
  function end() {
    for (const f of offs) f();
    offs = [];
    const all = [...wins.values()];
    wins.clear(); // first: an editor that closes would put the playing back
    for (const x of all) for (const l of [x.edit, x.play, x.button]) if (l) l.remove();
  }

  // ---- the editor ----

  const NEW = { empty: null, ...require('./lib/templates.js') };
  function made(from, app) {
    const t = Object.hasOwn(NEW, from) ? NEW[from] : null;
    const s = t ? { ...t, app } : { format: M.FORMAT, version: M.VERSION, name: 'My keys', app };
    return the().add({ ...s, name: the().name(s.name) });
  }
  function copy(id) {
    const s = the().get(id);
    if (!s) throw new Error('Bố cục này không còn');
    return the().add({ ...s, name: the().name(s.name) });
  }
  function downloads() { const d = path.join(os.homedir(), 'Downloads'); try { if (fs.statSync(d).isDirectory()) return d; } catch (_) { /* none */ } return the().root; }
  const exported = (id) => `Saved as ${the().export(id, downloads())}`;
  async function brought(app) {
    if (!ctx.pickFiles) throw new Error('Phiên bản Liguni Link này không thể chọn tệp ở đây');
    const files = (await ctx.pickFiles()).slice(0, 50), ids = [], bad = [];
    for (const f of files) {
      try {
        const id = the().import(f), s = the().get(id);
        if (app && !s.app) the().save(id, { ...s, app });
        ids.push(id);
      } catch (e) { bad.push(`${path.basename(f)}: ${e.message}`); }
    }
    return { ids, bad };
  }
  function folder() {
    fs.mkdirSync(the().dir, { recursive: true });
    if (!ctx.open) throw new Error(`Các tệp nằm trong ${the().dir}`);
    ctx.open(the().dir);
  }

  function edit(x) {
    if (x.edit) return x.edit.send({ t: 'close?' }); // the button again: it asks first when something isn't saved
    the().load(); // what was put in the folder by hand
    const app = x.w.app;
    const state = (more) => ({ t: 'state', list: the().list(), id: the().of(app), scheme: the().get(the().of(app)), ...more });
    const l = ctx.phoneWindow.layer(x.w, { js: 'ui/editor.js', css: 'ui/editor.css', data: {
      ...state(), app, title: x.w.title, kinds: M.KINDS, steps: M.STEPS, ways: M.WAYS, labels: { ...K.LABELS }, templates: Object.keys(NEW).filter((k) => NEW[k]).map((k) => [k, NEW[k].name]),
      max: M.MAX_CONTROLS, fingers: x.w.fingers === 1 ? 1 : 10, rules: RULES, prefs: { overlay: ctx.settings().overlay, opacity: ctx.settings().opacity }, typeLabel: prefs().typeLabel,
    } });
    x.edit = l;
    sync(x);
    const acts = {
      choose: (m) => { the().choose(app, String(m.id || '')); },
      new: (m) => { the().choose(app, made(String(m.from), app)); },
      copy: (m) => { the().choose(app, copy(String(m.id))); },
      delete: (m) => { the().remove(String(m.id)); },
      rename: (m) => { const s = the().get(String(m.id)), name = M.text(m.name, 60); if (s && name) the().save(String(m.id), { ...s, name }); return { keep: true }; },
      save: (m) => { if (!the().get(String(m.id))) throw new Error('Bố cục này không còn'); the().save(String(m.id), m.scheme); return { saved: true }; },
      export: (m) => ({ keep: true, say: exported(String(m.id)) }),
      folder: () => { folder(); return { keep: true }; },
      import: async () => { const r = await brought(app); if (r.ids.length) the().choose(app, r.ids[0]); return { keep: !r.ids.length, say: r.bad.join('\n') || (r.ids.length ? 'Imported' : ''), bad: r.bad.length > 0 }; },
      look: (m) => { ctx.save({ overlay: m.overlay === true, opacity: Number(m.opacity) }); return null; },
    };
    l.on('message', async (m) => {
      if (!m || typeof m !== 'object') return;
      if (m.t === 'close') { l.remove(); return; }
      if (!Object.hasOwn(acts, m.t)) return;
      let r;
      try { r = await acts[m.t](m); } catch (e) { r = { keep: true, say: e.message, bad: true }; }
      if (r === null) return;
      l.send(state(r || {}));
      ctx.ui.refresh();
    });
    l.on('closed', () => {
      if (x.edit !== l) return;
      x.edit = null;
      if (wins.get(x.w.id) !== x) return;
      if (x.next !== undefined) x.w = { ...x.w, app: x.next };
      sync(x);
      ctx.ui.refresh();
    });
    return undefined;
  }

  // ---- its card: Camera & Controller › Controller ----

  const APPS = (w) => w.title || w.app || 'Điện thoại';
  ctx.ui.card('keys', () => {
    const s = ctx.settings(), rows = [{ setting: 'on' }];
    const note = said ? { text: said } : { kind: 'warn', text: RULES };
    if (!s.on) return { note, rows };
    const list = the().list();
    const options = [{ value: '', label: 'Không dùng' }, ...list.slice(0, 190).map((x) => ({ value: x.id, label: x.name }))];
    for (const { w, edit: open } of [...wins.values()].slice(0, 10)) {
      rows.push({
        label: `Phím cho ${APPS(w)}`, hint: `${w.app || 'Màn hình điện thoại'}${w.fingers === 1 ? '. Kết nối này chỉ hỗ trợ một ngón mỗi lần. Dùng gỡ lỗi không dây hoặc cáp để dùng nhiều ngón' : ''}`,
        select: { op: 'pick', args: { app: w.app }, value: the().of(w.app), options }, button: { label: open ? 'Đóng trình chỉnh sửa' : 'Mở trình chỉnh sửa', op: 'edit', args: { win: { id: w.id } }, primary: !open },
      });
    }
    if (!wins.size) rows.push({ label: 'Chưa mở cửa sổ điện thoại', hint: 'Mở màn hình điện thoại hoặc một ứng dụng ở đây, rồi bấm nút tay cầm ở trên cùng' });
    rows.push(
      { setting: 'overlay' },
      { label: 'Độ đậm của phím', slider: { op: 'set', args: { key: 'opacity' }, value: s.opacity, min: 10, max: 100, step: 5 } },
      { label: 'Chuyển giữa chơi và nhập văn bản', hint: 'Liguni Link không phát hiện được ô nhập trên điện thoại. Bấm phím này để nhập văn bản, rồi bấm lại để chơi', keys: { op: 'typeKey', value: s.typeKey, any: true } },
      { label: 'Độ nhạy chuột', slider: { op: 'set', args: { key: 'sens' }, value: s.sens, min: 10, max: 400, step: 5 } },
      { setting: 'invertY' },
      { label: 'Độ nhạy cần điều khiển', slider: { op: 'set', args: { key: 'padSens' }, value: s.padSens, min: 10, max: 400, step: 5 } },
      { label: 'Vùng chết của cần điều khiển', hint: 'Quãng phải đẩy cần trước khi thao tác được ghi nhận', slider: { op: 'set', args: { key: 'dead' }, value: s.dead, min: 0, max: 60, step: 1 } },
      { label: 'Bố cục', hint: list.length ? '' : 'Chưa có', buttons: [{ label: 'Nhập', op: 'import' }, { label: 'Mở thư mục', op: 'folder' }] },
    );
    return { note, rows, ...(list.length ? { list: list.map((x) => ({ label: x.name, hint: x.app, menu: [{ label: 'Sao chép', op: 'copy', args: { id: x.id } }, { label: 'Xuất', op: 'export', args: { id: x.id } }, { label: 'Xóa', op: 'delete', args: { id: x.id }, danger: true, confirm: `Xóa ${x.name}?` }] })) } : {}) };
  });

  const op = (name, fn) => ctx.handle(name, async (a) => { said = ''; const r = await fn(a); ctx.ui.refresh(); return r; });
  op('edit', (a) => {
    const x = wins.get(a.win && a.win.id);
    if (!x) throw new Error('Cửa sổ đã đóng');
    edit(x);
  });
  op('pick', (a) => { the().choose(String(a.app), String(a.value || '')); syncAll(); });
  op('set', (a) => { ctx.save({ [a.key]: a.value }); });
  op('typeKey', (a) => {
    if (a.value && !K.board(a.value)) throw new Error('Hãy chọn một phím trên bàn phím');
    ctx.save({ typeKey: a.value || 'Backquote' });
  });
  // While a scheme is open in the editor it isn't changed under it.
  const busy = (id) => { for (const x of wins.values()) if (x.edit && the().of(x.w.app) === id) throw new Error('Hãy đóng trình chỉnh sửa trước'); };
  op('copy', (a) => { copy(String(a.id)); });
  op('delete', (a) => { busy(String(a.id)); the().remove(String(a.id)); syncAll(); });
  op('export', (a) => { said = exported(String(a.id)); });
  op('import', async () => { const r = await brought(''); if (r.bad.length) throw new Error(r.bad.join('\n').slice(0, 280)); });
  op('folder', folder);

  const apply = () => { if (ctx.settings().on) { start(); syncAll(); } else end(); ctx.ui.refresh(); };
  ctx.onSettings(apply);
  if (ctx.settings().on) start();
  ctx.onStop(end);
};

// Media Library. GPL-3.0, see LICENSE.
// Managing the library: its folders and computers, what to put right, details from the internet, downloads; and the
// questions about a song's details.
'use strict';
(() => {
  const { $, el, run, lib, long, size, time, many, toast, dialog, no, yes, sure, btn } = ML;
  const nameOf = (id) => ML.nameOf(id);
  let panelKey = '';
  function panel(force) {
    const S = ML.S, s = S && S.summary; if (ML.V.kind !== 'manage' || !s) return;
    const key = JSON.stringify([s.folders, s.scan, s.devices, s.fix, s.online, S.prefs, S.down.bytes, S.down.waiting, S.down.note]);
    if ((key === panelKey && !force) || ($('panel').contains(document.activeElement) && document.activeElement.matches('input'))) return; panelKey = key;
    const card = (title, text, ...kids) => el('section', { cls: 'card' }, el('h3', { text: title }), text ? el('p', { cls: 'muted small', text }) : null, ...kids);
    const row = (name, sub, ...btns) => el('div', { cls: 'line' }, el('div', { cls: 'w' }, el('div', { text: name }), sub ? el('div', { cls: 'small muted', text: sub }) : null), ...btns);
    const bar = (x) => { const i = el('i'), p = el('div', { cls: `prog${x === null ? ' any' : ''}` }, i); if (x !== null) i.style.width = `${Math.round(x * 100)}%`; return p; };
    const see = (fix, title) => btn('Hiện', () => ML.go({ ...ML.home('songs'), tab: 'manage', by: { fix }, title }, true));
    const o = s.online, n = o.run;
    const stat = (n, t, to) => el('button', { cls: 'stat', type: 'button', onclick: () => ML.go(ML.home(to)) }, el('b', { text: n.toLocaleString() }), el('span', { cls: 'small muted', text: t }));
    const kids = [
      el('div', { cls: 'stats' }, stat(s.songs, 'bài hát', 'songs'), stat(s.albums, 'album', 'album'), stat(s.artists, 'nghệ sĩ', 'artist'), stat(s.films, 'video', 'films'), el('div', { cls: 'stat' }, el('b', { text: s.length ? long(s.length) : '0' }), el('span', { cls: 'small muted', text: 'nhạc' }))),
      card('Thư mục nhạc và video trên máy này', s.folders.length ? 'Các thư mục này có trong thư viện trên mọi máy tính. Bạn có thể thêm thư mục từ bất kỳ ổ đĩa nào. Tệp gốc được giữ nguyên.' : 'Chọn nơi lưu nhạc và video trên máy này. Bạn có thể thêm bao nhiêu thư mục tùy ý từ bất kỳ ổ đĩa nào. Tệp gốc được giữ nguyên.',
        ...s.folders.map((f) => { const name = f.path.split(/[\\/]/).filter(Boolean).pop() || f.path; return el('div', { cls: 'line folder' }, el('div', { cls: 'w' }, el('div', { cls: 'name', text: name }), el('div', { cls: 'small muted', text: f.path }),
          el('div', { cls: 'small muted', text: [f.off ? 'Không tìm thấy thư mục. Ổ đĩa có đang kết nối không?' : '', f.n || !f.v ? many(f.n, 'bài hát') : '', f.v ? many(f.v, 'video') : '', f.watched && !f.off ? 'tệp mới được tự động thêm vào' : '', f.skip.length ? `bỏ qua ${f.skip.join(', ')}` : ''].filter(Boolean).join(' · ') })),
        btn('Change…', () => addFolder(f)), btn('Subfolders…', () => skip(f)), btn('Xóa', () => sure(`Xóa “${name}” khỏi thư viện?`, `${f.path}. Các tệp vẫn được giữ trên ổ đĩa.`, 'Xóa', () => lib('removeFolder', f.id)), 'danger')); }),
        s.scan ? el('div', {}, bar(s.scan.total ? s.scan.done / s.scan.total : null), el('div', { cls: 'small muted', text: s.scan.total ? `Reading ${s.scan.done.toLocaleString()} of ${s.scan.total.toLocaleString()} · ${s.scan.now}` : `Đang tìm tệp${s.scan.found ? `: ${s.scan.found.toLocaleString()} so far` : ''}` })) : null,
        el('div', { cls: 'line' }, btn(s.folders.length ? 'Thêm thư mục khác…' : 'Thêm thư mục…', () => addFolder(), 'primary'), s.folders.length && !s.scan ? btn('Tìm tệp mới', () => lib('scanAll')) : null)),
      s.devices.length ? card('Máy tính khác', 'Để thêm thư mục trên máy tính khác, hãy mở Thư viện đa phương tiện trên máy đó.', ...s.devices.map((d) => row(d.name || 'Máy tính khác', `${many(d.n, 'bài hát')}${d.syncing ? ' · đang lấy danh sách' : d.on ? '' : ' · chưa kết nối'}`, d.on ? null : btn('Quên máy tính', () => sure(`Quên ${d.name}?`, 'Các bài hát của máy này sẽ tạm ẩn cho đến khi máy kết nối lại.', 'Quên máy tính', () => lib('forget', d.id)))))) : null,
      card('Cần chỉnh sửa', '',
        s.fix.guess ? row(`${many(s.fix.guess, 'bài hát')} thiếu thông tin`, 'Tiêu đề, nghệ sĩ hoặc album được suy ra từ tên tệp và thư mục', see('guess', 'Thông tin suy đoán')) : null,
        s.fix.cover ? row(`${many(s.fix.cover, 'bài hát')} thiếu ảnh bìa`, '', see('cover', 'Thiếu ảnh bìa')) : null,
        s.fix.dups ? row(`${many(s.fix.dups, 'bài hát')} bị trùng trên máy tính`, 'Âm thanh giống nhau dù tên tệp có thể khác', see('dups', 'Tệp trùng lặp')) : null,
        s.fix.bad ? row(`${many(s.fix.bad, 'tệp bị hỏng')}`, 'Không đọc được dữ liệu âm thanh', see('bad', 'Bị hỏng')) : null,
        !(s.fix.guess + s.fix.cover + s.fix.dups + s.fix.bad) ? el('p', { cls: 'muted', text: s.songs ? 'Không có mục nào cần chỉnh sửa.' : 'Chưa có bài hát.' }) : null),
      card('Thông tin từ Internet', n ? '' : 'Tra album, năm, thể loại và ảnh bìa từ cơ sở dữ liệu nhạc miễn phí MusicBrainz. Thông tin bạn nhập được giữ nguyên.',
        n ? el('div', {}, bar(n.total ? n.done / n.total : null), el('div', { cls: 'small muted', text: `${n.done.toLocaleString()} of ${n.total.toLocaleString()} · ${n.found.toLocaleString()} found · about ${long((n.total - n.done) * 1.3)} left · ${n.now}` })) : null,
        o.review ? row(`${many(o.review, 'bài hát')} cần kiểm tra`, 'Có vài kết quả tương tự. Hãy chọn kết quả đúng.', btn('Kiểm tra', review, 'primary')) : null,
        el('div', { cls: 'line' }, n ? btn('Dừng', () => lib('net.halt')) : btn('Tìm thông tin còn thiếu', () => online('all'), 'primary'), n ? null : btn('Chỉ mục có thông tin suy đoán', () => online('guess')), el('span', { cls: 'w' }), btn('Hoàn tác tất cả', () => sure('Hoàn tác thông tin tìm được trên mạng?', 'Bài hát sẽ dùng lại thông tin từ tệp gốc. Thông tin bạn nhập sẽ được giữ nguyên.', 'Hoàn tác', async () => { const k = await lib('undoFound'); toast(`${many(k, 'bài hát')} đã được khôi phục.`); })))),
      card('Bản tải xuống trên máy này', S.down.note || `${many(S.down.n, 'bài hát')}, ${size(S.down.bytes)}`,
        el('div', { cls: 'line' }, el('div', { cls: 'w' }, el('div', { text: 'Dung lượng tối đa' })), num('limit', 1, 2000), 'GB'), el('div', { cls: 'line' }, el('div', { cls: 'w' }, el('div', { text: 'Tải trước các bài hát tiếp theo' }), el('div', { cls: 'small muted', text: 'Nhạc sẽ tiếp tục phát nếu máy tính kia mất kết nối' })), num('ahead', 0, 50), 'bài hát'),
        S.down.waiting ? el('div', { cls: 'line' }, el('div', { cls: 'w', text: `${many(S.down.waiting, 'bài hát')} đang được tải xuống` }), btn('Hủy', () => TwinDesk.call('down', { do: 'cancel' }))) : null),
    ];
    const top = $('panel').scrollTop; $('panel').replaceChildren(...kids.filter(Boolean)); $('panel').scrollTop = top;
  }
  const num = (k, min, max) => { const i = el('input', { type: 'number', min, max, value: ML.S.prefs[k], 'aria-label': k === 'limit' ? 'Gigabyte' : 'Bài hát', onchange: () => { run(TwinDesk.call('prefs', { [k]: i.value })); i.blur(); } }); i.style.width = '76px'; return i; };
  // old: the folder it takes the place of
  async function addFolder(old) {
    const p = await TwinDesk.call('pick'); if (!p) return;
    const x = await lib('look', p), holds = x.holds.filter((y) => !old || y !== old.path);
    const add = async () => { if (old) await lib('changeFolder', old.id, p); else await lib('addFolder', p, holds.length > 0); toast('Đang tìm nhạc và video. Bạn có thể tiếp tục làm việc khác.'); if (ML.V.kind !== 'manage') ML.go(ML.home('manage')); };
    const slow = () => (x.cloud || x.network ? dialog(x.cloud ? 'Có thể đây là ổ đĩa đám mây' : 'Thư mục này nằm trên mạng', [el('p', { text: `${p}. Khi đọc, plugin sẽ tải xuống một phần của mỗi tệp, có thể mất nhiều thời gian và làm chậm các tác vụ khác. Thư mục trên ổ đĩa của máy này sẽ nhanh hơn.` })], [no(), yes('Vẫn thêm', add, true)]) : add());
    if (holds.length && !old) dialog('Dùng thư mục cha thay thế?', [el('p', { text: `${holds.join(', ')} đã có trong thư viện, bên trong ${p}. Thư mục cha sẽ thay thế và bao gồm toàn bộ nội dung bên trong.` })], [no(), yes('Thêm thư mục', slow)]); else await slow();
  }
  async function skip(f) {
    const name = f.path.split(/[\\/]/).filter(Boolean).pop() || '', t = await lib('tree', ML.S.me, name);
    const l = [...f.skip.map((x) => [x, true]), ...t.rows.map((r) => [r.name, false])];
    dialog('Thư mục con', [el('p', { cls: 'muted', text: `Thư viện gồm mọi thứ trong ${f.path}, trừ các thư mục bạn bỏ qua.` }), ...l.map(([x, off]) => el('div', { cls: 'line' }, el('div', { cls: 'w', text: x }), el('button', { cls: 'btn', type: 'button', text: off ? 'Đưa vào lại' : 'Bỏ qua', onclick: () => { $('dlg').close(); run(lib('skip', f.id, x, !off)); } }))), l.length ? null : el('p', { text: 'Không có thư mục con.' })].filter(Boolean), [no('Đóng')]);
  }
  async function review() {
    const r = await run(lib('net.reviews', 0, 1)); if (!r) return;
    if (!r.rows.length) { $('dlg').close(); return toast('Không còn mục nào cần kiểm tra.'); }
    const x = r.rows[0], pick = async (n) => { await run(lib('net.pick', x.song.i, n)); $('dlg').close(); review(); };
    dialog('Kết quả nào đúng?', [el('p', {}, `${x.song.a ? `${x.song.a} – ` : ''}${x.song.t}`), el('p', { cls: 'small muted', text: `${x.file} · ${time(x.song.l)}` }), ...x.maybe.map((c, n) => el('button', { cls: 'btn pick', type: 'button', onclick: () => pick(n) }, el('div', { text: `${c.a} – ${c.t}` }), el('div', { cls: 'small muted', text: [c.b, c.y || '', c.l ? time(c.l) : ''].filter(Boolean).join(' · ') })))], [el('span', { cls: 'w muted small', text: `${r.total.toLocaleString()} còn lại` }), no('Để sau'), el('button', { cls: 'btn', type: 'button', text: 'Không có kết quả đúng', onclick: () => pick(-1) })]);
  }

  async function edit(ids, one) {
    const film = one ? one.v : ML.V.by.video, F = (film ? [['t', 'Tiêu đề'], ['y', 'Năm'], ['sh', 'Phim bộ'], ['sn', 'Mùa'], ['en', 'Tập'], ['a', 'Nghệ sĩ']] : [['t', 'Tiêu đề'], ['a', 'Nghệ sĩ'], ['A', 'Nghệ sĩ của album'], ['b', 'Album'], ['y', 'Năm'], ['n', 'Số thứ tự bài'], ['g', 'Thể loại']]).filter(([k]) => one || !['t', 'n', 'en'].includes(k)), I = {};
    const x = one || {};
    const kids = F.map(([k, name]) => { const i = I[k] = el('input', { type: ['y', 'n', 'sn', 'en'].includes(k) ? 'number' : 'text', value: x[k] || '', placeholder: one ? '' : 'Giữ nguyên', min: 0, max: 9999 }); return el('label', {}, name, i); });
    dialog(one ? 'Chỉnh sửa thông tin' : `Chỉnh sửa ${many(ids.length, 'bài hát')}`, [el('p', { cls: 'muted', text: 'Thay đổi được lưu trong thư viện trên mọi máy tính. Tệp gốc được giữ nguyên.' }), ...kids], [no(), yes('Lưu', async () => { const p = {}; for (const [k] of F) { const v = I[k].value.trim(); if (one ? v !== String(x[k] || '') : v) p[k] = v; } if (Object.keys(p).length) await lib('edit', ids, p); })]);
  }
  async function info(id) {
    const x = await lib('info', id);
    dialog(x.t, [el('p', { cls: 'muted', text: [x.a, x.b, x.y || '', x.g].filter(Boolean).join(' · ') }), ...x.copies.map((c) => el('div', { cls: 'line' }, el('div', { cls: 'w' }, el('div', { text: nameOf(c.dev) }), el('div', { cls: 'small muted', text: `${c.f}/${c.F}` }), el('div', { cls: 'small muted', text: `${c.x.toUpperCase()} · ${c.k ? `${c.k} kbit/s · ` : ''}${size(c.s)}` })))), x.lists.length ? el('p', { cls: 'small muted', text: `Trong ${x.lists.map((l) => ML.groupName(l)).join(', ')}` }) : null].filter(Boolean),
      [x.e ? el('button', { cls: 'btn', type: 'button', text: 'Hoàn tác thông tin tìm được trên mạng', onclick: async () => { $('dlg').close(); await run(lib('undoFound', [id])); } }) : null, no('Đóng')].filter(Boolean));
  }
  const ONLINE = 'Chỉ gửi tiêu đề và tên nghệ sĩ đến MusicBrainz, cơ sở dữ liệu nhạc miễn phí. Dịch vụ trả lời khoảng một bài hát mỗi giây.';
  function online(ids) { if (ML.S.summary.online.run) return toast('Đang tra cứu. Xem trong mục Quản lý.'); const start = () => { lib('net.start', ids); toast(Array.isArray(ids) ? `Đang tra thông tin cho ${many(ids.length, 'bài hát')}.` : 'Đang tra cứu. Bạn có thể tiếp tục làm việc khác.'); }; if (ML.S.summary.online.on && Array.isArray(ids)) return start(); return dialog('Tìm thông tin trên mạng?', [el('p', { text: ONLINE })], [no(), yes('Tìm thông tin', start)]); }

  Object.assign(ML, { panel, addFolder, edit, info, online });
})();

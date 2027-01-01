// Liguni Link plugins. GPL-3.0, see LICENSE.
// Liguni Link CLI: the twindesk command. This part runs in Liguni Link: it adds the command to PATH when asked (install.js) and,
// once that was done, answers it over a private pipe (server.js). The command itself is cli/twindesk.js.
'use strict';

const fs = require('fs');
const path = require('path');
const { Install } = require('./install.js');

// What starts Liguni Link, and what runs the command: the same program, except where Liguni Link's own file moves around.
function programs(system, app, env = process.env) {
  const dev = process.defaultApp && process.argv[1] ? [path.resolve(process.argv[1])] : [];
  let start = process.execPath;
  if (system === 'win') { try { start = require(path.join(app, 'windows', 'storepkg.js')).launcher(); } catch (_) { /* a test's app */ } }
  if (system === 'linux') start = env.TWINDESK_BIN || env.APPIMAGE || start;
  // Liguni Link Portable unpacks itself for each run, so its command is there only while it runs.
  return { start, args: dev, exe: system === 'win' && env.PORTABLE_EXECUTABLE_FILE ? process.execPath : start };
}

exports.activate = (ctx) => {
  const dir = ctx.dataDir();
  const system = ctx.system.os;
  // Liguni Link's own code, for the settings files when it isn't running: the folder of the module that loaded this one.
  const app = module.parent && module.parent.filename ? path.dirname(path.dirname(module.parent.filename)) : '';
  const p = programs(system, app);
  const install = new Install({ system, dir, exe: p.exe, script: path.join(__dirname, 'cli', 'twindesk.js') });
  let server = null, trouble = '';

  // What the command has to know when Liguni Link isn't there to ask. Nothing secret.
  function leave() {
    let monitors = [];
    try { monitors = ctx.control.monitors().filter((m) => !m.device); } catch (_) { /* no screen yet */ }
    const text = JSON.stringify({ v: 1, app, system, version: ctx.system.version, id: ctx.system.id(), name: ctx.system.name(), start: p.start, args: p.args, monitors }, null, 2);
    const f = path.join(dir, 'cli.json');
    let had = '';
    try { had = fs.readFileSync(f, 'utf8'); } catch (_) { /* the first time */ }
    if (had !== text) { fs.writeFileSync(`${f}.tmp`, text, { mode: 0o600 }); fs.renameSync(`${f}.tmp`, f); }
  }

  function listen() {
    if (server) return;
    leave();
    const s = server = require('./server.js').serve(ctx, dir);
    s.ready.catch((e) => { ctx.log(`the pipe didn’t open: ${e.message}`); if (server === s) server = null; trouble = 'Lệnh không kết nối được với Liguni Link. Hãy tắt rồi bật lại plugin.'; ctx.ui.refresh(); });
  }
  const quiet = () => { if (server) server.stop(); server = null; };

  ctx.handle('add', async () => { await install.add(); trouble = ''; listen(); ctx.ui.refresh(); });
  ctx.handle('remove', async () => { await install.remove(); quiet(); ctx.ui.refresh(); });

  // Its page in the sidebar.
  ctx.ui.page('cli', () => {
    const on = install.on, win = system === 'win';
    const where = win ? 'PATH của bạn' : '~/.local/bin';
    if (win && !ctx.can('exec')) return [{ title: 'Lệnh', rows: [{ label: 'Lệnh twindesk', hint: 'Hãy cấp quyền chạy chương trình cho plugin để PowerShell có thể cập nhật PATH.' }] }];
    return [{
      title: 'Lệnh',
      note: trouble ? { kind: 'bad', text: trouble } : null,
      rows: [
        { label: 'Lệnh twindesk', hint: on ? 'Mở cửa sổ dòng lệnh mới rồi nhập twindesk help' : `Thêm lệnh vào ${where} cho riêng tài khoản này`, ...(on ? { value: 'Đã thêm', kind: 'good' } : {}),
          buttons: [on ? { label: 'Gỡ', op: 'remove', confirm: `Gỡ lệnh twindesk khỏi ${where}?` }
            : { label: win ? 'Thêm vào PATH' : 'Thêm', op: 'add', primary: true, confirm: win ? `Thêm lệnh twindesk vào PATH của bạn? Thay đổi chỉ áp dụng cho tài khoản này. Bạn có thể bấm Gỡ để xóa lệnh.` : 'Thêm lệnh twindesk vào ~/.local/bin? Bạn có thể bấm Gỡ để xóa lệnh.' }] },
        ...(on && !win ? [{ label: 'Nếu cửa sổ dòng lệnh không tìm thấy lệnh', hint: 'Thêm dòng này vào tệp cấu hình shell: export PATH="$HOME/.local/bin:$PATH"' }] : []),
        ...(on ? [{ label: 'Trước khi gỡ cài đặt plugin', hint: 'Hãy bấm Gỡ trước' }] : []),
      ],
    }];
  });

  ctx.onStop(quiet);
  if (install.on) {
    try { install.refresh(); } catch (e) { trouble = e.message; }
    listen();
  }
};
exports.programs = programs;

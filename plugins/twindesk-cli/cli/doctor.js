// Liguni Link plugins. GPL-3.0, see LICENSE.
// liguni doctor: what the command needs, checked one by one. Reads only.
'use strict';

const fs = require('fs');
const path = require('path');
const { MARK } = require('../install.js');

async function doctor(t, { USER, DIR, open, appOf, isOn, json }) {
  const out = [];
  const lines = [];
  const say = (what, ok, more, text, detail = more) => {
    out.push({ what, ok, more });
    lines.push(`${ok ? 'Đạt' : 'Lỗi'}  ${text}${detail ? ` (${detail})` : ''}`);
  };
  const info = json(path.join(DIR, 'cli.json')) || {};
  const win = process.platform === 'win32';
  const bin = win ? path.join(DIR, 'bin') : path.join(require('os').homedir(), '.local', 'bin');
  const shim = ['liguni', 'twindesk'].map((n) => path.join(bin, win ? `${n}.cmd` : n)).find((f) => { try { return fs.readFileSync(f, 'utf8').includes(MARK); } catch (_) { return false; } }); // or by its old name
  const made = !!shim;
  say('The command is added', made, made ? shim : 'Liguni CLI in Liguni Link’s sidebar', 'Lệnh đã được thêm', made ? shim : 'Mở Liguni CLI trong thanh bên');
  const plain = (s) => { const p = path.resolve(s.replace(/"/g, '')); return win ? p.toLowerCase() : p; };
  const found = (process.env.PATH || process.env.Path || '').split(path.delimiter).filter(Boolean).some((p) => plain(p) === plain(bin));
  say('This terminal finds it', found, found ? '' : win ? 'Open a new terminal' : 'Add to your shell’s profile: export PATH="$HOME/.local/bin:$PATH"', 'Cửa sổ dòng lệnh tìm thấy lệnh', found ? '' : win ? 'Mở cửa sổ dòng lệnh mới' : 'Thêm vào tệp cấu hình shell: export PATH="$HOME/.local/bin:$PATH"');
  say('The plugin is on', isOn(), '', 'Plugin đang bật');
  const app = appOf(info);
  say('Liguni Link is where it was', !!app && !!info.start && fs.existsSync(info.start), info.start || 'Start Liguni Link once', 'Vị trí ứng dụng Liguni Link', info.start || 'Hãy khởi động Liguni Link một lần');
  for (const f of ['settings.json', 'multi.json']) {
    const at = path.join(USER, f);
    if (fs.existsSync(at)) say(`${f} is whole`, json(at) !== null, json(at) ? '' : `The last copies are in ${path.join(DIR, 'backup')}`, `${f} còn nguyên vẹn`, json(at) ? '' : `Các bản sao gần nhất ở ${path.join(DIR, 'backup')}`);
  }
  const runs = require('./offline.js').running(USER);
  try {
    const t0 = Date.now(), c = await open(false), i = await c.call('info');
    c.close();
    const plugin = json(path.join(__dirname, '..', 'twindesk-plugin.json')).version, ms = Date.now() - t0;
    say(i.running ? 'Liguni Link is running and answers' : 'Liguni Link isn’t running: its files are used', true, `${ms} ms, version ${i.version}, plugin ${plugin}`, i.running ? 'Liguni Link đang chạy và có phản hồi' : 'Liguni Link đã đóng, lệnh dùng tệp cài đặt', `${ms} ms, phiên bản ${i.version}, plugin ${plugin}`);
  } catch (e) { say(runs ? 'Liguni Link is running and answers' : 'Its files can be used', false, e.message, runs ? 'Kiểm tra phản hồi của Liguni Link' : 'Kiểm tra tệp cài đặt', e.vi || e.message); }
  const bad = out.some((x) => !x.ok);
  t.out(out, () => lines.join('\n'));
  return bad ? 1 : 0;
}

module.exports = { doctor };

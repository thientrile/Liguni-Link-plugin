// Liguni Link plugins. GPL-3.0, see LICENSE.
// The commands: their words, options and help, and how a command line is read. Also what the completions are made from.
'use strict';

class Usage extends Error { constructor(message, vi = message) { super(message); this.vi = vi; } }

// Options every command takes, then those of some. value: what it's called in the help; none: a switch.
const COMMON = {
  json: { help: 'In JSON' },
  help: { help: 'Hiện hướng dẫn sử dụng lệnh', short: 'h' },
};
const DEVICE = { device: { value: 'name', short: 'd', help: 'Thiết bị theo tên hoặc mã định danh' } };
const SIDES = ['left', 'right', 'top', 'bottom'];

// words: what may follow, for the completions: a list, or 'devices', 'settings', 'layouts', 'plugins', 'actions', 'files'.
// app: true needs Liguni Link running; 'write' reads without it.
const COMMANDS = {
  status: { about: 'Xem kết nối và vị trí con trỏ', use: [''] },
  devices: { about: 'Liệt kê các thiết bị Liguni Link đã biết', use: [''] },
  pair: { about: 'Liệt kê thiết bị đã ghép đôi. Dùng cửa sổ Liguni Link để ghép đôi', use: ['list'], words: [['list']] },
  connect: { about: 'Kết nối với thiết bị đã ghép đôi', use: ['<device>'], words: ['devices'], options: { wait: { value: 'seconds', help: 'Số giây chờ (mặc định 15, nhập 0 để không chờ)' } }, app: true },
  disconnect: { about: 'Ngắt kết nối thiết bị', use: ['[device]'], words: ['devices'], app: true },
  layout: {
    about: 'Xem và chỉnh bố cục các máy tính', words: [['show', 'list', 'set', 'reset', 'skip', 'save', 'load', 'apply', 'delete']],
    use: ['show', 'set <side>', 'set <device> <side> [of <device>] [--offset pixels]', 'set <device> --cell x,y | --at x,y', 'reset', 'skip on|off', 'save <name>', 'list', 'load <name>', 'delete <name>'],
    options: { offset: { value: 'pixels', help: 'Độ lệch dọc (left, right) hoặc ngang (top, bottom) giữa hai cạnh màn hình' }, cell: { value: 'x,y', help: 'Vị trí trên lưới (chế độ nhiều thiết bị)' }, at: { value: 'x,y', help: 'Vị trí chính xác trên sơ đồ màn hình (chế độ nhiều thiết bị)' } },
    more: ['Các cạnh: left (trái), right (phải), top (trên), bottom (dưới). "this" chỉ máy tính này.', 'Trong chế độ nhiều thiết bị, reset xếp lại máy tính theo lưới và skip cho phép con trỏ bỏ qua thiết bị đã ngắt kết nối.', 'apply tương đương load.'],
  },
  monitors: { about: 'Liệt kê màn hình, vị trí và kích thước', use: [''], words: [['list']] },
  mouse: { about: 'Cài đặt chuột', use: ['', '<name>', '<name> <value>', 'lock on|off'], words: ['mouse'], more: ['mouse lock giữ con trỏ trên máy hiện tại và yêu cầu Liguni Link đang chạy.'] },
  keyboard: { about: 'Cài đặt bàn phím', use: ['', '<name>', '<name> <value>'], words: ['keyboard'] },
  audio: { about: 'Cài đặt âm thanh', use: ['', '<name>', '<name> <value>'], words: ['audio'] },
  kvm: { about: 'Chuyển điều khiển bàn phím và chuột', use: ['', 'to <device>', 'home', 'on', 'off'], words: [['to', 'home', 'on', 'off'], 'devices'], more: ['on và off bật hoặc tắt chia sẻ chuột và bàn phím, kể cả khi Liguni Link đã đóng.'] },
  clipboard: { about: 'Đọc, ghi hoặc gửi nội dung bộ nhớ tạm', use: ['get', 'set <text>', 'send [text]'], words: [['get', 'set', 'send']], options: DEVICE, more: ['Dùng - để đọc toàn bộ văn bản từ đầu vào chuẩn.'], app: true },
  send: { about: 'Gửi tệp tới thiết bị', use: ['<file>... [--to device]'], words: 'files', options: { to: { value: 'name', help: 'Thiết bị theo tên hoặc mã định danh' } }, app: true },
  notify: { about: 'Hiện thông báo', use: ['<title> [text]'], options: { device: { value: 'name', short: 'd', help: 'Chọn điện thoại. Bỏ qua để hiện trên máy này' } }, app: true },
  phone: { about: 'Đổ chuông hoặc khóa điện thoại', use: ['ring', 'stop', 'lock'], words: [['ring', 'stop', 'lock']], options: DEVICE, app: true },
  share: {
    about: 'Chia sẻ màn hình của máy này lên thiết bị khác', use: ['list', 'start', 'stop'], words: [['list', 'start', 'stop']], app: true,
    options: { ...DEVICE, mode: { value: 'mirror|extend', words: ['mirror', 'extend'], help: 'Phản chiếu hoặc mở rộng màn hình (mặc định mirror)' }, monitor: { value: 'id', help: 'Màn hình cần phản chiếu (xem twindesk monitors)' }, wait: { value: 'seconds', help: 'Số giây chờ thiết bị (mặc định 30)' } },
    more: ['start khởi chạy Liguni Link trong nền nếu ứng dụng chưa chạy.'],
  },
  settings: {
    about: 'Liệt kê, đọc, sửa, đặt lại, xuất và nhập cài đặt', words: [['list', 'get', 'set', 'reset', 'export', 'import'], 'settings'],
    use: ['list [text]', 'get <setting>', 'set <setting> <value>', 'reset <setting>...', 'reset --all', 'export [file]', 'import <file>'], options: { all: { help: 'Dùng với reset để đặt lại mọi cài đặt trong danh sách' } },
    more: ['import đọc từ đầu vào chuẩn khi nhận -. Lệnh chỉ có thể tắt cài đặt cấp quyền truy cập cho thiết bị khác.'],
  },
  actions: { about: 'Thao tác Liguni Link hỗ trợ: âm lượng, cửa sổ, đa phương tiện, điện thoại…', use: ['list [text]', 'run <action> [key=value]...'], words: [['list', 'run'], 'actions'], options: DEVICE, app: true },
  plugins: { about: 'Quản lý plugin', use: ['list', 'on <plugin>', 'off <plugin>'], words: [['list', 'on', 'off'], 'plugins'], app: true },
  watch: { about: 'Theo dõi sự kiện, mỗi sự kiện một dòng', use: ['[event]...'], words: 'events', app: true },
  start: { about: 'Khởi chạy Liguni Link', use: ['[--hidden]'], options: { hidden: { help: 'Chạy trong nền, ẩn cửa sổ' }, wait: { value: 'seconds', help: 'Số giây chờ lệnh kết nối được với Liguni Link' } } },
  doctor: { about: 'Kiểm tra tình trạng của lệnh', use: [''] },
  completion: { about: 'Tự động hoàn thành lệnh trong shell', use: ['bash|zsh|fish|powershell'], words: [['bash', 'zsh', 'fish', 'powershell']] },
  help: { about: 'Xem hướng dẫn về một lệnh', use: ['[command]'], words: ['commands'] },
};

const optionsOf = (name) => ({ ...((COMMANDS[name] || {}).options || {}), ...COMMON });

// The command line → {name, args, opts}. Options may stand anywhere; -- ends them; a negative number is a word.
function parse(argv) {
  const words = [], opts = {};
  const rest = [...argv];
  let name = '', open = true;
  const take = (key, given, def, inline) => {
    if (Object.hasOwn(opts, key)) throw new Usage(`${given} is there twice`, `Đã nhập ${given} hai lần`);
    if (!def.value) { if (inline !== undefined) throw new Usage(`${given} takes no value`, `${given} không nhận giá trị`); opts[key] = true; return; }
    const v = inline !== undefined ? inline : rest.shift();
    if (v === undefined || (inline === undefined && /^--?[a-z]/i.test(v))) throw new Usage(`${given} needs a value: ${def.value}`, `${given} cần giá trị ${def.value}`);
    opts[key] = v;
  };
  while (rest.length) {
    const w = rest.shift();
    if (open && w === '--') { open = false; continue; }
    if (open && /^--?[a-z?]/i.test(w)) {
      const [, dashes, key, inline] = /^(--?)([^=]+)(?:=([\s\S]*))?$/.exec(w);
      if (dashes === '--' && key === 'version' && !name) return { name: 'version', args: [], opts };
      const all = name ? optionsOf(name) : COMMON;
      const found = dashes === '--' ? (Object.hasOwn(all, key) ? key : '') : Object.keys(all).find((k) => all[k].short === key);
      if (!found) throw new Usage(name ? `${name} has no ${w.split('=')[0]}` : `Put ${w.split('=')[0]} after the command`, name ? `${name} không có tùy chọn ${w.split('=')[0]}` : `Đặt ${w.split('=')[0]} sau tên lệnh`);
      take(found, w.split('=')[0], all[found], inline);
      continue;
    }
    if (!name) { name = w.toLowerCase(); if (!Object.hasOwn(COMMANDS, name)) throw new Usage(`No command "${w}". See twindesk help`, `Không có lệnh "${w}". Xem twindesk help`); } else words.push(w);
  }
  return { name: name || 'help', args: words, opts };
}

function help(name) {
  if (!name) {
    const names = Object.keys(COMMANDS), wide = Math.max(...names.map((n) => n.length));
    return ['Cách dùng: twindesk <command> [words] [--json]', '', ...names.map((n) => `  ${n.padEnd(wide)}  ${COMMANDS[n].about}`), '',
      'Dùng twindesk help <command> để xem thêm. Có thể sửa bố cục và cài đặt khi Liguni Link đã đóng. Thay đổi có hiệu lực khi ứng dụng khởi động.',
      'Mã thoát: 0 thành công, 1 bị từ chối hoặc thất bại, 2 lệnh sai cú pháp, 3 cần Liguni Link đang chạy, 4 tệp cài đặt bị hỏng hoặc đang bận.'].join('\n');
  }
  const c = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;
  if (!c) throw new Usage(`No command "${name}". See twindesk help`, `Không có lệnh "${name}". Xem twindesk help`);
  const o = optionsOf(name);
  const left = (k) => `${o[k].short ? `-${o[k].short}, ` : ''}--${k}${o[k].value ? ` <${o[k].value}>` : ''}`;
  const wide = Math.max(...Object.keys(o).map((k) => left(k).length));
  return [c.about, '', ...c.use.map((u, i) => `${i ? '      ' : 'Cách dùng:'} twindesk ${name}${u ? ` ${u}` : ''}`), '', ...Object.keys(o).map((k) => `  ${left(k).padEnd(wide)}  ${o[k].help}`),
    ...(c.more ? ['', ...c.more] : []), ...(c.app === true ? ['', 'Cần Liguni Link đang chạy.'] : [])].join('\n');
}

module.exports = { COMMANDS, SIDES, Usage, optionsOf, parse, help };

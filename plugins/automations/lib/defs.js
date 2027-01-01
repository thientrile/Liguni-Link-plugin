// Liguni Link plugins. GPL-3.0, see LICENSE.
// What an automation can be made of: when (TRIGGERS), only if (CONDITIONS), do (STEPS). Each has its fields, which is all
// the editor, the checks (model.js) and the review of an import know of it, so a new one is added here and in one place
// that carries it out (hit() below, conditions.js, steps.js).
//
//   field  {key, type, label, hint?, def?, need?, show?: {other key: [values]}, fill?}
//     type  text | lines | url | number (min, max) | select (options) | bool | time | days | device | keys | paths | automation | setting
//     need  it can't be switched on without it
//     fill  values may be used in it: {title}. ONLY where the text is shown, copied, stored or sent as text. Never a
//           program, a script, a path, a key or typing: those have no fill, and steps.js fills nothing else.
//     device: none is what '' means there
'use strict';

const f = (key, type, label, o = {}) => ({ key, type, label, ...o });
const need = { need: true };
const DEV = (none = 'Mọi thiết bị') => f('device', 'device', 'Thiết bị', { none });
const IT = 'Điện thoại kích hoạt hoặc điện thoại kết nối gần nhất';
const opts = (...a) => ({ options: a.map(([value, label]) => ({ value, label })) });

// ---- matching ----

const low = (s) => String(s || '').toLowerCase();
const has = (text, part) => !part || low(text).includes(low(part));
const digits = (s) => String(s || '').replace(/\D/g, '');
// Any of several, with commas between them.
const any = (part, test) => { const l = String(part || '').split(',').map((x) => x.trim()).filter(Boolean); return !l.length || l.some(test); };
const app = (x, part) => any(part, (p) => has(x.appName, p) || has(x.app, p));
const sameNumber = (n, p) => { const d = digits(p).replace(/^0+/, ''); return d.length >= 5 && d.length >= p.length / 2 && digits(n).endsWith(d); }; // with or without the country
const person = (x, part) => any(part, (p) => has(x.name, p) || has(x.from || x.number, p) || sameNumber(x.from || x.number, p));
const dev = (t, x) => !t.device || t.device === x.device;
const codeIn = (s) => (/(?<![\d.,])(\d{4,8})(?![\d.,]*\d)/.exec(String(s || '')) || [])[1] || '';
const base = (p) => String(p || '').split(/[\\/]/).pop();
const ext = (p) => (/\.([^.]+)$/.exec(base(p)) || [])[1] || '';
const who = (x) => ({ sender: x.name || x.from || x.number || '', number: x.from || x.number || '' });
const level = (t, x, was) => {
  if (!was) return false; // how it was isn't known: nothing was passed
  if (t.is === 'charging') return x.charging && !was.charging;
  if (t.is === 'unplugged') return !x.charging && was.charging;
  return t.is === 'below' ? was.level >= t.level && x.level < t.level : was.level <= t.level && x.level > t.level;
};
const BATTERY = [
  f('is', 'select', 'Khi', { def: 'below', ...opts(['below', 'Giảm xuống dưới'], ['above', 'Tăng lên trên'], ['charging', 'Bắt đầu sạc'], ['unplugged', 'Ngừng sạc']) }),
  f('level', 'number', 'Phần trăm', { min: 1, max: 99, def: 20, show: { is: ['below', 'above'] } }),
];

// events: whose names (ctx.events) it is told by. hit(t, x, was): does this event start it; was: the one before from the
// same device. values(x): what {…} gives. family: what steps can bring about, for the check that nothing starts itself.
const CALL = [DEV('Mọi điện thoại'), f('from', 'text', 'Tên hoặc số', { hint: 'Bỏ trống để khớp mọi người. Dùng dấu phẩy để ngăn cách nhiều mục.' })];
const call = (type, label, more = [], hit = () => true) => ({
  type, group: 'Cuộc gọi', label, family: 'call', events: [type], needs: 'hub.calls', fields: [...CALL, ...more], hit: (t, x) => dev(t, x) && person(x, t.from) && hit(t, x),
  values: who, gives: ['sender', 'number', 'device'], sample: { name: 'Ann Example', number: '+15550100', dir: 'in' },
});
const simple = (type, group, label, family, o = {}) => ({ type, group, label, family, events: [type], fields: [DEV()], hit: dev, values: () => ({}), gives: ['device'], sample: {}, ...o });

const TRIGGERS = [
  simple('device.connected', 'Thiết bị', 'Thiết bị kết nối', 'device'),
  simple('device.disconnected', 'Thiết bị', 'Thiết bị ngắt kết nối', 'device'),
  simple('device.near', 'Thiết bị', 'Thiết bị đến gần', 'device'),
  simple('device.away', 'Thiết bị', 'Thiết bị rời xa', 'device'),
  {
    type: 'battery', group: 'Thiết bị', label: 'Pin của thiết bị', family: 'battery', events: ['battery'], fields: [DEV(), ...BATTERY],
    hit: (t, x, was) => dev(t, x) && level(t, x, was), values: (x) => ({ battery: x.level }), gives: ['battery', 'device'], sample: { level: 15, charging: false },
  },
  call('call.ringing', 'Có cuộc gọi đến'),
  call('call.started', 'Cuộc gọi bắt đầu'),
  call('call.ended', 'Cuộc gọi kết thúc', [f('missed', 'select', 'Loại', { def: 'any', ...opts(['any', 'Mọi cuộc gọi'], ['missed', 'Chỉ cuộc gọi nhỡ'], ['answered', 'Chỉ cuộc gọi đã nghe']) })], (t, x) => t.missed === 'any' || !!x.missed === (t.missed === 'missed')),
  {
    type: 'sms', group: 'Tin nhắn', label: 'Có tin nhắn mới', family: 'sms', events: ['sms'], needs: 'hub.messages',
    fields: [DEV('Mọi điện thoại'), f('from', 'text', 'Từ', { hint: 'Nhập tên hoặc số, phân cách bằng dấu phẩy. Bỏ trống để khớp mọi người.' }), f('text', 'text', 'Chứa', { hint: 'Bỏ trống để khớp mọi nội dung' })],
    hit: (t, x) => dev(t, x) && person(x, t.from) && has(x.text, t.text),
    values: (x) => ({ ...who(x), text: x.text, code: codeIn(x.text) }), gives: ['sender', 'number', 'text', 'code', 'device'], sample: { name: 'Ann Example', from: '+15550100', text: 'Your code is 123456' },
  },
  {
    type: 'notification', group: 'Tin nhắn', label: 'Có thông báo mới', family: 'notification', events: ['notification'], needs: 'notifs.receive',
    fields: [DEV(), f('app', 'text', 'Từ ứng dụng', { hint: 'Bỏ trống để khớp mọi ứng dụng. Dùng dấu phẩy để ngăn cách nhiều mục.' }), f('text', 'text', 'Chứa', { hint: 'Trong tiêu đề hoặc nội dung' })],
    hit: (t, x) => dev(t, x) && app(x, t.app) && (has(x.title, t.text) || has(x.text, t.text)),
    values: (x) => ({ app: x.appName || x.app, title: x.title, text: x.text, code: codeIn(x.text) }), gives: ['app', 'title', 'text', 'code', 'device'], sample: { app: 'chat', appName: 'Chat', title: 'Ann Example', text: 'Hello from an example' },
  },
  {
    type: 'file.received', group: 'Tệp', label: 'Nhận được tệp', family: 'file', events: ['file.received'],
    fields: [DEV(), f('name', 'text', 'Tên chứa'), f('types', 'text', 'Loại tệp', { hint: 'Ví dụ pdf, jpg. Bỏ trống để khớp mọi loại.' })],
    hit: (t, x) => dev(t, x) && (!t.name && !t.types ? true : (x.paths || []).some((p) => has(base(p), t.name) && any(t.types, (e) => low(ext(p)) === low(e).replace(/^\./, '')))),
    values: (x) => ({ file: base((x.paths || [])[0]), files: x.count }), gives: ['file', 'files', 'device'], sample: { paths: ['example.pdf'], count: 1 },
  },
  {
    type: 'clipboard', group: 'Máy tính này', label: 'Có nội dung được sao chép', family: 'clipboard', events: ['clipboard'], fields: [f('text', 'text', 'Chứa', { hint: 'Bỏ trống để khớp mọi nội dung' })],
    hit: (t, x) => has(x.text, t.text), values: (x) => ({ text: x.text, code: codeIn(x.text) }), gives: ['text', 'code'], sample: { text: 'Copied text' },
  },
  {
    type: 'app.front', group: 'Máy tính này', label: 'Ứng dụng được đưa lên trước', family: 'front', events: ['app.front'],
    fields: [DEV('Máy tính này'), f('app', 'text', 'Ứng dụng', { hint: 'Nhập tên hoặc một phần tên. Dùng dấu phẩy để ngăn cách nhiều mục.', ...need }), f('title', 'text', 'Tiêu đề cửa sổ chứa')],
    hit: (t, x, was) => { const is = (y) => !!y && app(y, t.app) && has(y.title, t.title); return (t.device || '') === (x.device || '') && is(x) && !is(was); },
    values: (x) => ({ app: x.app, title: x.title }), gives: ['app', 'title'], sample: { app: 'Example', title: 'A window' },
  },
  {
    type: 'media', group: 'Máy tính này', label: 'Bắt đầu hoặc ngừng phát', family: 'media', events: ['media'],
    fields: [DEV('Máy tính này'), f('is', 'select', 'Khi', { def: 'starts', ...opts(['starts', 'Bắt đầu'], ['stops', 'Dừng']) }), f('app', 'text', 'Trong ứng dụng', { hint: 'Bỏ trống để khớp mọi mục' })],
    hit: (t, x, was) => (t.device || '') === (x.device || '') && app(t.is === 'stops' && was ? was : x, t.app) && (t.is === 'starts' ? x.playing && !(was && was.playing) : !x.playing && !!was && was.playing),
    values: (x) => ({ app: x.app, title: x.title, artist: x.artist }), gives: ['app', 'title', 'artist'], sample: { app: 'Music', title: 'A song', artist: 'Someone', playing: true },
  },
  simple('computer.locked', 'Máy tính này', 'Máy bị khóa', 'lock', { fields: [], hit: () => true, gives: [] }),
  simple('computer.unlocked', 'Máy tính này', 'Máy được mở khóa', 'lock', { fields: [], hit: () => true, gives: [] }),
  {
    type: 'computer.idle', group: 'Máy tính này', label: 'Máy không được sử dụng', family: 'idle', events: ['computer.idle'],
    fields: [f('minutes', 'number', 'Trong số phút', { min: 1, max: 720, def: 10 }), f('is', 'select', 'Khi', { def: 'idle', ...opts(['idle', 'Hết thời gian trên'], ['back', 'Bạn quay lại sau thời gian đó']) })],
    hit: (t, x) => (t.is === 'idle') === !!x.idle, values: () => ({}), gives: [], sample: { idle: true },
  },
  {
    type: 'computer.battery', group: 'Máy tính này', label: 'Pin máy tính', family: 'battery', events: ['computer.battery'], fields: BATTERY,
    hit: level, values: (x) => ({ battery: x.level }), gives: ['battery'], sample: { level: 15, charging: false },
  },
  {
    type: 'wifi', group: 'Máy tính này', label: 'Kết nối Wi-Fi thay đổi', family: 'wifi', events: ['wifi'],
    fields: [DEV('Máy tính này'), f('is', 'select', 'Khi', { def: 'joins', ...opts(['joins', 'Kết nối'], ['leaves', 'Ngắt kết nối']) }), f('network', 'text', 'Mạng', { hint: 'Nhập đúng tên mạng hoặc bỏ trống để khớp mọi mạng.' })],
    hit: (t, x, was) => {
      if ((t.device || '') !== (x.device || '')) return false;
      const on = (y) => !!y && !!y.ssid && (!t.network || low(y.ssid) === low(t.network));
      return t.is === 'joins' ? on(x) && !(was && was.ssid === x.ssid) : on(was) && was.ssid !== x.ssid;
    },
    values: (x) => ({ network: x.ssid }), gives: ['network'], sample: { ssid: 'Example Wi-Fi' },
  },
  {
    type: 'kvm', group: 'Máy tính này', label: 'Chuột và bàn phím đổi thiết bị', family: 'kvm', events: ['kvm'],
    fields: [f('is', 'select', 'Khi', { def: 'away', ...opts(['away', 'Chuyển sang thiết bị khác'], ['home', 'Quay về máy này']) }), { ...DEV(), show: { is: ['away'] } }],
    hit: (t, x, was) => (t.is === 'home' ? x.mode === 'home' && !!was && was.mode !== 'home' : x.mode !== 'home' && dev(t, x) && !(was && was.mode === x.mode && was.device === x.device)),
    values: () => ({}), gives: ['device'], sample: { mode: 'driving' },
  },
  {
    type: 'time', group: 'Thời gian', label: 'Vào một giờ trong ngày', family: 'time', events: [],
    fields: [f('at', 'time', 'Thời gian', { def: '09:00' }), f('days', 'days', 'Ngày', { hint: 'Bỏ trống để chạy mỗi ngày' }), f('late', 'select', 'Nếu lúc đó máy đang ngủ', { def: 'skip', ...opts(['skip', 'Bỏ qua'], ['run', 'Chạy khi máy thức']) })],
    values: () => ({}), gives: [], sample: {},
  },
  { type: 'every', group: 'Thời gian', label: 'Theo khoảng phút', family: 'time', events: [], fields: [f('minutes', 'number', 'Phút', { min: 1, max: 1440, def: 60 })], values: () => ({}), gives: [], sample: {} },
  { type: 'shortcut', group: 'Người dùng', label: 'Bấm phím tắt', family: 'shortcut', events: [], fields: [f('keys', 'keys', 'Phím tắt', need)], values: () => ({}), gives: [], sample: {} },
];

const IS = opts(['yes', 'Là'], ['no', 'Không phải']);
const CONDITIONS = [
  { type: 'time', label: 'Giờ trong ngày', fields: [f('from', 'time', 'Từ', { def: '09:00' }), f('to', 'time', 'Đến', { def: '17:00', hint: 'Có thể là sáng hôm sau' })] },
  { type: 'days', label: 'Ngày', fields: [f('days', 'days', 'Ngày', need)] },
  { type: 'from', label: 'Thiết bị kích hoạt', fields: [f('is', 'select', '', { def: 'yes', ...IS }), { ...DEV('Chọn'), ...need }] },
  { type: 'connected', label: 'Kết nối', fields: [DEV('Mọi thiết bị'), f('is', 'select', '', { def: 'yes', ...opts(['yes', 'Đã kết nối'], ['no', 'Chưa kết nối']) })] },
  {
    type: 'battery', label: 'Pin', fields: [DEV('Máy tính này'), f('is', 'select', '', { def: 'below', ...opts(['below', 'Dưới'], ['above', 'Trên'], ['charging', 'Đang sạc'], ['unplugged', 'Không sạc']) }),
      f('level', 'number', 'Phần trăm', { min: 1, max: 100, def: 20, show: { is: ['below', 'above'] } })],
  },
  { type: 'front', label: 'Ứng dụng ở phía trước', fields: [f('is', 'select', '', { def: 'yes', ...IS }), f('app', 'text', 'Ứng dụng', { hint: 'Nhập tên hoặc một phần tên. Dùng dấu phẩy để ngăn cách nhiều mục.', ...need })] },
  { type: 'network', label: 'Mạng Wi-Fi', fields: [f('is', 'select', '', { def: 'yes', ...IS }), f('network', 'text', 'Mạng', need)] },
  { type: 'locked', label: 'Máy tính này', fields: [f('is', 'select', '', { def: 'no', ...opts(['yes', 'Đang khóa'], ['no', 'Không khóa']) })] },
  {
    type: 'value', label: 'Giá trị hoặc biến', fields: [f('name', 'text', 'Tên', { hint: 'Ví dụ text, sender, choice hoặc tên biến của bạn', ...need }),
      f('is', 'select', '', { def: 'is', ...opts(['is', 'Là'], ['not', 'Không phải'], ['contains', 'Chứa'], ['lacks', 'Không chứa'], ['empty', 'Trống'], ['some', 'Không trống'], ['less', 'Nhỏ hơn'], ['more', 'Lớn hơn']) }),
      f('to', 'text', 'Giá trị này', { fill: true, show: { is: ['is', 'not', 'contains', 'lacks', 'less', 'more'] } })],
  },
];

const PHONE = DEV(IT);
const STEPS = [
  { type: 'action', label: 'Hành động', fields: [] }, // {id, args}: one of the Deck's, or a phone's (ctx.actions.catalog)
  { type: 'notify', group: 'Thông báo và hỏi', label: 'Hiện thông báo trên máy này', fields: [f('title', 'text', 'Tiêu đề', { fill: true, def: 'Tự động hóa' }), f('text', 'lines', 'Văn bản', { fill: true })] },
  { type: 'ask', group: 'Thông báo và hỏi', label: 'Hỏi trước', fields: [f('title', 'text', 'Câu hỏi', { fill: true, def: 'Tiếp tục?' }), f('text', 'lines', 'Chi tiết', { fill: true })], hint: 'Chỉ tiếp tục khi bạn cho phép' },
  { type: 'choose', group: 'Thông báo và hỏi', label: 'Chọn từ danh sách', fields: [f('title', 'text', 'Câu hỏi', { fill: true, def: 'Chọn một mục' }), f('options', 'lines', 'Các lựa chọn', { hint: 'Mỗi dòng một mục', ...need })], hint: 'Mục bạn chọn được lưu trong {choice}' },
  { type: 'wait', group: 'Luồng', label: 'Chờ', fields: [f('seconds', 'number', 'Giây', { min: 0.1, max: 3600, def: 5 })] },
  { type: 'if', group: 'Luồng', label: 'Nếu', fields: [] }, // {match, if: [conditions], then: [steps], else: [steps]}
  { type: 'repeat', group: 'Luồng', label: 'Lặp lại', fields: [f('times', 'number', 'Số lần', { min: 1, max: 50, def: 2 })] }, // {steps}
  { type: 'run', group: 'Luồng', label: 'Chạy tự động hóa khác', fields: [f('automation', 'automation', 'Tự động hóa', need)] },
  { type: 'stop', group: 'Luồng', label: 'Dừng tại đây', fields: [] },
  {
    type: 'set', group: 'Giá trị', label: 'Đặt biến', fields: [f('name', 'text', 'Tên', { max: 30, hint: 'Dùng chữ cái và chữ số. Chèn biến bằng {name}.', ...need }), f('how', 'select', '', { def: 'set', ...opts(['set', 'Đặt thành'], ['add', 'Cộng số'], ['clear', 'Xóa biến']) }),
      f('value', 'lines', 'Giá trị', { fill: true, show: { how: ['set', 'add'] } })],
  },
  { type: 'copy', group: 'Giá trị', label: 'Sao chép văn bản', fields: [f('text', 'lines', 'Văn bản', { fill: true, ...need })] },
  { type: 'link', group: 'Mở và gửi', label: 'Mở liên kết', fields: [f('url', 'url', 'Địa chỉ', { hint: 'Có thể chèn giá trị sau dấu ?', ...need })], risk: 'Mở một địa chỉ' },
  {
    type: 'files', group: 'Mở và gửi', label: 'Gửi tệp', risk: 'Gửi tệp',
    fields: [DEV('Thiết bị kết nối đầu tiên'), f('what', 'select', 'Loại', { def: 'these', ...opts(['these', 'Các tệp này'], ['received', 'Các tệp vừa nhận']) }), f('paths', 'paths', 'Tệp', { show: { what: ['these'] }, ...need })],
  },
  { type: 'sms', group: 'Điện thoại', label: 'Gửi tin nhắn SMS', risk: 'Gửi tin nhắn', fields: [PHONE, f('to', 'text', 'Đến', { fill: true, hint: 'Một số điện thoại hoặc {number}', ...need }), f('text', 'lines', 'Văn bản', { fill: true, ...need })] },
  { type: 'reply', group: 'Điện thoại', label: 'Trả lời', risk: 'Gửi tin nhắn', fields: [f('text', 'lines', 'Văn bản', { fill: true, ...need })], hint: 'Trả lời tin nhắn hoặc thông báo đã kích hoạt' },
  { type: 'call', group: 'Điện thoại', label: 'Cuộc gọi', risk: 'Dùng điện thoại để gọi', fields: [PHONE, f('what', 'select', '', { def: 'hangup', ...opts(['hangup', 'Cúp máy hoặc từ chối'], ['answer', 'Trả lời'], ['dial', 'Gọi một số']) }), f('number', 'text', 'Số', { fill: true, show: { what: ['dial'] }, ...need })] },
  { type: 'phonemedia', group: 'Điện thoại', label: 'Nội dung đang phát trên điện thoại', fields: [PHONE, f('what', 'select', '', { def: 'pause', ...opts(['play', 'Phát'], ['pause', 'Tạm dừng'], ['next', 'Tiếp theo'], ['prev', 'Trước']) })] },
  {
    type: 'toggle', group: 'Điện thoại', label: 'Bật hoặc tắt cài đặt điện thoại', risk: 'Thay đổi cài đặt điện thoại', fields: [PHONE,
      f('name', 'select', 'Cài đặt', { def: 'wifi', ...opts(['wifi', 'Wi-Fi'], ['bluetooth', 'Bluetooth'], ['data', 'Dữ liệu di động'], ['hotspot', 'Điểm phát sóng'], ['rotate', 'Tự động xoay'], ['saver', 'Tiết kiệm pin']) }), f('on', 'bool', 'Bật', { def: true })],
  },
  { type: 'home', group: 'Liguni Link', label: 'Đưa chuột và bàn phím trở về đây', fields: [] },
  { type: 'setting', group: 'Liguni Link', label: 'Đổi cài đặt Liguni Link', risk: 'Thay đổi cài đặt Liguni Link', fields: [f('path', 'setting', 'Cài đặt', need)] }, // and value
  {
    type: 'web', group: 'Mở và gửi', label: 'Gửi yêu cầu tới địa chỉ web', risk: 'Kết nối tới một địa chỉ', hint: 'Phản hồi được lưu trong {answer}',
    fields: [f('url', 'url', 'Địa chỉ', { hint: 'Có thể chèn giá trị sau dấu ?', ...need }), f('method', 'select', 'Phương thức', { def: 'GET', ...opts(['GET', 'GET'], ['POST', 'POST']) }),
      f('send', 'select', 'Gửi', { def: 'none', show: { method: ['POST'] }, ...opts(['none', 'Không gửi gì'], ['values', 'Tất cả giá trị dưới dạng JSON'], ['text', 'Văn bản này']) }), f('body', 'lines', 'Văn bản', { fill: true, show: { method: ['POST'], send: ['text'] } })],
  },
];

const VALUES = {
  app: 'Ứng dụng', title: 'Tiêu đề', text: 'Văn bản', sender: 'Người gửi hoặc người gọi', number: 'Số', code: 'Mã đăng nhập trong văn bản', file: 'Tên tệp', files: 'Số tệp', battery: 'Pin', device: 'Thiết bị',
  network: 'Mạng', artist: 'Nghệ sĩ', time: 'Thời gian', date: 'Ngày', choice: 'Mục bạn đã chọn', answer: 'Phản hồi từ địa chỉ', count: 'Số thứ tự lượt lặp',
};

const map = (l) => new Map(l.map((x) => [x.type, x]));
module.exports = { TRIGGERS, CONDITIONS, STEPS, VALUES, T: map(TRIGGERS), C: map(CONDITIONS), S: map(STEPS), any, has, base };

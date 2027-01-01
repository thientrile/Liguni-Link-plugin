// Liguni Link plugins, Notchie. GPL-3.0, see LICENSE.
// What the Widget says and how it looks, as the person wants it, and some more of Notchie's settings. Kept in a file of its own (widget.json).
'use strict';

const fs = require('fs');
const os = require('os');

const o = (...l) => l.map(([value, label]) => ({ value, label }));
const LINES = o(['deviceName', 'Tên thiết bị'], ['deviceBattery', 'Pin thiết bị'], ['deviceState', 'Trạng thái kết nối'], ['event', 'Sự kiện tiếp theo'], ['eventTime', 'Giờ của sự kiện tiếp theo'], ['weekday', 'Thứ trong tuần'], ['date', 'Ngày'], ['time', 'Giờ'], ['battery', 'Pin máy tính này'], ['cpu', 'CPU'], ['memory', 'Bộ nhớ'], ['notifTitle', 'Thông báo mới nhất'], ['notifText', 'Nội dung thông báo'], ['files', 'Khay tệp'], ['text1', 'Văn bản tùy chỉnh 1'], ['text2', 'Văn bản tùy chỉnh 2'], ['none', 'Không có']);
// What each needs to be known for it.
const NEEDS = { deviceName: 'device', deviceBattery: 'device', deviceState: 'device', battery: 'battery', cpu: 'system', memory: 'system', notifTitle: 'notif', notifText: 'notif', files: 'shelf' };
const OPTIONS = [
  { key: 'wSong', type: 'bool', label: 'Hiện nội dung đang phát', default: true },
  { key: 'wShow', type: 'choice', label: 'Khi không phát nội dung', hint: 'Tự động ưu tiên sự kiện tiếp theo, rồi đến thiết bị đã kết nối và ngày hiện tại.', default: 'date', options: o(['auto', 'Tự động'], ['device', 'Thiết bị đã kết nối'], ['next', 'Sự kiện hoặc việc tiếp theo'], ['date', 'Ngày'], ['time', 'Giờ'], ['battery', 'Pin'], ['system', 'CPU và bộ nhớ'], ['notif', 'Thông báo mới nhất'], ['shelf', 'Khay tệp'], ['lines', 'Chọn từng dòng'], ['text', 'Văn bản tùy chỉnh'], ['turns', 'Luân phiên nhiều mục']) },
  { key: 'wDevice', type: 'text', label: 'Thiết bị', default: '', max: 200 },
  { key: 'wLine1', type: 'choice', label: 'Dòng thứ nhất', default: 'deviceName', options: LINES },
  { key: 'wLine2', type: 'choice', label: 'Dòng thứ hai', default: 'deviceBattery', options: LINES },
  { key: 'wGrow', type: 'choice', label: 'Cách mở rộng', hint: 'Mở tại chỗ giữ nguyên vị trí dưới con trỏ.', default: 'here', options: o(['here', 'Tại chỗ'], ['above', 'Cạnh thanh']) },
  { key: 'wPanel', type: 'choice', label: 'Bảng khi mở', default: 'taskbar', options: o(['taskbar', 'Theo thanh tác vụ'], ['acrylic', 'Acrylic'], ['mica', 'Mica'], ['solid', 'Đặc']) },
  { key: 'wBack', type: 'color', label: 'Màu bảng', default: '#232323', options: o(['#232323', 'Thanh tác vụ tối'], ['#f3f3f3', 'Thanh tác vụ sáng'], ['#000000', 'Đen'], ['#1c1c1e', 'Xám không gian'], ['#2b1738', 'Tím mận'], ['#0b2a3f', 'Xanh đại dương'], ['#17324d', 'Xanh hải quân'], ['#3b2a6b', 'Tím'], ['#12372a', 'Xanh lá đậm']) },
  { key: 'tone', type: 'choice', label: 'Sáng hoặc tối', hint: 'Tự động theo hệ thống', default: 'auto', options: o(['auto', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']) },
  { key: 'veil', type: 'number', label: 'Độ nhuộm màu', hint: 'Giảm để nhìn rõ hơn nội dung phía sau.', default: 45, min: 0, max: 100 },
  { key: 'glassTint', type: 'color', label: 'Màu kính', default: '#24283a', options: o(['#24283a', 'Xóa'], ['#0091ff', 'Xanh dương'], ['#6d7cff', 'Chàm'], ['#db34f2', 'Tím'], ['#ff375f', 'Hồng'], ['#ff4245', 'Đỏ'], ['#ff9230', 'Cam'], ['#ffd600', 'Vàng'], ['#30d158', 'Xanh lá'], ['#00dac3', 'Xanh bạc hà'], ['#3cd3fe', 'Xanh lơ']) },
  { key: 'wTurn', type: 'number', label: 'Thời lượng mỗi mục', default: 15, min: 5, max: 60 },
  { key: 'wTitle', type: 'text', label: 'Dòng thứ nhất', default: 'Liguni Link', max: 60 },
  { key: 'wText', type: 'text', label: 'Dòng thứ hai', default: '', max: 80 },
  { key: 'wLines', type: 'choice', label: 'Văn bản', default: 'two', options: o(['two', 'Hai dòng'], ['one', 'Một dòng'], ['icon', 'Chỉ biểu tượng']) },
  { key: 'wIcon', type: 'choice', label: 'Biểu tượng', hint: 'Tự động chọn ảnh bìa hoặc biểu tượng của nội dung hiển thị.', default: 'auto', options: o(['auto', 'Tự động'], ['notchie', 'Notchie'], ['symbol', 'Ký hiệu'], ['none', 'Không có']) },
  { key: 'wFont', type: 'number', label: 'Cỡ chữ', default: 12, min: 10, max: 16 },
  { key: 'wMost', type: 'number', label: 'Chiều rộng văn bản tối đa', default: 150, min: 60, max: 360 },
  { key: 'wPlate', type: 'choice', label: 'Nền khi thu gọn', default: 'auto', options: o(['auto', 'Theo hệ thống'], ['always', 'Luôn hiển thị'], ['solid', 'Đặc'], ['none', 'Không có']) },
  { key: 'wRound', type: 'choice', label: 'Góc', default: 'auto', options: o(['auto', 'Theo hệ thống'], ['square', 'Vuông'], ['soft', 'Bo góc'], ['round', 'Bo tròn']) },
  { key: 'wKeys', type: 'choice', label: 'Nút phát nội dung', hint: 'Nút bài trước, phát hoặc tạm dừng và bài tiếp theo ở cạnh tên bài.', default: 'auto', options: o(['auto', 'Theo hệ thống'], ['on', 'Hiện'], ['off', 'Ẩn']) },
  { key: 'wTap', type: 'choice', label: 'Trang mở khi nhấp', hint: 'Tự động mở trang tương ứng với nội dung đang hiển thị.', default: 'auto', options: o(['auto', 'Tự động'], ['card', 'Thẻ nhỏ'], ['menu', 'Menu'], ['music', 'Nhạc'], ['devices', 'Thiết bị'], ['today', 'Hôm nay'], ['notifs', 'Thông báo'], ['shelf', 'Khay tệp']) },
  { key: 'glass', type: 'number', label: 'Kính lỏng', hint: 'Từ trong suốt tới nhuộm màu', default: 40, min: 0, max: 100 },
  // Not of the Widget: more than the 80 Liguni Link keeps for a plugin
  { key: 'level', type: 'number', label: 'Mức hiệu ứng kính', hint: 'Phạm vi màu đen trước khi chuyển sang kính trong', default: 50, min: 0, max: 100 },
  { key: 'shut', type: 'choice', label: 'Khi thu gọn', hint: 'Áp dụng với kính lỏng và kính động', default: 'black', options: o(['black', 'Đen'], ['glass', 'Kính'], ['colour', 'Màu']) },
  { key: 'shutColour', type: 'color', label: 'Màu khi thu gọn', default: '#1c1c1e', options: o(['#1c1c1e', 'Xám không gian'], ['#000000', 'Đen'], ['#ffffff', 'Trắng'], ['#2b1738', 'Tím mận'], ['#0b2a3f', 'Xanh đại dương']) },
  { key: 'still', type: 'bool', label: 'Tắt mọi hiệu ứng động', hint: 'Hình dạng, khuôn mặt và sóng âm đều đứng yên.', default: false },
  { key: 'high', type: 'choice', label: 'Chiều cao menu', hint: 'Khóa để mọi trang có cùng chiều cao.', default: 'page', options: o(['page', 'Theo nội dung từng trang'], ['lock', 'Đã khóa']) },
  { key: 'trayHigh', type: 'number', label: 'Chiều cao cố định', default: 258, min: 214, max: 460 },
  { key: 'show', type: 'choice', label: 'Hiện Notchie', hint: 'Hiện khi phát nhạc, hẹn giờ, chuyển tệp, có cuộc gọi hoặc thông báo. Lúc rảnh, Notchie ẩn ở cạnh màn hình.', default: 'always', options: o(['always', 'Luôn luôn'], ['live', 'Chỉ khi có hoạt động']) },
  { key: 'lyricsLook', type: 'choice', label: 'Lời bài hát trong menu', default: 'beside', options: o(['beside', 'Cạnh bài hát'], ['under', 'Bên dưới bài hát']) },
  { key: 'restLyrics', type: 'bool', label: 'Lời bài hát khi thu gọn', hint: 'Hiện câu hát đang phát cạnh ảnh bìa', default: true },
  { key: 'notchLine', type: 'bool', label: 'Lời bài hát bên dưới tai thỏ tích hợp', hint: 'Dải ngay bên dưới, rộng bằng Notchie', default: true },
  { key: 'lineWide', type: 'number', label: 'Chiều rộng khi hiện lời bài hát', default: 280, min: 160, max: 520 },
  { key: 'glow', type: 'bool', label: 'Quầng sáng', hint: 'Quầng sáng quanh ảnh bìa và sau lời bài hát, theo màu ảnh bìa.', default: true },
  { key: 'tabHome', type: 'bool', label: 'Trang chủ', hint: 'Trang riêng tập hợp lịch sắp tới, ReZume, thông báo mới nhất, nội dung đang phát và thiết bị đã kết nối', default: false },
  { key: 'cardNews', type: 'bool', label: 'Thông báo trên thẻ nhỏ', hint: 'Khi mở, thẻ hiện thông báo chưa đọc cạnh giờ.', default: true },
  { key: 'cardLive', type: 'bool', label: 'Hoạt động đang diễn ra trên thẻ nhỏ', hint: 'Hiện bộ hẹn giờ, chuyển tệp, ReZume và thiết bị vừa kết nối. Cuộn để đổi trang.', default: true },
  { key: 'cardShelf', type: 'bool', label: 'Khay tệp trên thẻ nhỏ', hint: 'Khi có tệp trong khay', default: true },
  { key: 'hello', type: 'bool', label: 'Lời chào', hint: 'Hiện lời chào ngắn theo buổi khi không có hoạt động.', default: true },
  { key: 'pending', type: 'bool', label: 'Biểu tượng thông báo chưa xem', hint: 'Biểu tượng hiện trên Notchie thu gọn đến khi bạn xem. Mở Notchie để mở thông báo.', default: true },
  { key: 'popReply', type: 'bool', label: 'Trả lời trong thông báo nổi', hint: 'Hiện ô nhập cho tin nhắn hỗ trợ trả lời.', default: true },
  { key: 'sharedNotes', type: 'bool', label: 'Dùng Sổ tay dùng chung', hint: 'Trang Ghi chú hiển thị các ghi chú đồng bộ từ tiện ích đó trên mọi máy tính của bạn.', default: true },
];
const DEF = new Map(OPTIONS.map((x) => [x.key, x]));
// The value as it may be, or undefined.
function good(key, v) {
  const d = DEF.get(key);
  if (!d) return undefined;
  if (d.type === 'bool') return typeof v === 'boolean' ? v : undefined;
  if (d.type === 'number') return Number.isFinite(v) ? Math.min(d.max, Math.max(d.min, v)) : undefined;
  if (d.type === 'color') return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
  if (d.type === 'choice') return d.options.some((x) => x.value === v) ? v : undefined;
  return typeof v === 'string' ? v.slice(0, d.max) : undefined;
}
class Options {
  constructor(file) {
    this.file = file;
    this.now = Object.fromEntries(OPTIONS.map((x) => [x.key, x.default]));
    let had = {};
    try { had = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (_) { /* none yet */ }
    for (const k of DEF.keys()) { const v = good(k, had[k]); if (v !== undefined) this.now[k] = v; }
  }
  set(key, v) {
    const x = good(key, v);
    if (x === undefined || x === this.now[key]) return false;
    this.now[key] = x;
    fs.writeFileSync(this.file, JSON.stringify(Object.fromEntries(Object.entries(this.now).filter(([k, y]) => y !== DEF.get(k).default))));
    return true;
  }
}

// How busy the processor was since the last time it was asked, 0–100, and how full the memory is.
let last = null;
function load() {
  let idle = 0, all = 0;
  for (const c of os.cpus()) { idle += c.times.idle; for (const t of Object.values(c.times)) all += t; }
  const was = last; last = { idle, all };
  return { cpu: was && all > was.all ? Math.round(100 - (idle - was.idle) / (all - was.all) * 100) : null, memory: Math.round(100 - os.freemem() / os.totalmem() * 100) };
}

module.exports = { NEEDS, OPTIONS, DEF, Options, load };

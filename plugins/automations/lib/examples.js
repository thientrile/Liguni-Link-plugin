// Liguni Link plugins. GPL-3.0, see LICENSE.
// The ready-made ones. Added switched off, to be changed first where something of yours is missing.
'use strict';

const act = (id, args = {}) => ({ type: 'action', id, args });

module.exports = [
  { about: 'Khi điện thoại không còn ở gần', name: 'Khóa máy khi tôi rời đi', when: [{ type: 'device.away' }], if: [{ type: 'locked', is: 'no' }], do: [act('sys.lock')] },
  { about: 'Tắt tiếng máy tính khi điện thoại đổ chuông hoặc đang gọi', name: 'Tắt tiếng khi có cuộc gọi', when: [{ type: 'call.ringing' }, { type: 'call.started' }], do: [act('volume.mute')] },
  { about: 'Bật tiếng máy tính sau khi cuộc gọi kết thúc', name: 'Bật lại tiếng sau cuộc gọi', when: [{ type: 'call.ended' }], do: [act('volume.unmute')] },
  {
    about: 'Hỏi bạn rồi gửi tin nhắn cho người gọi', name: 'Trả lời cuộc gọi nhỡ', when: [{ type: 'call.ended', missed: 'missed' }], if: [{ type: 'value', name: 'number', is: 'some' }],
    do: [{ type: 'ask', title: 'Gửi tin nhắn cho {sender}?', text: 'Sorry, I can’t talk now. I’ll call you back.' }, { type: 'sms', to: '{number}', text: 'Sorry, I can’t talk now. I’ll call you back.' }],
  },
  {
    about: 'Lấy mã từ SMS để dán ngay', name: 'Sao chép mã đăng nhập', when: [{ type: 'sms', text: 'code' }], if: [{ type: 'value', name: 'code', is: 'some' }],
    do: [{ type: 'copy', text: '{code}' }, { type: 'notify', title: 'Đã sao chép mã', text: '{code} từ {sender}' }],
  },
  { about: 'Nhắc bạn trước khi hết pin', name: 'Pin điện thoại yếu', when: [{ type: 'battery', is: 'below', level: 20 }], do: [{ type: 'notify', title: 'Pin của {device} còn {battery}%', text: 'Đến lúc sạc' }] },
  { about: 'Giúp bảo vệ pin máy tính xách tay', name: 'Rút sạc máy tính xách tay', when: [{ type: 'computer.battery', is: 'above', level: 80 }], if: [{ type: 'battery', is: 'charging' }], do: [{ type: 'notify', title: 'Pin đã đạt {battery}%', text: 'Bạn có thể rút sạc' }] },
  { about: 'Bật Không làm phiền trên điện thoại khi ứng dụng họp ở phía trước', name: 'Bắt đầu cuộc họp', when: [{ type: 'app.front', app: 'zoom, teams' }], do: [act('phone.dnd', { on: true })] },
  { about: 'Tắt âm thanh khi kết nối mạng Wi-Fi. Hãy nhập tên mạng trước.', name: 'Khi đến chỗ làm', when: [{ type: 'wifi', is: 'joins', network: 'Name of the network' }], do: [act('volume.mute'), act('phone.dnd', { on: true })] },
  { about: 'Mỗi giờ trong ngày làm việc, khi bạn đang dùng máy', name: 'Nghỉ giải lao', when: [{ type: 'every', minutes: 60 }], match: 'all', if: [{ type: 'days', days: [1, 2, 3, 4, 5] }, { type: 'time', from: '09:00', to: '18:00' }, { type: 'locked', is: 'no' }], do: [{ type: 'notify', title: 'Nghỉ giải lao', text: 'Bây giờ là {time}' }] },
  { about: 'Chuyển tiếp tệp đến thiết bị khác. Hãy chọn thiết bị trước.', name: 'Chuyển tiếp tệp', when: [{ type: 'file.received', types: 'pdf' }], do: [{ type: 'files', device: '?', what: 'received' }, { type: 'notify', title: 'Đã chuyển tiếp', text: '{file}' }] },
  {
    about: 'Phím tắt để chọn việc cần làm', name: 'Làm gì tiếp?', when: [{ type: 'shortcut', keys: '' }],
    do: [{ type: 'choose', title: 'Làm gì tiếp?', options: 'Focus\nA break\nDone for today' },
      { type: 'if', if: [{ type: 'value', name: 'choice', is: 'is', to: 'Focus' }], then: [act('volume.mute'), act('phone.dnd', { on: true })], else: [] },
      { type: 'if', if: [{ type: 'value', name: 'choice', is: 'is', to: 'A break' }], then: [act('volume.unmute'), act('phone.dnd', { on: false })], else: [] },
      { type: 'if', if: [{ type: 'value', name: 'choice', is: 'is', to: 'Done for today' }], then: [act('phone.dnd', { on: false }), act('sys.lock')], else: [] }],
  },
];

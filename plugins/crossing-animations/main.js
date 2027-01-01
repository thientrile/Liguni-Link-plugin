// Liguni Link plugins, Crossing animations. GPL-3.0, see LICENSE.
// Gives Liguni Link the frames of the picked style (styles.js) once; Liguni Link draws them itself at each crossing. No
// timers, no windows, nothing between crossings.
'use strict';

const { make, picture, STYLES } = require('./styles.js');

exports.activate = (ctx) => {
  let last = '';
  const apply = () => {
    const s = ctx.settings(), key = [s.style, s.colour, s.second, s.size, s.speed].join();
    if (key === last) return;
    ctx.crossing.set(make(s)); // null for Liguni Link's own
    last = key;
    ctx.ui.refresh();
  };
  // Every animation as a picture, in the colours picked: made when the card is looked at and those changed.
  let drawn = '', list = [];
  const pictures = (s) => {
    const key = [s.colour, s.second].join();
    if (key !== drawn) { list = [['none', 'Mặc định của Liguni Link'], ...Object.entries(STYLES).map(([id, x]) => [id, x.name])].map(([value, label]) => ({ value, label, image: picture(value, s) })); drawn = key; }
    return list;
  };
  const rows = () => {
    const why = ctx.crossing.why(), s = ctx.settings(), own = s.style === 'none';
    return {
      note: why ? { kind: 'warn', text: why } : null,
      rows: [
        { label: 'Hiệu ứng', hint: 'Chỉ áp dụng cho máy tính này', pick: { op: 'style', value: s.style, options: pictures(s) } },
        { setting: 'colour' }, { setting: 'second' }, { setting: 'size' }, { setting: 'speed' },
        ...(own || why ? [] : [{ label: 'Xem trước', hint: 'Tại mép màn hình gần con trỏ nhất', buttons: [{ label: 'Rời máy', op: 'leaving' }, { label: 'Đến máy', op: 'arriving' }] }]),
      ],
    };
  };
  ctx.handle('style', ({ value }) => ctx.save({ style: value }));
  ctx.handle('leaving', () => ctx.crossing.preview());
  ctx.handle('arriving', () => ctx.crossing.preview({ arriving: true }));
  ctx.ui.card('style', rows);
  ctx.onSettings(apply);
  apply();
};

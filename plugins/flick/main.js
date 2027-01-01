// Liguni Link plugins, Flick. GPL-3.0, see LICENSE.
// Tells Liguni Link which page draws the files (scene.html) and how: the page runs only while files move. No timers, no
// windows, nothing between two flicks.
'use strict';

const fs = require('fs');
const path = require('path');

// The light each has at the edge: Liguni Link draws it under the scene, and bends the screen there.
const LIGHT = { surprise: '#cfe0ff', ufo: '#2bff77', rocket: '#ff2a20', hole: '#ff9b3d', portal: '#ff7a1f', comet: '#4db8ff', plane: '#a9d2ff', wave: '#29b4f0', storm: '#a98bff', bubble: '#4fc3ff' };

exports.activate = (ctx) => {
  let last = '', lastDrag = '';
  const apply = () => {
    const { style, drag = 'none', colour, size, speed, much } = ctx.settings(), look = [colour, size, speed, much].join();
    const scene = (name) => (name === 'none' ? null : { html: 'scene.html', data: { style: name, colour, size, speed, much }, ...(LIGHT[name] ? { light: colour === 'own' ? LIGHT[name] : colour } : {}) }); // null: Liguni Link's own
    const key = style + look, dragKey = drag + look;
    if (key === last && dragKey === lastDrag) return;
    if (key !== last) ctx.flick.set(scene(style));
    if (dragKey !== lastDrag) ctx.flick.setDrag(scene(drag));
    last = key;
    lastDrag = dragKey;
    ctx.ui.refresh();
  };
  const lists = {}; // the pictures, read when the card is first looked at; the drags' have a folder of their own
  const pictures = (of = '') => (lists[of] ||= require('./twindesk-plugin.json').settings[0].options.map(({ value, label }) => {
    let image = '';
    try { image = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'pictures', of, value + '.png'), 'base64'); } catch (_) { /* by its name */ }
    return { value, label, image };
  }));
  const rows = () => {
    const why = ctx.flick.why(), s = ctx.settings(), own = s.style === 'none' && (s.drag || 'none') === 'none';
    return {
      note: why ? { kind: 'warn', text: why } : null,
      rows: [
        { label: 'Hiệu ứng', hint: 'Áp dụng cho máy tính này và các điện thoại đang kết nối', pick: { op: 'style', value: s.style, options: pictures() } },
        { label: 'Khi kéo tệp', hint: 'Áp dụng khi kéo tệp qua mép màn hình', pick: { op: 'drag', value: s.drag || 'none', options: pictures('drag') } },
        ...(own ? [] : [{ setting: 'colour' }, { setting: 'size' }, { setting: 'speed' }, { setting: 'much' }]),
        ...(why ? [] : [{ label: 'Xem trước', hint: 'Tại mép màn hình gần con trỏ nhất', buttons: [{ label: 'Gửi tệp', op: 'sending' }, { label: 'Nhận tệp', op: 'receiving' }, { label: 'Kéo tệp', op: 'dragging' }] }]),
      ],
    };
  };
  ctx.handle('style', ({ value }) => ctx.save({ style: value }));
  ctx.handle('sending', () => ctx.flick.preview({ leaving: true }));
  ctx.handle('drag', ({ value }) => ctx.save({ drag: value }));
  ctx.handle('dragging', () => ctx.flick.preview({ drag: true }));
  ctx.handle('receiving', () => ctx.flick.preview());
  ctx.ui.card('style', rows);
  ctx.onSettings(apply);
  apply();
};

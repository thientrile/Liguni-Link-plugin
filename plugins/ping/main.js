// Liguni Link plugins. GPL-3.0, see LICENSE. By icariantk (TwinDesk #497).
// Ping, the example plugin: asks the same plugin on each connected computer to answer, times the round trip, and
// shows it on its page.
'use strict';

exports.activate = (ctx) => {
  const last = new Map(); // device id -> {ms, at, error}
  let stopTimer = null;

  // The other side: answer at once.
  ctx.peer.on('ping', (d) => ({ at: d && d.at, pong: Date.now() }));

  async function pingAll() {
    const devices = ctx.peer.devices().filter((d) => d.has);
    await Promise.all(devices.map(async (d) => {
      const was = last.get(d.id);
      const t0 = Date.now();
      try {
        await ctx.peer.ask(d.id, 'ping', { at: t0 }, 5000);
        last.set(d.id, { ms: Date.now() - t0, at: Date.now(), error: '' });
      } catch (e) {
        last.set(d.id, { ms: null, at: Date.now(), error: e.message });
        if (ctx.notify && ctx.settings().alert && was && !was.error) ctx.notify('Ping', `${d.name || d.id} đã ngừng phản hồi`);
      }
    }));
    ctx.refresh();
    return ctx.peer.devices().map((d) => ({ id: d.id, name: d.name, has: d.has, ...(d.has ? last.get(d.id) : {}) })); // what an old answer said isn't news
  }

  const schedule = (s) => {
    if (stopTimer) stopTimer();
    stopTimer = s.every > 0 ? ctx.every(s.every * 1000, pingAll) : null;
  };
  schedule(ctx.settings());
  ctx.onSettings(schedule);
  ctx.peer.onChange(() => ctx.refresh());

  ctx.handle('now', pingAll); // the page's button

  const draw = () => {
    const devices = ctx.peer.devices();
    return [
      {
        title: 'Thiết bị',
        note: devices.length ? null : { kind: 'info', text: 'Chưa có thiết bị nào kết nối.' },
        rows: devices.map((d) => {
          const r = last.get(d.id);
          const text = !d.has ? 'Thiết bị này chưa bật Ping' : !r ? '—' : r.error ? 'Không nhận được phản hồi' : `${r.ms} ms`;
          return { label: d.name || d.id, hint: d.os, value: text, kind: !d.has ? '' : r && r.error ? 'bad' : r ? 'good' : '' };
        }),
      },
      { rows: [{ label: 'Ping tất cả thiết bị đang kết nối', button: { label: 'Ping ngay', op: 'now', primary: true } }, { setting: 'every' }, { setting: 'alert' }] },
    ];
  };
  ctx.ui.page('main', draw); // its place in the sidebar
  ctx.page(draw);
};

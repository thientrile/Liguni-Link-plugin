// Liguni Link plugins, Command palette. GPL-3.0, see LICENSE.
// Restart, shut down, sign out and hibernate, by the system's own program for it and nothing else: a fixed path and
// fixed words, no shell. None is forced, so an app with unsaved work can still stop it. The palette always asks first.
//   of(os, env) → [{id, t, k, title, run()}]      Lock, Sleep and Displays off are the Deck's (sources.js)
'use strict';

const cp = require('child_process');
const path = require('path');

const start = (file, args) => new Promise((done, fail) => {
  cp.execFile(file, args, { timeout: 20000, windowsHide: true }, (e, _out, err) => (e ? fail(new Error(String(err || '').trim().split('\n')[0].slice(0, 200) || 'Máy tính không thực hiện được thao tác')) : done()));
});

function of(os, env = process.env) {
  const win = path.win32.join(env.SystemRoot || 'C:\\Windows', 'System32', 'shutdown.exe');
  const mac = (what) => ['/usr/bin/osascript', ['-e', `tell application "System Events" to ${what}`]];
  const linux = (what) => ['systemctl', [what]];
  const list = [
    ['restart', 'Khởi động lại', 'restart reboot', 'Khởi động lại máy tính này?', { win: [win, ['/r', '/t', '0']], mac: mac('restart'), linux: linux('reboot') }],
    ['shutdown', 'Tắt máy', 'shutdown power off turn off', 'Tắt máy tính này?', { win: [win, ['/s', '/t', '0']], mac: mac('shut down'), linux: linux('poweroff') }],
    ['signout', 'Đăng xuất', 'log out logout logoff', 'Đăng xuất khỏi máy tính này?', { win: [win, ['/l']], mac: mac('log out') }],
    ['hibernate', 'Ngủ đông', 'sleep suspend', 'Cho máy tính này ngủ đông?', { win: [win, ['/h']], linux: linux('hibernate') }],
  ];
  return list.filter((x) => x[4][os]).map(([id, t, k, title, how]) => ({ id, t, k, title, run: () => start(...how[os]) }));
}

module.exports = { of };

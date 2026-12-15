// Tiny WebAudio synth: no files, no network. M toggles mute.
'use strict';
let AC = null, muted = false;
function beep(freq, dur, type, vol, slide){
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || .12, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* audio is optional */ }
}
const sfx = {
  find: streak => { beep(620 + streak * 90, .18, 'triangle', .16, 980 + streak * 90); },
  wrong: () => beep(220, .28, 'sawtooth', .10, 130),
  mit: () => { beep(880, .12, 'square', .07); setTimeout(() => beep(660, .16, 'square', .07), 120); },
  bank: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .22, 'triangle', .14), i * 90)),
  tool: () => beep(440, .14, 'sine', .12, 660),
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, .3, 'triangle', .15), i * 130)),
};

// Music and sound effects. Everything here is made for this page: music.mp3 (journey), boss.mp3 (fight),
// and effects that are built live. fx(ctx, out) is separate from the player so it can be tested on its own.
const makeFx = (A, out) => {
  const len = A.sampleRate * 2, buf = A.createBuffer(1, len, A.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const env = (t, g, at, dur) => { const a = A.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + dur); return a };
  const tone = (f0, f1, dur, g, { type = 'sine', at = 0, atk = .006, lp = 0, vib = 0, rate = 7 } = {}) => {
    const t = A.currentTime + at, o = A.createOscillator(), e = env(t, g, atk, dur); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + dur);
    if (vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = rate; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur) }
    let n = o; if (lp) { const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 2; n = o.connect(f) }
    n.connect(e).connect(out); o.start(t); o.stop(t + dur + .03) };
  const noise = (type, f0, f1, dur, g, { at = 0, atk = .003, q = .8 } = {}) => {
    const t = A.currentTime + at, s = A.createBufferSource(), f = A.createBiquadFilter(), e = env(t, g, atk, dur); s.buffer = buf; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    s.connect(f).connect(e).connect(out); s.start(t, Math.random()); s.stop(t + dur + .03) };
  const hz = m => 440 * 2 ** ((m - 69) / 12), bell = (m, g, at = 0, dur = 1.5) => { tone(hz(m), hz(m), dur, g, { at }); tone(hz(m) * 2.76, hz(m) * 2.76, dur * .35, g * .3, { at }) };
  const brass = (m, dur, g, at = 0) => { tone(hz(m), hz(m), dur, g, { type: 'sawtooth', at, atk: .03, lp: 1900 }); tone(hz(m) * 1.004, hz(m) * 1.004, dur, g * .7, { type: 'sawtooth', at, atk: .03, lp: 1500 }) };
  const pent = [0, 2, 4, 7, 9], up = n => 60 + pent[n % 5] + 12 * (n / 5 | 0);
  // the boss's voice climbs as it shrinks
  const voice = (sz, dur, g, drop = .55) => { const f = 150 / Math.max(.2, sz) ** .95; tone(f * 1.25, f * drop, dur, g, { type: 'sawtooth', lp: f * 5, vib: f * .1, rate: 24, atk: .015 }); tone(f * 1.9, f * drop * 1.5, dur * .8, g * .5, { type: 'triangle', vib: f * .15, rate: 24 }) };
  return {
    chime(k = 0) { [74, 78, 81, 86].forEach((m, i) => bell(m + [0, 0, 0, 0, 0, 0, 0][k % 7], .09, i * .09)) },
    pat() { tone(620, 1180, .11, .16); tone(900, 700, .13, .12, { at: .1 }) },
    go() { [69, 74, 78, 81, 86].forEach((m, i) => bell(m, .1, i * .07)) },
    heart() { [50, 57, 62, 66, 69, 74, 78, 81, 86, 90].forEach((m, i) => bell(m, .08, i * .13, 2.2)) },
    stamp() { tone(170, 55, .14, .6); noise('lowpass', 1800, 300, .09, .35); bell(86, .07, .09, .8); bell(93, .06, .17, .9) },
    ribbon() { noise('bandpass', 700, 4800, .45, .3, { atk: .12, q: 1.4 }); [74, 79, 83, 86, 91].forEach((m, i) => bell(m, .07, i * .05, .8)) },
    tear() { const d = .09 + Math.random() * .1; noise('bandpass', 2600 + Math.random() * 1800, 1300, d, .55, { q: .7 }); for (let i = 0; i < 5; i++) noise('highpass', 3200, 5200, .014, .3, { at: Math.random() * d }) },
    sleigh(n = 6) { for (let i = 0; i < n; i++) for (const f of [4200, 5130, 6270, 7400]) tone(f, f * .99, .16, .03, { at: i * .16 }) },
    lid() { tone(180, 620, .16, .5); noise('lowpass', 2400, 400, .14, .4); [60, 64, 67, 72, 76, 79, 84, 88, 91, 96].forEach((m, i) => bell(m, .09, .1 + i * .06, 2)); [48, 60, 64, 67, 72].forEach(m => brass(m, 1.5, .07, .25)); this.sleigh(9) },
    roar() {
      noise('lowpass', 420, 45, 2.4, 1, { atk: .05 });                                                     // thunder
      tone(112, 44, 1.5, .5, { type: 'sawtooth', lp: 760, vib: 17, rate: 27, atk: .12 }); tone(84, 36, 1.6, .5, { type: 'sawtooth', lp: 520, vib: 12, rate: 21, atk: .12 });
      noise('bandpass', 620, 190, 1.4, .8, { atk: .14, q: 2.5 }) },
    shoot() { noise('bandpass', 600, 3200, .16, .2, { atk: .05, q: 1.6 }); tone(420, 980, .13, .07) },
    hit(n, sz) {
      tone(230, 42, .2, .85); noise('lowpass', 4600, 350, .1, .6); noise('highpass', 3500, 5200, .035, .25);  // punch, slap, crack
      bell(up(n % 14), .12, .015, .45); if (n % 3 === 1) voice(sz, .2, .2) },
    big(k, sz) {
      tone(150, 24, .95, 1.1); noise('lowpass', 7000, 90, 1, .9); noise('highpass', 4200, 7500, 1.3, .16);    // explosion and cymbal
      [48, 55, 60, 64].forEach(m => brass(m + [0, 2, 5, 7][k - 1], .7, .11, .03)); [72, 76, 79, 84].forEach((m, i) => bell(m + [0, 2, 5, 7][k - 1], .1, .08 + i * .06, .9)); voice(sz, .5, .3, .4) },
    fall() { tone(340, 1900, 1.5, .16, { vib: 60, rate: 11, atk: .1 }); for (let i = 0, t = 0; t < 1.45; i++) { tone(500 + i * 45, 300 + i * 45, .06, .16, { type: 'triangle', at: t }); t += .16 * .9 ** i + .025 } },
    win() {
      tone(130, 20, 1.7, 1.2); noise('lowpass', 9000, 60, 2.2, 1.1); noise('highpass', 3800, 8000, 2.2, .2);
      [[62, 0], [66, .15], [69, .3]].forEach(([m, t]) => brass(m, .2, .2, .35 + t)); [50, 62, 66, 69, 74].forEach(m => brass(m, 1.7, .12, .8));  // ta-ta-ta-taaa
      [74, 78, 81, 86, 90, 93, 98].forEach((m, i) => bell(m, .09, .85 + i * .08, 1.6)) },
    firework() { tone(520, 1500, .16, .06); noise('lowpass', 2600, 160, .5, .5, { at: .15 }); for (let i = 0; i < 13; i++) noise('highpass', 5200, 7200, .03, .2 * Math.random() + .04, { at: .24 + Math.random() * .75 }) },
  };
};
const snd = (() => {
  let A, master, bus, fxs, on = false, asked = false, want = 'love', from = 0, cur = null; const raw = {}, dec = {};
  const files = { love: ['music.mp3', 83.478261], boss: ['boss.mp3', 25.263158], xmas: ['xmas.mp3', 54] };
  const get = n => raw[n] = raw[n] || fetch(files[n][0]).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer() }).catch(() => { raw[n] = null });
  const decode = n => dec[n] = dec[n] || Promise.resolve(get(n)).then(b => b && new Promise((y, x) => A.decodeAudioData(b.slice(0), y, x))).catch(() => { dec[n] = null });
  const init = () => {
    if (!A) try {
      try { navigator.audioSession.type = 'playback' } catch {}
      A = new (window.AudioContext || window.webkitAudioContext)(); master = A.createGain(); master.gain.value = .0001; const c = A.createDynamicsCompressor(); c.threshold.value = -13; c.ratio.value = 5; c.attack.value = .004; c.release.value = .2;
      bus = A.createGain(); const f = A.createGain(); f.gain.value = .55; bus.connect(master); f.connect(master); const w=A.createWaveShaper(),k=new Float32Array(1025);for(let i=0;i<1025;i++)k[i]=Math.tanh((i/512-1)*1.25)*.93;w.curve=k;/* soft ceiling: loud hits never crackle */master.connect(c).connect(w).connect(A.destination); fxs = makeFx(A, f) } catch { return false }
    if (A.state !== 'running') A.resume().catch(() => {}); return true };
  const vol = { love: .34, boss: .27, xmas: .34 };
  // equal-power crossfade, so there is no dip between the two pieces
  const ramp = (g, a, b, s) => { const n = 40, c = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i / (n - 1); c[i] = b > a ? a + (b - a) * Math.sin(k * Math.PI / 2) : b + (a - b) * Math.cos(k * Math.PI / 2) } try { g.gain.cancelScheduledValues(A.currentTime); g.gain.setValueCurveAtTime(c, A.currentTime + .01, s) } catch { g.gain.value = b } };
  const swap = async fade => {
    if (!on || !A || (cur && cur.n === want)) return; const n = want, b = await decode(n); if (!b || want !== n || !on || (cur && cur.n === n)) return;
    const old = cur, s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + files[n][1]; g.gain.value = 0; s.connect(g).connect(bus); s.start(0, from); cur = { n, s, g };
    ramp(g, 0, vol[n], fade); if (old) { ramp(old.g, old.g.gain.value, 0, fade); old.s.stop(A.currentTime + fade + .1) } if (n === 'love') decode('boss') };
  const api = {
    get on() { return on }, get state() { return { on, want, playing: cur && cur.n, ctx: A && A.state } },
    set(v) { asked = true; if (v && !init()) return; on = v; const t = A.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(v ? 1 : .0001, t, v ? .25 : .08); document.dispatchEvent(new CustomEvent('snd', { detail: v })); if (v) swap(1.6) },
    first() { if (!asked) api.set(true); else if (on) init() },
    to(n, fade = 2.4, at = 0) { if (want !== n) { want = n; from = at; swap(fade) } },
    fx(n, ...a) { if (on && A && A.state === 'running') try { fxs[n](...a) } catch {} },
    duck(to, s) { if (on && A) { const t = A.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(to, t, .03); bus.gain.setTargetAtTime(1, t + s, .35) } } };
  document.addEventListener('visibilitychange', () => { if (A && on) document.hidden ? A.suspend() : A.resume() });
  addEventListener('load', () => { get('love'); get('boss'); get('xmas') });
  return api;
})();
window.snd = snd;

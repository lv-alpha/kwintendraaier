'use strict';
// Klank: echte opnames (map samples, bronnen in samples/LICENTIES.txt), wavetables die tijdens de toon van kleur verschuiven, en synthese als terugval.
{
const { mod } = QC, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), num = (v, d) => Number.isFinite(+v) ? +v : d;
let ctx = null, master, comp, analyser, vol, wet, rev, dryBus, noiseBuf, metalBuf, waves = {};
let volume = .75, reverb = clamp(num(QC.load('au-galm', .28), .28), 0, 1), a4 = clamp(num(QC.load('au-a4', 440), 440), 415, 446);
let snareAlt = 0; const live = new Set(); // alle lopende en geplande stemmen
const stopHooks = [];

// ---- stemmingen: afwijking in cent ten opzichte van gelijkzwevend, per trap boven de grondtoon ----
const cents = r => 1200 * Math.log2(r), dev = l => l.map((c, k) => c - k * 100);
const chain = q => Array.from({ length: 12 }, (_, k) => { const n = mod(k * 7, 12); return (n > 8 ? n - 12 : n) * (q - 700); }); // kwintenketen van Es tot Gis (vanuit C)
const TUN = {
  gelijk: Array(12).fill(0),
  rein: dev([1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8].map(cents)),
  pythagoras: chain(cents(3 / 2)),
  middentoon: chain(cents(5) / 4),
  werckmeister: dev([0, 90.225, 192.18, 294.135, 390.225, 498.045, 588.27, 696.09, 792.18, 888.27, 996.09, 1092.18])
};
const tunings = [
  { id: 'gelijk', naam: 'Gelijkzwevend', uitleg: 'Alle twaalf kwinten zijn een fractie te klein (2 cent), zodat de cirkel precies sluit. Elke toonsoort klinkt even goed, en dus ook even een beetje vals.' },
  { id: 'rein', naam: 'Rein', uitleg: 'Zuivere verhoudingen: de kwint is 3:2, de grote terts 5:4. Drieklanken op de grondtoon staan muisstil, maar de kwint op de tweede trap is ruim 21 cent te klein.' },
  { id: 'pythagoras', naam: 'Pythagoras', uitleg: 'Elf kwinten zijn helemaal zuiver. De twaalfde krijgt de rekening: de cirkel sluit niet en die kwint is bijna 24 cent te klein. Grote tertsen klinken fel.' },
  { id: 'middentoon', naam: 'Middentoon', uitleg: 'Kwartkomma: elke kwint iets kleiner, zodat de tertsen zuiver zijn. Prachtig dicht bij de grondtoon. Ver weg huilt de wolf: een kwint die 36 cent te groot is.' },
  { id: 'werckmeister', naam: 'Werckmeister III', uitleg: 'Orgelbouwersoplossing uit 1691: vier kwinten vangen samen het hele tekort op. Alles is speelbaar en elke toonsoort heeft een eigen karakter.' }
];
const WOLF = { rein: [2, 9], pythagoras: [8, 15], middentoon: [8, 15] };
let tuning = 'gelijk', tRoot = 0, uiTuning = true;
const devOf = (midi, id = tuning, root = tRoot) => TUN[id][mod(Math.round(midi) - root, 12)];
const freq = midi => a4 * 2 ** ((midi - 69 + devOf(midi) / 100) / 12);
const tuned = () => { tuneDrone(); QC.emit('tuning', { id: tuning, root: tRoot, a4 }); };
const setTuning = (id, rootPc = 0) => { if (!TUN[id]) return; tuning = id; tRoot = mod(Math.round(num(rootPc, 0)), 12); uiTuning = false; tuned(); };
const setA4 = hz => { a4 = clamp(num(hz, 440), 380, 480); tuned(); };

// ---- opbouw van de keten ----
const now = () => ctx ? ctx.currentTime : 0;
const buffer = (sec, fill, ch = 1) => { const n = Math.ceil(sec * ctx.sampleRate), b = ctx.createBuffer(ch, n, ctx.sampleRate); for (let c = 0; c < ch; c++) fill(b.getChannelData(c), ctx.sampleRate, c); return b; };
const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
const filt = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = Math.min(f, ctx.sampleRate * .45); b.Q.value = q; if (to) b.connect(to); return b; };
const wave = (key, amps) => waves[key] ??= ctx.createPeriodicWave(new Float32Array(amps.length + 1), Float32Array.from([0, ...amps]));
const ensure = () => {
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    vol = gain(volume ** 2, ctx.destination);
    analyser = ctx.createAnalyser(); analyser.fftSize = 8192; analyser.smoothingTimeConstant = .72; analyser.connect(vol);
    const clip = ctx.createWaveShaper(), N = 2049; // vangnet: lineair tot 0,6 en daarboven zacht afgerond, nooit boven 0,96
    clip.curve = Float32Array.from({ length: N }, (_, i) => { const x = i / (N - 1) * 2 - 1, a = Math.abs(x); return Math.sign(x) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36) / Math.tanh(.4 / .36)); });
    clip.connect(analyser);
    comp = ctx.createDynamicsCompressor(); for (const [k, v] of Object.entries({ threshold: -14, knee: 10, ratio: 8, attack: .003, release: .18 })) comp[k].value = v; comp.connect(clip);
    master = gain(.8, comp); dryBus = gain(.8, comp);
    rev = ctx.createConvolver(); wet = gain(reverb * 1.1, comp); rev.connect(wet); master.connect(rev); dryBus.connect(gain(.12, rev));
    rev.buffer = buffer(2.6, (d, sr) => { let y = 0; const pre = sr * .014 | 0; // galm die onderweg donkerder wordt
      for (let i = pre; i < d.length; i++) { const s = (i - pre) / sr, a = .1 + .5 * Math.exp(-s * 3.2); y += a * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-s * 2.7) * Math.min(1, s / .006) * (1 - i / d.length); }
      for (let k = 0; k < 7; k++) d[pre + sr * (.004 + .06 * Math.random()) | 0] += (Math.random() < .5 ? -1 : 1) * .5; }, 2);
    noiseBuf = buffer(2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
    metalBuf = buffer(2.2, (d, sr) => { const fs = [2.05, 3.07, 4.21, 5.43, 6.79, 8.21].map(x => x * 1130 / sr); for (let i = 0; i < d.length; i++) { let s = 0; for (const f of fs) s += i * f % 1 < .5 ? 1 : -1; d[i] = s * .1 + (Math.random() * 2 - 1) * .35; } });
    warm(inst); if (real) for (const p of ['drums', 'bas']) loadPack(p).catch(() => {});
  }
  if (ctx.state !== 'running') ctx.resume?.()?.catch?.(() => {});
  return ctx;
};

// ---- stemmenbeheer ----
const drop = v => { if (live.delete(v)) v.k.disconnect(); };
const kill = (v, tau = .012) => { const n = now(); if (!live.has(v)) return;
  if (v.t > n) { for (const s of v.src) { s.onended = null; try { s.stop(0); } catch {} s.disconnect(); } drop(v); return; }
  if (v.dying && tau >= v.dying) return; v.dying = tau;
  v.k.gain.cancelScheduledValues(n); v.k.gain.setTargetAtTime(0, n, tau); for (const s of v.src) try { s.stop(Math.min(v.end, n + tau * 8)); } catch {} };
const voice = (t, bus, pitched) => { const v = { t, k: gain(1, bus), src: [], n: 0, end: 1e9, pitched, stop: tau => kill(v, tau ?? .07) }; live.add(v);
  if (pitched) { const run = [...live].filter(x => x.pitched && !x.dying && x.t < now()); if (run.length > 40) kill(run[0], .03); }
  return v; };
const run = (v, s, t, end, off) => { v.src.push(s); s.onended = () => { s.disconnect(); if (++v.n >= v.src.length) drop(v); }; off == null ? s.start(t) : s.start(t, off); s.stop(end); v.end = v.src.length > 1 ? Math.max(v.end, end) : end; return s; };
const osc = (v, w, f, t, end, to, det = 0) => { const o = ctx.createOscillator(); typeof w === 'string' ? o.type = w : o.setPeriodicWave(w); o.frequency.value = f; o.detune.value = det; o.connect(to); return run(v, o, t, end); };
const play = (v, b, t, end, to, rate = 1, off = 0) => { const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate; s.connect(to); return run(v, s, t, end, off); };
const noise = (v, t, end, to) => { const s = play(v, noiseBuf, t, end, to, 1, Math.random()); s.loop = true; return s; };
// omhullende: aanzet a, verval naar sus met tijdconstante d, uitklinken met tijdconstante r
const env = (to, t, dur, peak, a, d, sus, r) => { const g = gain(0, to), off = t + Math.max(dur, a + .01); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); if (d) g.gain.setTargetAtTime(peak * sus, t + a, d); g.gain.setTargetAtTime(0, off, r); g.end = off + r * 7.5; return g; };
const vibrato = (v, t, end, rate, depth, delay, oscs) => { const g = gain(0); g.gain.setValueAtTime(0, t + delay); g.gain.linearRampToValueAtTime(depth, t + delay + .35); osc(v, 'sine', rate * (.94 + Math.random() * .12), t, end, g); for (const o of oscs) g.connect(o.detune); };

// ---- vooraf berekende tonen (vleugel, harp, vibrafoon, klankschaal), een per kleine terts ----
const bank = {};
const partials = (d, sr, list) => { for (const [f, a, tau] of list) { if (f > sr * .45) continue; // gedempte sinussen via een recursie
  const r = Math.exp(-1 / (tau * sr)), w = 2 * Math.PI * f / sr, c = 2 * r * Math.cos(w), r2 = r * r, n = Math.min(d.length, tau * 9 * sr | 0); let y2 = 0, y1 = a * r * Math.sin(w); d[1] += y1; for (let i = 2; i < n; i++) { const y = c * y1 - r2 * y2; d[i] += y; y2 = y1; y1 = y; } } };
const finish = (d, sr, atk) => { let m = 0; const n = d.length, fa = sr * atk | 0, fz = sr * .15 | 0; for (let i = 0; i < fa; i++) d[i] *= .5 - .5 * Math.cos(Math.PI * i / fa); for (let i = 0; i < fz; i++) d[n - 1 - i] *= i / fz; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) d[i] /= m || 1; };
const RENDER = {
  vleugel: (z, f) => [clamp(6.5 - (z - 36) * .07, 1.6, 6.5), (d, sr) => {
    const B = 6e-5 * Math.exp(.07 * (z - 36)), T = clamp(3.4 * 2 ** (-(z - 40) / 20), .25, 3.6), l = [];
    for (let n = 1; n <= 26; n++) { const fn = n * f * Math.sqrt(1 + B * n * n) / Math.sqrt(1 + B), a = (Math.abs(Math.sin(Math.PI * n / 8.3)) + .04) / n ** .75 * Math.exp(-n * f / 2600), tau = T / (1 + .16 * (n - 1) + fn / 9000); l.push([fn * .99985, a * .72, tau * .45], [fn * 1.00022, a * .4, tau * 1.6]); }
    partials(d, sr, l); let y = 0, m = 0; for (let i = 0; i < sr * .3; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < sr * .06; i++) { y += .09 * (Math.random() * 2 - 1 - y); d[i] += y * m * .55 * Math.exp(-i / sr / .011); } finish(d, sr, .0025); }],
  harp: (z, f) => [clamp(4.6 - (z - 40) * .05, 1.4, 4.6), (d, sr) => { // Karplus-Strong: een aangetokkelde vertraagde lus
    const s = z > 76 ? .12 : z > 62 ? .25 : .5, N = Math.round(sr / f - s), g = Math.exp(-6.2 / (f * clamp(4 - (z - 40) * .04, 1, 4))), line = new Float32Array(N); let y = 0, dc = 0;
    for (let i = 0; i < N; i++) { const p = i / N; y += .35 * (Math.random() * 2 - 1 - y); line[i] = (p < .22 ? p / .22 : (1 - p) / .78) * 1.6 + y * .7; dc += line[i]; } for (let i = 0; i < N; i++) line[i] -= dc / N;
    for (let i = 0, p = 0, was = 0; i < d.length; i++) { const x = line[p]; d[i] = x; line[p] = g * ((1 - s) * x + s * was); was = x; if (++p === N) p = 0; }
    finish(d, sr, .0015); }],
  vibrafoon: (z, f) => [4, (d, sr) => { partials(d, sr, [[f, 1, 1.5], [f * 4, .22, .5], [f * 10, .07, .1], [f * 1.0006, .3, 1.8]]); for (let i = 0; i < d.length; i++) d[i] *= 1 - .22 * (.5 - .5 * Math.cos(2 * Math.PI * 5.2 * i / sr)); finish(d, sr, .002); }],
  klankschaal: (z, f) => [7, (d, sr) => { const b = .9 / f; partials(d, sr, [[f, 1, 2.6], [f * (1 + b), .55, 2.9], [f * 2.76, .34, 1.5], [f * 2.76 * (1 + b * .7), .2, 1.6], [f * 5.4, .13, .7], [f * 8.93, .06, .3]]); finish(d, sr, .006); }]
};
const zone = (id, m) => { const z = clamp(Math.round(m / 3) * 3, 21, 108), k = id + z; if (!bank[k]) { const f = 440 * 2 ** ((z - 69) / 12), [sec, fill] = RENDER[id](z, f), b = buffer(sec, fill); let real = f; if (id === 'harp') { const s = z > 76 ? .12 : z > 62 ? .25 : .5; real = ctx.sampleRate / (Math.round(ctx.sampleRate / f - s) + s); } bank[k] = { b, f: real }; } return bank[k]; };
const warm = id => { if (!ctx) return; want(id); if (busy[id]) { busy[id].job.catch(() => real && inst === id && prep(id)); return; } if (!(NEED[id] && ready(id))) prep(id); };
const prep = id => { if (!RENDER[id]) return; const zs = [60, 63, 66, 57, 69, 54, 72, 48, 51, 75, 45, 78, 42, 39, 81, 84, 36], next = () => { if (inst !== id || !zs.length) return; zone(id, zs.shift()); setTimeout(next, 25); }; setTimeout(next, 30); };
const sampled = (id, rel, lp) => (v, f, vel, t, dur, amp, m) => { const { b, f: bf } = zone(id, m), rate = f / bf, len = b.duration / rate, pan = ctx.createStereoPanner?.(); let to = v.k; if (pan) { pan.pan.value = clamp((m - 62) / 70, -.4, .4); pan.connect(to); to = pan; }
  const g = env(to, t, Math.min(dur, len), amp, .001, 0, 1, rel); play(v, b, t, Math.min(t + len, g.end), lp ? filt('lowpass', lp * (.25 + vel * vel) + f * 2, .3, g) : g, rate); };

// ---- opnames ---- per instrument [midi, afwijking in cent] van elk bestand; de afwijking wordt bij het afspelen weggerekend
const PACK = {'vleugel': [[33, -3.7], [36, -1.5], [39, -4.1], [42, -2.7], [45, -0.6], [48, -3.0], [51, -2.3], [54, -1.3], [57, 1.4], [60, -0.1], [63, -0.4], [66, -2.5], [69, 3.1], [72, 8.5], [75, 3.4], [78, 3.9], [81, 6.8], [84, 7.8], [87, 8.4], [90, 12.8], [93, 13.8], [96, 23.0]],
  'klarinet': [[50, 3.7], [53, 1.6], [58, 0.8], [62, 2.5], [65, 5.8], [70, 2.6], [74, 2.7], [77, 4.9], [82, 3.7], [86, 6.3]],
  'trompet': [[53, -14], [57, 3.3], [58, 0.2], [63, -4.7], [65, -2.8], [67, -0.7], [74, 4.1], [77, 4.2], [81, 1.9], [84, 2.6]],
  'tuba': [[29, -3.5], [34, -5.1], [39, -1.4], [41, -3.4], [46, 2.2], [50, -1.9], [53, 0.3], [58, 1.8], [62, -2.2]],
  'bas': [[28, 4.6], [31, -6.3], [34, -2.4], [37, -1.2], [40, -1.4], [43, -1.1], [46, -1.1], [49, -0.4], [52, -1.4]]};
const HITS = ['kick', 'snare', 'snare2', 'rim', 'clap', 'hat', 'open', 'ride', 'crash', 'shaker', 'tom'], NEED = { vleugel: ['vleugel'], klarinet: ['klarinet'], trompet: ['trompet', 'tuba'], tuba: ['tuba'] };
let real = QC.load('au-opname', true); const got = {}, busy = {}, failed = {};
const status = () => QC.emit('opname');
const trim = b => { // stilte vooraan die sommige browsers uit mp3 laten staan
  const d = b.getChannelData(0); let m = 0, i = 0; for (const x of d) m = Math.max(m, Math.abs(x)); while (i < d.length && Math.abs(d[i]) < m * .015) i++; return Math.max(0, i / b.sampleRate - .003); };
const speak = (b, off) => { // blazers: sla een trage aanzet over, zodat de toon op de tel valt
  const d = b.getChannelData(0), sr = b.sampleRate, H = Math.floor(sr * .01), e = i => { let s = 0; for (let k = i * H; k < (i + 1) * H; k++) s += d[k] ** 2; return Math.sqrt(s / H); }, lev = e(80); let i = Math.floor(off / .01); while (i < 60 && e(i) < lev * .4) i++; return Math.max(off, i * .01 - .025); };
const loopify = b => { // naadloze lus: zoek een startpunt dat in fase loopt en vloei het einde erin over
  const sr = b.sampleRate, d = b.getChannelData(0), end = Math.floor(b.length - sr * .12), X = Math.floor(sr * .3), s0 = Math.floor(Math.max(sr, end - sr * 2.4)), W = Math.floor(sr * .2); let best = s0, bs = -1;
  const corr = (s, q) => { let c = 0, a = 1e-9, e = 1e-9; for (let i = 0; i < X; i += q) { const x = d[s - X + i], y = d[end - X + i]; c += x * y; a += x * x; e += y * y; } return c / Math.sqrt(a * e); };
  for (let s = s0; s < s0 + W; s += 3) { const c = corr(s, 23); if (c > bs) { bs = c; best = s; } } for (let s = best - 3, m = best; s <= m + 3; s++) { const c = corr(s, 7); if (c > bs || s === m - 3) { bs = c; best = s; } }
  for (let i = 0; i < X; i++) { const w = i / X; d[end - X + i] = (d[end - X + i] * (1 - w) + d[best - X + i] * w) / Math.sqrt(w * w + (1 - w) ** 2 + 2 * Math.max(0, bs) * w * (1 - w)); } return [best / sr, end / sr]; };
const fetchOne = async url => { for (let k = 0; ; k++) try { const r = await fetch(url); if (!r.ok) throw Error(r.status); const a = await r.arrayBuffer(); return await new Promise((y, n) => ctx.decodeAudioData(a, y, n)); } catch (e) { if (k) throw e; } };
const loadPack = p => { if (got[p] || !ctx) return Promise.resolve(); if (failed[p] > now()) return Promise.reject(Error('later')); if (busy[p]) return busy[p].job;
  const l = p === 'drums' ? HITS.map(h => ['drum-' + h, h]) : PACK[p].map(z => [`${p}-${z[0]}`, z]), st = busy[p] = { n: 0, of: l.length }, out = p === 'drums' ? {} : [];
  st.job = Promise.all(l.map(async ([f, z]) => { const b = await fetchOne(`samples/${f}.mp3`), o = { b, off: trim(b) }; if (p === 'drums') out[z] = o; else { o.m = z[0]; o.f = 440 * 2 ** ((z[0] - 69 + z[1] / 100) / 12); if (p !== 'vleugel' && p !== 'bas') { o.off = speak(b, o.off); o.loop = loopify(b); } out.push(o); } st.n++; status(); }))
    .then(() => { got[p] = p === 'drums' ? out : out.sort((a, b) => a.m - b.m); delete failed[p]; }, e => { failed[p] = now() + 20; throw e; }).finally(() => { delete busy[p]; status(); });
  status(); return st.job; };
const want = id => { if (real && NEED[id]) for (const p of NEED[id]) if (!got[p]) loadPack(p).catch(() => {}); }, ready = id => real && NEED[id].every(p => got[p]);
const pick = (p, m) => got[p].reduce((a, z) => Math.abs(z.m - m) < Math.abs(a.m - m) ? z : a);
const blaas = (v, z, f, vel, t, dur, amp, rel, bright) => { const rate = f / z.f, g = env(v.k, t, dur, amp, .012, 0, 1, rel), s = play(v, z.b, t, g.end, filt('lowpass', Math.min(16000, f * 2 + bright * (.2 + vel ** 1.5)), .3, g), rate, z.off); s.loop = true; s.loopStart = z.loop[0]; s.loopEnd = z.loop[1]; };

// ---- wavetables ---- een tabel is een rij golfvormen; de stand loopt tijdens de toon van de ene naar de andere
let wtPos = clamp(num(QC.load('au-wtpos', .35), .35), 0, 1), wtMove = clamp(num(QC.load('au-wtmove', .5), .5), 0, 1);
const table = (v, key, frames, f, t, end, to, det, pos) => { // alle golfvormen lopen precies gelijk op, dus overvloeien geeft geen zweving
  const L = end - t, n = Math.min(1600, Math.max(8, Math.ceil(L * 45))), K = frames.length, cv = frames.map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) { const p = clamp(pos(i / (n - 1) * L), 0, 1) * (K - 1); for (let k = 0; k < K; k++) cv[k][i] = Math.max(0, 1 - Math.abs(p - k)); }
  return frames.map((a, k) => { const g = gain(0, to); g.gain.setValueCurveAtTime(cv[k], t, L); return osc(v, wave(key + k, a), f, t, end, g, det); }); };
const harm = (n, fn) => Array.from({ length: n }, (_, k) => fn(k + 1));
const VOWEL = [[[330, 1], [750, .22], [2300, .05]], [[450, 1], [850, .5], [2600, .09]], [[720, 1], [1150, .75], [2750, .2]]]; // oe, oo, aa
const vowels = m => { const f = 440 * 2 ** ((m - 69) / 12), k = clamp((f / 230) ** .15, .92, 1.25); return VOWEL.map(F => harm(clamp(Math.floor(5200 / f), 3, 48), n => { let a = n === 1 ? .28 : .012; for (const [c, g] of F) a += g / (1 + ((n * f - c * k) / (c * .1 + 45)) ** 2); return a / n ** .35; })); };
const TAB = {
  orgel: [[[1, .5], [2, 1], [3, .4], [4, .5]], [[1, .5], [2, 1], [3, .6], [4, .7], [6, .25], [8, .35]], [[1, .4], [2, 1], [3, .55], [4, .8], [6, .35], [8, .5], [10, .14], [12, .18], [16, .2]]].map(l => harm(16, n => (l.find(x => x[0] === n) || [0, 0])[1])),
  strijk: [harm(30, n => 1 / n ** 1.7), harm(30, n => (n % 2 ? .8 : 1) / n ** 1.15), harm(30, n => (n % 3 ? 1 : .7) / n ** .9 * Math.exp(-n / 26))],
  synth: [harm(40, n => n === 1 ? 1 : n === 2 ? .12 : 0), harm(40, n => n % 2 ? 1 / n ** 1.6 : .05 / n), harm(40, n => 1 / n), harm(40, n => Math.abs(Math.sin(Math.PI * n * .13)) / n ** .7), harm(40, n => [1, 0, .5, .1, 0, .7, .1, 0, .55, 0, .1, .4, 0, .2, .3][n - 1] ?? .04)]
};

// ---- instrumenten ---- (v stem, f Hz, vel aanslag, t start, dur, amp volume, m midi)
const saw = n => Array.from({ length: n }, (_, k) => 1 / (k + 1));
const synthVleugel = sampled('vleugel', .11, 13000);
const INST = {
  epiano: ['Elektrische piano', .48, (v, f, vel, t, dur, amp) => {
    const D = clamp(1.5 * 2 ** (-(f - 220) / 900), .3, 1.7), g = env(v.k, t, dur, amp, .003, D, .0, .09), end = Math.min(g.end, t + D * 8), c = osc(v, 'sine', f, t, end, g);
    const mg = gain(0, c.frequency), i = f * (.5 + 1.7 * vel) * clamp(500 / f, .35, 1.2); mg.gain.setValueAtTime(i, t); mg.gain.setTargetAtTime(i * .16, t, .22); osc(v, 'sine', f, t, end, mg, 2);
    const te = Math.min(end, t + .5), tg = gain(0, g); tg.gain.setValueAtTime(0, t); tg.gain.linearRampToValueAtTime(.16 * vel * clamp(900 / f, .2, 1), t + .002); tg.gain.setTargetAtTime(0, t + .002, .05); osc(v, 'sine', Math.min(f * 13.98, 9500), t, te, tg);
    osc(v, 'sine', f, t, end, gain(.28, g), 4); }],
  vleugel: ['Vleugel', 1.3, (v, f, vel, t, dur, amp, m) => { if (!ready('vleugel')) return real && busy.vleugel ? INST.epiano[2](v, f, vel, t, dur, amp * .37, m) : synthVleugel(v, f, vel, t, dur, amp, m);
    const z = pick('vleugel', m), rate = f / z.f, len = (z.b.duration - z.off) / rate, g = env(v.k, t, Math.min(dur, len), amp * 1.7, .001, 0, 1, m > 88 ? .5 : .1); play(v, z.b, t, Math.min(t + len, g.end), filt('lowpass', Math.min(18000, 900 + f * 2 + 15000 * vel ** 2), .3, g), rate, z.off); }],
  wavetable: ['Wavetable-synth', .36, (v, f, vel, t, dur, amp) => { const g = env(v.k, t, dur, amp, .012, .6, .8, .14), lp = filt('lowpass', clamp(f * 4 + 1500 + vel * 5000, 1500, 12000), .5, g), ph = Math.random() * 6;
    const p = s => wtPos + wtMove * (.45 * Math.exp(-s / .35) + .16 * Math.sin(s * 1.9 + ph)); for (const d of [-6, 6]) table(v, 'wts', TAB.synth, f, t, g.end, lp, d, p); }],
  orgel: ['Orgel', .42, (v, f, vel, t, dur, amp) => { const tr = gain(1, v.k), g = env(tr, t, dur, amp, .012, 0, 1, .03), lp = filt('lowpass', 5600, .3, g), ph = Math.random() * 6; // draaiende luidspreker: kleur, toonhoogte en volume zwaaien samen
    const os = table(v, 'orgel', TAB.orgel, f / 2, t, g.end, lp, 0, s => .5 + .42 * Math.sin(s * 4.6 + ph)), l = gain(5); osc(v, 'sine', 5.9, t, g.end, l); for (const o of os) l.connect(o.detune); l.connect(gain(.004, tr.gain)); }],
  harp: ['Harp', 1.6, sampled('harp', .45, 9000)],
  strijkers: ['Strijkers', .42, (v, f, vel, t, dur, amp) => { const a = clamp(.16 - vel * .09, .05, .16), g = env(v.k, t, dur, amp, a, .5, .88, .16), lp = filt('lowpass', clamp(f * 4 + 1400 + vel * 3000, 1400, 9500), .4, g), ph = Math.random() * 6, top = .35 + vel * .45, os = [];
    for (const d of [-7, 7]) os.push(...table(v, 'strijk', TAB.strijk, f, t, g.end, lp, d + Math.random() * 2, s => top * (1 - Math.exp(-s / .22)) + .1 * Math.sin(s * 1.3 + ph + d))); vibrato(v, t, g.end, 5.3, 7, .18, os); noise(v, t, t + .25, filt('bandpass', clamp(f * 5, 1500, 5000), .8, hit(g, t, .1, .02, .04))); }],
  koper: ['Koperblazers', .42, (v, f, vel, t, dur, amp) => { const g = env(v.k, t, dur, amp, .035, .25, .78, .07), lp = filt('lowpass', f * 1.2, .9, g), top = clamp(f * (3 + vel * 5), 700, 8500), w = wave('koper', saw(24)); lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.linearRampToValueAtTime(top, t + .075); lp.frequency.setTargetAtTime(Math.max(f * 1.5, top * .6), t + .075, .22); lp.frequency.setTargetAtTime(f, t + Math.max(dur, .08), .05);
    const os = [-5, 5].map(d => osc(v, w, f, t, g.end, lp, d)); for (const o of os) { o.detune.setValueAtTime(-28, t); o.detune.linearRampToValueAtTime(os.indexOf(o) ? 5 : -5, t + .06); } vibrato(v, t, g.end, 5, 5, .4, os); }],
  klarinet: ['Klarinet', .5, (v, f, vel, t, dur, amp, m) => { if (ready('klarinet')) return blaas(v, pick('klarinet', m), f, vel, t, dur, amp * 4.4, .05, 14000); const g = env(v.k, t, dur, amp, .03, .3, .88, .05), lp = filt('lowpass', clamp(f * 5 + vel * 1800, 1200, 7000), .3, g), o = osc(v, wave('klar', [1, .03, .6, .05, .36, .07, .2, .08, .13, .05, .08, .03, .04]), f, t, g.end, lp); vibrato(v, t, g.end, 4.8, 4, .45, [o]); noise(v, t, g.end, filt('bandpass', clamp(f * 3, 900, 5000), .8, gain(.035, g))); }],
  trompet: ['Trompet', .42, (v, f, vel, t, dur, amp, m) => ready('trompet') ? blaas(v, pick(m < 51 ? 'tuba' : 'trompet', m), f, vel, t, dur, amp * 4.4, .05, 15000) : INST.koper[2](v, f, vel, t, dur, amp, m)], // onder het bereik van de trompet neemt de tuba het over
  tuba: ['Tuba (octaaf lager)', .5, (v, f, vel, t, dur, amp, m) => { const lo = m >= 36; if (lo) { f /= 2; m -= 12; } ready('tuba') ? blaas(v, pick('tuba', m), f, vel, t, dur, amp * 5, .07, 9000) : INST.koper[2](v, f, vel, t, dur, amp, m); }],
  accordeon: ['Accordeon', .4, (v, f, vel, t, dur, amp) => { const g = env(v.k, t, dur, amp, .045, 0, 1, .045), lp = filt('lowpass', 3000 + vel * 2200, .3, g), w = wave('acc', saw(18).map((a, k) => a * (k % 2 ? .7 : 1) * (k ? 1 : .8))); for (const d of [-9, 0, 9]) osc(v, w, f, t, g.end, lp, d); }],
  vibrafoon: ['Vibrafoon', .8, sampled('vibrafoon', .22, 0)],
  klankschaal: ['Klankschaal', .9, sampled('klankschaal', 1.1, 0)],
  koor: ['Koor', .5, (v, f, vel, t, dur, amp, m) => { const g = env(v.k, t, dur, amp * clamp((f / 260) ** -.4, .5, 1.2), .12, .4, .92, .2), z = Math.round(m), F = vowels(z), ph = Math.random() * 6, os = []; // de klinker schuift van oe naar aa, harder zingen is verder open
    for (const d of [-9, 8]) os.push(...table(v, 'koor' + z + '-', F, f, t, g.end, g, d + Math.random() * 4, s => (.35 + vel * .6) * (1 - Math.exp(-s / .3)) + .12 * Math.sin(s * .9 + ph + d))); vibrato(v, t, g.end, 5.1, 11, .15, os); noise(v, t, g.end, filt('bandpass', 1900, .5, gain(.035, g))); }],
  chiptune: ['Chiptune', .8, (v, f, vel, t, dur, amp) => { const g = env(v.k, t, dur, amp, .003, .08, .62, .018), p = wave('puls', Array.from({ length: 40 }, (_, k) => 2 * Math.sin(Math.PI * (k + 1) * .25) / (Math.PI * (k + 1)))), o = osc(v, p, f, t, g.end, g); o.frequency.setValueAtTime(f * 2, t); o.frequency.setValueAtTime(f, t + .022); const l = gain(0, o.detune); l.gain.setValueAtTime(14, t + .2); osc(v, 'square', 7, t, g.end, l); }]
};
const instruments = Object.entries(INST).map(([id, [naam]]) => ({ id, naam }));
INST.vergelijk = ['', .4, (v, f, vel, t, dur, amp) => { const g = env(v.k, t, dur, amp, .05, 0, 1, .04); osc(v, wave('kaal', [1, .6, .5, .4, .3, .25, .12, .15]), f, t, g.end, filt('lowpass', 4500, .3, g)); }]; // recht geluid zonder vibrato, zodat je alleen de stemming hoort
let inst = QC.load('au-inst', 'epiano'); if (!instruments.some(x => x.id === inst)) inst = 'epiano';
const setInstrument = id => { if (!instruments.some(x => x.id === id)) return; inst = id; QC.save('au-inst', id); warm(id); QC.emit('instrument', id); };

const when = t => { const n = now(); return t == null || !Number.isFinite(+t) ? n + .02 : Math.max(+t, n + .003); };
const note = (midi, o = {}) => { if (!Number.isFinite(+midi)) return null; ensure(); const m = clamp(+midi, 12, 120), t = when(o.t), id = INST[o.inst] ? o.inst : inst, I = INST[id], vel = clamp(num(o.vel, .7), 0, 1); if (!vel) return null; if (NEED[id]) want(id);
  const v = voice(t, master, true); I[2](v, freq(m) * 2 ** (num(o.cents, 0) / 1200), vel, t, Math.max(.03, num(o.dur, .6)), I[1] * .34 * vel ** 1.3 * clamp(1.25 - (m - 48) / 120, .7, 1.3), m); return v; };
const chord = (midis, o = {}) => { ensure(); const t = when(o.t), l = (midis || []).filter(Number.isFinite), k = Math.min(1, (4 / (l.length || 1)) ** .4); return l.map((m, i) => note(m, { ...o, vel: num(o.vel, .7) * k, t: t + i * num(o.strum, 0) })); };
const bass = (midi, o = {}) => { if (!Number.isFinite(+midi)) return null; ensure(); const t = when(o.t), vel = clamp(num(o.vel, .75), 0, 1), dur = Math.max(.05, num(o.dur, .5)), f = freq(+midi), v = voice(t, dryBus, true); if (real) loadPack(o.tuba ? 'tuba' : 'bas').catch(() => {});
  if (real && o.tuba && got.tuba) { blaas(v, pick('tuba', +midi), f, vel, t, dur, 1.5 * vel ** 1.2, .04, 7000); return v; }
  if (real && got.bas) { const z = pick('bas', +midi), rate = f / z.f, len = (z.b.duration - z.off) / rate, g = env(v.k, t, Math.min(dur, len), 1.45 * vel ** 1.2, .001, 0, 1, .035); play(v, z.b, t, Math.min(t + len, g.end), filt('lowpass', 700 + 4500 * vel ** 2, .4, g), rate, z.off); return v; }
  const g = env(v.k, t, dur, .42 * vel ** 1.2, .006, .9, .25, .045);
  const lp = filt('lowpass', 1400, .8, g); lp.frequency.setValueAtTime(500 + 1700 * vel, t); lp.frequency.setTargetAtTime(420 + f, t, .13); osc(v, wave('bas', [1, .62, .4, .22, .16, .1, .07, .05]), f, t, g.end, lp); osc(v, 'sine', f, t, g.end, gain(.35, g)); noise(v, t, t + .03, filt('bandpass', 1500, 1, hit(g, t, .3, .001, .006))); return v; };

// ---- drums ----
const hit = (to, t, peak, a, tau) => { const g = gain(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0, t + a, tau); return g; };
const drop2 = (v, type, f0, f1, tau, t, end, to) => { const o = osc(v, type, f0, t, end, to); o.frequency.setValueAtTime(f0, t); o.frequency.setTargetAtTime(f1, t, tau); return o; };
let openHat = null;
const DRUM = {
  kick: (v, t) => { drop2(v, 'sine', 175, 49, .028, t, t + .8, hit(v.k, t, .95, .002, .1)); noise(v, t, t + .06, filt('lowpass', 2600, .5, hit(v.k, t, .3, .001, .006))); },
  snare: (v, t) => { drop2(v, 'triangle', 260, 182, .02, t, t + .4, hit(v.k, t, .42, .001, .045)); noise(v, t, t + .7, filt('highpass', 1500, .4, filt('lowpass', 9500, .3, hit(v.k, t, .42, .001, .062)))); },
  rim: (v, t) => { osc(v, 'triangle', 1720, t, t + .15, hit(v.k, t, .35, .0008, .012)); osc(v, 'sine', 520, t, t + .15, hit(v.k, t, .3, .0008, .014)); noise(v, t, t + .05, filt('bandpass', 3000, 1, hit(v.k, t, .3, .0005, .005))); },
  clap: (v, t) => { const f = filt('bandpass', 1350, 1.1, v.k); for (const [d, p, tau] of [[0, .8, .006], [.012, .7, .006], [.025, .9, .055]]) noise(v, t + d, t + d + tau * 8, hit(f, t + d, p, .001, tau)); },
  hat: (v, t) => play(v, metalBuf, t, t + .25, filt('highpass', 7600, .7, hit(v.k, t, .32, .001, .02)), 1, Math.random()),
  open: (v, t) => play(v, metalBuf, t, t + 1, filt('highpass', 6800, .7, hit(v.k, t, .3, .002, .13)), 1, Math.random()),
  ride: (v, t) => { play(v, metalBuf, t, t + 2, filt('bandpass', 7200, .8, hit(v.k, t, .16, .002, .3))); for (const [f, a] of [[3140, .035], [4620, .03], [5870, .02]]) osc(v, 'sine', f, t, t + 1.6, hit(v.k, t, a, .001, .22)); },
  crash: (v, t) => { play(v, metalBuf, t, t + 2.1, filt('highpass', 3600, .4, hit(v.k, t, .3, .004, .42))).loop = true; noise(v, t, t + 2.1, filt('highpass', 5200, .4, hit(v.k, t, .2, .004, .28))); },
  shaker: (v, t) => noise(v, t, t + .3, filt('bandpass', 6800, 1.1, hit(v.k, t, .42, .022, .026))),
  tom: (v, t) => { drop2(v, 'sine', 190, 104, .05, t, t + 1, hit(v.k, t, .65, .002, .13)); noise(v, t, t + .08, filt('lowpass', 1800, .5, hit(v.k, t, .2, .001, .01))); }
};
const MIX = { kick: 1, snare: .8, rim: .6, clap: .6, hat: .32, open: .3, ride: .3, crash: .34, shaker: .35, tom: .75 };
const strike = (v, type, t, vel) => { const z = got.drums[type === 'snare' && snareAlt++ % 2 ? 'snare2' : type], rate = .985 + Math.random() * .03; play(v, z.b, t, t + (z.b.duration - z.off) / rate, filt('lowpass', 2500 + 16000 * vel ** 1.3, .3, gain(MIX[type], v.k)), rate, z.off); }; // zachter geslagen is ook doffer
const drum = (type, o = {}) => { if (!DRUM[type]) return null; ensure(); const t = when(o.t), v = voice(t, dryBus), vel = clamp(num(o.vel, .7), 0, 1); v.k.gain.value = 0; v.k.disconnect(); const g = gain(vel ** 1.4 * .95, dryBus); v.k.gain.value = 1; v.k.connect(g);
  if (type === 'hat' && openHat && live.has(openHat) && openHat.t < t) openHat.k.gain.setTargetAtTime(0, t, .012); if (real) loadPack('drums').catch(() => {}); real && got.drums ? strike(v, type, t, vel) : DRUM[type](v, t); if (type === 'open') openHat = v; return v; };

const stopAll = () => { for (const v of [...live]) kill(v); drone = null; openHat = null; for (const f of stopHooks) f(); };
const setVolume = x => { volume = clamp(num(x, .75), 0, 1); if (ctx) vol.gain.setTargetAtTime(volume ** 2, now(), .02); };
const setReverb = x => { reverb = clamp(num(x, .28), 0, 1); if (ctx) wet.gain.setTargetAtTime(reverb * 1.1, now(), .03); };

// ---- bourdon ----
let drone = null, droneFifth = QC.load('au-kwint', true);
const droneNotes = () => { const p = QC.pc(QC.tonic()), b = 36 + p + (p < 5 ? 12 : 0); return [b, b + 12, b + 7]; };
function tuneDrone() { if (!drone) return; const n = droneNotes(), t = now(); drone.os.forEach(([o, k]) => o.frequency.setTargetAtTime(freq(n[k]), t, .09)); drone.fg.gain.setTargetAtTime(droneFifth ? .5 : 0, t, .15); }
const setDrone = on => { if (!on) { if (drone) kill(drone, .25); drone = null; return; } if (drone) return; ensure();
  const t = now() + .02, v = voice(t, master), n = droneNotes(), g = gain(0, v.k), lp = filt('lowpass', 750, .8, g), w = wave('drone', saw(20)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .9);
  v.fg = gain(droneFifth ? .5 : 0, lp); const E = t + 86400, og = gain(.55, lp); v.os = [[0, -3, lp], [0, 4, lp], [1, 2, og], [2, -2, v.fg]].map(([k, d, to]) => [osc(v, w, freq(n[k]), t, E, to, d), k]); osc(v, 'sine', .11, t, E, gain(330, lp.frequency)); drone = v; };

QC.audio = { ensure, now, get ctx() { return ctx; }, get master() { return master; }, get analyser() { return analyser; }, note, chord, bass, drum, freq, setTuning, get tuning() { return tuning; }, get tuningRoot() { return tRoot; }, tunings, centsOf: devOf, setA4, get a4() { return a4; },
  instruments, get instrument() { return inst; }, setInstrument, setVolume, setReverb, stopAll, get real() { return real; }, setReal(b) { real = !!b; QC.save('au-opname', real); if (real) { for (const k in failed) delete failed[k]; ensure(); for (const p of ['drums', 'bas']) loadPack(p).catch(() => {}); } warm(inst); status(); }, loaded: p => !!got[p], setDrone, get drone() { return !!drone; }, get voices() { return live.size; }, mount };

// ---- tab Klank ----
function mount(el) {
  const $ = i => el.querySelector('#au-' + i), H = QC.show, A = QC.audio, KEYS = 'awsedftgyhujkolp;', BLACK = [1, 3, 6, 8, 10];
  const lum = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; }, on = c => lum(c) < 118 ? '#fff' : '#17120d', pcCol = pc => QC.COLORS[QC.fifth(pc)];
  let oct = clamp(num(QC.load('au-oct', 4), 4), 2, 6), span = 1, follow = QC.load('au-volg', true), T0 = QC.load('au-stem', 'gelijk'), timers = [];
  // in mineur rekenen de ketenstemmingen vanaf de parallelle majeurtoonsoort, anders ligt de wolf middenin de ladder
  const rootFor = (id = tuning) => !follow ? 0 : QC.state.mode === 'min' && id !== 'rein' && id !== 'gelijk' ? QC.KEYS[QC.state.key].pc : QC.pc(QC.tonic()), uiTune = id => { setTuning(id, rootFor(id)); uiTuning = true; };
  if (TUN[T0]) uiTune(T0);
  el.innerHTML = `<style>
  #au-kb{position:relative;height:clamp(150px,24vw,190px);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:#17120d;border-radius:8px;padding:6px;cursor:pointer}
  #au-kb>div{position:relative;height:100%}
  .au-k{position:absolute;top:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;overflow:hidden;font:900 19px/1 var(--disp);text-align:center;border-radius:0 0 5px 5px}
  .au-k.w{height:100%;background:#fff8e4;color:#5f4e2e;border:1px solid #17120d;border-top:0}.au-k.z{height:61%;background:#17120d;color:#cbbfae;z-index:1;font-size:13px;box-shadow:0 0 0 1px #17120d}
  .au-k *{pointer-events:none}.au-k i{font:500 13px/1 'Instrument Sans',sans-serif;padding-bottom:6px;opacity:.75}.au-k b{padding:11px 0;background:var(--c);color:var(--t)}.au-k.z b{padding:8px 0}
  .au-k.r b{box-shadow:inset 0 5px 0 #17120d}.au-k.z.r b{box-shadow:inset 0 4px 0 #fff8e4}.au-k.on{background:var(--c);color:var(--t)}
  #au-inst{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:6px}#au-inst .btn{padding:8px 6px}
  .au-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:18px;align-items:center}#au-cv{width:100%;max-width:340px;aspect-ratio:1;display:block;margin:auto}
  #au-ct{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}#au-ct div{border-radius:6px;padding:8px 0;font:900 21px/1.1 var(--disp)}#au-ct span{display:block;font:600 13px/1.5 'Instrument Sans',sans-serif}
  @media(hover:none){.au-k i{display:none}}</style>
  <div class="stackv" style="gap:24px">
  <section class="stackv"><div class="row" style="justify-content:space-between"><h2>Klavier</h2><button class="btn pri" id="au-stop">Noodstop</button></div>
    <div id="au-kb" role="group" aria-label="Klavier, ook te bespelen met de toetsen a w s e d en verder"><div></div></div>
    <div class="row"><button class="btn" id="au-lo">Octaaf lager</button><button class="btn" id="au-hi">Octaaf hoger</button><span class="mut" id="au-kt"></span></div></section>
  <section class="stackv"><h3>Instrument</h3><div id="au-inst">${instruments.map(x => `<button class="btn" data-i="${x.id}">${x.naam}</button>`).join('')}</div>
    <div class="box stackv" id="au-wt" style="gap:8px"><label for="au-wp">Stand in de wavetable: rond tot glazig<input type="range" id="au-wp" min="0" max="100"></label><label for="au-wm">Beweging tijdens de toon<input type="range" id="au-wm" min="0" max="100"></label></div>
    <div><label class="inl" for="au-real"><input type="checkbox" id="au-real">Echte opnames gebruiken</label><p class="mut" id="au-rs" role="status" style="margin:0;min-height:42px"></p></div>
    <details><summary style="cursor:pointer;min-height:44px;font-weight:600">Bronnen van de opnames</summary><p class="mut">Vleugel: Salamander Grand Piano van Alexander Holm. Klarinet, trompet, tuba en basgitaar: tonejs-instruments van Nicholaus Brosowsky. Beide onder <a href="https://creativecommons.org/licenses/by/3.0/" style="color:inherit">CC BY 3.0</a>, ingekort en in volume gelijkgetrokken. Drums: MuseScore General en FluidR3 van S. Christian Collins, Frank Wen, Michael Cowgill, Ethan Winer en Michael Schorsch, onder de MIT-licentie. De volledige teksten zitten als LICENTIES.txt bij de opnames. De andere instrumenten worden ter plekke berekend; orgel, strijkers, koor en Wavetable-synth met wavetables.</p></details></section>
  <section class="au-two"><canvas id="au-cv" role="img" aria-label="Live beeld: hoe sterk elke toon nu klinkt, in kwintenvolgorde, met de golfvorm in het midden"></canvas>
    <div class="stackv"><div class="stackv" style="gap:8px"><h3>Bourdon</h3><p class="mut" style="margin:0" id="au-dt"></p><div class="row"><button class="btn" id="au-dr"></button><button class="btn" id="au-df">Met kwint</button></div></div>
    <label for="au-rv"><span>Galm: <span id="au-rvt"></span></span><input type="range" id="au-rv" min="0" max="100"></label>
    <label for="au-a4"><span>Kamertoon: a = <span id="au-a4t"></span> Hz</span><input type="range" id="au-a4" min="415" max="446" step="1"></label>
    <div class="row">${[[415, 'Barok'], [440, 'Standaard'], [442, 'Orkest']].map(([h, n]) => `<button class="btn" data-hz="${h}">${n} ${h}</button>`).join('')}</div></div></section>
  <section class="stackv"><h3>Stemming</h3><div class="row">${tunings.map(x => `<button class="btn" data-t="${x.id}">${x.naam}</button>`).join('')}</div><p id="au-tx" style="margin:0"></p>
    <div><p class="mut" id="au-cl" style="margin-bottom:6px"></p><div id="au-ct"></div></div>
    <div class="row"><button class="btn pri" id="au-cmp">Hoor het verschil</button><button class="btn" id="au-wolf">Hoor de valse kwint</button></div><p id="au-now" class="mut" role="status" style="margin:0;min-height:21px"></p>
    <label class="inl" for="au-fol"><input type="checkbox" id="au-fol">Stemming volgt de toonsoort</label></section></div>`;
  const kb = $('kb').firstElementChild, held = new Map(), count = {}, base = () => 12 * (oct + 1);

  // klavier tekenen
  const drawKeys = () => { const b = base(), sc = QC.scale(), nm = {}, tonic = QC.pc(sc[0]), nW = span * 7 + 1, w = 100 / nW; sc.forEach(n => nm[QC.pc(n)] = n); let x = 0, h = '';
    for (let k = 0; k <= span * 12; k++) { const pc = k % 12, z = BLACK.includes(pc), n = nm[pc], c = pcCol(pc), L = z ? x * w - w * .39 : x * w; h += `<div class="au-k ${z ? 'z' : 'w'}${pc === tonic ? ' r' : ''}${count[b + k] ? ' on' : ''}" data-m="${b + k}" style="left:${L}%;width:${z ? w * .78 : w}%;--c:${c};--t:${on(c)}">${KEYS[k] ? `<i>${KEYS[k]}</i>` : ''}${n ? `<b>${H(n)}</b>` : ''}</div>`; if (!z) x++; }
    kb.innerHTML = h; $('lo').disabled = oct <= 2; $('hi').disabled = oct + span >= 7; $('kt').textContent = `Vanaf C${oct}. Kleur: tonen van ${QC.keyName()}.` + (matchMedia('(hover:hover)').matches ? ' Toetsenbord: a w s e d, met z en x voor het octaaf.' : ''); };
  const light = (m, d) => { count[m] = Math.max(0, (count[m] || 0) + d); kb.querySelector(`[data-m="${m}"]`)?.classList.toggle('on', count[m] > 0); };
  const down = (id, m, vel = .75) => { const h = held.get(id); if (h?.m === m) return; if (h) up(id); held.set(id, { m, v: note(m, { dur: 20, vel, t: ensure().currentTime + .004 }) }); light(m, 1); };
  const up = id => { const h = held.get(id); if (!h) return; held.delete(id); light(h.m, -1); h.v?.stop({ klankschaal: .9, harp: .4, vibrafoon: .25, koor: .15, strijkers: .13 }[inst] || .07); };
  const upAll = () => { for (const id of [...held.keys()]) up(id); };
  const keyAt = e => { const k = document.elementFromPoint(e.clientX, e.clientY)?.closest('.au-k'); return k && kb.contains(k) ? k : null; };
  const press = (e, k) => { const r = k.getBoundingClientRect(); down('p' + e.pointerId, +k.dataset.m, .5 + .4 * clamp((e.clientY - r.top) / r.height, 0, 1)); }; // lager op de toets is harder
  $('kb').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); document.activeElement?.blur?.(); try { $('kb').setPointerCapture(e.pointerId); } catch {} const k = keyAt(e); if (k) press(e, k); });
  $('kb').addEventListener('pointermove', e => { if (!e.buttons || !$('kb').hasPointerCapture(e.pointerId)) return; const k = keyAt(e); if (k) press(e, k); else up('p' + e.pointerId); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) $('kb').addEventListener(ev, e => up('p' + e.pointerId));
  $('kb').addEventListener('contextmenu', e => e.preventDefault());
  const setOct = o => { upAll(); oct = clamp(o, 2, 7 - span); QC.save('au-oct', oct); drawKeys(); };
  $('lo').onclick = () => setOct(oct - 1); $('hi').onclick = () => setOct(oct + 1);
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || el.closest('[hidden]') || e.target.closest?.('input,select,textarea,[contenteditable]')) return; const c = e.key.toLowerCase(), k = KEYS.indexOf(c); if (c.length > 1) return; if (k >= 0) down('k' + c, base() + k); else if (c === 'z') setOct(oct - 1); else if (c === 'x') setOct(oct + 1); });
  addEventListener('keyup', e => up('k' + e.key.toLowerCase())); addEventListener('blur', upAll); document.addEventListener('visibilitychange', () => document.hidden && upAll());
  new ResizeObserver(([r]) => { const s = r.contentRect.width >= 430 ? 2 : 1; if (r.contentRect.width && s !== span) { upAll(); span = s; oct = Math.min(oct, 7 - span); drawKeys(); } }).observe($('kb'));

  // knoppen en teksten
  const cent = c => Math.abs(c) < .5 ? '0' : (c > 0 ? '+' : '\u2212') + Math.abs(c).toFixed(0);
  const nameIn = (pc, r) => QC.show(QC.nameOf(pc, QC.fifth(r)));
  const info = () => { const T = tunings.find(x => x.id === tuning), k = QC.pc(QC.tonic());
    for (const b of el.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', b.dataset.t === tuning); for (const b of el.querySelectorAll('[data-i]')) b.setAttribute('aria-pressed', b.dataset.i === inst); for (const b of el.querySelectorAll('[data-hz]')) b.setAttribute('aria-pressed', +b.dataset.hz === a4);
    $('tx').textContent = T.uitleg; $('cl').textContent = `Afwijking van gelijkzwevend in cent (honderdste halve toon), berekend vanaf ${nameIn(tRoot, tRoot)}`; $('ct').innerHTML = QC.scale().map(n => { const c = pcCol(QC.pc(n)); return `<div style="background:${c};color:${on(c)}">${H(n)}<span>${cent(devOf(QC.pc(n)))}</span></div>`; }).join('');
    $('wolf').style.display = WOLF[tuning] ? '' : 'none'; $('a4').value = a4; $('a4t').textContent = Math.round(a4); $('rv').value = Math.round(reverb * 100); $('rvt').textContent = Math.round(reverb * 100) + '%'; $('fol').checked = follow;
    $('dr').textContent = drone ? 'Bourdon uit' : 'Bourdon aan'; $('dr').setAttribute('aria-pressed', !!drone); $('df').setAttribute('aria-pressed', !!droneFifth); $('dt').textContent = `Een liggende ${H(QC.tonic())} om overheen te spelen. Schuift mee met de toonsoort.`; };
  const NM = { vleugel: 'vleugel', klarinet: 'klarinet', trompet: 'trompet', tuba: 'tuba', bas: 'bas', drums: 'drums' };
  const rec = () => { $('real').checked = real; $('wt').style.display = inst === 'wavetable' ? '' : 'none'; const b = Object.entries(busy), f = Object.keys(failed).filter(p => !got[p] && !busy[p]), g = Object.keys(got);
    $('rs').textContent = !real ? 'Uit: alles wordt berekend. Scheelt zo\'n 3 MB aan data.' : b.length ? `Laden: ${b.map(([p, s]) => `${NM[p]} ${s.n} van ${s.of}`).join(', ')}. Tot die tijd hoor je de berekende klank.` : f.length ? `Niet geladen: ${f.map(p => NM[p]).join(', ')}. Je hoort de berekende klank. Zet het vinkje uit en weer aan om het opnieuw te proberen.` : g.length ? `Klaar: ${g.map(p => NM[p]).join(', ')}. De rest laadt zodra je hem kiest.` : 'Opnames laden na je eerste tik op een toon of akkoord.'; };
  QC.on('opname', rec); QC.on('instrument', rec); $('real').onchange = e => A.setReal(e.target.checked); $('wp').value = wtPos * 100; $('wm').value = wtMove * 100;
  $('wp').oninput = e => { wtPos = e.target.value / 100; QC.save('au-wtpos', wtPos); }; $('wm').oninput = e => { wtMove = e.target.value / 100; QC.save('au-wtmove', wtMove); }; for (const i of ['wp', 'wm']) $(i).onchange = () => note(48 + QC.pc(QC.tonic()), { dur: 1.8 });
  const quiet = () => { timers.forEach(clearTimeout); timers = []; $('now').textContent = ''; };
  stopHooks.push(() => { quiet(); for (const h of held.values()) light(h.m, -1); held.clear(); info(); });
  // vergelijk: zelfde tonen in twee stemmingen, op een kaal geluid want daar hoor je de zwevingen
  const seq = steps => { quiet(); ensure(); for (const v of [...live]) if (v.cmp) kill(v); const t0 = now() + .06; steps.forEach(([midis, eq, txt], k) => { for (const m of midis) { const v = note(m, { t: t0 + k * 2.3, dur: 2.1, vel: .62, inst: 'vergelijk', cents: eq == null ? 0 : devOf(m, eq) - devOf(m) }); if (v) v.cmp = true; } timers.push(setTimeout(() => $('now').textContent = txt, k * 2300 + 60)); }); timers.push(setTimeout(quiet, steps.length * 2300 + 400)); };
  $('cmp').onclick = () => { const r = 48 + QC.pc(QC.tonic()), ch = [r, r + (QC.state.mode === 'min' ? 15 : 16), r + 19, r + 24], other = tuning === 'gelijk' ? 'rein' : tuning, nm = tunings.find(x => x.id === other).naam, third = ch[1], rt = tuning === 'gelijk' ? rootFor() : tRoot, d = devOf(third, other, rt) - devOf(r, other, rt), txt = `Nu: ${nm}. De terts is ${Math.abs(d) < .5 ? 'even groot' : Math.abs(d).toFixed(0) + ' cent ' + (d > 0 ? 'groter' : 'kleiner')}.`;
    if (tuning === 'gelijk') { const old = tRoot; tRoot = rt; seq([[ch, 'gelijk', 'Nu: Gelijkzwevend. Let op het trillen.'], [ch, 'rein', txt], [ch, 'gelijk', 'Nu: Gelijkzwevend.'], [ch, 'rein', txt]]); tRoot = old; } else seq([[ch, 'gelijk', 'Nu: Gelijkzwevend.'], [ch, null, txt], [ch, 'gelijk', 'Nu: Gelijkzwevend.'], [ch, null, txt]]); };
  $('wolf').onclick = () => { const [a, b] = WOLF[tuning], r = 48 + tRoot, w = devOf(r + b) - devOf(r + a) - 1.955, g = `${nameIn(mod(r, 12), tRoot)} met ${nameIn(mod(r + 7, 12), tRoot)}`; seq([[[r, r + 7], null, `Nu: een nette kwint, ${g}.`], [[r + a, r + b], null, `Nu: de valse kwint, ${nameIn(mod(r + a, 12), tRoot)} met ${nameIn(mod(r + b, 12), tRoot)}, ${Math.abs(w).toFixed(0)} cent te ${w > 0 ? 'groot' : 'klein'}.`]]); };
  el.addEventListener('click', e => { const b = e.target.closest('button'), d = b?.dataset; if (!d) return; if (d.i) { setInstrument(d.i); QC.playChord ? QC.playChord(QC.diatonic()[0]) : chord(QC.voice(QC.diatonic()[0]), { dur: 1.4 }); } else if (d.t) { quiet(); for (const v of [...live]) if (v.cmp) kill(v); uiTune(d.t); QC.save('au-stem', d.t); } else if (d.hz) pitch(+d.hz); });
  const pitch = hz => { setA4(hz); QC.save('au-a4', hz); };
  $('a4').oninput = e => pitch(+e.target.value); $('rv').oninput = e => { setReverb(e.target.value / 100); QC.save('au-galm', reverb); $('rvt').textContent = e.target.value + '%'; };
  $('a4').onchange = () => { if (!drone) note(69, { dur: 1 }); };
  $('fol').onchange = e => { follow = e.target.checked; QC.save('au-volg', follow); uiTune(tuning); };
  $('dr').onclick = () => { setDrone(!drone); info(); }; $('df').onclick = () => { droneFifth = !droneFifth; QC.save('au-kwint', droneFifth); tuneDrone(); info(); };
  $('stop').onclick = () => { QC.band?.stop?.(); stopAll(); };
  QC.on('state', () => { if (uiTuning && follow && tRoot !== rootFor()) uiTune(tuning); tuneDrone(); drawKeys(); info(); if (!raf) paint(); }); QC.on('tuning', info); QC.on('instrument', info);

  // beeld: twaalf bladen in kwintenvolgorde, golfvorm op het label
  const cv = $('cv'), g = cv.getContext('2d'), lev = new Float32Array(12), raw = new Float32Array(12); let raf = 0, vis = false, last = 0, peak = .02, fd, td;
  const measure = () => { raw.fill(0); if (!analyser) return; fd ??= new Float32Array(analyser.frequencyBinCount); td ??= new Float32Array(2048); if (fd.length !== analyser.frequencyBinCount) fd = new Float32Array(analyser.frequencyBinCount); analyser.getFloatFrequencyData(fd); analyser.getFloatTimeDomainData(td);
    const bw = ctx.sampleRate / analyser.fftSize; for (let i = Math.ceil(60 / bw), e = Math.min(fd.length - 2, 2200 / bw); i < e; i++) { const b = fd[i]; if (b < -78 || b < fd[i - 1] || b <= fd[i + 1]) continue; // alleen pieken, met interpolatie tussen de bakjes
      const a = fd[i - 1], c = fd[i + 1], q = a - 2 * b + c, f = (i + (Number.isFinite(q) && q ? .5 * (a - c) / q : 0)) * bw, m = 69 + 12 * Math.log2(f / a4); raw[QC.fifth(mod(Math.round(m), 12))] += 10 ** (b / 20) * Math.min(1, 500 / f); }
    peak = Math.max(.012, peak * .985, ...raw); };
  const paint = () => { const W = cv.clientWidth; if (!W) return; const dpr = Math.min(2, devicePixelRatio || 1), P = Math.round(W * dpr); if (cv.width !== P) cv.width = cv.height = P; g.setTransform(P / 400, 0, 0, P / 400, P / 2, P / 2); g.clearRect(-200, -200, 400, 400);
    g.fillStyle = '#17120d'; g.beginPath(); g.arc(0, 0, 199, 0, 7); g.fill(); g.strokeStyle = '#4a3f31'; g.lineWidth = 1; for (const r of [92, 120, 148]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const key = QC.fifth(QC.pc(QC.tonic())), off = QC.state.top ? -QC.state.key : 0, inScale = new Map(QC.scale().map(n => [QC.pc(n), n]));
    for (let i = 0; i < 12; i++) { const a = (i + off) * Math.PI / 6 - Math.PI / 2, w = .235, l = lev[i], pc = QC.pcAt(i), R = 66 + 100 * l; g.fillStyle = QC.COLORS[i]; g.globalAlpha = .3; g.beginPath(); g.arc(0, 0, 70, a - w, a + w); g.arc(0, 0, 64, a + w, a - w, true); g.fill(); g.globalAlpha = 1; if (l > .02) { g.beginPath(); g.arc(0, 0, R, a - w, a + w); g.arc(0, 0, 64, a + w, a - w, true); g.fill(); }
      g.fillStyle = l > .25 ? '#fff' : inScale.has(pc) ? '#fff1cf' : '#9a8a70'; g.font = `900 ${i === key ? 27 : 21}px "Big Shoulders Display",Impact,sans-serif`; g.fillText(QC.show(inScale.get(pc) || QC.KEYS[i].maj), 182 * Math.cos(a), 182 * Math.sin(a)); }
    g.fillStyle = '#cf2e1b'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.strokeStyle = '#fff6dd'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); let s = 0; if (td) for (let i = 1; i < 1000; i++) if (td[i - 1] < 0 && td[i] >= 0) { s = i; break; }
    for (let i = 0; i <= 90; i++) { const x = i / 90 * 2 - 1, y = td ? clamp(td[s + i * 9] * 95, -34, 34) * (1 - x * x) : 0; g.lineTo(x * 48, y); } g.stroke(); };
  const loop = t => { raf = 0; if (!vis || el.closest('[hidden]')) return; raf = requestAnimationFrame(loop); if (QC.reduced() && t - last < 250) return; last = t; measure(); for (let i = 0; i < 12; i++) { const x = Math.sqrt(raw[i] / peak); lev[i] += (x - lev[i]) * (x > lev[i] ? .5 : .14); } paint(); };
  new IntersectionObserver(([x]) => { vis = x.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(cv); document.fonts?.ready.then(() => paint());
  drawKeys(); info(); rec();
}
}

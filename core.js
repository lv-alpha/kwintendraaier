'use strict';
// Kern: muziektheorie, state, events en de cirkel zelf. Alles hangt aan window.QC.
const QC = window.QC = {};
{
const L = {}; // events
QC.on = (ev, f) => { (L[ev] ??= new Set()).add(f); return () => L[ev].delete(f); };
QC.emit = (ev, d) => { for (const f of [...(L[ev] || [])]) try { f(d); } catch (e) { console.error(e); } };
QC.load = (k, d) => { try { const v = localStorage.getItem('qc-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
QC.save = (k, v) => { try { localStorage.setItem('qc-' + k, JSON.stringify(v)); } catch {} };
QC.esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
QC.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
QC.reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- theorie ---- positie i op de cirkel: 0=C 1=G 2=D 3=A 4=E 5=B 6=Fis 7=Des 8=As 9=Es 10=Bes 11=F
const MAJ = ['C','G','D','A','E','B','F#','Db','Ab','Eb','Bb','F'];
const MIN = ['A','E','B','F#','C#','G#','D#','Bb','F','C','G','D'];
const DIM = ['B','F#','C#','G#','D#','A#','E#','C','G','D','A','E'];
const mod = QC.mod = (n, m) => ((n % m) + m) % m;
const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
QC.pc = name => { const m = /^([A-G])([#b]*)/.exec(name); return m ? mod(BASE[m[1]] + [...m[2]].reduce((a, c) => a + (c === '#' ? 1 : -1), 0), 12) : null; };
QC.fifth = pc => mod(pc * 7, 12);           // pitchclass -> positie op de cirkel
QC.pcAt = i => mod(i * 7, 12);              // positie -> pitchclass van de majeurtoon
QC.KEYS = MAJ.map((maj, i) => ({ i, maj, min: MIN[i], dim: DIM[i], pc: QC.pc(maj), minPc: QC.pc(MIN[i]), dimPc: QC.pc(DIM[i]), acc: i <= 6 ? i : i - 12 }));
QC.COLORS = ['#e8432e','#ee7326','#f2a922','#d9c62b','#8fb935','#3d9b57','#1f9a94','#2683b8','#3f62bb','#7a55ad','#b04a98','#d63c6c'];
const LET = 'CDEFGAB';
QC.MODES = { maj: [0,2,4,5,7,9,11], min: [0,2,3,5,7,8,10], lydisch: [0,2,4,6,7,9,11], mixolydisch: [0,2,4,5,7,9,10], dorisch: [0,2,3,5,7,9,10], frygisch: [0,1,3,5,7,8,10], locrisch: [0,1,3,5,6,8,10], harmonisch: [0,2,3,5,7,8,11] };
QC.spell = (tonic, steps) => { const l = LET.indexOf(tonic[0]), p = QC.pc(tonic); return steps.map((s, k) => { const L1 = LET[(l + k) % 7]; let d = mod(p + s - BASE[L1], 12); if (d > 6) d -= 12; return L1 + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)); }); };
QC.tonic = (i = QC.state.key, mode = QC.state.mode) => mode === 'min' ? MIN[i] : MAJ[i];
QC.scale = (i = QC.state.key, mode = QC.state.mode) => QC.spell(QC.tonic(i, mode), QC.MODES[mode]);
QC.CH = { maj: [0,4,7], min: [0,3,7], dim: [0,3,6], aug: [0,4,8], '7': [0,4,7,10], maj7: [0,4,7,11], m7: [0,3,7,10], m7b5: [0,3,6,10], dim7: [0,3,6,9], sus4: [0,5,7], sus2: [0,2,7], '6': [0,4,7,9], m6: [0,3,7,9], add9: [0,4,7,14], '9': [0,4,7,10,14], maj9: [0,4,7,11,14], m9: [0,3,7,10,14] };
const SUF = { maj: '', min: 'm', dim: '°', aug: '+', '7': '7', maj7: 'maj7', m7: 'm7', m7b5: 'ø7', dim7: '°7', sus4: 'sus4', sus2: 'sus2', '6': '6', m6: 'm6', add9: 'add9', '9': '9', maj9: 'maj9', m9: 'm9' };
QC.SUF = SUF;
QC.chord = (root, q = 'maj') => ({ root, q, rootPc: QC.pc(root), name: root + SUF[q], pcs: QC.CH[q].map(s => mod(QC.pc(root) + s, 12)) });
QC.parse = txt => { // 'F#m7' -> akkoord of null
  const m = /^\s*([A-Ga-g])([#♯b♭]?)(.*?)\s*$/.exec(txt); if (!m) return null;
  let r = m[3].replace(/\/.*$/, '').replace(/^\((.*)\)$/, '$1'); const root = m[1].toUpperCase() + m[2].replace('♯', '#').replace('♭', 'b');
  const map = { '': 'maj', M: 'maj', maj: 'maj', m: 'min', min: 'min', '-': 'min', dim: 'dim', '°': 'dim', o: 'dim', aug: 'aug', '+': 'aug', '7': '7', maj7: 'maj7', M7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7', m7: 'm7', min7: 'm7', '-7': 'm7', 'ø': 'm7b5', 'ø7': 'm7b5', m7b5: 'm7b5', dim7: 'dim7', '°7': 'dim7', sus: 'sus4', sus4: 'sus4', sus2: 'sus2', '6': '6', m6: 'm6', add9: 'add9', '9': '9', maj9: 'maj9', m9: 'm9' };
  return r in map ? QC.chord(root, map[r]) : null; };
const ROM = { maj: ['I','ii','iii','IV','V','vi','vii°'], min: ['i','ii°','III','iv','v','VI','VII'] };
const Q3 = { maj: ['maj','min','min','maj','maj','min','dim'], min: ['min','dim','maj','min','min','maj','maj'] };
const Q7 = { maj: ['maj7','m7','m7','maj7','7','m7','m7b5'], min: ['m7','m7b5','maj7','m7','m7','maj7','7'] };
const FUN = { maj: 'TSTSDTD', min: 'TSTSDSD' }; // tonica, subdominant, dominant
QC.diatonic = (i = QC.state.key, mode = QC.state.mode, sevenths = false) => QC.scale(i, mode).map((n, d) => ({ ...QC.chord(n, (sevenths ? Q7 : Q3)[mode][d]), roman: ROM[mode][d], degree: d, func: FUN[mode][d] }));
QC.isMin = q => ['min','m7','m6','m9'].includes(q); QC.isDim = q => ['dim','dim7','m7b5'].includes(q);
QC.place = (rootPc, q) => QC.isDim(q) ? { i: QC.fifth(rootPc + 1), ring: 'dim' } : QC.isMin(q) ? { i: QC.fifth(rootPc + 3), ring: 'min' } : { i: QC.fifth(rootPc), ring: 'maj' };
QC.chordAt = (i, ring) => QC.chord(QC.KEYS[i][ring], ring);
QC.voice = (ch, prev) => { // ligging rond c', met vloeiende stemvoering naar prev (array midi)
  const c = prev?.length ? prev.reduce((a, b) => a + b, 0) / prev.length : 63; let best, bs = 1e9;
  const iv = QC.CH[ch.q].map(s => s % 12).slice(0, 5);
  for (let inv = 0; inv < iv.length; inv++) for (const o of [36, 48, 60, 72]) {
    const v = iv.map((s, k) => o + ch.rootPc + s + (k < inv ? 12 : 0)).sort((a, b) => a - b); if (v[0] < 50 || v.at(-1) > 81) continue;
    const sc = prev?.length ? v.reduce((a, n) => a + Math.min(...prev.map(p => Math.abs(p - n))), 0) + Math.abs(v.reduce((a, b) => a + b, 0) / v.length - c) * .4 : Math.abs(v.reduce((a, b) => a + b, 0) / v.length - c) + inv * .5;
    if (sc < bs) { bs = sc; best = v; } }
  return best; };
QC.nameOf = (pc, i = QC.state.key) => { // spelling passend bij positie i
  const s = QC.scale(i, 'maj').find(n => QC.pc(n) === mod(pc, 12)); return s || (QC.KEYS[i].acc < 0 ? ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'] : ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])[mod(pc, 12)]; };
QC.show = n => { // weergave van noot of akkoordnaam: tekens of Nederlandse namen (Bes, Fis)
  const m = /^([A-G])([#b]*)(.*)$/.exec(n); if (!m) return n;
  if (QC.state.nl && m[2]) { let r = m[1]; for (const c of m[2]) r += c === '#' ? 'is' : (/^[AE]$/.test(r) ? 's' : 'es'); return r + (m[3] && /^[a-z]/.test(m[3]) ? '\u202f' : '') + m[3]; }
  return m[1] + m[2].replace(/#/g, '♯').replace(/b/g, '♭') + m[3]; };
QC.keyName = (i = QC.state.key, mode = QC.state.mode) => { const t = QC.show(QC.tonic(i, mode)); return mode === 'min' ? t[0].toLowerCase() + t.slice(1) + ' klein' : t + ' groot'; };
QC.accText = i => { const a = QC.KEYS[i].acc; return a === 0 ? 'geen voortekens' : `${Math.abs(a)} ${a > 0 ? (a === 1 ? 'kruis' : 'kruisen') : (a === -1 ? 'mol' : 'mollen')}`; };

// ---- state ----
QC.state = Object.assign({ key: 0, mode: 'maj', nl: false, top: false, sev: false }, QC.load('state', {}));
QC.setState = o => { const old = { ...QC.state }; Object.assign(QC.state, o); QC.save('state', QC.state); QC.emit('state', { old }); };
const hist = []; QC.canUndo = () => hist.length > 0;
QC.setKey = (i, mode = QC.state.mode) => { i = mod(i, 12); if (i === QC.state.key && mode === QC.state.mode) return; hist.push([QC.state.key, QC.state.mode]); QC.setState({ key: i, mode }); QC.emit('key', { i, mode }); };
QC.undoKey = () => { const h = hist.pop(); if (h) { QC.setState({ key: h[0], mode: h[1] }); QC.emit('key', { i: h[0], mode: h[1] }); } };

// ---- cirkel ----
const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('wheel');
const S = QC.svg = (tag, at = {}, par) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); par?.append(e); return e; };
const R = { maj: [352, 484], min: [252, 348], dim: [184, 248] };
const pol = (r, deg) => [r * Math.sin(deg * Math.PI / 180), -r * Math.cos(deg * Math.PI / 180)];
const arc = (r0, r1, a0, a1) => { const p = [pol(r1, a0), pol(r1, a1), pol(r0, a1), pol(r0, a0)].map(q => q.map(v => v.toFixed(1)).join()); return `M${p[0]}A${r1} ${r1} 0 0 1 ${p[1]}L${p[2]}A${r0} ${r0} 0 0 0 ${p[3]}Z`; };
S('circle', { r: 508, fill: '#17120d' }, svg); for (const r of [500, 494, 489]) S('circle', { r, fill: 'none', stroke: '#4a3f31', 'stroke-width': 1.5 }, svg);
const disc = S('g', {}, svg), segs = {}, center = S('g', {}, svg), layer = S('g', { 'pointer-events': 'none' }, svg);
let ang = 0, target = 0, spin = 0, raf = 0, marks = [], labelFn = null, colorFn = null, cap = null, play = null, plain = false;
for (const ring of ['maj', 'min', 'dim']) for (let i = 0; i < 12; i++) {
  const g = S('g', { class: 'seg', tabindex: 0, role: 'button' }, disc), [r0, r1] = R[ring];
  const p = S('path', { d: arc(r0, r1, i * 30 - 14.55, i * 30 + 14.55) }, g), [x, y] = pol((r0 + r1) / 2, i * 30);
  const t = S('g', {}, g), a = S('text', { 'font-size': { maj: 62, min: 40, dim: 25 }[ring] }, t), b = S('text', { 'font-size': { maj: 34, min: 26, dim: 20 }[ring], y: ring === 'maj' ? 42 : 29 }, t);
  segs[ring + i] = { p, t, a, b, x, y, g };
  const hit = () => { const ch = QC.chordAt(i, ring), d = { i, ring, ...ch }; if (cap) cap(d); else QC.emit('pick', d); };
  g.addEventListener('click', hit); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
}
S('circle', { r: 176, fill: '#cf2e1b' }, center); S('circle', { r: 168, fill: 'none', stroke: '#fff6dd', 'stroke-width': 2 }, center);
const ctop = S('text', { y: -62, 'font-size': 58, fill: '#fff6dd' }, center), staff = S('g', { transform: 'translate(0 22)' }, center), csub = S('text', { y: 112, 'font-size': 27, fill: '#fff6dd' }, center);
let ctext = null;
const SH = [0, 3, -1, 2, 5, 1, 4], FL = [4, 1, 5, 2, 6, 3, 7]; // stand op de balk, in halve lijnafstand
const drawCenter = () => {
  const { key, mode } = QC.state; ctop.textContent = ctext ? ctext[0] : QC.keyName(); csub.textContent = ctext ? ctext[1] || '' : QC.accText(key); staff.textContent = '';
  const long = ctop.textContent.length; ctop.setAttribute('font-size', long > 13 ? 38 : long > 9 ? 48 : 58); csub.setAttribute('font-size', csub.textContent.length > 20 ? 21 : 27);
  staff.style.display = ctext && ctext[2] === false ? 'none' : ''; if (ctext && ctext[2] === false) return;
  for (let k = 0; k < 5; k++) S('line', { x1: -112, x2: 112, y1: -30 + k * 15, y2: -30 + k * 15, stroke: '#fff6dd', 'stroke-width': 2 }, staff);
  S('text', { x: -86, y: 4, 'font-size': 62, fill: '#fff6dd', style: "font-family:'Noto Music',serif;font-weight:400" }, staff).textContent = '𝄞';
  const a = QC.KEYS[key].acc; for (let k = 0; k < Math.abs(a); k++) S('text', { x: -48 + k * 24, y: -30 + (a > 0 ? SH : FL)[k] * 7.5 - (a > 0 ? 12.5 : 12), 'font-size': 38, fill: '#fff6dd', style: "font-family:'Noto Music',sans-serif;font-weight:400" }, staff).textContent = a > 0 ? '♯' : '♭'; };
const dark = c => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * .27 + 14); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11); };
const draw = QC.redraw = () => {
  const dia = {}; for (const c of QC.diatonic()) { const p = QC.place(c.rootPc, c.q); dia[p.ring + p.i] = c.roman; }
  const mk = {}; for (const m of marks) mk[m.ring + m.i] = m;
  for (const ring of ['maj', 'min', 'dim']) for (let i = 0; i < 12; i++) {
    const s = segs[ring + i], k = ring + i, base = colorFn?.(i, ring) || QC.COLORS[i], m = mk[k], on = marks.length ? !!m : plain || k in dia;
    const f = m?.color || base; s.p.setAttribute('fill', on ? f : dark(f[0] === '#' ? f : QC.COLORS[i])); const isPlay = play && play.i === i && play.ring === ring;
    s.p.setAttribute('stroke', isPlay ? '#fff' : 'none'); s.p.setAttribute('stroke-width', 10);
    const nm = QC.show(QC.KEYS[i][ring] + SUF[ring]), txt = labelFn?.(i, ring) ?? nm, sub = m?.label ?? (marks.length || plain ? '' : dia[k] || '');
    const c = on ? (f[0] === '#' && lum(f) < 118 ? '#fff' : '#17120d') : '#cbbfae'; s.a.textContent = txt; s.b.textContent = sub; s.a.setAttribute('fill', c); s.b.setAttribute('fill', c);
    const sz = { maj: 62, min: 40, dim: 25 }[ring], n = String(txt).length; s.a.setAttribute('font-size', n > 6 ? sz * .45 : n > 4 ? sz * .62 : n > 3 ? sz * .78 : sz); s.a.setAttribute('y', sub ? { maj: -14, min: -11, dim: -8 }[ring] : 0); s.b.setAttribute('y', { maj: 38, min: 25, dim: 15 }[ring]);
    s.g.setAttribute('aria-label', `${nm}${sub ? ', ' + sub : ''}`); }
  drawCenter(); };
const place = () => { disc.setAttribute('transform', `rotate(${ang})`); layer.setAttribute('transform', `rotate(${ang})`); for (const k in segs) { const s = segs[k]; s.t.setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${-ang})`); } };
const step = () => { const d = target - ang; if (Math.abs(d) < .1 || QC.reduced()) { ang = target; raf = 0; place(); spin && spin(); spin = 0; return; } ang += d * .13; place(); raf = requestAnimationFrame(step); };
const W = QC.wheel = {
  R, pol, arc, svg, layer,
  // marks: [{i, ring:'maj'|'min'|'dim', color?, label?}] ; [] = terug naar de toonsoortweergave
  mark(l) { marks = l; draw(); }, plain(b) { plain = b; draw(); }, labels(f) { labelFn = f; draw(); }, colors(f) { colorFn = f; draw(); },
  center(big, small, showStaff = true) { ctext = big == null ? null : [big, small, showStaff]; drawCenter(); },
  playing(i, ring) { play = i == null ? null : { i, ring }; draw(); },
  pulse(i, ring = 'maj') { const p = segs[ring + mod(i, 12)].p; if (!QC.reduced()) p.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 450 }); },
  capture(f) { cap = f; }, get captured() { return !!cap; },
  // lijn of veelhoek door posities; pts = posities (mogen gebroken zijn)
  path(pts, o = {}) { const r = o.r ?? 340, d = pts.map((i, k) => (k ? 'L' : 'M') + pol(r, i * 30).map(v => v.toFixed(1)).join()).join('') + (o.close ? 'Z' : ''); return S('path', { d, fill: o.fill || 'none', stroke: o.color || '#fff', 'stroke-width': o.width || 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: o.opacity ?? 1, ...(o.dash ? { 'stroke-dasharray': o.dash } : {}) }, layer); },
  clearLayer() { layer.textContent = ''; },
  rotateTo(deg, instant) { return new Promise(r => { spin && spin(); spin = r; target = deg; if (instant) ang = deg; if (!raf) raf = requestAnimationFrame(step); }); }, get angle() { return ang; }, get target() { return target; },
  setAngle(deg) { cancelAnimationFrame(raf); raf = 0; ang = target = deg; place(); },
  home() { let t = QC.state.top ? -QC.state.key * 30 : 0; t += Math.round((ang - t) / 360) * 360; return W.rotateTo(t); },
  reset() { marks = []; labelFn = colorFn = cap = ctext = play = null; plain = false; layer.textContent = ''; draw(); W.home(); } };
QC.on('state', () => { draw(); if (!cap) W.home(); });
// ---- register van functies ----
QC.fns = []; QC.fn = d => QC.fns.push(d);
draw(); place(); W.setAngle(QC.state.top ? -QC.state.key * 30 : 0); document.fonts?.ready.then(draw);
}

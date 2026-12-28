'use strict';
// Akkoordenbegeleiding: stijlen, schema's, planner op de audioklok en bediening. Vult QC.band.
{
const A = () => QC.audio, W = QC.wheel, mod = QC.mod, H = n => QC.show(n), rnd = Math.random, pick = a => a[rnd() * a.length | 0];

// ---- stijlen ---- Elke tekst is een maat in zestienden (16 tekens in 4/4, 12 in 3/4 en 6/8).
// Drums en akkoorden: X hard, x gewoon, o zacht, - aanhouden, > alvast het volgende akkoord.
// Bas: R grondtoon, 3 5 6 7 8 akkoordtrap, f kwint eronder, a aanloop, > volgende grondtoon. Arp: index in de ligging.
// Meer teksten per partij wisselen elkaar per maat af. fill vervangt de tweede helft van de laatste maat.
const ST = {
  pop: { naam: 'Pop', uitleg: 'Rechte achtsten, voor bijna alles.', bpm: 104, sw: 0,
    d: { kick: ['x.....x.x.......', 'x.....x.x.x.....'], snare: ['....X.......X...'], hat: ['x.o.x.o.x.o.x.o.', 'x.o.x.o.x.o.x...'], open: ['................', '..............x.'] },
    b: ['R-----R-R---5-a-'], c: ['X---x---X---x---', 'X---x-x---x-x---'], a: ['0.1.2.1.3.1.2.1.'], fill: { snare: '........x.x.x.xX', tom: '...........x.x..' } },
  rock: { naam: 'Rock', uitleg: 'Achtsten op de bas en een snare die er zin in heeft.', bpm: 126, sw: 0,
    d: { kick: ['X.......X.x.....', 'X.....x...x.....'], snare: ['....X.......X...'], hat: ['X.x.X.x.X.x.X.x.'] },
    b: ['R-R-R-R-R-R-R-a-'], c: ['X-----x-X---x-x-', 'X--.x-x-..x-X---'], a: ['0.2.1.2.3.2.1.2.'], fill: { snare: '........XxXx....', tom: '............XxXx', kick: '........x...x...' } },
  ballad: { naam: 'Ballad', uitleg: 'Langzaam, breed en met veel ruimte om te zingen.', bpm: 70, sw: 0,
    d: { kick: ['x.........x.....', 'x......x..x.....'], rim: ['....x.......x...'], hat: ['o.o.x.o.o.o.x.o.'] },
    b: ['R---------5---a-', 'R-------5-----a-'], c: ['x---------------', 'x-------x-------'], a: ['0.1.2.3.4.3.2.1.'], fill: { tom: '..........x.x.xx', snare: '........o...o...' } },
  bossa: { naam: 'Bossa nova', uitleg: 'Zachte clave op de rand van de snare, bas in kwinten.', bpm: 132, sw: 0,
    d: { kick: ['x.....o.x.....o.'], rim: ['x.....x.....x...', '....x.....x.....'], shaker: ['x.o.x.o.x.o.x.o.'] },
    b: ['R-----5-5----->-', 'R-----5-8----->-'], c: ['x---x-....x---..', '..x---..x-....>-'], a: ['..2...1...3...2.'], fill: { rim: '........x..x..x.', shaker: '........x.x.x.x.' } },
  swing: { naam: 'Swing', uitleg: 'Wandelende bas die elk volgend akkoord aankondigt.', bpm: 150, sw: 1, short: 1,
    d: { ride: ['x...X.x.x...X.x.'], hat: ['....x.......x...'], kick: ['o...o...o...o...'], snare: ['..............o.', '......o.........', '................', '..........o.....'] },
    b: 'walk', c: ['x-....x-........', '......x-......>-', '..x-........x-..', '......x---......'], a: ['....2.3.....1.2.'], fill: { snare: '........o.x.o.xX', kick: '..............x.' } },
  shuffle: { naam: 'Blues shuffle', uitleg: 'Slepende triolen met een boogiebas.', bpm: 112, sw: 1,
    d: { kick: ['x.....x.x.......', 'x.......x.x.....'], snare: ['....X.......X...', '....X.....o.X...'], hat: ['x.o.x.o.x.o.x.o.'] },
    b: ['R-R-3-3-5-5-6-5-', 'R-R-3-3-5-6-5-a-'], c: ['X-..x-x-X-..x-x-', 'X-..x-x-..x-x-..'], a: ['0.1.2.1.3.2.1.0.'], fill: { snare: '........x.xxx.xX', tom: '..........x...x.' } },
  wals: { naam: 'Wals', uitleg: 'Hoem-pa-pa in drieën, geschikt voor sokken op parket.', bpm: 138, meter: '3/4', sw: 0,
    d: { kick: ['x...........'], ride: ['x...o...o...', 'x...o...o.o.'], snare: ['....o...o...'] },
    b: ['R-------....', '5-------..a-'], c: ['....x--.x--.'], a: ['0.1.2.3.2.1.'], fill: { snare: '......x.x.xx', tom: '........x...' } },
  reggae: { naam: 'Reggae', uitleg: 'One drop: de klap valt op drie, de gitaar ertussenin.', bpm: 78, sw: .35, sw16: 1, short: 1,
    d: { kick: ['........X.......'], rim: ['........X.......', '........X..x....'], hat: ['x.x.x.x.x.x.x.x.', 'x.x.x.xox.x.x.x.'] },
    b: ['R--.R-3-5---....', '..R-R-5-3---R-..'], c: ['..X...x...X...x.', '..X...x...X...xx'], a: ['...1...2...1...2'], fill: { snare: '........x..x..x.', tom: '..........xx..xx' } },
  funk: { naam: 'Funk', uitleg: 'Zestienden met gaten. De gaten zijn het belangrijkst.', bpm: 100, sw: .2, sw16: 1, short: 1,
    d: { kick: ['X..x..x...x..x..', 'X.x.......x..x..'], snare: ['....X..o.o..X..o', '....X..o.o..X.o.'], hat: ['x.oxx.oxx.oxx.ox'] },
    b: ['R-.R..8.7.R.5.a.', 'R-.R..5-..7.8.a.'], c: ['..x..xx...x..x..', 'X..x......xx..x.'], a: ['....3..2....1.2.'], fill: { snare: '........x.xxo.xX', kick: '.........x...x..', tom: '...........x.x..' } },
  disco: { naam: 'Disco', uitleg: 'Kick op elke tel, octaafbas, bal aan het plafond.', bpm: 118, sw: 0,
    d: { kick: ['X...X...X...X...'], clap: ['....X.......X...'], hat: ['x.....x.x.....x.', 'xox...xox.x...xo'], open: ['..x...x...x...x.'] },
    b: ['R-8-R-8-R-8-R-8-', 'R-8-R-8-R-8-5-a-'], c: ['x--x--x---x-x---', 'x--x--x-x-x-x---'], a: ['0123012301230123'], fill: { snare: '........xxxxxxxX', kick: '........x...x...' } },
  hoempa: { naam: 'Mars en hoempa', uitleg: 'De tuba links, de rest rechts, polonaise er dwars doorheen.', bpm: 116, sw: 0, short: 1,
    d: { kick: ['X.......X.......'], snare: ['....x.oo....x.oo', '....x.oo..x.x...'], crash: ['x...............', '................', '................', '................'] },
    b: ['R---....f---....', 'R---....f---5-a-'], c: ['....X-......X-..', '....X-......x-x-'], a: ['0.1.2...3.2.1...'], fill: { snare: '........xoxoxxxX', kick: '........x...x...' } },
  zesacht: { naam: '6/8 ballad', uitleg: 'Wiegend in twee keer drie, voor het grote gebaar.', bpm: 58, meter: '6/8', sw: 0,
    d: { kick: ['x.........o.', 'x...x.....x.'], snare: ['......X.....'], hat: ['x.o.o.x.o.o.'] },
    b: ['R-----5---a-', 'R---R-5---a-'], c: ['x-----x-----', 'x---------x-'], a: ['0.1.2.3.2.1.'], fill: { snare: '......x.xxxx', tom: '.......x..xx' } },
  soul: { naam: 'Slow soul', uitleg: 'Achterover leunen, vooral op tel twee en vier.', bpm: 72, sw: .5, sw16: 1,
    d: { kick: ['X......x.x......', 'X..x...x.x....o.'], snare: ['....X.......X...', '....X..o....X...'], hat: ['x.x.x.xox.x.x.x.'] },
    b: ['R------R5-..6-a-', 'R-----5-8---5-a-'], c: ['X-------..x-x---', 'X-----x-..x-----'], a: ['..2.3.2...1.2...'], fill: { snare: '........o.x.xxoX', tom: '...........x..xx' } },
  tango: { naam: 'Tango', uitleg: 'Streng marcato, daarna een plotselinge blik opzij.', bpm: 122, sw: 0, short: 1,
    d: { kick: ['x...x...x...x...', 'X.....x.....x...'], snare: ['..............xx', '............x.xx'], rim: ['x.......x.......'] },
    b: ['R---5---R---5-a-', 'R-----5-----a-..'], c: ['X-..x-..X-..x-x-', 'X-----X-----X-..'], a: ['0...2.1.3...2.1.'], fill: { snare: '........x.x.xxxX', kick: '........x...x...' } },
  polka: { naam: 'Countrypolka', uitleg: 'Treintjesritme op de snare, bas heen en weer.', bpm: 108, sw: 0, short: 1,
    d: { kick: ['x.......x.......'], snare: ['o.xoo.xoo.xoo.xo', 'o.xoo.xoo.xoo.xx'], hat: ['..x...x...x...x.'] },
    b: ['R---f---R---f---', 'R---f---R---5-a-'], c: ['..X-..x-..X-..x-', '..X-.xx-..X-.xx-'], a: ['0.123.120.123.12'], fill: { snare: '........xxoxxxoX', kick: '........x...x...' } }
};
const METER = { '4/4': { n: 16, beat: 4, cnt: 4 }, '3/4': { n: 12, beat: 4, cnt: 4 }, '6/8': { n: 12, beat: 6, cnt: 2 } };
for (const k in ST) ST[k] = { id: k, meter: '4/4', ...ST[k], ...METER[ST[k].meter || '4/4'] };

// ---- schema's ---- cijfers t.o.v. de toonladder van de modus; [majeur, mineur], per = maten per akkoord
const PR = [
  ['vier', 'Vier akkoorden van alles', 'I V vi IV', 'i VI III VII', 1, 'De halve hitlijst past erop.'],
  ['weemoed', 'Weemoed eerst', 'vi IV I V', 'i VII VI VII', 1, 'Begint donker en klimt weer op.'],
  ['fifties', 'Jaren vijftig', 'I vi IV V', 'i VI iv V', 1, 'Petticoats en vetkuiven.'],
  ['kampvuur', 'Kampvuur', 'I IV I V', 'i iv i V', 1, 'De drie hoofdakkoorden, meer heb je zelden nodig.'],
  ['iivi', 'ii V I', 'ii7 V7 Imaj7 Imaj7', 'iiø V7 i7 i7', 1, 'De hoeksteen van de jazz: twee kwintstappen naar huis.'],
  ['turn', 'Turnaround', 'Imaj7 vi7 ii7 V7', 'i7 VImaj7 iiø V7', .5, 'Draait eindeloos rond, twee akkoorden per maat.'],
  ['blues', '12-maats blues', 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 'i7 i7 i7 i7 iv7 iv7 i7 i7 VI7 V7 i7 V7', 1, 'Twaalf maten ellende met een goede afloop.'],
  ['blues8', '8-maats blues', 'I7 V7 IV7 IV7 I7 V7 I7 V7', 'i7 V7 iv7 iv7 i7 V7 i7 V7', 1, 'Voor wie minder te klagen heeft.'],
  ['pachelbel', 'Pachelbel', 'I V vi iii IV I IV V', 'i v VI III iv i iv V', 1, 'De canon waar elke cellist van zucht.'],
  ['kwintval', 'Kwintenval', 'I IV vii° iii vi ii V I', 'i iv VII III VI ii° V i', 1, 'Steeds een kwint omlaag: volg het op de cirkel.'],
  ['andalus', 'Andalusische cadens', 'I bVII bVI V', 'i VII VI V', 1, 'Trapsgewijs omlaag, in majeur met geleende akkoorden.'],
  ['rhythm', 'Rhythm changes A', 'I vi7 ii7 V7 iii7 vi7 ii7 V7 I I7 IV #iv°7 I vi7 ii7 V7', 'i VI iiø V7 i VI iiø V7 i I7 iv #iv°7 i VI iiø V7', .5, 'Acht maten, zestien akkoorden, stevige schoenen aan.'],
  ['royal', 'Koninklijke weg', 'IV V iii vi', 'VI VII v i', 1, 'Zwevend en onbeslist, geliefd in Japanse pop.'],
  ['modaal', 'Modale wip', 'I bVII IV I', 'i IV i IV', 1, 'Mixolydisch in majeur, dorisch in mineur.'],
  ['folia', 'Folia en passamezzo', 'I IV I V I IV V I', 'i V i VII III VII i V', 1, 'Al eeuwen op repeat.'],
  ['soul', 'Zachte landing', 'I I7 IV iv I vi7 ii7 V7', 'i I7 iv VII7 III VI iiø V7', 1, 'Met een extra dominant en, in majeur, een geleende iv.'],
  ['herfst', 'Herfstbladeren', 'ii7 V7 Imaj7 IVmaj7 viiø III7 vi7 vi7', 'iv7 VII7 IIImaj7 VImaj7 iiø V7 i7 i7', 1, 'Een halve rondgang over de cirkel.'],
  ['rag', 'Ragtimeketting', 'I I VI7 VI7 II7 V7 I V7', 'i i VI7 VI7 iiø V7 i V7', 1, 'Dominanten die elkaar de deur wijzen.'],
  ['cliche', 'Schuivende binnenstem', 'I I+ I6 I7 IV iv I V', 'i i7 i6 VI iv iiø V7 i', 1, 'Een toon schuift, de rest doet alsof er niets gebeurt.'],
  ['stadion', 'Stadionrefrein', 'I V ii IV', 'i III VII IV', 1, 'Armen omhoog, aansteker optioneel.']
].map(([id, naam, maj, min, per, uitleg]) => ({ id, naam, maj, min, per, uitleg }));

// ---- akkoorden relatief aan de toonsoort: s = halve tonen, l = letterstappen, q = kwaliteit, f = kleur ligt vast ----
const NUM = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'], LET = 'CDEFGAB';
const LOW = { '': 'min', 7: 'm7', 6: 'm6', 9: 'm9', '°': 'dim', '°7': 'dim7', 'ø': 'm7b5' }, UP = { '': 'maj', '+': 'aug' };
const roman = (txt, mode) => txt.split(' ').map(r => { const [, a, n, x] = /^([b#]?)([ivIV]+)(.*)$/.exec(r), l = NUM.indexOf(n.toLowerCase());
  return { s: mod(QC.MODES[mode][l] + (a === 'b' ? -1 : a === '#' ? 1 : 0), 12), l, q: n === n.toLowerCase() ? LOW[x] : UP[x] || x }; });
const wrap = d => mod(d + 5, 12) - 5;
const CANON = { maj: [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], min: [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6] };
const canon = (s, q, mode) => QC.isDim(q) && mode === 'maj' && [1, 3, 8].includes(s) ? { 1: 0, 3: 1, 8: 4 }[s] : CANON[mode][s];
const rel = (ch, k, keep, fix) => { const t = QC.tonic(k.key, k.mode), s = mod(ch.rootPc - QC.pc(t), 12); let l = mod(LET.indexOf(ch.root[0]) - LET.indexOf(t[0]), 7);
  if (!keep || Math.abs(wrap(s - QC.MODES[k.mode][l])) > 1) l = canon(s, ch.q, k.mode); return { s, l, q: ch.q, ...(fix ? { f: 1 } : {}) }; };
const TRI = { 7: 'maj', maj7: 'maj', 6: 'maj', add9: 'maj', 9: 'maj', maj9: 'maj', m7: 'min', m6: 'min', m9: 'min', m7b5: 'dim', dim7: 'dim' };
const color = ({ s, q, f }, mode, cx) => { // drieklank, septiem of rijk, passend bij de trap
  if (cx === 'zo' || f) return q; if (cx === 'drie') return TRI[q] || q;
  if (q === 'maj') q = (mode === 'maj' ? [0, 1, 3, 5, 8] : [1, 3, 5, 8]).includes(s) && !(mode === 'min' && s === 5) ? 'maj7' : '7';
  else if (q === 'min') q = 'm7'; else if (q === 'dim') q = (mode === 'maj' ? [11, 2] : [2]).includes(s) ? 'm7b5' : 'dim7';
  if (cx === 'rijk') { if (q === 'maj7') q = 'maj9'; else if (q === '7' && !(mode === 'min' && [7, 2].includes(s)) && !(mode === 'maj' && [4, 9, 11].includes(s))) q = '9'; else if (q === 'm7' && !(mode === 'maj' ? s === 4 : s === 7)) q = 'm9'; }
  return q; };
const abs = (it, k = QC.state) => { const t = QC.tonic(k.key, k.mode), pc = mod(QC.pc(t) + it.s, 12), L = LET[(LET.indexOf(t[0]) + it.l) % 7], d = wrap(pc - QC.pc(L));
  return QC.chord(Math.abs(d) > 1 ? QC.nameOf(pc, k.key) : L + (d > 0 ? '#' : d < 0 ? 'b' : ''), color(it, k.mode, S.cx)); };
const romanOf = (it, mode = QC.state.mode) => { const q = color(it, mode, S.cx), d = wrap(it.s - QC.MODES[mode][it.l]), low = QC.isMin(q) || QC.isDim(q), n = NUM[it.l];
  const x = QC.isMin(q) ? QC.SUF[q].slice(1) : q === 'm7b5' ? 'ø' : QC.SUF[q]; return (mode === 'min' && it.l === 6 && QC.isDim(q) ? '' : d > 0 ? '♯' : d < 0 ? '♭' : '') + (low ? n : n.toUpperCase()) + x; };
const STEP = { 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6, 14: 1 };
const tones = ch => QC.CH[ch.q].map(s => { if (!s) return ch.root; const L = LET[(LET.indexOf(ch.root[0]) + (ch.q === 'dim7' && s === 9 ? 6 : STEP[s])) % 7], d = wrap(ch.rootPc + s - QC.pc(L)); return L + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)); });
const toMode = (prog, from, to) => from === to ? prog : prog.map(it => { // diatonische trap gaat mee naar de andere modus
  const a = QC.diatonic(0, from), t0 = QC.pc(QC.tonic(0, from)), d = a.findIndex(c => mod(c.rootPc - t0, 12) === it.s), tri = TRI[it.q] || it.q; if (d < 0) return { ...it, l: canon(it.s, it.q, to) };
  if (tri !== a[d].q && !(d === 4 && tri === 'maj')) return { ...it, l: canon(it.s, it.q, to) };
  const sev = /7|9/.test(it.q); let q = d === 4 ? (sev ? '7' : 'maj') : QC.diatonic(0, to, sev)[d].q; return { s: QC.MODES[to][d], l: d, q }; });

// ---- instellingen ----
const CHN = [['d', 'Drums'], ['b', 'Bas'], ['c', 'Akkoorden'], ['a', 'Arpeggio'], ['m', 'Melodie']];
const DEF = { style: 'pop', bpm: 104, sw: 0, per: 1, cx: 'zo', count: 1, mod: 0, acc: 0, drill: 0, who: 'beurt', human: 40, fills: true, hold: false, instC: '', instM: '', seed: 7, preset: 'vier', name: '', mode: null, prog: null,
  mix: { d: { v: 75, m: false }, b: { v: 80, m: false }, c: { v: 70, m: false }, a: { v: 50, m: true }, m: { v: 70, m: true } } };
const S = { ...DEF, ...QC.load('band', {}) }; S.mix = Object.fromEntries(CHN.map(([k]) => [k, { ...DEF.mix[k], ...S.mix?.[k] }]));
if (!ST[S.style]) S.style = 'pop';
const good = p => Array.isArray(p) && p.length && p.every(x => x && QC.CH[x.q] && x.s >= 0 && x.l >= 0);
if (!good(S.prog)) { S.preset = 'vier'; S.mode = QC.state.mode; S.prog = roman(PR[0][S.mode], S.mode); }
let mine = QC.load('band-schemas', []).filter(x => good(x.prog)), undo = [], sel = -1, rec = false, el = null, U = {}, curIdx = 0, msgT = 0;
const save = () => QC.save('band', S);
const snap = () => { undo.push(JSON.stringify([S.prog, S.per, S.preset, S.name, S.mode])); if (undo.length > 60) undo.shift(); };
const setProg = (prog, o = {}) => { snap(); S.prog = prog.slice(0, 64); S.preset = ''; S.mode = QC.state.mode; Object.assign(S, o); sel = Math.min(sel, S.prog.length - 1); if (sel < 0 && rec) setRec(false); save(); render(); };
const loadPreset = id => { const p = PR.find(x => x.id === id); if (!p) return; sel = -1; setRec(false); setProg(roman(p[QC.state.mode], QC.state.mode), { preset: id, name: '', per: p.per }); restart(); };
const syncMode = () => { const m = QC.state.mode; if (S.mode === m) return; const p = PR.find(x => x.id === S.preset); S.prog = p ? roman(p[m], m) : toMode(S.prog, S.mode, m); S.mode = m; save(); };

// ---- planner ----
let run = null, timer = 0, vis = new Set(), taps = [];
const line = n => { // schema uitgezet in stappen
  const segs = []; let at = 0; S.prog.forEach((_, i) => { let len = S.per * n; if (S.per === .5) { const odd = i % 2, half = n === 12 && run?.st.beat === 4 ? 8 : n / 2; len = odd ? n - half : i === S.prog.length - 1 ? n : half; } segs.push({ i, at, len }); at += len; }); return { segs, bars: at / n }; };
const later = (t, f) => { const c = run.ctx, d = Math.max(0, (t - A().now() + (c?.outputLatency || 0)) * 1000), id = setTimeout(() => { vis.delete(id); f(); }, d); vis.add(id); };
const keyNow = () => run.ahead || QC.state;
const V = { X: .95, x: .72, o: .36, '>': .75 };
const hum = v => Math.min(1, v * (1 + (rnd() - .5) * .3 * S.human / 100)), jit = () => rnd() * .014 * S.human / 100;
const hold = (str, p) => { let n = 1; while (str[p + n] === '-') n++; return n; };
const vol = k => S.mix[k].m || run.quiet === k ? 0 : S.mix[k].v / 100;
const hash = (...a) => { let h = 2166136261; for (const x of a) h = Math.imul(h ^ (x * 7919 + 13), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const low = pc => pc < 7 ? 36 + pc : 24 + pc; // g1 t/m fis2
const chordTone = (ch, tok) => { const c = QC.CH[ch.q], t = QC.isMin(ch.q) || QC.isDim(ch.q) ? 3 : 4, five = c.includes(7) || !c.some(x => x === 6 || x === 8) ? 7 : c.includes(6) ? 6 : 8;
  return { R: 0, 3: ch.q === 'sus4' ? 5 : ch.q === 'sus2' ? 2 : t, 5: five, f: five - 12, 8: 12, 6: ch.q === 'dim7' ? 9 : t === 3 ? 10 : 9, 7: c.find(x => x === 10 || x === 11) ?? (ch.q === 'dim7' ? 9 : t === 3 ? 10 : 9) }[tok] ?? 0; };
const near = (pc, m, lo = 31, hi = 52) => { let b = null; for (let x = lo; x <= hi; x++) if (mod(x, 12) === pc && (b == null || Math.abs(x - m) < Math.abs(b - m))) b = x; return b; };
const walk = (ch, nx, beats, prev) => { // wandelbas: grondtoon, akkoordtonen op weg, aanlooptoon vlak voor het volgende akkoord
  const r = near(ch.rootPc, prev ?? 40, 31, 48), tgt = near(nx.rootPc, r + (rnd() < .5 ? 3 : -3)), up = tgt > r || (tgt === r && rnd() < .5), out = [r];
  const ap = rnd() < .25 ? near(mod(nx.rootPc + 7, 12), tgt) : tgt + (up ? -1 : 1), last = ap === r ? tgt + (up ? 1 : -1) : ap;
  const hump = beats > 4 || Math.abs(last - r) < 4 ? (r > 42 ? -7 : 7) : 0, pcs = ch.pcs;
  for (let k = 1; k < beats - 1; k++) { const want = r + (last - r) * k / (beats - 1) + hump * Math.sin(Math.PI * k / (beats - 1)); let b = null, bs = 1e9;
    for (let x = 31; x <= 52; x++) if (pcs.includes(mod(x, 12)) && x !== out[k - 1] && x !== last) { const sc = Math.abs(x - want) + Math.abs(x - out[k - 1]) * .25; if (sc < bs) { bs = sc; b = x; } } out.push(b ?? r); }
  if (beats > 1) out.push(last); return out; };
const MEL = { 16: ['x---x---x-------', 'x-----x-x---x---', 'x-------x-x-x---', 'x---------------', '....x---x---x---'], 12: ['x-------x---', 'x---x---x---', 'x-----------', 'x-----x-x---'] };

const newRound = first => { const r = run; if (!first) { r.round++; if (S.acc) r.bpm = Math.min(240, r.bpm + S.acc); } r.bar = 0; r.mel = 74; r.quiet = null;
  if (S.drill && r.round % S.drill === 0) { const c = S.who === 'beurt' ? ['d', 'b', 'c'].filter(k => !S.mix[k].m) : [S.who]; r.quiet = c[(r.round / S.drill - 1) % c.length] || null; }
  if (!first && S.mod && !r.fresh) { const k = keyNow(), t = r.ahead = { key: mod(k.key + S.mod, 12), mode: k.mode }; later(r.t, () => { if (!run) return; if (run.ahead === t) run.ahead = null; QC.setKey(t.key, t.mode); }); }
  r.fresh = false; const q = r.quiet, b = r.bpm, n = r.round; later(r.t, () => info(n, q, b)); };
const drum = (type, t, v) => { const g = vol('d'); if (g) A().drum(type, { t: t + jit(), vel: hum(v) * g }); };
const step = () => {
  const r = run, sec = 60 / r.bpm / r.st.beat;
  if (r.count > 0) { // aftellen
    const st = r.st, p = r.pos, per = st.id === 'zesacht' ? 2 : st.beat; if (p % per === 0) { A().drum('rim', { t: r.t, vel: p % st.beat ? .4 : p ? .6 : .9 }); const n = p / per; later(r.t, () => countUI(n + 1)); }
    r.t += sec; if (++r.pos >= st.n) { r.pos = 0; r.count--; if (!r.count) newRound(true); } return; }
  if (r.pos === 0) { r.st = ST[S.style]; r.tl = line(r.st.n); if (r.bar >= r.tl.bars || r.fresh) newRound(r.fresh); }
  const { st, pos: p } = r, n = st.n, T = r.tl = line(n), at = mod(r.bar, T.bars) * n + p, sg = T.segs.findLast(x => x.at <= at), start = at === sg.at, left = sg.at + sg.len - at, k = keyNow();
  const it = S.prog[sg.i], ch = abs(it, k), isLast = sg.i === T.segs.length - 1, nk = isLast && S.mod ? { key: mod(k.key + S.mod, 12), mode: k.mode } : k, nx = abs(S.prog[(sg.i + 1) % S.prog.length], nk);
  // swing: tweede achtste (of zestiende) komt later
  const u = st.sw16 || st.meter === '6/8' ? 2 : 4, x = p % u, sw = S.sw / 300, w = x <= u / 2 ? x * sw : (u - x) * sw, t = r.t + w * sec, B = r.bar;
  const row = a => a[B % a.length];
  // drums, met fill in de laatste maat van de lus (bij korte lussen om de vier maten)
  const endBar = B === T.bars - 1 && (T.bars >= 4 || (r.round * T.bars) % 4 === 0), fill = S.fills && endBar && p >= n / 2;
  if (fill) for (const d in st.fill) { const c = st.fill[d][p]; if (V[c]) drum(d, t, V[c] * (.7 + .3 * (p - n / 2) / (n / 2))); }
  if (!fill) for (const d in st.d) { const c = row(st.d[d])[p]; if (V[c]) drum(d, t, V[c]); }
  if (S.fills && p === 0 && r.crash) drum('crash', t, .55); if (p === 0) r.crash = false; if (fill) r.crash = !['ballad', 'bossa', 'swing', 'wals'].includes(st.id);
  // bas
  const bv = vol('b');
  if (st.b === 'walk') { if (p % 4 === 0) { const beats = Math.max(1, sg.len / 4), key = ch.name + sg.i + nx.name; if (start || r.wk !== key) { r.walk = walk(ch, nx, beats, r.lastB); r.wk = key; } const m = r.walk[(at - sg.at) / 4 | 0]; r.lastB = m; if (bv) { A().bass(m, { t: t + jit(), dur: sec * 3.7, vel: hum(p % 8 ? .8 : .72) * bv }); if (rnd() < .08 && left > 4) A().bass(m, { t: t + sec * (2 + 2 * S.sw / 300), dur: sec, vel: .35 * bv }); } } }
  else { const str = row(st.b); let c = str[p], len = hold(str, p); if (start && c !== '.') c = 'R';
    if (c !== '.' && c !== '-') { const end = left <= Math.max(2, len), base = low(ch.rootPc); let m;
      if (c === '>' || c === 'a') { const g = low(nx.rootPc); m = !end ? base + chordTone(ch, '5') : c === '>' ? g : nx.rootPc === ch.rootPc ? base + chordTone(ch, '5') : g + (g > base ? -1 : 1); } else m = base + chordTone(ch, c);
      while (m < 28) m += 12; while (m > 52) m -= 12; if (bv) A().bass(m, { t: t + jit(), dur: Math.min(len, left) * sec * .93, vel: hum(p % st.beat ? .68 : .82) * bv, tuba: st.id === 'hoempa' }); } }
  // akkoorden: ligging volgt de vorige met zo min mogelijk beweging
  const voice = c => { if (r.vn !== c.name) { r.v = QC.voice(c, r.v) || c.pcs.map(y => 60 + y); r.vn = c.name; } return r.v.length > 4 && vol('b') ? r.v.filter(y => mod(y, 12) !== c.rootPc) : r.v; };
  const cs = row(st.c); let c = cs[p]; if (c === '-' && start && !(p === 0 && r.pushed)) c = 'x'; if (p === 0) r.pushed = false;
  if (V[c]) { const ant = c === '>' && left <= 2, len = hold(cs, p), g = vol('c'), notes = voice(ant ? nx : ch); if (ant) r.pushed = true;
    if (g) A().chord(notes, { t: t + jit(), dur: Math.max(.09, (ant ? len + 1 : Math.min(len, left)) * sec * (st.short ? .85 : .97)), vel: hum(V[c] * .8) * g, strum: st.id === 'rock' || st.id === 'polka' ? .009 : .004, ...(S.instC ? { inst: S.instC } : {}) }); }
  const ac = row(st.a)[p], ag = vol('a'); if (ag && ac >= '0') { const v = voice(ch), y = v[ac % v.length] + 12 * (ac / v.length | 0); A().note(y + (y < 60 ? 12 : 0), { t: t + jit(), dur: sec * 2.6, vel: hum(p % st.beat ? .5 : .62) * ag, ...(S.instM ? { inst: S.instM } : {}) }); }
  // melodie: per ronde gelijk, akkoordtoon op de zware tel en anders een stap in de ladder
  const ms = MEL[n][hash(S.seed, B % 4 === 3 ? 99 : B % 2, 3) * MEL[n].length | 0], mc = start && ms[p] === '-' ? 'x' : ms[p];
  if (mc === 'x') { const strong = start || p % 8 === 0, sc = QC.scale(k.key, k.mode).map(QC.pc), alt = ch.pcs.filter(y => !sc.includes(y)), pool = strong ? ch.pcs.slice(0, 4) : [...sc.filter(y => !alt.some(z => [1, 11].includes(mod(y - z, 12)))), ...alt];
    const want = r.mel + (hash(S.seed, at, 1) - .5) * 7 + (74 - r.mel) * .25; let b = 74, bs = 1e9; for (let y = 64; y <= 84; y++) if (pool.includes(mod(y, 12))) { const s = Math.abs(y - want) + (y === r.mel ? 1.5 : 0); if (s < bs) { bs = s; b = y; } } r.mel = b;
    const g = vol('m'); if (g) { A().note(b, { t: t + jit(), dur: Math.min(hold(ms, p), left) * sec * .92, vel: hum(strong ? .8 : .65) * g, ...(S.instM ? { inst: S.instM } : {}) }); const nm = tones(ch)[ch.pcs.indexOf(mod(b, 12))] || QC.scale(k.key, k.mode).find(y => QC.pc(y) === mod(b, 12)) || QC.nameOf(b, k.key); later(t, () => { U.mel.textContent = 'Melodie: ' + H(nm); }); } }
  // beeld
  if (start) { const i = sg.i; later(t, () => { curIdx = i; const pl = QC.place(ch.rootPc, ch.q); now(ch, nx, i); W.playing(pl.i, pl.ring); QC.emit('chord', { ch, bar: B, index: i, next: nx }); }); }
  if (p % st.cnt === 0) { const c2 = p / st.cnt, bars = T.bars, l = Math.ceil(left / st.cnt); later(t, () => beatUI(c2, st, B, bars, l)); }
  r.t += sec; if (++r.pos >= n) { r.pos = 0; r.bar++; } };
const loop = () => { if (!run) return; const t = A().now(), ahead = document.hidden ? 1.3 : .12; if (run.t < t - .06) run.t = t + .05;
  try { for (let g = 0; run.t < t + ahead && g < 400; g++) step(); } catch (e) { console.error(e); stop(); return; } timer = setTimeout(loop, 25); };
const start = () => { if (run) return; const ctx = A().ensure(); syncMode(); run = { ctx, t: A().now() + .1, pos: 0, bar: 0, round: 1, bpm: S.bpm, st: ST[S.style], count: +S.count, v: null, mel: 74, fresh: false }; if (!run.count) newRound(true);
  loop(); playUI(); QC.emit('band', { playing: true }); };
const stop = () => { if (!run) return; clearTimeout(timer); for (const v of vis) clearTimeout(v); vis.clear(); run = null; A().stopAll(); W.playing(null); curIdx = 0; playUI(); idle(); QC.emit('band', { playing: false }); };
const restart = () => { if (run) run.fresh = true; };

// ---- verras me ---- functionele wandeling: rust, beweging, spanning, met af en toe een kruidig akkoord
const surprise = () => { const m = QC.state.mode, len = pick([4, 4, 8]), notes = [];
  const T = m === 'maj' ? ['I', 'vi', 'iii'] : ['i', 'III', 'VI'], Sb = m === 'maj' ? ['IV', 'ii', 'ii7'] : ['iv', 'iiø', 'VI'], D = m === 'maj' ? ['V', 'V7', 'V7'] : ['V', 'V7', 'VII'];
  const NEXT = { T: 'TSSSD', S: 'DDDTS', D: 'TTT' }, out = [T[0]]; let f = 'T';
  while (out.length < len - 1) { f = pick(NEXT[f]); let c = pick(f === 'T' ? T : f === 'S' ? Sb : D); if (c === out.at(-1)) c = f === 'T' ? T.find(x => x !== c) : f === 'S' ? Sb.find(x => x !== c) : D[0]; if (c === out.at(-1)) c = m === 'maj' ? 'IV' : 'iv'; out.push(c); }
  out.push(['S', 'T'].includes(f) ? pick(D) : T[0]);
  const deg = c => c.replace(/[^ivIV]/g, '').toLowerCase(); // nooit tweemaal dezelfde trap achter elkaar
  for (let i = 1; i < len; i++) if (deg(out[i]) === deg(out[i - 1])) { const nx = out[i + 1]; out[i] = [...T, ...Sb, ...D].find(c => deg(c) !== deg(out[i - 1]) && (!nx || deg(c) !== deg(nx)) && (i < len - 1 || D.includes(c) || c === T[0])) || (m === 'maj' ? 'IV' : 'iv'); }
  const sec = m === 'maj' ? { ii: 'VI7', ii7: 'VI7', vi: 'III7', V: 'II7', V7: 'II7', IV: 'I7' } : { iv: 'I7', III: 'VII7', VI: 'III7' };
  if (rnd() < .5) { const i = [...out.keys()].slice(2).find(k => sec[out[k]] && !/[V]/.test(out[k - 1][0]) && k > 1); if (i) { out[i - 1] = sec[out[i]]; notes.push('een tussendominant'); } }
  if (m === 'maj' && rnd() < .4) { const i = out.indexOf('IV'); if (i >= 0 && ['I', 'V', 'V7', undefined].includes(out[i + 1])) { out[i] = 'iv'; notes.push('een geleende iv uit mineur'); } }
  sel = -1; setRec(false); setProg(roman(out.join(' '), m), { name: 'Verrassing' }); restart(); say('Nieuw schema' + (notes.length ? ' met ' + notes.join(' en ') : '') + '. Bevalt het niet, dan is er Ongedaan maken.'); };

// ---- bediening ----
const say = t => { if (!U.msg) return; U.msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { U.msg.textContent = ''; }, 6000); };
const chCol = ch => QC.COLORS[QC.place(ch.rootPc, ch.q).i];
const ink = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 118 ? '#fff' : '#17120d'; };
const pen = document.createElement('canvas').getContext('2d'); let fam = '';
const fit = (e, txt) => { fam ||= getComputedStyle(U.cur).fontFamily; pen.font = `900 100px ${fam}`; e.style.setProperty('--n', Math.max(.7, pen.measureText(txt).width / 100).toFixed(3)); }; // breedte in em, zodat elke naam past
const now = (ch, nx, i) => { const c = chCol(ch), nm = H(ch.name); U.disp.style.background = c; U.disp.style.color = ink(c); U.cur.textContent = nm; fit(U.cur, nm); const n2 = H(nx.name), c2 = chCol(nx);
  U.next.textContent = n2; fit(U.next, n2); U.nextb.style.background = c2; U.nextb.style.color = ink(c2); U.tones.textContent = tones(ch).map(H).join('  '); mark(i); };
const mark = i => { [...U.strip.children].forEach((b, k) => { b.classList.toggle('now', !!run && k === i); b.setAttribute('aria-pressed', k === sel); }); };
const dots = st => { const n = st.n / st.cnt; if (U.dots.childElementCount !== n) U.dots.innerHTML = '<i></i>'.repeat(n); };
const beatUI = (b, st, bar, bars, left) => { dots(st); [...U.dots.children].forEach((d, k) => d.className = k === b ? 'on' : ''); const tl = `Maat ${bar + 1} van ${bars}`; if (U.where.textContent !== tl) U.where.textContent = tl; U.left.textContent = left <= 4 ? left : ''; };
const countUI = n => { dots(run.st); [...U.dots.children].forEach((d, k) => d.className = k === n - 1 ? 'on' : ''); U.cur.textContent = n; fit(U.cur, '4'); U.where.textContent = 'Aftellen'; const f = abs(S.prog[0]); U.next.textContent = H(f.name); fit(U.next, H(f.name)); const c = chCol(f); U.nextb.style.background = c; U.nextb.style.color = ink(c); };
const info = (n, q, b) => { const o = [`ronde ${n}`]; if (S.acc) o.push(`${b} bpm`); if (q) o.push('zonder ' + CHN.find(c => c[0] === q)[1].toLowerCase()); U.round.textContent = o.join(', '); [...U.mix.children].forEach(m => m.classList.toggle('quiet', m.dataset.ch === q)); };
const idle = () => { if (!el || run) return; const i = sel >= 0 ? sel : 0; now(abs(S.prog[i]), abs(S.prog[(i + 1) % S.prog.length]), i); dots(ST[S.style]); [...U.dots.children].forEach(d => d.className = ''); U.where.textContent = 'Klaar om te spelen'; U.round.textContent = U.left.textContent = U.mel.textContent = ''; [...U.mix.children].forEach(m => m.classList.remove('quiet')); };
const playUI = () => { if (!el) return; for (const b of el.querySelectorAll('[data-do=play]')) { b.textContent = run ? 'Stop' : 'Speel'; b.classList.toggle('stop', !!run); } };
const strip = () => { const s = U.strip, n = S.prog.length; while (s.childElementCount > n) s.lastChild.remove(); while (s.childElementCount < n) s.append(QC.el('<button class="bd-ch"><small></small><b></b></button>'));
  S.prog.forEach((it, i) => { const b = s.children[i], ch = abs(it), c = chCol(ch), nm = H(ch.name); b.dataset.i = i; b.style.background = c; b.style.color = ink(c); b.firstChild.textContent = romanOf(it); b.lastChild.textContent = nm; b.lastChild.className = nm.length > 5 ? 's' : ''; b.setAttribute('aria-label', `Akkoord ${i + 1}: ${nm}`); }); mark(curIdx); };
const QN = { maj: 'groot', min: 'klein (m)', 7: 'dominant 7', maj7: 'groot septiem', m7: 'klein septiem', 6: 'sext', m6: 'klein sext', add9: 'add9', 9: 'none (9)', maj9: 'maj9', m9: 'm9', sus4: 'sus4', sus2: 'sus2', dim: 'verminderd', m7b5: 'halfverminderd', dim7: 'verminderd septiem', aug: 'overmatig' };
const edit = () => { const on = sel >= 0; U.edit.hidden = !on; U.hint.hidden = on; if (!on) return; const it = S.prog[sel], ch = abs(it);
  U.et.textContent = `Akkoord ${sel + 1} van ${S.prog.length}: ${H(ch.name)}`; U.dia.innerHTML = QC.diatonic().map((c, d) => `<button class="btn" data-dia="${d}" aria-pressed="${c.rootPc === ch.rootPc && c.q === (TRI[ch.q] || ch.q)}"><small>${c.roman}</small>${H(c.name)}</button>`).join('');
  U.q.value = ch.q; if (document.activeElement !== U.txt) U.txt.value = H(ch.name); U.el('left').disabled = sel === 0; U.el('right').disabled = sel === S.prog.length - 1; U.el('del').disabled = S.prog.length < 2; U.el('dup').disabled = U.el('add').disabled = S.prog.length >= 64; };
const mineUI = () => { U.mine.innerHTML = mine.length ? mine.map((x, i) => `<option value="${i}">${QC.esc(x.naam)}</option>`).join('') : '<option value="">Nog niets bewaard</option>'; for (const k of ['mload', 'mdel']) U.el(k).disabled = !mine.length; };
const render = () => { if (!el) return; strip(); edit(); U.preset.value = S.preset; const p = PR.find(x => x.id === S.preset); U.pinfo.textContent = p ? p.uitleg : `${S.name || 'Eigen schema'}, ${S.prog.length} ${S.prog.length === 1 ? 'akkoord' : 'akkoorden'}.`; U.per.value = S.per; U.el('undo').disabled = !undo.length; if (!run) idle(); };
const styleUI = () => { const st = ST[S.style]; U.style.value = S.style; U.sinfo.textContent = `${st.meter}. ${st.uitleg}`; U.sw.value = S.sw; tempoUI(); if (!run) idle(); };
const tempoUI = () => { if (document.activeElement !== U.bpm || +U.bpm.value !== S.bpm) U.bpm.value = S.bpm; U.bpmn.textContent = S.bpm; };
const setBpm = v => { S.bpm = Math.max(40, Math.min(240, Math.round(v))); if (run) run.bpm = S.bpm; tempoUI(); save(); };
const setRec = on => { if (on === rec) return; rec = on; W.capture(on ? fromWheel : null); if (el) { const b = U.el('rec'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Klaar met opnemen' : 'Neem op van cirkel'; U.rech.hidden = !on; } };
const fromWheel = d => { if (!rec || el.hidden || sel < 0) { setRec(false); W.capture(null); QC.emit('pick', d); return; } // vangnet als de tab buiten ons om wisselde
  const p = [...S.prog], ch = QC.chord(d.root, d.q); p[sel] = rel(ch, QC.state); const end = sel === p.length - 1; if (end && p.length < 64) p.push(p[sel]); if (sel < p.length - 1) sel++; hear(ch); setProg(p, { name: S.name || 'Van de cirkel' }); };
const hear = ch => { if (!run) QC.playChord?.(ch, { dur: 1.1 }); };
const put = it => { const p = [...S.prog]; p[sel] = it; setProg(p); hear(abs(it)); };
const fromText = () => { const txt = U.txt.value, ch = QC.parse(txt.replace(/\s/g, '').replace(/^([A-G])es(?!us)/i, '$1b').replace(/^([A-G])is/i, '$1#').replace(/^([EA])s(?!us)/i, '$1b')); if (!ch) { U.terr.textContent = 'Dat akkoord ken ik niet. Probeer iets als F#m7, Bb of Csus4.'; return; } U.terr.textContent = ''; put(rel(ch, QC.state, true, true)); };
const asText = () => { const st = ST[S.style], names = S.prog.map(it => H(abs(it).name)), bars = []; if (S.per === .5) for (let i = 0; i < names.length; i += 2) bars.push(names.slice(i, i + 2).join(' ')); else for (const n of names) bars.push(n, ...(S.per === 2 ? ['%'] : []));
  const rows = []; for (let i = 0; i < bars.length; i += 4) rows.push('| ' + bars.slice(i, i + 4).join(' | ') + ' |'); return `${PR.find(p => p.id === S.preset)?.naam || S.name || 'Eigen schema'}\n${QC.keyName()}, ${st.naam}, ${st.meter}, ${S.bpm} bpm\n\n${rows.join('\n')}`; };
const DO = {
  play: () => run ? stop() : start(), tap: () => { const t = performance.now(); if (taps.length && t - taps.at(-1) > 2000) taps = []; taps.push(t); taps = taps.slice(-6); if (taps.length > 1) setBpm(60000 * (taps.length - 1) / (taps.at(-1) - taps[0])); else say('Blijf tikken in de maat.'); },
  min: () => setBpm(S.bpm - 1), plus: () => setBpm(S.bpm + 1), full: () => full(!U.disp.classList.contains('full')), rnd: surprise,
  undo: () => { const u = undo.pop(); if (!u) return; const m = JSON.parse(u); [S.prog, S.per, S.preset, S.name, S.mode] = m; syncMode(); sel = Math.min(sel, S.prog.length - 1); save(); render(); },
  copy: () => { const t = asText(), no = () => { U.copy.hidden = false; U.copy.value = t; U.copy.focus(); U.copy.select(); say('Kopiëren mocht niet van de browser. De tekst staat hieronder klaar.'); }; try { navigator.clipboard.writeText(t).then(() => say('Schema gekopieerd.'), no); } catch { no(); } },
  rec: () => setRec(!rec), done: () => { sel = -1; setRec(false); edit(); mark(curIdx); }, set: fromText,
  left: () => move(-1), right: () => move(1), dup: () => { const p = [...S.prog]; p.splice(sel + 1, 0, { ...p[sel] }); sel++; setProg(p); }, add: () => { const p = [...S.prog], m = QC.state.mode; p.splice(sel + 1, 0, roman(m === 'maj' ? 'I' : 'i', m)[0]); sel++; setProg(p); }, del: () => { if (S.prog.length > 1) setProg(S.prog.filter((_, i) => i !== sel)); },
  msave: () => { const naam = U.mname.value.trim().slice(0, 40) || `Schema ${mine.length + 1}`, x = { naam, mode: QC.state.mode, prog: S.prog, per: S.per, style: S.style, bpm: S.bpm, sw: S.sw }, i = mine.findIndex(y => y.naam === naam); if (i >= 0) mine[i] = x; else mine.push(x); QC.save('band-schemas', mine); mineUI(); U.mine.value = i >= 0 ? i : mine.length - 1; U.mname.value = ''; say(`"${naam}" is ${i >= 0 ? 'overschreven' : 'bewaard'}.`); },
  mload: () => { const x = mine[+U.mine.value]; if (!x) return; sel = -1; setRec(false); setProg(toMode(x.prog, x.mode, QC.state.mode), { name: x.naam, per: [.5, 1, 2].includes(x.per) ? x.per : 1 }); if (ST[x.style]) S.style = x.style; S.sw = x.sw ?? ST[S.style].sw * 100; setBpm(x.bpm || S.bpm); styleUI(); save(); restart(); },
  mdel: () => { const x = mine.splice(+U.mine.value, 1)[0]; QC.save('band-schemas', mine); mineUI(); if (x) say(`"${x.naam}" is weg.`); }, seed: () => { S.seed = rnd() * 1e6 | 0; S.mix.m.m = false; U.mix.querySelector('[data-mute=m]').setAttribute('aria-pressed', false); save(); say('Nieuwe melodie, elke ronde dezelfde zodat je kunt meedoen.'); }
};
const move = d => { const p = [...S.prog], j = sel + d; if (j < 0 || j >= p.length) return; [p[sel], p[j]] = [p[j], p[sel]]; sel = j; setProg(p); };
const full = on => { U.disp.classList.toggle('full', on); const b = U.el('full'); b.textContent = on ? 'Klein' : 'Groot'; b.focus(); };
const opt = (o, v) => o.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${n}</option>`).join('');

const mount = root => { el = root; const ins = A().instruments || [];
  el.innerHTML = `<style>
#bd-disp{container-type:inline-size;border-radius:10px;padding:12px 14px;display:grid;gap:4px;position:relative}
#bd-disp .bd-top{display:flex;justify-content:space-between;gap:8px;align-items:center;font-weight:600;font-size:15px;line-height:1.25}
#bd-disp .bd-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,34cqi);gap:12px;align-items:end}
#bd-cur{font:900 min(150px,calc(62cqi / var(--n,2)))/1 var(--disp);height:min(150px,40cqi);display:flex;align-items:center;white-space:nowrap}
#bd-nextb{border-radius:8px;padding:8px 10px;border:2px solid currentColor;margin-bottom:10px;min-height:86px}#bd-nextb div{display:flex;justify-content:space-between;gap:4px;font-size:14px;font-weight:600}
#bd-next{font:900 min(54px,calc((34cqi - 28px) / var(--n,2)))/1.1 var(--disp);white-space:nowrap}
#bd-tones{font:900 min(26px,6.4cqi)/1.2 var(--disp);white-space:pre;word-spacing:1px}#bd-mel{white-space:nowrap}
#bd-dots{display:flex;gap:8px}#bd-dots i{flex:1;height:16px;border-radius:4px;border:2px solid currentColor}#bd-dots i.on{background:currentColor}
#bd-disp .btn{background:none;color:inherit;border-color:currentColor}#bd-disp [data-do=play]{display:none}
#bd-disp.full{position:fixed;inset:0;z-index:50;border-radius:0;align-content:space-between;padding:max(16px,3vh) 4vw}.full#bd-disp [data-do=play]{display:block}
.full #bd-cur{font-size:min(56vh,calc(62cqi / var(--n,2)));height:min(56vh,46cqi)}.full #bd-tones{font-size:min(9vh,8cqi)}.full #bd-next{font-size:min(20vh,calc((34cqi - 28px) / var(--n,2)))}.full #bd-dots i{height:5vh}.full .bd-top{font-size:20px!important}
.bd-tr{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;align-items:center}.bd-play{font:900 34px/1 var(--disp)!important;min-width:124px;min-height:84px!important}.bd-play.stop{background:var(--ink)!important;border-color:var(--ink)!important;color:var(--panel)!important}
#bd-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.bd-ch{border:0;border-radius:6px;min-height:66px;padding:6px 2px;cursor:pointer;display:grid;justify-items:center;align-content:center;overflow:hidden;box-shadow:inset 0 0 0 0 var(--ink)}
.bd-ch small{font-size:14px;font-weight:600;line-height:1.2}.bd-ch b{font:900 27px/1.1 var(--disp);white-space:nowrap}.bd-ch b.s{font-size:20px}.bd-ch.now{outline:4px solid var(--ink);outline-offset:1px}.bd-ch[aria-pressed=true]{box-shadow:inset 0 0 0 4px var(--panel),0 0 0 2px var(--ink)}
#bd-dia{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:6px}#bd-dia .btn{padding:4px 2px;display:grid;justify-items:center;font-size:17px}#bd-dia small{font-size:13px;font-weight:500}
.bd-mx{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:10px;align-items:center;font-weight:600}.bd-mx.quiet{opacity:.5}.bd-mx .btn{padding:8px 12px}
.bd-h{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center}#bd details{border-top:2px solid var(--line);padding-top:4px}#bd summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font:900 24px/1 var(--disp)}#bd summary::before{content:'+';width:24px}#bd details[open] summary::before{content:'\u2212'}
#bd [hidden]{display:none!important}#bd-msg{min-height:22px;margin:0}
</style><div class="stackv" id="bd">
<div class="bd-tr"><button class="btn pri bd-play" data-do="play">Speel</button><div><div class="row" style="flex-wrap:nowrap"><button class="btn" data-do="min" aria-label="Langzamer" style="padding:8px 14px">\u2212</button><span style="flex:1;text-align:center;line-height:1"><b class="big" id="bd-bpmn"></b> <span class="mut">bpm</span></span><button class="btn" data-do="plus" aria-label="Sneller" style="padding:8px 14px">+</button></div></div>
<button class="btn" data-do="tap">Tik tempo</button><input type="range" id="bd-bpm" min="40" max="240" aria-label="Tempo"></div>
<div id="bd-disp"><div class="bd-top"><span><span id="bd-where"></span><br><span id="bd-round"></span></span><span class="row" style="flex-wrap:nowrap"><button class="btn" data-do="play">Speel</button><button class="btn" data-do="full" id="bd-full">Groot</button></span></div>
<div class="bd-main"><div id="bd-cur"></div><div id="bd-nextb"><div><span>Straks</span><span id="bd-left"></span></div><span id="bd-next"></span></div></div>
<div class="bd-top"><span id="bd-tones"></span><span id="bd-mel"></span></div><div id="bd-dots" aria-hidden="true"></div></div>
<label>Stijl<select id="bd-style">${opt(Object.values(ST).map(s => [s.id, `${s.naam} (${s.meter})`]))}</select><span class="mut" id="bd-sinfo" style="font-weight:400"></span></label>
<div class="stackv" style="gap:10px"><div class="bd-h"><h3>Schema</h3><div class="row"><button class="btn" data-do="rnd">Verras me</button><button class="btn" data-do="undo">Ongedaan maken</button></div></div>
<label>Kies een schema<select id="bd-preset"><option value="">Eigen schema</option>${opt(PR.map(p => [p.id, p.naam]))}</select><span class="mut" id="bd-pinfo" style="font-weight:400"></span></label>
<div id="bd-strip"></div><p class="mut" id="bd-hint" style="margin:0">Tik een akkoord aan om het te wijzigen.</p>
<div id="bd-edit" class="box stackv" hidden><div class="bd-h"><b id="bd-et"></b><button class="btn" data-do="done">Sluiten</button></div><div id="bd-dia"></div>
<div class="row"><button class="btn" data-do="rec" aria-pressed="false">Neem op van cirkel</button></div><p class="mut" id="bd-rech" style="margin:0" hidden>Tik akkoorden op de cirkel. Elk tikje vult een vak en schuift door, aan het eind groeit het schema mee.</p>
<div class="grid"><label>Soort<select id="bd-q">${opt(Object.keys(QC.CH).map(q => [q, QN[q] || q]))}</select></label><label>Of typ het zelf<span class="row" style="flex-wrap:nowrap"><input type="text" id="bd-txt" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><button class="btn" data-do="set">Zet</button></span></label></div><span class="err" id="bd-terr" role="status"></span>
<div class="row"><button class="btn" data-do="left">Naar links</button><button class="btn" data-do="right">Naar rechts</button><button class="btn" data-do="add">Toevoegen</button><button class="btn" data-do="dup">Dupliceren</button><button class="btn" data-do="del">Verwijderen</button></div></div>
<div class="grid"><label>Lengte per akkoord<select id="bd-per">${opt([[.5, 'Halve maat'], [1, 'Een maat'], [2, 'Twee maten']])}</select></label><label>Kleur<select id="bd-cx">${opt([['zo', 'Zoals genoteerd'], ['drie', 'Drieklank'], ['zeven', 'Septiem'], ['rijk', 'Rijk']], S.cx)}</select></label></div><p class="mut" id="bd-msg" role="status"></p></div>
<div><h3 style="margin-bottom:6px">Mixer</h3><div id="bd-mix" class="stackv" style="gap:4px">${CHN.map(([k, n]) => `<div class="bd-mx" data-ch="${k}"><span>${n}</span><input type="range" min="0" max="100" value="${S.mix[k].v}" data-vol="${k}" aria-label="Volume ${n.toLowerCase()}"><button class="btn" data-mute="${k}" aria-pressed="${S.mix[k].m}" aria-label="${n} dempen">Demp</button></div>`).join('')}</div></div>
<details><summary>Oefenen en verfijnen</summary><div class="stackv"><div class="grid">
<label>Aftellen<select data-set="count">${opt([[0, 'Niet'], [1, 'Een maat'], [2, 'Twee maten']], S.count)}</select></label>
<label>Moduleren per ronde<select data-set="mod">${opt([[0, 'Geen'], [1, 'Kwint omhoog'], [-1, 'Kwint omlaag'], [7, 'Halve toon omhoog']], S.mod)}</select></label>
<label>Versnellen per ronde<select data-set="acc">${opt([[0, 'Niet'], [1, '1 bpm'], [2, '2 bpm'], [4, '4 bpm'], [8, '8 bpm']], S.acc)}</select></label>
<label>Instrument laten zwijgen<select data-set="drill">${opt([[0, 'Nooit'], [2, 'Elke 2e ronde'], [3, 'Elke 3e ronde'], [4, 'Elke 4e ronde']], S.drill)}</select></label>
<label>Wie zwijgt er<select data-set="who">${opt([['beurt', 'Om de beurt'], ['d', 'Drums'], ['b', 'Bas'], ['c', 'Akkoorden']], S.who)}</select></label>
<label>Klank akkoorden<select data-set="instC">${opt([['', 'Zoals bovenin'], ...ins.map(x => [x.id, x.naam])], S.instC)}</select></label>
<label>Klank melodie en arpeggio<select data-set="instM">${opt([['', 'Zoals bovenin'], ...ins.map(x => [x.id, x.naam])], S.instM)}</select></label></div>
<label>Swing<input type="range" id="bd-sw" min="0" max="100"></label><label>Menselijke slordigheid<input type="range" id="bd-human" min="0" max="100" value="${S.human}"></label>
<label class="inl"><input type="checkbox" data-chk="fills"${S.fills ? ' checked' : ''}>Drumfills aan het eind</label><label class="inl"><input type="checkbox" data-chk="hold"${S.hold ? ' checked' : ''}>Tempo houden bij andere stijl</label><div><button class="btn" data-do="seed">Nieuwe melodie</button></div></div></details>
<details><summary>Bewaren en delen</summary><div class="stackv"><div class="row" style="flex-wrap:nowrap"><input type="text" id="bd-mname" maxlength="40" placeholder="Naam van je schema" aria-label="Naam van je schema"><button class="btn" data-do="msave">Bewaar</button></div>
<label>Bewaarde schema's<select id="bd-mine"></select></label><div class="row"><button class="btn" data-do="mload">Laad</button><button class="btn" data-do="mdel">Verwijder</button><button class="btn" data-do="copy">Kopieer als tekst</button></div><textarea id="bd-copy" rows="6" aria-label="Schema als tekst" readonly hidden></textarea></div></details></div>`;
  for (const e of el.querySelectorAll('[id^=bd-]')) U[e.id.slice(3)] = e; U.el = k => el.querySelector(`[data-do=${k}]`);
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.do) DO[d.do](); else if (d.i) { const i = +d.i; if (sel === i && !rec) sel = -1; else { sel = i; hear(abs(S.prog[i])); } U.terr.textContent = ''; edit(); mark(curIdx); if (!run) idle(); }
    else if (d.dia) put(rel(QC.diatonic()[+d.dia], QC.state)); else if (d.mute) { const m = S.mix[d.mute]; m.m = !m.m; b.setAttribute('aria-pressed', m.m); if (d.mute === 'm') U.mel.textContent = ''; save(); } });
  el.addEventListener('input', e => { const x = e.target, d = x.dataset; if (x === U.bpm) setBpm(+x.value); else if (d.vol) { S.mix[d.vol].v = +x.value; save(); } else if (x === U.sw) { S.sw = +x.value; save(); } else if (x === U.human) { S.human = +x.value; save(); } });
  el.addEventListener('change', e => { const x = e.target, d = x.dataset;
    if (x === U.style) { S.style = x.value; S.sw = ST[S.style].sw * 100; if (!S.hold) setBpm(ST[S.style].bpm); styleUI(); save(); } else if (x === U.preset) { if (x.value) loadPreset(x.value); else { S.preset = ''; S.name = ''; save(); render(); } }
    else if (x === U.per) { snap(); S.per = +x.value; save(); render(); } else if (x === U.cx) { S.cx = x.value; save(); render(); } else if (x === U.q) put({ ...S.prog[sel], q: x.value, f: 1 });
    else if (d.set) { S[d.set] = ['who', 'instC', 'instM'].includes(d.set) ? x.value : +x.value; save(); } else if (d.chk) { S[d.chk] = x.checked; save(); } });
  U.txt.addEventListener('keydown', e => { if (e.key === 'Enter') fromText(); }); U.mname.addEventListener('keydown', e => { if (e.key === 'Enter') DO.msave(); });
  // capture loslaten voordat een andere tab of functie de cirkel krijgt
  document.addEventListener('click', e => { const b = e.target.closest?.('#tabs button'); if (b && b.id !== 't-band') { setRec(false); if (U.disp.classList.contains('full')) full(false); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setRec(false); if (U.disp.classList.contains('full')) full(false); } });
  QC.on('state', () => { syncMode(); render(); }); syncMode(); mineUI(); styleUI(); render(); };

QC.band = { mount, start, stop, get playing() { return !!run; }, get chords() { return S.prog.map(it => abs(it)); },
  setChords(list) { const p = (list || []).filter(c => c && QC.CH[c.q] && QC.pc(c.root) != null).map(c => rel(QC.chord(c.root, c.q), QC.state, true, true)); if (!p.length) return; sel = -1; setRec(false); S.name = ''; setProg(p, { name: 'Geladen schema' }); restart(); } };
}

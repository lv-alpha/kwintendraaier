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
const isFree = () => S.src !== 'std', isTap = () => S.src === 'tap', km = k => isFree() ? { key: k.key, mode: 'maj' } : k, cxNow = () => isFree() ? 'zo' : S.cx; // aangetikte en getypte schema's staan altijd t.o.v. de majeurtoon, zodat majeur of mineur kiezen de akkoorden niet verbouwt
const abs = (it, k = QC.state) => { k = km(k); const t = QC.tonic(k.key, k.mode), pc = mod(QC.pc(t) + it.s, 12), L = LET[(LET.indexOf(t[0]) + it.l) % 7], d = wrap(pc - QC.pc(L));
  return QC.chord(Math.abs(d) > 1 ? QC.nameOf(pc, k.key) : L + (d > 0 ? '#' : d < 0 ? 'b' : ''), color(it, k.mode, cxNow())); };
const romanOf = (it, mode = QC.state.mode) => { const q = color(it, mode, cxNow()), d = wrap(it.s - QC.MODES[mode][it.l]), low = QC.isMin(q) || QC.isDim(q), n = NUM[it.l];
  const x = QC.isMin(q) ? QC.SUF[q].slice(1) : q === 'm7b5' ? 'ø' : QC.SUF[q]; return (mode === 'min' && it.l === 6 && QC.isDim(q) ? '' : d > 0 ? '♯' : d < 0 ? '♭' : '') + (low ? n : n.toUpperCase()) + x; };
const rom = it => romanOf(isFree() ? rel(abs(it), QC.state, true) : it);
const STEP = { 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6, 14: 1 };
const tones = ch => QC.CH[ch.q].map(s => { if (!s) return ch.root; const L = LET[(LET.indexOf(ch.root[0]) + (ch.q === 'dim7' && s === 9 ? 6 : STEP[s])) % 7], d = wrap(ch.rootPc + s - QC.pc(L)); return L + (d > 0 ? '#'.repeat(d) : 'b'.repeat(-d)); });
const toMode = (prog, from, to) => toModeQ(prog, from, to).map((x, i) => ({ ...x, d: prog[i].d, h: prog[i].h }));
const toModeQ = (prog, from, to) => from === to ? prog : prog.map(it => { // diatonische trap gaat mee naar de andere modus
  const a = QC.diatonic(0, from), t0 = QC.pc(QC.tonic(0, from)), d = a.findIndex(c => mod(c.rootPc - t0, 12) === it.s), tri = TRI[it.q] || it.q; if (d < 0) return { ...it, l: canon(it.s, it.q, to) };
  if (tri !== a[d].q && !(d === 4 && tri === 'maj')) return { ...it, l: canon(it.s, it.q, to) };
  const sev = /7|9/.test(it.q); let q = d === 4 ? (sev ? '7' : 'maj') : QC.diatonic(0, to, sev)[d].q; return { s: QC.MODES[to][d], l: d, q }; });

// ---- instellingen ----
const CHN = [['d', 'Drums'], ['b', 'Bas'], ['c', 'Akkoorden'], ['a', 'Arpeggio'], ['m', 'Melodie']];
const DEF = { style: 'pop', bpm: 104, sw: 0, src: 'std', loop: -1, bufs: null, fill: 0, empty: false, tapN: 1, tapQ: 'maj', cx: 'zo', count: 1, mod: 0, acc: 0, drill: 0, who: 'beurt', human: 40, fills: true, hold: false, instC: '', instM: '', seed: 7, preset: 'vier', name: '', mode: null, prog: null,
  mix: { d: { v: 75, m: false }, b: { v: 80, m: false }, c: { v: 70, m: false }, a: { v: 50, m: true }, m: { v: 70, m: true } } };
const S = { ...DEF, ...QC.load('band', {}) }; S.mix = Object.fromEntries(CHN.map(([k]) => [k, { ...DEF.mix[k], ...S.mix?.[k] }]));
if (!ST[S.style]) S.style = 'pop';
const good = p => Array.isArray(p) && p.length && p.every(x => x && QC.CH[x.q] && x.s >= 0 && x.l >= 0);
// elk akkoord heeft een lengte d (deel van een maat); per maat tellen die op tot 1. h = naam van het deel dat hier begint
const norm = (p, per = 1) => p.every(x => x.d > 0 && x.d <= 1) ? p : per === 2 ? p.flatMap(x => [{ ...x, d: 1 }, { ...x, h: undefined, d: 1 }]) : p.map((x, i) => ({ ...x, d: per === .5 && !(i === p.length - 1 && i % 2 === 0) ? .5 : 1 }));
if (!good(S.prog)) { S.preset = 'vier'; S.mode = QC.state.mode; S.prog = roman(PR[0][S.mode], S.mode); S.per = 1; }
S.prog = norm(S.prog, S.per); delete S.per;
// drie werkplekken met elk hun eigen schema: std (kant-en-klaar), tap (aantikken) en song (typen). De actieve staat in S zelf, de rest in S.bufs
const BUF = ['prog', 'preset', 'name', 'mode', 'loop', 'fill', 'empty'], one = () => norm(roman('I', 'maj'));
S.bufs = { std: { prog: norm(roman(PR[0].maj, 'maj')), preset: 'vier', name: '', mode: 'maj', loop: -1 }, tap: { prog: one(), preset: '', name: 'Aangetikt schema', mode: 'maj', loop: -1, empty: true }, song: { prog: norm(roman('I I I I', 'maj')), preset: '', name: 'Getypt schema', mode: 'maj', loop: -1 },
  ...(good(S.other?.prog) ? { [S.src === 'song' ? 'std' : 'song']: S.other } : {}), ...Object.fromEntries(Object.entries(S.bufs || {}).filter(([, b]) => good(b?.prog))) }; delete S.other;
const swap = to => { if (to === S.src || !S.bufs[to]) return; S.bufs[S.src] = Object.fromEntries(BUF.map(k => [k, S[k]])); const b = S.bufs[to]; Object.assign(S, { fill: 0, empty: false }, b); S.src = to; };
const MAX = 256, toBars = p => { const out = []; let a = 1; for (const x of p) { if (a > .999) { out.push({ h: x.h, c: [] }); a = 0; } out.at(-1).c.push(x); a += x.d; } return out; };
const flat = bs => bs.flatMap(b => b.c.map((x, i) => ({ s: x.s, l: x.l, q: x.q, ...(x.f ? { f: 1 } : {}), d: x.d, ...(i === 0 && b.h ? { h: b.h } : {}) })));
const where = (bs, i) => { let k = 0; for (let b = 0; b < bs.length; b++) { if (i < k + bs[b].c.length) return { b, c: i - k, first: k }; k += bs[b].c.length; } return { b: 0, c: 0, first: 0 }; };
let mine = QC.load('band-schemas', []).filter(x => good(x.prog)).map(({ per, ...x }) => ({ ...x, prog: norm(x.prog, per) })), undo = [], sel = -1, rec = false, el = null, U = {}, curIdx = 0, msgT = 0;
const save = () => QC.save('band', S);
const snap = key => { undo.push(JSON.stringify([S.prog, S.preset, S.name, S.mode, S.src, S.loop, key || null, S.fill, S.empty])); if (undo.length > 60) undo.shift(); };
const setProg = (prog, o = {}) => { snap(); S.prog = flat(toBars(prog.slice(0, MAX))); S.preset = ''; S.mode = km(QC.state).mode; Object.assign(S, { fill: 0, empty: false }, o); sel = Math.min(sel, S.prog.length - 1); if (sel < 0 && rec) setRec(false); save(); render(); };
const loadPreset = id => { const p = PR.find(x => x.id === id); if (!p) return; sel = -1; setRec(false); setProg(norm(roman(p[QC.state.mode], QC.state.mode), p.per), { preset: id, name: '', loop: -1 }); restart(); };
const syncMode = () => { const m = km(QC.state).mode; if (S.mode === m) return; const p = PR.find(x => x.id === S.preset); S.prog = p ? norm(roman(p[m], m), p.per) : toMode(S.prog, S.mode, m); S.mode = m; save(); };

// ---- planner ----
let run = null, timer = 0, vis = new Set(), taps = [];
const cut = (ds, st) => { // lengtes binnen een maat omgezet in stappen, afgerond op de tel (of fijner als er meer akkoorden dan tellen zijn)
  const n = st.n, m = ds.length, g = m <= n / st.beat ? st.beat : [4, 3, 2, 1].find(x => n % x === 0 && n / x >= m), G = n / g, pos = [0]; let acc = 0;
  for (let k = 1; k < m; k++) { acc += ds[k - 1]; pos.push(Math.max(pos[k - 1] + 1, Math.min(Math.round(acc * G), G - (m - k)))); } return pos.map((p, k) => ((pos[k + 1] ?? G) - p) * g); };
const secs = (bs = toBars(S.prog)) => bs.map((b, i) => ({ b: i, h: b.h })).filter(x => x.h);
const line = st => { // schema, of het gekozen deel ervan, uitgezet in stappen
  const bs = toBars(S.prog), se = secs(bs), L = se[S.loop], a = L ? L.b : 0, z = L ? (se[S.loop + 1]?.b ?? bs.length) : bs.length, segs = []; let i = 0;
  bs.forEach((b, k) => { if (k < a || k >= z) { i += b.c.length; return; } let at = (k - a) * st.n; for (const len of cut(b.c.map(x => x.d), st)) { segs.push({ i: i++, at, len }); at += len; } }); return { segs, bars: z - a, off: a, all: bs.length }; };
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

const newRound = first => { const r = run; if (!first) { r.round++; if (S.acc) r.bpm = Math.min(240, r.bpm + S.acc); } r.bar = r.from || 0; r.from = 0; r.mel = 74; r.quiet = null;
  if (S.drill && r.round % S.drill === 0) { const c = S.who === 'beurt' ? ['d', 'b', 'c'].filter(k => !S.mix[k].m) : [S.who]; r.quiet = c[(r.round / S.drill - 1) % c.length] || null; }
  if (!first && S.mod && !r.fresh) { const k = keyNow(), t = r.ahead = { key: mod(k.key + S.mod, 12), mode: k.mode }; later(r.t, () => { if (!run) return; if (run.ahead === t) run.ahead = null; QC.setKey(t.key, t.mode); }); }
  r.fresh = false; const q = r.quiet, b = r.bpm, n = r.round; later(r.t, () => info(n, q, b)); };
const drum = (type, t, v) => { const g = vol('d'); if (g) A().drum(type, { t: t + jit(), vel: hum(v) * g }); };
const step = () => {
  const r = run, sec = 60 / r.bpm / r.st.beat;
  if (r.count > 0) { // aftellen
    const st = r.st, p = r.pos, per = st.id === 'zesacht' ? 2 : st.beat; if (p % per === 0) { A().drum('rim', { t: r.t, vel: p % st.beat ? .4 : p ? .6 : .9 }); const n = p / per; later(r.t, () => countUI(n + 1)); }
    r.t += sec; if (++r.pos >= st.n) { r.pos = 0; r.count--; if (!r.count) newRound(true); } return; }
  if (r.pos === 0) { r.st = ST[S.style]; r.tl = line(r.st); if (r.bar >= r.tl.bars || r.fresh) newRound(r.fresh); }
  const { st, pos: p } = r, n = st.n, T = r.tl = line(st), at = mod(r.bar, T.bars) * n + p, si = T.segs.findLastIndex(x => x.at <= at), sg = T.segs[si], start = at === sg.at, left = sg.at + sg.len - at, k = keyNow();
  const it = S.prog[sg.i], ch = abs(it, k), isLast = si === T.segs.length - 1, nk = isLast && S.mod ? { key: mod(k.key + S.mod, 12), mode: k.mode } : k, nx = abs(S.prog[T.segs[(si + 1) % T.segs.length].i], nk);
  // swing: tweede achtste (of zestiende) komt later
  const u = st.sw16 || st.meter === '6/8' ? 2 : 4, x = p % u, sw = S.sw / 300, w = x <= u / 2 ? x * sw : (u - x) * sw, t = r.t + w * sec, B = r.bar;
  const row = a => a[B % a.length], quiet = str => sg.len < n && !/[^.\-]/.test(str.slice(p, p + sg.len)); // kort akkoord waar de stijl net zwijgt: laat het toch horen
  // drums, met fill in de laatste maat van de lus (bij korte lussen om de vier maten)
  const endBar = B === T.bars - 1 && (T.bars >= 4 || (r.round * T.bars) % 4 === 0), fill = S.fills && endBar && p >= n / 2;
  if (fill) for (const d in st.fill) { const c = st.fill[d][p]; if (V[c]) drum(d, t, V[c] * (.7 + .3 * (p - n / 2) / (n / 2))); }
  if (!fill) for (const d in st.d) { const c = row(st.d[d])[p]; if (V[c]) drum(d, t, V[c]); }
  if (S.fills && p === 0 && r.crash) drum('crash', t, .55); if (p === 0) r.crash = false; if (fill) r.crash = !['ballad', 'bossa', 'swing', 'wals'].includes(st.id);
  // bas
  const bv = vol('b');
  if (st.b === 'walk') { if (p % 4 === 0) { const beats = Math.max(1, sg.len / 4), key = ch.name + sg.i + nx.name; if (start || r.wk !== key) { r.walk = walk(ch, nx, beats, r.lastB); r.wk = key; } const m = r.walk[(at - sg.at) / 4 | 0]; r.lastB = m; if (bv) { A().bass(m, { t: t + jit(), dur: sec * 3.7, vel: hum(p % 8 ? .8 : .72) * bv }); if (rnd() < .08 && left > 4) A().bass(m, { t: t + sec * (2 + 2 * S.sw / 300), dur: sec, vel: .35 * bv }); } } }
  else { const str = row(st.b); let c = str[p], len = hold(str, p); if (start && (c !== '.' || quiet(str))) c = 'R';
    if (c !== '.' && c !== '-') { const end = left <= Math.max(2, len), base = low(ch.rootPc); let m;
      if (c === '>' || c === 'a') { const g = low(nx.rootPc); m = !end ? base + chordTone(ch, '5') : c === '>' ? g : nx.rootPc === ch.rootPc ? base + chordTone(ch, '5') : g + (g > base ? -1 : 1); } else m = base + chordTone(ch, c);
      while (m < 28) m += 12; while (m > 52) m -= 12; if (bv) A().bass(m, { t: t + jit(), dur: Math.min(len, left) * sec * .93, vel: hum(p % st.beat ? .68 : .82) * bv, tuba: st.id === 'hoempa' }); } }
  // akkoorden: ligging volgt de vorige met zo min mogelijk beweging
  const voice = c => { if (r.vn !== c.name) { r.v = QC.voice(c, r.v) || c.pcs.map(y => 60 + y); r.vn = c.name; } return r.v.length > 4 && vol('b') ? r.v.filter(y => mod(y, 12) !== c.rootPc) : r.v; };
  const cs = row(st.c); let c = cs[p]; if (start && !(p === 0 && r.pushed) && (c === '-' || quiet(cs))) c = 'x'; if (p === 0) r.pushed = false;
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
  if (p % st.cnt === 0) { const c2 = p / st.cnt, l = Math.ceil(left / st.cnt); later(t, () => beatUI(c2, st, B + T.off, T.all, l)); }
  r.t += sec; if (++r.pos >= n) { r.pos = 0; r.bar++; } };
const loop = () => { if (!run) return; const t = A().now(), ahead = document.hidden ? 1.3 : .12; if (run.t < t - .06) run.t = t + .05;
  try { for (let g = 0; run.t < t + ahead && g < 400; g++) step(); } catch (e) { console.error(e); stop(); return; } timer = setTimeout(loop, 25); };
const start = (from = 0) => { if (run) return; if (S.empty) { A().ensure(); if (U.where) U.where.textContent = 'Wijs eerst een akkoord aan'; return; } const ctx = A().ensure(); syncMode(); run = { ctx, t: A().now() + .1, pos: 0, bar: 0, round: 1, bpm: S.bpm, st: ST[S.style], count: +S.count, from, v: null, mel: 74, fresh: false }; if (!run.count) newRound(true);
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
  sel = -1; setRec(false); setProg(norm(roman(out.join(' '), m)), { name: 'Verrassing', loop: -1 }); restart(); say('Nieuw schema' + (notes.length ? ' met ' + notes.join(' en ') : '') + '. Bevalt het niet, dan is er Ongedaan maken.'); };

// ---- bediening ----
const say = t => { if (!U.msg) return; U.msg.textContent = t; clearTimeout(msgT); msgT = setTimeout(() => { U.msg.textContent = ''; }, 6000); };
const chCol = ch => QC.COLORS[QC.place(ch.rootPc, ch.q).i];
const ink = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 118 ? '#fff' : '#17120d'; };
const pen = document.createElement('canvas').getContext('2d'); let fam = '';
const fit = (e, txt) => { fam ||= getComputedStyle(U.cur).fontFamily; pen.font = `900 100px ${fam}`; e.style.setProperty('--n', Math.max(.7, pen.measureText(txt).width / 100).toFixed(3)); }; // breedte in em, zodat elke naam past
const now = (ch, nx, i) => { const c = chCol(ch), nm = H(ch.name); U.disp.style.background = c; U.disp.style.color = ink(c); U.cur.textContent = nm; fit(U.cur, nm); const n2 = H(nx.name), c2 = chCol(nx);
  U.next.textContent = n2; fit(U.next, n2); U.nextb.style.background = c2; U.nextb.style.color = ink(c2); U.tones.textContent = tones(ch).map(H).join('  '); mark(i); };
const mark = i => { const bs = U.strip.querySelectorAll('.bd-ch'); bs.forEach((b, k) => { b.classList.toggle('now', !!run && k === i); b.setAttribute('aria-pressed', k === sel); });
  const at = bs[run ? i : sel]?.closest('.bd-bar'), v = U.sheet; if (at && v.scrollHeight > v.clientHeight + 2 && (at.offsetTop < v.scrollTop || at.offsetTop + at.offsetHeight > v.scrollTop + v.clientHeight)) v.scrollTop = at.offsetTop - 30; };
const dots = st => { const n = st.n / st.cnt; if (U.dots.childElementCount !== n) U.dots.innerHTML = '<i></i>'.repeat(n); };
const beatUI = (b, st, bar, bars, left) => { dots(st); [...U.dots.children].forEach((d, k) => d.className = k === b ? 'on' : ''); const tl = `Maat ${bar + 1} van ${bars}`; if (U.where.textContent !== tl) U.where.textContent = tl; U.left.textContent = left <= 4 ? left : ''; };
const countUI = n => { dots(run.st); [...U.dots.children].forEach((d, k) => d.className = k === n - 1 ? 'on' : ''); U.cur.textContent = n; fit(U.cur, '4'); U.where.textContent = 'Aftellen'; const f = abs(S.prog[0]); U.next.textContent = H(f.name); fit(U.next, H(f.name)); const c = chCol(f); U.nextb.style.background = c; U.nextb.style.color = ink(c); };
const info = (n, q, b) => { const o = [`ronde ${n}`]; if (S.acc) o.push(`${b} bpm`); if (q) o.push('zonder ' + CHN.find(c => c[0] === q)[1].toLowerCase()); U.round.textContent = o.join(', '); [...U.mix.children].forEach(m => m.classList.toggle('quiet', m.dataset.ch === q)); };
const idle = () => { if (!el || run) return; if (S.empty) { U.disp.style.background = 'var(--soft)'; U.disp.style.color = 'var(--ink)'; U.nextb.style.background = 'none'; U.nextb.style.color = 'inherit'; U.cur.textContent = U.next.textContent = '?'; fit(U.cur, '?'); fit(U.next, '?'); U.tones.textContent = U.round.textContent = U.left.textContent = U.mel.textContent = ''; dots(ST[S.style]); U.where.textContent = 'Nog geen akkoorden'; return; } const i = sel >= 0 ? sel : 0; now(abs(S.prog[i]), abs(S.prog[(i + 1) % S.prog.length]), i); dots(ST[S.style]); [...U.dots.children].forEach(d => d.className = ''); U.where.textContent = 'Klaar om te spelen'; U.round.textContent = U.left.textContent = U.mel.textContent = ''; [...U.mix.children].forEach(m => m.classList.remove('quiet')); };
const playUI = () => { if (!el) return; for (const b of el.querySelectorAll('[data-do=play]')) { b.textContent = run ? 'Stop' : 'Speel'; b.classList.toggle('stop', !!run); } };
const strip = () => { // leadsheet: elke maat is een vak, elk akkoord zo breed als het duurt; stippen zijn tellen
  const st = ST[S.style], bs = toBars(S.prog), cur = sel >= 0 ? where(bs, sel).b : -1, tap = isTap(), sl = slots(tapN()), gh = f => `<span class="bd-gh" style="flex:${f} 1 0"></span>`, unit = st.n / sl.reduce((a, y) => a + y, 0), ghost = k => sl.slice(k).map(f => gh(f * unit)).join(''), foc = U.strip.contains(document.activeElement); let i = 0;
  U.strip.innerHTML = (S.empty ? [] : bs).map((b, k) => { const open = tap && S.fill && k === bs.length - 1, ln = open ? sl.map(x => x * unit) : cut(b.c.map(x => x.d), st); return (b.h ? `<h4>${QC.esc(b.h)}</h4>` : '') + `<div class="bd-bar${k === cur ? ' cur' : ''}"><span class="bd-no">${k + 1}</span><div>${b.c.map((it, m) => { const ch = abs(it), c = chCol(ch), nm = H(ch.name), t = ln[m] / st.beat, wide = ln[m] >= st.n / 2;
    return `<button class="bd-ch" data-i="${i++}" style="flex:${ln[m]} 1 0;background:${c};color:${ink(c)}" aria-label="Maat ${k + 1}, ${nm}">${wide ? `<small>${rom(it)}</small>` : ''}<b>${nm}</b><i aria-hidden="true">${Number.isInteger(t) ? '\u2022'.repeat(t) : ''}</i></button>`; }).join('')}${open ? ghost(b.c.length) : ''}</div></div>`; }).join('') + (tap && !S.fill && sel < 0 ? `<div class="bd-bar nx"><span class="bd-no">${S.empty ? 1 : bs.length + 1}</span><div>${ghost(0)}</div></div>` : '');
  for (const b of U.strip.querySelectorAll('.bd-ch b')) fit(b, b.textContent); if (foc) U.strip.querySelector(`[data-i="${Math.max(0, sel)}"]`)?.focus({ preventScroll: true });
  const se = secs(bs); if (S.loop >= se.length) S.loop = -1; U.loopw.hidden = !se.length; U.loop.innerHTML = opt([[-1, 'Hele schema'], ...se.map((x, k) => [k, `Alleen ${QC.esc(x.h)}`])], S.loop); mark(curIdx); };
const QN = { maj: 'groot', min: 'klein (m)', 7: 'dominant 7', maj7: 'groot septiem', m7: 'klein septiem', 6: 'sext', m6: 'klein sext', add9: 'add9', 9: 'none (9)', maj9: 'maj9', m9: 'm9', sus4: 'sus4', sus2: 'sus2', dim: 'verminderd', m7b5: 'halfverminderd', dim7: 'verminderd septiem', aug: 'overmatig' };
const PAT = { 4: [[4], [2, 2], [3, 1], [1, 3], [2, 1, 1], [1, 1, 2], [1, 1, 1, 1]], 3: [[3], [2, 1], [1, 2], [1, 1, 1]], 2: [[2], [1, 1]] };
const edit = () => { const on = sel >= 0; U.edit.hidden = !on; U.hint.hidden = on || S.empty; if (!on) return; const st = ST[S.style], bs = toBars(S.prog), w = where(bs, sel), bar = bs[w.b], ch = abs(S.prog[sel]), B = st.n / st.beat, ln = cut(bar.c.map(x => x.d), st).map(x => x / st.beat).join();
  U.et.textContent = `Maat ${w.b + 1} van ${bs.length}${bar.c.length > 1 ? `, akkoord ${w.c + 1} van ${bar.c.length}` : ''}: ${H(ch.name)}`;
  U.pat.innerHTML = PAT[B].map((p, k) => `<button class="btn" data-pat="${k}" aria-pressed="${p.join() === ln}" aria-label="${p.length === 1 ? 'Een akkoord, hele maat' : `${p.length} akkoorden, ${p.join(' en ')} tellen`}">${p.map(x => `<i style="flex:${x}">${x}</i>`).join('')}</button>`).join('');
  U.dia.innerHTML = QC.diatonic().map((c, d) => `<button class="btn" data-dia="${d}" aria-pressed="${c.rootPc === ch.rootPc && c.q === (TRI[ch.q] || ch.q)}"><small>${c.roman}</small>${H(c.name)}</button>`).join('');
  U.root.innerHTML = Array.from({ length: 12 }, (_, pc) => `<button class="btn" data-root="${pc}" aria-pressed="${pc === ch.rootPc}">${H(pc === ch.rootPc ? ch.root : QC.nameOf(pc))}</button>`).join('');
  for (const b of U.qs.children) b.setAttribute('aria-pressed', b.dataset.q === ch.q); U.q.value = ch.q; if (document.activeElement !== U.txt) U.txt.value = H(ch.name); if (document.activeElement !== U.sec) U.sec.value = bar.h || '';
  U.el('prev').disabled = sel === 0; U.el('nextc').textContent = sel === S.prog.length - 1 ? 'Nieuwe maat' : 'Volgende'; U.el('left').disabled = w.b === 0; U.el('right').disabled = w.b === bs.length - 1; U.el('del').disabled = bs.length < 2; U.el('dup').disabled = U.el('add').disabled = S.prog.length > MAX - 4; };
const mineUI = () => { U.mine.innerHTML = mine.length ? mine.map((x, i) => `<option value="${i}">${QC.esc(x.naam)}</option>`).join('') : '<option value="">Nog niets bewaard</option>'; for (const k of ['mload', 'mdel']) U.el(k).disabled = !mine.length; };
const tapUI = () => { const n = tapN(), B = beats(); U.tapn.innerHTML = Array.from({ length: B }, (_, k) => `<button class="btn" data-n="${k + 1}" aria-pressed="${k + 1 === n}" aria-label="${k + 1} ${k ? 'akkoorden' : 'akkoord'} per maat"><b>${k + 1}</b><span>${slots(k + 1).map(f => `<i style="flex:${f}"></i>`).join('')}</span></button>`).join('');
  const btn = (c, a, sm, nm = c.name) => `<button class="btn" ${a} style="background:${chCol(c)};color:${ink(chCol(c))}">${sm ? `<small>${sm}</small>` : ''}${H(nm)}</button>`; U.tapdia.innerHTML = QC.diatonic().map((c, d) => btn(c, `data-tap="${d}"`, c.roman)).join('');
  for (const b of U.tapq.children) b.setAttribute('aria-pressed', b.dataset.tq === S.tapQ); U.taproot.innerHTML = Array.from({ length: 12 }, (_, pc) => btn(QC.chord(QC.nameOf(pc), S.tapQ), `data-tr="${pc}" aria-label="${H(QC.nameOf(pc) + QC.SUF[S.tapQ])}"`, '', QC.nameOf(pc))).join('');
  U.taps.textContent = sel >= 0 ? 'Je wijzigt nu een akkoord. Wat je aantikt, komt op die plek.' : S.empty ? 'Tik je eerste akkoord aan, op de cirkel of hieronder.' : S.fill ? `Nog ${n - S.fill} ${n - S.fill === 1 ? 'akkoord' : 'akkoorden'} in maat ${toBars(S.prog).length}. Tot die tijd klinkt het laatste akkoord door.` : `Het volgende akkoord begint maat ${toBars(S.prog).length + 1}.`;
  for (const k of ['wipe', 'clear', 'again']) U.el(k).disabled = S.empty; };
const render = () => { if (!el) return; strip(); edit(); const so = isFree(); for (const b of U.src.children) b.setAttribute('aria-pressed', b.dataset.src === S.src); U.std.hidden = U.cxw.hidden = so; U.songw.hidden = S.src !== 'song'; U.tapw.hidden = !isTap(); U.pal.hidden = !isTap() || sel >= 0; if (isTap()) tapUI(); U.keyw.hidden = !so; U.el('rec').hidden = isTap(); U.el('rnd').hidden = so; U.skey.value = `${QC.state.key}-${QC.state.mode}`; U.skey.querySelectorAll('option').forEach(o => { const [i, m] = o.value.split('-'); o.textContent = QC.keyName(+i, m); }); U.preset.value = S.preset; const p = PR.find(x => x.id === S.preset); U.pinfo.textContent = p ? p.uitleg : `${S.name || 'Eigen schema'}.`; const nb = toBars(S.prog).length; U.cnt.textContent = S.empty ? 'Nog leeg' : `${nb} ${nb === 1 ? 'maat' : 'maten'}, ${S.prog.length} ${S.prog.length === 1 ? 'akkoord' : 'akkoorden'}`; U.el('undo').disabled = !undo.length; if (!run) idle(); };
const styleUI = () => { const st = ST[S.style]; U.style.value = S.style; U.sinfo.textContent = `${st.meter}. ${st.uitleg}`; U.sw.value = S.sw; tempoUI(); strip(); edit(); U.pal.hidden = !isTap() || sel >= 0; if (isTap()) tapUI(); if (!run) idle(); };
const tempoUI = () => { if (document.activeElement !== U.bpm || +U.bpm.value !== S.bpm) U.bpm.value = S.bpm; U.bpmn.textContent = S.bpm; };
const setBpm = v => { S.bpm = Math.max(40, Math.min(240, Math.round(v))); if (run) run.bpm = S.bpm; tempoUI(); save(); };
const setRec = on => { if (on === rec) return; rec = on; W.capture(on ? fromWheel : null); capOn = false; if (!on) cap(); if (el) { const b = U.el('rec'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Klaar met opnemen' : 'Neem op van cirkel'; U.rech.hidden = !on; } };
// ---- aantikken ---- elk aangewezen akkoord schuift achteraan; S.fill = aantal al gevulde plekken in de laatste, nog open maat
const beats = () => ST[S.style].n / ST[S.style].beat, tapN = () => Math.min(S.tapN, beats());
const slots = n => n === 3 && beats() === 4 ? [2, 1, 1] : n === 2 && beats() === 3 ? [2, 1] : Array(n).fill(1);
const lay = (c, n) => { const w = slots(Math.max(n, c.length)), sum = w.reduce((a, x) => a + x, 0); let left = 1; return c.map((x, i) => { const d = i === c.length - 1 ? left : w[i] / sum; left -= d; return { ...x, d }; }); }; // het laatste akkoord klinkt door tot de maat vol is
const toEnd = () => { U.sheet.scrollTop = U.sheet.scrollHeight; };
const append = ch => { if (S.prog.length >= MAX) return say('Het schema zit vol.'); const n = tapN(), bs = S.empty ? [] : toBars(S.prog), it = rel(ch, km(QC.state), true), open = S.fill > 0 && S.fill < n && bs.length; let k = 1;
  if (open) { const b = bs.at(-1); b.c = lay([...b.c, it], n); k = b.c.length; } else bs.push({ c: lay([it], n) }); sel = -1; hear(ch); setProg(flat(bs), { name: S.name, loop: S.loop, fill: k < n ? k : 0 }); toEnd(); };
const cap = () => { if (rec) return; const on = isTap() && el && !el.hidden; if (on) { W.capture(tapWheel); capOn = true; } else if (capOn) { W.capture(null); capOn = false; } document.body.classList.toggle('tikken', !!on); };
let capOn = false;
const tapWheel = d => { const ch = QC.chord(d.root, d.q); W.pulse(d.i, d.ring); point(ch); };
const point = ch => { if (sel >= 0) putCh(ch); else append(ch); };
const fromWheel = d => { if (!rec || el.hidden || sel < 0) { setRec(false); W.capture(null); QC.emit('pick', d); return; } // vangnet als de tab buiten ons om wisselde
  const p = [...S.prog], ch = QC.chord(d.root, d.q), nw = rel(ch, km(QC.state)); p[sel] = { ...p[sel], f: 0, ...nw }; if (sel === p.length - 1 && p.length < MAX) p.push({ ...nw, d: 1 }); if (sel < p.length - 1) sel++; hear(ch); setProg(p, { name: S.name || 'Van de cirkel' }); };
const hear = ch => { if (!run) QC.playChord?.(ch, { dur: 1.1 }); };
const put = it => { const p = [...S.prog]; p[sel] = { s: it.s, l: it.l, q: it.q, f: it.f, d: p[sel].d, h: p[sel].h }; setProg(p, { name: S.name, fill: S.fill }); hear(abs(it)); };
const putCh = ch => put(rel(ch, km(QC.state), true, true));
// akkoord uit tekst, ook Bes, Fis en ingewikkelde soorten; die laatste worden teruggebracht tot iets wat de band kent
const SIMP = [[/^m(in)?7?\(?[b♭-]5\)?$/, 'm7b5'], [/^(maj|M|Δ)(9|11|13).*$/, 'maj9'], [/^(maj|M|Δ)7.+$/, 'maj7'], [/^m(in)?\(?(maj|M|Δ)7?\)?$/, 'min'], [/^m(in)?(11|13)$/, 'm9'], [/^m(in)?(7|9).+$/, 'm7'], [/^m(in)?add\d+$/, 'min'], [/^(7|9|11|13)sus[24]?$/, 'sus4'], [/^(11|13)$/, '9'], [/^(aug7|\+7|7\+)$/, 'aug'], [/^7.*(5|9|11|13)\)?$/, '7'], [/^5$/, 'maj'], [/^6\/?9$/, '6'], [/^2$/, 'add9'], [/^(add)?(4|11)$/, 'maj'], [/^add2$/, 'add9']];
const readCh = (raw, strict) => { const t = raw.trim().replace(/[,;]+$/, '').replace(/^\((.*)\)$/, '$1'); if (strict && !/^[A-G]/.test(t)) return null; const x = t.replace(/^([A-G])es(?!us)/i, '$1b').replace(/^([A-G])is/i, '$1#').replace(/^([EA])s(?!us)/i, '$1b'), a = QC.parse(x); if (a) return { ch: a };
  const m = /^([A-Ga-g][#♯b♭]?)(.+?)(\/[A-G][#♯b♭]?)?$/.exec(x), r = m && SIMP.find(y => y[0].test(m[2])), c = r && QC.parse(m[1] + (r[1] === 'maj' ? '' : r[1])); return c ? { ch: c, was: t } : null; };
const fromText = () => { const r = readCh(U.txt.value.replace(/\s/g, '')); if (!r) { U.terr.textContent = 'Dat akkoord ken ik niet. Probeer iets als F#m7, Bb of Csus4.'; return; } U.terr.textContent = r.was ? `Vereenvoudigd tot ${H(r.ch.name)}.` : ''; putCh(r.ch); };
const readSong = txt => { // heel liedje: | is een maatstreep, spaties verdelen de maat, % herhaalt, . houdt aan, [Refrein] begint een deel
  const bars = [], bad = new Set(), simp = new Set(); let skip = 0, over = 0, h = '', rep = 0; const three = ST[S.style].n / ST[S.style].beat === 3;
  const addBar = toks => { if (toks.length === 1 && /^[%𝄎]$/.test(toks[0])) { if (bars.length) bars.push({ h, c: bars.at(-1).c.map(x => ({ ...x })) }); h = ''; return; }
    const c = []; for (const t of toks) { if (/^[.\/%\-\u2013]+$/.test(t)) { if (c.length) c.at(-1).w += t.length; continue; } const r = readCh(t); if (!r) { bad.add(t); if (c.length) c.at(-1).w++; continue; } if (r.was) simp.add(`${t} werd ${H(r.ch.name)}`); c.push({ ch: r.ch, w: 1 }); }
    if (!c.length) return; if (c.length > 4) { over++; c.length = 4; } if (c.length === 3 && !three && c.every(x => x.w === 1)) c[0].w = 2; const sum = c.reduce((a, x) => a + x.w, 0); bars.push({ h, c: c.map(x => ({ ch: x.ch, d: x.w / sum })) }); h = ''; };
  const again = (from, n) => { const part = bars.slice(from); for (let k = 1; k < Math.min(n, 9); k++) bars.push(...part.map(b => ({ h: '', c: b.c.map(x => ({ ...x })) }))); };
  for (let ln of txt.split(/\r?\n/)) { ln = ln.trim(); if (!ln) continue; let m = /^\[([^\]]+)\]\s*(.*)$/.exec(ln) || /^([^|:]{2,30}):(?!\|)\s*(.*)$/.exec(ln); if (m) { h = m[1].trim().slice(0, 30); rep = bars.length; ln = m[2]; if (!ln) continue; }
    const from = bars.length; let times = 0; if (!ln.includes(':|')) ln = ln.replace(/\s+\(?(?:x\s?(\d)|(\d)\s?x)\)?$/i, (_, a, b) => { times = +(a || b); return ''; });
    if (ln.includes('|')) { for (const p of ln.replace(/\|\|/g, '|').split(/(\|:|:\|(?:\s*\(?x?\s?\d+\s?x?\)?)?|\|)/i)) { const v = p.trim(); if (!v || v === '|') continue; if (v === '|:') rep = bars.length; else if (v.startsWith(':|')) { again(rep, +(/\d+/.exec(v)?.[0] || 2)); rep = bars.length; } else addBar(v.split(/\s+/)); } }
    else { const t = ln.split(/\s+/); if (t.every(x => /^[%.\-]$/.test(x) || readCh(x, true)) && t.some(x => readCh(x, true))) for (const x of t) addBar([/^[.\-]$/.test(x) ? '%' : x]); else { skip++; continue; } }
    if (times > 1) again(from, times); }
  return { bars, bad: [...bad], simp: [...simp], skip, over }; };
const guessKey = cs => { // weegt hoe goed de akkoorden passen; eerste en laatste akkoord tellen extra
  const sum = cs.reduce((a, x) => a + x.d, 0); let best = null, bs = -1e9; for (const mode of ['maj', 'min']) for (let i = 0; i < 12; i++) { const di = QC.diatonic(i, mode), t = di[0], sc = di.map(x => x.rootPc); let v = 0;
    for (const { ch, d } of cs) { const q = TRI[ch.q] || ch.q; v += d * (di.some(y => y.rootPc === ch.rootPc && (y.q === q || q.startsWith('sus'))) ? 1 : mode === 'min' && ch.rootPc === di[4].rootPc && q === 'maj' ? .95 : sc.includes(ch.rootPc) ? .2 : -.5); }
    for (const e of [cs[0], cs.at(-1)]) if (e.ch.rootPc === t.rootPc && (TRI[e.ch.q] || e.ch.q) === t.q) v += .5 + sum * .06; if (v > bs) { bs = v; best = [i, mode]; } } return best; };
const setSong = (bars, key) => { if (S.empty) return QC.setKey(...key); snap([QC.state.key, QC.state.mode]); const k = { key: key[0], mode: 'maj' }; S.prog = flat(bars.map(b => ({ h: b.h, c: b.c.map(x => ({ ...rel(x.ch, k, true), d: x.d })) }))); S.mode = 'maj'; S.preset = ''; QC.setKey(...key); save(); render(); }; // akkoorden blijven klinken zoals ze zijn, alleen de toonsoort eromheen verandert
const absBars = () => toBars(S.prog).map(b => ({ h: b.h, c: b.c.map(x => ({ ch: abs(x), d: x.d })) }));
const barText = b => { const n = b.c.map(x => H(abs(x).name)); if (new Set(b.c.map(x => x.d.toFixed(3))).size < 2 && n.length !== 3) return n.join(' '); const u = Math.min(...b.c.map(x => x.d)); return b.c.map((x, i) => n[i] + ' .'.repeat(Math.max(0, Math.round(x.d / u) - 1))).join(' '); };
const songText = () => { const out = []; let row = []; const end = () => { if (row.length) out.push('| ' + row.join(' | ') + ' |'); row = []; }; for (const b of toBars(S.prog)) { if (b.h) { end(); out.push(`[${b.h}]`); } row.push(barText(b)); if (row.length === 4) end(); } end(); return out.join('\n'); };
const asText = () => { const st = ST[S.style]; return `${PR.find(p => p.id === S.preset)?.naam || S.name || 'Eigen schema'}\n${QC.keyName()}, ${st.naam}, ${st.meter}, ${S.bpm} bpm\n\n${songText()}`; };
const onBars = (f, name = S.name) => { const bs = toBars(S.prog), w = where(bs, sel), b = f(bs, w); if (b == null) return; sel = bs.slice(0, b).reduce((a, x) => a + x.c.length, 0); setProg(flat(bs), { name }); };
const go = i => { sel = i; U.terr.textContent = ''; edit(); strip(); U.pal.hidden = !isTap() || sel >= 0; if (isTap()) tapUI(); if (!run) idle(); };
const DO = {
  play: () => run ? stop() : start(), tap: () => { const t = performance.now(); if (taps.length && t - taps.at(-1) > 2000) taps = []; taps.push(t); taps = taps.slice(-6); if (taps.length > 1) setBpm(60000 * (taps.length - 1) / (taps.at(-1) - taps[0])); else say('Blijf tikken in de maat.'); },
  min: () => setBpm(S.bpm - 1), plus: () => setBpm(S.bpm + 1), full: () => full(!U.disp.classList.contains('full')), rnd: surprise,
  undo: () => { const u = undo.pop(); if (!u) return; const m = JSON.parse(u); swap(m[4]); [S.prog, S.preset, S.name, S.mode, , S.loop, , S.fill, S.empty] = m; if (S.empty) { sel = -1; if (run) stop(); } if (m[6]) QC.setKey(...m[6]); syncMode(); sel = Math.min(sel, S.prog.length - 1); save(); render(); },
  copy: () => { if (S.empty) return say('Het schema is nog leeg.'); const t = asText(), no = () => { U.copy.hidden = false; U.copy.value = t; U.copy.focus(); U.copy.select(); say('Kopiëren mocht niet van de browser. De tekst staat hieronder klaar.'); }; try { navigator.clipboard.writeText(t).then(() => say('Schema gekopieerd.'), no); } catch { no(); } },
  rec: () => setRec(!rec), done: () => { setRec(false); go(-1); }, set: fromText,
  wipe: () => { if (S.empty) return; const bs = toBars(S.prog), b = bs.at(-1); sel = -1; if (b.c.length > 1) { b.c = lay(b.c.slice(0, -1), tapN()); setProg(flat(bs), { name: S.name, loop: S.loop, fill: b.c.length < tapN() ? b.c.length : 0 }); } else if (bs.length > 1) { bs.pop(); setProg(flat(bs), { name: S.name, loop: S.loop }); } else DO.clear(); toEnd(); },
  clear: () => { if (S.empty) return; if (run) stop(); sel = -1; setProg(one(), { name: 'Aangetikt schema', loop: -1, empty: true }); },
  tdown: () => QC.setKey(QC.state.key - 7), tup: () => QC.setKey(QC.state.key + 7), // zeven kwinten is een halve toon
  again: () => { if (S.empty) return; const bs = toBars(S.prog); if (S.prog.length + bs.at(-1).c.length > MAX) return; sel = -1; bs.push({ c: bs.at(-1).c.map(x => ({ ...x })) }); setProg(flat(bs), { name: S.name, loop: S.loop }); toEnd(); },
  prev: () => sel > 0 && go(sel - 1), nextc: () => { if (sel < S.prog.length - 1) return go(sel + 1); if (S.prog.length < MAX) onBars((bs, w) => { bs.push({ c: [{ ...bs[w.b].c.at(-1), d: 1 }] }); return bs.length - 1; }); }, from: () => { const T = where(toBars(S.prog), sel).b; stop(); const L = line(ST[S.style]); if (T < L.off || T >= L.off + L.bars) { S.loop = -1; strip(); start(T); } else start(T - L.off); },
  left: () => move(-1), right: () => move(1), dup: () => onBars((bs, { b }) => { bs.splice(b + 1, 0, { c: bs[b].c }); return b + 1; }), add: () => onBars((bs, { b }) => { bs.splice(b + 1, 0, { c: [{ ...rel(QC.diatonic()[0], km(QC.state)), d: 1 }] }); return b + 1; }),
  del: () => onBars((bs, { b }) => { if (bs.length < 2) return null; const [x] = bs.splice(b, 1); if (x.h && bs[b] && !bs[b].h) bs[b].h = x.h; return Math.min(b, bs.length - 1); }),
  read: () => { const r = readSong(U.song.value); if (!r.bars.length) { U.smsg.textContent = 'Ik vond geen akkoorden. Schrijf bijvoorbeeld | G | D | Em C | G |.'; return; } let n = 0; const total = r.bars.length; r.bars = r.bars.filter(b => (n += b.c.length) <= MAX);
    const key = guessKey(r.bars.flatMap(b => b.c)); sel = -1; setRec(false); S.loop = -1; setSong(r.bars, key); restart(); const nb = r.bars.length;
    U.smsg.textContent = [`${nb} ${nb === 1 ? 'maat' : 'maten'} overgenomen. Dit lijkt ${QC.keyName()}; klopt dat niet, kies dan hieronder een andere toonsoort.`, r.bad.length && `Niet herkend en overgeslagen: ${r.bad.slice(0, 8).join(', ')}.`, r.simp.length && `Vereenvoudigd: ${r.simp.slice(0, 6).join(', ')}.`, r.over && `In ${r.over} ${r.over === 1 ? 'maat' : 'maten'} stonden meer dan vier akkoorden; de eerste vier zijn gebruikt.`, r.skip && `${r.skip} ${r.skip === 1 ? 'regel' : 'regels'} zonder akkoorden overgeslagen.`, nb < total && `Het liedje was te lang: ${total - nb} maten vielen af.`].filter(Boolean).join(' '); },
  fill: () => { U.song.value = songText(); U.smsg.textContent = 'Pas de tekst aan en kies Zet om.'; },
  msave: () => { if (S.empty) return say('Het schema is nog leeg.'); const naam = U.mname.value.trim().slice(0, 40) || `Schema ${mine.length + 1}`, x = { naam, src: S.src, key: [QC.state.key, QC.state.mode], mode: S.mode, prog: S.prog, style: S.style, bpm: S.bpm, sw: S.sw }, i = mine.findIndex(y => y.naam === naam); if (i >= 0) mine[i] = x; else mine.push(x); QC.save('band-schemas', mine); mineUI(); U.mine.value = i >= 0 ? i : mine.length - 1; U.mname.value = ''; say(`"${naam}" is ${i >= 0 ? 'overschreven' : 'bewaard'}.`); },
  mload: () => { const x = mine[+U.mine.value]; if (!x) return; sel = -1; setRec(false); const to = S.bufs[x.src] ? x.src : 'std'; swap(to); if (to !== 'std' && x.key) { setProg(x.prog, { name: x.naam, loop: -1 }); QC.setKey(...x.key); } else setProg(toMode(x.prog, x.mode, km(QC.state).mode), { name: x.naam, loop: -1 }); if (ST[x.style]) S.style = x.style; S.sw = x.sw ?? ST[S.style].sw * 100; setBpm(x.bpm || S.bpm); styleUI(); save(); restart(); },
  mdel: () => { const x = mine.splice(+U.mine.value, 1)[0]; QC.save('band-schemas', mine); mineUI(); if (x) say(`"${x.naam}" is weg.`); }, seed: () => { S.seed = rnd() * 1e6 | 0; S.mix.m.m = false; U.mix.querySelector('[data-mute=m]').setAttribute('aria-pressed', false); save(); say('Nieuwe melodie, elke ronde dezelfde zodat je kunt meedoen.'); }
};
const move = d => onBars((bs, { b }) => { const j = b + d; if (j < 0 || j >= bs.length) return null; [bs[b].c, bs[j].c] = [bs[j].c, bs[b].c]; return j; }); // de namen van de delen blijven op hun plek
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
#bd-sheet{container-type:inline-size;max-height:470px;overflow-y:auto;position:relative;padding:3px}#bd-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));row-gap:12px}#bd-strip h4{grid-column:1/-1;margin:6px 0 -6px;font:900 22px/1.1 var(--disp)}@container (max-width:520px){#bd-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bd-bar{border-right:3px solid var(--ink);padding:0 5px;display:grid;gap:3px}.bd-bar{box-shadow:-3px 0 0 var(--ink)}.bd-no{font-size:13px;line-height:1;color:var(--mut);font-weight:600}.bd-bar.cur{background:var(--soft)}.bd-bar.cur .bd-no{color:var(--ink)}.bd-bar>div{display:flex;gap:3px}
.bd-ch{container-type:inline-size;border:0;border-radius:6px;min-height:76px;padding:5px 1px;cursor:pointer;display:grid;justify-items:center;align-content:center;overflow:hidden}
.bd-ch small{font-size:14px;font-weight:600;line-height:1.2}.bd-ch b{font:900 min(28px,calc((100cqi - 4px) / var(--n,2)))/1.15 var(--disp);white-space:nowrap}.bd-ch i{font-style:normal;font-size:15px;line-height:.8;letter-spacing:1px;height:12px}.bd-ch.now{outline:4px solid var(--ink);outline-offset:-1px;z-index:1}.bd-ch[aria-pressed=true]{box-shadow:inset 0 0 0 4px var(--panel),0 0 0 2px var(--ink)}
@media(max-width:860px){body.tikken main{display:block}body.tikken #stage{position:sticky;top:0;z-index:3;background:var(--bg);padding-block:6px;margin-bottom:8px}body.tikken #turn{display:none}body.tikken #wheel{max-width:min(340px,42vh)}body.tikken #bd-src{scroll-margin-top:calc(min(340px,42vh) + 22px)}}
#bd-src{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#bd-src .btn{padding:8px 2px;font-size:15px}.bd-gh{min-height:76px;border:2px dashed var(--mut);border-radius:6px}.bd-bar.nx{box-shadow:-3px 0 0 var(--ink);border-color:transparent}
#bd-tapn{display:grid;grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:6px}#bd-tapn .btn{display:grid;gap:5px;justify-items:stretch;padding:6px 8px}#bd-tapn b{font:900 22px/1 var(--disp)}#bd-tapn span{display:flex;gap:3px}#bd-tapn i{height:7px;border-radius:2px;background:currentColor}
#bd-tapdia,#bd-taproot{display:grid;gap:6px}#bd-tapdia{grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}#bd-taproot{grid-template-columns:repeat(6,minmax(0,1fr))}#bd-tapdia .btn,#bd-taproot .btn{border-color:transparent;padding:4px 1px;font:900 21px/1.1 var(--disp)}#bd-tapdia .btn{display:grid;justify-items:center;align-content:center;min-height:62px}#bd-tapdia small{font:500 14px/1.2 'Instrument Sans',sans-serif}#bd-taproot .btn{font-size:clamp(14px,4.4vw,19px)}#bd-tapq{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#bd-tapq .btn{padding:4px 1px}#bd-pal h4,#bd-tapw h4{margin:0 0 6px;font-size:15px}#bd-pat{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:6px}#bd-pat .btn{display:flex;gap:3px;padding:6px}#bd-pat i{font-style:normal;font-size:14px;background:var(--soft);color:var(--ink);border-radius:3px;line-height:28px}#bd-pat [aria-pressed=true] i{background:var(--red);color:var(--onred)}
#bd-root{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}#bd-qs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#bd-root .btn,#bd-qs .btn{padding:4px 1px;font-size:16px}#bd-edit h4{margin:0 0 6px;font-size:15px}#bd-song{font:16px/1.6 ui-monospace,Menlo,Consolas,monospace;resize:vertical}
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
<div class="stackv" style="gap:12px"><div class="bd-h"><h3>Schema</h3><div class="row"><button class="btn" data-do="rnd">Verras me</button><button class="btn" data-do="undo">Ongedaan maken</button></div></div>
<div id="bd-src" role="group" aria-label="Soort schema"><button class="btn" data-src="std">Kant-en-klaar</button><button class="btn" data-src="tap">Aantikken</button><button class="btn" data-src="song">Typen</button></div>
<label id="bd-std">Kies een schema<select id="bd-preset"><option value="">Eigen schema</option>${opt(PR.map(p => [p.id, p.naam]))}</select><span class="mut" id="bd-pinfo" style="font-weight:400"></span></label>
<div id="bd-tapw" class="stackv" hidden><div><h4>Akkoorden per maat</h4><div id="bd-tapn"></div></div><p id="bd-taps" role="status" style="margin:0;font-weight:600"></p></div>
<div id="bd-songw" class="stackv" style="gap:10px" hidden><label for="bd-song">Typ of plak je schema<textarea id="bd-song" rows="6" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="[Couplet]&#10;| G | D | Em C | G |&#10;[Refrein]&#10;| C . . D | G | % | D |"></textarea></label>
<div class="row"><button class="btn pri" data-do="read">Zet om</button><button class="btn" data-do="fill">Huidige akkoorden als tekst</button></div><p class="mut" id="bd-smsg" role="status" style="margin:0">Een streep is een maatstreep. Twee akkoorden tussen strepen delen de maat, een punt houdt het akkoord een tel aan, % herhaalt de vorige maat. Of tik hieronder de maten zelf in.</p>
</div><div class="bd-h"><b id="bd-cnt"></b><label id="bd-loopw" class="inl" style="font-size:14px;min-height:0">Speel<select id="bd-loop" style="width:auto"></select></label></div>
<div id="bd-sheet"><div id="bd-strip"></div></div><p class="mut" id="bd-hint" style="margin:0">Tik een akkoord aan om de maat te wijzigen. De breedte en de stippen laten zien hoeveel tellen het duurt.</p>
<div id="bd-edit" class="box stackv" hidden><div class="bd-h"><b id="bd-et"></b><button class="btn" data-do="done">Sluiten</button></div>
<div><h4>Verdeling van deze maat, in tellen</h4><div id="bd-pat"></div></div>
<div><h4>Past in de toonsoort</h4><div id="bd-dia"></div></div>
<div><h4>Vrije keuze: grondtoon en soort</h4><div class="stackv" style="gap:8px"><div id="bd-root"></div><div id="bd-qs">${[['maj', 'groot'], ['min', 'm'], ['7', '7'], ['m7', 'm7'], ['maj7', 'maj7'], ['sus4', 'sus4'], ['dim', 'dim'], ['6', '6']].map(([q, n]) => `<button class="btn" data-q="${q}">${n}</button>`).join('')}</div></div></div>
<div class="grid"><label>Alle soorten<select id="bd-q">${opt(Object.keys(QC.CH).map(q => [q, QN[q] || q]))}</select></label><label>Of typ het zelf<span class="row" style="flex-wrap:nowrap"><input type="text" id="bd-txt" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="12"><button class="btn" data-do="set">Zet</button></span></label></div><span class="err" id="bd-terr" role="status"></span>
<div class="row"><button class="btn" data-do="prev">Vorige</button><button class="btn pri" data-do="nextc">Volgende</button><button class="btn" data-do="from">Speel vanaf hier</button><button class="btn" data-do="rec" aria-pressed="false">Neem op van cirkel</button></div><p class="mut" id="bd-rech" style="margin:0" hidden>Tik akkoorden op de cirkel. Elk tikje vult een vak en schuift door, aan het eind groeit het schema mee.</p>
<div class="row"><button class="btn" data-do="add">Maat toevoegen</button><button class="btn" data-do="dup">Maat dupliceren</button><button class="btn" data-do="left">Maat naar links</button><button class="btn" data-do="right">Maat naar rechts</button><button class="btn" data-do="del">Maat verwijderen</button></div>
<label>Hier begint een deel, bijvoorbeeld Refrein<input type="text" id="bd-sec" maxlength="30" autocomplete="off" placeholder="Leeg laten als dat niet zo is"></label></div>
<div id="bd-pal" class="stackv" hidden><div><h4>Past in de toonsoort</h4><div id="bd-tapdia"></div></div><div><h4>Andere akkoorden: kies een soort en tik de grondtoon</h4><div class="stackv" style="gap:8px"><div id="bd-tapq">${[['maj', 'groot'], ['min', 'm'], ['7', '7'], ['m7', 'm7'], ['maj7', 'maj7'], ['sus4', 'sus4'], ['dim', 'dim'], ['6', '6']].map(([q, n]) => `<button class="btn" data-tq="${q}">${n}</button>`).join('')}</div><div id="bd-taproot"></div></div></div>
<div class="row"><button class="btn" data-do="wipe">Wis laatste</button><button class="btn" data-do="again">Herhaal laatste maat</button><button class="btn" data-do="clear">Leegmaken</button></div></div>
<div id="bd-keyw" hidden><label>Toonsoort van het schema<select id="bd-skey">${['maj', 'min'].flatMap(m => QC.KEYS.map(k => `<option value="${k.i}-${m}">${QC.keyName(k.i, m)}</option>`)).join('')}</select><span class="mut" style="font-weight:400">Hier kiezen verandert de akkoorden niet. De knoppen hieronder transponeren het hele schema.</span></label><div class="row" style="margin-top:8px"><button class="btn" data-do="tdown">Halve toon lager</button><button class="btn" data-do="tup">Halve toon hoger</button></div></div>
<label id="bd-cxw">Kleur<select id="bd-cx">${opt([['zo', 'Zoals genoteerd'], ['drie', 'Drieklank'], ['zeven', 'Septiem'], ['rijk', 'Rijk']], S.cx)}</select></label><p class="mut" id="bd-msg" role="status"></p></div>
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
    if (d.do) DO[d.do](); else if (d.i) { const i = +d.i; if (sel === i && !rec) sel = -1; else { sel = i; hear(abs(S.prog[i])); } go(sel); }
    else if (d.src) { if (d.src !== S.src) { setRec(false); sel = -1; swap(d.src); if (S.empty && run) stop(); syncMode(); save(); render(); restart(); cap(); if (isTap() && matchMedia('(max-width:860px)').matches) U.src.scrollIntoView({ block: 'start' }); } }
    else if (d.n) { S.tapN = +d.n; if (S.fill >= S.tapN) S.fill = 0; else if (S.fill) { const bs = toBars(S.prog), b = bs.at(-1); b.c = lay(b.c, S.tapN); S.prog = flat(bs); } save(); render(); } else if (d.tap) point(QC.diatonic()[+d.tap]); else if (d.tq) { S.tapQ = d.tq; save(); tapUI(); } else if (d.tr) point(QC.chord(QC.nameOf(+d.tr), S.tapQ));
    else if (d.pat) onBars((bs, w) => { const p = PAT[ST[S.style].n / ST[S.style].beat][+d.pat], c = bs[w.b].c, sum = p.reduce((a, x) => a + x, 0); bs[w.b].c = p.map((x, i) => ({ ...(c[i] || c.at(-1)), d: x / sum })); return w.b; })
    else if (d.root) putCh(QC.chord(QC.nameOf(+d.root), abs(S.prog[sel]).q)); else if (d.q) putCh(QC.chord(abs(S.prog[sel]).root, d.q));
    else if (d.dia) put(rel(QC.diatonic()[+d.dia], km(QC.state))); else if (d.mute) { const m = S.mix[d.mute]; m.m = !m.m; b.setAttribute('aria-pressed', m.m); if (d.mute === 'm') U.mel.textContent = ''; save(); } });
  el.addEventListener('input', e => { const x = e.target, d = x.dataset; if (x === U.bpm) setBpm(+x.value); else if (d.vol) { S.mix[d.vol].v = +x.value; save(); } else if (x === U.sw) { S.sw = +x.value; save(); } else if (x === U.human) { S.human = +x.value; save(); } });
  el.addEventListener('change', e => { const x = e.target, d = x.dataset;
    if (x === U.style) { S.style = x.value; S.sw = ST[S.style].sw * 100; if (!S.hold) setBpm(ST[S.style].bpm); styleUI(); save(); } else if (x === U.preset) { if (x.value) loadPreset(x.value); else { S.preset = ''; S.name = ''; save(); render(); } }
    else if (x === U.skey) { const [i, m] = x.value.split('-'); setSong(absBars(), [+i, m]); } else if (x === U.loop) { S.loop = +x.value; save(); restart(); } else if (x === U.sec) onBars((bs, w) => { bs[w.b].h = x.value.trim(); return w.b; }); else if (x === U.cx) { S.cx = x.value; save(); render(); } else if (x === U.q) putCh(QC.chord(abs(S.prog[sel]).root, x.value));
    else if (d.set) { S[d.set] = ['who', 'instC', 'instM'].includes(d.set) ? x.value : +x.value; save(); } else if (d.chk) { S[d.chk] = x.checked; save(); } });
  U.txt.addEventListener('keydown', e => { if (e.key === 'Enter') fromText(); }); U.mname.addEventListener('keydown', e => { if (e.key === 'Enter') DO.msave(); });
  // capture loslaten voordat een andere tab of functie de cirkel krijgt
  document.addEventListener('click', e => { const b = e.target.closest?.('#tabs button'); if (b && b.id !== 't-band') { setRec(false); if (U.disp.classList.contains('full')) full(false); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setRec(false); if (U.disp.classList.contains('full')) full(false); } });
  QC.on('state', () => { syncMode(); render(); if (capOn) W.home(); }); QC.on('tab', cap); syncMode(); mineUI(); styleUI(); render(); };

QC.band = { mount, start: () => start(), stop, get playing() { return !!run; }, get chords() { return S.prog.map(it => abs(it)); },
  setChords(list) { swap('std'); const p = (list || []).filter(c => c && QC.CH[c.q] && QC.pc(c.root) != null).map(c => ({ ...rel(QC.chord(c.root, c.q), QC.state, true, true), d: 1 })); if (!p.length) return; sel = -1; setRec(false); S.name = ''; setProg(p, { name: 'Geladen schema', loop: -1 }); restart(); } };
}

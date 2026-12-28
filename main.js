'use strict';
// Bouwt de bediening: balk, tabs, toonsoortpaneel en functieoverzicht.
{
const $ = i => document.getElementById(i), A = QC.audio, H = QC.show;
let prev = null, tab = QC.load('tab', 'toon'), openFn = null, cleanup = null, filt = 'Alles', q = '';
const playCh = QC.playChord = (ch, o = {}) => { A.ensure(); prev = QC.voice(ch, prev); const p = QC.place(ch.rootPc, ch.q); QC.wheel.pulse(p.i, p.ring); A.chord([36 + ch.rootPc + (ch.rootPc < 4 ? 12 : 0), ...prev], { dur: 1.6, strum: .012, ...o }); };
// balk
$('bar').innerHTML = `<label class="inl" for="inst">Klank <select id="inst">${A.instruments.map(x => `<option value="${x.id}">${x.naam}</option>`).join('')}</select></label><label class="inl" for="vol">Volume <input type="range" id="vol" min="0" max="100" value="${QC.load('vol', 75)}"></label><button class="btn" id="stop">Stil</button>`;
$('inst').value = A.instrument; $('inst').onchange = e => { A.setInstrument(e.target.value); playCh(QC.diatonic()[0]); }; QC.on('instrument', id => $('inst').value = id);
A.setVolume(QC.load('vol', 75) / 100); $('vol').oninput = e => { A.setVolume(e.target.value / 100); QC.save('vol', +e.target.value); };
$('stop').onclick = () => { QC.band.stop(); A.stopAll(); };
// draaiknoppen
const turn = () => { $('turn').innerHTML = `<button class="btn" data-t="-1" aria-label="Kwint omlaag">Kwint omlaag</button><button class="btn" data-t="1" aria-label="Kwint omhoog">Kwint omhoog</button><button class="btn" data-m aria-pressed="${QC.state.mode === 'min'}">Mineur</button><button class="btn" data-top aria-pressed="${QC.state.top}">Grondtoon boven</button><button class="btn" data-nl aria-pressed="${QC.state.nl}">Bes en Fis</button><button class="btn" data-u ${QC.canUndo() ? '' : 'disabled'}>Terug</button>`; };
$('turn').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.t) QC.setKey(QC.state.key + +d.t); else if ('m' in d) QC.setKey(QC.state.key, QC.state.mode === 'min' ? 'maj' : 'min'); else if ('top' in d) QC.setState({ top: !QC.state.top }); else if ('nl' in d) QC.setState({ nl: !QC.state.nl }); else QC.undoKey(); };
// tabs
const T = [['toon', 'Toonsoort'], ['band', 'Begeleiding'], ['klank', 'Klank'], ['fn', 'Functies']];
$('tabs').innerHTML = T.map(([k, n]) => `<button role="tab" id="t-${k}" aria-controls="p-${k}">${n}</button>`).join('');
const show = QC.showTab = k => { tab = k; QC.save('tab', k); for (const [x] of T) { $('p-' + x).hidden = x !== k; $('t-' + x).setAttribute('aria-selected', x === k); } if (k !== 'fn' && openFn) close(); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) show(b.id.slice(2)); };
// toonsoortpaneel
const FN = { T: 'rust', S: 'beweging', D: 'spanning' };
const toon = () => { const { key, mode, sev } = QC.state, dia = QC.diatonic(key, mode, sev), k = QC.KEYS[key];
  const rel = mode === 'maj' ? [key, 'min', 'Zelfde voortekens'] : [key, 'maj', 'Zelfde voortekens'], par = mode === 'maj' ? [key - 3, 'min', 'Zelfde grondtoon'] : [key + 3, 'maj', 'Zelfde grondtoon'];
  $('p-toon').innerHTML = `<div class="stackv"><div><h2>${QC.keyName()}</h2><p class="mut">${QC.accText(key).replace(/^g/, 'G')}${key === 6 ? ' (of Ges groot met 6 mollen)' : ''}. Tik op de cirkel voor een toonsoort of akkoord.</p></div>
  <style>.sc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.sc .btn{padding:8px 0;font:900 26px/1 var(--disp);min-height:64px}.dia{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,112px),1fr));gap:6px}.dia button{border:0;border-radius:6px;padding:10px 4px;min-height:84px;cursor:pointer;color:#17120d;display:grid;justify-items:center}.dia b{font:900 28px/1.1 var(--disp)}.dia span{font-size:14px;font-weight:600}</style>
  <div><h3>Toonladder</h3><div class="sc" style="margin-top:8px">${QC.scale().map((n, d) => `<button class="btn" data-n="${d}">${H(n)}</button>`).join('')}</div></div>
  <div><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3>Akkoorden</h3><button class="btn" data-sev aria-pressed="${sev}">Septiemen</button></div><div class="dia">${dia.map((c, d) => { const p = QC.place(c.rootPc, c.q), col = QC.COLORS[p.i], n = parseInt(col.slice(1), 16), l = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; return `<button data-c="${d}" style="background:${col};color:${l < 118 ? '#fff' : '#17120d'}"><span>${c.roman}</span><b>${H(c.name)}</b><span>${FN[c.func]}</span></button>`; }).join('')}</div></div>
  <div class="row"><button class="btn pri" data-p="scale">Speel ladder</button><button class="btn" data-p="cad">Speel cadens</button><button class="btn" data-p="band">Start begeleiding</button></div>
  <div><h3>Buren</h3><div class="grid" style="margin-top:8px;grid-template-columns:repeat(2,minmax(0,1fr))">${[[key + 1, mode, 'Kwint omhoog'], [key - 1, mode, 'Kwint omlaag'], rel, par].map(([i, m, t]) => `<button class="btn" data-k="${QC.mod(i, 12)}" data-m="${m}">${QC.keyName(QC.mod(i, 12), m)}<br><span class="mut">${t}</span></button>`).join('')}</div></div></div>`; };
$('p-toon').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; A.ensure();
  const base = 60 + QC.pc(QC.tonic()) - (QC.pc(QC.tonic()) > 7 ? 12 : 0), st = QC.MODES[QC.state.mode];
  if (d.n) A.note(base + st[+d.n], { dur: 1 }); else if (d.c) playCh(QC.diatonic(undefined, undefined, QC.state.sev)[+d.c]); else if ('sev' in d) QC.setState({ sev: !QC.state.sev }); else if (d.k) { QC.setKey(+d.k, d.m); playCh(QC.diatonic()[0]); }
  else if (d.p === 'scale') [...st, 12, ...[...st].reverse()].forEach((s, k) => A.note(base + s, { t: A.now() + .05 + k * .24, dur: .3 }));
  else if (d.p === 'cad') { const D = QC.diatonic(); let v = null; [D[0], D[3], QC.state.mode === 'min' ? QC.chord(D[4].root, 'maj') : D[4], D[0]].forEach((c, k) => { v = QC.voice(c, v); A.chord([36 + c.rootPc, ...v], { t: A.now() + .05 + k * .75, dur: .8 }); }); }
  else if (d.p === 'band') { show('band'); QC.band.start(); } };
// cirkel aantikken: majeur en mineur kiezen de toonsoort als ze er buiten vallen, anders klinkt het akkoord
QC.on('pick', d => { const inKey = QC.diatonic().some(c => { const p = QC.place(c.rootPc, c.q); return p.i === d.i && p.ring === d.ring; }); if (!inKey && d.ring !== 'dim') QC.setKey(d.i, d.ring); playCh(QC.chord(d.root, d.q)); });
// functies
const list = () => { const gs = ['Alles', ...new Set(QC.fns.map(f => f.groep))], fs = QC.fns.filter(f => (filt === 'Alles' || f.groep === filt) && (f.naam + ' ' + f.kort).toLowerCase().includes(q));
  $('p-fn').innerHTML = `<div class="stackv"><style>.fl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:8px}.fl button{border:0;border-radius:8px;background:var(--soft);padding:12px;min-height:92px;text-align:left;cursor:pointer;display:grid;align-content:start;gap:4px}.fl button:hover{background:var(--ink);color:var(--panel)}.fl b{font:900 23px/1.05 var(--disp)}.fl span{font-size:14px;line-height:1.35}</style><div class="row" style="justify-content:space-between"><h2>${QC.fns.length} gekke functies</h2><button class="btn pri" id="fnr">Verras me</button></div><input type="text" id="fnq" placeholder="Zoek een functie" aria-label="Zoek een functie" value="${QC.esc(q)}"><div class="row">${gs.map(g => `<button class="btn" data-g="${g}" aria-pressed="${g === filt}">${g}</button>`).join('')}</div><div class="fl">${fs.map(f => `<button data-f="${f.id}"><b>${f.naam}</b><span>${f.kort}</span></button>`).join('') || '<p>Niets gevonden. Probeer een ander woord.</p>'}</div></div>`;
  $('fnq').oninput = e => { q = e.target.value.toLowerCase(); list(); const x = $('fnq'); x.focus(); x.setSelectionRange(q.length, q.length); }; };
const close = () => { try { cleanup?.(); } catch (e) { console.error(e); } cleanup = openFn = null; document.body.classList.remove('fnopen'); A.stopAll(); QC.wheel.reset(); list(); };
const open = QC.openFn = id => { if (openFn) close(); const f = QC.fns.find(x => x.id === id); show('fn'); openFn = id; document.body.classList.add('fnopen'); $('p-fn').innerHTML = `<div class="stackv"><div class="row" style="justify-content:space-between"><button class="btn" id="fnb">Alle functies</button><button class="btn" id="fnn">Volgende</button></div><div><h2>${f.naam}</h2><p class="mut">${f.kort}</p></div><div id="fnc" class="stackv"></div></div>`;
  try { cleanup = f.open($('fnc')); } catch (e) { console.error(e); $('fnc').textContent = 'Deze functie kon niet starten. Kies een andere.'; }
  if (matchMedia('(max-width:860px)').matches) $('stage').scrollIntoView({ block: 'start' }); };
$('p-fn').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) { filt = b.dataset.g; list(); } else if (b.dataset.f) open(b.dataset.f); else if (b.id === 'fnb') { close(); if (matchMedia('(max-width:860px)').matches) $('side').scrollIntoView({ block: 'start' }); } else if (b.id === 'fnr') open(QC.fns[Math.random() * QC.fns.length | 0].id); else if (b.id === 'fnn') open(QC.fns[(QC.fns.findIndex(f => f.id === openFn) + 1) % QC.fns.length].id); };
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea,[role=button],#p-fn') || QC.wheel.captured) return; if (e.key === 'ArrowRight') QC.setKey(QC.state.key + 1); else if (e.key === 'ArrowLeft') QC.setKey(QC.state.key - 1); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); QC.band.playing ? QC.band.stop() : QC.band.start(); } });
QC.band.mount($('p-band')); A.mount($('p-klank')); turn(); toon(); list(); show(tab); QC.on('state', () => { turn(); toon(); });
}

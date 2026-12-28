# De Kwintendraaier: modulecontract
Lees index.html (CSS-bouwstenen), core.js (theorie, QC.wheel, events) en main.js (hoe modules gemonteerd worden). Plain script, `'use strict'`, alles in een `{ }` blok, geen libraries, leesbaar, compact.
Interface en teksten: Nederlands, nuchter en licht grappig, GEEN em dashes, geen emoji. Tekst minimaal 13px, knoppen 44px. Werkt op 360px breed zonder zijwaarts scrollen. Licht en donker via CSS-variabelen (--ink --panel --soft --line --mut --red --onred --disp). Unieke element-ids met modulevoorvoegsel. Toon noot- en akkoordnamen ALTIJD via QC.show(). Gebruikersinvoer escapen (QC.esc) of textContent.
De pagina draait ook als artifact op claude.ai, in een sandbox. Daarom: geen alert/confirm/prompt, microfoon, download, print, MIDI. navigator.clipboard.writeText alleen in click met catch. Audio alleen na klik (roep QC.audio.ensure() aan). prefers-reduced-motion respecteren (QC.reduced()).

## QC.audio (audio.js)
ensure() maakt/hervat AudioContext en geeft ctx; now() (0 zonder ctx); master (GainNode-ingang waar eigen bronnen op aansluiten); analyser
note(midi,{t=now,dur=.6,vel=.7,inst,cents=0}) ; chord(midis,{t,dur,vel,inst,strum=0}) ; bass(midi,{t,dur,vel}) ; drum(type,{t,vel}) type: kick snare rim clap hat open ride crash shaker tom
freq(midi) volgens huidige stemming; setTuning(id, rootPc=0) id: gelijk rein pythagoras middentoon werckmeister; tuning; tunings [{id,naam,uitleg}]; setA4(hz)
instruments [{id,naam}], instrument, setInstrument(id) (emit 'instrument' met id); setVolume(0..1) setReverb(0..1); stopAll() stopt ook alles wat al gepland is
real, setReal(bool), loaded(id): echte opnames aan of uit, en of een pakket binnen is (emit 'opname' bij elke laadstap); bass() kent ook {tuba:true}
mount(el): tab "Klank"
## QC.band (band.js)
mount(el) (tab "Begeleiding"), start(), stop(), playing (getter), chords (huidige akkoorden), setChords([akkoord]) ; emit 'band' {playing} en 'chord' {ch,bar} op het hoorbare moment; zet QC.wheel.playing(i,ring)
## QC.playChord(ch,{t,dur,vel}) speelt akkoordobject met stemvoering en laat segment oplichten (alleen beschikbaar na main.js, dus gebruik binnen open())
## QC.fn({id,naam,groep,kort,open(el){...; return cleanup}})
el is een lege .stackv onder een al getoonde titel en korte zin (herhaal die niet). Tikken op de cirkel overnemen: QC.wheel.capture(fn). cleanup moet alle timers, rAF, listeners (QC.on geeft een off-functie) en eigen audionodes stoppen; main roept daarna audio.stopAll() en wheel.reset() aan. Elke functie: zinvolle beginstand meteen zichtbaar, gebruikt de cirkel zichtbaar, klinkt, en is muziektheoretisch correct.

## Schema's in QC.band
Een schema is een rij akkoorden {s, l, q, d, h}: s halve tonen en l letterstappen vanaf de grondtoon, q de soort, d het deel van de maat (per maat samen 1), h de naam van het deel dat daar begint. Er zijn drie werkplekken: std (kant-en-klaar), tap (aantikken) en song (typen). De laatste twee staan altijd ten opzichte van de majeurtoon van de positie op de cirkel. Bij aantikken neemt de band de cirkel over (QC.wheel.capture) zolang het tabblad open is; main.js meldt een tabwissel met het event 'tab'. setChords() geeft elk akkoord een hele maat en vult altijd de kant-en-klare werkplek, nooit de andere twee.

## QC.uitleg (uitleg.js)
mount(el), hide(). QC.showTab('uitleg') opent de uitleg.

# De Kwintendraaier

**Een interactieve kwintencirkel in de vorm van een langspeelplaat, met een begeleidingsband, echte opnames en 36 gekke functies.**

**[Open de Kwintendraaier in je browser](https://lv-alpha.github.io/kwintendraaier/)**

![De Kwintendraaier in lichte weergave, met de kwintencirkel links en het paneel van C groot rechts](docs/afbeeldingen/overzicht-licht.png)

De Kwintendraaier laat je toonsoorten zien, horen en gebruiken. Tik een vak aan en je hoort het akkoord. Kies een toonsoort en de akkoorden die erbij horen lichten op. Zet de band aan en je kunt meteen meespelen. Voor wie dan nog niet genoeg heeft, loopt er een kat over de cirkel.

De site is gewone HTML, CSS en JavaScript. Er is geen framework, geen bouwstap, geen server met een database en geen account nodig.

## Inhoud

- [Wat kan het?](#wat-kan-het)
- [Snel starten](#snel-starten)
- [Online zetten met GitHub Pages](#online-zetten-met-github-pages)
- [De kwintencirkel in het kort](#de-kwintencirkel-in-het-kort)
- [Handleiding](#handleiding)
  - [De cirkel](#de-cirkel)
  - [Tabblad Toonsoort](#tabblad-toonsoort)
  - [Tabblad Begeleiding](#tabblad-begeleiding)
  - [Tabblad Klank](#tabblad-klank)
  - [Tabblad Functies](#tabblad-functies)
  - [Ingebouwde uitleg](#ingebouwde-uitleg)
  - [Sneltoetsen](#sneltoetsen)
- [Alle 36 functies](#alle-36-functies)
- [Ideeën voor gebruik](#ideeën-voor-gebruik)
- [Hoe het geluid werkt](#hoe-het-geluid-werkt)
- [Techniek](#techniek)
- [Zelf uitbreiden](#zelf-uitbreiden)
- [Problemen oplossen](#problemen-oplossen)
- [Privacy](#privacy)
- [Bekende beperkingen](#bekende-beperkingen)
- [Bronnen en licenties](#bronnen-en-licenties)

## Wat kan het?

| Onderdeel | In het kort |
| --- | --- |
| Kwintencirkel | 12 majeur-, 12 mineur- en 12 verminderde akkoorden, allemaal aan te tikken, met trappen en voortekens |
| Begeleiding | 15 stijlen, 20 akkoordenschema's in majeur en mineur, je eigen liedjes, mixer en oefenstand |
| Uitleg | Ingebouwde handleiding bij de kwintencirkel, met voorbeelden die op de cirkel oplichten en klinken |
| Klank | 15 instrumenten, bespeelbaar klavier, bourdon, galm, kamertoon en 5 stemmingen |
| Functies | 36 spelletjes, hulpmiddelen en experimenten in 6 groepen |
| Weergave | Telefoon, tablet en computer, licht en donker |
| Namen | Internationaal (B♭, F♯) of Nederlands (Bes, Fis) |

## Snel starten

### Lokaal draaien

Je hebt een kleine webserver nodig, omdat browsers geluidsbestanden niet inladen vanaf een los geopend bestand.

```bash
git clone https://github.com/lv-alpha/kwintendraaier.git
cd kwintendraaier
python3 -m http.server 8000
```

Open daarna <http://localhost:8000>. Liever Node? Dan werkt `npx serve` ook.

Dubbelklikken op `index.html` kan ook, maar dan laden de opnames niet. Je hoort dan de berekende klanken. De rest werkt.

### Eerste minuut

1. Tik op **G** op de cirkel. Je hoort het akkoord. In C groot blijft de toonsoort staan, want G hoort daarbij.
2. Tik op **A** in de buitenste ring. Dat valt buiten C groot, dus de cirkel gaat naar A groot.
3. Kies **Begeleiding** en druk op **Speel**.
4. Druk tijdens het spelen op **Kwint omhoog**. De band schuift mee.
5. Kies **Functies** en druk op **Verras me**.

## Online zetten met GitHub Pages

De site staat op <https://lv-alpha.github.io/kwintendraaier/> en komt rechtstreeks uit de hoofdmap van de branch `main`. Een wijziging op `main` staat er meestal na een paar minuten op, zonder bouwstap.

Zo zet je een eigen kopie online:

1. Maak een fork en open daarin **Settings** en daarna **Pages**.
2. Kies bij **Source** voor **Deploy from a branch**.
3. Kies de branch `main` en de map `/ (root)`, en sla op.
4. Het adres wordt `https://jouwnaam.github.io/kwintendraaier/`.

Met een gratis GitHub-account moet de repository daarvoor openbaar zijn.

Een andere webhost kan ook. Zet `index.html`, de zeven `.js`-bestanden en de map `samples` bij elkaar in dezelfde map.

## De kwintencirkel in het kort

De kwintencirkel zet de twaalf toonsoorten zo neer dat buren steeds een reine kwint van elkaar liggen.

- **Met de klok mee** gaat elke stap een kwint omhoog: C, G, D, A, en verder. Er komt telkens een kruis bij.
- **Tegen de klok in** gaat elke stap een kwint omlaag: C, F, B♭, E♭, en verder. Er komt telkens een mol bij.
- **Buren lijken op elkaar.** C groot en G groot verschillen maar één toon.
- **Majeur en mineur met dezelfde voortekens** staan in hetzelfde vak: C groot buiten, a klein ernaast.
- **De akkoorden van een toonsoort liggen bij elkaar.** In C groot zijn dat F, C, G, Dm, Am, Em en B°.

De kleuren in het paneel sluiten aan bij de cirkel. Onder elk akkoord staat de functie:

| Functie | Gevoel | Trappen in majeur |
| --- | --- | --- |
| Tonica | rust | I, iii, vi |
| Subdominant | beweging | ii, IV |
| Dominant | spanning | V, vii° |

## Handleiding

### De cirkel

Van buiten naar binnen zie je majeur, mineur en verminderd. In het midden staat het label van de plaat met de toonsoort en de voortekens op een notenbalk.

- **Tik een akkoord aan dat bij de toonsoort hoort:** het klinkt.
- **Tik een majeur- of mineurakkoord aan dat er niet bij hoort:** dat wordt de nieuwe toonsoort, behalve als je onder Begeleiding een schema aan het aantikken bent.
- **Tik een verminderd akkoord aan:** het klinkt, de toonsoort blijft staan.

Onder de cirkel staan deze knoppen:

| Knop | Wat het doet |
| --- | --- |
| Kwint omlaag, Kwint omhoog | Eén vak opschuiven |
| Mineur | Wisselen tussen majeur en de mineurtoonsoort met dezelfde voortekens |
| Grondtoon boven | De plaat draait zo dat de grondtoon op 12 uur staat |
| Bes en Fis | Wisselen tussen internationale en Nederlandse namen |
| Terug | Terug naar de vorige toonsoort |

### Tabblad Toonsoort

Hier zie je alles over de gekozen toonsoort:

- de toonladder als aan te tikken tonen, van grondtoon tot en met het octaaf
- de zeven akkoorden met trap, kleur en functie, als drieklank of met septiem
- knoppen om de ladder of een cadens te horen
- de buren: een kwint hoger, een kwint lager, de toonsoort met dezelfde voortekens en die met dezelfde grondtoon

### Tabblad Begeleiding

![De begeleiding speelt een schema in C groot, met het huidige akkoord groot in beeld](docs/afbeeldingen/begeleiding.png)

De band speelt drums, bas en akkoorden, en als je wilt ook een arpeggio en een melodie. Het huidige akkoord staat groot in beeld, met de akkoordtonen, de tellen en het volgende akkoord. De knop **Groot** maakt er een schermvullende weergave van. Escape sluit die weer.

#### Stijlen

| Stijl | Starttempo | Karakter |
| --- | --- | --- |
| Pop | 104 | Rechte achtsten, voor bijna alles |
| Rock | 126 | Achtsten op de bas |
| Ballad | 70 | Langzaam, met veel ruimte om te zingen |
| Bossa nova | 132 | Zachte clave, bas in kwinten |
| Swing | 150 | Wandelende bas die het volgende akkoord aankondigt |
| Blues shuffle | 112 | Triolen met een boogiebas |
| Wals | 138 | Hoem-pa-pa in drieën |
| Reggae | 78 | One drop, gitaar ertussenin |
| Funk | 100 | Zestienden met gaten |
| Disco | 118 | Kick op elke tel, octaafbas |
| Mars en hoempa | 116 | Met een tuba op de baslijn |
| 6/8 ballad | 58 | Wiegend in twee keer drie |
| Slow soul | 72 | Achterover, op tel twee en vier |
| Tango | 122 | Streng marcato |
| Countrypolka | 108 | Treintjesritme op de snare |

#### Schema's

Elk schema heeft een eigen versie voor majeur en voor mineur en past zich aan de toonsoort aan.

<details>
<summary>Alle 20 schema's met hun trappen</summary>

| Schema | Majeur | Mineur |
| --- | --- | --- |
| Vier akkoorden van alles | `I V vi IV` | `i VI III VII` |
| Weemoed eerst | `vi IV I V` | `i VII VI VII` |
| Jaren vijftig | `I vi IV V` | `i VI iv V` |
| Kampvuur | `I IV I V` | `i iv i V` |
| ii V I | `ii7 V7 Imaj7 Imaj7` | `iiø V7 i7 i7` |
| Turnaround | `Imaj7 vi7 ii7 V7` | `i7 VImaj7 iiø V7` |
| 12-maats blues | `I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7` | `i7 i7 i7 i7 iv7 iv7 i7 i7 VI7 V7 i7 V7` |
| 8-maats blues | `I7 V7 IV7 IV7 I7 V7 I7 V7` | `i7 V7 iv7 iv7 i7 V7 i7 V7` |
| Pachelbel | `I V vi iii IV I IV V` | `i v VI III iv i iv V` |
| Kwintenval | `I IV vii° iii vi ii V I` | `i iv VII III VI ii° V i` |
| Andalusische cadens | `I bVII bVI V` | `i VII VI V` |
| Rhythm changes A | `I vi7 ii7 V7 iii7 vi7 ii7 V7 I I7 IV #iv°7 I vi7 ii7 V7` | `i VI iiø V7 i VI iiø V7 i I7 iv #iv°7 i VI iiø V7` |
| Koninklijke weg | `IV V iii vi` | `VI VII v i` |
| Modale wip | `I bVII IV I` | `i IV i IV` |
| Folia en passamezzo | `I IV I V I IV V I` | `i V i VII III VII i V` |
| Zachte landing | `I I7 IV iv I vi7 ii7 V7` | `i I7 iv VII7 III VI iiø V7` |
| Herfstbladeren | `ii7 V7 Imaj7 IVmaj7 viiø III7 vi7 vi7` | `iv7 VII7 IIImaj7 VImaj7 iiø V7 i7 i7` |
| Ragtimeketting | `I I VI7 VI7 II7 V7 I V7` | `i i VI7 VI7 iiø V7 i V7` |
| Schuivende binnenstem | `I I+ I6 I7 IV iv I V` | `i i7 i6 VI iv iiø V7 i` |
| Stadionrefrein | `I V ii IV` | `i III VII IV` |

</details>

#### Drie manieren om een schema te kiezen

| Keuze | Waarvoor |
| --- | --- |
| **Kant-en-klaar** | De 20 schema's, **Verras me** en eigen varianten daarop |
| **Aantikken** | Akkoorden aanwijzen op de cirkel of met knoppen, die samen een schema vormen |
| **Typen** | De akkoorden van een liedje typen of plakken |

Elke keuze bewaart zijn eigen schema. Je kunt dus wisselen zonder iets kwijt te raken.

#### Het schema lezen

Het schema is een leadsheet. Elk vak tussen twee maatstrepen is een maat. Een akkoord is zo breed als het duurt, en de stippen eronder zijn de tellen.

#### Aantikken

![Een schema opbouwen door akkoorden aan te tikken](docs/afbeeldingen/aantikken.png)

1. Kies **Akkoorden per maat**: 1 tot 4. In een driekwartsmaat is dat maximaal 3, in 6/8 maximaal 2.
2. Tik akkoorden aan op de cirkel, of gebruik de knoppen eronder. Elk akkoord schuift achteraan in het schema. Gestippelde vakken laten zien wat er nog open is.
3. Je mag het aantal per maat tussendoor wijzigen. Dat geldt voor de maten die nog komen, en maten die al vol zijn blijven zoals ze waren.
4. **Wis laatste** haalt het laatste akkoord weg, **Herhaal laatste maat** zet die maat er nog een keer achter.

Zolang Aantikken open staat, kiest een tik op de cirkel dus een akkoord en geen toonsoort. De toonsoort kies je dan met **Toonsoort van het schema**. Op de telefoon blijft de cirkel boven in beeld.

#### Een liedje typen

![Een eigen liedje als leadsheet, met een gekozen maat](docs/afbeeldingen/mijn-liedje.png)

Een heel liedje neem je het snelst over onder **Typen**:

```text
[Couplet]
| G | D | Em C | G |
[Refrein]
| C . . D | G | % | D |
```

| Teken | Betekenis |
| --- | --- |
| `\|` | Maatstreep |
| Spatie | Verdeelt de maat: `Em C` is twee tellen elk |
| `.` | Houdt het akkoord een tel langer aan: `C . . D` is drie tellen C en een tel D |
| `%` | Herhaalt de vorige maat |
| `[Refrein]` of `Refrein:` | Begin van een deel |
| `\|: ... :\|` | Herhaling, met `x3` erachter voor drie keer |

Zonder maatstrepen krijgt elk akkoord een hele maat. Tekstregels worden overgeslagen. Akkoorden die de band niet kent, zoals `G13`, worden vereenvoudigd en dat wordt gemeld. Een basnoot achter een schuine streep, zoals in `D/F#`, vervalt.

De app schat de toonsoort. Klopt die niet, kies dan een andere bij **Toonsoort van het schema**. De akkoorden blijven dan hetzelfde. Met **Halve toon lager** en **Halve toon hoger** transponeer je het hele schema.

#### Een maat bewerken

1. Tik een akkoord aan.
2. Kies de **verdeling van deze maat**, bijvoorbeeld 4, 2 + 2 of 3 + 1 tellen. Die keuze geldt alleen voor deze maat.
3. Kies een akkoord dat in de toonsoort past, of kies vrij een grondtoon en een soort. Typen kan ook, bijvoorbeeld `F#m7` of `Bes`.
4. Ga met **Volgende** naar het volgende akkoord. Aan het eind komt er vanzelf een maat bij.
5. Voeg maten toe, dupliceer, verplaats of verwijder ze. **Ongedaan maken** herstelt een fout.

Geef een maat een naam bij **Hier begint een deel** en je kunt dat deel los oefenen: kies het bij **Speel** boven het schema. Met **Speel vanaf hier** begin je bij de gekozen maat.

Onder **Bewaren en delen** bewaar je schema's en liedjes onder een eigen naam, of kopieer je ze als tekst.

#### Oefenen

- **Tempo:** met de schuif, de plus- en minknop of **Tik tempo**.
- **Aftellen:** een maat vooraf.
- **Versnellen per ronde:** elke ronde iets sneller.
- **Moduleren per ronde:** automatisch een kwint of een halve toon opschuiven.
- **Instrument laten zwijgen:** om de zoveel rondes valt een instrument weg en houd jij het tempo vast.
- **Mixer:** volume en demping per onderdeel. Demp de bas als je zelf bas speelt.
- **Swing, kleur en menselijke slordigheid:** voor de speelstijl en de rijkdom van de akkoorden.

### Tabblad Klank

![Het tabblad Klank met klavier en instrumentkeuze](docs/afbeeldingen/klank.png)

- **Klavier:** te bespelen met muis, vinger of toetsenbord. De tonen van de toonsoort zijn gekleurd.
- **Instrument:** 15 keuzes, zie [Hoe het geluid werkt](#hoe-het-geluid-werkt).
- **Live beeld:** welke tonen er klinken, geordend in kwinten.
- **Bourdon:** een liggende grondtoon, met of zonder kwint, die meeschuift met de toonsoort.
- **Galm en kamertoon:** a is instelbaar van 415 tot 446 Hz, met knoppen voor 415, 440 en 442.
- **Stemming:** gelijkzwevend, rein, Pythagoras, middentoon of Werckmeister III. **Hoor het verschil** speelt ze na elkaar.
- **Echte opnames gebruiken:** zet dit uit om ongeveer 3 MB aan data te besparen.

### Tabblad Functies

![Het overzicht van de 36 functies](docs/afbeeldingen/functies.png)

Filter op groep, zoek op naam of laat je verrassen. Een functie mag de cirkel tijdelijk overnemen. Ga je terug, dan staat alles weer zoals het was.

### Ingebouwde uitleg

![De uitleg naast de cirkel, met een voorbeeld dat oplicht](docs/afbeeldingen/uitleg.png)

De knop **Uitleg** bovenaan opent een handleiding met veertien korte hoofdstukken, van "Wat is een kwint?" tot de Romeinse cijfers en akkoorden die naar huis lopen. Bij de meeste hoofdstukken laat **Laat zien** het besprokene op de cirkel zien en horen. De notennamen volgen je keuze voor Bes of B♭.

### Sneltoetsen

| Toets | Werking | Waar |
| --- | --- | --- |
| Pijl links, pijl rechts | Kwint omlaag of omhoog | Buiten invoervelden en functies |
| Spatie | Band starten of stoppen | Als er geen knop of veld is geselecteerd |
| Tab, dan Enter of spatie | Een vak op de cirkel kiezen en aantikken | Cirkel |
| `a w s e d f t g y h u j k` | Klavier bespelen | Tabblad Klank |
| `z`, `x` | Octaaf lager of hoger | Tabblad Klank |
| Escape | Groot beeld sluiten of opnemen stoppen | Begeleiding |

## Alle 36 functies

![Coltranes driehoek op de cirkel, in donkere weergave](docs/afbeeldingen/coltrane-donker.png)

### Spelletjes

| Functie | Wat je doet | Wat je ervan leert |
| --- | --- | --- |
| Rad van fortuin | De cirkel een zwieper geven en oefenen waar hij stopt | Elke toonsoort aan bod laten komen |
| Kwintenslang | Snake: eet steeds het akkoord een kwint hoger | De volgorde van de kwinten |
| Simon zegt kwint | Een steeds langere rij tonen nadoen | Geheugen en gehoor |
| Akkoorden-dartbord | Een akkoord horen en het vak raken | Akkoorden herkennen |
| Voortekenrace | Zestig seconden lang voortekens herkennen | Snel voortekens lezen |
| Boter-kaas-en-kwinten | Drie buren claimen voor de computer dat doet | Welke toonsoorten naast elkaar liggen |

### Reizen

| Functie | Wat je doet | Waar het over gaat |
| --- | --- | --- |
| Modulatiemachine | Van de ene toonsoort naar de andere reizen | Spilakkoorden en overgangen |
| Tritonusportaal | De dominant ruilen voor zijn overbuurman | Tritonusvervanging |
| Coltranes driehoek | Tussen drie toonsoorten rondgaan | De cyclus van grote tertsen |
| Dominantendomino | Een rij dominanten omtikken | Tussendominanten |
| Leenwinkel | Een akkoord lenen bij dezelfde grondtoon | Geleende akkoorden |
| Burenruziemeter | Twee toonsoorten vergelijken | Gedeelde tonen en akkoorden |

### Toveren

| Functie | Wat je doet | Waar het over gaat |
| --- | --- | --- |
| Spiegelwereld | Akkoorden omkeren in hun spiegelbeeld | Negatieve harmonie |
| Veelhoekentekenaar | Vormen tekenen op de cirkel | Symmetrie in akkoorden en ladders |
| Planetarium | Acht planeten de toonladder laten spelen | Patronen en verschuiving |
| Kwintenklok | De tijd aflezen als toonsoort | De twaalf plekken van de cirkel |
| Verjaardagsakkoord | Een datum omzetten in muziek | Componeren met een regel |
| Naammelodie | Een naam omzetten in noten | Muzikale handtekeningen zoals B-A-C-H |

### Handig

| Functie | Wat je doet | Voor wie |
| --- | --- | --- |
| Transponeerbril | Klinkende en genoteerde toonsoort naast elkaar zien | Blazers, dirigenten en arrangeurs |
| Capotovenaar | De handigste capostand zoeken | Gitaristen |
| Toonsoortspeurneus | Akkoorden invoeren en de toonsoort vinden | Wie een nummer uitzoekt |
| Akkoordendetective | Losse tonen aantikken en het akkoord horen noemen | Toetsenisten en theoriestudenten |
| Modusschuif | Een venster over zeven kwinten schuiven | Wie de kerktoonsoorten wil begrijpen |
| Ezelsbruggenfabriek | Zinnetjes maken voor de volgorde van voortekens | Leerlingen en docenten |
| Oefenloterij | Een oefenkaart trekken en afvinken | Wie geen zin heeft om te kiezen |

### Zintuigen

| Functie | Wat je doet | Goed om te weten |
| --- | --- | --- |
| Kleurenhoren | De cirkel inkleuren volgens verschillende paletten | De koppeling van kleur en toon is persoonlijk |
| Emotiekompas | Een stemming aanwijzen en een toonsoort krijgen | Toonsoortkarakter is vooral traditie |
| Toonsoortweerbericht | Een weerbericht per toonsoort lezen | Onzin op basis van echte eigenschappen |
| Pythagoreïsche spiraal | Twaalf reine kwinten stapelen | Je komt ongeveer 23,46 cent te hoog uit |
| Eindeloze kwintenval | Luisteren naar tonen die eindeloos blijven zakken | Een gehoorsillusie |
| Ademcirkel | Ademen op twee rustige akkoorden | Bedoeld als rustmoment, niet als medisch advies |

### Onzin met nut

| Functie | Wat je doet | Het nut |
| --- | --- | --- |
| Polyritmerad | De cirkel gebruiken als drumcomputer | Ritmes over elkaar horen |
| Mozarts dobbelsteen | Een wals bij elkaar dobbelen | Hoe vaste bouwstenen altijd passen |
| Kat op de kwinten | Een kat over de cirkel laten lopen | Horen hoe harmonie naar huis trekt |
| Geheimschrift | Een boodschap verstoppen in akkoorden | Noten en akkoorden vlot lezen |
| Shuffle-dj | Elke maat een nieuw akkoord laten kiezen | Verschil horen tussen brave en vreemde wendingen |

## Ideeën voor gebruik

**Alleen oefenen**

1. Trek een kaart in de Oefenloterij.
2. Zet de bourdon aan en speel de ladder langzaam op intonatie.
3. Start de band in dezelfde toonsoort en improviseer met de gekleurde tonen.

**In de les**

- Laat de klas voorspellen welk akkoord er na de dominant komt, en zet daarna de band aan.
- Speel de Voortekenrace op het digibord met twee teams.
- Vergelijk gelijkzwevende en reine stemming met **Hoor het verschil**.

**In een harmonieorkest**

- Zoek in de Transponeerbril op wat elke groep leest.
- Zet de kamertoon op 442 Hz als jullie daarop stemmen.
- Gebruik de bourdon om kwinten en tertsen zuiver te leren horen.

**Bij het schrijven van een liedje**

- Laat de Shuffle-dj akkoorden zoeken en stuur de laatste acht naar de begeleiding.
- Probeer in de Leenwinkel een onverwacht akkoord.
- Bewaar het resultaat als eigen schema.

**Bij het instuderen van een nummer**

1. Plak de akkoorden onder **Typen**, of wijs ze aan onder **Aantikken**.
2. Kies het lastigste deel bij **Speel** en zet het tempo lager.
3. Laat het tempo met **Versnellen per ronde** langzaam oplopen.
4. Demp het instrument dat je zelf speelt.

## Hoe het geluid werkt

Alles klinkt via de Web Audio API van de browser. Er zijn drie soorten klank:

| Soort | Instrumenten |
| --- | --- |
| Echte opnames | Vleugel, Klarinet, Trompet, Tuba, en in de band de basgitaar en drums |
| Wavetables | Wavetable-synth, Orgel, Strijkers, Koor |
| Berekend | Elektrische piano, Harp, Koperblazers, Accordeon, Vibrafoon, Klankschaal, Chiptune |

**Opnames.** Per instrument zijn om de paar tonen opnames aanwezig. De tonen ertussen worden omgerekend. De afwijking in stemming is per opname gemeten en wordt bij het afspelen gecorrigeerd. Blazers krijgen een lus, zodat lange tonen blijven klinken. De tuba klinkt een octaaf lager dan je speelt. Onder het bereik van de trompet neemt de tuba het over.

**Laden.** Drums en bas laden na je eerste tik op een toon of akkoord. Andere opnames laden als je dat instrument kiest. Zolang ze niet binnen zijn, hoor je een berekende klank. Lukt laden niet, dan blijft dat zo en staat het in het tabblad Klank.

**Wavetables.** Meerdere golfvormen lopen precies gelijk op en vloeien tijdens de toon in elkaar over. Het koor schuift bijvoorbeeld van oe naar aa. Bij de Wavetable-synth regel je zelf de stand en de beweging.

**Timing.** De band plant noten kort vooruit op de klok van het geluidssysteem. De animatie volgt het moment waarop je de noot hoort.

## Techniek

### Bestanden

```text
kwintendraaier/
├── index.html            pagina, basisvormgeving en laadvolgorde
├── core.js               muziektheorie, instellingen, events en de cirkel
├── audio.js              instrumenten, opnames, drums, stemmingen, tabblad Klank
├── band.js               stijlen, schema's, planner, tabblad Begeleiding
├── fn-a.js               functies: Spelletjes, Reizen, Toveren
├── fn-b.js               functies: Handig, Zintuigen, Onzin met nut
├── uitleg.js             ingebouwde uitleg met voorbeelden op de cirkel
├── main.js               bediening, tabbladen, tabblad Toonsoort
├── samples/              71 opnames en LICENTIES.txt
├── docs/
│   ├── modulecontract.md afspraken tussen de modules
│   └── afbeeldingen/     schermafbeeldingen voor deze readme
└── .nojekyll             laat GitHub Pages de bestanden ongewijzigd tonen
```

### Samenhang

De bestanden zijn gewone scripts die één object delen: `window.QC`. De volgorde in `index.html` is belangrijk.

```mermaid
flowchart LR
  core["core.js<br>theorie en cirkel"] --> audio["audio.js<br>QC.audio"]
  core --> band["band.js<br>QC.band"]
  audio --> band
  core --> fa["fn-a.js<br>18 functies"]
  core --> fb["fn-b.js<br>18 functies"]
  core --> ul["uitleg.js<br>QC.uitleg"]
  ul --> main
  audio --> main["main.js<br>bediening"]
  band --> main
  fa --> main
  fb --> main
```

Modules praten met elkaar via events:

| Event | Wanneer |
| --- | --- |
| `state` | Een instelling zoals toonsoort, modus of naamgeving verandert |
| `key` | De toonsoort verandert |
| `pick` | Iemand tikt een vak op de cirkel aan |
| `chord` | De band laat een nieuw akkoord horen |
| `band` | De band start of stopt |
| `instrument`, `tuning`, `opname` | Instrument, stemming of laadstatus verandert |

### Afhankelijkheden

Er zijn geen JavaScript-bibliotheken. De lettertypen Big Shoulders Display, Instrument Sans en Noto Music komen via jsDelivr. Zonder internet gebruikt de browser een ander lettertype en werkt de rest door.

### Browsers

Je hebt een recente browser nodig met onder meer Web Audio en CSS `light-dark()`. Getest is in Chrome, op telefoon- en computerformaat. Safari, Firefox en echte telefoons zijn nog niet systematisch getest.

### Toegankelijkheid

- De vakken op de cirkel zijn met het toetsenbord te bereiken en hebben een naam voor schermlezers.
- Knoppen zijn als regel minstens 44 pixels hoog.
- Wie in het systeem minder beweging instelt, krijgt minder animatie.
- Licht en donker volgen het systeem.

## Zelf uitbreiden

### Een functie toevoegen

Een functie registreer je met `QC.fn`. Zet deze code bijvoorbeeld in een nieuw bestand `fn-c.js` en laad dat in `index.html` vóór `main.js`.

```js
'use strict';
{
  QC.fn({
    id: 'buurman',
    naam: 'Buurman',
    groep: 'Handig',
    kort: 'Hoor het akkoord naast de deur.',
    open(el) {
      const knop = QC.el('<button class="btn pri">Speel de buurman</button>');
      el.append(knop);
      const teken = () => QC.wheel.mark([
        { i: QC.state.key, ring: 'maj', label: 'thuis' },
        { i: QC.mod(QC.state.key + 1, 12), ring: 'maj', label: 'buurman' }
      ]);
      knop.onclick = () => QC.playChord(QC.chordAt(QC.mod(QC.state.key + 1, 12), 'maj'));
      const uit = QC.on('state', teken);
      teken();
      return () => uit(); // opruimen bij het sluiten
    }
  });
}
```

De teller en het overzicht passen zich vanzelf aan. Stop in de opruimfunctie altijd je eigen timers, animaties en luisteraars.

### Handige bouwstenen

| Aanroep | Resultaat |
| --- | --- |
| `QC.scale()` | De tonen van de huidige toonladder, goed gespeld |
| `QC.diatonic()` | De zeven akkoorden van de toonsoort, met trap en functie |
| `QC.parse('F#m7')` | Een akkoordobject uit tekst |
| `QC.show('Bb')` | De naam zoals de gebruiker hem wil zien |
| `QC.setKey(3)` | Naar A groot of f♯ klein, afhankelijk van de modus |
| `QC.audio.note(60)` | Een centrale c in het gekozen instrument |
| `QC.band.setChords([...])` | Een schema in de begeleiding laden |
| `QC.wheel.mark([...])` | Vakken op de cirkel uitlichten |
| `QC.wheel.capture(fn)` | Tikken op de cirkel tijdelijk zelf afhandelen |

Posities op de cirkel lopen van 0 (C) met de klok mee tot 11 (F). De volledige afspraken staan in [docs/modulecontract.md](docs/modulecontract.md).

### Een opname toevoegen

1. Zet mp3-bestanden in `samples` met de naam `instrument-midinummer.mp3`, bijvoorbeeld `hoorn-60.mp3`.
2. Voeg het instrument in `audio.js` toe aan `PACK`, met per bestand het midinummer en de gemeten afwijking in cent.
3. Voeg het toe aan `NEED`, aan `INST` en aan de namen in `NM`.
4. Vermeld bron en licentie in `samples/LICENTIES.txt` en in het tabblad Klank.

## Problemen oplossen

| Probleem | Oplossing |
| --- | --- |
| Je hoort niets | Tik eerst op de pagina. Browsers staan geluid pas toe na een tik. Controleer ook het volume rechtsboven. |
| Geen geluid op een iPhone of iPad | Controleer de stille stand en het volume van het toestel. |
| De vleugel klinkt niet als een vleugel | Kijk in Klank of er "Klaar" staat. Lokaal heb je een webserver nodig, zie [Snel starten](#snel-starten). |
| Opnames laden niet | Zet "Echte opnames gebruiken" uit en weer aan. Controleer of de map `samples` is meegekomen. |
| Het geluid hapert | Sluit zware tabbladen of kies een lichter instrument, zoals Elektrische piano. |
| Het akkoordenschema kopiëren lukt niet | Er verschijnt dan een tekstvak. Kopieer de tekst daar zelf. |
| Je wilt opnieuw beginnen | Wis in de browser de sitegegevens van deze pagina. Je eigen schema's gaan dan ook weg. |
| Een toon blijft hangen | Druk op **Stil** rechtsboven of op **Noodstop** in Klank. |

## Privacy

De Kwintendraaier heeft geen account, geen cookies van zichzelf en geen statistieken. Instellingen, eigen schema's en records staan in de lokale opslag van je eigen browser. Ze gaan niet mee naar een ander apparaat. De lettertypen worden opgehaald bij jsDelivr, dat daarbij zoals elke server je IP-adres ziet.

## Bekende beperkingen

- De balans tussen instrumenten is op metingen ingesteld en nog niet uitgebreid op gehoor bijgesteld.
- Er is per toon één opname per instrument. Zachter spelen maakt het geluid zachter en doffer, maar gebruikt geen andere opname.
- Er is geen ondersteuning voor MIDI, een microfoon of het exporteren van geluid.
- De toonsoortkarakters naar Schubart en de kleuren van Rimski-Korsakov zijn niet met bronnen nagekeken.
- De interface is alleen in het Nederlands.

## Bronnen en licenties

| Onderdeel | Maker | Licentie |
| --- | --- | --- |
| Vleugel | Salamander Grand Piano V3, Alexander Holm | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Klarinet, trompet, tuba, basgitaar | tonejs-instruments, Nicholaus P. Brosowsky | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| Drums | MuseScore General en FluidR3: S. Christian Collins, Frank Wen, Michael Cowgill, Ethan Winer, Michael Schorsch | MIT |

De opnames zijn ingekort en opnieuw gecodeerd. Vleugel, blazers en bas zijn ook in volume aangepast. Laat [samples/LICENTIES.txt](samples/LICENTIES.txt) altijd bij de bestanden staan als je ze verder verspreidt.

Voor de code is nog geen licentie gekozen. Zonder licentie mogen anderen de code niet zomaar hergebruiken. Wil je dat wel toestaan, voeg dan een `LICENSE`-bestand toe.

De code, vormgeving en teksten zijn gemaakt met Claude van Anthropic, op aanwijzing van [lv-alpha](https://github.com/lv-alpha).

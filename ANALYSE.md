# ANALYSE – Wie werden js13k-Spiele so klein?

Stand 2026-12-18. 10 Spiele, alle Open Source von GitHub, flach geklont (`git clone --depth 1`).
Nichts ausgeführt. Ein Binärprogramm (`stolen-sword/build/ect`, ein PNG-Optimierer) liegt im Klon. Es wurde nicht gestartet.

**Messmethode** (gemessen = von mir per Befehl ermittelt):
- **A** = `game.zip` aus dem js13k-Archiv. Das ist die echte, eingereichte Größe.
- **B** = Quelltext von mir mit `zip -9` gepackt, unminifiziert. Liegt deutlich über der eingereichten Größe.
- **R** = Angabe aus der README, nicht gemessen.

Dwitter: 2.000 Dweets über die öffentliche API geladen (`research/dwitter/`), die beliebtesten lesbaren gesichtet (siehe Abschnitt 11).

---

## 1. Compact Conflict (Strategie, Risiko-Stil, 2014)
- Link: https://github.com/krajzeg/compact-conflict
- Größe: **28,1 KB (B)**, README: < 13 KB (R)
- **Grafik:** SVG-Polygone mit Farbverläufen, kein Pixelbild.
- **Karte:** Zufallsgenerator. Er setzt Rechteck-Regionen auf ein Raster, verwackelt die Eckpunkte (wirkt organisch) und berechnet die Nachbarn über das Raster.
- **Sound:** WebAudio, Samples per Code in einen Buffer gerechnet.
- **Logik:** eine Datei, Zustandsobjekt, KI für Gegner, Spielstand in `localStorage`.
- **Byte-Tricks:** Karte rein prozedural, Uglify und HTML-Minifier.
- **Für uns:** Kartengenerator und Nachbarschaft über ein Raster passen zur späteren Strategie-Ansicht (Stufe 5).

## 2. Sword Art Offline (Action/VR, 2018)
- Link: https://github.com/js13kGames/sword-art-offline
- Größe: **2,7 KB (A)**
- **Grafik:** A-Frame (3D-Bibliothek) wird **per CDN nachgeladen**. Deshalb ist die Zip-Datei so klein.
- **Karte/Sound:** keine bzw. kein Sound.
- **Byte-Tricks:** Die Größe täuscht. Die eigentliche Last kommt von einem fremden Server.
- **Für uns:** **Negativbeispiel.** Keine externen Bibliotheken, sonst stimmt unsere Größenmessung nicht.

## 3. Super Backpacking Adventure (RPG/Würfel, 2019)
- Link: https://github.com/js13kGames/super-backpacking-adventure
- Größe: **13,0 KB (A)**
- **Grafik:** WebGL-Sprite-Renderer, ein winziges Spritesheet-PNG (144×58 px, **2,5 KB gemessen**), Palette in Aseprite.
- **Karte:** zufällige Begegnungen statt Kachelkarte.
- **Sound:** **ZzFX**, ein Soundeffekt-Generator mit ca. 1 KB. Ein Sound besteht aus einer Zahlenliste.
- **Logik:** TypeScript, Szenen-System (Menü, Spiel, Game-Over), Factories für Gegner und Items.
- **Byte-Tricks:** kleine Spritesheet-Datei, Bundling und Inlining, Zip-Optimierung.
- **Für uns:** Item- und Gegner-Factories für Stufe 2. Das Szenen-System ist für Stufe 1 zu groß.

## 4. Backpack Monsters (Monster-Sammel-RPG, 2019)
- Link: https://github.com/js13kGames/backpack-monsters
- Größe: **10,7 KB (A)**
- **Grafik:** SVG-Formen per Code. Monster werden aus Zufalls-„Anatomie“ zusammengesetzt (Körper, Kopf, Glieder), Farben per Zufall.
- **Karte:** Orte und Namen per Silben-Generator.
- **Sound:** Software-Synthesizer (Sonant-artig) mit Instrumenten als Zahlenarrays und Rauschen.
- **Logik:** eigener Zufallsgenerator (LCG) mit Seed, Speichern in `localStorage`.
- **Byte-Tricks:** Inhalte werden erzeugt statt gespeichert: Namen, Monster, Farben.
- **Für uns:** Seed-Zufall. Gegner-Varianten per Farbtausch statt neuer Sprites.

## 5. Barbenheim 13 (Taktik-RPG, Fantasy, 2023)
- Link: https://github.com/rhmoller/barbenheim13
- Größe: **30,6 KB (B)**
- **Grafik:** WebGL, **ein Spritesheet-PNG mit 256×256 px** für Gras, Wasser, Berg, Wald, Ork, Drache, Burg usw. Sprites werden über ihren Index angesprochen (`16*Zeile+Spalte`).
- **Karte:** Kachelkarte plus Level-Generator.
- **Sound:** praktisch keiner.
- **Logik:** kleines ECS (Entity-Component-System), **A*-Wegsuche** (`findPath`) mit Tests.
- **Byte-Tricks:** Vite-Minify, alles in einem Atlas.
- **Für uns:** **Thematisch am nächsten** (Fantasy, Ork, Kachelkarte). Kachel-IDs als Zahlen im Array. Die Wegsuche heben wir für Stufe 2 auf.

## 6. Lunar Pods (Echtzeit-Strategie, 2021)
- Link: https://github.com/ekros/lunar-pods
- Größe: **15,0 KB (B)**. Davon sind 10 PNGs mit 32×32 px zusammen nur **3,9 KB (gemessen)**.
- **Grafik:** kleine PNGs pro Einheit, Gegner-Version als eigenes PNG.
- **Karte:** einfache Kacheln.
- **Sound:** keiner.
- **Logik:** eine Datei, Einheiten mit Zustand, Text per `fillText`.
- **Byte-Tricks:** sehr kleine Bilder, kein Framework.
- **Für uns:** Beleg, dass eine Echtzeit-Strategie mit ca. 15 KB machbar ist. Doppelte PNGs pro Fraktion vermeiden wir per Farbtausch.

## 7. Bloomfront (isometrische Echtzeit-Strategie, 2026)
- Link: https://github.com/TheAxeC/bloomfront
- Größe: **33,1 KB (B)**, eingereicht 12.554 Bytes (R)
- **Grafik:** **Alles per Code gezeichnet.** Jede Kachel und Einheit wird beim Start einmal in eine kleine Offscreen-Canvas gemalt und danach nur noch kopiert. Farben werden aus einer Grundfarbe pro Fraktion gemischt (`mix`, `shade`). Es gibt 3 Varianten pro Kachel gegen den Raster-Look.
- **Karte:** **Ganze Karte = eine Zahl (Seed).** Integer-Hash, Value Noise und fbm ergeben die Höhenkarte, Terrassen entstehen durch Quantisieren. Speicherung in `Uint8Array`.
- **Sound:** eigene `tone()`-Funktion mit ca. 15 Zeilen (Oszillator, Hüllkurve, Pitch-Bend), dazu ein Rausch-„Thud“ und ein Stimmen-Limit (max. 6).
- **Logik:** eine `index.html`, kein Build zum Spielen, Logik-Tests in Node.
- **Byte-Tricks:** prozedural statt gespeichert, Roadroller und Zopfli nur beim Packen.
- **Für uns:** **Bestes Vorbild für unsere Technik.** Gleiche Regeln wie bei uns: eine Datei, kein Build, keine Bilddateien.

## 8. Stolen Sword (Ein-Finger-Action, 2020, später Mobile-App)
- Link: https://github.com/chiaogu/stolen-sword
- Größe: **38,9 KB (B)**. Das Repo enthält heute die erweiterte Version, nicht nur den Jam-Stand.
- **Grafik:** Vektorpfade, **als Zeichenketten komprimiert** (`decompressPath`: jedes Zeichen ist eine Koordinate), dazu Farbverläufe und Easing-Animationen.
- **Karte:** handgebaute Stages als Daten.
- **Sound:** ZzFX.
- **Logik:** Module, **Steuerung mit einem Finger** über `touchstart`, `touchmove` und `touchend`.
- **Byte-Tricks:** Pfade als Strings, Rollup und advzip.
- **Für uns:** Touch-Steuerung mit einem Finger. Das Spiel wurde später ein Handy-Spiel, das bestätigt die Mobile-First-Idee.

## 9. 13 (Mehrspieler-Shooter, 2022, Platz 7, Mobile-Platz 3)
- Link: https://github.com/eliasku/13
- Größe: **≤ 13 KB (R)** im `js13k`-Branch. Der Haupt-Branch ist mit 4,1 MB Quelltext stark gewachsen und wurde nicht gemessen.
- **Grafik:** WebGL, **Emoji als Sprites** (💀 👹 🔪 🪓), zur Laufzeit in einen Atlas gerendert.
- **Karte:** prozedural mit Seed.
- **Sound:** ZzFX.
- **Logik:** Mehrspieler per WebRTC (P2P) und einem kleinen Server.
- **Byte-Tricks:** Emoji kosten 0 Bytes Grafik.
- **Für uns:** Emoji **lehnen wir ab**, weil sie auf jedem Handy anders aussehen und keine feste Palette haben. Interessant ist aber: **Mehrspieler im Browser geht, braucht aber einen Server** (relevant für Stufe 6).

## 10. The Way of the Dodo (Ein-Knopf-Plattformer, 2024)
- Link: https://github.com/js13kGames/the-way-of-the-dodo
- Größe: **13,3 KB (A)**. Davon allein `tiles.png` (256×256 px, indiziert): **12,6 KB ungepackt (gemessen)**.
- **Grafik:** LittleJS-Engine, Kachel-PNG.
- **Karte:** Level im Editor „Tiled“ gebaut (JSON), beim Build eingedampft.
- **Sound:** ZzFX für Effekte, **Musik prozedural**: Noten als Halbton-Zahlen in Arrays, pentatonische Skala, 8 Takte. Variation durch Mutieren und Umkehren des Themas.
- **Logik:** LittleJS-Engine, Ein-Knopf-Eingabe (Taste, Maus und Gamepad gleich behandelt).
- **Byte-Tricks:** Musik wird aus wenigen Zahlen erzeugt, indizierte Palette im PNG.
- **Für uns:** **Musik-Technik direkt übernehmbar** für Story A2. Die Engine nicht (unsere Regel: keine Frameworks).

## 11. Dwitter (Effekte in 140 Zeichen)
- Link: https://www.dwitter.net. Gesichtet: 2.000 Dweets, die 25 mit den meisten Likes und lesbarem Code.
- Größe: je ≤ 140 Zeichen (Regel der Plattform)
- **Was wir lernen:**
  - **Bewegungsspuren:** Statt die Fläche zu leeren, wird sie halbtransparent übermalt (`fillStyle=R(9,9,24,.2); fillRect(...)`, Dweet 36856). So entstehen Spuren fast gratis. Passt zu Treffern und Magie.
  - **Rekursive Bäume:** Ein Ast verzweigt sich in zwei kleinere, die Tiefe ist begrenzt (`P(…,d-1)`, jylikangas, Dweet 8788). So entstehen Bäume und Wälder per Code.
  - **Pseudo-3D-Landschaft:** Spalten werden pro Tiefenebene von hinten nach vorne gezeichnet (keithclark, Dweets 8834 und 8806). Für eine spätere Weltansicht interessant.
  - **Muster aus Bit-Operationen:** `i^j`, `i&j` ergeben Texturen ohne Bild (Dweet 36854). Damit lässt sich Kachel-Rauschen erzeugen.
- **Für uns:** Die Ideen übernehmen wir, den Code nicht. Dweets sind auf Kürze optimiert und schwer lesbar.

---

## Top 10 Techniken für unser Spiel

| # | Technik | Vorbild | Begründung | Story |
|---|---|---|---|---|
| 1 | **Pixel-Sprites als Code-Daten** (Zeichenkette pro Zeile, ein Zeichen = Palettenindex), beim Start einmal in Offscreen-Canvas rendern | Bloomfront, Barbenheim | Keine Bilddateien, schnelles Zeichnen, wenige Bytes pro Sprite | V1, H1, C1 |
| 2 | **Feste Palette + Farbtausch** für Varianten (Held ↔ Ork, Fraktionen) | Bloomfront, Backpack Monsters | Ein Sprite, mehrere Figuren; einheitlicher Look | V1, C1 |
| 3 | **Karte aus Seed** (Hash + Value Noise), fester Seed → immer gleiche Karte | Bloomfront, Compact Conflict | Karte kostet fast 0 Bytes, später beliebig groß | K1 |
| 4 | **Karte als `Uint8Array`** (1 Byte pro Kachel), Begehbarkeit per Tabelle | Bloomfront, Dodo | Einfache Kollision, schnell, später auch für Wegsuche nutzbar | K1, K3 |
| 5 | **Kachel-Varianten per Hash** (2–3 Varianten pro Typ) | Bloomfront | Wirkt weniger gekachelt, kostet fast nichts | K1 |
| 6 | **Eine Eingabe-Funktion für Touch + Maus** (Pointer Events) | Stolen Sword, Dodo | Handy und PC testbar mit einem Code-Pfad | S1, C2 |
| 7 | **Eigene `tone()`-Funktion** (Oszillator + Hüllkurve + Pitch-Bend, Stimmen-Limit) | Bloomfront | Ca. 15 Zeilen, kein fremder Code, reicht für Schlag/Treffer/Sieg | A1 |
| 8 | **Musik als Notenzahlen** (Pentatonik, 8 Takte, Thema mutieren) | Dodo | Tracker-Gefühl mit wenigen Bytes, klingt nie schief | A2 |
| 9 | **Effekte per Code** (Aufblitzen, aufsteigende Zahlen mit Easing, Spuren durch halbtransparentes Übermalen) | Stolen Sword, Bloomfront, Dwitter | Keine Bilddateien, starke Wirkung | V2 |
| 10 | **Kein Minify, kein Build, aber Größe messen** (`zip -9` nach jedem Push) | Bloomfront (spielbar ohne Build) | Wir haben 1 MB statt 13 KB, also lesbarer Code statt Byte-Golf | alle |

### Bewusst nicht übernommen
- **Externe Bibliotheken per CDN** (Sword Art Offline): Sie verfälschen die Größe und brauchen Netz.
- **Emoji-Sprites** (13): Sie sehen auf jedem Gerät anders aus und widersprechen der festen Palette.
- **Engines** (LittleJS) und **Bundler** (Vite, Rollup): Sie verletzen die Regel „keine Frameworks, kein Build“.
- **ZzFX:** Eine gute Bibliothek, aber Fremdcode. Unsere `tone()`-Funktion reicht für Stufe 1. *Offene Frage an dich.*

### Für später vorgemerkt
- A*-Wegsuche (Barbenheim) → Stufe 2
- Item- und Gegner-Factories (Super Backpacking) → Stufe 2
- Regionen-Karte mit Nachbarn (Compact Conflict) → Stufe 5 (Strategie-Ansicht)
- Speichern in `localStorage` (Compact Conflict, Backpack Monsters) → Stufe 2
- WebRTC und Server für Mehrspieler (13) → Stufe 6

### Einschätzung (geschätzt)
- Mit den Techniken 1–10 bleibt Stufe 1 bei **15–40 KB**. Sicherheit 90 %.
- Gemessene Bandbreite der 10 Spiele: 2,7 KB (A, täuscht wegen CDN) bis 38,9 KB (B).

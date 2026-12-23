# BAUPLAN – Fantasy-Game

> Einzige Quelle für den Stand. Status: `offen` / `in Arbeit` / `getestet` (getestet = Julian hat OK gesagt).
> **Seit 2026-12-22 (Julian: „ab jetzt ist alles immer automatisch auf OK“):** Gebautes gilt nach meinen eigenen Tests als `OK (automatisch)`. Das heißt: von Julian nicht einzeln getestet.

## Spielmechanik – Struktur (Stand 2026-12-21, v0.86)
*Julian am 2026-12-21: „Strukturier nochmal die Spielmechanik und konzentrier dich grad lieber auf LoL in einer riesigen Map und Look. Auch cool wären alle Spells und sowas wie Summoners. Die Texturen sollen besser werden.“*
**Ein Satz:** Ein LoL-artiges Spiel, dessen Karte eine ganze Welt ist – deine Basis ist dein Nexus, Ork-Städte sind die gegnerischen, die Wildnis ist der Dschungel.

| LoL | bei uns in der großen Welt | Stand |
|---|---|---|
| Champion mit Q W E R | Held mit Klasse (Krieger, Jäger, Magier, Beschwörer), Q W E R zum Zielen | gebaut (F1, E1, ZF1, KL4) |
| Passive | eine feste Eigenschaft je Klasse | gebaut v0.86 (KP1) |
| Zustände (Stun, Slow …) | betäubt, verlangsamt, brennt, gelähmt, Schild | gebaut v0.86 (ST1) |
| Summoner Spells | **Heldenzauber** auf D und F, 2 aus 8 wählbar | gebaut v0.86 (HZ1) |
| Lanes, Vasallen, Türme | **Krieg** gegen eine Stadt: 3 Wege, Wellen aus der Kaserne, Türme mit Aggro-Regeln | gebaut v0.84 (NT4) |
| Gegner-Champions | 2 Häuptlinge je Stadt | gebaut (LM3) |
| Dschungel, Buffs | Wildnis mit Monster-Lagern; Buff-Monster geben Glut, Quelle, Stein | gebaut v0.86 (WB1) |
| Rückruf, Laden | Rückruf zur Basis, Händler | gebaut (LM4) |
| Gold, Level in der Partie | Gold, Level, Talente, Ausrüstung **bleiben** (nichts fängt bei 0 an) | gebaut |
| Nexus | eigene Kaserne/Haupthaus ↔ Stadthalle der Orks | gebaut (NT4) |

**Vier Schichten (von innen nach außen):**
1. **Held** – laufen, kiten (A-Klick), Q W E R zielen, Heldenzauber, Passive. *Hier entsteht der Hauptspaß.*
2. **Kampf-Regeln** – Zustände, Türme (Vasallen zuerst, +30 % je Schuss), letzter Schlag gibt Gold, Erfahrung in der Nähe.
3. **Krieg** – Stadt wählen, Wellen laufen von A nach B, bis zu 3 Kriege; Vasallen kosten Nahrung.
4. **Welt** – Basis und Wirtschaft (Arbeiter, Nahrung), Wildnis mit Buffs, Quests, Ork-Überfälle; alles bleibt dauerhaft.

**Bewusst noch nicht gebaut:** weitere Helden mit tiefer Identität (Beschwörer seit v0.87 da, KL4), Gegenangriffe der Städte, Mehrspieler, Story-Modus.

## Kern (Entwurf 2026-12-19, wird mit Julian geschärft)
**Was man spielt:** einen Helden, der in Schlachten kämpft wie in LoL, aber dauerhaft wächst (Level, Talentbaum, Ausrüstung) und mehr Wege hat, sich auszudrücken als nur Rüstung und Vasallen.
**Zwei Ebenen, auf beiden kann man gewinnen** (Julian: „auf zwei Ebenen sozusagen gewinnen“):
- **Strategie-Ebene:** Handel, Dorf/Stadt, sich Verstärkung holen („ein bisschen Rome Total War mäßig“).
- **Schlacht-Ebene (MOBA):** gegen Gegner kämpfen, die vor einem stehen. **Hier soll der Hauptspaß entstehen.**
**Wunsch (Julian, 2026-12-19, nach NT3): beide Spiele vermischen.** „Ich will eigentlich nur sagen können, okay, ab jetzt greift die eine statt die andere ab und dann laufen die Vasallen von A nach B. Und ja, es können halt mehrere Städte gleichzeitig irgendwie andere Städte angreifen … Müssen wir mal gucken, ob das zu chaotisch ist.“ Außerdem: Türme anzugreifen ist „so, wie das Spiel jetzt ist, irgendwie so ein bisschen unmöglich“. → Antwort Julian (2026-12-19): gemeint sind die Türme im großen Spiel; die Mechanik soll wie im Kugel-Test sein, „weil jetzt gerade kann ich halt nicht einfach einen ganzen Trupp steuern mit meinem Hauptmann dabei“. Story: NT4 (Epic 29).
**Erkenntnis aus dem Kugel-Test (NT1):** Die reine MOBA-Mechanik macht Spaß, auch mit dem Finger. Der Spaß soll aus unterschiedlichen Fähigkeiten und Helden mit tiefer Identität kommen.
**Offen:**
- Wie fühlt sich die Schlacht an? Kandidaten: LoL (3 Wege, kompakt), Warcraft-3-Story-Modus (Held + kleiner Trupp, Abschnitte, Boss), Mischung. Dota-artig (viel Dschungel, ganze Karte ablaufen) eher nicht („fast gar nicht mal so ideal“). → Mit kurzen Proben ausprobieren.
- Wie fließt die Strategie-Ebene in die Schlacht (Verstärkung, Ausrüstung, Wahl der Schlacht)?
- „Schach“ war ein Fehler der Spracheingabe (Julian: „Ich weiß nicht, wo ich Schach gesagt haben soll“).
- **Neu – Held mit Trupp:** Julian wünscht sich, „dass man im Gegensatz zu LOL irgendwie so mit Trupps abhängt“. Offen: Truppgröße, Steuerung, Fairness im PvP. → Kandidat für Probe B.

**Richtung (Julian, 2026-12-19):** „Der Kern sollte eigentlich vielleicht MOBA sein, und vielleicht so einen Story-Modus wie bei Warcraft 3. Das heißt, WoW wird einfach zur MOBA.“
**Ideen (Moodboard, nur angepinnt, keine Stories):** Moodboard: https://claude.ai/artifact/Hq4dWwBfnDU1AhwqDBEVeM (privat)
- Splitterwelt: zerbrochene Welt aus schwebenden Inseln, jede Insel ein Schlachtfeld.
- Heim = Luftschiff oder fliegende Insel, reist zwischen den Welten.
- Sozialer Treffpunkt (Vorbild Turm in Destiny): besuchen, gemeinsam Dungeons, Gefährten finden.
- Fortschritt nur kosmetisch, Strategie eher als Menü (fair für MOBA-Partien) – steht im Konflikt zu „Verstärkung holen“, offen.
- Gegenspieler Seelenfänger: gefallener Prinz, verfluchtes Schwert, Untoten-Armee (eigener Archetyp).
- Welt voller feinstofflicher Elfenseelen, die der Seelenfänger will.
- Tabelle aller Zufalls- und Zeit-Ereignisse (Vorschlag).

## Fertig Stufe 1
Eine Fantasy-Karte läuft auf dem Handy per URL, ein Held läuft per Touch und kämpft gegen einen Gegner, Gesamtgröße < 1 MB.
Dazu (ergänzt 2026-12-18): Zoom zwischen Übersicht (Strategie) und Held; zwei Helden, per Heldenleiste wählbar.

**Steuerung (wie LoL/Warcraft 3, nicht WoW):**

| | Handy | PC |
|---|---|---|
| Held auswählen | Porträt in der Heldenleiste antippen | Linksklick auf Porträt oder Held |
| Laufen | auf die Karte tippen | Rechtsklick auf die Karte |
| Angreifen | Gegner antippen | Rechtsklick auf den Gegner |
| Zoom | zwei Finger | Mausrad |

## Leitidee
Individualisierung wie WoW + Mechanik wie LoL. Keine gekauften Skins: Aussehen und Skillbäume erspielt man. Balancing offen und messbar. Kostenlos, sofort per Link spielbar (Test: bringt das Reichweite?). Geld höchstens als freiwilliges „Dankeschön“.

**Technik-Rahmen:** eine `index.html` + eine `game.js`, Canvas, keine Frameworks, kein Build, keine Bilddateien (Pixel-Art als Code-Daten), Hosting GitHub Pages.
Techniken aus der Recherche (`ANALYSE.md`, Rohdaten lokal in `research/`): Sprites als Code-Daten, feste Palette + Farbtausch, Karte aus Seed, Karte als `Uint8Array`, Pointer Events, Effekte per Code.
**Fremder Code:** erlaubt, wenn die Lizenz es erlaubt (MIT, BSD, CC0, Apache 2.0 – Apache seit 2026-12-19, Julian: „Apache auf die Liste“; alles Fremde wird am Ende in Assembly nachgebaut). Quelle + Lizenz stehen in `CREDITS.md`. Keine Grafiken/Sounds aus kommerziellen Spielen.

**Reihenfolge:** G0.1 → K1 → H1 → S1 → K2 → K3 → H2 → H3 → Z1–Z3 → S2 → S3 → C1–C4 → V1–V2 → A1–A2.

**Größe (geschätzt, nicht gemessen):** Stufe 1 ≈ 20–45 KB.
*(Umgestellt 2026-12-18: H1 und S1 vor K2/K3, weil Kamera-Folgen und Hindernisse nur mit laufendem Held prüfbar sind.)* Sicherheit < 100 KB: 90 %. Gemessen wird nach jedem Push.

---

## Epic 0 – Grundgerüst
*(Zusätzliches Epic: ohne lauffähige Seite lässt sich keine andere Story im Browser prüfen.)*

### G0.1 Seite läuft per URL
Als Spieler will ich die Spiel-URL auf dem Handy öffnen, damit ich ohne Installation spielen kann.
- [ ] URL öffnet im Handy-Browser, Canvas füllt den ganzen Bildschirm
- [ ] Kein Scrollen, kein Doppeltipp-Zoom, keine Textmarkierung beim Tippen
- [ ] Hoch- und Querformat: Bild passt sich beim Drehen an
- [ ] Ecke zeigt Versionsnummer (damit klar ist, welcher Stand geladen ist)

Status: getestet (TP1, OK von Julian am 2026-12-18)

---

## Epic 1 – Karte

### K1 Kachel-Karte sehen
Als Spieler will ich eine Karte aus Gras, Wald, Wasser und Fels sehen, damit ich mich in einer Fantasy-Welt fühle.
- [ ] Vier Kacheltypen klar unterscheidbar
- [ ] Pixel scharf, nicht verschwommen
- [ ] Karte ist fest (beim Neuladen gleich)

Status: getestet (TP1, OK von Julian am 2026-12-18)

### K2 Kamera folgt dem Held
Als Spieler will ich eine Karte, die größer als der Bildschirm ist und mitscrollt, damit es etwas zu erkunden gibt.
- [ ] Karte ca. 3× Bildschirmgröße
- [ ] Beim Laufen bleibt der Held etwa mittig
- [ ] Am Kartenrand stoppt die Kamera, kein schwarzer Bereich

Status: getestet (TP1, OK von Julian am 2026-12-18)

### K3 Hindernisse
Als Spieler will ich, dass Wasser und Fels nicht begehbar sind, damit die Karte eine Form hat.
- [ ] Held läuft nicht über Wasser oder Fels
- [ ] Held bleibt am Hindernis stehen statt zu zittern

Status: getestet (TP1, OK von Julian am 2026-12-18)

---

## Epic 2 – Held

### H1 Held sichtbar
Als Spieler will ich meinen Helden als Pixel-Figur sehen, damit ich weiß, wer ich bin.
- [ ] Held steht beim Start auf begehbarem Boden
- [ ] Figur hebt sich klar vom Boden ab

Status: getestet (TP1, OK von Julian am 2026-12-18)

### H2 Lebensbalken
Als Spieler will ich über meinem Helden einen Lebensbalken sehen, damit ich meine Gesundheit kenne.
- [ ] Balken über dem Held, voll beim Start

Status: getestet (TP2, OK von Julian am 2026-12-18)

### H3 Laufanimation
Als Spieler will ich, dass der Held beim Laufen animiert ist und in Laufrichtung schaut, damit er lebendig wirkt.
- [ ] 2-Bild-Animation beim Laufen, steht still im Stand
- [ ] Schaut nach links/rechts je nach Richtung

Status: getestet (TP2, OK von Julian am 2026-12-18)

---

## Epic 3 – Steuerung

### S1 Tippen zum Laufen
Als Spieler will ich auf die Karte tippen und mein Held läuft dorthin, damit ich ihn mit einem Finger steuere.
- [ ] Tippen → Held läuft zum Punkt und bleibt stehen
- [ ] Kurze Markierung am Tipp-Punkt
- [ ] Neuer Tipp während des Laufens ändert das Ziel
- [ ] PC: Rechtsklick auf die Karte → Held läuft dorthin (kein Kontextmenü)

Status: getestet (TP1, OK von Julian am 2026-12-18)

*Hinweis: Hindernisse werden in Stufe 1 nicht umlaufen (keine Wegsuche), der Held stoppt davor. Wegsuche = spätere Stufe.*

---

## Epic 3b – Zoom und Heldenleiste

### Z1 Zoom
Als Spieler will ich rein- und rauszoomen, damit ich zwischen Übersicht (Strategie) und Held wechseln kann.
- [ ] Handy: zwei Finger zoomen, Bild bleibt scharf
- [ ] PC: Mausrad zoomt
- [ ] Ganz herausgezoomt passt die ganze Karte auf den Bildschirm
- [ ] Herausgezoomt: Karte mit einem Finger (PC: Maus ziehen) verschieben; hineingezoomt folgt die Kamera dem gewählten Held

Status: getestet (TP2, OK von Julian am 2026-12-18)

### Z2 Heldenleiste
Als Spieler will ich meine Helden als Porträts am Rand sehen und antippen, damit ich direkt zu einem Helden springe.
- [ ] Leiste mit Porträts am Bildschirmrand
- [ ] Tipp auf Porträt → Kamera fliegt zum Held, zoomt hinein, Held ist ausgewählt (markiert)

Status: getestet (TP2, OK von Julian am 2026-12-18)

### Z3 Zwei Helden
Als Spieler will ich zwei Helden an verschiedenen Orten haben, damit ich dort weiterspiele, wo der Held gerade ist.
- [ ] Zweiter Held steht an anderem Ort (im Wald), andere Farbe
- [ ] Nur der ausgewählte Held reagiert auf Tipps, der andere bleibt stehen
- [ ] Wechsel per Leiste; jeder Held behält seine Position

Status: getestet (TP2, OK von Julian am 2026-12-18)

### S2 Daumen-Joystick (Handy)
Als Spieler will ich den Daumen gedrückt halten und ziehen, damit mein Held in diese Richtung läuft, solange ich halte.
- [ ] Gedrückt halten → an der Berührungsstelle erscheint ein Joystick-Kreis
- [ ] Ziehen → Held läuft in Daumenrichtung (Vektor vom Berührungspunkt zum Daumen)
- [ ] Je weiter der Daumen weg ist, desto schneller (bis volles Tempo am Kreisrand)
- [ ] Loslassen → Held bleibt stehen, Kreis verschwindet
- [ ] Nur in der Nah-Ansicht; herausgezoomt verschiebt Wischen weiter die Karte
- [ ] Wasser/Fels blockieren wie beim Tippen

Status: getestet (TP3a, OK von Julian am 2026-12-18)

### S3 Einstellungen: Steuerung wählen
Als Spieler will ich in den Einstellungen wählen, wie ich steuere, damit es zu meiner Spielweise passt.
- [ ] Zahnrad-Knopf in der Ecke öffnet Einstellungen
- [ ] Auswahl „Tippen“ (zum Punkt laufen) oder „Joystick“ (S2)
- [ ] Wahl gilt sofort; Zahnrad erneut → schließen
- [ ] Beim ersten Start ist „Tippen“ gewählt
- [ ] Wahl bleibt nach Neuladen erhalten

Status: getestet (TP3a, OK von Julian am 2026-12-18)

---

## Epic 4 – Kampf

### C1 Gegner auf der Karte
Als Spieler will ich einen Gegner (Ork) mit Lebensbalken auf der Karte sehen, damit ich ein Ziel habe.
- [ ] Ork steht an fester Stelle, sichtbar nach kurzem Laufen
- [ ] Lebensbalken über dem Ork

Status: getestet (TP3, OK von Julian am 2026-12-18)

### C2 Angreifen
Als Spieler will ich auf den Gegner tippen und mein Held läuft hin und schlägt zu, damit ich kämpfen kann.
- [ ] Tipp (PC: Rechtsklick) auf Ork → Held läuft in Reichweite und greift automatisch an
- [ ] Ca. 1 Schlag pro Sekunde, Ork-Balken sinkt sichtbar
- [ ] Auto-Angriff (wie in Survivors-Spielen): Held steht still und Ork ist in Reichweite → Held schlägt von selbst zu (ergänzt 2026-12-18)

Status: getestet (TP3, OK von Julian am 2026-12-18)

### C3 Gegner wehrt sich
Als Spieler will ich, dass der Ork zurückschlägt, wenn ich nah bin, damit der Kampf eine Gefahr hat.
- [ ] Ork greift an, wenn der Held in Reichweite ist
- [ ] Held-Balken sinkt
- [ ] Weglaufen beendet den Schaden

Status: getestet (TP3, OK von Julian am 2026-12-18)

### C4 Sieg und Niederlage
*(Ab Stufe 2 ersetzt durch G2: Wiederbelebung im Lager, dauerhafte Welt.)*
Als Spieler will ich sehen, wer gewonnen hat, und neu starten können, damit eine Runde ein Ende hat.
- [ ] Ork bei 0 → verschwindet, Text „Sieg“
- [ ] Held bei 0 → Text „Niederlage“
- [ ] Tippen nach Ende → Neustart
- [ ] Balance: Ein Held allein verliert gegen den Ork, beide zusammen gewinnen knapp (Ork 150 Leben, 12 Schaden/s; ergänzt 2026-12-18)

Status: getestet (TP3, OK von Julian am 2026-12-18)

---

## Epic 5 – Grafik

### V1 Feste Palette, keine Bilddateien
Als Spieler will ich einen einheitlichen Pixel-Look, damit das Spiel wie aus einem Guss wirkt.
- [ ] Alle Farben aus einer 16-Farben-Palette (DawnBringer 16, frei nutzbar)
- [ ] Im Repo liegt keine Bilddatei

Status: getestet (TP4, OK 2026-12-18)

### V2 Treffer-Effekt
Als Spieler will ich bei jedem Treffer ein Aufblitzen und eine Schadenszahl sehen, damit sich Schläge spürbar anfühlen.
- [ ] Getroffene Figur blitzt kurz weiß
- [ ] Schadenszahl steigt auf und verblasst

Status: getestet (TP4, OK 2026-12-18)

---

## Epic 6 – Sound
*(Nicht Teil von „Fertig Stufe 1“, aber in Stufe 1 enthalten, weil klein. Entschieden 2026-12-18.)*

### A1 Chip-Soundeffekte
Als Spieler will ich Chip-Sounds bei Schlag, Treffer und Sieg hören, damit der Kampf Rückmeldung gibt.
- [ ] Nach dem ersten Tipp hörbar (Handys erlauben Ton erst nach Berührung)
- [ ] Sounds per ZzFX (MIT-Lizenz, 1,2 KB gemessen), keine Audiodateien

Status: getestet (TP4, OK 2026-12-18)

### A2 Musik-Loop + Stumm-Knopf
Als Spieler will ich eine kurze Chiptune-Melodie im Tracker-Stil hören und abschalten können, damit Stimmung entsteht, ohne zu nerven.
- [ ] 8-Takt-Loop läuft nach erstem Tipp
- [ ] Knopf in der Ecke schaltet Ton an/aus

Status: getestet (TP4, OK 2026-12-18)

---

## Epic 7 – Stufe 1b: 3D-Ansicht (WebGL)
*Entschieden 2026-12-18 („Ja. Let's go 3D“). Spiellogik bleibt unverändert, nur das Zeichnen wird ersetzt. Knöpfe, Leiste, Balken und Zahlen bleiben als 2D-Ebene darüber. Ohne WebGL läuft automatisch die alte 2D-Ansicht weiter.*

### 3D1 Boden in 3D mit schräger Kamera
Als Spieler will ich die Karte schräg von oben in 3D sehen, damit es wie LoL/Warcraft 3 wirkt.
- [ ] Karte als 3D-Fläche, Farben aus der Palette, Wasser tiefer als Land
- [ ] Kamera schräg von hinten oben, folgt dem Held wie bisher
- [ ] Tippen trifft den Bodenpunkt unter dem Finger (Strahl auf den Boden)
- [ ] Figuren, Balken und Zahlen sitzen an der richtigen Stelle (vorerst als 2D-Bilder)
- [ ] Ohne WebGL: alte 2D-Ansicht

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### 3D2 Bäume, Felsen, Ufer
Als Spieler will ich Bäume und Felsen als echte Körper sehen, damit die Welt Tiefe hat.
- [ ] Wald: Low-Poly-Bäume (Stamm + Krone), Fels: Blöcke, Ufer: Kante zum Wasser
- [ ] Licht von links oben: jede Fläche in hell / mittel / dunkel, nur Palettenfarben

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### 3D3 Helden und Ork als 3D-Figuren
Als Spieler will ich meine Helden und den Ork als 3D-Figuren sehen, damit sie zur Welt passen.
- [ ] Figuren aus Klötzen (Beine, Körper, Kopf, Waffe), Teamfarbe rot/blau, Ork grün
- [ ] Drehen sich in Laufrichtung, Beine bewegen sich beim Laufen, Ausfallschritt beim Schlag
- [ ] Treffer: Figur blitzt weiß; Schatten unter den Füßen

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### 3D4 Zoom und Übersicht in 3D
Als Spieler will ich in 3D wie bisher hinein- und herauszoomen und die Karte schieben, damit die Strategie-Ansicht bleibt.
- [ ] Zwei-Finger-Zoom und Mausrad: Kamera fährt heran / weg, Punkt unter den Fingern bleibt
- [ ] Ganz heraus: ganze Karte sichtbar; Wischen schiebt die Karte unter dem Finger mit
- [ ] Auswahl-Ring und Tipp-Markierung liegen flach auf dem Boden

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### 3D5 Pixel-Look
Als Spieler will ich die 3D-Welt grob gepixelt sehen, damit der Demoscene-Stil bleibt.
- [ ] 3D-Bild wird niedrig aufgelöst gerendert und scharf hochskaliert (Knöpfe und Schrift bleiben scharf)
- [ ] Läuft flüssig (Ziel: ≥ 50 Bilder/s im Test)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 8 – Stufe 2: Held wie LoL (Welt wie WoW)
*Freigegeben 2026-12-18 („Bau alles“). Entscheidung: Die Welt ist dauerhaft wie in WoW (Stufe 2a). Deshalb ersetzt Wiederbelebung im Lager das Rundenende aus C4 (kein „Sieg/Niederlage“-Bild mehr), und Gegner tauchen nach einer Zeit wieder auf. Alle Werte stehen in Tabellen im Code (Grundlage für faires Balancing).*

### W1 Wegsuche
Als Spieler will ich, dass mein Held um Felsen und Wasser herumläuft, damit ich nicht hängen bleibe.
- [ ] Tippen hinter einen Fels → Held läuft außen herum (A*-Suche auf den Kacheln)
- [ ] Ziel im Wasser/Fels → Held läuft so nah wie möglich heran
- [ ] Gilt auch beim Angreifen

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### G1 Gegner-Lager in der Welt
Als Spieler will ich verschiedene Gegner fest in der Welt finden, damit es etwas zu erkunden gibt.
- [ ] 4 Gegnertypen: Wolf (schnell, schwach), Goblin-Schütze (schießt aus Entfernung), Ork, Troll (stark)
- [ ] Mehrere Lager auf der Karte, je 1–3 Gegner
- [ ] Gegner greift an, wenn man nahe kommt, verfolgt und kehrt zu weit weg zurück (heilt sich dabei)
- [ ] Besiegte Gegner tauchen nach 30 s wieder auf

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### G2 Lager und Wiederbelebung
Als Spieler will ich nach dem Tod im Lager wiederbelebt werden, damit die Welt weiterläuft.
- [ ] Lager mit Lagerfeuer am Start
- [ ] Held bei 0 Leben: fällt um, nach 5 s steht er im Lager mit vollem Leben
- [ ] Im Lager heilt man schnell

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### L1 Erfahrung und Level
Als Spieler will ich durch Kämpfe stärker werden, damit sich Fortschritt lohnt.
- [ ] Erfahrung für jeden besiegten Gegner (für alle Helden in der Nähe)
- [ ] Level-Aufstieg mit Lichtsäule und Ton, Level steht am Porträt
- [ ] Werte steigen pro Level laut Tabelle; Levelgrenze 10 (Kapitel 1)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### F1 Fähigkeiten Q W E R
Als Spieler will ich vier Fähigkeiten einsetzen, damit Kämpfe taktisch werden.
- [ ] Q Hieb (starker Schlag), W Schlachtruf (heilt Helden in der Nähe), E Ansturm (Sprung zum Gegner), R Wirbelwind (ab Level 6, Schaden rundum)
- [ ] Mana: Fähigkeiten kosten Mana, Mana lädt sich auf, blauer Balken
- [ ] Handy: vier Knöpfe unten rechts; PC: Tasten Q W E R
- [ ] Abklingzeit sichtbar (Knopf dunkel mit Sekunden)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### I1 Gold, Beute und Inventar
Als Spieler will ich Gold und Gegenstände sammeln, damit mein Held besser wird.
- [ ] Gegner lassen Gold fallen; manchmal eine Truhe mit Gegenstand
- [ ] Inventar mit 6 Plätzen pro Held; Tränke per Antippen benutzen, Ausrüstung wirkt sofort
- [ ] Händler im Lager: antippen → Laden, Gegenstände kaufen

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### P1 Speichern
Als Spieler will ich, dass mein Fortschritt bleibt, damit ich später weiterspielen kann.
- [ ] Level, Erfahrung, Gold und Inventar bleiben nach Neuladen
- [ ] Im Zahnrad-Menü: „Spielstand löschen“

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 9 – Stufe 2a: Kapitel 1 wie WoW
*Freigegeben 2026-12-18 („Bau alles“). Kapitel = Quest-Kette mit Geschichte und Boss. Größere Welt / zweites Gebiet (Punkte 59–61) kommen später, weil die Karte dafür umgebaut werden muss.*

### Q1 Questgeber und Quest-Kette
Als Spieler will ich Aufträge von Figuren im Lager bekommen, damit ich ein Ziel habe.
- [ ] Hauptmann im Lager mit gelbem „!“ (Auftrag da) bzw. „?“ (abgeben)
- [ ] Antippen → Fenster mit Geschichte, „Annehmen“ / „Abgeben“; Belohnung: Erfahrung, Gold, Gegenstand
- [ ] Drei Quest-Arten: besiegen (Wölfe), sammeln (Goblin-Bögen), bringen (Botschaft an den Späher)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### Q2 Quest-Anzeige
Als Spieler will ich jederzeit sehen, was mein Auftrag ist, damit ich nicht suchen muss.
- [ ] Oben in der Mitte: Auftrag und Fortschritt (z. B. „Wolfsplage 2/4“)
- [ ] Antippen → Auftragstext noch einmal lesen

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### B1 Kapitel-Boss
Als Spieler will ich am Ende des Kapitels einen starken Boss besiegen, damit das Kapitel einen Höhepunkt hat.
- [ ] Orkhäuptling Grukk erscheint mit der letzten Quest weit weg vom Lager
- [ ] Er stampft alle paar Sekunden: roter Ring warnt 1 s vorher, wer drinsteht, nimmt Schaden (ausweichen!)
- [ ] Nach dem Sieg: zurück zum Hauptmann → „Kapitel 1 abgeschlossen“

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### M1 Minikarte
Als Spieler will ich eine kleine Karte sehen, damit ich mich zurechtfinde.
- [ ] Oben rechts unter den Knöpfen: Karte mit Helden, Gegnern, Lager und Quest-Ziel
- [ ] Antippen → gewählter Held läuft dorthin

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### Q3 Quest speichern
Als Spieler will ich, dass mein Quest-Fortschritt bleibt, damit ich das Kapitel über mehrere Tage spielen kann.
- [ ] Nach Neuladen: gleiche Quest, gleicher Fortschritt; „Spielstand löschen“ setzt auch das Kapitel zurück

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 10 – Stufe 2b: Individualisierung wie WoW
*Freigegeben 2026-12-18: Rassen Mensch, Zwerg, Elf, Ork; Klassen Krieger, Jäger, Magier; Skillbaum wie WoW Classic (3 Äste pro Klasse). Entscheidungen von mir (begründet): Talentpunkte ab Level 2, einer pro Level (WoW Classic gibt sie ab Level 10, unsere Grenze ist aber 10). Eine Talent-Stufe öffnet sich nach je 2 Punkten im Ast (WoW: 5) – sonst wäre bei 9 Punkten nichts erreichbar. Zurücksetzen und Umgestalten kosten nichts (fair, kein Kauf).*

### E1 Klassen
Als Spieler will ich Krieger, Jäger oder Magier spielen, damit sich jeder Held anders anfühlt.
- [ ] Krieger: Nahkampf, viel Leben (Fähigkeiten wie bisher)
- [ ] Jäger: Bogen, schießt aus Entfernung; Q Gezielter Schuss, W Verband, E Rückzug (Sprung weg vom Gegner), R Pfeilhagel
- [ ] Magier: Stab, Zauber-Geschosse; Q Feuerball, W Frostnova (friert Gegner ein), E Blinzeln (Sprung nach vorn), R Meteor
- [ ] Werte pro Klasse in einer Tabelle

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### E2 Charakter-Editor
Als Spieler will ich meinen Held selbst gestalten, damit er meiner ist.
- [ ] Beim ersten Start und jederzeit über den Knopf „Held“: Rasse, Klasse, Farbe, Kopf (Helm, Haare, Kapuze), Bart
- [ ] Rassen sehen anders aus (Zwerg klein und breit mit Bart, Elf groß mit spitzen Ohren, Ork grün mit Hauern) und haben je einen kleinen Vorteil (Mensch +10 % Erfahrung, Zwerg +20 Leben, Elf +8 Tempo, Ork +2 Schaden)
- [ ] Die Figur ändert sich sofort sichtbar

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### E3 Talentbäume
Als Spieler will ich mit Talentpunkten meinen eigenen Spielstil bauen, damit kein Held wie der andere ist.
- [ ] Pro Klasse 3 Äste mit je 4 Talenten (bis zu 3 Ränge, das letzte 1 Rang)
- [ ] Ein Punkt pro Level ab Level 2; tiefere Talente erst nach 2 Punkten pro Stufe im Ast
- [ ] Knopf „Talente“ zeigt freie Punkte; Antippen zeigt die Wirkung, zweites Antippen verteilt; Zurücksetzen kostenlos

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### E4 Sichtbare Ausrüstung
Als Spieler will ich meine Ausrüstung am Held sehen, damit Fortschritt sichtbar ist.
- [ ] Kettenhemd → Schulterplatten, Stiefel → Stiefel, Langschwert → leuchtende Waffe

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### E5 Erspieltes Aussehen
Als Spieler will ich besondere Optik freispielen statt kaufen, damit sie etwas bedeutet.
- [ ] Gold-Farbe ab Level 5, weiße Farbe und Grukks Helm nach Kapitel 1; gesperrte Optionen zeigen, wie man sie bekommt

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 11 – Stufe 2a: Größere Welt und Kapitel 2
*Freigegeben 2026-12-18 („Mach alles fertig. Ich teste dann danach.“). Entscheidungen von mir (begründet): Eine durchgehende Welt statt mehrerer Karten (kein Ladebildschirm, wie WoW-Gebiete). Die Welt wird doppelt so breit (96 × 48 Kacheln): Der Wald im Westen bleibt, wie er ist; neu ist der Sumpf im Osten. Mehr Fläche erst, wenn die Bildrate auf dem Handy passt. Levelgrenze steigt auf 15.*

### WE1 Größere Welt
Als Spieler will ich eine größere Welt entdecken, damit es nach Kapitel 1 weitergeht.
- [ ] Welt 96 × 48 Kacheln (doppelt so groß wie bisher); der Wald im Westen bleibt gleich
- [ ] Übersicht (ganz herausgezoomt) zeigt die ganze Welt; die Minikarte zeigt beide Gebiete
- [ ] Bildrate gemessen und genannt (Ziel ≥ 30 FPS)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WE2 Übergang zwischen Gebieten
Als Spieler will ich merken, wenn ich ein neues Gebiet betrete, damit die Welt Orte hat.
- [ ] Ein Fluss trennt Wald und Sumpf; man kommt nur über eine Furt hinüber
- [ ] Beim Betreten erscheint der Gebietsname mit Levelbereich („Wald von Elderhain · Level 1–5“, „Sumpf von Morrak · Level 5–10“)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WE3 Sumpf
Als Spieler will ich im Sumpf neue, stärkere Gegner treffen, damit Level 5–10 eine Herausforderung bleibt.
- [ ] Sumpfboden, Tümpel und tote Bäume sehen anders aus als der Wald
- [ ] Neue Gegner: Moorspinne (schnell, giftig), Moorleiche (zäh), Sumpfgolem (Elite)
- [ ] Zweites Lager am Sumpfrand: dort steht man nach dem Tod wieder auf, wenn es näher liegt

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WE4 Kapitel 2
Als Spieler will ich eine zweite Quest-Kette mit Boss, damit die Geschichte weitergeht.
- [ ] Nach Kapitel 1 schickt der Hauptmann zum Sumpflager; dort gibt es 3 Quests (besiegen, sammeln, bringen)
- [ ] Boss Moorhexe Vesra mit eigener Attacke (Giftkreis); Belohnung und Banner „Kapitel 2 geschafft“
- [ ] Levelgrenze 15

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WE5 Quest-Log und Geschichte
Als Spieler will ich nachlesen, was passiert ist, damit ich der Geschichte folgen kann.
- [ ] Knopf „Log“: aktuelle Quest, erledigte Quests, Geschichte der Kapitel als kurzer Text

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 12 – Stufe 2c: Faires Balancing
*Entscheidung von mir: Balance wird gemessen statt geschätzt. Eine Simulation lässt jede Klasse gegen jeden Gegner kämpfen und schreibt die Zahlen in eine offene Tabelle.*

### BA1 Werte-Tabelle im Spiel
Als Spieler will ich alle Werte offen sehen, damit nichts versteckt ist.
- [ ] Menü → „Werte“: Klassen (Leben, Schaden, Reichweite, Tempo, Mana), Fähigkeiten, Gegner

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### BA2 Kampf-Statistik
Als Spieler will ich meinen Schaden pro Sekunde sehen, damit ich Talente vergleichen kann.
- [ ] Unter dem Porträt: Schaden pro Sekunde der letzten 10 Sekunden

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### BA3 Balance-Simulation
Als Entwickler will ich messen, ob die Klassen gleich stark sind, damit kein Held hinten runterfällt.
- [ ] Seite `tools/balance.html`: jede Klasse auf Level 1, 5 und 10 gegen jeden Gegnertyp, je 100 Kämpfe; Siegquote und Kampfdauer
- [ ] Ergebnis steht in `BALANCE.md`; Klassen liegen beim Schaden pro Sekunde höchstens 15 % auseinander (sonst Werte anpassen)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 13 – Stufe 3: Wirtschaft wie AoE
*Entscheidungen von mir (begründet): Das Lager wird zur Basis. Wald bleibt unendlich (keine verschwindenden Bäume – spart Neuaufbau der 3D-Welt). Bauernhöfe bringen von selbst Nahrung (einfacher als AoE-Felder). Das Gold der Helden und das Gold der Basis sind derselbe Vorrat.*

### WI1 Ressourcen
Als Spieler will ich Holz, Gold und Nahrung sammeln, damit ich bauen kann.
- [ ] Oben: Holz, Gold, Nahrung (und Einheiten/Grenze)
- [ ] Goldmine in der Nähe des Lagers

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WI2 Haupthaus und Arbeiter
Als Spieler will ich Arbeiter ausbilden, damit sie für mich sammeln.
- [ ] Im Lager steht ein Haupthaus; antippen → „Arbeiter“ (50 Nahrung, 10 s)
- [ ] Arbeiter auf Wald tippen → fällt Holz; auf Goldmine → baut Gold ab; bringt es selbst zum Haupthaus

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### WI3 Gebäude bauen
Als Spieler will ich Gebäude auf das Raster setzen, damit meine Basis wächst.
- [ ] Arbeiter gewählt → Knopf „Bauen“: Bauernhof, Kaserne, Turm (Kosten sichtbar)
- [ ] Vorschau grün (passt) oder rot (blockiert); Arbeiter läuft hin und baut (Bauzeit, Balken)
- [ ] Bauernhof: +1 Nahrung alle 2 s, +5 Einheiten-Grenze · Turm: schießt Gegner in Reichweite
- [ ] Basis wird gespeichert

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 14 – Stufe 4: Armeen

### AR1 Einheiten ausbilden
Als Spieler will ich Soldaten ausbilden, damit ich nicht allein kämpfe.
- [ ] Kaserne antippen → Fußsoldat (Nahrung + Gold) oder Bogenschütze (Nahrung + Holz)
- [ ] Einheiten-Grenze 5 + 5 pro Bauernhof

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### AR2 Mehrfachauswahl und Gruppenbefehle
Als Spieler will ich mehrere Einheiten auf einmal steuern, damit Armeen handhabbar sind.
- [ ] PC: Rahmen ziehen mit linker Maustaste · Handy: Knopf „Armee“ wählt alle Soldaten
- [ ] Befehl an die Gruppe: Laufen in Formation (Raster), Angriff auf ein Ziel

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### AR3 Ork-Festung
Als Spieler will ich eine gegnerische Basis besiegen, damit die Armee ein Ziel hat.
- [ ] Ork-Festung im Sumpf mit Haupthaus und Kaserne; bildet Orks aus und greift alle paar Minuten die Basis an
- [ ] Haupthaus der Orks zerstört → „Sieg“; wird gespeichert

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 15 – Stufe 5: Zwei Ansichten
*Entscheidung von mir: „Gleicher Spielstand auf beiden Geräten“ braucht einen Server. Bis dahin: Spielstand als Code kopieren und auf dem anderen Gerät einfügen.*

### ZA1 Strategie- und Held-Leiste
Als Spieler will ich je nach Zoom die passenden Knöpfe, damit der Bildschirm nicht voll ist.
- [ ] Herausgezoomt: Strategie-Leiste (Ressourcen, Bauen, Armee); herangezoomt: Held-Leiste (Fähigkeiten, Inventar)

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### ZA2 Spielstand mitnehmen
Als Spieler will ich meinen Spielstand auf ein anderes Gerät bringen, damit ich am PC weiterspielen kann.
- [ ] Menü → „Spielstand kopieren“ (Code) und „Spielstand einfügen“

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

---

## Epic 16 – Reichweiten-Test

### RW1 Teilen
Als Spieler will ich das Spiel mit einem Tipp teilen, damit Freunde sofort mitspielen.
- [ ] Menü → „Teilen“ (Teilen-Menü des Handys, sonst Link kopieren); Seite hat Titel und Beschreibung für Vorschauen

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

### RW2 Offline spielbar
Als Spieler will ich das Spiel auf den Startbildschirm legen, damit es wie eine App startet.
- [ ] „Zum Startbildschirm hinzufügen“ möglich; ohne Netz startet das Spiel

Status: getestet (TP5–TP11, OK von Julian am 2026-12-18: „Alles funzt“)

*Offen, braucht Julians Entscheidung: Spielerzahlen messen (welcher Dienst, Datenschutz), Dankeschön-Knopf (welcher Bezahl-Link), Vorschaubild beim Teilen (wäre eine Bilddatei), Stufe 6 MMO (Server).*

---

## Epic 17 – Stufe 7: Große Karte (10× Fläche)
*Entscheidung (Julian): erst 10× Fläche zum Testen, Fernziel ≥ 100×. Von mir: 304×152 Felder (≈ 10,0×). Wald und Sumpf bleiben, neu sind Gebirge und Ödland.*

### KA1 Zehnmal größere Welt
Als Spieler will ich eine riesige Welt, damit sich Erkunden lohnt.
- [ ] Welt 304×152 Felder; Wald (Kap. 1) und Sumpf (Kap. 2) wie bisher, dazu Gebirge (Norden) und Ödland (Osten)
- [ ] Flüsse und Pässe verbinden die Gebiete; jedes Gebiet hat ein Lager zum Wiederbeleben
- [ ] Neue Gebiete mit vorhandenen Gegnern, stärker gemacht (Level 10–15); Ork-Festung zieht ins Ödland
- [ ] Zonen-Banner und Minikarte zeigen alle Gebiete

Status: OK (automatisch) (gebaut, wartet auf Test)

### KA2 Große Welt bleibt flüssig
Als Spieler will ich, dass die große Karte auf dem Handy flüssig läuft, damit es Spaß macht.
- [ ] Karte wird in Stücken gezeichnet, nur der sichtbare Teil
- [ ] Wegsuche und Gegner-KI nur in der Nähe von Spielern und Einheiten
- [ ] Gemessen im Test-Browser: ≥ 55 FPS herausgezoomt; Ladezeit < 2 s

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 18 – Stufe 8: Komplexere Wirtschaft
*Entscheidung (Julian): Stein + Eisen, Schmiede & Upgrades, Haupthaus-Stufen, endliche Vorräte.*

### WK1 Stein und Eisen
Als Spieler will ich mehr Rohstoffe, damit Bauen Planung braucht.
- [ ] Steinbrüche und Eisenadern (vor allem im Gebirge); Arbeiter bauen sie ab
- [ ] Anzeige oben: Gold, Holz, Nahrung, Stein, Eisen
- [ ] Bessere Gebäude und Truppen kosten Stein oder Eisen

Status: OK (automatisch) (gebaut, wartet auf Test)

### WK2 Endliche Vorräte
Als Spieler will ich, dass Vorräte leer gehen, damit ich mich ausbreiten muss.
- [ ] Goldminen, Steinbrüche und Eisenadern haben eine Menge (sichtbar beim Antippen) und verschwinden leer
- [ ] Gefällte Bäume verschwinden
- [ ] Neue Vorkommen über die große Karte verteilt; zweites Haupthaus baubar

Status: OK (automatisch) (gebaut, wartet auf Test)

### WK3 Haupthaus-Stufen
Als Spieler will ich mein Haupthaus ausbauen, damit neue Gebäude und Truppen freikommen.
- [ ] Haupthaus → Festung → Burg (kostet Stein, Eisen, Zeit; mehr Leben)
- [ ] Jede Stufe schaltet Gebäude und Einheiten frei; gesperrte Knöpfe zeigen, was fehlt

Status: OK (automatisch) (gebaut, wartet auf Test)

### WK4 Schmiede und Upgrades
Als Spieler will ich meine Armee verbessern, damit sich Forschung lohnt.
- [ ] Schmiede: Waffen und Rüstung je 3 Stufen, gelten für alle Truppen
- [ ] Werte-Fenster zeigt die verbesserten Werte

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 19 – Stufe 9: Rassen-Armeen
*Entscheidung (Julian): jede Rasse hat eigene Truppen mit Spezialfähigkeit. Von mir: die Rasse des Helden bestimmt die Armee; Gegner bleibt die wilde Orkhorde. Einheiten-Ideen sind Vorschläge.*

### RA1 Menschen
Als Mensch will ich Soldat, Bogenschütze, Ritter (schnell, Ansturm) und Priesterin (heilt), damit meine Armee ausgewogen ist.
- [ ] Spezial „Banner“: Truppen in der Nähe machen mehr Schaden

Status: OK (automatisch) (gebaut, wartet auf Test)

### RA2 Zwerge
Als Zwerg will ich Axtkämpfer, Armbrustschütze, Kanone (Flächenschaden, stark gegen Gebäude) und Runenschmied (repariert), damit ich zäh und stark gegen Gebäude bin.
- [ ] Spezial „Schildwall“: stehen still, nehmen viel weniger Schaden

Status: OK (automatisch) (gebaut, wartet auf Test)

### RA3 Elfen
Als Elf will ich Klingentänzerin, Langbogen (große Reichweite), Druidin (heilt, Wurzeln) und Baumhirte (Riese), damit ich schnell und weitreichend bin.
- [ ] Spezial „Waldtarnung“: im Wald unsichtbar für Gegner, bis man angreift

Status: OK (automatisch) (gebaut, wartet auf Test)

### RA4 Orks
Als Ork will ich Grunzer, Speerwerfer, Wolfsreiter (sehr schnell) und Schamane (Blutrausch), damit ich hart und schnell zuschlage.
- [ ] Spezial „Blutrausch“: Truppen greifen kurz viel schneller an

Status: OK (automatisch) (gebaut, wartet auf Test)

### RA5 Rasse bestimmt Armee
Als Spieler will ich, dass Kaserne und Gebäude zu meiner Rasse passen, damit jede Rasse sich anders spielt.
- [ ] Kaserne bildet die Truppen der Heldenrasse aus; Aussehen der Gebäude je Rasse
- [ ] Spezialfähigkeit als Knopf in der Strategie-Leiste (mit Abklingzeit)
- [ ] Balance-Simulation: jede Rassen-Armee gewinnt 40–60 % gegen jede andere

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 20 – Handy-Auswahl
*Entscheidung (Julian): „Antippen sammelt“.*

### HA1 Truppen per Antippen sammeln
Als Handy-Spieler will ich herausgezoomt mehrere Truppen leicht auswählen, damit ich sie zusammen schicken kann.
- [ ] Eigene Einheit antippen fügt sie zur Auswahl hinzu (nochmal antippen entfernt sie)
- [ ] Doppeltipp auf eine Einheit wählt alle sichtbaren desselben Typs
- [ ] Boden/Gegner antippen = Befehl an alle Ausgewählten; Knopf „✕“ leert die Auswahl
- [ ] Zahl der Ausgewählten steht am Knopf

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 21 – Angriffs-Warnung
*Freigegeben von Julian am 2026-12-18 („Jo“). Anlass: Beim Bauen merkt man nicht, dass und wo man angegriffen wird.*

### AW1 Angriffs-Warnung
Als Spieler will ich merken, wenn meine Basis oder meine Arbeiter angegriffen werden, damit ich schnell reagieren kann.
- [ ] Warnton und roter Rand am Bildschirm, wenn Gegner Gebäude oder Arbeiter treffen
- [ ] Knopf „⚔ Zum Angriff“ springt mit der Kamera hin
- [ ] Antippen schickt Helden und Armee zum Angreifer
- [ ] Angegriffene Arbeiter fliehen zum Haupthaus und arbeiten danach weiter

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 22 – Proportionen
*Freigegeben von Julian am 2026-12-18 („Ja, bau die LoL-Proportionen mit Schalter“). Anlass: jetzt Warcraft-3-Proportionen (große Figuren, kleine Gebäude, nahe Kamera).*

### PR1 LoL-Proportionen mit Schalter
Als Spieler will ich zwischen Warcraft-3- und LoL-Proportionen wechseln, damit ich vergleichen kann, was sich auf dem Handy besser anfühlt.
- [ ] Zahnrad-Menü: Knopf „Proportionen: WC3 / LoL“, wird gespeichert
- [ ] LoL: Figuren kleiner (×0,7), mehr Umgebung im Bild (13 statt 10 Felder), Gebäude wirken dadurch größer
- [ ] LoL: feinere 3D-Auflösung, damit kleine Figuren lesbar bleiben; Lebensbalken und Markierungen passen sich an
- [ ] Bildrate im Test-Browser bleibt ≥ 55 FPS

Status: getestet (OK von Julian am 2026-12-18: „Fürs Handy ist WC3 schon besser. Aber ja, beide sind super“)

*Entscheidung (Julian): WC3 bleibt Standard, der Schalter bleibt.*

## Epic 23 – Truhe und Ausrüstung
*Wunsch (Julian, 2026-12-18): Truhe wie in Minecraft, Kettenhemden ablegen, Ausrüstung auswählen. Antwort auf „Plätze wie WoW / 6 Plätze wie LoL / nur Truhe“: „Alles“. Von mir zusammengeführt: feste Plätze wie WoW, jedes Teil wirkt nur einmal (wie LoL), Truhe zum Ablegen, Sets zum Wechseln.*

### TR1 Ausrüstungsplätze
Als Spieler will ich feste Plätze für meine Ausrüstung, damit ich auswähle, was ich trage.
- [ ] Plätze: Waffe, Rüstung, Schuhe, Schmuck – nur angelegte Teile wirken (heute wirkt alles im Inventar, auch doppelt)
- [ ] Rucksack mit 6 Plätzen für Tränke und Ersatzteile; Teil antippen = anlegen/tauschen
- [ ] Fenster „Ausrüstung“ (Knopf „Held“) zeigt die Plätze und die Werte

Status: OK (automatisch) (gebaut, wartet auf Test)

### TR2 Truhe
Als Spieler will ich eine Truhe im Lager, damit ich Sachen ablegen und später holen kann.
- [ ] Truhe im Lager (und in der Basis baubar), 24 Plätze, gemeinsam für beide Helden
- [ ] In der Nähe der Truhe: Fenster mit Rucksack ↔ Truhe, antippen verschiebt
- [ ] Inhalt wird gespeichert

Status: OK (automatisch) (gebaut, wartet auf Test)

### TR3 Ausrüstungs-Sets
Als Spieler will ich bis zu 3 Sets speichern, damit ich schnell zwischen Ausrüstungen wechsle.
- [ ] An der Truhe: „Set 1–3 speichern“ und „anlegen“ (holt die Teile aus Rucksack/Truhe)

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 24 – Schlacht: eine Stadt angreifen (LoL-Gefühl in der Welt)
*Wunsch (Julian, 2026-12-18): mehr LoL-Gefühl – Vasallen-Wellen, Zielen, Gegner-Helden, Rückruf; eine Schlacht = eine andere Stadt angreifen. Korrekturen: keine eigene Karte und kein Portal („Portal wäre für Raids cool“); Level, Talente und Ausrüstung bleiben (nichts fängt bei 0 an).*
*Daraus: Die Schlacht findet in der großen Welt statt. Greift man eine Stadt an, laufen von beiden Seiten Vasallen-Wellen. Der „Remix“ entsteht von selbst: Jede Stadt liegt anders, das Gelände dazwischen formt die Wege.*
*Vorschlag von mir (bitte bestätigen): Die eigenen Wellen starten an einem Kriegslager, das man in der Nähe der Zielstadt aufstellt – sonst wären sie bei der großen Karte minutenlang unterwegs.*

### ZF1 Fähigkeiten zielen
Als Spieler will ich Q/W/E mit dem Daumen zielen, damit Kämpfe Können brauchen.
- [ ] Knopf ziehen = Richtung zeigen, loslassen = auslösen; kurz tippen = wie bisher automatisch aufs nächste Ziel
- [ ] Geschosse fliegen gerade und treffen nur, was im Weg ist (man kann ausweichen)
- [ ] PC: Maus zeigt die Richtung

Status: OK (automatisch) (gebaut, wartet auf Test)

### LM1 Städte zum Angreifen
Als Spieler will ich feindliche Städte in der Welt, damit ich ein Ziel für Schlachten habe.
- [ ] Ork-Festung wird zur Stadt; dazu je eine Stadt in Wald, Sumpf und Gebirge (Stufe passend zum Gebiet)
- [ ] Jede Stadt: Haupthaus, Mauer-Türme auf 3 Zugängen, Kaserne
- [ ] Stadt antippen zeigt Stufe und Knopf „Angreifen“

Status: OK (automatisch) (gebaut, wartet auf Test)

### LM2 Kriegslager und Vasallen-Wellen
Als Spieler will ich, dass bei einem Angriff von beiden Seiten Vasallen kommen, damit die Schlacht einen Rhythmus hat wie in LoL.
- [ ] „Angreifen“: Arbeiter stellt ein Kriegslager in der Nähe auf; ab dann startet alle 30 s eine Welle je Seite  *(seit NT4 ersetzt: Krieg erklären, Wellen aus der eigenen Kaserne)*
- [ ] Die Wellen laufen auf 3 Wegen (links, Mitte, rechts), die sich aus dem Gelände ergeben, und kämpfen, wo sie sich treffen
- [ ] Türme schießen zuerst auf Vasallen, auf Helden nur, wenn diese einen Helden angreifen
- [ ] Gold nur für den letzten Schlag; Erfahrung für alles in der Nähe

Status: OK (automatisch) (gebaut, wartet auf Test)

### LM3 Gegner-Helden
Als Spieler will ich gegnerische Helden, die ihre Stadt verteidigen, damit ich gegen ebenbürtige Gegner kämpfe.
- [ ] Jede Stadt hat 2 Helden mit Q/W/E; ihr Level richtet sich nach deinen Helden
- [ ] Bot-Verhalten: Weg halten, Vasallen schlagen, angreifen wenn stark, fliehen bei wenig Leben, Rückruf
- [ ] Gefallene Helden kommen nach einer Wartezeit zurück, solange die Stadt steht

Status: OK (automatisch) (gebaut, wartet auf Test)

### LM4 Rückruf
Als Spieler will ich mich zurückrufen, damit ich heilen und einkaufen kann.
- [ ] Knopf „Rückruf“: 4 s stillhalten, dann am Kriegslager (sonst im Lager); ein Treffer bricht ab
- [ ] Am Kriegslager: schnelles Heilen und ein Händler

Status: OK (automatisch) (gebaut, wartet auf Test)

### LM5 Sieg und Folgen
Als Spieler will ich, dass ein Sieg die Welt verändert, damit sich die Schlacht lohnt.
- [ ] Haupthaus der Stadt zerstört = Sieg: Gold und ein Gegenstand in die Truhe; Ergebnis mit Dauer, Kills, Gold
- [ ] Verlieren = Kriegslager zerstört; Erfahrung und Gold bleiben trotzdem
- [ ] Eroberte Stadt bleibt zerstört und baut sich nach langer Zeit neu auf (für die nächste Schlacht)

Status: OK (automatisch) (gebaut, wartet auf Test)

## Epic 25 – Fehler aus Julians Test (v0.61)

### FX1 Tippen und Bildgröße
Als Spieler will ich, dass der Held auf dem Handy dorthin läuft, wo ich tippe, und das Bild nicht verzerrt ist, damit sich die Steuerung verlässlich anfühlt.
- [ ] Held-Ansicht: Tippen aufs Haupthaus, ein Gebäude oder ein Vorkommen lässt den Helden laufen (Gebäude wählt man herausgezoomt)
- [ ] Ist ein Gebäude-Fenster offen, schließt der nächste Tipp es **und** der Held läuft
- [ ] Truhe öffnet nur, wenn der Held davor steht; weiter weg läuft er normal (kein automatisches Hinlaufen mehr)
- [ ] Bildgröße folgt der echten Fenstergröße (auch wenn die Adressleiste ein- und ausfährt): Bild nicht gestaucht, Tipp trifft
- [ ] Ausrüstungs-Beschriftungen passen in die Plätze; „Rückruf“ überdeckt die Versionsnummer nicht

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX2 Elfen-Gebäude nicht platt
Als Spieler mit Elfen will ich Haupthaus und Kaserne als echte Häuser sehen, damit das Lager nicht gestaucht wirkt.
- [ ] Elfen-Dach (Sechseck) ist nicht breiter als das Haus, die weißen Wände sind sichtbar
- [ ] Elfen-Dach in Türkis statt Grasgrün (hob sich nicht vom Boden ab)

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX3 Arbeiter-Befehle auch in der Held-Ansicht
Julian am 2026-12-19: „In Warcraft 3 muss man die Arbeiter zum Holz schicken … dass ich die einmal dahin schicke.“ ~~Gemessen: Seit FX1 kommen in der Held-Ansicht Befehle nicht an.~~ **Korrektur:** Das war ein Messfehler (die Kamera folgt dem Helden, die Mine lag außerhalb des Bildes). Echter Ablauf gemessen (v0.66): Arbeiter antippen → Mine bzw. Wald antippen → Arbeiter sammeln, auch in der Held-Ansicht. Es war nichts zu bauen.
Als Spieler will ich gewählte Arbeiter auch herangezoomt zu Wald, Mine, Steinbruch oder Baustelle schicken, damit sie danach von selbst pendeln.
- [ ] Arbeiter gewählt + Wald/Mine/Steinbruch/Eisenader/Baustelle antippen: Arbeiter gehen hin und pendeln zum Haupthaus, bis es leer ist (Wald: nächster Baum)
- [ ] Kein Arbeiter gewählt: Tippen lässt wie bisher den Helden laufen (FX1 bleibt)
- [ ] Kein automatisches Sammeln: freie Arbeiter warten auf einen Befehl (wie Warcraft 3)

Status: OK (automatisch) (nichts zu bauen, wartet auf Test)

### FX4 Ruhiges Startgebiet
Julian am 2026-12-19: Die Gegner spawnen sehr nah; im eigenen Gebiet sollen quasi keine Gegner sein, höchstens wilde Tiere wie in WoW. Gemessen: Ein Ork steht 9 Kacheln vom Haupthaus, die ersten Wölfe ab 19 Kacheln.
Als Spieler will ich rund um mein Haupthaus Platz haben, damit ich in Ruhe aufbauen kann.
- [ ] Im Umkreis um das Haupthaus stehen keine Orks oder Ork-Lager, auch nicht nach dem Wiederauftauchen
- [ ] Wilde Tiere (Wölfe) erst weiter weg
- [ ] Angriffe auf die Basis (Alarm) bleiben, kommen aber von außen

*Entscheidungen beim Bauen (v0.66):* Ganzes Waldgebiet ohne Orks und Trolle (Julian: „Vorschlag passt“). 24 Kacheln ums Lager frei, danach nur Wölfe; ab 40 Kacheln Goblins, weil Kapitel 1 ihre Bögen braucht. Der feste Ork neben dem Lager ist weg. Die Ork-Stadt Grünzahn ist in den Sumpf umgezogen (Julian: „Guter Vorschlag“, v0.67), Stufe 5–8. Grukk erscheint weiter erst mit seiner Quest am Waldrand (Kapitel-1-Boss).

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX5 Gebäude herangezoomt antippen
Julian am 2026-12-19: „Herangezoomt tippen wär cool“ (Haupthaus wählen, um Arbeiter zu bauen).
Als Spieler will ich in der Held-Ansicht Gebäude und Vorkommen antippen, damit ich zum Bauen nicht herauszoomen muss.
- [ ] Haupthaus, Kaserne usw. antippen öffnet ihr Menü (Arbeiter bauen, Ausbau …), der Held bleibt stehen
- [ ] Mine/Steinbruch antippen zeigt, wie viel übrig ist
- [ ] Tipp auf freien Boden: Auswahl schließt und der Held läuft hin (wie bisher)

*Entscheidung:* Das nimmt einen Teil von FX1 zurück (dort war Antippen von Gebäuden herangezoomt abgeschaltet, damit Laufen genauer wird). Wer direkt neben ein Gebäude laufen will, tippt knapp daneben.

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX7 Steinbruch erreichbar und erkennbar
Julian am 2026-12-19: „Steinbruch funktioniert nicht“. Gemessen (v0.68): Der Steinbruch lag 16 Kacheln vom Haupthaus hinter Wasser und sah aus wie die Felsen daneben. Herangezoomt passen Arbeiter und Steinbruch nicht gleichzeitig ins Bild, und ein Tipp auf den Boden schickt dann die Arbeiter statt den Helden – so kam man nicht hin. Herausgezoomt ging es (+10 Stein in 30 s).
Als Spieler will ich Arbeiter vom Vorkommen aus losschicken und es sofort erkennen, damit Stein und Gold auch herangezoomt einfach gehen.
- [ ] Goldmine/Steinbruch/Eisenader antippen → Knopf „Arbeiter schicken“ (zuerst ein freier, sonst der nächste), mehrfach drückbar; zeigt, wie viele dort arbeiten
- [ ] Name über jedem Vorkommen (wie „Truhe“)
- [ ] Erster Steinbruch nah beim Lager (wie die Goldmine), alter Spielstand behält ihn

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX8 Antippen wählt nur eine Einheit
Julian am 2026-12-19: „Was wirklich verwirrend ist, ist dass man mehrere Bauern beim nacheinander Antippen auswählt.“
Als Spieler will ich mit einem Tipp genau eine Einheit wählen, damit ich nicht aus Versehen mehrere schicke.
- [ ] Einheit antippen wählt nur diese (vorherige Auswahl fällt weg); dieselbe nochmal antippen = abwählen
- [ ] Doppeltipp wählt alle sichtbaren gleichen Typs (bleibt); Knöpfe „Arbeiter“/„Armee“ und PC-Rahmen bleiben

*Entscheidung:* Ersetzt das Sammeln aus HA1 (Antippen = dazu/weg).

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX9 A-Klick (Angriffsbefehl) zum Kiten
Julian am 2026-12-19: „Wir müssen A-Clicking einführen. Damit man kiten kann. Also unten links ist der A-Clicking-Button.“
Als Spieler will ich mit „A“ und einem Tipp angreifen, ohne den Gegner genau zu treffen, damit ich zwischen Schlagen und Laufen schnell wechseln kann (kiten).
- [ ] Runder Knopf „A“ unten links (über der Ausrüstung); PC: Taste A, Esc bricht ab
- [ ] A, dann Tipp nahe an einem Gegner → der nächste Gegner am Tipp wird angegriffen
- [ ] A, dann Tipp auf freien Boden → hinlaufen und unterwegs jeden Gegner in Reichweite angreifen, danach weiterlaufen
- [ ] Gilt für den Helden und gewählte Truppen; ein normaler Tipp (laufen) beendet den Angriffsbefehl sofort

*Entscheidungen:* Fang-Radius am Tipp 44 Welt-Pixel (ca. 3 Kacheln), Suchradius unterwegs 56 bzw. Reichweite + 8. A ist nach einem Tipp wieder aus (wie LoL). Platz: über der Ausrüstungsleiste, weil die Ecke selbst belegt ist (Ausrüstung, Held/Talente/Log, Rucksack).

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX10 Ork-Angriffe kommen wirklich
Als Spieler will ich, dass nach „Die Orks greifen an!“ auch Orks kommen, damit die Angriffe nicht verwirren.
- [x] Fehler behoben: Die Welle zählte die Gegner-Helden der Städte (Schlacht-Modus) als wartende Orks mit. Darum wurden keine Orks ausgebildet, und die erste Welle bestand aus Helden, die nie losliefen.
- [x] Meldung beim Losziehen: „Die Orks ziehen los!“ mit Anzahl und ungefährer Ankunftszeit (der Weg von der Festung im Osten dauert gut 3 min)
- [x] Zweite Meldung mit Warnton, wenn die Orks an der Basis ankommen: „Die Orks sind da!“

Bau-Entscheidungen v0.77:
- Gemessen im Zeitraffer-Test: Vorher wurde in den ersten 2 min kein einziger Ork ausgebildet, weil 8 Städte-Helden als „wartend“ zählten (Grenze 6). Jetzt: 6 Orks, Abmarsch nach 120 s, Ankunft an der Basis nach rund 95 s Weg.
- Angreifer tragen jetzt eine eigene Markierung; nur sie zählen und ziehen los.
- Ankunftszeit = Luftlinie plus 5 % (Abgleich mit dem Test). „Die Orks sind da!“ kommt, sobald ein Ork 25 Kacheln vor einem eigenen Gebäude steht.
- Ist das Haupthaus zerstört, laufen die Orks zum nächsten stehenden Gebäude (vorher zur Ruine).
Status: OK (automatisch) (gebaut, wartet auf Test)

### FX11 Ruhe neben eigenen Gebäuden
Als Spieler will ich, dass neben meinen Gebäuden keine Monster mehr erscheinen, damit ich Rohstoffe wie die Eisenader in Ruhe anschließen kann.
- [x] Wilde Monster, deren Lager höchstens 12 Kacheln neben einem eigenen Gebäude liegt, kommen dort nicht wieder: die ganze Gruppe zieht an einen freien Platz im selben Gebiet (Julian: „Die können sich aber auch wegbewegen, das fände ich in Ordnung.“)
- [x] Baustellen zählen mit. Begründung: Julian hat zu wenig Zeit, erst ein Haupthaus oder Lager fertig zu bauen; so reicht Baustelle hinsetzen und die Wölfe einmal besiegen.
- [x] Auch nach dem Neuladen stehen solche Gruppen nicht wieder an der alten Stelle
- [x] Weiter weg kommen Monster wie bisher nach 30 s wieder (zum Leveln)

Bau-Entscheidungen v0.78:
- Gemessen im Test: An der Eisenader (Kachel 75,74) standen 10 Wölfe aus 4 Gruppen. Nach Baustelle + Besiegen: 0 Wölfe in 12 Kacheln, die Gruppen tauchten 18–69 Kacheln entfernt wieder auf.
- Quest-Gegner (Boss, Hexe) und Ork-Festung sind ausgenommen, weil sie für Geschichte und Angriffe gebraucht werden.

Status: OK (automatisch) (gebaut, wartet auf Test)

### FX12 Arbeiter merken sich ihre Arbeit
Julian am 2026-12-19: „Meine Arbeiter merken sich nicht, wo sie hingegangen sind. Das wäre cool, wenn sich das auch speichern würde.“
Als Spieler will ich, dass meine Arbeiter nach dem Neuladen weiterarbeiten, damit ich sie nicht jedes Mal neu losschicken muss.
- [x] Gespeichert wird je Arbeiter: Sammeln an einem Vorkommen (Gold, Stein, Eisen), Holzfällen an einem Baum, Bauen an einer Baustelle
- [x] Was ein Arbeiter gerade trägt, bleibt erhalten und wird zuerst abgeliefert
- [x] Ist das Vorkommen inzwischen leer, der Baum gefällt oder der Bau fertig, wird der Arbeiter frei bzw. sucht den nächsten Baum (wie bisher)

*Bau-Entscheidung v0.85:* Wer gerade arbeitet (4 s Hacken), fängt nach dem Laden mit dem Hinlaufen neu an – die angefangenen Sekunden gehen verloren, das ist kaum zu merken. Soldaten und Schützen merken sich weiterhin nur ihren Platz.

Status: OK (automatisch) (v0.85, wartet auf Julians Test TP36)

## Epic 26 – Neue Grafik (mindestens Counter-Strike 1.6)
Julian am 2026-12-18: „Den look geiler machen“, dann: „Ich will keinen pixellook. Ich will mindestens counter strike“. Entschieden von Julian: Niveau **CS 1.6**, Vorbild Warcraft 3; **Mischung**: Figuren und Gebäude als kostenlose CC0-Modelle, Welt per Code; **Größe egal** (1-MB-Grenze fällt); **three.js erlaubt** (MIT, eine Datei, kein Build-Schritt).
Recherche (gemessen): Quaternius-Pakete, Lizenz CC0, als Kopie auf GitHub erreichbar (chibifire-stages/quaternius-stage, Format .usda; J-Ponzo/gltf-universal-animation-library, Format glTF). Die .usda-Dateien muss ich einmalig in .glb umwandeln (Werkzeug: Blender als Python-Paket „bpy“).
Reihenfolge: NG1 → NG2 → NG3 → NG4 → NG5 → NG6.

### NG1 Umstieg auf three.js
Als Spieler will ich ein scharfes Bild mit echtem Licht und Schatten, damit das Spiel nicht mehr nach Pixel-Grafik aussieht.
- [x] Volle Bildschirm-Auflösung statt 320 Pixel hochskaliert (kein Pixel-Look)
- [x] Sonne mit echten Schatten (Figuren, Bäume, Häuser werfen Schatten), weiches Licht, freie Farben statt 16er-Palette
- [x] Alles Bisherige läuft weiter: Kamera, Zoom, Tippen, Minikarte, Schlacht; ohne WebGL weiter die 2D-Ansicht
- [x] Übergang: bisherige Code-Modelle werden zuerst unverändert in three.js gezeigt, dann Schritt für Schritt ersetzt (NG3/NG4)
- [x] Handy: mindestens 30 FPS, Ziel 60 (gemessen)
- [x] Wird es ruckelig, senkt das Spiel selbst die Auflösung, dann die Schattenqualität

Status: getestet (Julian: „Test sieht super aus“, 2026-12-18)

### NG2 Welt per Code mit Texturen
Als Spieler will ich eine Welt mit scharfen Oberflächen, damit sie wie ein echtes 3D-Spiel aussieht.
- [ ] Texturen per Code erzeugt: Gras, Erde, Fels, Sand, Schnee, Holz, Stein (scharf, Stil CS 1.6)
- [ ] Weiche Übergänge zwischen Gelände-Arten, Hügel statt Stufen wo es passt
- [ ] Wasser mit Wellen, Spiegelung des Himmels und Schaum am Ufer; Himmel mit Farbverlauf und Dunst in der Ferne
- [ ] Bäume, Felsen, Gras detaillierter, wiegen sich im Wind

Status: OK (automatisch) (gebaut, wartet auf Test)

### NG3 Figuren als CC0-Modelle mit Animation
Als Spieler will ich wuchtige Figuren wie in Warcraft 3 mit Lauf-, Angriffs- und Sterbe-Animation, damit Kämpfe und mein Held nach Warcraft 3 aussehen.
- [x] Wuchtige Figuren (großer Kopf, dicke Hände, Füße, Schultern) aus Quaternius „Ultimate Animated Character“ (CC0)
- [x] Helden je Rasse und Klasse; Soldat, Schütze, Arbeiter, Händler, Hauptmann, Späher, Ilsa, Hexe; Orks, Goblins, Trolle, Ghule als Modelle
- [x] Wölfe, Spinnen, Golems und Kanone bleiben vorerst Code-Figuren (Stufe B: passende CC0-Tiermodelle suchen)
- [x] Animationen: Stehen, Laufen, Schwerthieb, Zaubern/Schießen, Sterben; Arbeiter hacken mit der Axt. Quelle: „Universal Animation Library“ (CC0), auf die Figuren übertragen
- [x] Waffe in der Hand je Klasse und Art; Teamfarbe auf der Kleidung; Treffer = kurz weiß, Frost = blau
- [x] Helden: leuchtender Kreis in Teamfarbe unter den Füßen und ein Umhang in Teamfarbe, der beim Laufen weht
- [x] Sichtbare Ausrüstung: Schulterplatten (Rüstung), Helm (Kopf „Helm“: Zwerg mit Wikinger-Helm, Mensch-Jäger als Soldat mit Helm; Elf/Ork haben kein Helm-Modell), leuchtende Waffe (Krieger: goldenes Schwert)
- [x] Herausgezoomt, ohne WebGL und solange ein Modell lädt: bisherige Figuren
- [ ] Handy weiter mindestens 30 FPS (gemessen) – nur im Emulator gemessen, echtes Handy fehlt noch
- [x] Quelle und Lizenz in CREDITS.md

Bau-Entscheidungen (v0.73):
- Die USD-Dateien hatten keine Animationen. Deshalb kommen die Bewegungen aus der „Universal Animation Library“ (CC0) und werden per eigenem Skript übertragen. Alle 15 Figuren haben dasselbe Skelett, darum genügt eine Datei für alle (47 KB gzip).
- Je Figur 1 Zeichenaufruf (Teile beim Laden zusammengefasst). Gemessen: 0,56 ms JavaScript je Bild bei 37 Figuren.
- Die Haut war in den Modellen fast schwarz. Sie wird je Rasse neu gefärbt. Teamfarbe nur auf Kleidung (nicht bei Gegnern).
- Troll/Bergtroll = Zombie-Modell und Ork = Goblin-Modell (größer) sind Notlösungen, bis passende CC0-Modelle da sind.

Nachbesserung v0.74 (Julian: „wirkt relativ geraten“ → Vergleich mit Vorbild Jaina/Arthas aus seinen Bildern):
- Kopf auf 62 %, Beine 32 % länger, Stiefel statt nackter Füße, Schultern breiter; Füße hängen jetzt am Unterschenkel (wachsen mit).
- Umhang bis fast zum Boden, unten breiter, Goldrand, in Teamfarbe; Leuchtkreis als gefüllte Scheibe wie WC3.
- Waffen und Stab rund 30 % größer (WC3 übertreibt Waffen).
- Grenze: Die Quaternius-Grundfigur bleibt rundlich (kurzer Rumpf, Kinder-Proportionen). Ganz WC3 geht nur mit einer anderen Grundfigur.

Status: OK (automatisch) (gebaut, wartet auf Test)

### NG3b Eigene Figuren per Code (WC3-Polycount)
Als Spieler will ich Figuren mit Warcraft-3-Proportionen und -Detailgrad, damit mein Held und die Truppen nicht mehr nach Baukasten aussehen.
- [x] Figuren-Generator per Code: 1.000–3.000 Dreiecke je Figur (wie die WC3-Modelle von Hive, gemessen 2.600–3.300), ohne fremde Modelle
- [x] WC3-Proportionen: kleiner Kopf, breite Brust, große Schulterplatten, große Fäuste und Stiefel, lange Beine
- [x] Gemalt wirkende Schattierung per Code (oben hell, unten dunkel, Goldkanten, Metallglanz), weich schattiert
- [x] Typen: Ritter (Mensch-Krieger, Soldat, Hauptmann), Magier (Mensch-Magier, Hexe), Waldläufer (Jäger, Schütze, Späher, Ilsa), Zwerg, Elf, Ork (Ork-Held, Orks, Häuptling), Arbeiter/Händler, Goblin, Ghul/Troll
- [x] Gleiches Skelett wie bisher: alle Animationen (Stehen, Laufen, Angriff, Zauber, Sterben) laufen weiter; Waffe, Umhang, Leuchtscheibe bleiben
- [x] Teamfarbe auf Wappenrock, Umhang, Robe; Haut je Rasse
- [x] Quaternius-Figuren fallen weg (Waffen bleiben vorerst)

Bau-Entscheidungen v0.75:
- Neue Datei `figgen.js`: baut jede Figur aus Röhren, Kugeln und Kegeln (gemessen 1.376–2.444 Dreiecke, 1–10 ms je Typ, nur einmal je Typ). Begründung: ganz eigene Figuren, keine fremden Modelle.
- Skelett: gleiche Knochen-Namen und Ruhe-Drehungen wie vorher (Quaternius, CC0), aber eigene Längen. Begründung: die 9 Animationen laufen ohne neues Übertragen weiter; nur die Hüft-Verschiebung wird auf die neue Hüfthöhe umgerechnet.
- 13 Typen: Ritter, Hauptmann (Gold), Magier, Hexe, Waldläufer, Zwerg, Ork, Ork-Häuptling, Goblin, Arbeiter, Händler, Ghul, Troll. Elf = Waldläufer/Ritter/Magier mit Elfen-Haut und -Ohren.
- Held: Klasse wählt den Typ, Rasse Haut und Proportionen, Kopf-Wahl (Helm, Haare, Kapuze, Grukk) und Bart werden gebaut.
- Schattierung: Farbe je Ecke, oben heller, unten dunkler, Metall mit Glanzkante, leichte Pinsel-Unruhe; danach weiche Normalen (Kanten über 70° bleiben hart).
- Die Größen-Werte sy/wide der Rassen gelten nur noch für die einfachen Figuren (gl.js). Begründung: Die Code-Figuren bringen ihre Proportionen selbst mit, sonst wären Zwerge doppelt gestaucht.
- Entfernt: 15 Quaternius-Figuren und die Schulterplatten-Datei (fig/ von 5,4 MB auf rund 0,2 MB). Waffen und Animationen bleiben.
- Nicht gebaut, Vorschlag für später: Volks-Truppen aus races.js (Ritter, Priester, Axtkämpfer, Elfen-, Ork-Truppen) zeigen weiter die einfachen Figuren, denn sie stehen nicht in der Story. Die angelegte Rüstung zeigt keine eigenen Schulterplatten mehr; Ritter haben sie immer.

Status: getestet (Julian, v0.77: „eigene Figuren sieht auch gut aus“)

### NG3c Schatten kommen zurück
Als Spieler will ich die Sonnen-Schatten auch auf dem Handy sehen, damit die Welt Tiefe hat.
- [x] Ursache behoben: Die Auto-Qualität schaltete Schatten unter 30 FPS ab und merkte sich das für immer. Sie senkt jetzt nur noch Auflösung und Schatten-Weichheit, schaltet Schatten nie mehr ab.
- [x] Einmalig zurücksetzen: Wer die alte gemerkte Einstellung „Schatten aus“ hat, bekommt sie wieder an
- [x] Zahnrad-Menü: „Schatten: an/aus“ zum selbst Umschalten (wird gemerkt)

Bau-Entscheidungen v0.76:
- Ursache gemessen: Im Test-Browser fiel die Bildrate in 5 s unter 30, dann schaltete die Automatik die Schatten ab und merkte sich das. Auf dem Handy ist das sehr wahrscheinlich genauso passiert.
- Jetzt: Automatik senkt Auflösung, dann Weichheit, dann Auflösung unter 1x; Schatten nur noch per Menü. Begründung: Du entscheidest, ob dir Schatten oder Bildrate wichtiger sind.

Status: getestet (Julian, v0.76: „sieht super aus, funktioniert voll gut“)

### NG7 Bäume wie Warcraft 3 (per Code)
Als Spieler will ich Bäume im Stil der Lordaeron-Wälder, damit der Wald nicht mehr nach Kegel-Stapel aussieht.
- [x] Eigener Baum-Generator per Code, Vorbild nur Stil und Polycount (Hive-Baum gemessen 646 Dreiecke), keine fremden Modelle
- [x] Tanne mit hängenden, gezackten Zweig-Etagen (2 Varianten), Laubbaum mit runder Krone, toter Baum mit krummen Ästen; je ca. 150–450 Dreiecke
- [x] Gemalt wirkende Farben: Spitzen hell, innen und unten dunkel; je Baum leicht andere Größe, Drehung, Neigung und Farbe
- [x] Bäume wiegen sich im Wind und werfen Schatten
- [x] Schnell genug: jede Baumart nur einmal im Speicher (Instancing); herausgezoomt bleiben die einfachen Bäume
- [x] Gefällte Bäume verschwinden weiter richtig

Bau-Entscheidungen v0.76:
- Neue Datei `tree3.js`. Gemessen: Tanne 278 und 334 Dreiecke, Laubbaum 350, toter Baum 146.
- Ein großer Baum je Wald-Kachel statt zwei kleiner. Begründung: halb so viele Dreiecke, und WC3-Wälder sind auch so gebaut.
- Mischung: 44 % Tanne A, 44 % Tanne B, 12 % Laubbaum (nach Zufall je Kachel).
- Instancing in Blöcken von 8×8 Kacheln. Begründung: Ein Block je Kartenstück (24×24) zeichnete rund 1.100 Bäume, sichtbar waren rund 150; kleinere Blöcke lassen Unsichtbares weg.
- Gemessen am Waldrand, Standard-Zoom, ohne Grafikkarte: vorher 186.000 Dreiecke, 39 Zeichenaufrufe, 5,0 FPS; jetzt 516.000 Dreiecke, 145 Aufrufe, 6,0 FPS (die Bildrate hängt dort an der CPU, nicht an den Dreiecken).
- Herausgezoomt bleiben die einfachen Kegel-Bäume.

Status: getestet (Julian, v0.76: „sieht super aus, funktioniert voll gut“)

### CT1 Code-Texturen im WC3-Stil (Prüfstück: Krieger und Haupthaus)
*Wunsch (Julian, 2026-12-19): Texturen der geschickten Hive-Modelle „remixen“. Entscheidung: Deren Pixel bleiben tabu (Blizzard-Ableitung, ungeklärte Rechte, Regel „nur Stilvorbild“). Stattdessen gemessene Stil-Regeln nachgebaut: eine 256er-Textur je Figur, sehr dunkle Grundtöne mit harten Lichtkanten (Helligkeit 5 %/50 %/95 %: 0–1 / 27–70 / 149–255), Licht und Schatten fest eingemalt, 5–6 Töne. Julian: „Bau Gebäude und Krieger mal mit Code-Texturen.“*
Als Spieler will ich Krieger und Haupthaus mit gemalten Fugen, Kanten und Materialien sehen, damit sie nach Warcraft 3 aussehen statt nach glattem Plastik.
- [x] Krieger (Ritter, Hauptmann, Zwerg): Plattenrüstung mit Segment-Kanten, Kratzern und Nieten; Kettenhemd mit Ringen; Leder mit Naht; Stoff mit Webung und Falten
- [x] Haupthaus: unten Quader mit schwarzen Fugen und hellen Oberkanten, darüber Fachwerk (dunkle Balken, Putz), Dach mit Schindeln; gemalter Schatten am Boden
- [x] Alles per Code erzeugt (tex3.js), kein Bild aus dem Internet, keine Datei von Hive
- [x] Menü „Code-Texturen: an/aus“ zum Vergleichen (lädt die Seite neu)

*Bau-Entscheidungen v0.83:* Die Material-Art je Ecke ergibt sich aus der Grundfarbe (Metall, Dunkel = Kettenhemd, Lederfarben, Teamfarbe = Stoff, Haut), damit kein Bauteil umgebaut werden musste. Das Muster liegt in der Ruhe-Pose-Lage und wandert so mit dem Körper mit. Andere Figuren und Gebäude bleiben vorerst wie bisher – erst Julians Urteil zum Prüfstück. Vergleichsbild: Julian bekommt es im Chat.

Status: OK (automatisch) (v0.83, wartet auf Julians Test TP34)

### CT2 Code-Texturen für alles
Julian am 2026-12-21: „Die Texturen sollen besser werden.“
Als Spieler will ich, dass alle Figuren, Gebäude und der Boden gemalt aussehen wie in Warcraft 3 / LoL, damit die Welt aus einem Guss ist.
- [x] Alle Figuren-Typen (Ork, Troll, Goblin, Ghul, Magier, Hexe, Waldläufer, Arbeiter, Händler …): Haut, Leder, Stoff/Robe, Fell, Knochen mit großen gemalten Formen; gemaltes Licht von oben und helle Umrisskante
- [x] Alle Gebäude: Kaserne, Turm, Schmiede, Bauernhof (Acker, Scheune, Strohdach), Baustelle; Ork-Halle, Kriegslager und Wachtürme mit Palisade, Felldach und Knochen-Stacheln; Putz am Fachwerk cremefarben
- [x] Boden: gemalte Gras-, Wald-, Sumpf-, Fels- und Ödland-Flächen mit Büscheln und Steinen, Wege mit dunkler Kante; Bäume mit Laubbüscheln und Rinde
- [x] Doppelte Muster-Auflösung (256 statt 128); Schalter „Code-Texturen“ im Menü zeigt weiter den alten Look
- [x] Alles per Code, keine Bilddateien, nichts Fremdes

*Bau-Entscheidungen v0.89 (von einem zweiten Agenten gebaut, von mir an Bildern geprüft und zusammengeführt):*
- Gemessen: Texturen erzeugen dauert beim Start 461 ms statt 75 ms (Testbrowser), also ca. +0,4 s; auf schwachen Handys geschätzt +1 s oder mehr.
- Mit ausgeschaltetem Schalter weichen unter 1 % der Pixel vom alten Stand ab.
- Nicht gemacht: Waffen, Stab und Umhang ohne Muster; Elfen- und Zwergen-Gebäude nicht eigens angesehen; Schindeln am Haupthaus wirken von oben leicht wie Stufen; Flimmern nur an Standbildern geprüft, nicht in Bewegung.

Status: OK (automatisch) (v0.89, wartet auf Julians Test TP39)

### NG4 Gebäude als CC0-Modelle
Als Spieler will ich richtige Gebäude, damit Basis und Städte wie in einem Strategiespiel aussehen.
- [ ] Haupthaus (3 Stufen), Bauernhof, Kaserne, Turm, Schmiede, Lager, Truhe aus „Ultimate Fantasy RTS“ / „Medieval Village“ (CC0)
- [ ] Feindliche Städte und Ork-Festung mit eigenen Modellen; Baustelle und Ruine sichtbar
- [ ] Quelle und Lizenz in CREDITS.md

Status: offen

### NG5 Kampf-Effekte
Als Spieler will ich sehen und spüren, wenn etwas trifft, damit Kämpfe Wucht haben.
- [ ] Funken und Aufblitzen bei Treffern, Staub beim Laufen und Sturm-Angriff
- [ ] Fähigkeiten leuchten (Licht, Ringe, Partikel); harte Treffer: kurzes Bildschirmwackeln
- [ ] Schadenszahlen hüpfen hoch und werden kleiner

Status: offen

### NG6 Lebendige Welt
Als Spieler will ich, dass sich die Welt bewegt, damit sie lebendig wirkt.
- [ ] Rauch und Funken am Lagerfeuer, fliegende Blätter im Wald, Glühwürmchen am Wasser
- [ ] Fackeln und Feuer werfen echtes Licht

Status: offen

*Entscheidungen beim Bauen (NG2, von mir, begründet):*
- *Boden bleibt flach (keine Hügel): Tippen, Laufwege und Figuren rechnen mit Höhe 0; Hügel würden das alles berühren. Vorschlag: später eigene Story, falls gewünscht.*
- *Himmel-Farbverlauf weggelassen: die Kamera schaut schräg nach unten, der Himmel ist nie im Bild. Stattdessen Dunst in der Ferne.*
- *Strand entsteht automatisch dort, wo Land ans Wasser grenzt (Sand-Übergang). Ufer-Kanten bekommen Erd-Muster.*
- *Gras-Büschel als eigene Figuren weggelassen (viele Dreiecke, Handy); die Gras-Textur trägt das Detail.*

*Geschätzt (vor dem Bauen):* three.js ca. 0,7 MB (gzip ca. 0,18 MB, 85 %); Modelle zusammen 5–15 MB (50 %). Bildrate auf dem Handy ist das größte Risiko (Schatten, viele Figuren in der Schlacht): Ziel 60, Untergrenze 30 FPS (Sicherheit 60 %). Aufwand: NG1 ist der größte Umbau seit Stufe 1b.

## Epic 27 – Gelände wie Summoner's Rift, Struktur wie Warcraft 3
Julian am 2026-12-19: „Hügel wären cool und eine komplexere map im sinne von terrain. Höchstens so hoch wie in summoners rift aber. Und dass bäume und so wie warcraft 3 die struktur vorgeben.“
Die Karte bleibt per Code erzeugt (Remix), nur nach neuen Regeln. Keine Karten oder Layouts aus fremden Spielen.

### GT1 Hügel und Senken
Als Spieler will ich sanfte Hügel und tiefere Flussbetten, damit die Welt nicht wie ein Brett wirkt.
- [x] Höhen: Gelände-Stufen von 14 Einheiten (etwa eine halbe Figur), höchstens 4 Ebenen, kurze Hänge dazwischen; Ufer fallen zum Wasser ab; Fels ragt etwas heraus
- [x] Figuren, Gebäude, Bäume, Truhen, Pfeile, Markierungen stehen auf dem Gelände; Lebensbalken und Namen sitzen richtig
- [x] Tippen trifft den Punkt auf dem Hügel (gemessen: 0,00 px Fehler); Kamera folgt der Höhe weich
- [x] Ohne WebGL (2D) bleibt alles flach und funktioniert
- [x] Bauplätze, Lager und Städte werden eingeebnet, damit Gebäude gerade stehen
- [x] Hänge sind als dunkle Felsbänder gemalt, mit heller Oberkante und dunklem Fuß; Schatten fallen von der richtigen Höhe
*Gebaut (v0.93):* Höhe je Kachelmitte als Textur, die Grafikkarte hebt Boden, Gegenstände und Bäume an. Die Höhen ändern nur das Aussehen: Laufen, Wegsuche und Reichweiten bleiben wie vorher (Hänge sind begehbar).

Status: OK (automatisch)

### GT2 Plateaus, Kanten und Rampen
Als Spieler will ich erhöhte Plateaus mit Felskanten und Rampen, damit es Engstellen und Aufgänge gibt wie in Warcraft 3.
- [ ] Felskanten (Klippen) sind nicht begehbar, nur über Rampen erreichbar
- [ ] Laufwege und Gegner-KI beachten Kanten und Rampen
- [ ] Felskanten mit Fels-Textur, Rampen mit Erde/Gras

Status: offen

### GT3 Wald gibt die Struktur vor
Als Spieler will ich Waldwände, Schneisen und Lichtungen, damit die Karte lesbare Wege und Engstellen hat.
- [ ] Wald bildet dichte Wände entlang von Wegen; Lichtungen für Gegnerlager, Erzvorkommen und Städte
- [ ] Hauptwege zwischen Lager, Städten und Furten bleiben frei und gut erkennbar; Nebenwege durch den Wald
- [ ] Jede Welt ist neu erzeugt, aber immer nach diesen Regeln (Remix)

*Gebaut (v0.71), Entscheidungen:* Julian: „Vorschlag für GT3 … klingt erstmal gut“ + Draufsicht einer WC3-Kampfkarte als Vorlage für die Prinzipien (nicht nachgebaut): Erdwege mit Grassaum, dichte Waldwände dazwischen, Lichtungen an den Wegen, Rundwege.
- Wege = Spannbaum je Gebiet zwischen Hauptlager, Furten/Pässen und Lichtungen (mind. 17 Kacheln auseinander) + ca. 35 % Zusatzwege für Rundwege; leicht geschwungen; Hauptwege 3 breit, Nebenwege 2; daneben 2 Kacheln Saum.
- Abseits der Wege Wald (Gebirge: Wald + Fels, Ödland: Fels + tote Bäume), dann 3 Runden Zellautomat (≥ 5 Wand-Nachbarn → Wand, ≤ 2 → Boden).
- **Tiefer Wald blockiert** (wie in WC3): ein Baum mit 8 Baum-Nachbarn ist nicht begehbar; Holz gibt es am Waldrand, gefällte Bäume öffnen den Wald nach und nach. Tipp in tiefen Wald → Arbeiter nimmt den nächsten Randbaum.
- Gegnerlager kommen zuerst in die Lichtungen. Wege sind im Boden (Erde) und hell auf der Minikarte zu sehen.
- **Nachjustiert (v0.72)**, Julian: „Auf jeden Fall weniger Wege … es gibt nicht so viele Teiche“: Lichtungen mind. 26 statt 17 Kacheln auseinander (91 → 35), Rundwege nur an Hauptorten, Platz ums Lager größer (Radius 12), Lichtungen größer (5–8); Teiche seltener. Gemessen: Wegkacheln 6.941 → 4.563, Wasser 5.791 → 3.607 Kacheln.
- Alter Spielstand: Karte ist neu → Gebäude und Einheiten werden erstattet (Kosten zurück, erstes Haupthaus war geschenkt), Basis startet neu; Banner „Neue Karte“.

Status: OK (automatisch) (gebaut, wartet auf Test)

### GT4 Eigene Karten einlesen (optional, nach Julians Antwort)
Als Spieler will ich eigene Karten-Skizzen ins Spiel bringen, damit ich Level selbst entwerfen kann.
- [ ] Skizze als Bild (Farbe = Bodenart, Helligkeit = Höhe) wird zur Spielkarte
- [ ] Unbekannte Farben werden gemeldet statt geraten

Status: offen

*Geschätzt (vor dem Bauen):* GT1 ist der größte Teil (Höhe betrifft Tippen, Kamera, alle Figuren, Schatten, Minikarte), +10–20 KB (60 %). Bildrate: Gelände mit Höhen hat mehr Dreiecke, Risiko gering (70 %).

*Entscheidungen beim Bauen (Epics 23–24, von mir, begründet):*
- *Ausrüstungsreihe steht direkt über „Held / Talente / Log“ statt in einem eigenen Fenster – auf dem Handy mit einem Tipp erreichbar.*
- *Alter Spielstand: je Platz wird das erste Teil angelegt, der Rest liegt im Rucksack; was nicht passt, kommt in die Truhe.*
- *Truhen stehen im Lager und an jedem fertigen Haupthaus (kein eigenes Gebäude nötig); alle teilen denselben Inhalt.*
- *Zielen: kurz tippen bleibt automatisch (schnell auf dem Handy); Heilen, Frostnova und Wirbelwind wirken immer rundum.*
- *Kriegslager erscheint sofort beim „Angreifen“ (ein Arbeiter wäre auf der großen Karte minutenlang unterwegs). Es hat 4000 Leben und schießt selbst.*
- *Erste Welle nach 20 s, damit man per Rückruf hinkommt. Rückruf bringt beide Helden mit.*
- *Eigene Vasallen kämpfen nur gegen die Stadt (nicht gegen Wildtiere). Balance nur grob (Julian: „kommt später“).*

*Entscheidungen beim Bauen (Epics 17–20, von mir, begründet):*
- *Armee-Rasse = Rasse von Held 1 (eine Basis, eine Rasse – einfacher). Gegner bleibt die Orkhorde.*
- *Minikarte antippen: herausgezoomt springt die Kamera, nah läuft der Held (raus = überblicken, nah = handeln).*
- *18 Felder um das Wald-Lager ohne Gegnerlager, Mine und Haupthaus an sicherer Stelle (sonst starben die Arbeiter sofort).*
- *Alter Wirtschafts-Spielstand: Rohstoffe bleiben, Basis wird neu aufgebaut (alte Kartenpositionen passen nicht mehr).*
- *Sichtweite höchstens 110 Felder und vereinfachte Figuren herausgezoomt (Bildrate). Ohne WebGL: Truppen als Blöcke.*
- *Truppenschaden schwankt ±15 % (sonst enden gleiche Kämpfe immer gleich).*
- *Balance (RA5): Schildwall −40 % statt −60 %, Kanone weniger Flächenschaden (23/10), Armbrust- und Langbogen-Reichweite 84, Baumhirte schwächer, dann Leben/Schaden je Rasse per Simulation angepasst. Gemessen (je 60 Kämpfe pro Richtung): 4 von 6 Paaren bei 45–58 %; Mensch–Zwerg 32–47 %, Elf–Mensch 32–52 %; **Zwerg–Elf nur 18–23 % für den Zwerg – Ziel nicht erreicht**, die Elfen kontern die Zwerge. Weitere Versuche (Tempo, Reichweite, Schildwall) halfen nicht. Vorschlag: nach Julians Test entscheiden, ob dieser Konter bleibt.*

Bauplan-OK von Julian am 2026-12-18. Status je Story steht unten nach dem Bauen.

---

## Epic 28 – Nintendo-Test: nur Mechanik, nur Kugeln
*Julian, 2026-12-19: „Ich wünsche mir den Story-Modus von Warcraft 3 in LoL, aber die beiden Spielmodi funktionieren gar nicht miteinander … wir machen den Nintendo-Test. Das heißt, alles Kosmetische fliegt raus und wir machen einfach nur so einen kleinen Summoners Rift Nachbau und testen mit Kugeln, wie sich das anfühlt … und kümmern uns nur um die Mechanik.“*
*Entscheidungen (Claude, begründet):* eigene Seite `probe.html`, damit das Hauptspiel unberührt bleibt und nichts Kosmetisches mitläuft. Eigene, schlichte 3-Wege-Karte (das Genre-Prinzip, kein Nachbau der echten Karte: keine Namen, Formen oder Grafik von Riot). Kein Dschungel, weil Julian Dota-artiges Herumlaufen nicht will. 3 gegen 3 statt 5 gegen 5, weil die Karte klein ist und Bots einfacher bleiben. Balance egal.

### NT1 Kugel-MOBA
Als Spieler will ich eine kleine 3-Wege-Schlacht nur aus Kugeln und Klötzen, damit ich merke, ob sich die reine Mechanik gut anfühlt.
- [x] Karte: 2 Basen in gegenüberliegenden Ecken, 3 Wege (oben, Mitte, unten), Wände zwischen den Wegen, je Weg und Seite 2 Türme, je Basis ein Kern
- [x] Ich bin eine blaue Kugel, dazu 2 blaue Bot-Helden; Gegner: 3 rote Bot-Helden
- [x] Alle 30 s läuft je Weg und Seite eine Welle Vasallen (3 Nahkampf, 2 Fernkampf)
- [x] Steuerung wie LoL: Rechtsklick laufen/angreifen, A + Linksklick Angriff im Vorbeigehen, S Stopp, Q/W/E/R Fähigkeiten zum Mauszeiger, B Rückruf, Leertaste Kamera zum Helden, Y Kamera fest/frei
- [x] Fähigkeiten: Q Geschoss (zielen, ausweichbar), W Schild, E Sprung, R Flächenschaden (ab Stufe 6); Abklingzeiten sichtbar
- [x] Gold nur für den letzten Schlag, Erfahrung in der Nähe, Stufe 1–18 macht stärker; im Laden an der Basis 3 Werte kaufen (Schaden, Leben, Tempo)
- [x] Türme schießen zuerst auf Vasallen, aber auf mich, wenn ich in ihrer Reichweite einen Helden angreife
- [x] Tod → Wiederbelebung in der Basis nach einigen Sekunden; der Kern ist erst angreifbar, wenn auf einem Weg beide Türme fallen; Kern zerstört = Sieg/Niederlage, Neustart
- [x] Anzeige nur das Nötige: Lebensbalken, Gold, Stufe, Zeit, Abklingzeiten, Minikarte
- [x] Handy: Tippen = laufen/angreifen, Knöpfe für Q/W/E/R/B (zielen auf nächsten Gegner)
- [x] Erreichbar über Link im Hauptmenü und direkt über `probe.html`
- [x] Korrektur v0.80: Heilquelle klein (Radius 5 statt 13) in der Ecke hinter dem Kern, als Fläche sichtbar. Julian: „Die Aufladefläche ist nur zu groß … die haben halt unendlich Leben.“ Kaufen geht nur dort.
*Julians Eindruck (v0.79):* „Das macht mega Bock.“ „An sich hat sich das ganz gut angefühlt.“ „Der Gegner hat eine super Logik.“ Mit dem Finger funktioniert „dieses ganze Kiten … schon ziemlich gut“. Unklar war, wie man kauft und was W ist. Bot bleibt so.
*Erkenntnis für den Kern:* Der große Spaß liegt laut Julian in „den unterschiedlichen Fähigkeiten“ und darin, „dass die Helden so richtig tiefe Identitäten haben“.
**Status:** OK (automatisch) (v0.80, wartet auf Julians Test TP31)

### NT2 Helden-Identität
Als Spieler will ich vor dem Spiel einen von vier Helden mit ganz eigenen Fähigkeiten wählen, damit ich merke, ob unterschiedliche Fähigkeiten und Helden-Identität den Spaß ausmachen.
*Julian: „Ja, bau NT2 mit den vier Helden“; vorher: Der große Spaß seien „die unterschiedlichen Fähigkeiten“ und Helden mit „richtig tiefen Identitäten“.* Weiter nur Kugeln, eigene Namen und Fähigkeiten (keine aus LoL übernommen).
- [x] Wahl vor dem Spiel: 4 Karten mit Name, Rolle und den 4 Fähigkeiten; Bots nehmen die übrigen Helden
- [x] **Brann** (Krieger, Nahkampf): Q Ansturm (stürmt los, betäubt den ersten Gegner), W Kampfschrei (Schild, schnellere Schläge), E Wirbel (Schaden rundum), R Erdbeben (betäubt alle in der Nähe)
- [x] **Ysra** (Magierin): Q Feuerkugel (explodiert), W Frostfeld (verlangsamt), E Blinzeln (Sprung durch Wände), R Meteor (großer Einschlag mit Vorwarnung)
- [x] **Kael** (Schützin): Q Durchschuss (trifft alle in einer Linie), W Falle (hält fest, bis zu 3), E Rolle (nächster Schuss stärker), R Pfeilregen (Fläche, verlangsamt)
- [x] **Moro** (Beschwörer): Q Seelenblitz, W Irrlichter (2 Begleiter, bis zu 4), E Platztausch (tauscht mit einem Begleiter), R Golem (großer Begleiter)
- [x] Zustände sichtbar über dem Lebensbalken: betäubt, verlangsamt, festgehalten
- [x] Bots nutzen die Fähigkeiten ihres Helden passend (ansprinten, fliehen, Fallen legen, Begleiter rufen)
- [x] Namen der Fähigkeiten unter Q/W/E/R; zum Start Hinweis „In der Basis kaufen“
**Status:** OK (automatisch) (v0.81, wartet auf Julians Test TP32)

### NT3 Dschungel
Als Spieler will ich einen Dschungel zwischen den Wegen mit Monster-Lagern, damit es neben den Wegen etwas zu holen gibt und Überfälle möglich sind.
*Julian: „Funktioniert extrem gut. Also ich glaube, das Einzige, was fehlt, sind der Jungle.“* (Früher fand er Dota-artiges Herumlaufen „fast gar nicht mal so ideal“, darum klein: kurze Pfade, wenige Lager.) Eigene Namen.
- [x] In den 4 Feldern zwischen den Wegen: kurze Pfade und Lichtungen, verbunden mit Weg und Fluss
- [x] Je Feld 3 Lager: 1 Verstärkung (Glutbestie: +20 % Schaden; Quellgeist: Fähigkeiten laden 40 % schneller; je 90 s), Wölfe (3), Waldgeister (2); kommen nach 60 s (Verstärkung 120 s) wieder
- [x] Im Fluss 2 große Gegner: Flussgeist (ab 2:00, ganzes Team +150 Gold) und Steinwächter (ab 3:00, ganzes Team 3 min +10 % Schaden und −10 % erlittener Schaden)
- [x] Monster greifen nur an, wer sie angreift, und laufen zurück, wenn man sie zu weit wegzieht (heilen sich dann)
- [x] 4 gegen 4: je Team ein Dschungel-Bot, der Lager räumt, Verstärkungen holt und schwache Gegner auf den Wegen überfällt
- [x] Bei der Heldenwahl: Rolle Mitte oder Dschungel
- [x] Aktive Verstärkungen werden über der Leiste mit Restzeit angezeigt
- [x] Nebenbei behoben: Bots blieben hängen, wenn sie frontal auf einen Turm oder Kern zuliefen oder an schrägen Wänden; sie laufen jetzt außen herum
**Status:** OK (automatisch) (v0.82, wartet auf Julians Test TP33)

## Epic 29 – Beide Spiele vermischen: Städtekrieg
*Wunsch (Julian, 2026-12-19): „ab jetzt greift die eine [Stadt] die andere an und dann laufen die Vasallen von A nach B“; mehrere Fronten gleichzeitig; Türme im großen Spiel wie im Kugel-Test.*
*Gemessen (v0.82, Spielstart): Held Stufe 1 hat 120 bzw. 95 Leben und 10 Schaden. Ein Wachturm hat 1200 Leben und trifft alle 1,4 s mit 36. → Ein Held allein liegt nach 4 Treffern (ca. 6 s); den Turm allein zu fällen dauert ca. 120 s. Darum „unmöglich“. Wege von der eigenen Basis: Grünzahn 49 s, Moorfang 67 s, Felsenschlund 89 s, Gor 126 s Laufzeit für einen Vasallen.*

### NT4 Städtekrieg mit Kugel-Test-Türmen
*Antwort Julian (2026-12-19): „Die [Trupps] brauchen gar nicht mit mir abhängen. Aber wie Vasallen entstehen, sollte irgendwie geregelt sein. Dass wir so im Kriegsmodus sind.“ → Kein „Trupp folgt Hauptmann“. Gegenangriffe feindlicher Städte: noch nicht (mein Vorschlag „später“, unbeantwortet).*
Als Spieler will ich einer feindlichen Stadt den Krieg erklären und meine Vasallen von meiner Basis aus losschicken, damit ich ihre Türme gemeinsam mit der Welle einreißen kann wie im Kugel-Test.
- [x] Stadt antippen → „⚔ Krieg erklären“: Kriegsmodus mit dieser Stadt; alle 30 s laufen Vasallen von deiner Kaserne (ohne Kaserne: Haupthaus) auf 3 Wegen zur Stadt, die Orks schicken ihre Welle zurück. Das Kriegslager entfällt
- [x] Regel, wie Vasallen entstehen: nur im Krieg, aus der Kaserne, je Vasall 1 Nahrung (eine Welle = 15 = 15 Nahrung je Krieg); fehlt Nahrung, kommt die Welle kleiner und oben steht „… Vasallen fehlen (Nahrung)“
- [x] Bis zu 3 Kriege gleichzeitig; oben je Krieg eine Zeile (Stadt, nächste Welle, Türme); „☮ Frieden“ beendet einen Krieg
- [x] Türme wie im Kugel-Test: zuerst Vasallen; einen Helden nur, wenn er einen Helden angreift oder keine Vasallen da sind; auf denselben Helden je Schuss +30 % Schaden
- [x] Halle ist unverwundbar, solange ein Turm steht („erst einen Turm zerstören“)
- [x] Mit der eigenen Welle fällt ein Turm in ca. 40 s
- [x] Rückruf bringt zur eigenen Basis
- [x] Sieg: Halle zerstört (Gold + Gegenstand wie bisher). Niederlage: Kaserne und Haupthaus zerstört

*Bau-Entscheidungen v0.84:*
- Gemessen im Zeitraffer: Ohne Abwehr liefen Ork-Welle und beide Häuptlinge bis zu deiner Basis und rissen das Haupthaus ein. Darum: Die Kaserne (bzw. das Haupthaus) schießt im Krieg wie ein eigener Turm (60 Schaden/s, Reichweite 120), und die Häuptlinge gehen höchstens 45 % des Wegs auf dich zu.
- Gleich starke Wellen treffen sich in der Mitte und halten sich dort (wie in LoL): Den Ausschlag gibst du mit deinem Helden.
- Gemessen, wenn die Ork-Welle weggeräumt wird: erster Turmschaden nach 46 s (Laufweg Grünzahn), Türme fallen ca. 40 s nach Ankunft, Sieg nach 144 s. Turm auf Held: 36, 47, 58, 68 … Schaden je Schuss.
- Die regulären Ork-Überfälle (FX10) laufen unabhängig weiter.

Status: OK (automatisch) (v0.84, wartet auf Julians Test TP35)

### NT5 Stadt einnehmen wie in LoL
Als Spieler will ich eine Ork-Stadt Schritt für Schritt einnehmen (Turm, Kaserne, Halle), damit sich der Angriff wie eine LoL-Partie anfühlt und die Stadt danach mir gehört.
- Status: OK (automatisch) (v0.90)
- Prüfpunkte:
  - In der Held-Ansicht erscheint nahe einer Stadt (340 px) der Knopf „⚔ Krieg gegen …“. Ein Angriff des Helden auf ein Stadtgebäude erklärt den Krieg ebenfalls.
  - Die Halle ist angreifbar, sobald ein Weg frei ist (seit NT7: beide Türme eines Wegs).
  - Ist die Ork-Kaserne der Stadt zerstört, läuft in jeder eigenen Welle je Weg ein Belagerer mit (wie Super-Vasallen nach dem Inhibitor). Zeichen ★ in der Kriegszeile.
  - Fällt die Halle, ist die Stadt eingenommen: Außenposten mit eigener Fahne, 1 Gold alle 3 s, baut sich nicht neu auf, bleibt nach Neuladen.
  - Neue Kriege starten vom nächstgelegenen eigenen Punkt (Kaserne/Haupthaus oder Außenposten).
  - Gor eingenommen = Ork-Überfälle enden.
- Entscheidungen (von mir, bitte prüfen): „Einnehmen“ statt „zerstören und 20 min später neu“; Orks erobern Außenposten nicht zurück.

### NT6 Häuptlinge wie die Bots im Kugel-Test
Als Spieler will ich auf jedem Weg einen Gegner-Helden, der klug kämpft, damit ich wie im Kugel-Test einen Gegenspieler habe.
- Status: OK (automatisch) (v0.91)
- Prüfpunkte:
  - Je Stadt 3 Häuptlinge, je Weg einer: Zira (Weg 0, Speerwerferin), Urgul (Weg 1), Krazz (Weg 2).
  - Zira schießt aus der Ferne (Reichweite 70), weicht vor Nahkämpfern zurück, ihr Wurfspeer (Q) verlangsamt 2 s.
  - Kein Häuptling läuft ohne eigene Vasallen in eine Welle aus 3 oder mehr Vasallen.
  - Unverändert: Flucht unter 30 % Leben, Heilung, Wurfaxt, Ansturm, höchstens 45 % des Wegs.

### NT7 Zwei Türme je Weg
Als Spieler will ich je Weg zwei Türme hintereinander, damit sich der Vormarsch wie im Kugel-Test in Etappen anfühlt.
- Status: OK (automatisch) (v0.91)
- Prüfpunkte:
  - Je Weg ein äußerer (12 Felder vor der Halle) und ein innerer Turm (7 Felder). Findet sich kein Platz, fehlt der äußere (Moorfang: 5 Türme).
  - Der innere Turm ist erst angreifbar, wenn der äußere desselben Wegs gefallen ist.
  - Die Halle ist angreifbar, wenn auf einem Weg beide Türme gefallen sind (ersetzt die Regel aus NT5).

### LD1 Laden im Außenposten
Als Spieler will ich im Außenposten Gold gegen Werte tauschen, damit Gold aus dem Krieg wie im Kugel-Test direkt stärker macht.
- Status: OK (automatisch) (v0.91)
- Prüfpunkte:
  - Nahe einem Außenposten (110 px) erscheint in der Held-Ansicht der Knopf „Laden“.
  - 3 Käufe für den gewählten Helden: +4 Schaden, +40 Leben, +3 Tempo; Preis 100 Gold, je Kauf +50; höchstens 10 je Wert.
  - Käufe bleiben nach Neuladen.
- Entscheidung (von mir): Käufe bleiben dauerhaft, weil Partien bei uns nicht bei 0 anfangen.

### DP1 Dauerhafte Partie: Türme je Weg entscheiden
Als Spieler will ich, dass die Zahl meiner Türme auf einem Weg bestimmt, was dort passiert, damit dauerhaft eine LoL-Partie läuft und ich sie durch Bauen steuere.
*Julian (2026-12-22): „wenn ich keinen habe, wird mein Dorf verteidigt. Wenn ich einen habe, wird der Turm verteidigt. Und wenn ich 2 habe, dann schicken wir selber Minions los. Und so findet quasi eine dauerhafte League of Legends Partie statt.“ Mehr Türme = Tiefe, die der Gegner erst durchstoßen muss.*
- Status: OK (automatisch) (v0.92)
- Prüfpunkte:
  - 3 min nach Spielstart greift die nächste Ork-Stadt von selbst an („… greift an!“). Es gibt 3 Wege, die sich auffächern; farbige Punkte am Boden zeigen sie.
  - Ein fertiger Turm zählt für den nächsten Weg, wenn er höchstens 90 px daneben steht. Oben steht „deine Türme a/b/c“.
  - 0 Türme am Weg (Punkte rot): je Welle 1 Ork-Vasall; wer nichts zu tun hat (Arbeiter ohne Auftrag, Soldaten), verteidigt das Dorf. Bis zu 4 je Weg.
  - 1 Turm (orange): je Welle 3 Ork-Vasallen; die Verteidiger gehen zum Turm.
  - 2 oder mehr Türme (grün): volle Welle auf beiden Seiten, eigene Vasallen laufen los.
  - Türme an einem Weg sind so stark wie ein Ork-Wachturm (34 Schaden, Reichweite 100, 1200 Leben statt 12 / 80 / 600).
  - Vasallen kosten keine Nahrung mehr; die Türme sind der Preis.
  - Arbeiter ziehen sich unter 40 % Leben zum Haupthaus zurück.
  - Frieden hält 5 min, nach einem Sieg meldet sich nach 2 min die nächste Stadt.
- Entscheidungen (von mir, bitte prüfen):
  - Gegner ist immer nur die nächste Stadt (eine Partie zur Zeit), sonst kämen bis zu 12 Wege zusammen.
  - Die Ork-Welle wächst mit deinen Türmen (1 / 3 / 5). Sonst fällt das Dorf ohne Türme in 4 min (gemessen). Gilt auch für selbst erklärte Kriege vom Dorf aus (sonst stauten sich in 10 min 135 Orks, gemessen).
  - Vom Außenposten aus laufen Vasallen immer auf allen Wegen; die Turm-Regel gilt nur daheim.
  - Der Hauptmann (Quest-Figur) kämpft nicht mit.
- Offen: Wege auf der Minikarte; Verteidiger-Zahl; ob Türme fern vom Dorf baubar sein sollen.

### LR2 LoL-Regeln im Krieg: Katapult-Vasall, Büsche, Punktestand, Kaserne kehrt zurück
Als Spieler will ich die bekannten LoL-Regeln im Krieg wiederfinden, damit sich die Partie vertraut anfühlt.
- Status: OK (automatisch) (v0.94)
- Prüfpunkte:
  - Jede 3. Welle bringt je Weg und Seite einen Katapult-Vasallen: 300 Leben, Fernkampf, doppelter Schaden gegen Gebäude, 40 Gold für den letzten Schlag.
  - Büsche: je Weg 3 Büschel hohes Gras neben dem Weg. Ein Held darin ist versteckt („versteckt“ über dem Kopf): Gegner und Türme greifen ihn nicht an und verlieren ihr Ziel. Sichtbar wird er 2 s nach einem eigenen Schlag oder wenn ein Gegner mit im Busch steht.
  - Punktestand in der Kriegszeile: Spielzeit und K/T/V (besiegte Häuptlinge / eigene Tode / letzte Schläge auf Vasallen).
  - Die zerstörte Ork-Kaserne steht nach 5 min wieder; dann bleiben die Belagerer aus (wie beim Inhibitor).
- Entscheidung (von mir): Büsche gehören zum Krieg (entstehen mit den Wegen), nicht fest zur Welt.

### LW1 Wege des Kriegs sind echte Erdwege
Als Spieler will ich die drei Wege als Erdwege im Boden sehen, damit ich weiß, wo die Partie läuft und wo ein Turm hingehört.
- Status: OK (automatisch) (v0.95)
- Prüfpunkte:
  - Beginnt ein Krieg, werden seine drei Wege zu Erdwegen (2 Kacheln breit), auch auf der Minikarte. Sie bleiben danach.
  - Läuft ein Weg durch lichten Wald, entsteht eine Schneise: die Bäume auf dem Weg fallen (gemessen bei Grünzahn: 57 Bäume, 268 neue Wegkacheln).
  - Die Farb-Punkte (rot / orange / grün) bleiben als Marken alle 64 px.
- Entscheidung (von mir): Gefällte Bäume auf dem Weg geben kein Holz.

### AN1 Ansagen und Wiederbelebung wie in LoL, KS1 Kriegssegen
Als Spieler will ich große Momente angesagt bekommen und ein großes Ziel in der Wildnis haben, damit die Partie Höhepunkte hat.
- Status: OK (automatisch) (v0.96)
- Prüfpunkte:
  - Ansagen: „Erstes Blut!“ beim ersten besiegten Häuptling eines Kriegs, „Doppelkill!“ und „Dreifachkill!“ bei mehreren innerhalb von 10 s, „Alle Häuptlinge sind gefallen“, „Turm zerstört!“ mit Weg, „Dein Turm ist gefallen“.
  - Fällt ein Held im Krieg, dauert die Wiederbelebung 5 s + 2 s je Stufe (höchstens 30 s). Außerhalb des Kriegs bleibt es bei 5 s.
  - Kriegssegen: Wer im Krieg einen Steingolem besiegt, stärkt alle eigenen Vasallen 3 min lang um 50 % (Leben und Schaden), auch die schon laufenden. Zeichen ✦ in der Kriegszeile.

### MK1 Die Partie auf der Minikarte
Als Spieler will ich auf der Minikarte sehen, wo die Wellen stehen und wo gekämpft wird, damit ich wie in LoL entscheiden kann, wohin ich gehe.
- Status: OK (automatisch) (v0.97)
- Prüfpunkte:
  - Eigene Vasallen als hellblaue Punkte, Ork-Vasallen rot, Häuptlinge größer rot, Außenposten als hellblaues Quadrat.
  - Wo auf einem Weg gerade gekämpft wird, blinkt ein gelber Punkt.
  - Wildtiere sind nur noch kleine dunkle Punkte, damit der Krieg lesbar bleibt.
  - Die Wege des Kriegs sind als helle Linien zu sehen (aus LW1).

### SB1 Schadensrechnung wie in LoL
Als Spieler will ich, dass Schaden wie in LoL gerechnet wird, damit Rüstung, Magieresistenz, Durchschlag und Zähigkeit eine echte Wahl bei der Ausrüstung sind.
- Status: OK (automatisch) (v0.110)
- Quelle: LoL-Wiki (Armor, Armor penetration), per Websuche am 2026-12-23 gelesen; Zähigkeit, Zaubertempo und Krit 175 % aus meinem Wissen.
- Prüfpunkte:
  - Zwei Schadensarten plus absolut: physisch trifft auf Rüstung, magisch auf Magieresistenz. Magier, Beschwörer, Begleiter und die Wurfgeschosse der Häuptlinge sind magisch, alles andere physisch.
  - Schaden = Rohschaden × 100 / (100 + Wert).
  - Durchdringung in LoL-Reihenfolge: erst Prozent, dann fest. Durchschlag (Lethality) zählt × (0,6 + 0,4 × Level / 18). Nie unter 0.
  - Zähigkeit (Tenacity) kürzt Verlangsamen, Betäuben und Festhalten um ihren Prozentwert, höchstens 60 %.
  - Zaubertempo (Ability Haste): Abklingzeit = Grundzeit × 100 / (100 + Wert). Krit macht 175 % statt 200 %.
  - Helden: Rüstung 20 + 2 je Level, Magieresistenz 20 + 1 je Level. Häuptlinge 40/30 und 30 % Zähigkeit, Türme und Hallen 40/40, große Wildtiere 50/20, Nahkampf-Vasallen 10/0.
  - Gegenstände angepasst: Dornenpanzer 40 Rüstung, Eisensohlen 20 Rüstung + 30 % Zähigkeit, Geisterrobe 40 Magieresistenz, Mauerbrecher 30 % Durchdringung, Runenklinge 15 Magiedurchdringung, neu Schattendolch (15 Durchschlag).
  - Das Truhenfenster zeigt unten die Kampfwerte des gewählten Helden.
- Gemessen: 100 Schaden gegen Rüstung 0/50/100/200 → 100/67/50/33; 15 Durchschlag auf Level 1 gegen 50 Rüstung → 71; 30 % Durchdringung gegen 100 → 59; Zaubertempo 20: 5 s → 4,17 s; 30 % Zähigkeit: 2 s → 1,4 s.
- Entscheidungen (von mir): Talente „Rüstung“ zählen jetzt als Punkte statt Prozent. Die Schmiede-Rüstung der Truppen bleibt in Prozent. Feste und prozentuale Rüstungssenkung am Ziel (LoL-Stufen 1 und 2) gibt es noch nicht, weil keine Fähigkeit sie nutzt.

### IT1 Große Gegenstände wie in einer MOBA
Als Spieler will ich im Laden große Gegenstände mit eigener Rolle bauen, damit ich meinen Helden wie in LoL auf eine Spielweise ausrichten kann.
- Status: OK (automatisch) (v0.109)
- Prüfpunkte:
  - 13 neue Gegenstände mit eigenen Namen, je Platz 3–4: Blutklinge, Windschneide, Mauerbrecher, Runenklinge · Dornenpanzer, Trollherz, Geisterrobe · Eilstiefel, Eisensohlen, Zauberschuhe · Phönixfeder, Blutrubin, Quellstein.
  - Neue Werte: Lebensraub, Krit, Angriffstempo, Rüstung, Zaubertempo, Mana je s, Heilung je s, Schaden gegen Gebäude, Dornen, einmal wieder aufstehen (alle 3 min).
  - Bauen wie in LoL: Ein großer Gegenstand kostet weniger, wenn das einfache Teil (Langschwert, Kettenhemd, Stiefel, Manaring) angelegt, im Rucksack oder in der Truhe ist; das Teil wird verbaut. Der Preis steht dann grün da.
  - Der Händler hat Reiter: Tränke, Waffe, Rüstung, Schuhe, Schmuck. Im Laden des Außenpostens öffnet „Gegenstände“ denselben Händler.
  - Große Gegenstände haben eine gelbe Ecke im Symbol.
- Gemessen: Blutklinge 450 → 330 mit Schwert; Schaden 10 → 24; Windschneide Angriffszeit 1,0 → 0,75 s; Dornen 40 Schaden → 10 zurück; Phönixfeder fängt einen tödlichen Treffer ab (84/210 Leben), den zweiten nicht; Trollherz 100 → 195 Leben in 5 s; Mauerbrecher 100 → 146 am Turm.
- Entscheidungen (von mir): eigene Namen und Wirkungen, kein Nachbau von LoL-Gegenständen. Es bleibt bei 4 Plätzen. Der selbst kämpfende Held kauft nichts (Julian).

### TR4 Truhe wird nicht mehr voll
Als Spieler will ich, dass die Truhe gleiche Teile stapelt, damit sie nicht nach kurzer Zeit voll ist.
- Status: OK (automatisch) (v0.109)
- Prüfpunkte:
  - Ein Platz je Sorte mit Anzahl („×5“). Voll erst bei 24 verschiedenen Sorten (es gibt 19).
  - Knopf „Überzählige verkaufen“: 2 je Sorte bleiben, der Rest bringt den halben Preis.
  - Voller Rucksack: aufgehobene Ausrüstung geht direkt in die Truhe.
- Gemessen: 45 Teile in 2 Sorten passen; Verkauf +2400 Gold, Rest 4.

### HK1 Eigenleben der Helden
Als Spieler will ich, dass die Helden, die ich gerade nicht spiele, im Krieg selbst kämpfen, damit nicht nur einer kämpft und wir gewinnen können.
- Status: OK (automatisch) (v0.107)
- Prüfpunkte:
  - Im Krieg nimmt jeder nicht gespielte Held selbst einen Weg: nicht den des gespielten Helden, sonst den mit den meisten Kämpfern. Alle 8 s prüft er neu.
  - Er läuft hinter der vordersten eigenen Welle, holt letzte Schläge, greift Häuptlinge an, wenn Vasallen dabei sind oder der Häuptling angeschlagen ist, und greift Türme, Kaserne und Halle an, wenn mindestens 2 eigene Vasallen davor stehen.
  - Er nutzt Fähigkeiten, die ohne Zielen treffen (Schlag, Heilung, Wirbel/Nova, Begleiter rufen).
  - Er läuft nie allein in einen Turm und weicht zurück, wenn er deutlich in Unterzahl ist.
  - Unter 50 % Leben zieht er sich zurück, verschnauft außerhalb des Kampfs (8 % Leben je s, am eigenen Ende des Wegs 16 %) und kommt ab 80 % wieder.
  - Über dem Helden steht „⚔ kämpft selbst“ oder „↩ zieht sich zurück“. Wähle ich den Helden an, steuere ich ihn sofort wieder selbst.
  - Ohne Krieg: Sind Ork-Angreifer am Dorf (420 px um das Haupthaus) und er ist in der Nähe, greift er sie an; sonst bleibt er stehen. (v0.108: läuft ihnen nicht mehr quer über die Karte entgegen.)
  - Menü: „Helden-Eigenleben: an/aus“.
- Gemessen (6 min Krieg gegen Grünzahn, Held Stufe 8 ohne Ausrüstung, gespielter Held steht still): freier Held 2 Häuptlinge besiegt, 14 letzte Schläge, 1 Tod, Stufe 8 → 11; etwa die Hälfte der Zeit auf dem Rückzug.
- Entscheidungen (von mir):
  - Wildtiere greifen einen Helden, der selbst im Krieg kämpft, nicht von sich aus an. Grund: Rudel am Weg haben ihn im Test 12-mal in 6 min getötet.
  - Starken Wildtieren (Golem, Troll) weicht er aus.
  - Er zielt nicht (keine gezielten Würfe, kein Sprung) und kauft nichts im Laden.

### UI1 Keine überlappenden Texte oben und unten
Als Spieler will ich, dass Schilder und Meldungen die Bedienflächen nicht überdecken, damit ich auf dem Handy alles lesen und treffen kann.
- Status: OK (automatisch) (v0.106)
- Prüfpunkte:
  - Schilder in der Welt („Glut“, Vorkommen, Namen, Truhe, Händler, Stadtnamen) werden nicht mehr über Porträts, obere Leiste, Knöpfe rechts, Minikarte und untere Leisten gemalt.
  - Die Meldung „Ork-Überfall in …“ steht oben unter den Kriegszeilen statt unten über den Knöpfen.
  - Schmale Bildschirme (unter 560 px) bekommen eine kurze Kriegszeile: Stadt, Zeit, Türme, K/T/V.
  - Die Unterzeile großer Einblendungen wird verkleinert, bis sie ins Bild passt.
- Geprüft im Handy-Format 402 × 710 in Held-, Strategie- und Kriegsansicht.

### WP1 Reste alter Pflasterung auf den Wegen
Als Spieler will ich, dass die Wege stellenweise gepflastert sind, damit sie nach alter Heerstraße aussehen und nicht nur nach Erde.
- Status: OK (automatisch) (v0.105)
- Prüfpunkte:
  - Auf allen Wegen liegen fleckenweise helle Steinplatten (etwa die Hälfte der Strecke), dazwischen Erde.
  - Die Platten sitzen nur in der Wegmitte, der Rand zum Gras bleibt Erde.

### FS1 Feuerschalen als leuchtende Punkte
Als Spieler will ich leuchtende Punkte an wichtigen Orten, damit Dorf, Städte und Türme schon von weitem ins Auge fallen.
- Status: OK (automatisch) (v0.104)
- Prüfpunkte:
  - Vier Feuerschalen um das Haupthaus und um jeden Außenposten, eine an jedem eigenen Turm an einem Weg: blau-weiße Flamme.
  - Vier um jede Ork-Halle und eine an jedem Ork-Turm: rot-orange Flamme.
  - Jede Schale wirft einen weichen Lichtschein auf den Boden, die Flamme flackert.
  - Fällt ein Turm oder wechselt eine Stadt den Besitzer, verschwinden oder wechseln die Schalen nach höchstens 2 s.
- Entscheidung (von mir): Eigene Flammen sind blau-weiß statt orange, passend zu den blauen Rinnen im Stadtboden.

### FE1 Felsen als Brocken statt Würfel
Als Spieler will ich, dass Felsen wie Felsen aussehen, damit das Gebirge nicht nach Bauklötzen aussieht.
- Status: OK (automatisch) (v0.103)
- Prüfpunkte:
  - Jede Felskachel ist ein schiefer, nach oben schmaler Brocken, leicht gedreht; Nachbarn greifen ineinander.
  - Die Höhe läuft in Zügen (Grate und niedrige Stellen), nicht zufällig je Kachel.
  - In der Nahsicht liegt oft ein kleiner Brocken daneben. Laufen ist unverändert (Fels bleibt gesperrt).

### BM1 Wald mit Hainen, Größen und Farbflecken
Als Spieler will ich, dass der Wald gewachsen aussieht, damit er nicht wie ein Raster aus gleichen Bäumen wirkt.
- Status: OK (automatisch) (v0.102)
- Prüfpunkte:
  - Laubbäume stehen in Hainen zusammen statt einzeln verstreut. Zwei neue Arten: junge breite Tanne, hoher Laubbaum (jetzt 6 Arten).
  - Baumgröße wechselt in Flecken (Jungwuchs bis Altbestand, etwa 0,65- bis 1,7-fach).
  - Die Farbe wandert in Flecken von warm nach kühl, jeder Baum ist dazu heller oder dunkler.
  - Kronen sind oben heller und unten dunkler.
  - Fernsicht: dieselben Bäume stehen als einfache Formen an derselben Stelle (kein Raster aus gleichen Kegeln mehr).
- Gemessen: Fernsicht 433.176 Dreiecke im Bild (Testbrowser). Wie flüssig das auf dem Handy läuft, ist nicht gemessen.

### WA1 Wasser mit flachem Ufer, Tiefe und Schaum
Als Spieler will ich, dass Seen und Flüsse wie Wasser aussehen, damit die Welt nicht nach Kacheln aussieht.
- Status: OK (automatisch) (v0.101)
- Prüfpunkte:
  - Die Uferlinie ist rund, nicht mehr eckig. Die braunen senkrechten Kanten sind weg.
  - Der Grund fällt vom Ufer flach ab (Sand), das Wasser ist am Rand durchsichtig türkis und wird zur Mitte tiefblau.
  - Am Ufer liegt ein heller Schaumsaum, eine Welle läuft aufs Ufer zu; im flachen Wasser flimmert ein Lichtnetz.
  - Furten bleiben trocken und begehbar. Laufen ist unverändert.
- Technik: Die Höhenkarte reicht jetzt bis 12 unter null; die Wassertiefe kommt je Bildpunkt aus der Höhenkarte.

### ST1 Stadt-Stufen bis 200
Als Spieler will ich, dass Städte Stufen von 1 bis 200 haben, damit es ein langes Ziel gibt: fremde Städte werden stärker, eigene baue ich aus.
- Status: OK (automatisch) (v0.100)
- Prüfpunkte:
  - Jede Stadt zeigt eine feste Stufe (Start: Grünzahn 5, Moorfang 8, Felsenschlund 12, Gor 15), höchstens 200.
  - Ork-Städte sind so stark wie ihre Stufe (Häuptlinge, Vasallen, Türme), nicht mehr so stark wie der Held.
  - Ork-Städte steigen alle 10 min um 1 Stufe und um 1 nach jedem Krieg, den sie überstehen (Frieden oder Niederlage).
  - Eine eingenommene Stadt behält ihre Stufe. Im Laden am Außenposten: „▲ Stadt ausbauen“ für 40 + 10 × Stufe Gold.
  - Eigene Stadt: Gold je 3 s = 1 + Stufe/10 (abgerundet); Vasallen aus dieser Stadt +1 % Stärke je Stufe.
  - Stufen bleiben nach dem Neuladen.
- Gemessen: nach 10 min 5/8/12/15 → 6/9/13/16; Häuptling 310 → 340 Leben, Turm 1200 → 1258; Außenposten Stufe 21 bringt 30 Gold in 30 s.
- Annahme (von mir, bitte bestätigen): „200 Level bei Städten“ heißt Stadt-Stufen. Die Helden bleiben bei höchstens Stufe 15.

### SP1 Stadtboden: gepflasterter Platz mit leuchtenden Rinnen
Als Spieler will ich, dass Dorf und Städte einen eigenen Boden haben, damit sie sich wie eine Basis anfühlen und man sie von weitem erkennt.
- Status: OK (automatisch) (v0.99)
- Prüfpunkte:
  - Um das Haupthaus liegt ein Platz aus hellen Steinplatten (8 Kacheln Radius), darin ein Rautennetz aus blau leuchtenden Rinnen mit Knoten; das Leuchten pulsiert langsam.
  - Ork-Städte haben dunklen Basalt mit rot leuchtenden Rinnen (10 Kacheln, Festung Gor 12), ihre Türme stehen auf kleinen Platten.
  - Eine eingenommene Stadt wechselt auf den eigenen Boden (hell, blau). Eigene Türme bekommen eine kleine Platte.
  - Der Platz steht auch auf der Minikarte. Er ändert nur das Bild: Laufen und Bauen sind wie vorher.
- Entscheidung (von mir): Eigenes Muster (Rautennetz), kein Nachbau einer LoL-Basis.

### BR1 Ruhigerer Boden
Als Spieler will ich einen ruhigeren Boden, damit Figuren und Kampf besser zu lesen sind.
- Status: OK (automatisch) (v0.99)
- Prüfpunkte:
  - Wege: wenige, größere, blassere Steine statt vieler heller Steinchen.
  - Gras: weniger und blassere Büschel.
  - Übergang Gras/Erde weicher, die dunkle Kante am Weg schwächer.
- Gemessen: Unruhe im Kleinen 2,7 → 2,4 (LoL 1,7).

### FA1 Farbabgleich nach Messung an LoL-Bildern
Als Spieler will ich ein ruhigeres, stimmigeres Bild, damit Figuren und Kampf sich vom Boden abheben wie in LoL.
- Status: OK (automatisch) (v0.98)
- Gemessen (20 LoL-Bilder aus einem öffentlichen Forschungsprojekt gegen 6 eigene, nur Zahlen, kein Bild übernommen):
  - Sättigung im Mittel: LoL 40, wir vorher 53, jetzt 40.
  - Hellste 5 % des Bilds: LoL 34, wir vorher 44, jetzt 40.
  - Unruhe im Kleinen: LoL 1,7, wir vorher 3,0, jetzt 2,7.
  - Farbton: LoL liegt bei Gelbgrün/Oliv (73 % zwischen 30° und 120°), wir vorher bei reinem Grün (41 % bei 90–120°) plus Orange, jetzt 62 % in 30–120°.
  - Randabdunklung: LoL 87 %, wir vorher 93 %, jetzt 90 %.
- Prüfpunkte:
  - Boden weniger bunt, Gras oliv statt reingrün, Erde braun statt orange; Bäume dunkler und weniger bunt.
  - Schatten sind kühl (bläulich), das Sonnenlicht warm.
  - Leichte Abdunklung zum Bildrand.
  - Menü: „Farbabgleich: an/aus“ zum Vergleichen.
- Offen: Die Unruhe im Kleinen ist noch höher als bei LoL (Steinchen, harte Kachelkanten zwischen Gras und Erde).

### FX13 Ork-Überfälle ohne Kapitel-Sperre
Als Spieler will ich, dass die Ork-Überfälle sicher kommen und angekündigt werden, damit ich sie nicht verpasse.
- Status: OK (automatisch) (v0.90)
- Ursache (gemessen): Überfälle liefen nur nach Kapitel 1 (4 Quests). Mit offenem Kapitel kam nie eine Welle.
- Prüfpunkte:
  - Erste Welle 3 min nach Spielstart, dann alle 3 min; Welle 1 mit 2 Orks, jede weitere +1 bis 6.
  - Unten in der Mitte steht ab 90 s vorher „☠ Ork-Überfall in m:ss“, danach „☠ n Orks greifen an“.
  - Höchstens 12 Angreifer gleichzeitig.

## Epic 30 – LoL in der großen Welt: Zauber, Zustände, Buffs
### HZ1 Heldenzauber (D und F)
Als Spieler will ich zwei frei wählbare Zauber neben Q W E R, damit ich meinen Helden unabhängig von der Klasse anpassen kann (wie Summoner Spells, eigene Namen und Werte).
- [x] Knöpfe D und F links neben Q W E R; PC: Tasten D und F; lange Abklingzeit (30–90 s), kein Mana
- [x] 8 Zauber: Sprung, Lebensquell, Brandmal, Windschritt, Schutzwall, Bannschlag, Lähmung, Manaquell
- [x] Stift-Knopf öffnet die Auswahl (erst D, dann F); je Held gespeichert
- [x] Start: Krieger Sprung + Brandmal, Jäger Sprung + Lebensquell, Magier Sprung + Schutzwall
- [x] v0.88: Das Fenster zeigt unten auch Q W E R mit ihrer Wirkung (z. B. „verlangsamt 1,5 s“) und das Passiv der Klasse; im Querformat zweispaltig, damit es auf das Handy passt

*Bau-Entscheidungen v0.86:* Sprung geht in Laufrichtung (PC: zur Maus), weil ein Zieh-Zielen auf dem kleinen Knopf fummelig wäre. Bannschlag wirkt nicht auf Häuptlinge. Abklingzeiten kürzer als in LoL, weil Kämpfe hier kürzer sind (Balance nur grob).
Status: OK (automatisch) (v0.86, wartet auf Julians Test TP37)

### ST1 Zustände und KP1 Passive
Als Spieler will ich, dass Fähigkeiten mehr tun als Schaden, damit Kämpfe Entscheidungen brauchen (Erkenntnis aus dem Kugel-Test).
- [x] Krieger: Hieb verlangsamt (1,5 s), Ansturm betäubt (0,8 s). Passiv „Kampfrausch“: jeder Treffer +4 % Schaden, bis 5-mal
- [x] Jäger: Gezielter Schuss verlangsamt (2 s), nach Rückzug trifft der nächste Angriff +60 %, Pfeilhagel verlangsamt. Passiv „Adlerauge“: +20 % auf ferne Ziele
- [x] Magier: Feuerball lässt brennen (3 s), Meteor verlangsamt. Passiv „Arkane Glut“: +25 % auf verlangsamte, betäubte, brennende Ziele
- [x] Über Gegnern steht „langsam“, „brennt“, „gelähmt“; „betäubt“ erscheint kurz

Status: OK (automatisch) (v0.86, wartet auf Julians Test TP37)

### WB1 Buff-Monster in der Welt
Als Spieler will ich in der Wildnis Monster, die eine Stärkung auf Zeit geben, damit sich der Weg in den „Dschungel“ vor einem Krieg lohnt.
- [x] Bergtroll → Glut (+20 % Schaden, 120 s); Sumpfgolem → Quelle (Fähigkeiten und Zauber laden 40 % schneller, 120 s); Steingolem → Stein (−15 % erlittener Schaden, 180 s)
- [x] Alle Helden in der Nähe bekommen sie; über dem Monster steht „◆ Glut“ usw.; Anzeige mit Restzeit über den Knöpfen; endet beim Tod

*Gemessen v0.86:* In der Welt stehen 28 Bergtrolle, 8 Sumpfgolems, 4 Steingolems. Glut ist damit im Gebirge fast immer zu haben – später besser ein eigenes, seltenes Monster.
Status: OK (automatisch) (v0.86, wartet auf Julians Test TP37)

### KL4 Vierte Klasse: Beschwörer
Als Spieler will ich den Beschwörer aus dem Kugel-Test auch im großen Spiel wählen, damit es einen Helden gibt, der ganz anders spielt (Begleiter statt eigener Schaden).
- [x] Im Helden-Editor wählbar („Beschwörer“), eigene Figur (Hexer-Gewand), eigener Talentbaum (Seelen, Bande, Geist)
- [x] Q Seelenblitz: Geschoss, heilt alle eigenen Begleiter um 30
- [x] W Irrlichter: 2 kleine Fernkämpfer für 20 s, höchstens 4
- [x] E Platztausch: tauscht den Platz mit einem Begleiter (Handy: der am weitesten entfernte, PC: der nächste an der Maus)
- [x] R Seelengolem (ab Level 6): starker Nahkämpfer für 25 s
- [x] Passiv „Seelenband“: +15 % Schaden, solange ein Begleiter lebt
- [x] Begleiter folgen, greifen dein Ziel oder den nächsten Gegner an; Türme und Orks greifen sie an (sie zählen wie Vasallen)

*Bau-Entscheidungen v0.87:* Begleiter sind vorerst einfache Klötzchen-Figuren (helles Irrlicht, blauer Golem) – eigene 3D-Figuren wären eine eigene Story. Gemessen (Level 6): Irrlicht 100 Leben, Golem 660 Leben; zwei Irrlichter und Golem machen ca. 23 Schaden/s.
Status: OK (automatisch) (v0.87, wartet auf Julians Test TP38)

## Testpakete (je ≤ 10 Min, Details in TESTS.md)
- **TP1:** G0.1, K1, H1, S1, K2, K3
- **TP2:** H2, H3, Z1, Z2, Z3
- **TP3a:** S2, S3
- **TP3:** C1–C4
- **TP4:** V1, V2, A1, A2
- **TP5:** 3D1–3D5
- **TP6:** W1, G1, G2, L1, F1, I1, P1
- **TP7:** Q1, Q2, B1, M1, Q3
- **TP8:** E1–E5
- **TP9:** WE1–WE5
- **TP10:** BA1–BA3, WI1–WI3
- **TP11:** AR1–AR3, ZA1–ZA2, RW1–RW2
- **TP12:** KA1, KA2, HA1
- **TP13:** WK1–WK4
- **TP14:** RA1–RA5
- **TP15:** AW1
- **TP16:** PR1
- **TP17:** TR1–TR3
- **TP18:** ZF1
- **TP19:** LM1–LM5
- **TP20:** FX1, FX2
- **TP21:** NG1
- **TP22:** NG2
- **TP23:** FX3, FX4, FX5, FX7
- **TP24:** FX8, FX9
- **TP25:** GT3

---

## Spätere Stufen (nur Stichworte)
- **Komplexe Städte (Julian 2026-12-19, später):** richtige Städte bauen können; Vorbild-Prinzip aus einer komplexen WC3-RPG-Karte: Städte gerade und in Blöcken (Plätze, Mauern, Viertel), Natur ringsum gewachsen, Viertel durch Klippen/Mauern getrennt. Vorrang hat aber der LoL-Teil und das Erkunden (Julian: „Der Strategieaspekt ist mir nicht so wichtig wie der League-of-Legends-Aspekt“).
- **Jahreszeiten und Dorf über die Jahre (Julian 2026-12-19, nach GT3):** Zellautomat lässt Wald wachsen und schrumpfen, Jahreszeiten wechseln, das Dorf wird über Jahre begleitet. Wird das eigene Dorf komplett zerstört, gewähren umliegende Dörfer und Städte Schutz und geben Rohstoffe für den Wiederaufbau.
- **Letzte Stufe – Eigenbau in Assembly (Julian 2026-12-18):** alles von außen (three.js, CC0-Modelle, Blender-Umwandlung) am Ende selbst nachbauen, z. B. als WebAssembly.
- **Stufe 1b – 3D-Ansicht (entschieden 2026-12-18: echtes 3D per WebGL, wie LoL/Warcraft 3):** schräge Kamera, Low-Poly-Modelle per Code, niedrig aufgelöst gerendert und hochskaliert (Pixel-Look, Palette bleibt), Zoom = Kamera fährt heran. Spiellogik aus Stufe 1 bleibt, nur das Zeichnen wird ersetzt. Größe geschätzt +30–80 KB (70 %).
- **Stufe 2 – Held wie LoL:** Erfahrung & Level, Items/Inventar, 2–3 Fähigkeiten, mehrere Gegnertypen, Wegsuche (A*), Speichern (`localStorage`).
- **Stufe 2a – Level und Kapitel wie WoW (entschieden 2026-12-18):** dauerhafte Level mit Speicherstand (XP aus Kills und Quests), Gebiete nach Levelbereich (z. B. Wald 1–5, Sumpf 5–10), Kapitel = Quest-Ketten mit Geschichte und Boss am Ende, Gegner stehen fest in der Welt und tauchen nach einiger Zeit wieder auf. Mechaniken aus dem Survivors-Genre (z. B. *Kingdom Survivors*) dürfen einfließen, das Spiel selbst wird nicht nachgebaut.
- **Stufe 2b – Individualisierung wie WoW:** Charakter-Editor (Rasse, Farben, Teile), Skillbäume, sichtbare erspielte Ausrüstung.
- **Stufe 2c – Faires Balancing:** alle Werte in einer offenen Tabelle, Siegquote pro Held messen.
- **Stufe 3 – Wirtschaft wie AoE:** Ressourcen (Holz, Gold, Nahrung), Arbeiter, Gebäude, Basisbau.
- **Stufe 4 – Armeen:** Einheiten ausbilden, Gruppen steuern, Gegner-Basis.
- **Stufe 5 – Zwei Ansichten ausbauen:** Mobile = Strategie (Lord, Wirtschaft, Armeen), PC = Held herangezoomt (Quests, Kampf), gleiche Welt. Grundlage (Zoom, Heldenleiste) ab Stufe 1.
- **Reichweiten-Test:** Teilen-Link, Spielerzahlen messen, freiwilliger „Dankeschön“-Knopf.
- **Raids:** Portal zu eigenen Raid-Karten (Wunsch Julian, 2026-12-18).
- **Stufe 6 – MMO:** Mehrspieler, Speicherstände. ⚠ Braucht einen Server – GitHub Pages ist nur statisch. Entscheidung später.

---

## Entwicklungsliste (100 Punkte, Stichworte, Reihenfolge = Vorschlag)
*Stand 2026-12-18: gebaut sind 1–10 (Stufe 1), 16 (W1), 17–33 (3D1–3D5, Wasser-Wellen und Gelenk-Animation vereinfacht), 34–52 (Stufe 2, als Stories W1–P1), Kapitel 1 (Q1–Q3, B1, M1) und Individualisierung (E1–E5, Stufe 2b). Alles ab TP5 wartet auf Julians Test.*
*Nur Stufe 1 ist als Stories ausformuliert. Alles ab Punkt 11 wird erst zur Story, wenn die Stufe dran ist.*

**Stufe 1 – Rest (TP4)**
1. V1 Palette prüfen: alle Farben aus DawnBringer 16
2. V1 Keine Bilddatei im Repo
3. V2 Treffer-Blitz (Figur kurz weiß)
4. V2 Schadenszahlen steigen auf und verblassen
5. A1 ZzFX einbinden, Quelle in `CREDITS.md`
6. A1 Sounds: Schlag, Treffer, Sieg, Niederlage
7. A1 Ton erst nach dem ersten Tipp (Handy-Regel)
8. A2 Musik-Loop: 8 Takte, Pentatonik, Thema mutiert
9. A2 Stumm-Knopf
10. TP4 testen → **Stufe 1 fertig**

**Aufräumen und Qualität**
11. Spiellogik und Zeichnen in getrennte Dateien (Vorbereitung 3D)
12. Automatische Browser-Tests ins Repo
13. FPS auf echtem Handy messen und anzeigen (Debug)
14. Größen-Check als Skript im Repo
15. Notch/Safe-Area für Leiste und Zahnrad
16. Wegsuche A* (Hindernisse umlaufen)

**Stufe 1b – 3D (WebGL)**
17. WebGL-Grundgerüst (eigener Mini-Renderer)
18. Niedrig auflösend rendern, hochskalieren (Pixel-Look)
19. Gelände-Mesh aus der Karte, Höhen per Seed
20. Wasser mit Wellen per Shader
21. Bäume Low-Poly per Code
22. Felsen Low-Poly per Code
23. Held-Modell aus Teilen (Kopf, Körper, Schwert)
24. Ork-Modell
25. Schräge Kamera wie LoL/WC3
26. Zoom: Kamera fährt heran; Übersicht steil von oben
27. Tippen trifft den Boden (Raycast)
28. Blob-Schatten
29. Lebensbalken und UI als 2D-Ebene darüber
30. Lauf- und Schlag-Animation (Gelenke drehen)
31. Licht, Farben auf die Palette gerundet
32. Leistung auf dem Handy (Ziel 60 FPS)
33. Testpaket 3D

**Stufe 2 – Held wie LoL**
34. Erfahrung für Kills
35. Level-Up mit Effekt
36. Werte steigen pro Level (Tabelle)
37. Fähigkeit Q
38. Fähigkeit W
39. Fähigkeit E
40. Ultimate R ab Level 6
41. Abklingzeiten-Anzeige
42. Fähigkeiten-Knöpfe auf dem Handy
43. Mana oder Energie
44. Inventar mit 6 Plätzen
45. Gegenstände fallen von Gegnern
46. Händler im Lager
47. Gold
48. Weitere Gegnertypen (Goblin-Schütze, Wolf, Troll)
49. Gegner-KI: verfolgen und zurückkehren
50. Gegner tauchen nach Zeit wieder auf
51. Held-Tod: Wiederbelebung im Lager
52. Speichern (`localStorage`)

**Stufe 2a – Level und Kapitel wie WoW**
53. Levelgrenze Kapitel 1: Level 10
54. Questgeber mit Ausrufezeichen
55. Quest-Typen: besiegen, sammeln, bringen
56. Quest-Log
57. Kapitel 1: Geschichte als Text
58. Kapitel-Boss
59. Gebiet 2 (Sumpf) ab Level 5
60. Größere Welt bzw. mehrere Karten
61. Übergänge zwischen Gebieten
62. Minikarte

**Stufe 2b – Individualisierung**
63. Charakter-Editor: Rasse
64. Farben
65. Teile (Helm, Haare, Bart)
66. Klassen (Krieger, Jäger, Magier)
67. Skillbaum pro Klasse
68. Talentpunkte pro Level
69. Sichtbare Ausrüstung am Modell
70. Aussehen frei wählen aus Erspieltem (kein Kauf)

**Stufe 2c – Faires Balancing**
71. Werte-Tabelle im Spiel einsehbar
72. Kampf-Statistik (Schaden pro Sekunde)
73. Siegquote pro Held und Klasse messen
74. Bot-gegen-Bot-Simulation für Balance

**Stufe 3 – Wirtschaft wie AoE**
75. Ressourcen Holz, Gold, Nahrung
76. Arbeiter-Einheit
77. Holz fällen im Wald
78. Hauptgebäude
79. Gebäude auf dem Raster platzieren
80. Bauzeit
81. Kaserne, Bauernhof, Turm
82. Ressourcen-Anzeige

**Stufe 4 – Armeen**
83. Einheiten ausbilden
84. Mehrfachauswahl (Rahmen ziehen)
85. Gruppenbefehle
86. Formationen
87. Gegner-Basis mit KI
88. Sieg durch Zerstören des Haupthauses

**Stufe 5 – Zwei Ansichten**
89. Strategie-Oberfläche Handy (Lord, Wirtschaft, Armeen)
90. Held-Ansicht PC (Quests, Kampf)
91. Gleicher Spielstand auf beiden Geräten

**Reichweiten-Test**
92. Teilen-Link mit Vorschaubild
93. Offline spielbar (PWA, optional)
94. Spielerzahlen messen (datensparsam)
95. Freiwilliger „Dankeschön“-Knopf

**Stufe 6 – MMO**
96. Server-Entscheidung (Technik, Kosten, Hosting)
97. Konten und Login
98. Mehrspieler-Synchronisation
99. Gemeinsame Welt und Instanzen
100. Schutz gegen Schummeln (Server entscheidet)

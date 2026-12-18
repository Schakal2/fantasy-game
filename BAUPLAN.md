# BAUPLAN – Fantasy-Game

> Einzige Quelle für den Stand. Status: `offen` / `in Arbeit` / `getestet` (getestet = Julian hat OK gesagt).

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
**Fremder Code:** erlaubt, wenn die Lizenz es erlaubt (MIT, BSD, CC0). Quelle + Lizenz stehen in `CREDITS.md`. Keine Grafiken/Sounds aus kommerziellen Spielen.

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

Status: in Arbeit (gebaut, wartet auf Test)

### C2 Angreifen
Als Spieler will ich auf den Gegner tippen und mein Held läuft hin und schlägt zu, damit ich kämpfen kann.
- [ ] Tipp (PC: Rechtsklick) auf Ork → Held läuft in Reichweite und greift automatisch an
- [ ] Ca. 1 Schlag pro Sekunde, Ork-Balken sinkt sichtbar
- [ ] Auto-Angriff (wie in Survivors-Spielen): Held steht still und Ork ist in Reichweite → Held schlägt von selbst zu (ergänzt 2026-12-18)

Status: in Arbeit (gebaut, wartet auf Test)

### C3 Gegner wehrt sich
Als Spieler will ich, dass der Ork zurückschlägt, wenn ich nah bin, damit der Kampf eine Gefahr hat.
- [ ] Ork greift an, wenn der Held in Reichweite ist
- [ ] Held-Balken sinkt
- [ ] Weglaufen beendet den Schaden

Status: in Arbeit (gebaut, wartet auf Test)

### C4 Sieg und Niederlage
Als Spieler will ich sehen, wer gewonnen hat, und neu starten können, damit eine Runde ein Ende hat.
- [ ] Ork bei 0 → verschwindet, Text „Sieg“
- [ ] Held bei 0 → Text „Niederlage“
- [ ] Tippen nach Ende → Neustart
- [ ] Balance: Ein Held allein verliert gegen den Ork, beide zusammen gewinnen knapp (Ork 150 Leben, 12 Schaden/s; ergänzt 2026-12-18)

Status: in Arbeit (gebaut, wartet auf Test)

---

## Epic 5 – Grafik

### V1 Feste Palette, keine Bilddateien
Als Spieler will ich einen einheitlichen Pixel-Look, damit das Spiel wie aus einem Guss wirkt.
- [ ] Alle Farben aus einer 16-Farben-Palette (DawnBringer 16, frei nutzbar)
- [ ] Im Repo liegt keine Bilddatei

Status: offen

### V2 Treffer-Effekt
Als Spieler will ich bei jedem Treffer ein Aufblitzen und eine Schadenszahl sehen, damit sich Schläge spürbar anfühlen.
- [ ] Getroffene Figur blitzt kurz weiß
- [ ] Schadenszahl steigt auf und verblasst

Status: offen

---

## Epic 6 – Sound
*(Nicht Teil von „Fertig Stufe 1“, aber in Stufe 1 enthalten, weil klein. Entschieden 2026-12-18.)*

### A1 Chip-Soundeffekte
Als Spieler will ich Chip-Sounds bei Schlag, Treffer und Sieg hören, damit der Kampf Rückmeldung gibt.
- [ ] Nach dem ersten Tipp hörbar (Handys erlauben Ton erst nach Berührung)
- [ ] Sounds per ZzFX (MIT-Lizenz, 1,2 KB gemessen), keine Audiodateien

Status: offen

### A2 Musik-Loop + Stumm-Knopf
Als Spieler will ich eine kurze Chiptune-Melodie im Tracker-Stil hören und abschalten können, damit Stimmung entsteht, ohne zu nerven.
- [ ] 8-Takt-Loop läuft nach erstem Tipp
- [ ] Knopf in der Ecke schaltet Ton an/aus

Status: offen

---

## Testpakete (je ≤ 10 Min, Details in TESTS.md)
- **TP1:** G0.1, K1, H1, S1, K2, K3
- **TP2:** H2, H3, Z1, Z2, Z3
- **TP3a:** S2, S3
- **TP3:** C1–C4
- **TP4:** V1, V2, A1, A2

---

## Spätere Stufen (nur Stichworte)
- **Stufe 1b – 3D-Ansicht (entschieden 2026-12-18: echtes 3D per WebGL, wie LoL/Warcraft 3):** schräge Kamera, Low-Poly-Modelle per Code, niedrig aufgelöst gerendert und hochskaliert (Pixel-Look, Palette bleibt), Zoom = Kamera fährt heran. Spiellogik aus Stufe 1 bleibt, nur das Zeichnen wird ersetzt. Größe geschätzt +30–80 KB (70 %).
- **Stufe 2 – Held wie LoL:** Erfahrung & Level, Items/Inventar, 2–3 Fähigkeiten, mehrere Gegnertypen, Wegsuche (A*), Speichern (`localStorage`).
- **Stufe 2a – Level und Kapitel wie WoW (entschieden 2026-12-18):** dauerhafte Level mit Speicherstand (XP aus Kills und Quests), Gebiete nach Levelbereich (z. B. Wald 1–5, Sumpf 5–10), Kapitel = Quest-Ketten mit Geschichte und Boss am Ende, Gegner stehen fest in der Welt und tauchen nach einiger Zeit wieder auf. Mechaniken aus dem Survivors-Genre (z. B. *Kingdom Survivors*) dürfen einfließen, das Spiel selbst wird nicht nachgebaut.
- **Stufe 2b – Individualisierung wie WoW:** Charakter-Editor (Rasse, Farben, Teile), Skillbäume, sichtbare erspielte Ausrüstung.
- **Stufe 2c – Faires Balancing:** alle Werte in einer offenen Tabelle, Siegquote pro Held messen.
- **Stufe 3 – Wirtschaft wie AoE:** Ressourcen (Holz, Gold, Nahrung), Arbeiter, Gebäude, Basisbau.
- **Stufe 4 – Armeen:** Einheiten ausbilden, Gruppen steuern, Gegner-Basis.
- **Stufe 5 – Zwei Ansichten ausbauen:** Mobile = Strategie (Lord, Wirtschaft, Armeen), PC = Held herangezoomt (Quests, Kampf), gleiche Welt. Grundlage (Zoom, Heldenleiste) ab Stufe 1.
- **Reichweiten-Test:** Teilen-Link, Spielerzahlen messen, freiwilliger „Dankeschön“-Knopf.
- **Stufe 6 – MMO:** Mehrspieler, Speicherstände. ⚠ Braucht einen Server – GitHub Pages ist nur statisch. Entscheidung später.

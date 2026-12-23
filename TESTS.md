# TESTS

Jeder Test ist eine Checkliste: abhaken, fertig. Fehler bitte kurz mit Nummer melden (z. B. „1.3 geht nicht“).

## TP1 – Karte, Held, Laufen (ca. 5 Min)
Stories: G0.1, K1, H1, S1, K2, K3
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.6** (sonst Seite neu laden; GitHub braucht nach einem Push bis zu 10 Min)

**Auf dem Handy**
- [ ] 1.1 URL öffnen → Karte füllt den ganzen Bildschirm, unten rechts steht `v0.6`
- [ ] 1.2 Mit einem Finger wischen → Seite scrollt **nicht**
- [ ] 1.3 Zweimal schnell tippen → Seite zoomt **nicht**, kein Text wird markiert
- [ ] 1.4 Handy drehen (quer, dann wieder hoch) → Bild passt sich an, kein schwarzer Rand
- [ ] 1.5 Man sieht Gras (hellgrün), Wald (Bäume), Wasser (blau), Fels (graue Brocken); Pixel sind scharf
- [ ] 1.6 Seite neu laden → Karte sieht genauso aus wie vorher
- [ ] 1.7 In der Mitte steht ein Held (Helm, rotes Hemd, Schwert) auf Gras
- [ ] 1.8 Irgendwo auf Gras tippen → kurzer gelber Kreis, Held läuft hin und bleibt stehen
- [ ] 1.9 Während er läuft woanders hintippen → er ändert sofort die Richtung
- [ ] 1.10 Beim Laufen bleibt der Held ungefähr in der Bildmitte, die Karte scrollt mit
- [ ] 1.11 Bis an den Kartenrand laufen → Kamera hält an, kein schwarzer Bereich
- [ ] 1.12 Auf Wasser tippen → Held läuft bis ans Ufer und bleibt ruhig stehen (kein Zittern)
- [ ] 1.13 Auf Fels tippen → Held bleibt davor stehen
- [ ] 1.14 In den Wald tippen → Held läuft in den Wald (Wald ist begehbar)

**Am PC (optional, 1 Min)**
- [ ] 1.15 Linksklick auf die Karte → Held läuft **nicht**
- [ ] 1.16 Rechtsklick auf die Karte → Held läuft hin, kein Kontextmenü

**Bekannte Grenzen (kein Fehler):** kein Umlaufen von Hindernissen (Wegsuche kommt in Stufe 2), noch kein Zoom, keine Animation, kein Gegner.

## TP2 – Lebensbalken, Animation, Zoom, Heldenleiste (ca. 7 Min)
Stories: H2, H3, Z1, Z2, Z3
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.11** (sonst neu laden, bis zu 10 Min nach dem Push)

**Auf dem Handy**
- [ ] 2.1 Über dem roten Held ist ein grüner Lebensbalken, voll
- [ ] 2.2 Held läuft → Beine bewegen sich; steht → Beine still
- [ ] 2.3 Nach links tippen → Held schaut nach links; nach rechts → schaut nach rechts
- [ ] 2.4 Oben links zwei Porträts: Rot (gelber Rahmen = gewählt) und Blau
- [ ] 2.5 Unter dem roten Held ist ein gelber Ring
- [ ] 2.6 Zwei Finger zusammenziehen → herauszoomen, bis die ganze Karte sichtbar ist; Bild bleibt scharf
- [ ] 2.7 Herausgezoomt mit einem Finger wischen → Karte verschiebt sich, Held läuft **nicht** los
- [ ] 2.8 Herausgezoomt kurz tippen → roter Held läuft dorthin
- [ ] 2.9 Zwei Finger auseinander → hineinzoomen, Kamera folgt wieder dem Held
- [ ] 2.10 Blaues Porträt antippen → Kamera fliegt zum blauen Held im Wald und zoomt hinein, gelber Rahmen/Ring wechseln zu Blau
- [ ] 2.11 Auf die Karte tippen → **nur** Blau läuft, Rot bleibt stehen
- [ ] 2.12 Rotes Porträt antippen → Kamera fliegt zurück zu Rot, Rot steht noch dort, wo er war

**Am PC (optional, 2 Min)**
- [ ] 2.13 Mausrad → zoomt rein/raus
- [ ] 2.14 Herausgezoomt mit gedrückter linker Maustaste ziehen → Karte verschiebt sich
- [ ] 2.15 Linksklick auf einen Helden → er wird gewählt (gelber Ring); Rechtsklick → er läuft

**Bekannte Grenzen (kein Fehler):** ganz herausgezoomt im Hochformat dunkle Streifen oben/unten (die ganze Karte passt nur so drauf); noch kein Gegner.

## TP3a – Daumen-Joystick und Einstellungen (ca. 3 Min)
Stories: S2, S3
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.13**

**Auf dem Handy**
- [ ] 3a.1 Oben rechts ist ein Zahnrad
- [ ] 3a.2 Zahnrad antippen → Menü „Steuerung“, **Tippen** ist markiert
- [ ] 3a.3 „Joystick“ antippen → wird markiert; Zahnrad antippen → Menü zu
- [ ] 3a.4 Daumen auf die Karte legen und halten → heller Kreis erscheint unter dem Daumen
- [ ] 3a.5 Daumen ein kleines Stück ziehen → Held läuft langsam in diese Richtung
- [ ] 3a.6 Daumen weit ziehen → Held läuft schnell; Richtung wechseln → Held folgt sofort
- [ ] 3a.7 Loslassen → Held bleibt sofort stehen, Kreis weg
- [ ] 3a.8 Per Joystick gegen Wasser laufen → Held bleibt am Ufer stehen
- [ ] 3a.9 Herauszoomen und wischen → Karte verschiebt sich (kein Joystick)
- [ ] 3a.10 Seite neu laden → Zahnrad: Joystick ist noch gewählt
- [ ] 3a.11 Wieder „Tippen“ wählen → Tippen auf die Karte lässt den Held wie vorher laufen

**Bekannte Grenze:** Im Joystick-Modus bewirkt kurzes Tippen in der Nah-Ansicht nichts; in der Übersicht läuft der Held weiterhin per Tippen zum Punkt.

## TP3 – Kampf gegen den Ork (ca. 5 Min)
Stories: C1, C2, C3, C4
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.19**
Steuerung im Zahnrad auf **Tippen** stellen.

**Auf dem Handy**
- [ ] 3.1 Mit dem roten Held ein paar Schritte nach rechts unten laufen → ein grüner Ork mit **rotem** Lebensbalken steht da
- [ ] 3.2 Ork antippen → kurzer roter Kreis, Held läuft zum Ork und bleibt vor ihm stehen
- [ ] 3.3 Held schlägt etwa 1× pro Sekunde zu (kleiner Ruck nach vorn), Ork-Balken wird kürzer
- [ ] 3.4 Ork schlägt zurück → grüner Balken des Helden (und im Porträt) wird kürzer
- [ ] 3.5 Mitten im Kampf auf freies Gras tippen → Held läuft weg; außer Reichweite verliert er kein Leben mehr
- [ ] 3.6 Ork erneut antippen und kämpfen, bis er bei 0 ist → Ork verschwindet, großes „Sieg“
- [ ] 3.7 Tippen → alles wieder am Start, beide voll geheilt, Ork wieder da
- [ ] 3.8 Nur mit **Rot** den Ork angreifen und durchkämpfen → Rot verliert → großes „Niederlage“; Tippen → Neustart
- [ ] 3.11 Auto-Angriff: Rot neben den Ork laufen lassen (nicht antippen) → sobald er steht, schlägt er von selbst zu
- [ ] 3.12 Zu zweit: Rot den Ork angreifen lassen, Blau per Porträt wählen und ebenfalls angreifen → knapper „Sieg“
- [ ] 3.9 Im **Joystick**-Modus: Ork antippen → Held greift ebenfalls an; Joystick benutzen → Angriff bricht ab

**Am PC (optional, 1 Min)**
- [ ] 3.10 Rechtsklick auf den Ork → Held greift an

**Bekannte Grenzen (kein Fehler):** keine Wegsuche – steht Fels/Wasser zwischen Held und Ork, bleibt der Held davor stehen. Treffer-Effekte und Sound kommen in TP4. Werte (Held 100 Leben/10 Schaden, Ork 150 Leben/12 Schaden pro Sekunde) stehen in `STATS` im Code: allein verliert man, zu zweit gewinnt man knapp.

## TP4 – Look, Treffer, Ton (ca. 5 Min)
Stories: V1, V2, A1, A2
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.22**
**Handy nicht auf lautlos** stellen.

**Auf dem Handy**
- [ ] 4.1 (V1) Alles wirkt farblich wie aus einem Guss – keine Farbe „fällt raus“ (Prüfung im Code: `tools/check.sh` meldet nur Palettenfarben, keine Bilddateien)
- [ ] 4.2 Vor dem ersten Tipp: Stille. Erster Tipp irgendwo → kurze Chip-Melodie mit Bass startet, wiederholt sich nach ca. 16 s
- [ ] 4.3 (V2) Ork angreifen → Ork blitzt bei jedem Schlag kurz **weiß**, weiße „-10“ steigt auf und verblasst
- [ ] 4.4 Ork schlägt zurück → Held blitzt weiß, **rote** „-12“ steigt auf
- [ ] 4.5 (A1) Jeder eigene Schlag macht ein kurzes Zischen, jeder Treffer am Helden ein tiefes Knurren
- [ ] 4.6 Niederlage → fallender Ton; zu zweit gewinnen → steigender Sieg-Ton
- [ ] 4.7 (A2) Lautsprecher-Knopf unter dem Zahnrad antippen → rotes Kreuz, alles still (Musik und Effekte); nochmal → Wellen, Ton wieder da
- [ ] 4.8 Der Knopf bewegt den Held nicht und funktioniert auch auf dem „Sieg“/„Niederlage“-Bild

**Bekannte Grenzen (kein Fehler):** „Stumm“ wird nicht gespeichert (stand nicht in der Story) – nach Neuladen ist der Ton wieder an. Musik pausiert, wenn der Tab im Hintergrund ist. Klingt die Musik schief oder nervig: sag Bescheid, Noten sind eine Zeile im Code.

## TP5 – 3D-Ansicht (ca. 7 Min)
Stories: 3D1–3D5
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten rechts: **v0.27**

**Auf dem Handy**
- [ ] 5.1 (3D1) Karte schräg von oben in 3D, Wasser liegt tiefer, Ufer hat eine braune Kante
- [ ] 5.2 (3D1) Tippen auf Gras → Held läuft genau dorthin, wo der Finger war
- [ ] 5.3 (3D2) Wald = spitze Low-Poly-Bäume, Fels = graue Blöcke; Licht kommt von links oben (rechte Seiten dunkel)
- [ ] 5.4 (3D3) Rot und Blau sind Klotz-Figuren mit Helm und Schwert; laufen → Beine bewegen sich, Figur dreht sich in Laufrichtung
- [ ] 5.5 (3D3) Ork antippen → Held schlägt mit Ausfallschritt zu, getroffene Figur blitzt weiß, Zahlen steigen auf
- [ ] 5.6 (3D4) Mit zwei Fingern ganz herauszoomen → ganze Insel sichtbar; wischen → Karte klebt am Finger
- [ ] 5.7 (3D4) Wieder hineinzoomen → Kamera folgt dem Held; gelber Ring liegt flach unter ihm
- [ ] 5.8 (3D5) Die 3D-Welt ist grob gepixelt, Knöpfe, Balken und Schrift sind scharf
- [ ] 5.9 (3D5) Läuft flüssig, kein Ruckeln beim Laufen und Zoomen
- [ ] 5.10 Alles aus TP3/TP4 geht noch: Porträt antippen, Joystick-Modus, Sieg/Niederlage, Ton

**Am PC (optional, 1 Min)**
- [ ] 5.11 Mausrad zoomt, Rechtsklick läuft, Linksklick auf Blau wählt ihn

**Bekannte Grenzen (kein Fehler):** Figuren verdecken sich mit Bäumen richtig, Balken und Ringe liegen aber immer obenauf. Keine Wegsuche (Held bleibt vor Felsen stehen). Ohne WebGL (sehr alte Geräte) kommt automatisch die alte 2D-Ansicht.

## TP6 – Held wie LoL (ca. 10 Min)
Stories: W1, G1, G2, L1, F1, I1, P1
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten in der Mitte: **v0.33**
Steuerung **Tippen**. Am besten zuerst im Zahnrad „Spielstand löschen“ (2× tippen).

**Auf dem Handy**
- [ ] 6.1 (G2) Neben dem roten Held brennt ein Lagerfeuer, links daneben steht der „Händler“
- [ ] 6.2 (W1) Hinter einen Felsblock tippen → Held läuft außen herum statt stehen zu bleiben
- [ ] 6.3 (G1) Herumlaufen: es gibt Lager mit Wölfen (grau, nah), Goblins (klein, Bogen, schießen weiße Pfeile), Orks und ganz weit weg Trolle (groß, blau)
- [ ] 6.4 (G1) Wolf greift an, wenn man nahe kommt; weit weglaufen → er gibt auf und läuft heim
- [ ] 6.5 (L1) Wolf besiegen → „+15 EP“ und „+2 Gold“; der lila Balken neben dem Porträt wächst; nach ein paar Kills „Level 2!“ mit Lichtsäule, Zahl am Porträt steigt
- [ ] 6.6 (F1) Knöpfe unten rechts: am Gegner **Q** (großer Schaden), **W** (grüne Zahl, heilt), **E** aus Entfernung (Held springt hin); Knopf zeigt danach Sekunden; blauer Manabalken sinkt
- [ ] 6.7 (F1) **R** zeigt „Lv6“ und geht erst ab Level 6 (Held dreht sich, Schaden rundum)
- [ ] 6.8 (G2) Von einem Ork besiegen lassen → Held verschwindet, Porträt zählt 5…1, dann steht er am Lagerfeuer; dort heilt er schnell
- [ ] 6.9 (I1) Manchmal bleibt eine Truhe liegen → drüberlaufen → Gegenstand unten links im Inventar; Heiltrank antippen → Leben steigt
- [ ] 6.10 (I1) Händler antippen → Held läuft hin, Laden öffnet sich; mit genug Gold etwas kaufen (z. B. Stiefel → Held läuft schneller); „Schließen“
- [ ] 6.11 (P1) Seite neu laden → Level, Gold und Inventar sind noch da
- [ ] 6.12 Zweiten Held (Blau) per Porträt wählen → eigene Knöpfe/Inventar, kämpft mit

**Am PC (optional, 1 Min)**
- [ ] 6.13 Tasten Q W E R lösen die Fähigkeiten aus; Linksklick auf den Händler öffnet den Laden (wenn nah)

**Bekannte Grenzen (kein Fehler):** In der 2D-Notlösung (ohne WebGL) fehlen Lagerfeuer, Händler, Truhen und Pfeile als Bild. Gegner-Bilder in 2D sind umgefärbte Orks. Beute ist zufällig (25 % pro Gegner). Werte stehen in `STATS`, `SKILLS`, `ITEMS`, `LVL_XP` – Balancing kommt in Stufe 2c.

## TP7 – Kapitel 1 (ca. 10 Min, gern auf mehrere Pausen verteilt)
Stories: Q1, Q2, B1, M1, Q3
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten in der Mitte: **v0.37**

**Auf dem Handy**
- [ ] 7.1 (Q1) Rechts vom Lagerfeuer steht der „Hauptmann“ mit gelbem **!** → antippen → Held läuft hin, Fenster „Wolfsplage“ → „Annehmen“
- [ ] 7.2 (Q2) Oben in der Mitte steht „Wolfsplage 0/4“; antippen → Auftragstext erscheint wieder
- [ ] 7.3 (Q1) 4 Wölfe besiegen → Zähler steigt, dann „? … → Hauptmann“; beim Hauptmann „Abgeben“ → Erfahrung und Gold
- [ ] 7.4 (Q1) „Goblin-Bögen“: Goblins lassen manchmal einen Bogen fallen (Text „Goblin-Bögen 1/3“); abgeben → Heiltrank im Inventar
- [ ] 7.5 (Q1) „Botschaft an den Späher“: gelber blinkender Punkt auf der Minikarte zeigt „Späher Rokk“ → hinlaufen → abgeben
- [ ] 7.6 (M1) Minikarte oben rechts: Lager (orange), Gegner (rot), Helden (Teamfarbe), weißer Rahmen = was man gerade sieht; Tipp auf die Minikarte → Held läuft dorthin
- [ ] 7.7 (B1) Späher gibt „Der Orkhäuptling“; roter Punkt auf der Minikarte → Grukk (sehr groß, roter Helm); am besten mit Level 5+ und beiden Helden
- [ ] 7.8 (B1) Grukk stampft alle paar Sekunden: roter Ring erscheint → rauslaufen → kein Stampf-Schaden
- [ ] 7.9 (B1) Grukk besiegt → zurück zum Hauptmann → „Kapitel 1 abgeschlossen“ + Langschwert
- [ ] 7.10 (Q3) Mitten in einer Quest neu laden → gleiche Quest und gleicher Zähler; „Spielstand löschen“ setzt Kapitel, Level und Gold zurück

**Bekannte Grenzen (kein Fehler):** Grukk hat nach dem Neuladen wieder volles Leben (wie ein Boss-Reset in WoW). Mit Level 1 allein ist Grukk kaum zu schaffen – gewollt.

## TP8 – Individualisierung (ca. 10 Min)
Stories: E1, E2, E3, E4, E5
URL: https://schakal2.github.io/fantasy-game/
Erwartete Version unten in der Mitte: **v0.42**
Tipp: Für einen frischen Start einmal „Spielstand löschen“ (Zahnrad) – dann öffnet sich der Editor.

**Auf dem Handy**
- [ ] 8.1 (E2) Beim ersten Start öffnet sich „Held anpassen – Held 1 von 2“; nach „Fertig“ kommt Held 2, danach das Spiel
- [ ] 8.2 (E2) Rasse wechseln → Figur ändert sich sofort: Zwerg klein, breit, mit Bart · Elf groß mit spitzen Ohren · Ork grün mit Hauern
- [ ] 8.3 (E2) Farbe, Kopf (Helm, Haare, Kapuze) und Bart ändern die Figur sofort; Textzeile zeigt den Rassen-Vorteil
- [ ] 8.4 (E1) Klasse Jäger: schießt Pfeile aus Abstand · Magier: Feuerkugeln, W friert Gegner ein (hellblau) · Krieger: Nahkampf
- [ ] 8.5 (E2) Knopf „Held“ über dem Inventar öffnet den Editor jederzeit; nach Neuladen ist alles noch so wie gewählt
- [ ] 8.6 (E3) Knopf „Talente“: gelbe Zahl = freie Punkte (1 pro Level ab Level 2); Talent antippen → Wirkung, nochmal → Punkt gesetzt
- [ ] 8.7 (E3) Untere Reihen sind gesperrt, bis 2/4/6 Punkte im Ast stecken; „Zurücksetzen“ gibt alle Punkte zurück (kostenlos)
- [ ] 8.8 (E4) Beim Händler Kettenhemd → Schulterplatten, Stiefel → Stiefel, Langschwert → Waffe blinkt hell
- [ ] 8.9 (E5) Farben Gold und Weiß und Kopf „Grukk“ haben ein Schloss; antippen zeigt „ab Level 5“ bzw. „nach Kapitel 1“
- [ ] 8.10 (E5) Ab Level 5 ist Gold wählbar; nach Kapitel 1 Weiß und Grukks Helm (rot mit Hörnern)

**Bekannte Grenzen (kein Fehler):** Das kleine Porträt oben links zeigt nur die Farbe, nicht Rasse und Kopf. Ein Klassenwechsel setzt die Talente zurück.

## TP9 – Größere Welt und Kapitel 2 (ca. 10 Min)
Stories: WE1–WE5 · Erwartete Version: **v0.52** oder höher
Tipp: Kapitel 2 startet erst nach Kapitel 1. Wer nicht alles spielen will: Kapitel 1 einmal durchspielen oder einen alten Spielstand nutzen.
- [ ] 9.1 (WE1) Ganz herauszoomen: Die Welt ist doppelt so breit; links Wald, rechts Sumpf (braun-grün, tote Bäume, Tümpel)
- [ ] 9.2 (WE1) Die Minikarte zeigt beide Gebiete; das Spiel läuft flüssig
- [ ] 9.3 (WE2) Ein Fluss trennt die Gebiete; nur über die helle Furt (Mitte) kommt man hinüber
- [ ] 9.4 (WE2) Beim Überqueren erscheint „Sumpf von Morrak · Level 5–10“ (zurück: „Wald von Elderhain · Level 1–5“)
- [ ] 9.5 (WE3) Hinter der Furt liegt ein zweites Lagerfeuer; wer im Sumpf stirbt, steht dort wieder auf
- [ ] 9.6 (WE3) Moorspinne (schnell, giftig: Leben sinkt noch ein paar Sekunden), Moorleiche (zäh), Sumpfgolem (groß, sehr stark)
- [ ] 9.7 (WE4) Nach Kapitel 1 schickt der Hauptmann über die Furt zu Jägerin Ilsa → Spinnen, Knochenstaub
- [ ] 9.8 (WE4) Moorhexe Vesra (roter Punkt): grüner Ring warnt, dann liegt ein Giftkreis am Boden – rausgehen; Sieg → „Kapitel 2 abgeschlossen“
- [ ] 9.9 (WE5) Knopf „Log“: alle bisherigen Quests, Antippen zeigt die Geschichte

## TP10 – Balancing und Wirtschaft (ca. 10 Min)
Stories: BA1–BA3, WI1–WI3
- [ ] 10.1 (BA1) Zahnrad → „Werte“: drei Seiten Klassen, Fähigkeiten, Gegner
- [ ] 10.2 (BA2) Beim Kämpfen steht neben dem Porträt „… SpS“ (Schaden pro Sekunde)
- [ ] 10.3 (BA3) `…/fantasy-game/tools/balance.html` öffnen → Tabellen erscheinen nach ein paar Sekunden; Ergebnis steht auch in `BALANCE.md`
- [ ] 10.4 (WI1) Oben: Gold, Holz, Nahrung, Einheiten (z. B. 2/5)
- [ ] 10.5 (WI2) Südlich vom Lager steht ein Haupthaus mit zwei Arbeitern; Goldmine (grauer Fels mit Gold) in der Nähe
- [ ] 10.6 (WI2) Arbeiter antippen → Wald antippen: fällt Holz und bringt es zum Haupthaus; Goldmine antippen: Gold
- [ ] 10.7 (WI2) Haupthaus antippen → „Arbeiter“ (50 Nahrung) → nach 10 s neuer Arbeiter
- [ ] 10.8 (WI3) Arbeiter → „Bauen“ → Bauernhof → Karte antippen (gelber Rahmen = passt, rot = blockiert) → „Hier bauen“ → Gerüst wächst
- [ ] 10.9 (WI3) Turm schießt auf Gegner in der Nähe; Bauernhof erhöht Nahrung und Einheiten-Grenze
- [ ] 10.10 (WI3) Neu laden → Gebäude, Arbeiter und Vorräte sind noch da

## TP11 – Armeen, Ansichten, Teilen (ca. 10 Min)
Stories: AR1–AR3, ZA1–ZA2, RW1–RW2
- [ ] 11.1 (AR1) Kaserne bauen → antippen → Fußsoldat / Bogenschütze ausbilden
- [ ] 11.2 (AR2) Handy: Knopf „Armee“ (über dem Inventar) wählt alle Soldaten · PC: mit der linken Maustaste einen Rahmen ziehen
- [ ] 11.3 (AR2) Boden antippen → Gruppe läuft in Formation; Gegner antippen → alle greifen an
- [ ] 11.4 (AR3) Ork-Festung oben rechts im Sumpf (lila Punkt auf der Minikarte): Orkhalle und Kriegslager
- [ ] 11.5 (AR3) Nach Kapitel 1: Die Orks sammeln sich und greifen alle paar Minuten an („Die Orks greifen an!“)
- [ ] 11.6 (AR3) Orkhalle zerstören → „Sieg!“; nach Neuladen bleibt sie zerstört
- [ ] 11.7 (ZA1) Herausgezoomt: unten Strategie-Leiste (Haupthaus, Arbeiter, Bauen, Kaserne, Armee) statt Fähigkeiten und Inventar
- [ ] 11.8 (ZA2) Zahnrad → „Spielstand kopieren“ → am PC „Spielstand einfügen“ → gleicher Stand
- [ ] 11.9 (RW1) Zahnrad → „Teilen“ → Teilen-Menü des Handys (sonst „Link kopiert“)
- [ ] 11.10 (RW2) Browser-Menü → „Zum Startbildschirm hinzufügen“ → startet wie eine App; einmal geladen auch im Flugmodus

**Geänderte Bedienung (kein Fehler):** Am PC schiebt die linke Maustaste die Karte nicht mehr (sie zieht jetzt den Auswahlrahmen). Karte schieben: mittlere Maustaste, Pfeiltasten oder Minikarte.
**Bekannte Grenzen:** Ohne WebGL (alte Geräte) fehlen Gebäude und Arbeiter in der Ansicht.

## TP12 – Riesige Karte und Handy-Auswahl (ca. 10 Min)
Stories: KA1, KA2, HA1 · Erwartete Version: **v0.56** oder höher
- [ ] 12.1 (KA1) Ganz herauszoomen: Man sieht einen großen Ausschnitt, nicht mehr die ganze Welt. Die Minikarte (größer) zeigt 4 Gebiete: Wald unten links, Sumpf unten Mitte, Gebirge oben (grau), Ödland rechts (sandfarben)
- [ ] 12.2 (KA1) Herausgezoomt auf die Minikarte tippen → die Kamera springt dorthin. Herangezoomt → der Held läuft hin
- [ ] 12.3 (KA1) Vom Wald nach Norden durch den Pass: Banner „Gebirge von Khazrim · Level 10–15“ und ein Lagerfeuer gleich dahinter
- [ ] 12.4 (KA1) Vom Sumpf nach Osten über die Furt: Banner „Ödland von Gor“, ein Lagerfeuer. Neue, harte Gegner: Frostwolf, Bergtroll, Steingolem, Warg, Ork-Krieger, Ork-Schütze
- [ ] 12.5 (KA1) Die Ork-Festung steht jetzt ganz im Osten des Ödlands (lila Punkt auf der Minikarte)
- [ ] 12.6 (KA2) Ruckelt es beim Herauszoomen oder Schieben? (Herausgezoomt werden Bäume und Figuren einfacher gezeichnet – Absicht)
- [ ] 12.7 (HA1) Herausgezoomt eigene Soldaten einzeln antippen → jeder kommt zur Auswahl dazu (gelber Ring). Nochmal antippen → wieder weg
- [ ] 12.8 (HA1) Schnell zweimal auf einen Soldaten tippen → alle sichtbaren Soldaten dieses Typs sind gewählt
- [ ] 12.9 (HA1) Boden antippen → alle Gewählten laufen hin. Knopf „✕ 5“ (Zahl = Auswahl) leert die Auswahl

## TP13 – Komplexere Wirtschaft (ca. 10 Min)
Stories: WK1–WK4
Hinweis: Ein alter Spielstand behält die Vorräte, aber Basis und Arbeiter starten neu (die Karte ist neu).
- [ ] 13.1 (WK1) Oben stehen jetzt 6 Werte: Gold, Holz, Nahrung, Stein (grau), Eisen (dunkel mit Orange), Einheiten
- [ ] 13.2 (WK1) Links neben dem Lager liegt ein Steinbruch: Arbeiter wählen → Steinbruch antippen → er bringt Stein
- [ ] 13.3 (WK2) Goldmine oder Steinbruch ohne Arbeiter antippen → „Noch … von …“. Weitere Vorkommen sind auf der Minikarte als kleine Punkte zu sehen (gelb Gold, grau Stein, orange Eisen)
- [ ] 13.4 (WK2) Arbeiter länger Holz fällen lassen → nach 6 Ladungen verschwindet der Baum. Der Arbeiter geht allein zum nächsten
- [ ] 13.5 (WK2) „Bauen“ zeigt jetzt auch Schmiede („ab Festung“, gesperrt) und Haupthaus (zweites Lager für Rohstoffe)
- [ ] 13.6 (WK3) Haupthaus antippen → „→ Festung“ (150 Holz, 200 Stein, 100 Gold). Nach 45 s: Ecktürme, mehr Leben, Banner „Festung fertig“. Danach geht „→ Burg“ (braucht Eisen)
- [ ] 13.7 (WK4) Mit Festung eine Schmiede bauen → „Waffen I“ und „Rüstung I“ erforschen. Stufe III ist erst mit Burg möglich
- [ ] 13.8 (WK4) Zahnrad → Werte → Seite „Armee“: Der Schaden steigt mit der Waffen-Stufe
- [ ] 13.9 Neu laden → Stein, Eisen, Ausbaustufe, Forschung und gefällte Bäume sind noch so

## TP14 – Rassen-Armeen (ca. 10 Min)
Stories: RA1–RA5
Tipp: Die Rasse von **Held 1** bestimmt die Armee. Im Editor (Knopf „Held“) die Rasse wechseln, um andere Truppen zu sehen.
- [ ] 14.1 (RA5) Kaserne antippen: Es gibt 4 Truppen der eigenen Rasse. Truppe 3 „ab Festung“, Truppe 4 „ab Burg“
- [ ] 14.2 (RA1) Mensch: Fußsoldat, Bogenschütze, Ritter (schnell, „Ansturm!“ = erster Schlag doppelt), Priesterin (heilt, grüne +Zahlen)
- [ ] 14.3 (RA2) Zwerg: Axtkämpfer, Armbrust, Kanone (Rohr auf Rädern, trifft mehrere), Runenschmied (repariert Gebäude, heilt)
- [ ] 14.4 (RA3) Elf: Klingentänzerin, Langbogen (sehr weit), Druidin (heilt, hält Gegner fest = Gegner wird hellblau), Baumhirte (Riese)
- [ ] 14.5 (RA4) Ork: Grunzer, Speerwerfer, Wolfsreiter (Ork auf Wolf, sehr schnell), Schamane („Kriegsruf!“ = schneller schlagen)
- [ ] 14.6 (RA5) Herausgezoomt: Die Strategie-Leiste hat rechts einen 6. Knopf mit der Spezialfähigkeit (Banner / Schildwall / Waldtarnung / Blutrausch). Danach zählt die Abklingzeit
- [ ] 14.7 (RA5) Haupthaus, Kaserne und Bauernhof haben die Farben der Rasse (Mensch rot, Zwerg grau, Elf grün/weiß, Ork braun)
- [ ] 14.8 (RA5) `…/fantasy-game/tools/armysim.html` öffnen → Tabelle Rasse gegen Rasse (Ziel: alle Werte 40–60 %)

## TP15 – Angriffs-Warnung (ca. 5 Min)
Stories: AW1 · Erwartete Version: **v0.57** oder höher
Tipp: Einen Arbeiter nahe an Wölfe schicken (z. B. Holz am Waldrand) – oder auf eine Ork-Angriffswelle warten.
- [ ] 15.1 Gegner trifft einen Arbeiter oder ein Gebäude → Warnton, roter Rand, „Angriff!“ über dem Ziel
- [ ] 15.2 Oben erscheint der rote Knopf „⚔ Zum Angriff“; der Ort pulsiert rot. Ist der Ort nicht im Bild, zeigt ein roter Pfeil dorthin
- [ ] 15.3 Arbeiter in der Nähe laufen zum Haupthaus und arbeiten nach ein paar Sekunden von selbst weiter
- [ ] 15.4 Knopf antippen → Kamera springt hin, beide Helden und die Armee laufen zum Angreifer
- [ ] 15.5 Wird nur der Held im Kampf getroffen, kommt **keine** Warnung

## TP16 – Proportionen (ca. 3 Min)
Stories: PR1 · Erwartete Version: **v0.58** oder höher
- [ ] 16.1 Zahnrad → „Proportionen: WC3“ antippen → wird „LoL“: Figuren kleiner, mehr Umgebung im Bild, Gebäude wirken größer
- [ ] 16.2 In LoL kämpfen und Truppen antippen: Alles bleibt gut treffbar, Lebensbalken sitzen über den Köpfen
- [ ] 16.3 Neu laden → die Wahl bleibt; nochmal antippen → zurück zu WC3
- [ ] 16.4 Gefühl: Welche Proportion willst du behalten?

## TP17 – Truhe und Ausrüstung (ca. 6 Min)
Stories: TR1–TR3 · Erwartete Version: **v0.59** oder höher
- [ ] 17.1 (TR1) Über „Held / Talente / Log“ gibt es eine Reihe mit goldenem Rahmen: Waffe, Rüstung, Schuhe, Schmuck. Dein alter Spielstand: je Platz ist das erste Teil angelegt, doppelte Kettenhemden liegen im Rucksack
- [ ] 17.2 (TR1) Kettenhemd im Rucksack zählt nicht mehr (Leben zählt nur einmal). Teil im Rucksack antippen = anlegen (Getragenes kommt in den Rucksack); Angelegtes antippen = in den Rucksack
- [ ] 17.3 (TR2) Im Lager südwestlich vom Feuer steht eine „Truhe“ (auch neben dem Haupthaus). Antippen → Held läuft hin, Fenster geht auf
- [ ] 17.4 (TR2) „Alles ablegen“ legt Ersatz-Ausrüstung in die Truhe, Tränke bleiben. Truhe antippen holt in den Rucksack
- [ ] 17.5 (TR3) „Set 1 speichern“, andere Teile anlegen, „Set 1 anlegen“ → alte Teile kommen zurück (aus Rucksack oder Truhe)
- [ ] 17.6 Neu laden → Truhe, Sets und Angelegtes sind noch so; Held 2 hat eigene Sets, teilt aber die Truhe

## TP18 – Fähigkeiten zielen (ca. 5 Min)
Stories: ZF1 · Erwartete Version: **v0.60** oder höher
- [ ] 18.1 Q-Knopf gedrückt halten und wegziehen → am Boden erscheint eine weiße Bahn in Zugrichtung; loslassen → Schuss fliegt gerade dorthin
- [ ] 18.2 Daneben zielen → Schuss fliegt vorbei (Gegner kann ausweichen); Krieger-Hieb gezielt ohne Gegner vorne → „Daneben“
- [ ] 18.3 E ziehen: Krieger stürmt in die Richtung und trifft den ersten Gegner; Jäger/Magier springen in die Richtung
- [ ] 18.4 R ziehen (Pfeilhagel/Meteor): roter Kreis; je weiter gezogen, desto weiter weg
- [ ] 18.5 Kurz tippen → wie bisher automatisch aufs nächste Ziel. W (Heilen/Frost) wirkt immer rundum
- [ ] 18.6 PC: Maus auf eine Stelle, Taste Q/E/R → zielt dorthin

## TP19 – Schlacht: eine Stadt angreifen (ca. 10 Min)
Stories: LM1–LM5 · Erwartete Version: **v0.61** oder höher
Tipp: Grünzahn liegt im Nordwesten des Waldes (Minikarte: dunkle Punkte = feindliche Gebäude).
- [ ] 19.1 (LM1) Herausgezoomt: Es gibt 4 Städte mit Namen (Grünzahn, Moorfang, Felsenschlund, Gor = Ork-Festung). Jede hat Halle, Kaserne, 3 Wachtürme und 2 Ork-Häuptlinge
- [ ] 19.2 (LM1) Herausgezoomt die Halle antippen → Fenster mit Stufe, Türmen und Knopf „⚔ Angreifen“
- [ ] 19.3 (LM2) „Angreifen“ → Kriegslager (Zelt mit Palisade) steht ca. 30 Felder vor der Stadt; oben läuft „Welle in … s“
- [ ] 19.4 (LM4) Hereinzoomen, Knopf „⌂ Rückruf“ (links neben Q) → 4 s stillstehen, dann sind beide Helden am Kriegslager. Bewegen oder Treffer bricht ab. PC: Taste B
- [ ] 19.5 (LM2) Alle 30 s laufen auf 3 Wegen Vasallen von dir und von der Stadt los und kämpfen in der Mitte. Gold („+14“) gibt es nur, wenn dein Held den letzten Schlag macht
- [ ] 19.6 (LM2) Türme schießen zuerst auf Vasallen; greifst du einen Häuptling an, schießt der Turm auf dich
- [ ] 19.7 (LM3) Die Häuptlinge kämpfen mit, werfen eine Axt (man kann ausweichen), heilen sich, fliehen bei wenig Leben und kommen nach dem Tod wieder
- [ ] 19.8 (LM4) Am Kriegslager heilen die Helden schnell; Kriegslager antippen → Händler
- [ ] 19.9 (LM5) Halle zerstören → „Sieg über …“ mit Dauer, Kills, Gold; ein Gegenstand liegt in der Truhe. Die Stadt bleibt 20 Min zerstört (auch nach Neuladen)
- [ ] 19.10 (LM5) Fällt das Kriegslager → „Niederlage“; Level und Gold bleiben

## TP20 – Tippen und Bildgröße (ca. 3 Min, Handy)
Stories: FX1, FX2 · Erwartete Version: **v0.63** oder höher
- [ ] 20.1 Herangezoomt aufs Haupthaus, auf Händler-Nähe und neben die Truhen tippen → Held läuft jedes Mal hin (kein Fenster springt auf)
- [ ] 20.2 Direkt vor der Truhe stehen und sie antippen → Truhen-Fenster öffnet
- [ ] 20.3 Herausgezoomt ein Gebäude antippen (Fenster), hereinzoomen, daneben tippen → Fenster zu und Held läuft
- [ ] 20.4 Seite nach unten/oben wischen, sodass die Adressleiste ein-/ausfährt → Bild bleibt unverzerrt, Tipp trifft weiter
- [ ] 20.5 Unten: „Rückruf“ steht über der Versionsnummer, Ausrüstungs-Namen passen in die Kästchen
- [ ] 20.6 (FX2) Mit Elfen-Held: Haupthaus hat weiße Wände und ein türkises Sechseck-Dach, wirkt nicht mehr platt

## TP21 – Neue Grafik mit three.js (ca. 5 Min, Handy und PC)
Stories: NG1 · Erwartete Version: **v0.64** oder höher
- [ ] 21.1 Bild ist scharf (keine groben Pixel mehr in der Welt), Licht weich
- [ ] 21.2 Figuren, Bäume und Häuser werfen Schatten nach rechts unten; beim Laufen flimmern die Schatten nicht
- [ ] 21.3 Tippen/Rechtsklick, Zoomen, Minikarte, Strategie-Ansicht und eine Schlacht funktionieren wie vorher
- [ ] 21.4 Läuft flüssig. Falls es am Anfang kurz ruckelt: nach ca. 10 s sollte es flüssiger werden (Spiel senkt selbst die Qualität)
- [ ] 21.5 Sag mir, welches Handy du hast und ob die Schatten nach 30 s noch da sind

## TP22 – Welt mit Texturen (ca. 4 Min)
Stories: NG2 · Erwartete Version: **v0.65** oder höher
- [ ] 22.1 Boden hat Muster (Gras, Waldboden, Fels mit Rissen, Sand, Ödland rissig) statt einfarbiger Flächen; keine sichtbaren Kästchen
- [ ] 22.2 Übergänge zwischen Bodenarten sind weich und unregelmäßig; am Wasser liegt ein Sandstrand
- [ ] 22.3 Wasser bewegt sich (Wellen, Glanz), am Ufer heller Schaum
- [ ] 22.4 Tannen haben drei Stufen und wiegen sich leicht im Wind
- [ ] 22.5 Dächer zeigen Ziegel, Felsen Risse, Holz Bretter; Figuren bleiben glatt
- [ ] 22.6 Läuft weiter flüssig (wie bei TP21)


## TP23 – Arbeiter schicken, ruhiger Wald (ca. 4 Min)
Stories: FX3, FX4, FX5, FX7 · Erwartete Version: **v0.69** oder höher
- [ ] 23.1 Herangezoomt (Held-Ansicht): Arbeiter antippen → Goldmine antippen → Arbeiter laufen hin, pendeln zum Haupthaus, „+10 Gold“ erscheint
- [ ] 23.2 Dasselbe mit Wald → „+10 Holz“; ist der Baum weg, nimmt der Arbeiter den nächsten
- [ ] 23.3 Ohne gewählten Arbeiter läuft der Held beim Tippen wie gewohnt
- [ ] 23.4 Rund ums Haupthaus ist Platz: kein Ork, die ersten Wölfe erst ein Stück entfernt
- [ ] 23.5 Im ganzen Wald nur Wölfe und weit draußen Goblins – keine Orks oder Trolle; die Ork-Stadt Grünzahn liegt jetzt im Sumpf (Südwesten)
- [ ] 23.6 Kapitel 1 geht weiter: Späher Rokk steht Richtung Westen/Grukk, Goblin-Bögen sammelbar
- [ ] 23.7 Herangezoomt: Haupthaus antippen → Menü mit „Arbeiter“ → Arbeiter wird gebaut (50 Nahrung); Tipp auf freien Boden schließt das Menü, der Held läuft
- [ ] 23.8 Steinbruch liegt gleich neben dem Lager, Name steht darüber; antippen → „Arbeiter schicken“ → Arbeiter geht hin, „+10 Stein“ am Haupthaus

## TP24 – Auswahl und A-Klick (ca. 5 Min)
Stories: FX8, FX9 · Erwartete Version: **v0.70** oder höher
- [ ] 24.1 Arbeiter A antippen, dann Arbeiter B → nur B ist gewählt; B nochmal → nichts gewählt
- [ ] 24.2 Doppeltipp auf einen Soldaten → alle sichtbaren Soldaten gewählt
- [ ] 24.3 Knopf „A“ unten links (über Waffe/Rüstung) antippen → wird rot, „Ziel tippen“
- [ ] 24.4 Dann knapp neben einen Wolf tippen → Held greift den Wolf an
- [ ] 24.5 A, dann hinter ein Wolfsrudel auf den Boden tippen → Held läuft, kämpft unterwegs, läuft danach weiter
- [ ] 24.6 Kiten mit der Jägerin: A + Gegner, nach dem Schuss wegtippen, wieder A + Gegner – fühlt sich flüssig an?
- [ ] 24.7 PC: Taste A + Linksklick wirkt genauso; Esc bricht ab

## TP25 – Karte mit Struktur (ca. 6 Min)
Stories: GT3 · Erwartete Version: **v0.72** oder höher
- [ ] 25.1 Beim ersten Start mit altem Spielstand: Banner „Neue Karte – Gebäude und Einheiten wurden erstattet“, Rohstoffe sind höher
- [ ] 25.2 Herausgezoomt: Erdwege verbinden Lager, Lichtungen, Furten und Pässe; dazwischen dichter Wald (nicht mehr wild durcheinander)
- [ ] 25.3 Minikarte zeigt die Wege hell
- [ ] 25.4 Mitten in dichten Wald laufen geht nicht; am Waldrand schon
- [ ] 25.5 Arbeiter zum Wald schicken: er fällt Randbäume, nach und nach wird der Wald lichter
- [ ] 25.6 Gegnerlager liegen auf Lichtungen neben den Wegen
- [ ] 25.7 Gefällt dir die Dichte? (mehr/weniger Wald, breitere Wege, weniger Wege?)

## TP26 – Figuren wie Warcraft 3 (ca. 6 Min)
Stories: NG3 · Erwartete Version: **v0.74** oder höher
- [ ] 26.1 Hineinzoomen: Held, Arbeiter, Händler, Hauptmann sind wuchtige 3D-Figuren (großer Kopf, dicke Hände), keine Klötzchen mehr
- [ ] 26.2 Dein Held hat einen leuchtenden Kreis in seiner Farbe unter den Füßen und einen Umhang, der beim Laufen nach hinten weht
- [ ] 26.3 Laufen, Angreifen (Schwerthieb, Zauber/Schuss) und Stehen sehen unterschiedlich aus; Arbeiter hacken mit der Axt
- [ ] 26.4 Ein Gegner (z. B. Goblin) fällt beim Sterben um, statt einfach zu verschwinden
- [ ] 26.5 Waffe passt zur Klasse: Krieger Schwert, Jäger Bogen, Magier Stab mit leuchtender Kugel
- [ ] 26.6 Zwerg mit Kopf „Helm“: Wikinger-Helm; mit Rüstung angelegt: Schulterplatten
- [ ] 26.7 Weit herausgezoomt: wieder die einfachen Figuren (schnell); läuft das Spiel auf dem Handy flüssig?
- [ ] 26.8 Näher an Warcraft 3 als v0.73 (kleiner Kopf, lange Beine, Stiefel, langer Umhang mit Goldrand)?
- [ ] 26.9 Gefällt dir der Stil? Welche Figur passt nicht (z. B. Troll als Zombie)?

## TP27 – Eigene Figuren per Code (ca. 6 Min)
Stories: NG3b · Erwartete Version: **v0.75** oder höher
- [ ] 27.1 Hineinzoomen: Held und Truppen sind neue Figuren mit kleinem Kopf, breiter Brust, großen Schulterplatten, großen Fäusten und Stiefeln
- [ ] 27.2 Wirkt der Detailgrad jetzt eher wie Warcraft 3 (kein Baukasten mehr)?
- [ ] 27.3 Laufen, Angreifen, Zaubern, Stehen und Sterben sehen weiter richtig aus (keine abgerissenen Arme/Beine)
- [ ] 27.4 Held im Editor umstellen: Helm / Haare / Kapuze, Bart an/aus, Rasse (Zwerg mit Hörnerhelm und Bart, Elf mit spitzen Ohren, Ork mit Hauern)
- [ ] 27.5 Klasse wechseln: Krieger in Rüstung, Jäger mit Kapuze und Köcher, Magier in Robe mit Stab
- [ ] 27.6 Teamfarbe auf Wappenrock, Robe, Umhang; Gegner behalten ihre Farben
- [ ] 27.7 Gegner: Ork mit Stachel-Schultern, Goblin mit langen Ohren, Troll blau mit Irokese, Ghul gebückt mit Krallen, Hexe mit spitzem Hut
- [ ] 27.8 Läuft es auf dem Handy so flüssig wie v0.74?
- [ ] 27.9 Welche Figur gefällt dir am wenigsten?

## TP28 – Schatten zurück und neue Bäume (ca. 5 Min)
Stories: NG3c, NG7 · Erwartete Version: **v0.76** oder höher
- [ ] 28.1 Auf dem Handy: Figuren, Häuser und Bäume werfen wieder Schatten (auch wenn sie vorher weg waren)
- [ ] 28.2 Zahnrad → „Schatten: an/aus“ schaltet sie um; nach Neuladen bleibt deine Wahl
- [ ] 28.3 Ein paar Minuten spielen: Die Schatten verschwinden nicht von selbst
- [ ] 28.4 Wald: Tannen mit hängenden, gezackten Zweigen, dazwischen ein paar Laubbäume; tote Bäume im Sumpf mit krummen Ästen
- [ ] 28.5 Die Kronen wiegen sich leicht im Wind
- [ ] 28.6 Arbeiter fällt einen Baum: Der Baum verschwindet
- [ ] 28.7 Läuft es mit Schatten und Bäumen noch flüssig? Wenn nicht: Ist es mit „Schatten: aus“ besser?
- [ ] 28.8 Gefallen dir die Bäume? Zu groß, zu klein, zu viele Laubbäume?

## TP29 – Ork-Angriffe (ca. 6 Min)
Stories: FX10 · Erwartete Version: **v0.77** oder höher
- [ ] 29.1 Nach Kapitel 1 etwa 2 min warten: Meldung „Die Orks ziehen los!“ mit Anzahl und Ankunftszeit
- [ ] 29.2 Nach ungefähr der angezeigten Zeit: „Die Orks sind da!“ mit Warnton, und Orks kommen aus dem Osten an deine Basis
- [ ] 29.3 Die Orks greifen Gebäude und Truppen an; deine Armee kann sie besiegen
- [ ] 29.4 Ist jetzt klar, was bei einem Ork-Angriff passiert?

## TP30 – Ruhe neben eigenen Gebäuden (ca. 4 Min)
Stories: FX11 · Erwartete Version: **v0.78** oder höher
- [ ] 30.1 Neben die Eisenader eine Baustelle setzen (z. B. Bauernhof oder Turm), die Wölfe dort besiegen
- [ ] 30.2 Eine Minute warten: An der Eisenader erscheinen keine Wölfe mehr
- [ ] 30.3 Spiel neu laden: Die Wölfe stehen nicht wieder an der Eisenader
- [ ] 30.4 Wölfe weit weg von deinen Gebäuden kommen weiter nach 30 s wieder

## TP31 – Kugel-Test: nur Mechanik (ca. 10 Min)
Stories: NT1 · Erwartete Version: **v0.80** oder höher · direkt: https://schakal2.github.io/fantasy-game/probe.html (oder Zahnrad → „Kugel-Test (Mechanik)“)
- [ ] 31.1 Karte: 2 Basen in den Ecken, 3 Wege, ein Fluss quer durch die Mitte, Türme und Kerne als Zylinder
- [ ] 31.2 Rechtsklick (Handy: Tippen) läuft; Rechtsklick auf Rot greift an; A + Linksklick greift im Vorbeigehen an; S hält an
- [ ] 31.3 Q Geschoss zum Mauszeiger (weicht man aus?), W Schild, E Sprung, ab Stufe 6 R Einschlag
- [ ] 31.4 Ab 0:08 und dann alle 30 s laufen Vasallen; Gold nur für den letzten Schlag
- [ ] 31.5 Ein roter Held unter dem eigenen Turm angreifen: Der Turm schießt auf dich
- [ ] 31.6 B Rückruf (4 s), in der Basis mit 1/2/3 (Handy: Knöpfe) kaufen
- [ ] 31.7 Ein Spiel bis zum Ende: Kern zerstört → Sieg oder Niederlage, Klick startet neu
- [ ] 31.9 (v0.80) Heilquelle ist nur noch der kleine Kreis in der Ecke hinter dem Kern; vor dem Kern heilt nichts mehr, die gegnerische Basis ist einnehmbar
- [ ] 31.8 Wichtigste Frage: Macht die reine Mechanik Spaß? Was fehlt, was nervt?

## TP32 – Vier Helden (ca. 10 Min)
Stories: NT2 · Erwartete Version: **v0.81** oder höher · https://schakal2.github.io/fantasy-game/probe.html
- [ ] 32.1 Vor dem Spiel: 4 Karten (Brann, Ysra, Kael, Moro) mit Rolle und Fähigkeiten; Antippen/Klicken oder 1–4 wählt
- [ ] 32.2 Unter Q/W/E/R stehen die Namen der Fähigkeiten; zum Start blinkt der Laden mit „Kaufen: …“
- [ ] 32.3 Jeden Helden einmal spielen und alle 4 Fähigkeiten ausprobieren (R ab Stufe 6)
- [ ] 32.4 Über den Kugeln stehen Namen; „betäubt“, „festgehalten“, „verlangsamt“ erscheinen, wenn es passiert
- [ ] 32.5 Die Bots nutzen ihre Fähigkeiten (Brann stürmt an, Kael legt Fallen, Moro ruft Irrlichter)
- [ ] 32.6 Wichtigste Frage: Fühlen sich die vier unterschiedlich an? Welcher macht am meisten Spaß, welcher nervt?

## TP33 – Dschungel (ca. 10 Min)
Stories: NT3 · Erwartete Version: **v0.82** oder höher · https://schakal2.github.io/fantasy-game/probe.html
- [ ] 33.1 Bei der Heldenwahl unten „Rolle: Mitte (Weg) / Dschungel“; einmal Dschungel wählen
- [ ] 33.2 Grüne Pfade zwischen den Wegen; ab 0:35 Wölfe und Waldgeister, ab 0:45 Glutbestie und Quellgeist (Namen über den Monstern)
- [ ] 33.3 Monster greifen erst an, wenn du sie angreifst; ziehst du sie weit weg, laufen sie zurück und heilen sich
- [ ] 33.4 Glutbestie besiegen: über der Leiste „Glut 90 s“ (mehr Schaden); Quellgeist: „Quelle“ (Fähigkeiten laden schneller)
- [ ] 33.5 Ab 2:00 Flussgeist (unten rechts im Fluss, +150 Gold fürs Team), ab 3:00 Steinwächter (oben links, Team 3 min stärker)
- [ ] 33.6 Der gegnerische Dschungel-Bot räumt Lager und überfällt dich manchmal auf deinem Weg
- [ ] 33.7 Wichtigste Frage: Macht der Dschungel das Spiel besser? Zu groß, zu klein, zu viele Lager?


## TP34 – Code-Texturen: Krieger und Haupthaus (ca. 5 Min)
Stories: CT1 · Erwartete Version: **v0.83** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 34.1 Ganz an deinen Krieger und das Haupthaus heranzoomen
- [ ] 34.2 Krieger: Rüstung hat Platten-Kanten, Kratzer, Nieten; unter dem Rock ein Kettenhemd aus Ringen
- [ ] 34.3 Haupthaus: unten Steinquader mit dunklen Fugen, darüber Fachwerk, Dach mit Schindeln; unten am Boden dunkler
- [ ] 34.4 Menü (Zahnrad) → „Code-Texturen: an (ausschalten)“ → Seite lädt neu, alles wie vorher; wieder einschalten
- [ ] 34.5 Läuft es so flüssig wie vorher?
- [ ] 34.6 Wichtigste Frage: Mehr davon (alle Figuren und Gebäude)? Zu unruhig, zu dunkel, zu wenig?

## TP35 – Städtekrieg (ca. 10 Min)
Stories: NT4 · Erwartete Version: **v0.84** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 35.1 Herauszoomen, eine Ork-Stadt antippen (z. B. Grünzahn) → „⚔ Krieg erklären“; oben erscheint „⚔ Grünzahn · Welle in … s · Türme 3/3“
- [ ] 35.2 Alle 30 s laufen Vasallen aus deiner Kaserne (ohne Kaserne: Haupthaus) los; die Nahrung sinkt um 15 je Welle
- [ ] 35.3 Mit der Welle zu einem Turm: Der Turm schießt auf die Vasallen, nicht auf dich – außer du schlägst einen Häuptling oder bist allein; dann wird jeder Schuss stärker
- [ ] 35.4 Halle angreifen, solange alle Türme stehen → „erst einen Turm zerstören“
- [ ] 35.5 Einer zweiten Stadt den Krieg erklären: zwei Zeilen oben; „☮ Frieden“ im Stadt-Fenster beendet einen Krieg
- [ ] 35.6 Nahrung auf fast 0: Wellen werden kleiner, oben steht „Vasallen fehlen (Nahrung)“
- [ ] 35.7 Wichtigste Frage: Macht Türme-Einreißen jetzt Spaß? Zu chaotisch mit mehreren Kriegen?

## TP36 – Arbeiter merken sich ihre Arbeit (ca. 3 Min)
Stories: FX12 · Erwartete Version: **v0.85** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 36.1 Einen Arbeiter zur Goldmine schicken, einen zum Holzfällen, einen auf eine Baustelle
- [ ] 36.2 Seite neu laden (oder App schließen und wieder öffnen)
- [ ] 36.3 Alle drei machen weiter, was sie vorher gemacht haben; wer etwas trug, liefert es zuerst ab

## TP37 – Heldenzauber, Zustände, Buffs (ca. 10 Min)
Stories: HZ1, ST1/KP1, WB1 · Erwartete Version: **v0.86** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 37.1 Herangezoomt: links neben Q W E R stehen zwei kleine Knöpfe D und F und ein Stift
- [ ] 37.2 Stift antippen: Liste mit 8 Zaubern; erst einen für D wählen, dann einen für F; unten steht das Passiv deiner Klasse
- [ ] 37.3 D und F im Kampf benutzen (z. B. Sprung zum Fliehen, Brandmal auf einen Gegner): lange Abklingzeit läuft im Knopf
- [ ] 37.4 Krieger: Hieb macht den Gegner „langsam“, Ansturm „betäubt“. Magier: Feuerball → „brennt“
- [ ] 37.5 Im Sumpf einen Sumpfgolem („◆ Quelle“) oder im Gebirge einen Bergtroll („◆ Glut“) besiegen: rechts über den Knöpfen steht die Stärkung mit Restzeit
- [ ] 37.6 Wichtigste Frage: Fühlt sich der Held jetzt mehr nach LoL an? Welche Zauber fehlen dir?

## TP38 – Beschwörer (ca. 5 Min)
Stories: KL4 · Erwartete Version: **v0.87** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 38.1 „Held“ → Klasse „Beschwörer“ wählen (Talente werden zurückgesetzt)
- [ ] 38.2 W ruft 2 Irrlichter, die mitlaufen und schießen; nochmal W → 4, mehr werden es nicht
- [ ] 38.3 E tauscht deinen Platz mit einem Begleiter; Q heilt die Begleiter
- [ ] 38.4 Ab Level 6: R ruft den Seelengolem
- [ ] 38.5 Wichtigste Frage: Spielt er sich wirklich anders als die anderen drei?

## TP39 – Code-Texturen für alles (ca. 5 Min)
Stories: CT2 · Erwartete Version: **v0.89** oder höher · https://schakal2.github.io/fantasy-game/
- [ ] 39.1 Startet das Spiel noch schnell genug (es rechnet jetzt ca. eine halbe Sekunde länger)?
- [ ] 39.2 Boden: dunkleres, gemaltes Gras mit Büscheln; Weg mit Steinen und dunkler Kante
- [ ] 39.3 Gebäude: Kaserne, Turm, Schmiede, Bauernhof haben Steine, Schindeln, Stroh; Haupthaus mit hellem Putz
- [ ] 39.4 Figuren: Orks, Trolle, Arbeiter, Magier haben gemalte Haut, Leder, Stoff
- [ ] 39.5 Beim Laufen und Zoomen: flimmert etwas? Läuft es so flüssig wie vorher?
- [ ] 39.6 Menü → „Code-Texturen“ aus und wieder an: Welcher Look gefällt dir besser? Was ist zu dunkel, zu bunt, zu unruhig?

## TP40 – Stadt einnehmen und Ork-Überfälle (ca. 10 Min)
Story NT5, FX13 · v0.90
1. Spiel starten und warten: Unten in der Mitte erscheint „☠ Ork-Überfall in …“. Nach 3 min kommen 2 Orks zum Haupthaus.
2. Mit dem Helden zu Grünzahn laufen (Sumpf). Nahe der Stadt erscheint oben der rote Knopf „⚔ Krieg gegen Grünzahn“. Antippen: Krieg beginnt, Vasallen kommen.
3. Halle angreifen, solange alle Türme stehen: Text „erst einen Turm zerstören“.
4. Mit den Vasallen auf einem Weg erst den äußeren, dann den inneren Turm zerstören. Danach nimmt die Halle Schaden.
5. Die Ork-Kaserne neben der Halle zerstören: Meldung „Ork-Kaserne gefallen!“, ab der nächsten Welle läuft je Weg ein großer Belagerer mit, in der Kriegszeile steht ★.
6. Halle zerstören: „Grünzahn eingenommen!“. Dort steht ein Haus mit deiner Fahne und dem Namen „(eingenommen)“. Gold steigt langsam.
7. Seite neu laden: Grünzahn ist weiter eingenommen.
8. Krieg gegen Moorfang erklären: Die Vasallen starten jetzt in Grünzahn.

## TP41 – Häuptlinge, zwei Türme, Laden (ca. 10 Min)
Story NT6, NT7, LD1 · v0.91
1. Zu Grünzahn laufen und Krieg erklären. Vor der Stadt stehen je Weg zwei Türme hintereinander (oben in der Zeile „Türme 6/6“).
2. Inneren Turm angreifen, solange der äußere steht: Text „erst den äußeren Turm“.
3. Auf jedem Weg kommt ein Häuptling. Zira (Weg mit der Speerwerferin) schießt aus der Ferne und weicht zurück, wenn du nah herangehst. Ihr Speer macht dich kurz langsam.
4. Fühlen: Wirken die Häuptlinge wie ein Gegenspieler? Zu stark, zu schwach?
5. Stadt einnehmen (beide Türme eines Wegs, dann Halle).
6. Am Außenposten erscheint oben der Knopf „Laden“. Antippen, „+4 Schaden“ kaufen: Gold sinkt um 100, der nächste Kauf kostet 150.
7. Seite neu laden: Der Kauf ist noch da (Held-Fenster zeigt den höheren Schaden).

## TP42 – Dauerhafte Partie (ca. 10 Min)
Story DP1 · v0.92
1. Spiel starten, 3 min warten: Meldung „Grünzahn greift an!“. Am Boden laufen vom Haupthaus drei Punkt-Reihen los (rot). Oben steht „deine Türme 0/0/0“.
2. Ohne Turm: Je Weg kommt ein einzelner Ork-Vasall. Arbeiter ohne Auftrag laufen hin und kämpfen.
3. Einen Turm direkt neben eine Punkt-Reihe bauen: Die Punkte werden orange, oben steht z. B. 0/1/0. Es kommen 3 Orks, die Verteidiger gehen zum Turm.
4. Zweiten Turm an denselben Weg bauen: Punkte grün, mit der nächsten Welle laufen 5 eigene Vasallen los.
5. Fühlen: Ist klar, wo ein Weg verläuft und zu welchem Weg ein Turm zählt?
6. Fällt ein Turm, laufen auf dem Weg keine eigenen Vasallen mehr und die Ork-Welle wird kleiner.


## TP43 – Gelände mit Höhen (ca. 5 Min)
Story GT1 · v0.93
1. Spiel starten und herumlaufen: Der Boden hat Stufen. Hänge sind dunkle Felsbänder mit heller Oberkante.
2. Einen Hang hinauf- und hinunterlaufen: Der Held steht auf dem Boden, die Kamera geht weich mit.
3. Auf einen Punkt am Hang tippen: Der Held läuft genau dorthin.
4. Flüsse und Seen liegen tiefer als das Land drumherum.
5. Haupthaus, Lager und Ork-Städte stehen auf ebenem Boden.
6. Fühlen: Sind die Höhen stark genug? Ruckelt es auf dem Handy?

## TP44 – LoL-Regeln im Krieg (ca. 8 Min)
Story LR2 · v0.94
1. Im Krieg oben lesen: Spielzeit und „K/T/V“. Einen Vasallen mit dem letzten Schlag töten: V steigt.
2. Die 3. Welle abwarten: Ein großer Katapult-Vasall läuft mit. Letzter Schlag auf den der Orks gibt 40 Gold.
3. Neben einem Weg steht ein Büschel hohes Gras. Hineinlaufen: „versteckt“ erscheint, Ork-Vasallen laufen vorbei.
4. Aus dem Busch zuschlagen: Du bist 2 s sichtbar.
5. Ork-Kaserne zerstören, 5 min warten: Sie steht wieder, die Belagerer bleiben aus.

## TP45 – Ansagen und Kriegssegen (ca. 8 Min)
Story AN1, KS1 · v0.96
1. Im Krieg den ersten Häuptling besiegen: „Erstes Blut!“. Zwei kurz nacheinander: „Doppelkill!“.
2. Einen Ork-Turm zerstören: „Turm zerstört!“ mit dem Namen des Wegs.
3. Im Krieg sterben: Meldung mit Wartezeit, sie wächst mit der Stufe.
4. Im Krieg einen Steingolem (Gebirge) besiegen: „Kriegssegen!“, deine Vasallen haben mehr Leben, in der Kriegszeile steht ✦.

## TP46 – Farbabgleich (ca. 3 Min)
Story FA1 · v0.98
1. Spiel öffnen: Gras ist olivgrün, Erde braun, Bäume dunkler, die Bildränder leicht dunkler.
2. Menü (Zahnrad) → „Farbabgleich: an (ausschalten)“: das alte, buntere Bild erscheint. Wieder einschalten.
3. Figuren und Lebensbalken heben sich klarer vom Boden ab als vorher.

## TP47 – Stadtboden und ruhiger Boden (ca. 5 Min)
Story SP1, BR1 · v0.99
1. Im Dorf: um das Haupthaus liegen helle Steinplatten mit blau leuchtenden Linien, die langsam pulsieren.
2. Zu einer Ork-Stadt laufen: dunkler Steinboden mit roten Linien, auch unter den Türmen.
3. Eine Stadt einnehmen: nach kurzer Zeit wird ihr Boden hell mit blauen Linien.
4. Auf einem Weg stehen: nur noch wenige Steine, der Rand zum Gras ist weich.

## TP48 – Stadt-Stufen (ca. 8 Min)
Story ST1 · v0.100
1. Über einer Ork-Stadt steht „(Stufe 5)“ statt „5–8“.
2. 10 Minuten spielen: die Stufe ist um 1 gestiegen.
3. Krieg erklären und Frieden schließen: Stufe +1.
4. Stadt einnehmen, am Außenposten den Laden öffnen: Knopf „▲ … ausbauen“ mit Preis. Kaufen: Stufe steigt, Gold sinkt.
5. Seite neu laden: Stufen sind noch da.

## TP49 – Wasser (ca. 3 Min)
Story WA1 · v0.101
1. An einen See laufen: runde Uferlinie, Sand am Rand, außen türkis, innen dunkelblau.
2. Am Ufer bewegt sich heller Schaum.
3. Über eine Furt laufen: der Held läuft auf Kieseln, nicht im Wasser.

## TP50 – Wald (ca. 3 Min)
Story BM1 · v0.102
1. Herauszoomen: der Wald zeigt hellere Laubhaine zwischen dunklen Tannen, kein gleichmäßiges Raster.
2. Heranzoomen: große und kleine Bäume stehen gemischt, Kronen sind oben heller.
3. Einen Baum fällen lassen: er verschwindet in Nah- und Fernsicht.
4. Läuft die Fernsicht auf dem Handy flüssig? (Bitte melden, wenn nicht.)

## TP51 – Felsen und Feuerschalen (ca. 4 Min)
Story FE1, FS1 · v0.104
1. Im Dorf stehen vier Schalen mit blau-weißer, flackernder Flamme und Lichtschein am Boden.
2. An einer Ork-Stadt brennen die Schalen rot-orange, auch neben jedem Turm.
3. Einen Ork-Turm zerstören: seine Schale verschwindet kurz darauf.
4. Ins Gebirge laufen: Felsen sind schiefe Brocken, keine Würfel.

## TP52 – Texte überlappen nicht (ca. 3 Min, Handy)
Story UI1 · v0.106
1. Herauszoomen und die Karte so schieben, dass „Glut“-Schilder oben links wären: über den Helden-Bildern steht nichts mehr.
2. Auf „Ork-Überfall in …“ warten: die Meldung steht oben, die Knöpfe unten sind frei.
3. Krieg erklären: die Kriegszeile passt zwischen Helden-Bilder und Zahnrad, die Unterzeile der Einblendung ist ganz lesbar.

## TP53 – Eigenleben der Helden (ca. 8 Min)
Story HK1 · v0.107
1. Krieg erklären und mit einem Helden auf einen Weg gehen: der andere läuft selbst auf einen anderen Weg, über ihm steht „⚔ kämpft selbst“.
2. Zuschauen: er kämpft mit den Vasallen, läuft nicht allein in einen Turm.
3. Hat er wenig Leben: „↩ zieht sich zurück“, kurz darauf kommt er wieder.
4. Den anderen Helden oben links antippen: er gehorcht sofort wieder dir, der bisherige kämpft jetzt selbst.
5. Menü → „Helden-Eigenleben: an (ausschalten)“: der freie Held bleibt stehen wie früher.

## TP54 – Große Gegenstände und Truhe (ca. 6 Min)
Stories IT1, TR4 · v0.109
1. Zum Händler am Lager: oben sind Reiter (Tränke, Waffe, Rüstung, Schuhe, Schmuck).
2. Langschwert kaufen, dann steht die Blutklinge grün für 330 statt 450 da. Kaufen: das Schwert ist weg, die Blutklinge angelegt.
3. Kämpfen: mit Blutklinge heilt jeder Treffer etwas.
4. Truhe öffnen: gleiche Teile liegen auf einem Platz mit „×n“. „Überzählige verkaufen“ bringt Gold.
5. Im Außenposten: Laden → „Gegenstände“ öffnet denselben Händler.

## TP55 – Schadensrechnung wie in LoL (ca. 5 Min)
Story SB1 · v0.110
1. Truhe öffnen: unten stehen Rüstung, Magieresistenz, Zähigkeit, Durchschlag, Durchdringung, Krit, Zaubertempo.
2. Dornenpanzer anlegen: Rüstung steigt um 40, Treffer von Orks machen sichtbar weniger Schaden.
3. Schattendolch gegen einen Häuptling: Treffer machen mehr Schaden als mit dem Langschwert plus 6.
4. Eisensohlen anlegen und vom Speer eines Häuptlings treffen lassen: die Verlangsamung endet früher.

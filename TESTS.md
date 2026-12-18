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

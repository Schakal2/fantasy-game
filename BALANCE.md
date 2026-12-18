# Balance (BA3)

Gemessen mit `tools/balance.html` (Simulation mit den echten Spielwerten und der Schadensformel; ohne Talente, ohne Ausrüstung, ohne Laufwege/Ausweichen). Stand v0.49, 2026-12-18.

## Schaden pro Sekunde gegen eine Puppe (60 s)

| Level | Krieger | Jäger | Magier | Abstand |
|---|---|---|---|---|
| 1 | 15.2 | 15.2 | 16.6 | 8 % |
| 5 | 27.4 | 27.3 | 27.6 | 1 % |
| 10 | 47.8 | 49.4 | 49.9 | 4 % |

Ziel: höchstens 15 % Abstand. **Erfüllt** (vorher Level 1: Jäger 12,7 gegen Magier 16,6 = 24 % → Jäger Schaden 9 → 10, Angriff alle 1,1 s → 1,0 s).

## Siegquote im Zweikampf (100 Kämpfe je Feld; in Klammern: Restleben in %)

| Lvl | Klasse | Wolf | Goblin | Ork | Troll | Spinne | Moorleiche | Golem |
|---|---|---|---|---|---|---|---|---|
| 1 | Krieger | 100% (90) | 100% (93) | 100% (35) | 0% (0) | 100% (35) | 0% (0) | 0% (0) |
| 1 | Jäger | 100% (94) | 100% (92) | 100% (51) | 0% (0) | 100% (40) | 0% (0) | 0% (0) |
| 1 | Magier | 100% (100) | 100% (90) | 100% (40) | 0% (0) | 100% (52) | 0% (0) | 0% (0) |
| 5 | Krieger | 100% (97) | 100% (96) | 100% (70) | 100% (55) | 100% (74) | 100% (15) | 0% (0) |
| 5 | Jäger | 100% (100) | 100% (95) | 100% (79) | 100% (69) | 100% (77) | 100% (50) | 0% (0) |
| 5 | Magier | 100% (100) | 100% (95) | 100% (92) | 100% (38) | 100% (100) | 100% (18) | 0% (0) |
| 10 | Krieger | 100% (98) | 100% (97) | 100% (96) | 100% (87) | 100% (97) | 100% (71) | 100% (11) |
| 10 | Jäger | 100% (100) | 100% (97) | 100% (100) | 100% (100) | 100% (100) | 100% (92) | 100% (29) |
| 10 | Magier | 100% (100) | 100% (97) | 100% (100) | 100% (100) | 100% (100) | 100% (100) | 100% (12) |

**Lesart:** Alle Klassen schaffen die Gegner ihres Gebiets (Level 1: Wolf, Goblin; Level 5: Ork, Troll, Spinne; Level 10: Moorleiche, Golem). Der Krieger hat mehr Leben, die Fernkämpfer bekommen am Anfang freie Treffer. Der Sumpfgolem ist mit Level 10 allein knapp (11–29 % Restleben) – gewollt als Elite; zu zweit oder mit Talenten leichter.

**Grenzen:** Die Simulation kennt kein Ausweichen, keine Gruppen und keine Talente. Echte Kämpfe weichen also ab (geschätzt ± 20 %).

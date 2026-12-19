# Fremder Code

| Datei | Herkunft | Lizenz | Größe |
|---|---|---|---|
| `lib/three.min.js` | three.js r187 (mit GLTFLoader und SkeletonUtils, einmalig mit esbuild zu einer Datei gebündelt), © 2010-2026 three.js authors, https://threejs.org | MIT | 795.988 B |
| `zzfx.js` | ZzFX Micro v1.4.0 – Zuper Zmall Zound Zynth, © 2019 Frank Force, https://github.com/KilledByAPixel/ZzFX | MIT | 1226 B |

Die MIT-Lizenz erlaubt Nutzung, Änderung und Weitergabe, solange dieser Hinweis erhalten bleibt.

MIT License – Copyright (c) 2019 Frank Force. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.


MIT License – Copyright © 2010-2026 three.js authors. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.

# Fremde Modelle und Animationen (NG3, NG3b)

| Dateien | Herkunft | Lizenz |
|---|---|---|
| Figuren (`figgen.js`) | eigene, per Code gebaut (seit v0.75). Nur die Knochen-Namen und Ruhe-Drehungen des Skeletts stammen aus dem Quaternius „Ultimate Animated Character Pack“, https://quaternius.com, damit die Animationen passen | eigener Code; Skelett-Daten CC0 1.0 |
| `fig/W_*.glb` | Quaternius „Medieval Weapons Pack“, als USD aus github.com/chibifire-stages/quaternius-stage, mit Blender (bpy 5.3.1) in glb umgewandelt | CC0 1.0 |
| `fig/anims.json` | Quaternius „Universal Animation Library“ (freie Version), glTF aus github.com/J-Ponzo/gltf-universal-animation-library; 9 Bewegungen per eigenem Skript auf das Skelett der Figuren übertragen | CC0 1.0 |

CC0 verlangt keine Nennung; wir nennen die Quelle trotzdem. Danke an Quaternius.

## Ideen (kein Code übernommen)
- **Bäume** (NG7, `tree3.js`): eigener Code. Julians Hive-Paket „Lordaeron Trees“ (abgeleitet von Warcraft 3) diente nur als Vorbild für Stil und Dreieck-Zahl (gemessen 646); daraus wurde nichts übernommen.
- **Gebäude-Generator** (Sockel/Mittelteil/Spitze, Verjüngung, Asymmetrie, Aufbau in Stufen): Idee aus den Demos von Ctrl-Alt-Test, github.com/ctrl-alt-test/demo-archive, Lizenz Apache 2.0 – vorgesehen für NG4, noch nicht gebaut.
- **Zellautomat für Waldwände** (GT3): bekannte Technik, u. a. auf dwitter.net gesehen; Dwitter nennt keine Lizenz, daher nur die Idee.

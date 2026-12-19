# Figuren umwandeln (NG3)
1. `pip install bpy pygltflib numpy` (Python 3.13)
2. USD-Dateien aus github.com/chibifire-stages/quaternius-stage (CC0) nach `usd/` legen.
3. `python -c "import sys;sys.argv=['x','--','usd/SK_Wizard.usda'];exec(open('batch.py').read())"` → `glb/*.glb`
4. `python retarget.py glb/Wizard.glb Idle_Loop,Walk_Loop,Jog_Fwd_Loop,Sword_Attack,Spell_Simple_Shoot,Punch_Jab,Death01,Hit_Chest,Interact anims.json`
   (Pfad zur Animations-Bibliothek steht oben in retarget.py, Quelle: github.com/J-Ponzo/gltf-universal-animation-library, CC0)

Seit NG3b (v0.75) sind die Figuren selbst gebaut (`figgen.js`). Schritt 3 braucht man nur noch für Waffen.
Schritt 4 braucht weiter ein Quaternius-Figuren-glb als Ziel-Skelett (Ergebnis liegt schon in `fig/anims.json`).

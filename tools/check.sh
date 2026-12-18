#!/bin/bash
# Prüft V1 (nur Palettenfarben, keine Bilddateien) und misst die Größe. Aufruf: tools/check.sh
cd "$(dirname "$0")/.."
PAL="140c1c 442434 30346d 4e4a4e 854c30 346524 d04648 757161 597dce d27d2c 8595a1 6daa2c d2aa99 6dc2ca dad45e deeed6"
bad=0
for c in $(grep -ohE "#[0-9a-fA-F]{6}\b" index.html *.js | tr 'A-F' 'a-f' | sort -u); do
  [[ " $PAL " == *" ${c#\#} "* ]] || { echo "Farbe nicht in Palette: $c"; bad=1; }
done
for c in $(grep -ohE "rgba?\([0-9 ,]+" *.js | sed 's/rgba\?(//' | cut -d, -f1-3 | tr -d ' ' | sort -u); do
  hex=$(printf '%02x%02x%02x' ${c//,/ })
  [[ " $PAL " == *" $hex "* ]] || { echo "rgb nicht in Palette: $c"; bad=1; }
done
imgs=$(git ls-files | grep -iE '\.(png|jpe?g|gif|webp|bmp|svg|ico)$')
[ -n "$imgs" ] && { echo "Bilddateien im Repo: $imgs"; bad=1; }
echo "Spiel (index.html + *.js): roh $(cat index.html *.js | wc -c) B, gzip $(cat index.html *.js | gzip -9 | wc -c) B"
[ $bad = 0 ] && echo "OK: nur Palettenfarben, keine Bilddateien" || exit 1

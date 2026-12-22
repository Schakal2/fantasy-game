// Fantasy – Spielstand mitnehmen (ZA2), Teilen (RW1), offline spielbar (RW2).
// Wird als letzte Datei geladen.
'use strict';

// ---------- Spielstand als Code (ZA2) ----------
// Alle Speicherstände (fantasy-*) und die Steuerung in einen Text packen (Base64 von UTF-8-JSON).
const saveKeys = () => Object.keys(localStorage).filter(k => k.startsWith('fantasy-') || k === 'ctrl');
function saveCode() {
  for (const f of [saveGame, saveQuest, saveChar, saveEcon, saveArmy]) try { f(); } catch (e) {}
  const o = {}; for (const k of saveKeys()) o[k] = localStorage.getItem(k);
  return 'FANTASY1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
}
function note(txt) { floats.push({ x: sel.x, y: sel.y, h: 40, t: 2.5, txt, c: 14 }); }
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }
MENU_EXTRA.push(['Spielstand kopieren', async () => {
  const code = saveCode();
  if (await copyText(code)) note('Code kopiert – auf dem anderen Gerät einfügen');
  else window.prompt('Diesen Code kopieren und auf dem anderen Gerät einfügen:', code);
}]);
MENU_EXTRA.push(['Spielstand einfügen', () => {
  const code = (window.prompt('Code vom anderen Gerät einfügen (ersetzt diesen Spielstand):') || '').trim();
  if (!code) return;
  try {
    if (!code.startsWith('FANTASY1:')) throw 0;
    const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(9)))));
    if (typeof o !== 'object' || !Object.keys(o).every(k => k.startsWith('fantasy-') || k === 'ctrl')) throw 0;
    for (const k of saveKeys()) localStorage.removeItem(k);
    for (const k in o) localStorage.setItem(k, String(o[k]));
    noSave = true; location.reload();
  } catch (e) { note('Code ungültig'); }
}]);
// Nach dem Einfügen darf das Speichern beim Neuladen den neuen Stand nicht überschreiben.
let noSave = false;
for (const name of ['saveGame', 'saveQuest', 'saveChar', 'saveEcon', 'saveArmy']) {
  const f = window[name]; if (typeof f === 'function') window[name] = (...a) => noSave ? undefined : f(...a);
}

// ---------- Teilen (RW1) ----------
MENU_EXTRA.push(['Teilen', async () => {
  const url = location.origin + location.pathname, data = { title: 'Fantasy', text: 'Kostenloses Fantasy-Spiel im Browser – sofort spielen, ohne Installation:', url };
  if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  note(await copyText(url) ? 'Link kopiert' : url);
}]);

// ---------- Kugel-Test (NT1): eigene Seite, nur Mechanik ----------
MENU_EXTRA.push([CODETEX ? 'Code-Texturen: an (ausschalten)' : 'Code-Texturen: aus (einschalten)', () => {   // CT1: vorher/nachher vergleichen
  try { localStorage.setItem('fantasy-codetex', CODETEX ? '0' : '1'); } catch (e) {} location.reload();
}]);
{ let gr = true; try { gr = localStorage.getItem('fantasy-grade') !== 'off'; } catch (e) {}
  MENU_EXTRA.push([gr ? 'Farbabgleich: an (ausschalten)' : 'Farbabgleich: aus (einschalten)', () => {   // FA1: vorher/nachher vergleichen
    try { localStorage.setItem('fantasy-grade', gr ? 'off' : 'on'); } catch (e) {} location.reload(); }]); }
MENU_EXTRA.push(['Kugel-Test (Mechanik)', () => { location.href = 'probe.html'; }]);

// ---------- Offline spielbar (RW2) ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// Fantasy – Stufe 1. Reines JS + Canvas, kein Build.
'use strict';

const VERSION = 'v0.1';

// DawnBringer 16 (freie Palette). Index -> Farbe.
const PAL = ['#140c1c', '#442434', '#30346d', '#4e4a4e', '#854c30', '#346524', '#d04648', '#757161',
             '#597dce', '#d27d2c', '#8595a1', '#6daa2c', '#d2aa99', '#6dc2ca', '#dad45e', '#deeed6'];

const cv = document.getElementById('c');
const g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;

// Canvas in echten Gerätepixeln, damit Pixel-Art scharf bleibt.
function resize() {
  DPR = window.devicePixelRatio || 1;
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  g.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);
resize();

// Browser-Gesten (Scrollen, Zoom, Kontextmenü) abschalten.
for (const e of ['touchmove', 'gesturestart', 'contextmenu'])
  document.addEventListener(e, ev => ev.preventDefault(), { passive: false });

function draw() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = PAL[0];
  g.fillRect(0, 0, W, H);
  drawVersion();
}

function drawVersion() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.font = '12px monospace';
  g.fillStyle = PAL[10];
  g.textAlign = 'right'; g.textBaseline = 'bottom';
  g.fillText(VERSION, W - 6, H - 4);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {}
requestAnimationFrame(frame);

// Lullock's loop: turn rings, watch the light soften, breathe, sleep.
// One requestAnimationFrame loop drives the easing, the dimming and
// the breathing cue; everything else is a response to a gentle tap.

import { createPuzzle, beginTurn, advancePuzzle, calmAmount } from './puzzle.js';
import { drawScene } from './render.js';
import { attachInput, ringAtPoint } from './input.js';
import { createSound } from './sound.js';
import { readShotRequest, poseForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const sound = createSound();
const { shot, seed } = readShotRequest();

let state = createPuzzle(seed);
poseForShot(state, shot, performance.now());
let hushPlayed = false;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function announce(text) { if (status) status.textContent = text; }

function turnSelected(direction) {
  const now = performance.now();
  if (beginTurn(state, state.selected, direction, now)) {
    sound.chime(state.selected, state.calm ?? 0);
  }
}

attachInput(canvas, {
  onTap(x, y, width, height) {
    if (state.phase === 'asleep') { restart(); return; }
    if (state.phase !== 'turning') return;
    const dpr = canvas.width / width;
    const ring = ringAtPoint(state, x * dpr, y * dpr, canvas.width, canvas.height);
    if (ring === -1) return;
    if (ring !== state.selected) {
      state.selected = ring;
      announce(`Ring ${ring + 1} chosen. Turn it slowly.`);
      return;
    }
    // Tapping the chosen ring turns it: left half one way, right half the other.
    turnSelected(x < width / 2 ? -1 : 1);
  },
  onTurn(direction) { turnSelected(direction); },
  onSelect(index) { if (state.rings[index]) state.selected = index; },
  onRestart() { if (state.phase === 'asleep') restart(); },
});

// The two soft on-screen arrows mirror the arrow keys for mouse-only players.
document.getElementById('turn-left').addEventListener('click', () => turnSelected(-1));
document.getElementById('turn-right').addEventListener('click', () => turnSelected(1));
document.getElementById('ring-picker').addEventListener('change', (event) => {
  state.selected = Number(event.target.value);
});

function restart() {
  state = createPuzzle(seed + Math.floor(Math.random() * 1000) + 1);
  hushPlayed = false;
  announce('A new, slow turning begins.');
}

function frame(now) {
  const settled = advancePuzzle(state, now);
  for (const ring of settled) {
    sound.chime(state.rings.indexOf(ring), calmAmount(state, now));
    announce('A ring has settled. The light softens a little more.');
  }
  if (state.phase === 'breathing' && !hushPlayed) {
    hushPlayed = true;
    sound.hush();
    announce('Every ring rests. Breathe in, and out, slowly.');
  }
  // The on-screen controls belong to the turning only; once the
  // breathing begins they fade away so nothing competes with it.
  document.getElementById('controls').style.display = state.phase === 'turning' ? 'flex' : 'none';
  // In shot mode the pose fixes the calm so the picture is steady.
  if (!shot) state.calm = calmAmount(state, now);
  drawScene(ctx, state, canvas.width, canvas.height, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

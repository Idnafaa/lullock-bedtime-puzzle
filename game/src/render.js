// Drawing Lullock: a deep-blue night that slowly loses its light.
// Everything is painted on one canvas; the dimming is a smooth blend
// of palette and a soft dark veil, never a sudden jump.

import { CONFIG } from './config.js';
import { ringAngle, breathState } from './puzzle.js';

function lerp(a, b, t) { return a + (b - a) * t; }

function nightColor(calm, bright, dim, alpha) {
  const r = Math.round(lerp(bright[0], dim[0], calm));
  const g = Math.round(lerp(bright[1], dim[1], calm));
  const b = Math.round(lerp(bright[2], dim[2], calm));
  return `rgba(${r},${g},${b},${alpha})`;
}

export function drawScene(ctx, state, width, height, now) {
  const calm = state.calm ?? 0;
  const cx = width / 2;
  const cy = height / 2;
  const unit = Math.min(width, height);

  // Sky.
  const sky = ctx.createRadialGradient(cx, cy, unit * 0.05, cx, cy, unit * 0.75);
  sky.addColorStop(0, nightColor(calm, [38, 44, 84], [8, 9, 20], 1));
  sky.addColorStop(1, nightColor(calm, [13, 16, 36], [3, 3, 8], 1));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars, twinkling slowly and fading as the light goes.
  for (const star of state.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(now / 2400 + star.tw);
    ctx.fillStyle = `rgba(226,232,255,${(0.5 * twinkle * (1 - calm * 0.55)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.phase === 'breathing' || state.phase === 'asleep') {
    drawBreathing(ctx, state, cx, cy, unit, now, calm);
  } else {
    drawRings(ctx, state, cx, cy, unit, now, calm);
  }
  drawWords(ctx, state, width, height, now, calm);
}

function drawRings(ctx, state, cx, cy, unit, now, calm) {
  state.rings.forEach((ring, index) => {
    const radius = unit * ring.radius;
    // The resting notch at this ring's top, where its marker travels to.
    ctx.fillStyle = nightColor(calm, [255, 236, 170], [150, 138, 96], 0.9);
    ctx.beginPath();
    ctx.arc(cx, cy - radius, unit * 0.006, 0, Math.PI * 2);
    ctx.fill();
    const angle = ringAngle(ring);
    const selected = state.selected === index;
    // The ring track.
    ctx.strokeStyle = nightColor(calm, [148, 158, 210], [70, 74, 110], selected ? 0.75 : 0.38);
    ctx.lineWidth = selected ? unit * 0.012 : unit * 0.007;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    // Segment beads around the ring.
    for (let s = 0; s < ring.segments; s += 1) {
      const a = angle + (s / ring.segments) * Math.PI * 2;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      const isMarker = s === 0;
      ctx.fillStyle = isMarker
        ? nightColor(calm, [255, 238, 180], [168, 152, 100], ring.settled ? 1 : 0.95)
        : nightColor(calm, [196, 202, 235], [96, 100, 138], 0.65);
      ctx.beginPath();
      ctx.arc(x, y, unit * (isMarker ? 0.016 : 0.0075), 0, Math.PI * 2);
      ctx.fill();
      if (isMarker) { // a small halo so the moon bead reads at a glance
        ctx.fillStyle = nightColor(calm, [255, 238, 180], [168, 152, 100], 0.16);
        ctx.beginPath();
        ctx.arc(x, y, unit * 0.034, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (ring.settled) { // a resting ring glows very faintly, then rests
      ctx.strokeStyle = nightColor(calm, [255, 238, 180], [140, 128, 90], 0.18);
      ctx.lineWidth = unit * 0.008;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // The quiet moon at the centre.
  ctx.fillStyle = nightColor(calm, [240, 238, 220], [150, 148, 132], 1);
  ctx.beginPath();
  ctx.arc(cx, cy, unit * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = nightColor(calm, [38, 44, 84], [8, 9, 20], 1);
  ctx.beginPath();
  ctx.arc(cx + unit * 0.02, cy - unit * 0.012, unit * 0.045, 0, Math.PI * 2);
  ctx.fill();
}

function drawBreathing(ctx, state, cx, cy, unit, now, calm) {
  const breath = breathState(state, now);
  const radius = unit * 0.21 * breath.size;
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.6);
  glow.addColorStop(0, nightColor(calm, [214, 206, 255], [120, 112, 160], 0.5));
  glow.addColorStop(1, 'rgba(120,112,180,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = nightColor(calm, [226, 220, 250], [132, 124, 168], 0.9);
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(radius, unit * 0.02), 0, Math.PI * 2);
  ctx.fill();
  state.breathLabel = breath.label;
  state.breathRound = breath.round;
  if (breath.label === 'asleep') state.phase = 'asleep';
}

function drawWords(ctx, state, width, height, now, calm) {
  ctx.textAlign = 'center';
  ctx.fillStyle = nightColor(calm, [232, 234, 248], [150, 150, 168], 0.95);
  ctx.font = `300 ${Math.round(Math.min(width, height) * 0.052)}px Georgia, serif`;
  ctx.fillText('Lullock', width / 2, height * 0.075);

  ctx.font = `300 ${Math.round(Math.min(width, height) * 0.026)}px Georgia, serif`;
  ctx.fillStyle = nightColor(calm, [200, 204, 228], [128, 128, 148], 0.9);
  let line = '';
  if (state.phase === 'turning') {
    line = state.settledCount === 0
      ? 'turn each ring, slowly, until its moon bead rests at the top'
      : `${state.settledCount} of ${state.rings.length} rings resting — the light is softening`;
  } else if (state.phase === 'breathing') {
    line = state.breathLabel ?? 'breathe in';
  } else {
    line = 'lights out — good night';
  }
  ctx.fillText(line, width / 2, height * 0.865);

  if (state.phase === 'turning') {
    ctx.font = `300 ${Math.round(Math.min(width, height) * 0.02)}px Georgia, serif`;
    ctx.fillStyle = nightColor(calm, [168, 174, 205], [110, 110, 130], 0.75);
    ctx.fillText('click a ring to choose it · ← → or the soft arrows to turn · no hurry, no score', width / 2, height * 0.905);
  }
  if (state.phase === 'asleep') {
    ctx.font = `300 ${Math.round(Math.min(width, height) * 0.022)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(170,170,190,0.8)';
    ctx.fillText('press R or tap anywhere to drift through it once more', width / 2, height * 0.905);
  }
}

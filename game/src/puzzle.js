// The puzzle itself: three rings that turn in slow steps until each
// one's moonlit marker reaches the top and the ring settles. There is
// no way to fail — a ring simply waits, turning, until it rests.

import { CONFIG } from './config.js';
import { seededRandom, pickOffset } from './random.js';

export function createPuzzle(seed = 1) {
  const next = seededRandom(seed * 7919 + 13);
  const rings = CONFIG.rings.map((spec) => ({
    segments: spec.segments,
    radius: spec.radius,
    hue: spec.hue,
    // Current position and where it eases toward, both in steps.
    step: pickOffset(next, CONFIG.maxStartOffsetSteps),
    shownStep: 0,
    animFrom: 0,
    animTo: 0,
    animStart: 0,
    settled: false,
  }));
  for (const ring of rings) {
    ring.shownStep = ring.step;
    ring.animFrom = ring.step;
    ring.animTo = ring.step;
  }
  // A fixed field of faint stars, laid out once from the same seed.
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: next(), y: next(), r: 0.6 + next() * 1.5, tw: next() * Math.PI * 2 });
  }
  return {
    rings,
    stars,
    selected: rings.length - 1,
    phase: 'turning', // 'turning' -> 'breathing' -> 'asleep'
    breathStartedAt: 0,
    settledCount: 0,
  };
}

export function ringAngle(ring) {
  return (ring.shownStep / ring.segments) * Math.PI * 2;
}

export function beginTurn(state, ringIndex, direction, now) {
  const ring = state.rings[ringIndex];
  if (!ring || ring.settled || state.phase !== 'turning') return false;
  if (now - ring.animStart < CONFIG.turnDurationMs && ring.animFrom !== ring.animTo) return false;
  ring.animFrom = ring.shownStep;
  ring.step += direction;
  ring.animTo = ring.step;
  ring.animStart = now;
  return true;
}

export function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Advance every ring's eased rotation; settle any ring that has come
// to rest exactly at the top. Returns the rings that just settled.
export function advancePuzzle(state, now) {
  const justSettled = [];
  for (const ring of state.rings) {
    if (ring.animFrom === ring.animTo) { ring.shownStep = ring.step; continue; }
    const t = Math.min(1, (now - ring.animStart) / CONFIG.turnDurationMs);
    ring.shownStep = ring.animFrom + (ring.animTo - ring.animFrom) * easeInOut(t);
    if (t >= 1) {
      ring.shownStep = ring.step;
      ring.animFrom = ring.step;
      const wrapped = ((ring.step % ring.segments) + ring.segments) % ring.segments;
      if (wrapped === 0 && !ring.settled) {
        ring.settled = true;
        state.settledCount += 1;
        justSettled.push(ring);
      }
    }
  }
  if (state.phase === 'turning' && state.settledCount === state.rings.length) {
    state.phase = 'breathing';
    state.breathStartedAt = now;
  }
  return justSettled;
}

// Overall calm, 0 at the bright start to 1 at lights-out. Settled
// rings carry most of it; the breathing cue completes it.
export function calmAmount(state, now) {
  const base = state.settledCount / state.rings.length;
  if (state.phase === 'turning') return base * 0.82;
  if (state.phase === 'breathing') {
    const cycle = CONFIG.breathInMs + CONFIG.breathHoldMs + CONFIG.breathOutMs;
    const elapsed = Math.min(now - state.breathStartedAt, cycle * CONFIG.breathRounds);
    return 0.82 + 0.18 * (elapsed / (cycle * CONFIG.breathRounds));
  }
  return 1;
}

// Where the breathing cue is right now: a phase label and a 0..1 size.
export function breathState(state, now) {
  const cycle = CONFIG.breathInMs + CONFIG.breathHoldMs + CONFIG.breathOutMs;
  const elapsed = now - state.breathStartedAt;
  const round = Math.floor(elapsed / cycle);
  if (round >= CONFIG.breathRounds) return { label: 'asleep', size: 0.34, round };
  const within = elapsed - round * cycle;
  if (within < CONFIG.breathInMs) {
    return { label: 'breathe in', size: 0.34 + 0.66 * easeInOut(within / CONFIG.breathInMs), round };
  }
  if (within < CONFIG.breathInMs + CONFIG.breathHoldMs) {
    return { label: 'hold, softly', size: 1, round };
  }
  const outT = (within - CONFIG.breathInMs - CONFIG.breathHoldMs) / CONFIG.breathOutMs;
  return { label: 'breathe out', size: 1 - 0.66 * easeInOut(outT), round };
}

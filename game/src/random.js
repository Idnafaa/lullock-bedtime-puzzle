// A tiny seeded random source so a given seed always lays out the
// same sleepy sky — the screenshot states rely on that steadiness.

export function seededRandom(seed) {
  let state = (Math.floor(Math.abs(seed)) % 2147483646) + 1;
  return function next() {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

export function pickOffset(next, maxSteps) {
  // An offset of whole steps, never zero: every ring begins unsettled.
  const span = maxSteps * 2 + 1;
  let steps = Math.floor(next() * span) - maxSteps;
  if (steps === 0) steps = maxSteps;
  return steps;
}

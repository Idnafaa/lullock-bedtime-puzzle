// Still states for the screenshots: ?shot=start|play|end&seed=n poses
// the session so its pictures show the arc — bright start, dimmed
// middle, breathing end — without anyone having to play it through.

import { CONFIG } from './config.js';

export function readShotRequest() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') ?? 1) || 1;
  return { shot, seed };
}

export function poseForShot(state, shot, now) {
  if (shot === 'play') {
    // One ring resting, one a single step away, the light half-dimmed.
    const [inner, middle, outer] = state.rings;
    for (const ring of state.rings) { ring.animStart = 0; }
    inner.step = 0; inner.shownStep = 0; inner.animFrom = 0; inner.animTo = 0; inner.settled = true;
    middle.step = 1; middle.shownStep = 1; middle.animFrom = 1; middle.animTo = 1;
    outer.step = -2; outer.shownStep = -2; outer.animFrom = -2; outer.animTo = -2;
    state.settledCount = 1;
    state.selected = 1;
    state.calm = 0.45;
  } else if (shot === 'end') {
    for (const ring of state.rings) { ring.settled = true; }
    state.settledCount = state.rings.length;
    state.phase = 'breathing';
    // Pose mid "breathe in" so the cue's circle is clearly open.
    state.breathStartedAt = now - CONFIG.breathInMs * 0.55;
    state.calm = 0.9;
  } else {
    state.calm = 0;
  }
}

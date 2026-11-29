// Lullock tuning: everything here is slow on purpose.
// A session is a single wind-down, so no value in this file creates
// urgency — there is no clock to beat and nothing that can be lost.

export const CONFIG = {
  // Three concentric rings, innermost first. `segments` is how many
  // gentle steps make a full turn of that ring.
  rings: [
    { segments: 8, radius: 0.19, hue: 46 },
    { segments: 10, radius: 0.29, hue: 262 },
    { segments: 12, radius: 0.37, hue: 210 },
  ],
  // Milliseconds one step of rotation eases over. Long and soft.
  turnDurationMs: 720,
  // How far (in steps) a ring may start from its resting place.
  maxStartOffsetSteps: 3,
  // Brightness at the very start and at lights-out (0..1 multipliers
  // applied to the whole scene, eased between as rings settle).
  brightnessStart: 1.0,
  brightnessEnd: 0.32,
  // Breathing cue that closes the session: slow rounds of in / out.
  breathInMs: 4000,
  breathHoldMs: 900,
  breathOutMs: 4600,
  breathRounds: 4,
  // Master volume of the soft chimes, fading toward `volumeEnd`.
  volumeStart: 0.16,
  volumeEnd: 0.05,
};

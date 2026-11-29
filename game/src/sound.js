// Soft synthesized chimes — no audio files, nothing fetched. Each
// ring has its own low note; as the scene calms the notes play quieter,
// mirroring the dimming so ears and eyes wind down together.

import { CONFIG } from './config.js';

const NOTES = [392.0, 329.63, 261.63]; // G4, E4, C4 — innermost first

export function createSound() {
  let context = null;
  let master = null;

  function ensure() {
    if (context) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      context = new AC();
      master = context.createGain();
      master.gain.value = CONFIG.volumeStart;
      master.connect(context.destination);
    } catch {
      return false;
    }
    return true;
  }

  return {
    // A single gentle sine tone with a slow attack and a long release.
    chime(ringIndex, calm) {
      if (!ensure()) return;
      if (context.state === 'suspended') context.resume();
      master.gain.setTargetAtTime(
        CONFIG.volumeStart + (CONFIG.volumeEnd - CONFIG.volumeStart) * calm,
        context.currentTime, 0.4,
      );
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'sine';
      osc.frequency.value = NOTES[ringIndex % NOTES.length];
      const t = context.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.5, t + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 2.5);
    },
    // The closing hush: one very low, very quiet tone under the breathing.
    hush() {
      if (!ensure()) return;
      if (context.state === 'suspended') context.resume();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'sine';
      osc.frequency.value = 196.0;
      const t = context.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 4.5);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 4.6);
    },
  };
}

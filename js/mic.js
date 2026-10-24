// Microphone as a game controller: loudness, "sound is on" and onsets (clicks, bursts).
// It never judges whether a sound was correct – the adult does that.
import { ac } from './audio.js';
import { state } from './state.js';

let stream = null, analyser = null, raf = 0, buf = null, inflight = null;
let floor = 0.008, active = false, prev = 0, lastOnset = 0, activeSince = 0;
const listeners = new Set();

export const mic = {
  get supported() { return !!navigator.mediaDevices?.getUserMedia && state.settings.mic; },
  get live() { return !!stream; },
  denied: false,

  // Ask for the microphone once per session; resolves true if it works.
  // Never blocks for long: after 6 s it resolves false (games then show the hold pad),
  // but a late permission still switches the mic on for the following games.
  async start({ force = false } = {}) {
    if (stream) return true;
    if (!navigator.mediaDevices?.getUserMedia || (!force && !state.settings.mic)) return false;
    if (!inflight) {
      inflight = (async () => {
        try {
          const s = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          });
          stream = s;
          const a = ac();
          if (a.state !== 'running') a.resume().catch(() => {});
          const src = a.createMediaStreamSource(stream);
          analyser = a.createAnalyser();
          analyser.fftSize = 1024;
          analyser.smoothingTimeConstant = 0.2;
          src.connect(analyser);
          buf = new Float32Array(analyser.fftSize);
          cancelAnimationFrame(raf);
          loop();
          return true;
        } catch {
          mic.denied = true;
          stream = null;
          return false;
        } finally {
          inflight = null;
        }
      })();
    }
    return Promise.race([inflight, new Promise((r) => setTimeout(() => r(false), 6000))]);
  },

  stop() {
    cancelAnimationFrame(raf); raf = 0;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null; analyser = null; active = false;
  },

  getStream() { return stream; },

  // fn({ rms, level 0..1, active, onset, heldMs })
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

function loop() {
  raf = requestAnimationFrame(loop);
  if (!analyser || !listeners.size) return;
  analyser.getFloatTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
  const rms = Math.sqrt(sum / buf.length);

  // adaptive noise floor: falls fast, rises slowly
  floor = rms < floor ? floor * 0.9 + rms * 0.1 : floor * 0.998 + rms * 0.002;
  const sens = state.settings.micSensitivity || 1;
  const thr = Math.max(0.01, floor * 3) / sens;

  const now = performance.now();
  if (!active && rms > thr) { active = true; activeSince = now; }
  else if (active && rms < thr * 0.6) active = false;

  let onset = false;
  if (rms > thr * 1.5 && prev < thr * 1.1 && now - lastOnset > 130) { onset = true; lastOnset = now; }
  prev = rms;

  const level = Math.max(0, Math.min(1, (rms - floor) / (thr * 5)));
  const ev = { rms, level, active, onset, heldMs: active ? now - activeSince : 0 };
  listeners.forEach((f) => f(ev));
}

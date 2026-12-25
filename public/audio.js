// Warm, cozy procedural Web Audio chill soundtrack for Vibe Check.
// Zero external MP3s needed — plays soft Rhodes-style chords, airy pads, and gentle lo-fi chimes.
window.VibeAudio = (function () {
  const STORAGE_MUTED = 'vc_audio_muted_v1';

  let ctx = null;
  let master = null;
  let padFilter = null;
  let loopTimer = null;
  let step = 0;
  let currentMood = 'picker';
  let unlocked = false;
  let muted = localStorage.getItem(STORAGE_MUTED) === '1';

  // Soft, warm chord progressions per mood (Hz)
  const PROGRESSIONS = {
    picker: [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 349.23], // G7
    ],
    chill: [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [293.66, 349.23, 440.00, 523.25], // Dm7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
    ],
    party: [
      [293.66, 369.99, 440.00, 554.37], // Dmaj7
      [246.94, 293.66, 369.99, 440.00], // Bm7
      [196.00, 246.94, 293.66, 369.99], // Gmaj7
      [220.00, 277.18, 329.63, 440.00], // A6
    ],
    spicy: [
      [220.00, 261.63, 329.63, 392.00], // Am7
      [196.00, 233.08, 293.66, 349.23], // Gm7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [164.81, 196.00, 246.94, 329.63], // Em7
    ],
    extreme: [
      [146.83, 174.61, 220.00, 261.63], // Dm7 low
      [130.81, 155.56, 196.00, 233.08], // Cm7 low
      [116.54, 146.83, 174.61, 220.00], // Bbmaj7 low
      [110.00, 130.81, 164.81, 196.00], // Am7 low
    ],
  };

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    master = ctx.createGain();
    master.gain.value = muted ? 0.0001 : 0.22;

    padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 920;
    padFilter.Q.value = 0.7;

    padFilter.connect(master);
    master.connect(ctx.destination);
    return ctx;
  }

  function playWarmChord(freqs, durationSec) {
    if (!ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    freqs.forEach((freq, idx) => {
      // Soft sine + subtle triangle warmth
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      // Gentle detune shimmer for warm Rhodes feel
      osc.detune.setValueAtTime((idx % 2 === 0 ? -3.5 : 3.5), now);

      const peak = idx === 0 ? 0.14 : 0.09;
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(peak, now + 0.55 + idx * 0.06);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.65, now + durationSec * 0.55);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.6);

      osc.connect(noteGain);
      noteGain.connect(padFilter);

      osc.start(now + idx * 0.045);
      osc.stop(now + durationSec + 0.75);
    });

    // Soft plucked lo-fi melody bell on top
    const melodyNote = freqs[(step + 2) % freqs.length] * 2;
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(melodyNote, now + 0.9);
    bellGain.gain.setValueAtTime(0.0001, now + 0.9);
    bellGain.gain.exponentialRampToValueAtTime(0.055, now + 0.98);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    bell.connect(bellGain);
    bellGain.connect(padFilter);
    bell.start(now + 0.9);
    bell.stop(now + 2.75);
  }

  function scheduleNext() {
    if (loopTimer) clearTimeout(loopTimer);
    if (!unlocked || muted) return;
    const prog = PROGRESSIONS[currentMood] || PROGRESSIONS.chill;
    const chord = prog[step % prog.length];
    const tempoMs = currentMood === 'party' ? 3200 : currentMood === 'extreme' ? 4300 : 3800;
    const durSec = tempoMs / 1000;

    if (padFilter && ctx) {
      const targetCutoff =
        currentMood === 'extreme' ? 620 :
        currentMood === 'spicy' ? 840 :
        currentMood === 'party' ? 1250 : 950;
      padFilter.frequency.setTargetAtTime(targetCutoff, ctx.currentTime, 0.4);
    }

    playWarmChord(chord, durSec);
    step = (step + 1) % prog.length;
    loopTimer = setTimeout(scheduleNext, tempoMs);
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().catch(() => {});
    }
    if (!unlocked) {
      unlocked = true;
      if (!muted) scheduleNext();
    }
  }

  function setMood(mood) {
    const next = PROGRESSIONS[mood] ? mood : 'chill';
    if (next === currentMood) return;
    currentMood = next;
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      localStorage.setItem(STORAGE_MUTED, muted ? '1' : '0');
    } catch {}
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.22, ctx.currentTime, 0.12);
    }
    if (muted) {
      if (loopTimer) {
        clearTimeout(loopTimer);
        loopTimer = null;
      }
    } else {
      unlock();
      scheduleNext();
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  // Gentle soft pop/chime when a new chat message arrives
  function playMessageChime() {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.exponentialRampToValueAtTime(880.00, now + 0.09); // A5
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  // Auto-start gently on first user interaction (iOS/Android autoplay rule)
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, function once() {
      unlock();
    }, { once: true, passive: true });
  });

  // Pause cleanly when app tab is backgrounded
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      if (loopTimer) {
        clearTimeout(loopTimer);
        loopTimer = null;
      }
    } else if (unlocked && !muted) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      scheduleNext();
    }
  });

  return { unlock, setMood, setMuted, toggleMute, isMuted, playMessageChime };
})();

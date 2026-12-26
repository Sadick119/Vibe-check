// Cozy indie Christmas music-box & warm celesta soundtrack for Vibe Check.
// Zero external MP3s — plays recognizable holiday melodies with soft Rhodes accompaniment & gentle sleigh-bell shimmer.
window.VibeAudio = (function () {
  const STORAGE_MUTED = 'vc_audio_muted_v1';

  let ctx = null;
  let master = null;
  let melodyFilter = null;
  let loopTimer = null;
  let unlocked = false;
  let currentMood = 'picker';
  let songIndex = 0;
  let noteIndex = 0;
  let muted = localStorage.getItem(STORAGE_MUTED) === '1';

  // Pitch table (Hz)
  const N = {
    _: 0,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50,
  };

  // Recognizable holiday melodies: [note, beats, bassNote | null]
  const SONGS = [
    {
      name: 'We Wish You a Merry Christmas',
      bpm: 132,
      notes: [
        ['D4', 1, 'G3'],
        ['G4', 1, null], ['G4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null], ['Fs4', 0.5, null],
        ['E4', 1, 'C3'], ['E4', 1, null], ['E4', 1, null],
        ['A4', 1, 'D3'], ['A4', 0.5, null], ['B4', 0.5, null], ['A4', 0.5, null], ['G4', 0.5, null],
        ['Fs4', 1, 'D3'], ['D4', 1, null], ['D4', 1, null],
        ['B4', 1, 'G3'], ['B4', 0.5, null], ['C5', 0.5, null], ['B4', 0.5, null], ['A4', 0.5, null],
        ['G4', 1, 'E3'], ['E4', 1, null], ['D4', 0.5, null], ['D4', 0.5, null],
        ['E4', 1, 'C3'], ['A4', 1, 'D3'], ['Fs4', 1, null],
        ['G4', 2, 'G3'], ['_', 1, null],
      ],
    },
    {
      name: 'Jingle Bells',
      bpm: 146,
      notes: [
        ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
        ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
        ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'E3'], ['D5', 0.5, null],
        ['E5', 3.5, 'C3'], ['_', 0.5, null],
        ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, null], ['F5', 0.5, null],
        ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, null], ['E5', 0.5, null], ['E5', 0.5, null],
        ['E5', 1, 'G3'], ['D5', 1, null], ['D5', 1, null], ['E5', 1, null],
        ['D5', 2, 'G3'], ['G5', 2, 'G3'],
        ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
        ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
        ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'E3'], ['D5', 0.5, null],
        ['E5', 3.5, 'C3'], ['_', 0.5, null],
        ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, null], ['F5', 0.5, null],
        ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, null], ['E5', 0.5, null], ['E5', 0.5, null],
        ['G5', 1, 'G3'], ['G5', 1, null], ['F5', 1, null], ['D5', 1, null],
        ['C5', 3, 'C3'], ['_', 1, null],
      ],
    },
    {
      name: 'Deck the Halls',
      bpm: 138,
      notes: [
        ['G5', 1.5, 'C3'], ['F5', 0.5, null], ['E5', 1, null], ['D5', 1, null],
        ['C5', 1, 'G3'], ['D5', 1, null], ['E5', 1, 'C3'], ['C5', 1, null],
        ['D5', 0.5, 'F3'], ['E5', 0.5, null], ['F5', 0.5, null], ['D5', 0.5, null], ['E5', 1.5, 'C3'], ['D5', 0.5, null],
        ['C5', 1, 'G3'], ['B4', 1, null], ['C5', 1.5, 'C3'], ['_', 0.5, null],
        ['G5', 1.5, 'C3'], ['F5', 0.5, null], ['E5', 1, null], ['D5', 1, null],
        ['C5', 1, 'G3'], ['D5', 1, null], ['E5', 1, 'C3'], ['C5', 1, null],
        ['D5', 0.5, 'F3'], ['E5', 0.5, null], ['F5', 0.5, null], ['D5', 0.5, null], ['E5', 1.5, 'C3'], ['D5', 0.5, null],
        ['C5', 1, 'G3'], ['B4', 1, null], ['C5', 1.5, 'C3'], ['_', 0.5, null],
      ],
    },
  ];

  // Soft sleigh-bell noise buffer (created once)
  let noiseBuf = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    master = ctx.createGain();
    master.gain.value = muted ? 0.0001 : 0.28;

    melodyFilter = ctx.createBiquadFilter();
    melodyFilter.type = 'lowpass';
    melodyFilter.frequency.value = 2800;
    melodyFilter.Q.value = 0.5;

    melodyFilter.connect(master);
    master.connect(ctx.destination);

    // Build tiny filtered noise burst buffer for delicate sleigh-bell sparkle
    const len = Math.floor(ctx.sampleRate * 0.08);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
    }
    return ctx;
  }

  // Warm celesta / music-box note (fundamental sine + soft harmonic sparkle)
  function playBell(freq, durSec, vel = 0.22) {
    if (!ctx || !freq || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(vel, now + 0.012);
    g1.gain.exponentialRampToValueAtTime(vel * 0.42, now + Math.min(0.18, durSec * 0.5));
    g1.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.26);
    osc1.connect(g1);
    g1.connect(melodyFilter);
    osc1.start(now);
    osc1.stop(now + durSec + 0.3);

    // Delicate music-box overtone
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(vel * 0.18, now + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.32, durSec * 0.9));
    osc2.connect(g2);
    g2.connect(melodyFilter);
    osc2.start(now);
    osc2.stop(now + durSec + 0.1);
  }

  // Soft warm bass accompaniment note
  function playBass(freq, durSec) {
    if (!ctx || !freq || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
    osc.connect(g);
    g.connect(melodyFilter);
    osc.start(now);
    osc.stop(now + durSec + 0.05);

    // Add gentle fifth chord helper for warm fullness
    const osc5 = ctx.createOscillator();
    const g5 = ctx.createGain();
    osc5.type = 'sine';
    osc5.frequency.setValueAtTime(freq * 1.498, now);
    g5.gain.setValueAtTime(0.0001, now);
    g5.gain.linearRampToValueAtTime(0.06, now + 0.05);
    g5.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.85);
    osc5.connect(g5);
    g5.connect(melodyFilter);
    osc5.start(now);
    osc5.stop(now + durSec);
  }

  // Tiny soft sleigh-bell jingle on downbeats
  function playSleighTick() {
    if (!ctx || !noiseBuf || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 6200;
    hp.Q.value = 3.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.042, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    src.connect(hp);
    hp.connect(g);
    g.connect(master);
    src.start(now);
  }

  function scheduleNext() {
    if (loopTimer) clearTimeout(loopTimer);
    if (!unlocked || muted) return;

    const song = SONGS[songIndex % SONGS.length];
    const [noteName, beats, bassName] = song.notes[noteIndex];

    // Subtle tempo warmth per mood
    const moodTempoScale =
      currentMood === 'party' ? 1.09 :
      currentMood === 'extreme' ? 0.90 :
      currentMood === 'spicy' ? 0.95 : 1.0;
    const beatSec = 60 / (song.bpm * moodTempoScale);
    const durSec = beatSec * beats;

    if (melodyFilter && ctx) {
      const targetCutoff =
        currentMood === 'extreme' ? 1900 :
        currentMood === 'spicy' ? 2350 :
        currentMood === 'party' ? 3600 : 2850;
      melodyFilter.frequency.setTargetAtTime(targetCutoff, ctx.currentTime, 0.25);
    }

    if (noteName && noteName !== '_' && N[noteName]) {
      // Drop pitch slightly on Extreme for cozy late-night fireplace feel
      const pitchShift = currentMood === 'extreme' ? 0.75 : 1.0;
      playBell(N[noteName] * pitchShift, durSec, 0.22);
    }

    if (bassName && N[bassName]) {
      const pitchShift = currentMood === 'extreme' ? 0.75 : 1.0;
      playBass(N[bassName] * pitchShift, beatSec * 2.6);
      playSleighTick();
    }

    noteIndex += 1;
    if (noteIndex >= song.notes.length) {
      noteIndex = 0;
      songIndex = (songIndex + 1) % SONGS.length;
      // Cozy brief pause before transitioning to next carol
      loopTimer = setTimeout(scheduleNext, (durSec + 0.75) * 1000);
      return;
    }

    loopTimer = setTimeout(scheduleNext, durSec * 1000);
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
    currentMood = mood || 'chill';
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    try {
      localStorage.setItem(STORAGE_MUTED, muted ? '1' : '0');
    } catch {}
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.28, ctx.currentTime, 0.1);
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

  // Festive double sleigh-bell chime when a chat message arrives
  function playMessageChime() {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    [659.25, 987.77].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      g.gain.setValueAtTime(0.0001, now + i * 0.065);
      g.gain.linearRampToValueAtTime(0.11, now + i * 0.065 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.28);
      osc.connect(g);
      g.connect(master);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.3);
    });
    playSleighTick();
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
    document.addEventListener(evt, function once() {
      unlock();
    }, { once: true, passive: true });
  });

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

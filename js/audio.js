/* =========================================================
   PERJALANAN NGINEPTOUR — Retro Chiptune Web Audio Engine
   ========================================================= */

window.RPG = window.RPG || {};

window.RPG.Audio = (function () {
  let ctx = null;
  let enabled = true;
  let currentTrack = null;
  let bgmTimer = null;
  let stepIndex = 0;

  // MIDI note to frequency helper
  const NOTE = {
    R: 0,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50
  };

  const TRACKS = {
    title: {
      tempo: 230,
      wave: 'triangle',
      bassWave: 'sine',
      lead: ['C4','E4','G4','C5','B4','G4','E4','G4','A4','C5','E5','D5','C5','A4','G4','R'],
      bass: ['C3','R','G3','R','E3','R','G3','R','F3','R','C3','R','G3','R','G3','R']
    },
    village: {
      tempo: 260,
      wave: 'triangle',
      bassWave: 'sine',
      lead: ['G4','A4','B4','D5','B4','A4','G4','E4','D4','E4','G4','A4','G4','R','E4','R',
             'G4','A4','B4','D5','E5','D5','B4','A4','G4','E4','D4','E4','G4','R','R','R'],
      bass: ['G3','R','D3','R','E3','R','B3','R','C3','R','G3','R','D3','R','D3','R',
             'G3','R','D3','R','C3','R','G3','R','C3','R','D3','R','G3','R','D3','R']
    },
    forest: {
      tempo: 195,
      wave: 'square',
      bassWave: 'triangle',
      lead: ['E4','G4','A4','B4','A4','G4','E4','D4','E4','G4','B4','D5','B4','R','A4','R',
             'G4','A4','B4','E5','D5','B4','A4','G4','A4','G4','E4','D4','E4','R','R','R'],
      bass: ['E3','E3','B3','R','A3','A3','E3','R','G3','G3','D3','R','B3','R','A3','R',
             'E3','E3','G3','R','D3','D3','A3','R','C3','D3','E3','R','E3','R','B3','R']
    },
    dungeon: {
      tempo: 250,
      wave: 'sawtooth',
      bassWave: 'triangle',
      lead: ['D4','R','F4','E4','D4','R','A3','R','Bb3','R','D4','C4','A3','R','R','R',
             'D4','F4','A4','G4','F4','E4','D4','Cs4','D4','R','A3','R','D4','R','R','R'],
      bass: ['D3','R','R','A3','D3','R','R','R','Bb3','R','R','F3','A3','R','R','R',
             'D3','R','A3','R','G3','R','A3','R','D3','R','A3','R','D3','R','R','R']
    },
    battle: {
      tempo: 135,
      wave: 'square',
      bassWave: 'sawtooth',
      lead: ['A4','A4','C5','D5','E5','D5','C5','B4','A4','G4','A4','C5','B4','R','E4','R',
             'A4','A4','C5','E5','G5','E5','D5','C5','B4','C5','D5','B4','A4','R','R','R'],
      bass: ['A3','E3','A3','E3','F3','C3','F3','C3','G3','D3','G3','D3','E3','E3','E3','R',
             'A3','E3','A3','E3','C3','G3','C3','G3','D3','A3','E3','E3','A3','E3','A3','R']
    },
    boss: {
      tempo: 120,
      wave: 'sawtooth',
      bassWave: 'square',
      lead: ['E4','E4','G4','Fs4','E4','B4','A4','G4','Fs4','G4','A4','Fs4','E4','Eb4','E4','R',
             'E5','Eb5','D5','C5','B4','A4','G4','Fs4','E4','G4','B4','Eb5','E5','R','B4','R'],
      bass: ['E3','E3','E3','B3','E3','E3','G3','Fs3','D3','D3','D3','A3','B3','B3','B3','R',
             'C3','C3','G3','C3','B3','B3','Fs3','B3','E3','G3','B3','B3','E3','E3','E3','R']
    },
    victory: {
      tempo: 170,
      wave: 'square',
      bassWave: 'triangle',
      lead: ['C5','C5','C5','C5','R','Ab4','Bb4','C5','R','Bb4','C5','R','R','R','R','R'],
      bass: ['C3','C3','C3','C3','R','Ab3','Bb3','C3','R','G3','C3','R','R','R','R','R'],
      loop: false
    }
  };

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, wave, volume, delay = 0) {
    if (!enabled || !freq) return;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = wave || 'square';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, volume = 0.08) {
    if (!enabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const bufferSize = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ac.createBufferSource();
    noise.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    noise.connect(gain);
    gain.connect(ac.destination);
    noise.start();
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function playBGM(name) {
    if (currentTrack === name && bgmTimer) return;
    currentTrack = name;
    stopBGM();
    if (!enabled || !TRACKS[name]) return;
    const track = TRACKS[name];
    stepIndex = 0;

    const tick = () => {
      if (!enabled) return;
      const leadNote = NOTE[track.lead[stepIndex]] || 0;
      const bassNote = NOTE[track.bass[stepIndex]] || 0;
      const dur = (track.tempo / 1000) * 0.85;

      if (leadNote) playTone(leadNote, dur, track.wave, track.wave === 'sawtooth' ? 0.032 : 0.045);
      if (bassNote) playTone(bassNote, dur, track.bassWave, 0.04);

      stepIndex++;
      if (stepIndex >= track.lead.length) {
        if (track.loop === false) {
          stopBGM();
        } else {
          stepIndex = 0;
        }
      }
    };

    tick();
    bgmTimer = setInterval(tick, track.tempo);
  }

  function sfx(type) {
    if (!enabled) return;
    switch (type) {
      case 'select':
        playTone(660, 0.06, 'square', 0.05);
        break;
      case 'confirm':
        playTone(523.25, 0.07, 'square', 0.055, 0);
        playTone(783.99, 0.1, 'square', 0.055, 0.06);
        break;
      case 'cancel':
        playTone(392, 0.07, 'square', 0.05, 0);
        playTone(261.63, 0.09, 'square', 0.05, 0.06);
        break;
      case 'hit':
        playNoise(0.11, 0.12);
        playTone(170, 0.11, 'sawtooth', 0.08, 0);
        break;
      case 'crit':
        playNoise(0.16, 0.15);
        playTone(320, 0.08, 'sawtooth', 0.09, 0);
        playTone(520, 0.12, 'square', 0.08, 0.05);
        break;
      case 'hurt':
        playNoise(0.14, 0.12);
        playTone(140, 0.14, 'square', 0.08, 0);
        playTone(100, 0.14, 'sawtooth', 0.07, 0.07);
        break;
      case 'magic':
        [440, 554, 659, 880].forEach((f, i) => playTone(f, 0.12, 'triangle', 0.07, i * 0.05));
        break;
      case 'heal':
        [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.16, 'sine', 0.07, i * 0.07));
        break;
      case 'chest':
        [523, 659, 784, 1046].forEach((f, i) => playTone(f, 0.14, 'square', 0.06, i * 0.08));
        break;
      case 'levelup':
        [523, 587, 659, 784, 1046].forEach((f, i) => playTone(f, 0.18, 'square', 0.065, i * 0.09));
        break;
      case 'inn':
        [392, 493, 587, 784, 587, 784].forEach((f, i) => playTone(f, 0.2, 'triangle', 0.065, i * 0.13));
        break;
      case 'portal':
        [330, 440, 587, 440].forEach((f, i) => playTone(f, 0.09, 'triangle', 0.06, i * 0.04));
        break;
      case 'flee':
        [600, 500, 400, 300].forEach((f, i) => playTone(f, 0.06, 'square', 0.05, i * 0.04));
        break;
      case 'gameover':
        [392, 349, 311, 261].forEach((f, i) => playTone(f, 0.28, 'sawtooth', 0.06, i * 0.22));
        break;
    }
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) {
      stopBGM();
    } else if (currentTrack) {
      const t = currentTrack;
      currentTrack = null;
      playBGM(t);
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  function unlock() {
    ensureContext();
    if (enabled && currentTrack && !bgmTimer) {
      const t = currentTrack;
      currentTrack = null;
      playBGM(t);
    }
  }

  return { playBGM, stopBGM, sfx, toggle, isEnabled, unlock };
})();

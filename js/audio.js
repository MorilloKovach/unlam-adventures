window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const STORAGE_KEY = 'unlam_adventures_muted';
  let ctx = null;
  let muted = false;
  let lastStepAt = 0;
  let musicOn = false;
  let musicTimer = null;
  let musicStep = 0;

  // Acordes suaves tipo lo-fi retro (Do maj7, La min7, Fa maj7, Sol7)
  const MUSIC_CHORDS = [
    [261.63, 329.63, 392.00, 493.88],
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 246.94, 293.66, 349.23]
  ];

  function stopMusicLoop() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function startMusicLoop() {
    stopMusicLoop();
    if (!musicOn || muted) return;
    musicTimer = setInterval(function () {
      if (!musicOn || muted) {
        stopMusicLoop();
        return;
      }
      const chord = MUSIC_CHORDS[Math.floor(musicStep / 2) % MUSIC_CHORDS.length];
      const note = chord[musicStep % chord.length];
      tone(note, 0.72, 'triangle', 0.015, note * 0.995);
      if (musicStep % 2 === 0) {
        tone(chord[0] / 2, 0.8, 'sine', 0.018);
      }
      musicStep = (musicStep + 1) % 32;
    }, 850);
  }

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (err) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, freqEnd) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(volume || 0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  ns.Audio = {
    isMuted: function () {
      return muted;
    },
    toggleMute: function () {
      muted = !muted;
      try {
        localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
      } catch (err) {}
      if (muted) {
        stopMusicLoop();
      } else {
        this.playClick();
        if (musicOn) startMusicLoop();
      }
      return muted;
    },
    isMusicOn: function () {
      return musicOn;
    },
    toggleMusic: function () {
      musicOn = !musicOn;
      if (musicOn && !muted) {
        ensureContext();
        startMusicLoop();
      } else {
        stopMusicLoop();
      }
      return musicOn;
    },
    playClick: function () {
      tone(520, 0.05, 'triangle', 0.05, 640);
    },
    playInteract: function () {
      tone(440, 0.06, 'triangle', 0.06, 660);
      setTimeout(function () {
        tone(660, 0.07, 'triangle', 0.05, 880);
      }, 50);
    },
    playDoor: function () {
      tone(220, 0.09, 'square', 0.035, 160);
      setTimeout(function () {
        tone(330, 0.12, 'triangle', 0.045, 440);
      }, 65);
    },
    playStep: function (isIndoor) {
      const now = performance.now();
      if (now - lastStepAt < 210) return;
      lastStepAt = now;
      if (isIndoor) {
        tone(175 + Math.random() * 25, 0.035, 'triangle', 0.022, 110);
      } else {
        tone(120 + Math.random() * 25, 0.04, 'sine', 0.02, 75);
      }
    },
    playAchievement: function () {
      tone(523, 0.09, 'triangle', 0.06, 554);
      setTimeout(function () {
        tone(659, 0.09, 'triangle', 0.06, 698);
      }, 90);
      setTimeout(function () {
        tone(784, 0.16, 'triangle', 0.065, 880);
      }, 180);
    },
    playDogBark: function () {
      tone(340, 0.06, 'square', 0.035, 520);
      setTimeout(function () {
        tone(380, 0.07, 'triangle', 0.04, 240);
      }, 85);
    },
    playShutter: function () {
      tone(1100, 0.04, 'square', 0.045, 320);
      setTimeout(function () {
        tone(680, 0.035, 'triangle', 0.03, 180);
      }, 45);
    },
    playSwish: function () {
      tone(587, 0.07, 'triangle', 0.06, 784);
      setTimeout(function () {
        tone(880, 0.11, 'triangle', 0.06, 1046);
      }, 70);
    },
    playMiss: function () {
      tone(185, 0.12, 'sawtooth', 0.04, 125);
    },
    playNote: function (freq, duration) {
      tone(freq || 440, duration || 0.22, 'triangle', 0.075);
    },
    playGameOver: function () {
      tone(392, 0.16, 'sawtooth', 0.05, 370);
      setTimeout(function () {
        tone(349, 0.16, 'sawtooth', 0.05, 330);
      }, 160);
      setTimeout(function () {
        tone(311, 0.18, 'sawtooth', 0.05, 294);
      }, 320);
      setTimeout(function () {
        tone(233, 0.42, 'triangle', 0.065, 196);
      }, 500);
    }
  };
})(window.UNLaM);

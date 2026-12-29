window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const STORAGE_KEY = 'unlam_adventures_muted';
  let ctx = null;
  let muted = false;
  let lastStepAt = 0;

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
      if (!muted) {
        this.playClick();
      }
      return muted;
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
    }
  };
})(window.UNLaM);

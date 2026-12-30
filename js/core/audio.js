window.TN = window.TN || {};

TN.Audio = (function() {
  let ctx = null;

  function ensureCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isEnabled() {
    const s = TN.State && TN.State.get();
    return !s || s.settings.soundEnabled !== false;
  }

  function tone(freq, dur, type = "sine", vol = 0.08, delay = 0, slideTo = null) {
    if (!isEnabled()) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    const t0 = c.currentTime + delay;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  return {
    click() {
      tone(520, 0.055, "triangle", 0.035, 0, 380);
    },
    cultivate() {
      tone(294, 0.18, "sine", 0.055, 0, 392);
      tone(587, 0.22, "sine", 0.03, 0.06, 660);
    },
    breakthrough() {
      const notes = [261.6, 329.6, 392.0, 523.2, 659.2, 783.9];
      notes.forEach((f, i) => tone(f, 0.45, "triangle", 0.07, i * 0.07));
      tone(130.8, 0.9, "sine", 0.09, 0.05);
    },
    thunder() {
      if (!isEnabled()) return;
      const c = ensureCtx();
      if (!c) return;
      const bufSize = c.sampleRate * 0.45;
      const buf = c.createBuffer(1, bufSize, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(420, c.currentTime);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.18, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.45);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start();
      tone(110, 0.35, "sawtooth", 0.06, 0, 48);
    },
    alchemySuccess() {
      tone(440, 0.25, "sine", 0.06, 0);
      tone(554.37, 0.25, "sine", 0.06, 0.09);
      tone(659.25, 0.4, "triangle", 0.07, 0.18);
    },
    alchemyFail() {
      tone(220, 0.25, "sawtooth", 0.05, 0, 140);
      tone(160, 0.35, "sawtooth", 0.05, 0.12, 95);
    },
    lucky() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, "sine", 0.05, i * 0.06));
    },
    hit() {
      tone(180, 0.12, "square", 0.05, 0, 70);
    },
    crit() {
      tone(320, 0.09, "sawtooth", 0.07, 0, 110);
      tone(640, 0.16, "triangle", 0.06, 0.04, 220);
    }
  };
})();

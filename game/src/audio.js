// Tiny synthesized harbour sounds: no audio files, no network, no library.
let context = null;
let enabled = true;

function audioContext() {
  if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === "suspended") context.resume();
  return context;
}

function tone({ frequency, endFrequency = frequency, duration = 0.16, type = "sine", gain = 0.08, delay = 0 }) {
  if (!enabled) return;
  const ctx = audioContext();
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), start + duration);
  volume.gain.setValueAtTime(gain, start);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(volume).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function noise({ duration = 0.25, gain = 0.05, delay = 0, filterFrequency = 900 }) {
  if (!enabled) return;
  const ctx = audioContext();
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  source.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = filterFrequency;
  volume.gain.value = gain;
  source.connect(filter).connect(volume).connect(ctx.destination);
  source.start(start);
}

export function setSoundEnabled(value) {
  enabled = value;
  return enabled;
}

export const sounds = {
  click() { tone({ frequency: 620, endFrequency: 430, duration: 0.07, type: "triangle", gain: 0.045 }); },
  dial() { tone({ frequency: 240, endFrequency: 180, duration: 0.09, type: "square", gain: 0.025 }); noise({ duration: 0.05, gain: 0.02, filterFrequency: 1800 }); },
  keypad(digit) { tone({ frequency: 520 + Number(digit) * 45, duration: 0.11, type: "sine", gain: 0.055 }); },
  denied() { tone({ frequency: 150, endFrequency: 105, duration: 0.28, type: "sawtooth", gain: 0.045 }); },
  unlock() {
    noise({ duration: 0.12, gain: 0.07, filterFrequency: 2400 });
    tone({ frequency: 392, duration: 0.18, type: "triangle", gain: 0.07, delay: 0.05 });
    tone({ frequency: 587, duration: 0.28, type: "triangle", gain: 0.07, delay: 0.16 });
  },
  power() {
    tone({ frequency: 90, endFrequency: 180, duration: 0.45, type: "sawtooth", gain: 0.035 });
    tone({ frequency: 880, duration: 0.2, type: "sine", gain: 0.05, delay: 0.32 });
  },
  water() { noise({ duration: 1.15, gain: 0.09, filterFrequency: 520 }); },
  bell() {
    for (const [frequency, delay] of [[659, 0], [988, 0.02], [1319, 0.04]]) {
      tone({ frequency, duration: 1.6, type: "sine", gain: 0.055, delay });
    }
  },
};

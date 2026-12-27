// Knocks are synthesized, so there is no audio file to download.
export const KNOCK_TIMES = [0, 0.18]; // seconds, matches "knock knock!"

/** One wooden knock: a low thump for the door body plus a short noise click for the knuckle. */
const scheduleKnock = (ctx: BaseAudioContext, start: number, volume: number) => {
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'triangle';
  thump.frequency.setValueAtTime(240, start);
  thump.frequency.exponentialRampToValueAtTime(110, start + 0.07);
  thumpGain.gain.setValueAtTime(0.0001, start);
  thumpGain.gain.exponentialRampToValueAtTime(volume, start + 0.003);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
  thump.connect(thumpGain).connect(ctx.destination);
  thump.start(start);
  thump.stop(start + 0.15);

  const noise = ctx.createBufferSource();
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.03), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 1.2;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume * 0.8, start);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.03);
  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(start);
};

export const scheduleKnocks = (ctx: BaseAudioContext, start: number) => {
  scheduleKnock(ctx, start + KNOCK_TIMES[0], 0.8);
  scheduleKnock(ctx, start + KNOCK_TIMES[1], 0.65);
};

let audioContext: AudioContext | undefined;

const playSound = async () => {
  try {
    audioContext ??= new AudioContext();
    // Browsers keep audio suspended until the user taps, so resume it from the tap itself.
    if (audioContext.state !== 'running') await audioContext.resume();
    scheduleKnocks(audioContext, audioContext.currentTime + 0.01);
  } catch {
    // No audio available: the door still opens silently.
  }
};

/** Call directly from a tap handler. Vibration is skipped where unsupported (e.g. iPhone). */
export const playKnock = () => {
  playSound();
  const gap = (KNOCK_TIMES[1] - KNOCK_TIMES[0]) * 1000;
  navigator.vibrate?.([40, gap - 40, 40]);
};

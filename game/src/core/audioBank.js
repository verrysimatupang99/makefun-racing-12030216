export class AudioBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.skidGain = null;
    this.windGain = null;
    this.enabled = false;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.34;
    this.master.connect(this.context.destination);

    this.engineOsc = this.context.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineGain = this.context.createGain();
    this.engineGain.gain.value = 0;
    const lowpass = this.context.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 620;
    this.engineOsc.connect(lowpass).connect(this.engineGain).connect(this.master);
    this.engineOsc.start();

    const noiseBuffer = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.noiseBuffer = noiseBuffer;

    this.skidGain = this.makeNoiseVoice(900, 0);
    this.windGain = this.makeNoiseVoice(260, 0);
    this.enabled = true;
  }

  makeNoiseVoice(frequency, level) {
    const source = this.context.createBufferSource();
    source.buffer = this.noiseBuffer;
    source.loop = true;
    const filter = this.context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.value = level;
    source.connect(filter).connect(gain).connect(this.master);
    source.start();
    return gain;
  }

  updateRace(speedKmh, drifting, offroad, boosting) {
    if (!this.enabled || !this.context) return;
    const t = this.context.currentTime;
    const rpm = 55 + speedKmh * 1.25 + (boosting ? 42 : 0);
    this.engineOsc.frequency.setTargetAtTime(rpm, t, 0.05);
    this.engineGain.gain.setTargetAtTime(0.035 + speedKmh / 9000, t, 0.08);
    this.skidGain.gain.setTargetAtTime(drifting ? 0.07 : offroad ? 0.045 : 0, t, 0.08);
    this.windGain.gain.setTargetAtTime(Math.min(0.08, speedKmh / 4200 + (boosting ? 0.025 : 0)), t, 0.12);
  }

  silence() {
    if (!this.enabled || !this.context) return;
    const t = this.context.currentTime;
    this.engineGain.gain.setTargetAtTime(0, t, 0.1);
    this.skidGain.gain.setTargetAtTime(0, t, 0.1);
    this.windGain.gain.setTargetAtTime(0, t, 0.1);
  }

  blip(kind = 'click') {
    this.ensure();
    if (!this.enabled || !this.context) return;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    const table = {
      click: [520, 0.055, 'triangle', 0.08],
      buy: [760, 0.12, 'triangle', 0.12],
      feat: [880, 0.28, 'sine', 0.16],
      boost: [220, 0.28, 'sawtooth', 0.12],
      hit: [90, 0.16, 'square', 0.18],
      finish: [440, 0.55, 'triangle', 0.16]
    };
    const [frequency, duration, type, volume] = table[kind] ?? table.click;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (kind === 'finish' || kind === 'feat') osc.frequency.exponentialRampToValueAtTime(frequency * 1.8, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }
}

import { clamp } from '../core/math.js';

const WEATHER = {
  sunrise: { label: 'terrace sunrise', grip: 1, visibility: 1, wind: 0.12, precipitation: 0, haze: 0.08, particle: '#ffd88a' },
  saltGlare: { label: 'salt glare', grip: 0.94, visibility: 0.92, wind: 0.22, precipitation: 0, haze: 0.22, particle: '#fff2c8' },
  canyonWind: { label: 'canyon crosswind', grip: 0.97, visibility: 0.96, wind: 0.72, precipitation: 0, haze: 0.15, particle: '#d99a58' },
  marketDusk: { label: 'lantern dusk', grip: 0.98, visibility: 0.9, wind: 0.12, precipitation: 0, haze: 0.12, particle: '#ffb66e' },
  mountainStorm: { label: 'mountain rain', grip: 0.79, visibility: 0.72, wind: 0.82, precipitation: 0.9, haze: 0.32, particle: '#b7d6d9' },
  lakeMist: { label: 'lake mist', grip: 0.87, visibility: 0.68, wind: 0.22, precipitation: 0.12, haze: 0.42, particle: '#d5e6ca' },
  starNight: { label: 'clear star night', grip: 0.96, visibility: 0.86, wind: 0.08, precipitation: 0, haze: 0.04, particle: '#f6e6ae' },
  cloudMist: { label: 'moving cloud mist', grip: 0.84, visibility: 0.62, wind: 0.42, precipitation: 0.18, haze: 0.5, particle: '#d2e0bd' },
  festivalWind: { label: 'festival wind', grip: 0.98, visibility: 0.95, wind: 0.5, precipitation: 0, haze: 0.1, particle: '#ffd08a' }
};

export class WeatherSystem {
  constructor(key = 'sunrise') {
    this.key = key;
    this.definition = WEATHER[key] ?? WEATHER.sunrise;
    this.time = 0;
    this.grip = this.definition.grip;
    this.gust = 0;
  }

  update(dt) {
    this.time += dt;
    const wave = Math.sin(this.time * 0.37) * 0.5 + Math.sin(this.time * 0.11 + 2) * 0.5;
    this.gust = wave * this.definition.wind;
    const wetPulse = this.definition.precipitation * (0.65 + 0.35 * Math.sin(this.time * 0.23 + 1));
    this.grip = clamp(this.definition.grip - wetPulse * 0.045 + Math.abs(this.gust) * -0.025, 0.68, 1.02);
  }

  get label() {
    return this.definition.label;
  }

  get visibility() {
    return clamp(this.definition.visibility - Math.abs(this.gust) * 0.08, 0.45, 1);
  }

  get haze() {
    return clamp(this.definition.haze + Math.abs(this.gust) * 0.08, 0, 0.62);
  }

  get precipitation() {
    return this.definition.precipitation;
  }

  get particleColor() {
    return this.definition.particle;
  }
}

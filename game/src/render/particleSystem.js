import { clamp } from '../core/math.js';

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.streakClock = 0;
  }

  emit(type, x, y, options = {}) {
    const count = options.count ?? 1;
    for (let i = 0; i < count; i++) {
      const spread = options.spread ?? 20;
      this.particles.push({
        type,
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread * 0.45,
        vx: (options.vx ?? 0) + (Math.random() - 0.5) * (options.jitter ?? 60),
        vy: (options.vy ?? -40) + (Math.random() - 0.5) * (options.jitter ?? 60),
        life: options.life ?? 0.65,
        age: 0,
        size: (options.size ?? 4) * (0.65 + Math.random() * 0.7),
        color: options.color ?? '#e9b44c',
        gravity: options.gravity ?? 0
      });
    }
    if (this.particles.length > 620) this.particles.splice(0, this.particles.length - 620);
  }

  speedStrokes(width, height, speed, boosting, dt) {
    this.streakClock -= dt;
    if (speed < 135 || this.streakClock > 0) return;
    this.streakClock = boosting ? 0.018 : 0.035;
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = width * 0.5 + side * (width * (0.28 + Math.random() * 0.25));
    const y = height * (0.35 + Math.random() * 0.55);
    this.emit('streak', x, y, {
      count: 1,
      vx: side * (140 + speed * 1.1),
      vy: 80 + speed * 0.35,
      life: 0.18,
      size: boosting ? 3.2 : 2,
      spread: 2,
      jitter: 5,
      color: boosting ? '#ffd88a' : '#fff0cf'
    });
  }

  update(dt) {
    for (const particle of this.particles) {
      particle.age += dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
    }
    this.particles = this.particles.filter((particle) => particle.age < particle.life);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const particle of this.particles) {
      const t = clamp(1 - particle.age / particle.life, 0, 1);
      ctx.globalAlpha = t * (particle.type === 'streak' ? 0.42 : 0.72);
      ctx.fillStyle = particle.color;
      if (particle.type === 'streak') {
        ctx.fillRect(particle.x, particle.y, particle.size * 8 * t, Math.max(1, particle.size * 0.45));
      } else if (particle.type === 'spark') {
        ctx.fillRect(particle.x, particle.y, particle.size * t, particle.size * 0.45 * t);
      } else {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * t, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

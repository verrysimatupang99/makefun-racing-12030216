import { clamp, positiveModulo, lerp } from '../core/math.js';
import { SEGMENT_LENGTH, ROAD_HALF_WIDTH } from '../race/trackGeometry.js';
import { drawBackdrop, drawSceneryObject } from './sceneryPainter.js';
import { drawRaceCar, drawNameplate } from './carPainter.js';
import { ParticleSystem } from './particleSystem.js';

const WIDTH = 1280;
const HEIGHT = 720;
const HORIZON = 318;
const CAMERA_DEPTH = 0.88;
const CAMERA_HEIGHT = 4.7;
const DRAW_SEGMENTS = 146;
const CURVE_ACCUMULATION = 0.105;

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
  ctx.closePath();
  ctx.fill();
}

function strip(near, far, nearScale, farScale) {
  return [
    [near.x - near.w * nearScale, near.y],
    [near.x + near.w * nearScale, near.y],
    [far.x + far.w * farScale, far.y],
    [far.x - far.w * farScale, far.y]
  ];
}

function interpolateProjection(points, distance) {
  if (!points.length || distance < points[0].z || distance > points[points.length - 1].z) return null;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (distance >= a.z && distance <= b.z) {
      const t = (distance - a.z) / Math.max(0.0001, b.z - a.z);
      return {
        z: distance,
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        w: lerp(a.w, b.w, t),
        scale: lerp(a.scale, b.scale, t),
        segment: t < 0.5 ? a.segment : b.segment,
        index: t < 0.5 ? a.index : b.index
      };
    }
  }
  return points[points.length - 1];
}

function drawCheckeredQuad(ctx, near, far) {
  const columns = 8;
  const rows = 2;
  for (let row = 0; row < rows; row++) {
    const rowT0 = row / rows;
    const rowT1 = (row + 1) / rows;
    const n0 = lerp(near.y, far.y, rowT0);
    const n1 = lerp(near.y, far.y, rowT1);
    const nw0 = lerp(near.w, far.w, rowT0);
    const nw1 = lerp(near.w, far.w, rowT1);
    const nx0 = lerp(near.x, far.x, rowT0);
    const nx1 = lerp(near.x, far.x, rowT1);
    for (let col = 0; col < columns; col++) {
      const c0 = col / columns * 2 - 1;
      const c1 = (col + 1) / columns * 2 - 1;
      ctx.fillStyle = (col + row) % 2 ? '#101817' : '#fff0cf';
      ctx.beginPath();
      ctx.moveTo(nx0 + nw0 * c0, n0);
      ctx.lineTo(nx0 + nw0 * c1, n0);
      ctx.lineTo(nx1 + nw1 * c1, n1);
      ctx.lineTo(nx1 + nw1 * c0, n1);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export class WorldRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = new ParticleSystem();
    this.trauma = 0;
    this.impactFlash = 0;
    this.time = 0;
    this.frame = 0;
    this.lastProjection = [];
  }

  buildProjection(state) {
    const track = state.track;
    const playerZ = positiveModulo(state.player.totalDistance, track.totalLength);
    const baseIndex = Math.floor(playerZ / SEGMENT_LENGTH);
    const playerSample = track.sampleAt(playerZ);
    const cameraY = playerSample.elevation + CAMERA_HEIGHT;
    const cameraX = state.player.lateral * ROAD_HALF_WIDTH;
    const centerX = WIDTH / 2;
    const centerY = HEIGHT / 2;
    const points = [];
    let curveOffset = 0;
    let curveVelocity = 0;

    for (let n = 0; n < DRAW_SEGMENTS; n++) {
      const worldIndex = baseIndex + n;
      const segment = track.segments[worldIndex % track.segments.length];
      let z = worldIndex * SEGMENT_LENGTH - playerZ;
      z = Math.max(0.45, z);
      const scale = CAMERA_DEPTH / z;
      const screenX = centerX + scale * (curveOffset - cameraX) * centerX;
      const screenY = HORIZON - scale * (segment.elevation - cameraY) * centerY;
      const screenW = scale * ROAD_HALF_WIDTH * centerX;
      points.push({
        index: segment.index,
        worldIndex,
        z,
        x: screenX,
        y: screenY,
        w: screenW,
        scale,
        segment,
        curveOffset
      });
      curveVelocity += segment.curve * CURVE_ACCUMULATION;
      curveOffset += curveVelocity;
    }
    return points;
  }

  render(race, dt) {
    const state = race.publicState();
    this.time += dt;
    this.frame += 1;
    this.trauma = Math.max(0, this.trauma - dt * 2.8);
    this.impactFlash = Math.max(0, this.impactFlash - dt * 2.4);
    this.processEvents(race, state);

    const canvas = this.canvas;
    if (canvas.width !== WIDTH || canvas.height !== HEIGHT) {
      canvas.width = WIDTH;
      canvas.height = HEIGHT;
    }
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma * 14;
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    drawBackdrop(ctx, WIDTH, HEIGHT, state);
    const points = this.buildProjection(state);
    this.lastProjection = points;
    this.drawRoad(ctx, points, state);
    this.drawTrackside(ctx, points, state);
    this.drawOpponentCars(ctx, points, state);
    this.drawPlayerCar(ctx, state);
    this.drawAtmosphere(ctx, state, dt);
    this.particles.speedStrokes(WIDTH, HEIGHT, state.player.speed, state.player.boosting, dt);
    this.particles.update(dt);
    this.particles.draw(ctx);
    this.drawCountdown(ctx, state);
    this.drawVignette(ctx, state);
    ctx.restore();
  }

  processEvents(race, state) {
    for (const event of race.consumeVisualEvents()) {
      if (event.type === 'collision') {
        this.trauma = Math.max(this.trauma, 0.85 * event.strength);
        this.impactFlash = 0.55;
        this.particles.emit('spark', WIDTH * 0.5, HEIGHT * 0.72, { count: 18, color: '#ffd166', spread: 80, life: 0.42, size: 4, vy: -90, gravity: 240 });
      } else if (event.type === 'scrape') {
        this.trauma = Math.max(this.trauma, 0.36 * event.severity);
        this.impactFlash = Math.max(this.impactFlash, 0.18);
        const side = state.player.lateral > 0 ? 1 : -1;
        this.particles.emit('spark', WIDTH * (0.5 + side * 0.19), HEIGHT * 0.72, { count: 9, color: '#ffbf69', spread: 18, life: 0.34, size: 3, vx: -side * 130, gravity: 300 });
      } else if (event.type === 'boost-start') {
        this.impactFlash = Math.max(this.impactFlash, 0.12);
      } else if (event.type === 'finish') {
        this.particles.emit('confetti', WIDTH * 0.5, HEIGHT * 0.25, { count: 90, color: '#e9b44c', spread: 420, life: 1.8, size: 5, vy: -30, gravity: 120 });
      }
    }
  }

  drawRoad(ctx, points, state) {
    const palette = state.circuit.palette;
    for (let i = points.length - 2; i >= 0; i--) {
      const near = points[i];
      const far = points[i + 1];
      if (near.y < -80 || far.y > HEIGHT + 160) continue;
      const alternate = near.index % 2 === 0;
      ctx.fillStyle = alternate ? palette.fieldA : palette.fieldB;
      ctx.fillRect(0, Math.max(0, far.y), WIDTH, Math.max(0, near.y - far.y + 1));

      polygon(ctx, strip(near, far, 1.32, 1.32), alternate ? palette.shoulder : palette.horizon);
      polygon(ctx, strip(near, far, 1.12, 1.12), alternate ? palette.edge : palette.lane);
      polygon(ctx, strip(near, far, 1, 1), alternate ? palette.road : palette.roadAlt);

      if (near.index % 4 < 2) {
        polygon(ctx, [
          [near.x - near.w * 0.022, near.y],
          [near.x + near.w * 0.022, near.y],
          [far.x + far.w * 0.018, far.y],
          [far.x - far.w * 0.018, far.y]
        ], palette.lane);
      }

      const edgeColor = near.index % 6 < 3 ? palette.accent : '#fff0cf';
      polygon(ctx, [
        [near.x - near.w * 1.0, near.y],
        [near.x - near.w * 0.93, near.y],
        [far.x - far.w * 0.93, far.y],
        [far.x - far.w * 1.0, far.y]
      ], edgeColor);
      polygon(ctx, [
        [near.x + near.w * 0.93, near.y],
        [near.x + near.w * 1.0, near.y],
        [far.x + far.w * 1.0, far.y],
        [far.x + far.w * 0.93, far.y]
      ], edgeColor);
      if (state.weather.precipitation > 0.25 && near.index % 3 === 0) {
        ctx.globalAlpha = 0.07;
        polygon(ctx, strip(near, far, 0.38, 0.38), '#ffffff');
        ctx.globalAlpha = 1;
      }

      if (near.index === 0 || far.index === 0) drawCheckeredQuad(ctx, near, far);
    }
  }

  drawTrackside(ctx, points, state) {
    const palette = state.circuit.palette;
    for (let i = points.length - 2; i >= 1; i--) {
      const point = points[i];
      if (point.z < 4 || point.y > HEIGHT + 90) continue;
      const pixelsPerMeter = point.scale * WIDTH * 0.5;
      for (const object of point.segment.objects) {
        if (object.kind === 'finishGantry') {
          drawSceneryObject(ctx, object, point.x, point.y, pixelsPerMeter, palette, point.w * 2);
        } else {
          const sideRatio = object.offset / ROAD_HALF_WIDTH;
          const x = point.x + object.side * point.w * sideRatio;
          drawSceneryObject(ctx, object, x, point.y, pixelsPerMeter, palette, point.w * 2);
        }
      }
    }
  }

  drawOpponentCars(ctx, points, state) {
    const cars = state.opponents
      .map((car) => ({ car, dz: car.totalDistance - state.player.totalDistance }))
      .filter((entry) => !entry.car.eliminationOut && entry.dz > 3 && entry.dz < 850)
      .sort((a, b) => b.dz - a.dz);
    for (const entry of cars) {
      const projection = interpolateProjection(points, entry.dz);
      if (!projection) continue;
      const laneMeters = entry.car.lateral * ROAD_HALF_WIDTH;
      const x = projection.x + laneMeters * projection.scale * WIDTH * 0.5;
      const width = clamp(4.6 * projection.scale * WIDTH * 0.5, 5, 154);
      const y = projection.y + width * 0.03;
      drawRaceCar(ctx, x, y, width, entry.car.machine, {
        number: entry.car.rival.short.charCodeAt(0) % 40 + 3,
        steer: 0,
        drift: clamp(Math.abs(entry.car.lateral) * 0.25, 0, 0.3),
        alpha: clamp(1.2 - entry.dz / 850, 0.25, 1)
      });
      drawNameplate(ctx, x, y - width * 0.62, width, entry.car.rival.short, entry.car.rival.color);
    }
  }

  drawPlayerCar(ctx, state) {
    const player = state.player;
    const x = WIDTH * 0.5 - player.steerVisual * 18;
    const y = HEIGHT * 0.925;
    const width = 228 + clamp(player.speed - 150, 0, 110) * 0.08;
    drawRaceCar(ctx, x, y, width, state.player.machine, {
      number: 13,
      steer: player.steerVisual,
      drift: player.driftAmount,
      boosting: player.boosting,
      collisionTilt: this.trauma * (Math.random() - 0.5) * 0.04
    });

    if (player.driftAmount > 0.25) {
      const side = player.steerVisual >= 0 ? -1 : 1;
      this.particles.emit('dust', x + side * width * 0.3, y - width * 0.08, {
        count: Math.ceil(2 + player.driftAmount * 3), color: state.circuit.palette.shoulder,
        spread: 22, life: 0.58, size: 5, vx: side * 60, vy: -20, jitter: 45
      });
    }
    if (player.offroad && player.speed > 25) {
      this.particles.emit('dust', x, y - width * 0.05, {
        count: 3, color: state.circuit.palette.fieldB,
        spread: 120, life: 0.62, size: 5, vy: -34, jitter: 65
      });
    }
    if (player.boosting) {
      this.particles.emit('boost', x, y - width * 0.08, {
        count: 3, color: '#ffd166', spread: 32, life: 0.22, size: 3, vy: 120, jitter: 30
      });
    }
  }

  drawAtmosphere(ctx, state, dt) {
    const weather = state.weather;
    const palette = state.circuit.palette;
    if (weather.haze > 0.03) {
      const haze = ctx.createLinearGradient(0, HEIGHT * 0.28, 0, HEIGHT * 0.76);
      haze.addColorStop(0, `rgba(238,232,196,${weather.haze * 0.28})`);
      haze.addColorStop(0.55, `rgba(238,232,196,${weather.haze * 0.12})`);
      haze.addColorStop(1, 'rgba(238,232,196,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, HEIGHT * 0.22, WIDTH, HEIGHT * 0.62);
    }

    if (weather.precipitation > 0.03) {
      ctx.save();
      ctx.strokeStyle = weather.key === 'mountainStorm' ? 'rgba(198,225,228,0.55)' : 'rgba(220,235,218,0.33)';
      ctx.lineWidth = 1;
      const count = Math.floor(90 * weather.precipitation);
      for (let i = 0; i < count; i++) {
        const x = positiveModulo(i * 131 + this.time * 460 + weather.gust * 120, WIDTH + 80) - 40;
        const y = positiveModulo(i * 71 + this.time * 760, HEIGHT + 80) - 40;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 10 - weather.gust * 9, y + 24);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (Math.abs(weather.gust) > 0.12 && weather.precipitation < 0.4) {
      ctx.save();
      ctx.globalAlpha = Math.abs(weather.gust) * 0.18;
      ctx.strokeStyle = weather.particleColor;
      for (let i = 0; i < 16; i++) {
        const y = HEIGHT * 0.44 + positiveModulo(i * 37 + this.time * 70, HEIGHT * 0.42);
        const x = positiveModulo(i * 173 + this.time * weather.gust * 260, WIDTH + 160) - 80;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + 70, y - 10, x + 120, y + 12, x + 190, y - 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.slipstream) {
      ctx.save();
      ctx.globalAlpha = 0.16 + Math.sin(this.time * 9) * 0.04;
      ctx.strokeStyle = '#fff0cf';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const inset = i * 19;
        ctx.beginPath();
        ctx.ellipse(WIDTH / 2, HEIGHT * 0.61, 155 + inset, 68 + inset * 0.2, 0, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawCountdown(ctx, state) {
    if (state.phase !== 'countdown') return;
    const lit = state.countdown > 2.1 ? 1 : state.countdown > 1.1 ? 2 : 3;
    ctx.save();
    ctx.fillStyle = 'rgba(12,20,20,0.72)';
    ctx.beginPath();
    ctx.roundRect(WIDTH / 2 - 112, 82, 224, 78, 16);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lit ? ['#e85f4c', '#e9b44c', '#39b9a8'][i] : '#27312f';
      ctx.beginPath();
      ctx.arc(WIDTH / 2 - 62 + i * 62, 121, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawVignette(ctx, state) {
    if (this.impactFlash > 0) {
      ctx.fillStyle = `rgba(255,240,207,${this.impactFlash * 0.18})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
    const gradient = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, HEIGHT * 0.36, WIDTH / 2, HEIGHT / 2, HEIGHT * 0.83);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, `rgba(5,9,9,${0.32 + clamp(state.player.speed / 500, 0, 0.18)})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

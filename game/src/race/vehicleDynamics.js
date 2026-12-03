import { clamp, lerp } from '../core/math.js';
import { ROAD_HALF_WIDTH } from './trackGeometry.js';

export class PlayerVehicle {
  constructor(machine, stats) {
    this.machine = machine;
    this.stats = stats;
    this.reset();
  }

  reset(startDistance = -46) {
    this.totalDistance = startDistance;
    this.speed = 0;
    this.lateral = 0;
    this.steerVisual = 0;
    this.driftAmount = 0;
    this.driftDistance = 0;
    this.boost = 58;
    this.boosting = false;
    this.gripHealth = 1;
    this.offroad = false;
    this.scraping = false;
    this.airborne = false;
    this.collisionCooldown = 0;
    this.topSpeed = 0;
    this.cleanMeter = 0;
    this.distanceSinceStart = 0;
  }

  get maximumSpeed() {
    return 145 + this.stats.power * 1.08 + (this.boosting ? 24 + this.stats.boost * 0.08 : 0);
  }

  update(dt, input, track, context = {}) {
    const events = [];
    const weatherGrip = context.weatherGrip ?? 1;
    const speedRatio = clamp(this.speed / Math.max(1, this.maximumSpeed), 0, 1.25);
    const effectiveGrip = clamp((0.68 + this.stats.grip / 210) * weatherGrip * (0.72 + this.gripHealth * 0.28), 0.45, 1.32);

    if (input.boost && this.boost > 2 && this.speed > 38) {
      if (!this.boosting) events.push({ type: 'boost-start' });
      this.boosting = true;
      this.boost = Math.max(0, this.boost - 27 * dt);
    } else {
      this.boosting = false;
      let charge = 2.6 + this.stats.boost * 0.018;
      if (this.driftAmount > 0.25) charge += 8.5;
      if (context.slipstream) charge += 8;
      if (!input.throttle) charge *= 0.45;
      this.boost = clamp(this.boost + charge * dt, 0, 100);
    }

    if (input.throttle) {
      const launch = this.speed < 18 ? 1.28 : 1;
      const boostPush = this.boosting ? 20 + this.stats.boost * 0.11 : 0;
      const acceleration = (18 + this.stats.power * 0.31 + boostPush) * launch * (1 - speedRatio * 0.78);
      this.speed += Math.max(3, acceleration) * dt;
    } else {
      this.speed -= (6 + speedRatio * 9) * dt;
    }

    if (input.brake) {
      const brakePower = 27 + this.stats.brake * 0.29;
      this.speed -= brakePower * (0.72 + effectiveGrip * 0.28) * dt;
      events.push({ type: 'braking' });
    }

    const grade = track.gradeAt(this.totalDistance + 60);
    this.speed -= grade * 24 * dt;
    this.speed -= speedRatio * speedRatio * 6.5 * dt;

    const curve = track.curveAt(this.totalDistance + 38 + this.speed * 0.32);
    const wantsDrift = input.drift && this.speed > 72 && Math.abs(input.steer) > 0.1;
    this.driftAmount = lerp(this.driftAmount, wantsDrift ? 1 : 0, 1 - Math.exp(-dt * (wantsDrift ? 7 : 5)));
    const steeringPower = (1.05 + this.speed / 175) * (wantsDrift ? 1.48 : 1) * effectiveGrip;
    this.lateral += input.steer * steeringPower * dt;

    const cornerSeverity = Math.abs(curve);
    const recommended = track.recommendedSpeedAt(this.totalDistance + 55);
    const overSpeed = Math.max(0, this.speed - recommended);
    const curvePull = curve * (this.speed / 225) ** 2 * (0.74 + overSpeed / 150) * (wantsDrift ? 0.52 : 1);
    this.lateral -= curvePull * dt * 2.4;

    if (overSpeed > 8 && cornerSeverity > 0.5) {
      const strain = overSpeed / 165;
      this.gripHealth = clamp(this.gripHealth - strain * dt * (wantsDrift ? 0.2 : 0.52), 0.36, 1);
      if (!wantsDrift) this.speed -= strain * 8 * dt;
      if (overSpeed > 42 && !wantsDrift) events.push({ type: 'understeer', amount: overSpeed });
    } else {
      this.gripHealth = clamp(this.gripHealth + dt * 0.045, 0.36, 1);
    }

    if (this.driftAmount > 0.22) {
      const driftRate = (this.speed / 3.6) * this.driftAmount * Math.abs(input.steer || Math.sign(curve) || 1);
      this.driftDistance += driftRate * dt;
      this.speed -= (2.6 + cornerSeverity * 2.2) * this.driftAmount * dt;
      events.push({ type: 'drift', rate: driftRate });
    }

    this.offroad = Math.abs(this.lateral) > 1.04;
    this.scraping = Math.abs(this.lateral) > 1.31;
    if (this.offroad) {
      const roughness = 25 + this.speed * 0.1;
      this.speed -= roughness * dt * (context.offroadDrag ?? 1);
      this.gripHealth = clamp(this.gripHealth - dt * 0.12, 0.3, 1);
      events.push({ type: 'offroad' });
    }
    if (this.scraping) {
      this.lateral = clamp(this.lateral, -1.34, 1.34);
      if (this.collisionCooldown <= 0) {
        events.push({ type: 'scrape', severity: clamp(this.speed / 180, 0.2, 1) });
        this.collisionCooldown = 0.5;
      }
      this.speed -= (28 + this.speed * 0.12) * dt;
    }

    this.collisionCooldown = Math.max(0, this.collisionCooldown - dt);
    this.lateral = clamp(this.lateral, -1.38, 1.38);
    this.speed = clamp(this.speed, 0, this.maximumSpeed + 18);
    const meters = (this.speed / 3.6) * dt;
    this.totalDistance += meters;
    this.distanceSinceStart += meters;
    this.topSpeed = Math.max(this.topSpeed, this.speed);
    this.cleanMeter += meters;
    this.steerVisual = lerp(this.steerVisual, input.steer, 1 - Math.exp(-dt * 9));

    if (this.speed >= 260) events.push({ type: 'speed-260' });
    return events;
  }

  applyCollision(strength = 0.5, lateralPush = 0) {
    this.speed *= clamp(1 - strength * 0.24, 0.56, 0.94);
    this.lateral += lateralPush;
    this.gripHealth = clamp(this.gripHealth - strength * 0.12, 0.3, 1);
    this.collisionCooldown = Math.max(this.collisionCooldown, 0.65);
  }

  visualState() {
    return {
      speed: this.speed,
      lateral: this.lateral,
      lateralMeters: this.lateral * ROAD_HALF_WIDTH,
      steer: this.steerVisual,
      drift: this.driftAmount,
      boosting: this.boosting,
      offroad: this.offroad,
      scraping: this.scraping,
      gripHealth: this.gripHealth
    };
  }
}

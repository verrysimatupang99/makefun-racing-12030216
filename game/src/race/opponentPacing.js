import { clamp, lerp, createSeededRandom } from '../core/math.js';
import { machineById } from '../data/machines.js';
import { ROAD_HALF_WIDTH } from './trackGeometry.js';

export class OpponentPack {
  constructor(rivals, track, event) {
    this.track = track;
    this.event = event;
    this.random = createSeededRandom(`${event.id}-rivals`);
    const grid = [-12, -21, -31, -55, -66, -78, -91, -106, -121];
    this.cars = rivals.map((rival, index) => ({
      rival,
      machine: machineById(rival.machineId),
      totalDistance: grid[index % grid.length] - Math.floor(index / grid.length) * 10,
      speed: 0,
      lateral: (index % 2 === 0 ? -0.38 : 0.38) + (this.random() - 0.5) * 0.16,
      preferredLane: (index % 3) - 1,
      finished: false,
      finishTime: null,
      eliminationOut: false,
      wobbleSeed: this.random() * 1000,
      contactCooldown: 0,
      topSpeed: 0
    }));
  }

  resetForGrid(playerDistance = -46) {
    const grid = [-12, -21, -31, -55, -66, -78, -91, -106, -121];
    this.cars.forEach((car, index) => {
      car.totalDistance = Math.min(grid[index % grid.length], playerDistance + 14 + index * -8);
      car.speed = 0;
      car.finished = false;
      car.finishTime = null;
      car.eliminationOut = false;
    });
  }

  update(dt, player, raceTime, raceDistance, weatherGrip = 1, eliminationActive = false) {
    const contacts = [];
    for (const car of this.cars) {
      if (car.eliminationOut) {
        car.speed = Math.max(0, car.speed - 30 * dt);
        car.totalDistance += (car.speed / 3.6) * dt;
        continue;
      }
      const sampleDistance = car.totalDistance + 48 + car.speed * 0.8;
      const recommended = this.track.recommendedSpeedAt(sampleDistance);
      const straightness = clamp(Math.abs(this.track.curveAt(sampleDistance)), 0, 2.8);
      const paceBias = 0.86 + car.rival.pace * 0.16 + this.event.tier * 0.008;
      let target = lerp(178 + this.event.tier * 8, recommended, 0.92) * paceBias;
      target -= straightness * (5 - car.rival.aggression * 3);
      target *= clamp(weatherGrip + car.rival.consistency * 0.08, 0.72, 1.08);

      const gapToPlayer = player.totalDistance - car.totalDistance;
      const rubberBand = clamp(gapToPlayer / 520, -0.09, 0.13);
      target *= 1 + rubberBand;
      if (car.finished) target = Math.min(target, 92);

      const acceleration = car.speed < target ? 33 + car.machine.stats.power * 0.12 : -(42 + car.machine.stats.brake * 0.1);
      car.speed += acceleration * dt * (car.speed < target ? 1 : clamp((car.speed - target) / 28, 0.25, 1));
      car.speed = clamp(car.speed, 0, 296 + this.event.tier * 5);
      car.totalDistance += (car.speed / 3.6) * dt;
      car.topSpeed = Math.max(car.topSpeed, car.speed);

      const curveSide = Math.sign(this.track.curveAt(car.totalDistance + 90)) || 1;
      const dzAhead = car.totalDistance - player.totalDistance;
      const lateralNow = car.lateral - player.lateral;
      const avoidance = dzAhead > -2 && dzAhead < 28 && Math.abs(lateralNow) < 0.46
        ? Math.sign(lateralNow || car.preferredLane || 1) * 0.42
        : 0;
      const laneGoal = clamp(
        car.preferredLane * 0.34 + Math.sin(raceTime * 0.42 + car.wobbleSeed) * 0.15 - curveSide * 0.1 + avoidance,
        -0.78,
        0.78
      );
      car.lateral = lerp(car.lateral, laneGoal, 1 - Math.exp(-dt * (1.2 + car.rival.consistency)));

      const dz = car.totalDistance - player.totalDistance;
      const lateralMeters = car.lateral * ROAD_HALF_WIDTH - player.lateral * ROAD_HALF_WIDTH;
      if (!car.finished && Math.abs(dz) < 5.2 && Math.abs(lateralMeters) < 2.75 && car.contactCooldown <= 0 && player.speed > 20 && player.speed > car.speed - 8) {
        const strength = clamp((player.speed - car.speed + 35) / 170, 0.12, 0.72);
        contacts.push({ car, strength, push: Math.sign(lateralMeters || (this.random() - 0.5)) * 0.28 });
        car.contactCooldown = 1.35;
        car.speed *= 0.94;
      }
      car.contactCooldown = Math.max(0, car.contactCooldown - dt);

      if (!car.finished && car.totalDistance >= raceDistance) {
        car.finished = true;
        car.finishTime = raceTime;
      }
    }
    return contacts;
  }

  activeCars() {
    return this.cars.filter((car) => !car.eliminationOut);
  }

  nearestAhead(distance) {
    let best = null;
    for (const car of this.cars) {
      if (car.eliminationOut) continue;
      const dz = car.totalDistance - distance;
      if (dz > 1 && dz < 90 && (!best || dz < best.dz)) best = { car, dz };
    }
    return best;
  }

  eliminationCandidates(raceDistance) {
    return this.cars
      .filter((car) => !car.eliminationOut && !car.finished && car.totalDistance < raceDistance)
      .sort((a, b) => a.totalDistance - b.totalDistance);
  }
}

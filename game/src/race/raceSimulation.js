import { clamp, formatTime } from '../core/math.js';
import { RIVALS } from '../data/rivals.js';
import { circuitById } from '../data/circuits.js';
import { TrackModel } from './trackGeometry.js';
import { PlayerVehicle } from './vehicleDynamics.js';
import { OpponentPack } from './opponentPacing.js';
import { WeatherSystem } from './weatherSystem.js';
import { FeatTracker } from './featTracker.js';

export class RaceSimulation {
  constructor(event, profile, options = {}) {
    this.event = event;
    this.profile = profile;
    this.circuit = circuitById(event.circuitId);
    this.track = new TrackModel(this.circuit);
    this.weather = new WeatherSystem(options.weather ?? this.circuit.weather);
    this.machine = options.machine ?? profile.selectedMachine;
    this.stats = options.stats ?? profile.effectiveStats(this.machine);
    this.player = new PlayerVehicle(this.machine, this.stats);
    this.opponents = new OpponentPack(RIVALS, this.track, event);
    this.feats = new FeatTracker(profile);
    this.raceDistance = event.laps * this.track.totalLength;
    this.phase = 'countdown';
    this.countdown = 3.2;
    this.raceTime = -3.2;
    this.totalTime = 0;
    this.position = 8;
    this.previousPosition = 8;
    this.lap = 1;
    this.lapTimes = [];
    this.lapStartTime = 0;
    this.nextLapMarker = 0;
    this.messages = [];
    this.events = [];
    this.slipstream = false;
    this.finished = false;
    this.eliminated = false;
    this.finishResult = null;
    this.eliminationClock = 21;
    this.eliminationNumber = 0;
    this.freeze = Boolean(options.freeze);
    this.demo = Boolean(options.demo);
    this.lastInput = { steer: 0, throttle: false, brake: false, drift: false, boost: false };
    this.offroadMeters = 0;
  }

  autopilotInput() {
    const look = this.player.totalDistance + 65 + this.player.speed * 0.55;
    const curve = this.track.curveAt(look);
    const recommended = this.track.recommendedSpeedAt(look);
    const laneError = -this.player.lateral * 1.2;
    let avoidance = 0;
    const nearest = this.opponents.nearestAhead(this.player.totalDistance);
    if (nearest && nearest.dz < 34 && Math.abs(nearest.car.lateral - this.player.lateral) < 0.42) {
      avoidance = Math.sign(this.player.lateral - nearest.car.lateral || -nearest.car.lateral || 1) * 0.46;
    }
    const steer = clamp(curve * 0.3 + laneError + avoidance, -1, 1);
    return {
      steer,
      throttle: this.player.speed < recommended + 2,
      brake: this.player.speed > recommended + 8,
      drift: Math.abs(curve) > 1.55 && this.player.speed > 100,
      boost: Math.abs(curve) < 0.45 && this.player.boost > 65,
      restart: false,
      pause: false
    };
  }

  update(dt, input = null) {
    if (this.freeze) {
      this.weather.update(dt * 0.2);
      return;
    }
    const controls = input ?? this.autopilotInput();
    this.lastInput = controls;
    this.weather.update(dt);

    if (this.phase === 'countdown') {
      this.countdown -= dt;
      this.raceTime = -Math.max(0, this.countdown);
      if (this.countdown <= 0) {
        this.phase = 'racing';
        this.raceTime = 0;
        this.pushMessage('GREEN — the highland sortie is live', 'go');
      }
      return;
    }

    if (!this.finished && !this.eliminated) this.raceTime += dt;
    this.totalTime = Math.max(0, this.raceTime);

    const nearest = this.opponents.nearestAhead(this.player.totalDistance);
    this.slipstream = Boolean(
      nearest && nearest.dz < 36 && nearest.dz > 5 &&
      Math.abs(nearest.car.lateral - this.player.lateral) < 0.34 &&
      this.player.speed > 132 && !this.player.offroad
    );

    const raceContext = {
      weatherGrip: this.weather.grip,
      slipstream: this.slipstream,
      offroadDrag: this.event.mode === 'driftTrial' ? 0.85 : 1
    };
    const playerEvents = this.player.update(dt, controls, this.track, raceContext);
    for (const event of playerEvents) this.handlePlayerEvent(event);

    const contacts = this.opponents.update(
      dt,
      this.player,
      this.totalTime,
      this.raceDistance,
      this.weather.grip,
      this.event.mode === 'elimination'
    );
    for (const contact of contacts) {
      this.player.applyCollision(contact.strength, contact.push);
      this.feats.noteEvent('collision', contact);
      this.events.push({ type: 'collision', strength: contact.strength });
      this.pushMessage(`Contact with ${contact.car.rival.name}`, 'bad');
    }

    if (this.player.offroad) this.offroadMeters += (this.player.speed / 3.6) * dt;
    this.updateLaps();
    this.updatePosition();
    this.updateElimination(dt);

    const state = this.publicState();
    this.feats.noteFrame(state, dt);
    if (!this.finished && this.player.totalDistance >= this.raceDistance) this.finishRace();
    if (controls.restart) this.restartRace();
  }

  handlePlayerEvent(event) {
    if (event.type === 'scrape') {
      this.feats.noteEvent('scrape', event);
      this.events.push({ type: 'scrape', severity: event.severity });
      this.pushMessage('Paint scrape — the fence takes its tax', 'bad');
    } else if (event.type === 'boost-start') {
      this.feats.noteEvent('boost-start', { raceTime: this.raceTime });
      this.events.push({ type: 'boost-start' });
    } else if (event.type === 'understeer' && event.amount > 55) {
      this.events.push({ type: 'understeer', amount: event.amount });
    } else if (event.type === 'offroad') {
      this.events.push({ type: 'offroad' });
    } else if (event.type === 'drift') {
      this.events.push({ type: 'drift', rate: event.rate });
    }
  }

  updateLaps() {
    while (this.player.totalDistance >= this.nextLapMarker && this.nextLapMarker <= this.raceDistance) {
      if (this.nextLapMarker === 0) {
        this.lapStartTime = this.raceTime;
      } else {
        const lapTime = Math.max(0, this.raceTime - this.lapStartTime);
        if (lapTime > 3) this.lapTimes.push(lapTime);
        this.lapStartTime = this.raceTime;
        if (this.player.totalDistance < this.raceDistance) {
          this.pushMessage(`LAP ${Math.min(this.event.laps, this.lapTimes.length + 1)} · ${formatTime(lapTime)}`, 'lap');
        }
      }
      this.nextLapMarker += this.track.totalLength;
    }
    this.lap = clamp(Math.floor(Math.max(0, this.player.totalDistance) / this.track.totalLength) + 1, 1, this.event.laps);
  }

  updatePosition() {
    const ahead = this.opponents.cars.filter((car) => !car.eliminationOut && car.totalDistance > this.player.totalDistance).length;
    this.position = ahead + 1;
    if (this.position < this.previousPosition && this.raceTime > 4) {
      this.pushMessage(`POSITION GAINED — P${this.position}`, 'good');
    } else if (this.position > this.previousPosition && this.raceTime > 4) {
      this.pushMessage(`Position lost — P${this.position}`, 'bad');
    }
    this.previousPosition = this.position;
  }

  updateElimination(dt) {
    if (this.event.mode !== 'elimination' || this.finished || this.eliminated || this.raceTime < 0) return;
    this.eliminationClock -= dt;
    if (this.eliminationClock > 0) return;
    this.eliminationNumber += 1;
    this.eliminationClock = 22;
    const standings = this.standings().filter((row) => !row.eliminated && !row.finished);
    const last = standings[standings.length - 1];
    if (!last) return;
    if (last.isPlayer) {
      this.eliminated = true;
      this.pushMessage('ELIMINATED AT THE BEACON', 'bad');
      this.finishRace(true);
    } else {
      const car = this.opponents.cars.find((candidate) => candidate.rival.id === last.id);
      if (car) car.eliminationOut = true;
      this.feats.noteEvent('elimination-survived');
      this.pushMessage(`${last.name} is called home at beacon ${this.eliminationNumber}`, 'cut');
    }
  }

  standings() {
    const rows = this.opponents.cars.map((car) => ({
      id: car.rival.id,
      name: car.rival.name,
      short: car.rival.short,
      machine: car.machine.name,
      color: car.rival.color,
      totalDistance: car.totalDistance,
      speed: car.speed,
      finished: car.finished,
      finishTime: car.finishTime,
      eliminated: car.eliminationOut,
      isPlayer: false
    }));
    rows.push({
      id: 'player',
      name: 'You',
      short: 'YOU',
      machine: this.machine.name,
      color: this.machine.color,
      totalDistance: this.player.totalDistance,
      speed: this.player.speed,
      finished: this.finished,
      finishTime: this.finishResult?.totalTime ?? null,
      eliminated: this.eliminated,
      isPlayer: true
    });
    rows.sort((a, b) => b.totalDistance - a.totalDistance);
    const leader = rows[0];
    for (const [index, row] of rows.entries()) {
      row.position = index + 1;
      row.gapSeconds = row === leader ? 0 : Math.max(0.1, (leader.totalDistance - row.totalDistance) / Math.max(28, row.speed / 3.6));
    }
    return rows;
  }

  finishRace(eliminated = false) {
    if (this.finishResult) return;
    const finalLapTime = Math.max(0, this.raceTime - this.lapStartTime);
    if (finalLapTime > 3 && !eliminated) this.lapTimes.push(finalLapTime);
    const rows = this.standings();
    const playerRow = rows.find((row) => row.isPlayer);
    const position = eliminated ? rows.length : playerRow.position;
    const nearestFinishGap = Math.min(...rows
      .filter((row) => !row.isPlayer && row.finishTime !== null)
      .map((row) => Math.abs(row.finishTime - this.raceTime)), 99);
    const closeByDistance = rows.some((row) => !row.isPlayer && Math.abs(row.totalDistance - this.player.totalDistance) < 12);
    const result = {
      event: this.event,
      circuit: this.circuit,
      machine: this.machine,
      position,
      eliminated,
      totalTime: Math.max(0, this.raceTime),
      bestLap: this.lapTimes.length ? Math.min(...this.lapTimes) : finalLapTime,
      lapTimes: [...this.lapTimes],
      driftDistance: this.player.driftDistance,
      topSpeed: this.player.topSpeed,
      boostRemaining: this.player.boost,
      boostingAtFinish: this.player.boosting,
      closeFinish: nearestFinishGap < 0.5 || closeByDistance,
      objectiveMet: false,
      standings: rows,
      offroadMeters: this.offroadMeters
    };
    if (eliminated) result.objectiveMet = false;
    else if (this.event.objective === 'win') result.objectiveMet = position === 1;
    else if (this.event.objective === 'podium') result.objectiveMet = position <= this.event.target;
    else if (this.event.objective === 'drift') result.objectiveMet = this.player.driftDistance >= this.event.target;
    else result.objectiveMet = position <= this.event.target;

    result.newFeats = this.feats.finish(this.event, result);
    result.purse = this.profile.recordResult(this.event, result);
    this.finished = !eliminated;
    this.eliminated = eliminated;
    this.finishResult = result;
    this.events.push({ type: eliminated ? 'eliminated' : 'finish' });
    this.pushMessage(eliminated ? 'Eliminated — retry the sortie' : `FINISH · P${position} · ${formatTime(result.totalTime)}`, eliminated ? 'bad' : 'finish');
  }

  restartRace() {
    const fresh = new RaceSimulation(this.event, this.profile, { machine: this.machine, stats: this.stats, demo: this.demo });
    Object.assign(this, fresh);
  }

  pushMessage(text, kind = 'info') {
    this.messages.push({ text, kind, time: performance.now() / 1000 });
    if (this.messages.length > 5) this.messages.shift();
  }

  consumeVisualEvents() {
    const events = [...this.events];
    this.events.length = 0;
    return events;
  }

  cornerCall() {
    if (this.lap >= this.event.laps && this.raceDistance - this.player.totalDistance < 480) return null;
    const ahead = this.track.strongestCurveAhead(this.player.totalDistance + 40, 420);
    if (!ahead) return null;
    const severity = ahead.severity > 1.8 ? 1 : ahead.severity > 1.15 ? 2 : 3;
    const speedAdvice = this.player.speed > this.track.recommendedSpeedAt(this.player.totalDistance + ahead.distance) + 14 ? 'BRAKE' : 'HOLD';
    return { ...ahead, severity, speedAdvice };
  }

  publicState() {
    return {
      event: this.event,
      circuit: this.circuit,
      track: this.track,
      weather: this.weather,
      player: this.player,
      opponents: this.opponents.cars,
      phase: this.phase,
      countdown: this.countdown,
      raceTime: this.raceTime,
      totalTime: this.totalTime,
      lap: this.lap,
      laps: this.event.laps,
      lapTimes: this.lapTimes,
      bestLap: this.lapTimes.length ? Math.min(...this.lapTimes) : null,
      position: this.position,
      standings: this.standings(),
      slipstream: this.slipstream,
      finished: this.finished,
      eliminated: this.eliminated,
      finishResult: this.finishResult,
      raceDistance: this.raceDistance,
      cornerCall: this.cornerCall(),
      eliminationClock: this.eliminationClock,
      messages: [...this.messages]
    };
  }

  arrangeFinishApproach() {
    const targetDistance = this.raceDistance - 68;
    this.phase = 'racing';
    this.countdown = 0;
    this.raceTime = 204.2;
    this.totalTime = 204.2;
    this.player.totalDistance = targetDistance;
    this.player.speed = 216;
    this.player.topSpeed = 236;
    this.player.boost = 72;
    this.player.boosting = true;
    this.player.driftDistance = 318;
    this.player.driftAmount = 0.58;
    this.player.steerVisual = 0.42;
    this.player.lateral = 0.18;
    this.lap = this.event.laps;
    this.lapTimes = [67.482, 68.116];
    this.lapStartTime = 135.598;
    this.nextLapMarker = this.raceDistance;
    const offsets = [24, 47, -17, -36, -58, -84, -112, -139, -170];
    const lanes = [-0.34, 0.3, -0.44, 0.42, -0.2, 0.2, -0.48, 0.48, 0];
    this.opponents.cars.forEach((car, index) => {
      car.totalDistance = targetDistance + offsets[index];
      car.speed = 204 + (index % 4) * 7;
      car.lateral = lanes[index];
      car.topSpeed = Math.max(car.speed, 225);
    });
    this.updatePosition();
    this.pushMessage('FINISH GATE AHEAD — podium purse on the line', 'finish');
  }
}

import { clamp, formatTime, formatGap } from '../core/math.js';
import { objectiveText } from '../data/career.js';
import { drawMinimap } from './minimap.js';

export class RaceHud {
  constructor(root) {
    this.root = root;
    this.root.innerHTML = `
      <section class="hud-panel hud-position">
        <span class="hud-kicker">POSITION</span>
        <strong data-hud="position">P–/10</strong>
        <span data-hud="lap">LAP –/–</span>
      </section>
      <section class="hud-panel hud-event">
        <span data-hud="event">EVENT</span>
        <strong data-hud="race-note">FORMING GRID</strong>
        <span data-hud="weather">weather</span>
      </section>
      <section class="hud-panel hud-timing">
        <span class="hud-kicker">RACE TIME</span>
        <strong data-hud="time">0:00.000</strong>
        <span data-hud="best">BEST --:--.---</span>
      </section>
      <ol class="hud-standings" data-hud="standings" aria-label="standings"></ol>
      <section class="hud-panel hud-speed">
        <span class="hud-kicker">SPEED</span>
        <strong><span data-hud="speed">0</span><small> km/h</small></strong>
        <div class="meter speed"><i data-hud="speed-bar"></i></div>
      </section>
      <section class="hud-panel hud-systems">
        <label>EMBER BOOST <b data-hud="boost-text">0%</b></label>
        <div class="meter boost"><i data-hud="boost-bar"></i></div>
        <label>TIRE GRIP <b data-hud="grip-text">0%</b></label>
        <div class="meter grip"><i data-hud="grip-bar"></i></div>
        <p data-hud="state-line">W/↑ throttle · S/↓ brake · SPACE drift · SHIFT boost</p>
      </section>
      <section class="hud-panel hud-map">
        <canvas data-hud="minimap" width="220" height="160"></canvas>
        <span data-hud="track-name">TRACK</span>
      </section>
      <section class="hud-objective" data-hud="objective"></section>
      <section class="corner-call" data-hud="corner"></section>
      <section class="race-messages" data-hud="messages"></section>
      <section class="countdown-readout hidden" data-hud="countdown"></section>
    `;
    this.nodes = {};
    for (const node of this.root.querySelectorAll('[data-hud]')) this.nodes[node.dataset.hud] = node;
    this.standingsClock = 0;
    this.mapClock = 0;
  }

  show() { this.root.classList.remove('hidden'); }
  hide() { this.root.classList.add('hidden'); }

  update(state, dt = 0.016) {
    this.nodes.position.textContent = `P${state.position}/10`;
    this.nodes.lap.textContent = state.event.mode === 'elimination' && state.eliminated
      ? 'ELIMINATED'
      : `LAP ${state.lap}/${state.laps}`;
    this.nodes.event.textContent = `${state.event.title} · ${state.circuit.name}`;
    this.nodes.weather.textContent = `${state.weather.label} · grip ${(state.weather.grip * 100).toFixed(0)}%`;
    this.nodes.time.textContent = state.phase === 'countdown' ? '0:00.000' : formatTime(state.totalTime);
    this.nodes.best.textContent = `BEST ${state.bestLap ? formatTime(state.bestLap) : '--:--.---'}`;
    this.nodes.speed.textContent = Math.round(state.player.speed);
    this.nodes['speed-bar'].style.width = `${clamp(state.player.speed / 300, 0, 1) * 100}%`;
    this.nodes['boost-bar'].style.width = `${state.player.boost}%`;
    this.nodes['boost-text'].textContent = `${Math.round(state.player.boost)}%`;
    this.nodes['grip-bar'].style.width = `${state.player.gripHealth * 100}%`;
    this.nodes['grip-text'].textContent = `${Math.round(state.player.gripHealth * 100)}%`;
    this.nodes['track-name'].textContent = state.circuit.name.toUpperCase();

    const finishRemaining = Math.max(0, state.raceDistance - state.player.totalDistance);
    let note = objectiveText(state.event).toUpperCase();
    if (state.phase === 'countdown') note = 'FORMATION LIGHTS — HOLD THROTTLE';
    else if (state.event.mode === 'driftTrial') note = `DRIFT ${Math.floor(state.player.driftDistance)} / ${state.event.target} M`;
    else if (state.event.mode === 'elimination') note = `NEXT BEACON CUT ${Math.max(0, state.eliminationClock).toFixed(0)}s`;
    else if (finishRemaining < 420) note = `FINISH GATE ${Math.ceil(finishRemaining)}m — purse on the line`;
    else if (state.lap === state.laps) note = 'FINAL LAP — FINISH LINE MEANS PRIZE CREDITS';
    this.nodes['race-note'].textContent = note;

    const objective = [];
    objective.push(`<b>${objectiveText(state.event)}</b>`);
    objective.push(`<span>purse ✦ ${state.event.purse}</span>`);
    objective.push(`<span>drift ${Math.floor(state.player.driftDistance)}m</span>`);
    if (state.slipstream) objective.push('<em>SLIPSTREAM — boost charging</em>');
    this.nodes.objective.innerHTML = objective.join('');

    const call = state.cornerCall;
    if (call && state.phase === 'racing') {
      this.nodes.corner.classList.remove('hidden');
      this.nodes.corner.textContent = `${call.speedAdvice} · ${call.side} ${call.severity} · ${Math.ceil(call.distance)}m`;
      this.nodes.corner.classList.toggle('brake', call.speedAdvice === 'BRAKE');
    } else {
      this.nodes.corner.classList.add('hidden');
    }

    if (state.phase === 'countdown') {
      this.nodes.countdown.classList.remove('hidden');
      this.nodes.countdown.textContent = state.countdown > 1 ? Math.ceil(state.countdown - 0.15) : 'GO';
    } else {
      this.nodes.countdown.classList.add('hidden');
    }

    this.standingsClock -= dt;
    if (this.standingsClock <= 0) {
      this.standingsClock = 0.12;
      this.nodes.standings.innerHTML = state.standings.map((row) => `
        <li class="${row.isPlayer ? 'you' : ''} ${row.eliminated ? 'out' : ''}">
          <span>P${row.position} ${row.short}</span><b>${row.position === 1 ? 'LEAD' : formatGap(row.gapSeconds)}</b>
        </li>`).join('');
    }

    const now = performance.now() / 1000;
    this.nodes.messages.innerHTML = state.constructor === Object ? '' : '';
    const messages = state.messages ?? [];
    this.nodes.messages.innerHTML = messages
      .filter((message) => now - message.time < 4.2)
      .slice(-3)
      .map((message) => `<p class="${message.kind}">${message.text}</p>`)
      .join('');

    this.mapClock -= dt;
    if (this.mapClock <= 0) {
      this.mapClock = 0.08;
      drawMinimap(this.nodes.minimap, state);
    }
  }
}

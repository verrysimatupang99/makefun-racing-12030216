import { CAREER_EVENTS, WORKSHOP_PARTS, FEATS, objectiveText, eventById } from '../data/career.js';
import { MACHINES, machineById } from '../data/machines.js';
import { circuitById } from '../data/circuits.js';
import { formatTime } from '../core/math.js';
import { TrackModel } from '../race/trackGeometry.js';

const modeNames = { grandPrix: 'Grand Prix', elimination: 'Elimination', driftTrial: 'Drift Measure' };
const trackModelCache = new Map();

function circuitTrackSvg(circuit) {
  if (!trackModelCache.has(circuit.id)) trackModelCache.set(circuit.id, new TrackModel(circuit));
  const track = trackModelCache.get(circuit.id);
  const points = track.minimapPoints(10).map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');
  const start = track.minimapPoints(10)[0];
  return `<svg class="track-svg" viewBox="0 0 200 150" role="img" aria-label="${circuit.name} track map">
    <polygon points="${points}" fill="none" stroke="rgba(0,0,0,0.65)" stroke-width="9" stroke-linejoin="round"/>
    <polygon points="${points}" fill="none" stroke="${circuit.palette.accent}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="${start.x - 4}" y="${start.y - 4}" width="8" height="8" fill="#fff0cf"/>
  </svg>`;
}

function machineSvg(machine) {
  const wide = machine.silhouette === 'titan' || machine.silhouette === 'brute' ? 88 : machine.silhouette === 'dart' || machine.silhouette === 'veil' ? 58 : 72;
  const wing = machine.silhouette === 'dart' ? 72 : wide + 18;
  return `<svg class="machine-svg" viewBox="0 0 220 120" role="img" aria-label="${machine.name} silhouette">
    <ellipse cx="110" cy="100" rx="82" ry="12" fill="rgba(0,0,0,0.42)"/>
    <rect x="${110 - wing / 2}" y="18" width="${wing}" height="12" rx="3" fill="${machine.accent}"/>
    <rect x="${110 - wing / 2 + 8}" y="28" width="7" height="24" fill="#101817"/><rect x="${110 + wing / 2 - 15}" y="28" width="7" height="24" fill="#101817"/>
    <polygon points="${110 - wide / 2},86 ${110 - wide * 0.32},45 110,34 ${110 + wide * 0.32},45 ${110 + wide / 2},86 ${110 + wide * 0.34},98 ${110 - wide * 0.34},98" fill="${machine.color}"/>
    <polygon points="92,52 110,40 128,52 121,69 99,69" fill="#111a1b" opacity="0.9"/>
    <rect x="${110 - wide * 0.28}" y="74" width="${wide * 0.56}" height="9" fill="${machine.accent}"/>
    <rect x="55" y="72" width="24" height="28" rx="8" fill="#070a0a"/><rect x="141" y="72" width="24" height="28" rx="8" fill="#070a0a"/>
  </svg>`;
}
const categoryNames = { engine: 'Engine', tires: 'Tires', aero: 'Aero', brakes: 'Brakes', boost: 'Boost', suspension: 'Suspension' };

function pct(value) {
  return Math.max(4, Math.min(100, value / 1.5));
}

export class MenuController {
  constructor(root, profile, actions) {
    this.root = root;
    this.profile = profile;
    this.actions = actions;
    this.selectedEventId = CAREER_EVENTS[0].id;
    this.selectedMachineId = profile.state.selectedMachine;
    this.partCategory = 'engine';
    this.root.addEventListener('click', (event) => this.handleClick(event));
  }

  handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    if (action === 'title') this.showTitle();
    if (action === 'career') this.showCareer();
    if (action === 'garage') this.showGarage();
    if (action === 'feats') this.showFeats();
    if (action === 'quick') this.actions.quickRace();
    if (action === 'select-event') { this.selectedEventId = id; this.showCareer(); }
    if (action === 'start-event') this.actions.startEvent(id);
    if (action === 'select-machine') { this.selectedMachineId = id; this.showGarage(); }
    if (action === 'use-machine') { this.profile.selectMachine(id); this.showGarage(); }
    if (action === 'buy-machine') { this.profile.purchaseMachine(id); this.showGarage(); }
    if (action === 'parts-category') { this.partCategory = id; this.showGarage(); }
    if (action === 'buy-part') { this.profile.purchasePart(id); this.showGarage(); }
    if (action === 'continue-career') this.showCareer();
    if (action === 'retry-event') this.actions.startEvent(id);
    if (action === 'reset-profile' && window.confirm('Reset the Qhuya Marca career profile?')) { this.profile.reset(); this.showTitle(); }
    this.actions.uiSound();
  }

  hide() {
    this.root.innerHTML = '';
    this.root.classList.add('hidden');
  }

  show(shell) {
    this.root.classList.remove('hidden');
    this.root.innerHTML = shell;
  }

  showTitle() {
    this.actions.setScreen('title');
    this.show(`
      <div class="screen-shade"></div>
      <section class="screen-panel title-panel">
        <div class="brand-lockup">
          <span class="eyebrow">THE WOVEN HIGHLANDS CHAMPIONSHIP</span>
          <h1>QHUYA<br><b>MARCA</b><span>GRAND PRIX</span></h1>
          <p class="world-line">Nine mountain circuits stitched into one original racing world of salt glare, reed mist, lantern streets, copper canyons and festival stone.</p>
        </div>
        <div class="title-actions">
          <button class="primary" data-action="career">START CAREER SORTIE</button>
          <button data-action="garage">GARAGE & 36-PART WORKSHOP</button>
          <button data-action="feats">24 DRIVING FEATS</button>
          <button data-action="quick">QUICK RACE — TIKA TERRACE</button>
        </div>
        <div class="counts-ribbon" aria-label="content volume">
          <b>18</b><span>sorties</span><b>9</b><span>circuits</span><b>8</b><span>machines</span><b>9</b><span>rivals</span><b>36</b><span>parts</span><b>24</b><span>feats</span>
        </div>
        <div class="control-card">
          <b>CONTROLS</b>
          <span>W/↑ throttle · S/↓ brake · A/D steer · SPACE drift · SHIFT/E boost</span>
          <span>Mouse: hold left button to steer and throttle · R restart · Esc title</span>
        </div>
      </section>
    `);
  }

  showCareer() {
    this.actions.setScreen('career');
    const selected = eventById(this.selectedEventId);
    const circuit = circuitById(selected.circuitId);
    const cards = CAREER_EVENTS.map((event) => {
      const completion = this.profile.completionFor(event.id);
      const open = this.profile.isEventOpen(event);
      return `
        <button class="event-card ${event.id === selected.id ? 'selected' : ''} ${open ? '' : 'locked'}" data-action="select-event" data-id="${event.id}">
          <span><b>${String(event.order).padStart(2, '0')} · ${event.title}</b></span>
          <small>${objectiveText(event)} · ${event.laps} laps · tier ${event.tier}</small>
          <em>${circuitById(event.circuitId).name} · ${modeNames[event.mode]}</em>
          <i>${completion ? `DONE P${completion.position}` : open ? `OPEN ✦ ${event.purse}` : 'LOCKED'}</i>
        </button>`;
    }).join('');
    const open = this.profile.isEventOpen(selected);
    this.show(`
      <div class="screen-shade menu-shade"></div>
      <section class="screen-panel career-panel">
        <header class="menu-header">
          <div><span class="eyebrow">CAREER ACROSS QHUYA MARCA</span><h2>${this.profile.completedCount}/18 sorties complete</h2></div>
          <div class="wallet">credits ✦ ${this.profile.credits.toLocaleString('en-US')}</div>
        </header>
        <div class="career-layout">
          <div class="event-list">${cards}</div>
          <aside class="event-detail">
            <span class="eyebrow">${modeNames[selected.mode]} · tier ${selected.tier}</span>
            <h2>${selected.title}</h2>
            <h3>${circuit.name} · ${selected.laps} laps</h3>
            <p>${selected.brief}</p>
            <dl>
              <div><dt>Objective</dt><dd>${objectiveText(selected)}</dd></div>
              <div><dt>Weather</dt><dd>${circuit.weather.replace(/[A-Z]/g, (m) => ` ${m.toLowerCase()}`)}</dd></div>
              <div><dt>Signature</dt><dd>${circuit.signature}</dd></div>
              <div><dt>Purse</dt><dd>✦ ${selected.purse.toLocaleString('en-US')}</dd></div>
            </dl>
            <div class="detail-track"><span>${circuit.region}</span>${circuitTrackSvg(circuit)}</div>
            <button class="primary" data-action="start-event" data-id="${selected.id}" ${open ? '' : 'disabled'}>${open ? 'START SELECTED SORTIE' : 'LOCKED — COMPLETE EARLY SORTIES'}</button>
            <button data-action="title">BACK TO TITLE</button>
          </aside>
        </div>
      </section>
    `);
  }

  showGarage() {
    this.actions.setScreen('garage');
    const machine = machineById(this.selectedMachineId);
    const stats = this.profile.effectiveStats(machine);
    const machineRows = MACHINES.map((candidate) => {
      const owned = this.profile.ownsMachine(candidate.id);
      return `<button class="machine-row ${candidate.id === machine.id ? 'selected' : ''}" data-action="select-machine" data-id="${candidate.id}">
        <i style="--machine:${candidate.color}"></i><span><b>${candidate.name}</b><small>${candidate.epithet} · top ${Math.round(145 + candidate.stats.power * 1.08)} km/h</small></span><em>${owned ? 'OWNED' : `✦ ${candidate.price}`}</em>
      </button>`;
    }).join('');
    const categories = Object.keys(categoryNames).map((key) => `<button class="${key === this.partCategory ? 'selected' : ''}" data-action="parts-category" data-id="${key}">${categoryNames[key]}</button>`).join('');
    const parts = WORKSHOP_PARTS.filter((part) => part.category === this.partCategory).map((part) => {
      const owned = this.profile.ownsPart(part.id);
      const affordable = this.profile.credits >= part.cost;
      return `<article class="part-card ${owned ? 'owned' : ''}">
        <span>tier ${part.tier} · ${part.effect.stat} +${part.effect.amount}%</span>
        <b>${part.name}</b><p>${part.description}</p>
        <button data-action="buy-part" data-id="${part.id}" ${owned || !affordable ? 'disabled' : ''}>${owned ? 'FITTED' : `FIT ✦ ${part.cost}`}</button>
      </article>`;
    }).join('');
    const bars = Object.entries(stats).map(([key, value]) => `<div><span>${key.toUpperCase()}</span><i><b style="width:${pct(value)}%"></b></i><em>${Math.round(value)}</em></div>`).join('');
    this.show(`
      <div class="screen-shade menu-shade"></div>
      <section class="screen-panel garage-panel">
        <header class="menu-header">
          <div><span class="eyebrow">GARAGE OF THE WOVEN COMPACT</span><h2>8 silhouettes · 36 workshop parts · ${this.profile.ownedPartCount}/36 owned</h2></div>
          <div class="wallet">credits ✦ ${this.profile.credits.toLocaleString('en-US')}</div>
        </header>
        <div class="garage-layout">
          <aside class="machine-list"><h3>MACHINES</h3>${machineRows}</aside>
          <section class="machine-detail">
            <span class="eyebrow">${machine.epithet}</span><h2 style="color:${machine.color}">${machine.name}</h2><p>${machine.description}</p>
            ${machineSvg(machine)}
            <div class="stat-bars">${bars}</div>
            ${this.profile.ownsMachine(machine.id)
              ? `<button class="primary" data-action="use-machine" data-id="${machine.id}">${this.profile.state.selectedMachine === machine.id ? 'SELECTED FOR SORTIES' : 'SELECT THIS MACHINE'}</button>`
              : `<button class="primary" data-action="buy-machine" data-id="${machine.id}" ${this.profile.credits >= machine.price ? '' : 'disabled'}>BUY MACHINE ✦ ${machine.price}</button>`}
            <button data-action="career">CHOOSE SORTIE</button>
          </section>
          <section class="parts-wall"><h3>36-PART WORKSHOP</h3><nav>${categories}</nav><div class="parts-grid">${parts}</div></section>
        </div>
      </section>
    `);
  }

  showFeats() {
    this.actions.setScreen('feats');
    const rows = FEATS.map((feat, index) => `<article class="feat-card ${this.profile.state.feats[feat.id] ? 'won' : ''}"><b>${String(index + 1).padStart(2, '0')} · ${feat.name}</b><p>${feat.detail}</p><span>${this.profile.state.feats[feat.id] ? 'EARNED' : 'UNEARNED'}</span></article>`).join('');
    this.show(`
      <div class="screen-shade menu-shade"></div>
      <section class="screen-panel feats-panel">
        <header class="menu-header"><div><span class="eyebrow">HIGHLAND DRIVING FEATS</span><h2>${this.profile.featCount}/24 earned</h2></div><button data-action="title">BACK</button></header>
        <div class="feats-grid">${rows}</div>
      </section>
    `);
  }

  showResults(result) {
    this.actions.setScreen('results');
    const rows = result.standings.map((row) => `<tr class="${row.isPlayer ? 'you' : ''}"><td>P${row.position}</td><td>${row.name}</td><td>${row.machine}</td><td>${row.position === 1 ? 'LEAD' : `+${row.gapSeconds.toFixed(1)}`}</td></tr>`).join('');
    const feats = result.newFeats.length
      ? result.newFeats.map((feat) => `<div class="unlock"><span>FEAT EARNED</span><b>${feat.name}</b><small>${feat.detail}</small></div>`).join('')
      : '<div class="unlock dim"><span>NO NEW FEAT</span><b>The mountain keeps its counsel</b></div>';
    this.show(`
      <div class="screen-shade results-shade"></div>
      <section class="screen-panel results-panel">
        <span class="eyebrow">${result.event.title} · ${formatTime(result.totalTime)} · BEST LAP ${formatTime(result.bestLap)}</span>
        <h2 class="result-headline ${result.objectiveMet ? 'won' : ''}">P${result.position} ${result.objectiveMet ? 'OBJECTIVE COMPLETE' : result.eliminated ? 'ELIMINATED' : 'OBJECTIVE MISSED'}</h2>
        <div class="result-metrics">
          <span>PURSE ✦ ${result.purse}</span><span>DRIFT ${Math.floor(result.driftDistance)} M</span><span>TOP ${Math.round(result.topSpeed)} KM/H</span><span>${result.machine.name}</span>
        </div>
        <div class="unlock-row">${feats}</div>
        <table><thead><tr><th>Pos</th><th>Driver</th><th>Machine</th><th>Gap</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="result-actions">
          <button class="primary" data-action="continue-career">CONTINUE CAREER</button>
          <button data-action="retry-event" data-id="${result.event.id}">RETRY SORTIE</button>
          <button data-action="garage">SPEND CREDITS</button>
        </div>
      </section>
    `);
  }
}

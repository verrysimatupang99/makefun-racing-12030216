import { WORKSHOP_PARTS, FEATS } from '../data/career.js';
import { machineById } from '../data/machines.js';

const DEFAULT_STATE = {
  credits: 1450,
  completed: {},
  ownedParts: [],
  ownedMachines: ['chaski-dart'],
  selectedMachine: 'chaski-dart',
  feats: {},
  best: {}
};

export class CareerProfile {
  constructor(storageKey = 'qhuya-marca-profile-v1', initial = null) {
    this.storageKey = storageKey;
    this.state = structuredClone(initial ?? DEFAULT_STATE);
    if (!initial) this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) this.state = { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch {
      this.state = structuredClone(DEFAULT_STATE);
    }
  }

  save() {
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.state)); } catch { }
  }

  reset() {
    this.state = structuredClone(DEFAULT_STATE);
    this.save();
  }

  get credits() { return this.state.credits; }
  get selectedMachine() { return machineById(this.state.selectedMachine); }
  get completedCount() { return Object.keys(this.state.completed).length; }
  get ownedPartCount() { return this.state.ownedParts.length; }
  get featCount() { return Object.keys(this.state.feats).length; }
  get highestTier() { return Math.min(5, 1 + Math.floor(this.completedCount / 3)); }

  isEventOpen(event) {
    return event.tier <= this.highestTier || event.order <= this.completedCount + 2;
  }

  completionFor(eventId) {
    return this.state.completed[eventId] ?? null;
  }

  ownsPart(partId) {
    return this.state.ownedParts.includes(partId);
  }

  ownsMachine(machineId) {
    return this.state.ownedMachines.includes(machineId);
  }

  statBonuses() {
    const totals = { power: 0, grip: 0, aero: 0, drift: 0, brake: 0, boost: 0 };
    for (const partId of this.state.ownedParts) {
      const owned = WORKSHOP_PARTS.find((part) => part.id === partId);
      if (owned) totals[owned.effect.stat] += owned.effect.amount;
    }
    return totals;
  }

  effectiveStats(machine = this.selectedMachine) {
    const bonuses = this.statBonuses();
    const stats = { ...machine.stats };
    for (const key of Object.keys(stats)) stats[key] += bonuses[key] ?? 0;
    return stats;
  }

  purchasePart(partId) {
    const part = WORKSHOP_PARTS.find((candidate) => candidate.id === partId);
    if (!part || this.ownsPart(partId) || this.state.credits < part.cost) return false;
    this.state.credits -= part.cost;
    this.state.ownedParts.push(partId);
    this.unlockFeat('workshop-first');
    if (this.state.ownedParts.length >= 12) this.unlockFeat('collector-twelve');
    this.save();
    return true;
  }

  purchaseMachine(machineId) {
    const machine = machineById(machineId);
    if (this.ownsMachine(machineId) || this.state.credits < machine.price) return false;
    this.state.credits -= machine.price;
    this.state.ownedMachines.push(machineId);
    this.state.selectedMachine = machineId;
    this.save();
    return true;
  }

  selectMachine(machineId) {
    if (!this.ownsMachine(machineId)) return false;
    this.state.selectedMachine = machineId;
    this.save();
    return true;
  }

  unlockFeat(featId) {
    if (!FEATS.some((feat) => feat.id === featId) || this.state.feats[featId]) return false;
    this.state.feats[featId] = Date.now();
    this.save();
    return true;
  }

  awardCredits(amount) {
    this.state.credits += Math.max(0, Math.round(amount));
    this.save();
  }

  recordResult(event, result) {
    const firstCompletion = !this.state.completed[event.id];
    const objectiveMet = result.objectiveMet;
    let purse = 0;
    if (objectiveMet) {
      purse = firstCompletion ? event.purse : Math.round(event.purse * 0.25);
      this.state.credits += purse;
      this.state.completed[event.id] = {
        position: result.position,
        time: result.totalTime,
        firstCompletedAt: this.state.completed[event.id]?.firstCompletedAt ?? Date.now()
      };
    }
    const bestKey = `${event.circuitId}:${event.laps}`;
    const oldBest = this.state.best[bestKey];
    if (!oldBest || result.bestLap < oldBest) this.state.best[bestKey] = result.bestLap;
    if (result.position <= 10) this.unlockFeat('first-finish');
    if (result.position <= 3) this.unlockFeat('first-podium');
    if (result.position === 1 && event.mode !== 'driftTrial') this.unlockFeat('first-win');
    if (this.completedCount >= 18) this.unlockFeat('career-completionist');
    this.save();
    return purse;
  }
}

export function createShowcaseProfile() {
  return new CareerProfile('qhuya-marca-showcase', {
    credits: 12840,
    completed: Object.fromEntries([
      'e01-dawn-tika', 'e03-white-causeway', 'e04-caravan-elimination', 'e05-puma-ascent',
      'e06-dustcut-elimination', 'e07-lantern-market', 'e08-textile-drift', 'e09-condor-climb'
    ].map((id, index) => [id, { position: index % 3 + 1, time: 164 + index * 7, firstCompletedAt: Date.now() }])),
    ownedParts: WORKSHOP_PARTS.slice(0, 14).map((part) => part.id),
    ownedMachines: ['chaski-dart', 'tika-comet', 'puma-paw', 'wayra-kite', 'anka-falcon'],
    selectedMachine: 'anka-falcon',
    feats: Object.fromEntries(FEATS.slice(0, 11).map((feat) => [feat.id, Date.now()])),
    best: {}
  });
}

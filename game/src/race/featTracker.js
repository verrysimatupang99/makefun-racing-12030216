import { FEATS } from '../data/career.js';

export class FeatTracker {
  constructor(profile) {
    this.profile = profile;
    this.reset();
  }

  reset() {
    this.race = {
      drift: 0,
      slipstream: 0,
      scrapes: 0,
      collisions: 0,
      offroadMeters: 0,
      minPosition: 1,
      boostingAtFinish: false,
      closeFinish: false,
      topSpeed: 0,
      eliminationSurvived: false,
      lastOffroad: 0
    };
    this.newlyUnlocked = [];
  }

  noteFrame(raceState, dt) {
    this.race.drift = Math.max(this.race.drift, raceState.player.driftDistance);
    this.race.topSpeed = Math.max(this.race.topSpeed, raceState.player.topSpeed);
    this.race.minPosition = Math.max(this.race.minPosition, raceState.position);
    if (raceState.slipstream) this.race.slipstream += dt;
    if (raceState.player.offroad) this.race.offroadMeters += (raceState.player.speed / 3.6) * dt;
    if (raceState.player.driftDistance >= 300) this.award('drift-apprentice');
    if (raceState.player.driftDistance >= 900) this.award('drift-master');
    if (this.race.slipstream >= 12) this.award('wake-rider');
    if (raceState.player.topSpeed >= 260) this.award('speedster');
  }

  noteEvent(type, payload = {}) {
    if (type === 'scrape') this.race.scrapes += 1;
    if (type === 'collision') this.race.collisions += 1;
    if (type === 'elimination-survived') this.race.eliminationSurvived = true;
    if (type === 'boost-start') this.lastBoostAt = payload.raceTime ?? 0;
  }

  finish(event, result) {
    this.race.boostingAtFinish = result.boostingAtFinish;
    this.race.closeFinish = result.closeFinish;
    if (this.race.boostingAtFinish) this.award('boost-finish');
    if (this.race.closeFinish) this.award('close-finish');
    if (this.race.scrapes === 0 && this.race.collisions === 0) this.award('clean-race');
    if (result.position <= 3 && this.race.minPosition >= 8) this.award('comeback');
    if (event.mode === 'elimination' && result.position <= 3) this.award('elimination-survivor');

    if (event.circuitId === 'tika-terrace' && result.position <= 3) this.award('terrace-laurels');
    if (event.circuitId === 'qhapaq-salt' && this.race.offroadMeters < 8) this.award('salt-stormer');
    if (event.circuitId === 'puma-rim' && this.race.scrapes < 3) this.award('canyon-clean');
    if (event.circuitId === 'chicha-market' && this.race.collisions === 0) this.award('market-thread');
    if (event.circuitId === 'kuntur-pass' && result.position <= 4) this.award('condor-crest');
    if (event.circuitId === 'yaku-reed' && result.position <= 4) this.award('reed-mist');
    if (event.circuitId === 'illari-observatory' && result.position <= 3) this.award('night-star');
    if (event.circuitId === 'sacha-cloud' && result.position <= 3) this.award('cloud-master');
    if (event.circuitId === 'apu-weaver' && result.position === 1) this.award('weaver-champion');
    return this.newlyUnlocked.map((id) => FEATS.find((feat) => feat.id === id)).filter(Boolean);
  }

  award(featId) {
    if (this.profile.unlockFeat(featId) && !this.newlyUnlocked.includes(featId)) {
      this.newlyUnlocked.push(featId);
    }
  }
}

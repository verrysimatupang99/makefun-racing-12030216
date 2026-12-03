import { InputController } from '../core/input.js';
import { AudioBank } from '../core/audioBank.js';
import { CareerProfile, createShowcaseProfile } from '../core/profileStore.js';
import { CAREER_EVENTS, eventById } from '../data/career.js';
import { machineById } from '../data/machines.js';
import { RaceSimulation } from '../race/raceSimulation.js';
import { WorldRenderer } from '../render/worldRenderer.js';
import { RaceHud } from '../render/raceHud.js';
import { MenuController } from './menuController.js';

export class GameApplication {
  constructor() {
    this.canvas = document.getElementById('race-canvas');
    this.hudRoot = document.getElementById('race-hud');
    this.screenRoot = document.getElementById('screen-layer');
    this.params = new URLSearchParams(window.location.search);
    this.shot = this.params.get('shot');
    this.profile = this.shot ? createShowcaseProfile() : new CareerProfile();
    this.input = new InputController();
    this.audio = new AudioBank();
    this.renderer = new WorldRenderer(this.canvas);
    this.hud = new RaceHud(this.hudRoot);
    this.screen = 'title';
    this.race = null;
    this.menuRace = null;
    this.finishDelay = 0;
    this.previousPause = false;
    this.previousRestart = false;
    this.lastTime = performance.now();

    const actions = {
      startEvent: (eventId) => this.startEvent(eventId),
      quickRace: () => this.startEvent(CAREER_EVENTS[0].id),
      setScreen: (screen) => { this.screen = screen; },
      uiSound: () => this.audio.blip('click')
    };
    this.menu = new MenuController(this.screenRoot, this.profile, actions);
    window.addEventListener('pointerdown', () => this.audio.ensure(), { once: true });
    window.addEventListener('keydown', () => this.audio.ensure(), { once: true });
  }

  start() {
    this.prepareInitialScreen();
    requestAnimationFrame((time) => this.frame(time));
  }

  prepareInitialScreen() {
    if (this.shot === 'finish') {
      this.prepareFinishShot();
      return;
    }
    if (this.shot === 'results') {
      this.prepareResultsShot();
      return;
    }
    this.menuRace = new RaceSimulation(CAREER_EVENTS[0], this.profile, { demo: true });
    if (this.shot === 'career') {
      this.menu.selectedEventId = 'e10-kuntur-cut';
      this.menuRace = new RaceSimulation(eventById('e10-kuntur-cut'), this.profile, { demo: true });
      this.menuRace.player.totalDistance = 820;
      this.menuRace.player.speed = 176;
      this.menu.showCareer();
    } else if (this.shot === 'garage') {
      this.menu.selectedMachineId = 'anka-falcon';
      this.menu.partCategory = 'boost';
      this.menuRace.player.totalDistance = 580;
      this.menuRace.player.speed = 168;
      this.menu.showGarage();
    } else {
      this.menu.showTitle();
    }
  }

  prepareFinishShot() {
    const event = eventById('e02-terrace-crown');
    this.race = new RaceSimulation(event, this.profile, { freeze: true });
    this.race.arrangeFinishApproach();
    this.screen = 'race';
    this.menu.hide();
    this.hud.show();
  }

  prepareResultsShot() {
    const event = eventById('e02-terrace-crown');
    this.race = new RaceSimulation(event, this.profile, { freeze: true });
    this.race.arrangeFinishApproach();
    this.race.player.totalDistance = this.race.raceDistance + 4;
    this.race.player.speed = 228;
    this.race.player.boosting = true;
    const leader = this.race.opponents.cars[0];
    leader.totalDistance = this.race.raceDistance + 9;
    leader.finished = true;
    leader.finishTime = 204.05;
    this.race.opponents.cars.slice(2).forEach((car, index) => {
      if (car.totalDistance > this.race.raceDistance - 60) car.totalDistance = this.race.raceDistance - 82 - index * 9;
    });
    this.race.finishRace();
    this.menu.showResults(this.race.finishResult);
    this.hud.hide();
  }

  startEvent(eventId) {
    const event = eventById(eventId);
    this.race = new RaceSimulation(event, this.profile);
    this.screen = 'race';
    this.finishDelay = 0;
    this.menu.hide();
    this.hud.show();
    this.audio.ensure();
    this.audio.blip('click');
  }

  returnToTitle() {
    this.race = null;
    this.menuRace = new RaceSimulation(CAREER_EVENTS[0], this.profile, { demo: true });
    this.hud.hide();
    this.audio.silence();
    this.menu.showTitle();
  }

  frame(time) {
    const dt = Math.min(0.05, Math.max(0.001, (time - this.lastTime) / 1000));
    this.lastTime = time;
    const controls = this.input.frame();

    if (this.screen === 'race' && this.race) {
      this.race.update(dt, controls);
      const state = this.race.publicState();
      this.renderer.render(this.race, dt);
      this.hud.update(state, dt);
      this.audio.updateRace(state.player.speed, state.player.driftAmount > 0.25, state.player.offroad, state.player.boosting);

      if (controls.pause && !this.previousPause) {
        this.returnToTitle();
      } else {
        if (controls.restart && !this.previousRestart) this.startEvent(this.race.event.id);
        if (this.race.finishResult) {
          this.finishDelay += dt;
          if (this.finishDelay > 2.15) {
            const result = this.race.finishResult;
            this.hud.hide();
            this.audio.silence();
            this.menu.showResults(result);
            this.finishDelay = -999;
          }
        }
      }
    } else {
      if (!this.menuRace) this.menuRace = new RaceSimulation(CAREER_EVENTS[0], this.profile, { demo: true });
      this.menuRace.update(dt, null);
      this.renderer.render(this.menuRace, dt);
      this.hud.hide();
      this.audio.silence();
    }

    this.previousPause = controls.pause;
    this.previousRestart = controls.restart;
    requestAnimationFrame((next) => this.frame(next));
  }
}

export function createGameApplication() {
  return new GameApplication();
}

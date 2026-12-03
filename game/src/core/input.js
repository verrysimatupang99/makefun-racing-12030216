export class InputController {
  constructor(target = window) {
    this.keys = new Set();
    this.pointer = { x: 0.5, y: 0.5, down: false, secondary: false, steering: 0 };
    this.lastInputAt = performance.now();
    this.onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      this.keys.add(key);
      this.lastInputAt = performance.now();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    };
    this.onKeyUp = (event) => {
      this.keys.delete(event.key.toLowerCase());
      this.lastInputAt = performance.now();
    };
    this.onPointerMove = (event) => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      this.pointer.x = event.clientX / width;
      this.pointer.y = event.clientY / height;
      this.pointer.steering = Math.max(-1, Math.min(1, (this.pointer.x - 0.5) * 2.4));
    };
    this.onPointerDown = (event) => {
      if (event.button === 2) this.pointer.secondary = true;
      else this.pointer.down = true;
      this.lastInputAt = performance.now();
    };
    this.onPointerUp = (event) => {
      if (event.button === 2) this.pointer.secondary = false;
      else this.pointer.down = false;
    };
    this.onContextMenu = (event) => event.preventDefault();
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('contextmenu', this.onContextMenu);
  }

  down(...names) {
    return names.some((name) => this.keys.has(name));
  }

  frame() {
    const left = this.down('arrowleft', 'a') ? 1 : 0;
    const right = this.down('arrowright', 'd') ? 1 : 0;
    const keyboardSteer = right - left;
    const pointerSteer = this.pointer.down ? this.pointer.steering : 0;
    return {
      steer: Math.max(-1, Math.min(1, keyboardSteer + pointerSteer)),
      throttle: this.down('arrowup', 'w') || this.pointer.down,
      brake: this.down('arrowdown', 's') || this.pointer.secondary,
      drift: this.down(' '),
      boost: this.down('shift', 'e'),
      restart: this.down('r'),
      pause: this.down('escape')
    };
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
  }
}

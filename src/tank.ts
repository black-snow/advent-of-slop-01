// The tank: canvas, loop, background and fish.

import { Background } from './background';
import { Fish } from './fish';

export class Tank {
  private ctx: CanvasRenderingContext2D;
  private background = new Background();
  private fish: Fish[] = [];
  private width = 0;
  private height = 0;
  private last = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (ctx === null) throw new Error('canvas 2d unavailable');
    this.ctx = ctx;
    window.addEventListener('resize', () => this.resize());
    this.resize();
    requestAnimationFrame(this.loop);
  }

  addFish(sprite: HTMLCanvasElement): Fish {
    const fish = new Fish(sprite);
    fish.place(this.width, this.height);
    this.fish.push(fish);
    this.fish.sort((a, b) => a.depth - b.depth);
    return fish;
  }

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.background.resize(this.width, this.height);
    for (const fish of this.fish) fish.clamp(this.width, this.height);
  }

  private loop = (now: number): void => {
    const t = now / 1000;
    const dt = Math.min(0.05, Math.max(0, t - this.last));
    this.last = t;
    this.background.draw(this.ctx, t);
    for (const fish of this.fish) {
      fish.update(dt, this.width, this.height);
      fish.draw(this.ctx);
    }
    requestAnimationFrame(this.loop);
  };
}
// The water, light, sand, plants and bubbles behind the fish.

type Bubble = { x: number; y0: number; r: number; speed: number; phase: number };
type Weed = { x: number; height: number; phase: number; speed: number; hue: number };
type Pebble = { x: number; y: number; rx: number; ry: number; shade: number };

const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export class Background {
  private width = 0;
  private height = 0;
  private gradient: CanvasGradient | null = null;
  private bubbles: Bubble[] = [];
  private weeds: Weed[] = [];
  private pebbles: Pebble[] = [];

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.gradient = null;
    const rand = mulberry32(20261201);
    this.bubbles = [];
    for (let i = 0, n = Math.max(6, Math.round(width / 90)); i < n; i++) {
      this.bubbles.push({
        x: rand() * width,
        y0: rand() * height,
        r: 1.5 + rand() * 3,
        speed: 18 + rand() * 30,
        phase: rand() * Math.PI * 2,
      });
    }
    this.weeds = [];
    for (let i = 0, n = Math.max(4, Math.round(width / 240)); i < n; i++) {
      this.weeds.push({
        x: rand() * width,
        height: 70 + rand() * 110,
        phase: rand() * Math.PI * 2,
        speed: 0.6 + rand() * 0.7,
        hue: 140 + rand() * 40,
      });
    }
    this.pebbles = [];
    for (let i = 0, n = Math.round(width / 40); i < n; i++) {
      this.pebbles.push({
        x: rand() * width,
        y: this.sandTop() + 10 + rand() * Math.max(1, height - this.sandTop() - 10),
        rx: 3 + rand() * 7,
        ry: 2 + rand() * 4,
        shade: rand(),
      });
    }
  }

  private sandTop(): number {
    return this.height - Math.max(48, this.height * 0.1);
  }

  draw(ctx: CanvasRenderingContext2D, t: number): void {
    const { width: w, height: h } = this;
    if (this.gradient === null) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#4fc3d9');
      g.addColorStop(0.55, '#1e7ea6');
      g.addColorStop(1, '#0d3f6e');
      this.gradient = g;
    }
    ctx.fillStyle = this.gradient;
    ctx.fillRect(0, 0, w, h);
    this.drawRays(ctx, t);
    this.drawSand(ctx);
    this.drawWeeds(ctx, t);
    this.drawBubbles(ctx, t);
  }

  private drawRays(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let i = 0; i < 5; i++) {
      const x0 = (this.width * (i + 0.5)) / 5 + Math.sin(t * 0.07 + i * 1.7) * 50;
      const drift = Math.sin(t * 0.11 + i) * 70;
      const topW = 26 + (i % 2) * 14;
      ctx.beginPath();
      ctx.moveTo(x0 - topW / 2, -4);
      ctx.lineTo(x0 + topW / 2, -4);
      ctx.lineTo(x0 + drift + topW * 2.2, this.height * 0.78);
      ctx.lineTo(x0 + drift - topW * 1.2, this.height * 0.78);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawSand(ctx: CanvasRenderingContext2D): void {
    const top = this.sandTop();
    ctx.fillStyle = '#d9bd85';
    ctx.beginPath();
    ctx.moveTo(0, top + 10);
    ctx.quadraticCurveTo(this.width * 0.25, top - 8, this.width * 0.5, top + 4);
    ctx.quadraticCurveTo(this.width * 0.75, top + 14, this.width, top - 4);
    ctx.lineTo(this.width, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();
    for (const p of this.pebbles) {
      ctx.fillStyle = p.shade < 0.5 ? '#c4a76f' : '#e8d4a4';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawWeeds(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.lineCap = 'round';
    for (const weed of this.weeds) {
      const baseY = this.sandTop() + 6;
      const segs = 9;
      let px = weed.x;
      let py = baseY;
      for (let j = 1; j <= segs; j++) {
        const f = j / segs;
        const x = weed.x + Math.sin(t * weed.speed + weed.phase + f * 2.6) * 18 * f * f;
        const y = baseY - f * weed.height;
        ctx.strokeStyle = `hsl(${weed.hue} 45% ${28 + f * 18}%)`;
        ctx.lineWidth = 9 * (1 - f) + 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.stroke();
        px = x;
        py = y;
      }
    }
  }

  private drawBubbles(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    const span = this.height + 60;
    for (const b of this.bubbles) {
      const y = ((((b.y0 - t * b.speed) % span) + span) % span) - 30;
      const x = b.x + Math.sin(t * 1.6 + b.phase) * 7;
      ctx.beginPath();
      ctx.arc(x, y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}
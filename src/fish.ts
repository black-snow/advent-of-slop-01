// A fish: any sprite, made to swim. The sprite is deformed column by
// column so the drawing wiggles like a fish: the head stays steady, the
// tail whips. The wiggle is composited into a per-fish buffer first, so
// slice seams never reach the tank and depth alpha stays even.

export class Fish {
  x = 0;
  y = 0;
  dir: 1 | -1 = 1;
  speed: number;
  depth: number;
  age = 0;
  private bobPhase: number;
  private bobSpeed: number;
  private wiggle = Math.random() * Math.PI * 2;
  private buffer: HTMLCanvasElement | null = null;

  constructor(readonly sprite: HTMLCanvasElement) {
    this.depth = Math.random();
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.speed = 26 + this.depth * 30 + Math.random() * 18;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.bobSpeed = 0.5 + Math.random() * 0.6;
  }

  private grow(): number {
    const g = Math.min(1, this.age / 0.6);
    return g * g * (3 - 2 * g);
  }

  private scale(): number {
    return (0.55 + this.depth * 0.75) * (0.2 + 0.8 * this.grow());
  }

  // Half the drawn width, so edges flip the fish before it swims off.
  private halfWidth(): number {
    return (this.sprite.width / 2) * (0.55 + this.depth * 0.75) + 8;
  }

  place(width: number, height: number): void {
    const margin = this.halfWidth();
    this.x = margin + Math.random() * Math.max(1, width - margin * 2);
    this.y = 70 + Math.random() * Math.max(1, height - 160);
  }

  clamp(width: number, height: number): void {
    const margin = this.halfWidth();
    this.x = Math.min(Math.max(this.x, margin), Math.max(margin, width - margin));
    this.y = Math.min(Math.max(this.y, 50), Math.max(50, height - 70));
  }

  update(dt: number, width: number, height: number): void {
    this.age += dt;
    this.x += this.dir * this.speed * dt;
    const margin = this.halfWidth();
    if (this.x < margin) {
      this.x = margin;
      this.dir = 1;
    } else if (this.x > width - margin) {
      this.x = width - margin;
      this.dir = -1;
    }
    this.y = Math.min(Math.max(this.y, 50), Math.max(50, height - 70));
    this.bobPhase += dt * this.bobSpeed;
    this.wiggle += dt * (3 + this.speed * 0.06);
  }

  // Redraw the wiggled sprite into the buffer: head steady, tail whipping.
  private wiggleFrame(): HTMLCanvasElement {
    const sw = this.sprite.width;
    const sh = this.sprite.height;
    const pad = Math.ceil(sh * 0.12);
    let buffer = this.buffer;
    if (buffer === null || buffer.width !== sw || buffer.height !== sh + 2 * pad) {
      buffer = document.createElement('canvas');
      buffer.width = sw;
      buffer.height = sh + 2 * pad;
      this.buffer = buffer;
    }
    const g = buffer.getContext('2d');
    if (g === null) return buffer;
    g.clearRect(0, 0, buffer.width, buffer.height);
    const step = Math.max(1, Math.round(sw / 220));
    for (let i = 0; i < sw; i += step) {
      const tail = 1 - i / sw;
      const off = Math.sin(this.wiggle + i * 0.09) * sh * 0.1 * tail * tail;
      // One pixel of overlap hides the seam between slices.
      g.drawImage(this.sprite, i, 0, step, sh, i, pad + off, step + 1, sh);
    }
    return buffer;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    const s = this.scale();
    const sw = this.sprite.width;
    const sh = this.sprite.height;
    const pad = Math.ceil(sh * 0.12);
    ctx.save();
    ctx.globalAlpha = 0.6 + this.depth * 0.4;
    ctx.translate(this.x, this.y + Math.sin(this.bobPhase) * 10);
    ctx.scale(this.dir * s, s);
    ctx.drawImage(this.wiggleFrame(), -sw / 2, -sh / 2 - pad, sw, sh + 2 * pad);
    ctx.restore();
  }
}

// A stand-in fish drawn in code, until drawn ones exist. Faces right.
export function placeholderFish(body: string, accent: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 100;
  const g = canvas.getContext('2d');
  if (g === null) throw new Error('canvas 2d unavailable');
  g.fillStyle = accent;
  g.beginPath();
  g.moveTo(14, 50);
  g.lineTo(52, 18);
  g.lineTo(52, 82);
  g.closePath();
  g.fill();
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(92, 50, 56, 34, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(70, 22);
  g.quadraticCurveTo(95, -6, 118, 20);
  g.closePath();
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 8;
  g.beginPath();
  g.arc(80, 50, 20, -1.1, 1.1);
  g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(122, 42, 9, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#112233';
  g.beginPath();
  g.arc(125, 43, 4.5, 0, Math.PI * 2);
  g.fill();
  return canvas;
}
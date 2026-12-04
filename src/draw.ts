// Draw a fish by hand. Whatever strokes land on the pad become a sprite
// for the tank: cropped to the drawing, wiggled like a fish.

const COLORS = ['#f6ecd6', '#ff8c42', '#ffd23f', '#7ae582', '#5aa7e0', '#e2571f', '#b8232f', '#8f5be0'];
const SIZES = [4, 10, 20];

const css = `
  .draw-fab {
    position: fixed;
    left: 1rem;
    bottom: 1rem;
    z-index: 2147483646;
    padding: 0.6rem 1rem;
    border: 0;
    border-radius: 999px;
    background: #0f3b2d;
    color: #f6ecd6;
    font: 700 0.95rem/1 system-ui, sans-serif;
    cursor: pointer;
  }
  .draw-fab:hover {
    background: #165540;
  }
  .draw-overlay {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: flex;
    flex-direction: column;
    background: rgba(4, 20, 30, 0.82);
    font: 400 0.9rem/1.3 system-ui, sans-serif;
    color: #f6ecd6;
  }
  .draw-hint {
    margin: 0;
    padding: 0.8rem 1rem 0.4rem;
    text-align: center;
  }
  .draw-pad {
    flex: 1;
    touch-action: none;
    cursor: crosshair;
  }
  .draw-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.6rem 1rem 1rem;
  }
  .draw-swatch {
    width: 1.6rem;
    height: 1.6rem;
    border: 2px solid transparent;
    border-radius: 50%;
    cursor: pointer;
  }
  .draw-swatch[aria-pressed='true'] {
    border-color: #ffffff;
  }
  .draw-size {
    border: 2px solid transparent;
    border-radius: 999px;
    background: #0f3b2d;
    color: #f6ecd6;
    padding: 0.3rem 0.7rem;
    cursor: pointer;
  }
  .draw-size[aria-pressed='true'] {
    border-color: #e2ab2f;
  }
  .draw-action {
    border: 0;
    border-radius: 999px;
    padding: 0.45rem 0.9rem;
    background: #0f3b2d;
    color: #f6ecd6;
    cursor: pointer;
  }
  .draw-action.done {
    background: #b8232f;
  }
`;

const style = document.createElement('style');
style.textContent = css;
document.head.append(style);

// Crop the painted area out of the pad into a tight sprite.
function cropPainted(pad: HTMLCanvasElement): HTMLCanvasElement | null {
  const g = pad.getContext('2d');
  if (g === null) return null;
  const { width, height } = pad;
  const data = g.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const out = document.createElement('canvas');
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  const og = out.getContext('2d');
  if (og === null) return null;
  og.drawImage(pad, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

export function openDrawing(onDone: (sprite: HTMLCanvasElement) => void): void {
  const style = document.createElement('style');
  style.textContent = css;
  const overlay = document.createElement('div');
  overlay.className = 'draw-overlay';
  const hint = document.createElement('p');
  hint.className = 'draw-hint';
  hint.textContent = 'Draw your fish. It swims right; draw a head on the right.';
  overlay.append(hint);
  const pad = document.createElement('canvas');
  pad.className = 'draw-pad';
  overlay.append(pad);
  const bar = document.createElement('div');
  bar.className = 'draw-bar';
  overlay.append(bar);

  let color = COLORS[0]!;
  let brush = SIZES[1]!;
  const swatches: HTMLButtonElement[] = [];
  for (const c of COLORS) {
    const b = document.createElement('button');
    b.className = 'draw-swatch';
    b.style.background = c;
    b.setAttribute('aria-label', `color ${c}`);
    b.setAttribute('aria-pressed', String(c === color));
    b.addEventListener('click', () => {
      color = c;
      for (const s of swatches) s.setAttribute('aria-pressed', String(s === b));
    });
    swatches.push(b);
    bar.append(b);
  }
  const sizes: HTMLButtonElement[] = [];
  for (const s of SIZES) {
    const b = document.createElement('button');
    b.className = 'draw-size';
    b.textContent = String(s);
    b.setAttribute('aria-pressed', String(s === brush));
    b.addEventListener('click', () => {
      brush = s;
      for (const o of sizes) o.setAttribute('aria-pressed', String(o === b));
    });
    sizes.push(b);
    bar.append(b);
  }
  const action = (label: string, done: boolean, onClick: () => void): void => {
    const b = document.createElement('button');
    b.className = done ? 'draw-action done' : 'draw-action';
    b.textContent = label;
    b.addEventListener('click', onClick);
    bar.append(b);
  };
  action('Clear', false, () => {
    const g = pad.getContext('2d');
    if (g !== null) g.clearRect(0, 0, pad.width, pad.height);
  });
  action('Cancel', false, () => overlay.remove());
  action('Done', true, () => {
    const sprite = cropPainted(pad);
    overlay.remove();
    if (sprite !== null) onDone(sprite);
  });

  // The pad sits below the hint, so pointer coordinates need its offset.
  let originX = 0;
  let originY = 0;
  const dpr = window.devicePixelRatio || 1;
  const fit = (): void => {
    const r = pad.getBoundingClientRect();
    originX = r.left;
    originY = r.top;
    pad.width = Math.max(1, Math.round(r.width * dpr));
    pad.height = Math.max(1, Math.round(r.height * dpr));
    const g = pad.getContext('2d');
    if (g !== null) g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  let down = false;
  pad.addEventListener('pointerdown', (e: PointerEvent) => {
    down = true;
    pad.setPointerCapture(e.pointerId);
    const g = pad.getContext('2d');
    if (g === null) return;
    g.strokeStyle = color;
    g.lineWidth = brush;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const x = e.clientX - originX;
    const y = e.clientY - originY;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 0.01, y);
    g.stroke();
  });
  pad.addEventListener('pointermove', (e: PointerEvent) => {
    if (!down) return;
    const g = pad.getContext('2d');
    if (g === null) return;
    g.lineTo(e.clientX - originX, e.clientY - originY);
    g.stroke();
  });
  for (const ev of ['pointerup', 'pointercancel'] as const) {
    pad.addEventListener(ev, () => {
      down = false;
    });
  }

  document.body.append(style, overlay);
  fit();
}

export function drawFab(onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.className = 'draw-fab';
  b.textContent = 'Draw a fish';
  b.addEventListener('click', onClick);
  return b;
}
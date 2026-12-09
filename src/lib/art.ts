// Generated collage art: flat colour blocks with engraving-style line work.
// Pure string building, so the same code runs at build time and in the browser.

const P = { sand: '#e4dbcb', butter: '#f2d98a', sky: '#7aa6d6', moss: '#4f9a63', mist: '#c2d8d0', ink: '#161b20', paper: '#f8f4ea' } as const;
const COLOURS = Object.values(P);
type Rng = () => number;
type Motif = (r: Rng, x: number, y: number, w: number, h: number, stroke: string, arg?: number) => string;

function rng(seed: number): Rng {
  let x = seed % 2147483647;
  if (x <= 0) x += 2147483646;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}
function hash(s: string): number {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.codePointAt(0)!) % 2147483647;
  return h;
}
const strokeFor = (bg: string): string => (bg === P.ink || bg === P.moss ? P.paper : P.ink);
const f = (n: number): string => n.toFixed(1);
const line = (pts: string[], stroke: string, width = 1, extra = ''): string =>
  `<path d="M${pts.join('L')}" fill="none" stroke="${stroke}" stroke-width="${width}"${extra}/>`;
function shuffled<T>(items: readonly T[], r: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const waves: Motif = (r, x, y, w, h, s, cx) => {
  const n = Math.max(2, Math.round(h / 13));
  const c = cx ?? x + w * (0.3 + r() * 0.4);
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y0 = y + h * 0.12 + t * h * 0.95;
    const amp = h * 0.34 * Math.pow(1 - t, 1.4) + 4;
    const pts: string[] = [];
    for (let k = 0; k <= 48; k++) {
      const px = x + (w * k) / 48;
      const d = (px - c) / (w * (0.16 + 0.22 * t));
      pts.push(`${f(px)},${f(y0 - amp * Math.exp(-d * d))}`);
    }
    out += line(pts, s, 1.1);
  }
  return out;
};

const contours: Motif = (r, x, y, w, h, s) => {
  const cx = x + w * (0.3 + r() * 0.4), cy = y + h * (0.3 + r() * 0.4);
  const a = r() * 6, b = r() * 6, c = r() * 6, step = Math.max(w, h) / 15;
  let out = '';
  for (let k = 1; k <= 16; k++) {
    const pts: string[] = [];
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      const rad = k * step * (1 + 0.22 * Math.sin(2 * th + a) + 0.12 * Math.sin(3 * th + b) + 0.06 * Math.sin(5 * th + c + k * 0.3));
      pts.push(`${f(cx + rad * Math.cos(th))},${f(cy + rad * Math.sin(th))}`);
    }
    out += line(pts, s, k % 4 === 0 ? 1.6 : 0.9);
  }
  return out;
};

const spiral: Motif = (r, x, y, w, h, s) => {
  const cx = x + w * 0.52, cy = y + h * 0.52, b = 0.17, turns = 6.2 * Math.PI;
  const a = (Math.min(w, h) * 0.46) / Math.exp(b * turns), rot = r() * 6;
  const at = (th: number, rad = a * Math.exp(b * th)) => `${f(cx + rad * Math.cos(th + rot))},${f(cy + rad * Math.sin(th + rot))}`;
  const shell: string[] = [];
  for (let th = 0; th <= turns; th += 0.06) shell.push(at(th));
  let out = line(shell, s, 1.4);
  // Chamber walls: short curved lines from the outer whorl to the one inside it.
  for (let q = 2 * Math.PI; q <= turns; q += 0.21) {
    const outer = a * Math.exp(b * q), inner = a * Math.exp(b * (q - 2 * Math.PI));
    const wall: string[] = [];
    for (let u = 0; u <= 1.001; u += 0.125) wall.push(at(q - 0.25 * Math.sin(u * Math.PI), outer * (1 - u) + inner * u));
    out += line(wall, s, 0.8);
  }
  return out;
};

const grid: Motif = (r, x, y, w, h, s) => {
  let out = '';
  for (let gx = x; gx <= x + w; gx += 16) out += `<line x1="${f(gx)}" y1="${f(y)}" x2="${f(gx)}" y2="${f(y + h)}" stroke="${s}" stroke-width=".5" opacity=".28"/>`;
  for (let gy = y; gy <= y + h; gy += 16) out += `<line x1="${f(x)}" y1="${f(gy)}" x2="${f(x + w)}" y2="${f(gy)}" stroke="${s}" stroke-width=".5" opacity=".28"/>`;
  const pts: string[] = [];
  let dots = '';
  for (let k = 0; k <= 40; k++) {
    const u = k / 40;
    const px = x + w * (0.08 + 0.84 * u);
    const py = y + h * (0.18 + 0.6 * (1 - Math.exp(-u * 5))) + (r() - 0.5) * h * 0.09 * Math.exp(-u * 3);
    pts.push(`${f(px)},${f(py)}`);
    if (k % 5 === 0) dots += `<circle cx="${f(px)}" cy="${f(py)}" r="2.6" fill="${s}"/>`;
  }
  return out + line(pts, s, 1.6) + dots;
};

const soundings: Motif = (r, x, y, w, h, s) => {
  let out = '';
  for (let gy = y + 20; gy < y + h; gy += 30) {
    for (let gx = x + 14; gx < x + w - 10; gx += 44) {
      out += `<text x="${f(gx + r() * 12)}" y="${f(gy + r() * 10)}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="${11 + Math.round(r() * 4)}" fill="${s}" opacity=".82">${Math.round(12 + r() * r() * 480)}</text>`;
    }
  }
  const pts: string[] = [];
  for (let k = 0; k <= 20; k++) pts.push(`${f(x + (w * k) / 20)},${f(y + h * (0.25 + 0.5 * (k / 20)) + Math.sin(k * 0.9 + r()) * h * 0.05)}`);
  return out + line(pts, s, 1, ' stroke-dasharray="5 5"');
};

const rose: Motif = (r, x, y, w, h, s) => {
  const cx = x + w * (0.4 + r() * 0.2), cy = y + h * (0.55 + r() * 0.2), R = Math.max(w, h) * 0.55;
  let out = '';
  for (const k of [1, 0.86, 0.62, 0.2]) out += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * k)}" fill="none" stroke="${s}" stroke-width="1"/>`;
  for (let i = 0; i < 96; i++) {
    const th = (i / 96) * Math.PI * 2, r1 = R * (i % 8 === 0 ? 0.78 : i % 4 === 0 ? 0.81 : 0.83);
    out += `<line x1="${f(cx + r1 * Math.cos(th))}" y1="${f(cy + r1 * Math.sin(th))}" x2="${f(cx + R * 0.86 * Math.cos(th))}" y2="${f(cy + R * 0.86 * Math.sin(th))}" stroke="${s}" stroke-width="${i % 8 === 0 ? 1.4 : 0.7}"/>`;
  }
  const star: string[] = [];
  for (let j = 0; j <= 32; j++) {
    const th = (j / 32) * Math.PI * 2, rr = j % 2 ? R * 0.12 : j % 8 === 0 ? R * 0.62 : j % 4 === 0 ? R * 0.46 : R * 0.3;
    star.push(`${f(cx + rr * Math.cos(th))},${f(cy + rr * Math.sin(th))}`);
  }
  return out + line(star, s, 1);
};

const MOTIFS: Record<string, Motif> = { waves, contours, spiral, grid, soundings, rose };

/** A coloured block with one motif clipped to it. `ids` hands out clip ids unique to the svg. */
function block(ids: () => string, r: Rng, x: number, y: number, w: number, h: number, bg: string, motif: string, arg?: number, attrs = ''): string {
  const id = ids();
  const rect = `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"`;
  return `<clipPath id="${id}"><rect ${rect}/></clipPath><rect ${rect} fill="${bg}"/><g clip-path="url(#${id})"${attrs}>${MOTIFS[motif](r, x, y, w, h, strokeFor(bg), arg)}</g>`;
}
function idMaker(seed: string, kind: string): () => string {
  let n = 0;
  const base = `${kind}${hash(`${kind}:${seed}`).toString(36)}`;
  return () => `${base}-${n++}`;
}

/** A cover for a post, drawn from its slug. Always the same picture for the same seed. */
export function coverSvg(seed: string, opts: { width?: number; height?: number } = {}): string {
  const width = opts.width ?? 400, height = opts.height ?? 300;
  // Compose in a 400-wide space so line weights and type look the same at any output size.
  const W = 400, H = (400 * height) / width, scale = width / W;
  const r = rng(hash(seed)), ids = idMaker(seed, 'c');
  const cols = shuffled(COLOURS, r), mots = shuffled(Object.keys(MOTIFS), r);
  const layout = Math.floor(r() * 3);
  let body: string;
  if (layout === 0) {
    const cut = Math.round(W * (0.36 + r() * 0.28));
    body = block(ids, r, 0, 0, cut, H, cols[0], mots[0]) + block(ids, r, cut, 0, W - cut, H, cols[1], mots[1]);
  } else if (layout === 1) {
    const cut = Math.round(W * (0.4 + r() * 0.2));
    body = block(ids, r, 0, 0, cut, H, cols[0], mots[0]) + block(ids, r, cut, 0, W - cut, H, cols[1], mots[1])
      + block(ids, r, W * 0.24, H * 0.2, W * 0.52, H * 0.6, cols[2], mots[2]);
  } else {
    const band = Math.round(H * (0.55 + r() * 0.15)), strip = Math.round(W * 0.26);
    body = block(ids, r, 0, 0, W - strip, band, cols[0], mots[0]) + block(ids, r, 0, band, W - strip, H - band, cols[1], mots[1])
      + block(ids, r, W - strip, 0, strip, H, cols[2], mots[2]);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice"><g transform="scale(${scale})">${body}</g></svg>`;
}

/** The stacked lines of the banner's wave block, with their swell centred at `cx`. */
export function wavesPath(seed: number, x: number, y: number, w: number, h: number, cx: number): string {
  return waves(rng(seed), x, y, w, h, P.ink, cx);
}

/** The home page banner. The wave block is tagged `data-waves` so the page can redraw it under the pointer. */
export function bannerSvg(): { svg: string; waves: { x: number; y: number; w: number; h: number; seed: number } } {
  const W = 1200, H = 430, ids = idMaker('banner', 'b');
  const wave = { x: 0, y: 0, w: 770, h: H, seed: 41 };
  const body = block(ids, rng(wave.seed), wave.x, wave.y, wave.w, wave.h, P.sand, 'waves', 300, ' data-waves')
    + block(ids, rng(5), 770, 0, 250, H, P.butter, 'soundings')
    + block(ids, rng(9), 1020, 0, 180, H, P.ink, 'spiral')
    + block(ids, rng(23), 610, 232, 250, 158, P.sky, 'grid');
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${body}</svg>`, waves: wave };
}

/** Stands in for a paper screenshot until a real one is supplied: a page outline with a small plot. */
export function paperPlaceholderSvg(seed: string): string {
  const r = rng(hash(seed));
  const bar = (x: number, y: number, w: number, h: number, o: number) => `<rect x="${f(x)}" y="${y}" width="${f(w)}" height="${h}" rx="1.5" fill="${P.ink}" opacity="${o}"/>`;
  let s = `<rect width="400" height="300" fill="#fdfcf8"/>` + bar(70, 26, 260, 9, 0.85) + bar(110, 42, 180, 9, 0.85) + bar(150, 62, 100, 4, 0.4);
  for (let c = 0; c < 2; c++) {
    for (let i = 0; i < 26; i++) {
      if (c === 1 && i < 12) continue;
      s += bar(34 + c * 172, 88 + i * 8, 160 * (i % 7 === 6 ? 0.55 + r() * 0.3 : 1), 3, 0.22);
    }
  }
  s += `<rect x="206" y="86" width="160" height="92" fill="#ebe9df"/>`;
  const a: string[] = [], b: string[] = [];
  for (let k = 0; k <= 20; k++) {
    const u = k / 20;
    a.push(`${f(216 + 140 * u)},${f(96 + 62 * (1 - Math.exp(-u * 4)) + r() * 3)}`);
    b.push(`${f(216 + 140 * u)},${f(96 + 34 * (1 - Math.exp(-u * 2.2)) + r() * 3)}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">${s}${line(a, P.ink, 1.6)}${line(b, P.sky, 1.6)}</svg>`;
}

/** Everything that can become glass is drawn once, and turned into a map of distances to its outline. */
export type Picture = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap;
/** Words. A web font is loaded before it is used. */
export interface TextShape { text: string; /** A CSS font family list. */ font?: string; weight?: number; style?: 'normal' | 'italic'; /** Space between letters, in thousandths of the font size. */ tracking?: number }
/** The `d` of an SVG path, and the box it was drawn in. */
export interface PathShape { path: string | readonly string[]; box: readonly [x: number, y: number, width: number, height: number]; rule?: CanvasFillRule }
/** A logo or icon. See-through pictures use what is not see-through, others use what is dark. */
export interface ImageShape { image: Picture; /** Use what is light instead. */ invert?: boolean }
/** Draw it yourself, in any colour that is not see-through. */
export type DrawShape = (pen: CanvasRenderingContext2D, width: number, height: number) => void;
export type Shape = string | TextShape | PathShape | ImageShape | DrawShape;
const FONT = '"Helvetica Neue", Arimo, Helvetica, Arial, sans-serif';
/** The map is SPAN times as large as the shape, so there is air around it. */
export const SPAN = 1.16, SIZE = 512, FINE = 1024;

export function words(shape: Shape): Required<TextShape> | null {
  const own: TextShape | null = typeof shape === 'string' ? { text: shape } : typeof shape === 'object' && 'text' in shape ? shape : null;
  return own && { text: own.text, font: own.font ?? FONT, weight: own.weight ?? 700, style: own.style ?? 'normal', tracking: own.tracking ?? -20 };
}
export const css = (own: Required<TextShape>, size: number): string => `${own.style} ${own.weight} ${size}px ${own.font}`;

/** Draws the shape in the middle, its longer side FINE / SPAN px long. */
function sketch(shape: Shape): HTMLCanvasElement {
  const paper = document.createElement('canvas'), room = FINE / SPAN, mid = FINE / 2; paper.width = paper.height = FINE;
  const pen = paper.getContext('2d', { willReadFrequently: true })!, own = words(shape); pen.fillStyle = '#fff';
  if (own) {
    const set = (size: number): TextMetrics => { pen.font = css(own, size); if ('letterSpacing' in pen) pen.letterSpacing = `${(own.tracking / 1000) * size}px`; return pen.measureText(own.text); };
    const m = set(200), size = (200 * room) / Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 1), n = set(size);
    pen.fillText(own.text, mid + (n.actualBoundingBoxLeft - n.actualBoundingBoxRight) / 2, mid + (n.actualBoundingBoxAscent - n.actualBoundingBoxDescent) / 2);
  } else if (typeof shape === 'function') { pen.translate((FINE - room) / 2, (FINE - room) / 2); shape(pen, room, room); }
  else if (typeof shape === 'object' && 'path' in shape) {
    const [x, y, w, h] = shape.box, k = room / Math.max(w, h); pen.setTransform(k, 0, 0, k, mid - (x + w / 2) * k, mid - (y + h / 2) * k);
    for (const d of typeof shape.path === 'string' ? [shape.path] : shape.path) pen.fill(new Path2D(d), shape.rule ?? 'nonzero');
  } else if (typeof shape === 'object' && 'image' in shape) trace(pen, shape, room, mid);
  return paper;
}
function trace(pen: CanvasRenderingContext2D, { image, invert = false }: ImageShape, room: number, mid: number): void {
  const w = 'naturalWidth' in image ? image.naturalWidth : 'videoWidth' in image ? image.videoWidth : image.width, h = 'naturalHeight' in image ? image.naturalHeight : 'videoHeight' in image ? image.videoHeight : image.height; if (!w || !h) return;
  const k = 1400 / Math.max(w, h), one = document.createElement('canvas'); one.width = Math.max(1, Math.round(w * k)); one.height = Math.max(1, Math.round(h * k));
  const own = one.getContext('2d', { willReadFrequently: true })!; own.imageSmoothingQuality = 'high'; own.drawImage(image, 0, 0, one.width, one.height);
  const data = own.getImageData(0, 0, one.width, one.height), d = data.data; let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i]! < 128) clear++;
  const glass = clear > d.length / 800; let [x0, y0, x1, y1] = [one.width, one.height, -1, -1];
  for (let i = 0, n = 0; i < d.length; i += 4, n++) {
    const l = (d[i]! * 0.2126 + d[i + 1]! * 0.7152 + d[i + 2]! * 0.0722) / 255, v = glass ? d[i + 3]! / 255 : Math.min(1, Math.max(0, ((invert ? l : 1 - l) - 0.35) / 0.3));
    d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = v * 255; if (v > 0.5) { const x = n % one.width, y = (n / one.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return; own.putImageData(data, 0, 0); const bw = x1 - x0 + 1, bh = y1 - y0 + 1, s = room / Math.max(bw, bh);
  pen.imageSmoothingQuality = 'high'; pen.drawImage(one, mid - (x0 + bw / 2) * s, mid - (y0 + bh / 2) * s, one.width * s, one.height * s);
}

/** Distances after Felzenszwalb and Huttenlocher: first down every column, then along every row. */
function spread(grid: Float32Array, n: number): void {
  const f = new Float32Array(n), v = new Uint16Array(n), z = new Float32Array(n + 1);
  const line = (at: number, step: number): void => {
    for (let q = 0; q < n; q++) f[q] = grid[at + q * step]!; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s: number; do { const r = v[k]!; s = (f[q]! - f[r]! + q * q - r * r) / (q - r) / 2; } while (s <= z[k]! && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1]! < q) k++; const r = v[k]!; grid[at + q * step] = f[r]! + (q - r) ** 2; }
  };
  for (let x = 0; x < n; x++) line(x, n); for (let y = 0; y < n; y++) line(y * n, 1);
}
export interface Body { /** SIZE x SIZE distances, less than 0 inside. The longer side of the shape is 1. */ map: Float32Array; width: number; height: number; /** Usual width of its strokes. */ thick: number }
export function outline(shape: Shape): Body {
  const n = FINE, d = sketch(shape).getContext('2d')!.getImageData(0, 0, n, n).data, out = new Float32Array(n * n), into = new Float32Array(n * n); let [x0, y0, x1, y1] = [n, n, -1, -1];
  for (let i = 0; i < n * n; i++) {
    const a = d[i * 4 + 3]! / 255; if (a > 0.5) { const x = i % n, y = (i / n) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (a >= 0.996) { out[i] = 0; into[i] = 1e20; } else if (a <= 0.004) { out[i] = 1e20; into[i] = 0; } else { const e = 0.5 - a; out[i] = e > 0 ? e * e : 0; into[i] = e < 0 ? e * e : 0; }
  }
  const map = new Float32Array(SIZE * SIZE).fill(1); if (x1 < 0) return { map, width: 0, height: 0, thick: 0.3 };
  spread(out, n); spread(into, n); const k = SPAN / n, at = (x: number, y: number): number => { const i = y * n + x; return Math.sqrt(out[i]!) - Math.sqrt(into[i]!); };
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) map[(SIZE - 1 - y) * SIZE + x] = ((at(x * 2, y * 2) + at(x * 2 + 1, y * 2) + at(x * 2, y * 2 + 1) + at(x * 2 + 1, y * 2 + 1)) / 4) * k;
  for (let i = 0; i < 2; i++) for (const step of [1, SIZE]) { const old = map.slice(); for (let q = step; q < map.length - step; q++) map[q] = (old[q - step]! + 2 * old[q]! + old[q + step]!) / 4; } // slanted lines have tiny steps, which a mirror would show
  let area = 0, line = 0; const cell = SPAN / SIZE; for (const v of map) { if (v < 0) area++; if (Math.abs(v) < cell) line += 0.5; }
  return { map, thick: (2 * area * cell) / Math.max(1, line), width: (x1 - x0 + 1) * k, height: (y1 - y0 + 1) * k };
}

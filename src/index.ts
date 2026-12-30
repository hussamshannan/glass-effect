import { CURVE, LOOKS, PROJECT } from './reference.js';
import { SHADERS, VERTEX } from './shaders.js';
import { css, outline, SIZE, SPAN, words, type Body, type Picture, type Shape } from './shape.js';
export { LOOKS, PROJECT } from './reference.js';
export type { DrawShape, ImageShape, PathShape, Picture, Shape, TextShape } from './shape.js';

export interface Settings {
  /** How thick the glass is, and how round its edges are. The longer side of the shape is 1. */
  depth: number; bevel: number;
  /** Six colours that the glass mirrors, from dark to light, or a picture. */
  room: readonly string[] | Picture;
  /** Colour of the glass itself. White leaves the colours of the room as they are. */
  base: string;
  /** Turns of the room around the glass, in degrees. */
  spin: readonly [x: number, y: number, z: number];
  /** How blurred the room is in the glass, in degrees. 0 is a clean mirror. */
  soft: number;
  /** How near the walls of the room are. 0 is far away: every flat side has one colour then. */
  near: number;
  /** Brightness of the room. */
  light: number;
  /** How much one side of the glass covers, 0 to 1. The back shows through the front. */
  opacity: number;
  /** The white light that comes in from the edges, and how far it reaches. */
  glow: number; reach: number;
  /** A light tint over everything, and how much of it. */
  tint: string; amount: number;
  /** Contrast, 1 is the curve of the original. */
  contrast: number;
  /** How strong the colours are, 1 leaves them as they are. */
  rich: number;
  /** How much a side seen at a flat angle becomes a plain mirror, 0 to 1. */
  rim: number;
  /** Fine bright lines on the edges. */
  edge: number;
  /** Where it stands at rest, in degrees. */
  turn: readonly [x: number, y: number, z: number];
  /** How far it sways by itself, in degrees, and how many seconds that takes. */
  sway: number; seconds: number;
  /** How far it leans to the mouse, in degrees. */
  lean: number;
  /** It can be turned by hand. */
  drag: boolean;
  /** How fast the colours of the room flow. Only for colours, not for a picture. */
  flow: number;
  /** Part of the canvas that the shape fills. */
  fit: number;
}
export interface Options extends Partial<Settings> { shape?: Shape; /** Most device pixels per CSS pixel. */ maxRatio?: number }
/** The cross of the original, and four petals. */
export const CROSS: Shape = { path: 'M0 43 43 0 100 57 157 0 200 43 143 100 200 157 157 200 100 143 43 200 0 157 57 100Z', box: [0, 0, 200, 200] };
export const PETALS: Shape = { path: 'M128 128C128 198.692 70.692 256 0 256C0 185.308 57.308 128 128 128ZM128 128C198.692 128 256 185.308 256 256C185.308 256 128 198.692 128 128ZM0 0C70.692 0 128 57.308 128 128C57.308 128 0 70.692 0 0ZM256 0C256 70.692 198.692 128 128 128C128 57.308 185.308 0 256 0Z', box: [0, 0, 256, 256] };
const hex = (c: readonly number[]): string => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
export const DEFAULTS: Readonly<Settings> = {
  depth: PROJECT.depth, bevel: PROJECT.bevel, room: LOOKS.violet.room, base: hex(PROJECT.base), spin: [64, 33, 0], soft: 2.4, near: 0, light: PROJECT.light, opacity: PROJECT.opacity, glow: 1.05, reach: 1,
  tint: hex(PROJECT.tint), amount: PROJECT.amount, contrast: 1, edge: 1, rim: 1, rich: 1, turn: [-4, 37.5, 3.5], sway: 16, seconds: 9, lean: 16, drag: true, flow: 1, fit: 0.62,
};
interface Target { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number }
interface Program { program: WebGLProgram; at: Map<string, WebGLUniformLocation | null> }
type Matrix = number[];
/** Rotations, column by column, as WebGL wants them. */
const rotate = (x: number, y: number, z: number): Matrix => { const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)] as [number, number, number, number, number, number]; return times([c, 0, -d, 0, 1, 0, d, 0, c], times([1, 0, 0, 0, a, b, 0, -b, a], [e, f, 0, -f, e, 0, 0, 0, 1])); };
function times(a: Matrix, b: Matrix): Matrix { const o: Matrix = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r]! * b[c * 3]! + a[3 + r]! * b[c * 3 + 1]! + a[6 + r]! * b[c * 3 + 2]!); return o; }
const RAD = Math.PI / 180;

export class GlassShape {
  readonly canvas: HTMLCanvasElement; time = 0; running = false;
  private settings: Settings = { ...DEFAULTS }; private shape: Shape = CROSS; private maxRatio: number; private gl: WebGL2RenderingContext; private programs = new Map<string, Program>();
  private body: Body | null = null; private map: WebGLTexture | null = null; private room: Target | null = null; private curve: WebGLTexture | null = null; private parts: { body: Target; wide: [Target, Target]; near: [Target, Target] } | null = null; private painted = '';
  private loop = 0; private before = 0; private speed = 1; private seen = true; private lost = false; private shown: [number, number] = [0, 0]; private off = new AbortController(); private sizes: ResizeObserver; private views: IntersectionObserver; private paint = document.createElement('canvas').getContext('2d')!;
  /** Turned by hand (`hand`), and leaning to the mouse. Both follow like a spring without a bounce. */
  private aim = { x: 0, y: 0 }; private lean = { x: 0, y: 0 }; private hand = rotate(0, 0, 0); private push = { x: 0, y: 0 }; private held: { id: number; x: number; y: number; at: number } | null = null;

  constructor(canvas: HTMLCanvasElement, options: Options = {}) {
    const { maxRatio = 2, shape, ...rest } = options; this.canvas = canvas; this.maxRatio = maxRatio; if (shape) this.shape = shape; this.assign(rest);
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('This browser does not support WebGL2.');
    this.gl = gl; this.start(); const on = { signal: this.off.signal };
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; cancelAnimationFrame(this.loop); this.loop = 0; }, on);
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.parts = null; this.room = null; this.map = null; this.painted = ''; this.start(); this.form(); this.resize(); this.wake(); }, on);
    this.form(); this.resize(); void this.fetchFont(); this.hands(on);
    this.sizes = new ResizeObserver(() => { const { clientWidth: a, clientHeight: b } = canvas; if (a && b && (a !== this.shown[0] || b !== this.shown[1])) this.resize(); }); this.sizes.observe(canvas);
    this.views = new IntersectionObserver((list) => { this.seen = list.at(-1)?.isIntersecting ?? true; if (this.seen) this.wake(); }); this.views.observe(canvas);
  }
  /** Let it sway. It rests while the canvas is out of sight. */
  play({ speed = 1 }: { speed?: number } = {}): void { this.speed = speed; this.running = true; this.wake(); }
  /** Hold still. It can still be turned by hand. */
  stop(): void { this.running = false; }
  /** Draw one moment. */
  render(seconds: number = this.time): void { this.time = seconds; this.draw(); }
  get(): Settings & { shape: Shape } { return { ...this.settings, shape: this.shape }; }
  /** Change settings or the shape. The same moment is drawn again. */
  set(options: Omit<Options, 'maxRatio'>): void { const { shape, ...rest } = options; this.settings = { ...this.settings }; this.assign(rest); if (shape) { this.shape = shape; this.form(); void this.fetchFont(); } this.draw(); }
  /** Back to where it stood before it was turned by hand. */
  reset(): void { this.hand = rotate(0, 0, 0); this.push = { x: 0, y: 0 }; this.draw(); }
  resize(): void {
    const { clientWidth: w, clientHeight: h } = this.canvas; this.shown = [w, h]; if (!w || !h) return; const ratio = Math.min(this.maxRatio, devicePixelRatio || 1, 4096 / Math.max(w, h));
    this.canvas.width = Math.max(1, Math.round(w * ratio)); this.canvas.height = Math.max(1, Math.round(h * ratio)); this.build(); this.draw();
  }
  /** Free everything. The canvas cannot be used again after this. */
  dispose(): void { this.stop(); cancelAnimationFrame(this.loop); this.lost = true; this.off.abort(); this.sizes.disconnect(); this.views.disconnect(); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }

  /* ---- Moving ---- */
  private hands(on: { signal: AbortSignal }): void {
    const { canvas } = this, over = (e: PointerEvent): void => { const b = canvas.getBoundingClientRect(); this.aim = { x: Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1)), y: Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1)) }; };
    canvas.addEventListener('pointerdown', (e) => { if (!this.settings.drag || e.button) return; this.held = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp }; canvas.setPointerCapture(e.pointerId); this.push = { x: 0, y: 0 }; }, on);
    canvas.addEventListener('pointermove', (e) => {
      const { held } = this; if (e.pointerType === 'mouse' && !held) over(e); if (!held || held.id !== e.pointerId) { this.wake(); return; }
      const k = 3 / Math.max(200, Math.min(canvas.clientWidth, canvas.clientHeight)); this.push = { x: (e.clientX - held.x) * k, y: (e.clientY - held.y) * k }; held.x = e.clientX; held.y = e.clientY; this.roll(1); /* what is left when it is let go: turns a second */ const wait = Math.max(8, e.timeStamp - held.at) / 1000, most = (v: number): number => Math.max(-5, Math.min(5, v / wait)); held.at = e.timeStamp; this.push = { x: most(this.push.x), y: most(this.push.y) }; this.wake();
    }, on);
    const up = (e: PointerEvent): void => { if (this.held?.id !== e.pointerId) return; if (e.timeStamp - this.held.at > 80) this.push = { x: 0, y: 0 }; this.held = null; }; canvas.addEventListener('pointerup', up, on); canvas.addEventListener('pointercancel', up, on); canvas.addEventListener('pointerleave', () => { this.aim = { x: 0, y: 0 }; this.wake(); }, on);
  }
  private roll(part: number): void { this.hand = times(rotate(this.push.y * part, this.push.x * part, 0), this.hand); }
  private wake(): void { if (!this.loop && this.seen && !this.lost) { this.before = 0; this.loop = requestAnimationFrame(this.step); } }
  private step = (now: number): void => {
    this.loop = 0; if (!this.seen || this.lost) return; const dt = this.before ? Math.min(0.1, (now - this.before) / 1000) : 1 / 60, k = 1 - Math.exp(-dt * 5); this.before = now; if (this.running) this.time += dt * this.speed;
    this.lean.x += (this.aim.x - this.lean.x) * k; this.lean.y += (this.aim.y - this.lean.y) * k;
    if (!this.held) { const fade = Math.exp(-dt * 3); this.push.x *= fade; this.push.y *= fade; if (Math.abs(this.push.x) + Math.abs(this.push.y) > 1e-2) this.roll(dt); }
    this.draw(); const still = Math.abs(this.aim.x - this.lean.x) + Math.abs(this.aim.y - this.lean.y) + (Math.abs(this.push.x) + Math.abs(this.push.y)) / 20 < 1e-3; if (this.running || !still) this.loop = requestAnimationFrame(this.step);
  };

  /* ---- Building ---- */
  private assign(options: Partial<Settings>): void { for (const [k, v] of Object.entries(options)) if (k in DEFAULTS && v !== undefined) Object.assign(this.settings, { [k]: v }); }
  private async fetchFont(): Promise<void> {
    const own = words(this.shape); if (!own || !document.fonts || document.fonts.check(css(own, 40), own.text)) return;
    try { await document.fonts.load(css(own, 40), own.text); } catch { return; } if (this.lost || words(this.shape)?.font !== own.font) return; this.form(); this.draw();
  }
  private form(): void {
    const { gl } = this; this.body = outline(this.shape); this.map ??= gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SIZE, SIZE, 0, gl.RED, gl.FLOAT, this.body.map); this.smooth(gl.LINEAR);
  }
  private build(): void {
    const { gl } = this, { width: W, height: H } = this.canvas; if (this.parts) for (const t of [this.parts.body, ...this.parts.wide, ...this.parts.near]) { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.frame); }
    const two = (k: number): [Target, Target] => [this.target(W / k, H / k), this.target(W / k, H / k)], unit = Math.min(W, H); const fine = Math.min(2, Math.max(1, 2 / (W / Math.max(1, this.shown[0]))), 2600 / Math.max(W, H)); this.parts = { body: this.target(W * Math.max(1, fine), H * Math.max(1, fine)), /* on a plain screen the glass is drawn at twice the size, for smooth edges */ wide: two(Math.max(1, unit / 160)), near: two(Math.max(1, unit / 350)) };
  }
  private known = new Map<string, [number, number, number]>();
  private rgb(color: string): [number, number, number] { const old = this.known.get(color); if (old) return old; const { paint } = this; paint.canvas.width = paint.canvas.height = 1; paint.fillStyle = color; paint.fillRect(0, 0, 1, 1); const d = paint.getImageData(0, 0, 1, 1).data, now: [number, number, number] = [d[0]! / 255, d[1]! / 255, d[2]! / 255]; if (this.known.size > 60) this.known.clear(); this.known.set(color, now); return now; }
  /** The room is painted once, or again and again while its colours flow. */
  private furnish(): void {
    const { gl, settings: s } = this, { room } = s; const [w, h] = Array.isArray(room) ? [512, 256] : [1024, 1024]; if (this.room?.height !== h) { if (this.room) { gl.deleteTexture(this.room.texture); gl.deleteFramebuffer(this.room.frame); } this.room = this.target(w!, h!, Math.log2(h!) + 1); this.painted = ''; }
    if (Array.isArray(room)) { const moment = s.flow ? Math.round(this.time * s.flow * 30) / 30 : 0, key = `${room.join()} ${moment}`; if (key === this.painted) return; this.painted = key; const c = Array.from({ length: 6 }, (_, i) => this.rgb(room[i % room.length]!)); this.pass('room', this.room, {}, { c0: c[0]!, c1: c[1]!, c2: c[2]!, c3: c[3]!, c4: c[4]!, c5: c[5]!, time: moment }); }
    else { if (this.painted === 'picture' && this.last === room) return; this.painted = 'picture'; this.last = room; const one = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, one); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, room as Picture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); this.smooth(gl.LINEAR_MIPMAP_LINEAR); this.pass('copy', this.room, { source: one }); gl.deleteTexture(one); }
    gl.bindTexture(gl.TEXTURE_2D, this.room.texture); gl.generateMipmap(gl.TEXTURE_2D);
  }
  private last: unknown = null;
  /** The matrix that turns the glass now. */
  private pose(): Matrix {
    const { settings: s, time } = this, a = (time / Math.max(0.1, s.seconds)) * 2 * Math.PI, [x, y, z] = s.turn, w = s.sway;
    return times(rotate(this.lean.y * s.lean * RAD, this.lean.x * s.lean * RAD, 0), times(this.hand, rotate((x + Math.sin(a * 0.7 + 1) * w * 0.45 - Math.sin(1) * w * 0.45) * RAD, (y + Math.sin(a) * w) * RAD, (z + Math.sin(a * 0.5) * w * 0.3) * RAD)));
  }
  private draw(): void {
    const { parts, body, settings: s, canvas } = this; if (!parts || !body || this.lost || !this.map) return; this.furnish(); const { width: W, height: H } = canvas, zoom = Math.min(W, H) * s.fit, bevel = Math.min(s.bevel, s.depth / 2), gain = 1 / Math.max(0.05, 1 - (1 - s.opacity) ** 2);
    this.pass('body', parts.body, { shape: this.map, room: this.room!.texture }, { turn: this.pose(), spin: rotate(-s.spin[0] * RAD, s.spin[1] * RAD, s.spin[2] * RAD), rim: s.rim, rich: s.rich, calm: Array.isArray(s.room) ? 2 : 0, area: [W, H], base: this.rgb(s.base), half3: [body.width / 2 + 0.01, body.height / 2 + 0.01, s.depth / 2 + 0.01], fineness: parts.body.width / W, eye: PROJECT.eye, zoom, depth: s.depth, bevel, light: s.light, clear: s.opacity, soft: Math.max(0, Math.log2((Math.max(0.01, s.soft) * this.room!.height) / 135)), near: s.near, span: SPAN });
    const soften = ([a, b]: [Target, Target], sigma: number): WebGLTexture => { const k = Math.max(0.4, (sigma * a.width) / W); this.pass('blur', b, { source: parts.body.texture }, { dir: [1 / a.width, 0], sigma: k, gain }); this.pass('blur', a, { source: b.texture }, { dir: [0, 1 / a.height], sigma: k, gain: 1 }); return a.texture; };
    const wide = soften(parts.wide, Math.max(0.05, s.reach) * PROJECT.glow * Math.min(1.25, body.thick / PROJECT.thick) * zoom), near = soften(parts.near, 0.03 * zoom), e = 0.03 * zoom;
    this.pass('finish', null, { body: parts.body.texture, wide, near, curve: this.curve! }, { tint: this.rgb(s.tint), glow: s.glow, amount: s.amount, bend: s.contrast, edge: s.edge, gain, dot1: [e / W, e / H], area: [W / zoom, H / zoom] });
  }

  /* ---- WebGL ---- */
  private start(): void {
    const { gl } = this; if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('This graphics card cannot draw the effect.');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.programs.clear();
    const compile = (type: number, code: string): WebGLShader => { const one = gl.createShader(type)!; gl.shaderSource(one, code); gl.compileShader(one); return one; };
    for (const [name, code] of Object.entries(SHADERS)) {
      const program = gl.createProgram()!, v = compile(gl.VERTEX_SHADER, VERTEX), f = compile(gl.FRAGMENT_SHADER, code); gl.attachShader(program, v); gl.attachShader(program, f); gl.bindAttribLocation(program, 0, 'p'); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getShaderInfoLog(f) || gl.getProgramInfoLog(program)}`); this.programs.set(name, { program, at: new Map() });
    }
    this.curve = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.curve); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(CURVE)); this.smooth(gl.LINEAR);
  }
  private smooth(small: number): void { const { gl } = this; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  private target(width: number, height: number, levels = 1): Target {
    const { gl } = this, w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height)), texture = gl.createTexture()!, frame = gl.createFramebuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, texture); gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA16F, w, h); this.smooth(levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (levels > 1) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0); return { texture, frame, width: w, height: h };
  }
  private pass(name: keyof typeof SHADERS, to: Target | null, textures: Record<string, WebGLTexture>, numbers: Record<string, number | readonly number[]> = {}): void {
    const { gl } = this, one = this.programs.get(name); if (!one) return; gl.useProgram(one.program); gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null); gl.viewport(0, 0, to?.width ?? this.canvas.width, to?.height ?? this.canvas.height);
    const at = (key: string): WebGLUniformLocation | null => { if (!one.at.has(key)) one.at.set(key, gl.getUniformLocation(one.program, key)); return one.at.get(key) ?? null; };
    Object.entries(textures).forEach(([key, texture], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texture); gl.uniform1i(at(key), i); }); gl.activeTexture(gl.TEXTURE0);
    for (const [key, v] of Object.entries(numbers)) { if (typeof v === 'number') gl.uniform1f(at(key), v); else if (v.length === 9) gl.uniformMatrix3fv(at(key), false, v as number[]); else if (v.length === 3) gl.uniform3fv(at(key), v as number[]); else gl.uniform2fv(at(key), v as number[]); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

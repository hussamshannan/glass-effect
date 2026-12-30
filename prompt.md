# prompt.md: guide for AI assistants

You are helping someone add `glass-effect` to their application. This file is the reference. Follow it instead of guessing the API: everything you need is listed here.

## What it is

One shape on one `<canvas>`, drawn with WebGL 2 as a thick body of coloured glass. It sways, leans to the mouse and turns when it is dragged. Around the shape the canvas is see-through. There is no 3D model and no 3D library: a flat shape is enough.

Use it for a logo, an icon or a short word, as the one large object of a section. Do **not** use it for paragraphs, for thin lines, for text that people need to select, or for many small icons in a list.

## Ask or find out first

- Framework: React or Next.js (use `Glass`), or anything else (use `GlassShape` with a canvas).
- The shape: an SVG path with its viewBox (best), a picture of a logo, or words.
- The colours: one of `LOOKS`, or six colours of the brand.
- Light or dark page. It looks strongest on dark. On white, use `violet`, `red` or `ember`: pale looks lose their edges there.

## Steps

1. Install: `npm install github:hussamshannan/glass-effect`
2. Give the canvas, or the element around `Glass`, a height. The shape fits itself into the shorter side.
3. Pass `shape`, and spread a look: `{ shape, ...LOOKS.red }`.
4. Start it with `glass.play()`. `Glass` in React starts by itself.
5. Put `touch-action: pan-y` on the canvas if the page scrolls.
6. Check the list at the end of this file.

## Exports

```ts
// glass-effect
class GlassShape {
  constructor(canvas: HTMLCanvasElement, options?: Options);   // throws without WebGL 2
  play(o?: { speed?: number }): void;                          // sways, rests while out of sight
  stop(): void;                                                // still turns by hand
  render(seconds?: number): void;                              // one moment
  set(options: Omit<Options, 'maxRatio'>): void;
  get(): Settings & { shape: Shape };
  reset(): void;                                               // undo turning by hand
  resize(): void;                                              // happens by itself
  dispose(): void;                                             // the canvas cannot be used again
  time: number; readonly running: boolean; readonly canvas: HTMLCanvasElement;
}
interface Options {
  shape?: Shape;                   // default CROSS
  depth?: number;                  // 0.154  thickness, the longer side of the shape is 1
  bevel?: number;                  // 0.019  roundness of the edges
  opacity?: number;                // 0.7    how much one side covers
  room?: string[] | Picture;       // six colours from dark to light, or a picture
  base?: string; tint?: string;    // colour of the glass, colour of the light on its edges
  amount?: number;                 // 0.51   how much tint
  spin?: [x, y, z];                // [64, 33, 0] turns the room, degrees
  soft?: number;                   // 2.4    blur of the room, degrees
  near?: number;                   // 0      more: colours change faster across a flat side
  light?: number; rich?: number;   // 1.05, 1  brightness and strength of the colours
  rim?: number;                    // 1      plain mirror at flat angles, 0 to 1
  glow?: number; reach?: number;   // 1.05, 1  light from the edges, how far it comes in
  edge?: number;                   // 1      two beams on the edges
  contrast?: number;               // 1
  turn?: [x, y, z];                // [-4, 37.5, 3.5] pose at rest, degrees
  sway?: number; seconds?: number; // 16, 9  own movement
  lean?: number; drag?: boolean;   // 16, true  mouse and finger
  flow?: number;                   // 1      movement of the colours
  fit?: number;                    // 0.62   size, part of the shorter side of the canvas
  maxRatio?: number;               // 2      constructor only
}
type Shape =
  | { path: string | string[]; box: [x, y, width, height]; rule?: 'nonzero' | 'evenodd' } // SVG path + viewBox
  | { image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap; invert?: boolean }
  | string                                                                                // words
  | { text: string; font?: string; weight?: number; style?: 'normal' | 'italic'; tracking?: number }
  | ((pen: CanvasRenderingContext2D, width: number, height: number) => void);             // a square
const PETALS: Shape; const CROSS: Shape;
const LOOKS: { violet; red; ice; ember; emerald; gold; silver };                          // spread one into the options

// glass-effect/react
const Glass: React component  // Options plus label, playing, from, className, style, ref
```

## Recipes

```tsx
// A logo from a path, in React
<Glass shape={{ path: LOGO_PATH, box: [0, 0, 24, 24] }} {...LOOKS.silver} label="Acme" style={{ height: 480 }} />
```

```ts
// A word: thinner glass, a calmer pose, and as wide as the page
const { clientWidth: w, clientHeight: h } = canvas;
glass.set({ shape: 'Hello', depth: 0.055, bevel: 0.01, turn: [-8, 14, 2], sway: 10, fit: (0.8 * w) / Math.min(w, h) });
```

```ts
// A picture: wait until it is loaded
const logo = new Image(); logo.src = '/logo.svg'; await logo.decode();
glass.set({ shape: { image: logo } });
```

```ts
// LOOKS.red also sets glow. Going from red to another look, set it back
glass.set({ glow: 1.05, ...LOOKS.ice });
```

## Check before you finish

- [ ] The element has a height, and the shape is not cut off when it is turned.
- [ ] `role="img"` and `aria-label`, or `label` in React. `aria-hidden="true"` if it is decoration.
- [ ] Without React: `prefers-reduced-motion` is checked before `play()`, and the constructor is in a `try`.
- [ ] The page still scrolls with a finger that starts on the glass.
- [ ] `dispose()` when the element goes away. `Glass` does this itself.
- [ ] No more than a few canvases on one page.
- [ ] A picture used as `room` is one the owner may use.

# glass-effect

Turns any shape into thick coloured glass, live in 3D.

![Four petals in violet, a heart in deep red, a star in ice blue and a cross in gold, all made of glass](demo/preview.webp)

Give it a logo, an icon or a word. The flat shape becomes a body of glass with round edges. It mirrors a room of colours, its back shows through its front, and light comes in from the edges. You can turn it with the mouse or a finger. It is a rebuild for the web of an After Effects look, in plain JavaScript, React and Next.js.

- No runtime dependencies and no 3D library: just WebGL 2 and about 10 kB of JavaScript, gzipped
- Any shape: SVG paths, pictures of logos, text in any language, or your own drawing. No 3D model needed
- See-through around the shape, so it sits on top of your page
- Sways by itself, leans to the mouse, turns when you drag it, and rests while it is out of sight
- Colours, thickness, light and movement are settings you can change at any time

Using an AI assistant? Point it at [`prompt.md`](prompt.md).

## Demo

**[Try it live](https://hussamshannan.github.io/glass-effect/)**, or run it yourself:

```bash
git clone https://github.com/hussamshannan/glass-effect
cd glass-effect
npm install
npm run demo      # http://localhost:4321
```

**Use your logo** takes an SVG or PNG, which stays in your browser. **Tweak** changes the glass, and *Copy settings* gives you the numbers for your own project. [`examples/basic`](examples/basic) is the smallest version, one HTML file.

## Install

```bash
npm install github:hussamshannan/glass-effect
```

## Quick start

```html
<canvas id="glass" role="img" aria-label="Our logo"></canvas>
```

```css
#glass { display: block; width: 100%; height: 420px; touch-action: pan-y; }
```

```ts
import { GlassShape, LOOKS } from 'glass-effect';

const glass = new GlassShape(document.querySelector<HTMLCanvasElement>('#glass')!, {
  shape: { path: 'M12 2 22 22H2Z', box: [0, 0, 24, 24] }, // the d of your SVG path, and its viewBox
  ...LOOKS.red,
});
glass.play();
```

`touch-action: pan-y` lets people scroll the page with a finger that starts on the glass, and turn it sideways.

## React and Next.js

```tsx
import { LOOKS } from 'glass-effect';
import { Glass } from 'glass-effect/react';

export default function Page() {
  return <Glass shape="Hello" {...LOOKS.ice} label="Hello" style={{ height: 420 }} />;
}
```

It takes every option below, and also:

| Prop | What it does |
| --- | --- |
| `label` | What it shows, for people who cannot see it. Leave it out for decoration |
| `playing` | `false` holds it still. Default `true` |
| `from` | The moment to start with, in seconds |
| `className`, `style` | For the element around the canvas. Give it a height |
| `ref` | The `GlassShape` engine: `ref.current?.set({ … })` |

With "reduce motion" on, it stands still and can still be turned by hand. Without WebGL 2, words show as normal text. The file starts with `"use client"`, so you can use it directly in a Next.js server component.

## Shapes

```ts
glass.set({ shape: { path: 'M12 2 22 22H2Z', box: [0, 0, 24, 24] } });              // an SVG path and its viewBox
glass.set({ shape: { image: logo } });                                              // a loaded picture, canvas or video frame
glass.set({ shape: 'مرحبا' });                                                      // words
glass.set({ shape: { text: 'Hi', font: 'Pacifico', weight: 400, tracking: 0 } });   // words in a web font you load
glass.set({ shape: (pen, w, h) => pen.fillRect(0, h * 0.3, w, h * 0.4) });          // draw it yourself, in a square
```

`PETALS` and `CROSS` are ready to use. A picture with see-through parts uses what is not see-through. Any other picture uses what is dark, or what is light with `invert: true`. Bold shapes look best. For a long word, a `depth` of about `0.055` keeps the letters easy to read.

## Looks

`LOOKS` has `violet`, `red`, `ice`, `ember`, `emerald`, `gold` and `silver`. Spread one into the options, or make your own:

```ts
glass.set({
  room: ['#0b1f5c', '#1746d1', '#18b6c9', '#9ff5e4', '#5a3df0', '#ffffff'], // six colours, from dark to light. The last one is for fine bright lines
  base: '#9fdcff',  // the colour of the glass itself
  tint: '#dff4ff',  // the light on its edges
});
```

`room` also takes a picture, stretched around the glass like a map of the world. Pictures of folded metal, silk or liquid work well. Use one that you have the rights to.

## Settings

Pass these to the constructor, to `glass.set({ … })` at any time, or as props in React. Lengths are parts of the shape, whose longer side is 1.

| Setting | Default | What it does |
| --- | --- | --- |
| `depth` | `0.154` | How thick the glass is |
| `bevel` | `0.019` | How round its edges are |
| `opacity` | `0.7` | How much one side covers, 0 to 1. The back shows through the front |
| `room`, `base`, `tint` | `LOOKS.violet` | The colours, see above |
| `amount` | `0.51` | How much of the tint |
| `spin` | `[64, 33, 0]` | Turns the room around the glass, in degrees. Other angles mirror other colours |
| `soft` | `2.4` | Blur of the room in the glass, in degrees. `0` is a clean mirror |
| `near` | `0` | How near the walls of the room are. More makes the colours change faster across a flat side |
| `light` | `1.05` | Brightness of the room |
| `rich` | `1` | Strength of its colours |
| `rim` | `1` | How much a side seen at a flat angle becomes a plain mirror |
| `glow` | `1.05` | The light that comes in from the edges |
| `reach` | `1` | How far that light comes in. It already fits the thickness of the strokes |
| `edge` | `1` | Two beams that light the edges on the lower right and the top |
| `contrast` | `1` | How much of the contrast curve |
| `turn` | `[-4, 37.5, 3.5]` | Where it stands at rest, in degrees |
| `sway`, `seconds` | `16`, `9` | How far it sways by itself, in degrees, and how long that takes |
| `lean` | `16` | How far it leans to the mouse, in degrees |
| `drag` | `true` | It can be turned by hand |
| `flow` | `1` | How fast the colours of the room move. Not for pictures |
| `fit` | `0.62` | Size of the shape, as a part of the shorter side of the canvas |

`maxRatio` (default 2) is the most device pixels per CSS pixel. It is for the constructor only. Lower it if a page has a very large glass.

## API

| | |
| --- | --- |
| `play({ speed })` | Let it sway |
| `stop()` | Hold still. It can still be turned by hand |
| `render(seconds)` | Draw one moment. For scroll or a slider |
| `set(options)`, `get()` | Change or read the settings and the shape. The same moment is drawn again |
| `reset()` | Back to where it stood before it was turned by hand |
| `resize()` | Fit the canvas again. It already happens by itself when the element changes size |
| `time`, `running`, `canvas` | The moment on screen, whether it is playing, and the canvas |
| `dispose()` | Free everything. The canvas cannot be used again after this |

Everything but `shape` can change on every frame.

**Tied to scroll:**

```ts
addEventListener('scroll', () => glass.set({ turn: [-4, 37.5 + scrollY / 8, 3.5] }), { passive: true });
```

## How it works

1. **The shape becomes a map of distances.** For every point the map says how far away the outline is. That is all a thick body with round edges needs, so there is no 3D model.
2. **A ray walks through the map** for every pixel: into the front, out of the back, and into the next part if there is one. Each surface covers 70%, so you see the back edges through the front.
3. **Every surface is a mirror** in the colour of the glass. What it mirrors is the room: folds of colour painted on a ball around it.
4. **Light from the edges.** The outline of the drawn glass is blurred. With `v` as the blurred value, the light is `v · min(1, 2 − 2v)`: strongest at the edge, nothing deep inside.
5. **Tint, contrast curve and two beams of light** finish it.

### How close is it?

The numbers in [`src/reference.ts`](src/reference.ts) were read from the After Effects preset and measured in a video of it. With the same picture as the room and in the same pose, the colours are 3.7% away from the video on average, and the outline is about 1% off. That picture is not part of this repository, so `LOOKS.violet` has other patches of colour than the video.

## Browsers

Needs WebGL 2 with half-float textures: Chrome and Edge 56, Firefox 51, Safari 15 or later. The constructor throws without it, so catch that and show something else. The React component does this for you.

Tested in Chromium. It has not been measured on a range of real phones yet.

## Good to know

- **Nothing to see?** Give the canvas, or the element around `Glass`, a height in CSS.
- **Screen readers** cannot read a canvas. Put `role="img"` and an `aria-label` on it.
- **Reduced motion.** The plain class plays when you tell it to. Check `prefers-reduced-motion` first and call `glass.render(0)` for a still moment.
- **Many at once.** Browsers allow about 16 WebGL canvases on a page. Call `dispose()` on those you no longer need.
- **Pictures from another domain** need CORS headers, or the browser refuses to read them.

## Work on it

```bash
npm install
npm test          # builds, then checks the numbers and the looks
npm run demo      # builds, then serves the demo on http://localhost:4321
```

`dist` is committed, so installing from GitHub needs no build step. Run `npm run build` before you commit a change in `src`.

## Credits

- The look comes from an After Effects tutorial and its preset. If you made it, open an issue, and your name goes here.
- The web version is by [Hussam Shannan](https://hussam-shannan.dev).
- The demo loads its font from Google Fonts.

The code is under the [MIT licence](LICENSE). See also [aura-glow-effect](https://github.com/hussamshannan/aura-glow-effect), flowing colour that follows the edges of any shape, [text-glow-effect](https://github.com/hussamshannan/text-glow-effect), a wave of light that writes your words, and [depth-map-transition](https://github.com/hussamshannan/depth-map-transition), page transitions that move through depth.

"use client";
import { createElement, forwardRef, useEffect, useRef, type CSSProperties } from 'react';
import { GlassShape, type Options } from './index.js';

export interface GlassProps extends Options {
  /** What it shows, for people who cannot see it. Leave it out for decoration. */
  label?: string;
  /** Set to false to hold still. */
  playing?: boolean;
  /** The moment to start with, in seconds. */
  from?: number;
  /** Give the element a size, here or in your CSS: the shape fits itself into it. */
  className?: string;
  style?: CSSProperties;
}

/** A shape made of thick coloured glass. The ref is the engine once the page has loaded, or null where WebGL2 is missing. */
export const Glass = forwardRef<GlassShape | null, GlassProps>(function Glass({ label, playing = true, from = 0, className, style, ...options }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const engine = useRef<GlassShape | null>(null);
  const latest = useRef({ options, ref, playing, from });
  latest.current = { options, ref, playing, from };
  const run = (to: GlassShape) => { if (latest.current.playing && !matchMedia('(prefers-reduced-motion: reduce)').matches) to.play(); else to.stop(); };

  useEffect(() => {
    const place = box.current!, canvas = document.createElement('canvas'); // a new one every time: a canvas cannot be used again after dispose()
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    place.replaceChildren(canvas);
    let glass: GlassShape;
    try { glass = new GlassShape(canvas, latest.current.options); } catch { const { shape } = latest.current.options; place.textContent = typeof shape === 'string' ? shape : shape && typeof shape === 'object' && 'text' in shape ? shape.text : ''; return; }
    const give = (to: GlassShape | null) => { engine.current = to; const { ref } = latest.current; if (typeof ref === 'function') ref(to); else if (ref) ref.current = to; };
    give(glass);
    glass.render(latest.current.from);
    run(glass);
    return () => { give(null); glass.dispose(); canvas.remove(); };
  }, []);
  useEffect(() => { if (engine.current) run(engine.current); }, [playing]);

  const { maxRatio, shape, room, ...rest } = options, plain = { ...rest, room: Array.isArray(room) ? room : room ? 'picture' : undefined };
  const simple = shape === undefined || typeof shape === 'string' || (typeof shape === 'object' && !('image' in shape));
  const form = simple ? JSON.stringify(shape) : shape; // a new object with the same words is the same shape
  const key = JSON.stringify(plain);
  const first = useRef<{ form: unknown; key: string }>({ form, key });
  useEffect(() => {
    const old = first.current;
    if (old.form === form && old.key === key) return;
    first.current = { form, key };
    engine.current?.set({ ...latest.current.options, ...(old.form === form ? { shape: undefined } : {}) });
  }, [form, key]);
  const seen = useRef(room);
  useEffect(() => { if (seen.current !== room) { seen.current = room; if (room && !Array.isArray(room)) engine.current?.set({ room }); } }, [room]);

  return createElement('div', { ref: box, className, style, ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }) });
});

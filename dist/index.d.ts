import { type Picture, type Shape } from './shape.js';
export { LOOKS, PROJECT } from './reference.js';
export type { DrawShape, ImageShape, PathShape, Picture, Shape, TextShape } from './shape.js';
export interface Settings {
    /** How thick the glass is, and how round its edges are. The longer side of the shape is 1. */
    depth: number;
    bevel: number;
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
    glow: number;
    reach: number;
    /** A light tint over everything, and how much of it. */
    tint: string;
    amount: number;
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
    sway: number;
    seconds: number;
    /** How far it leans to the mouse, in degrees. */
    lean: number;
    /** It can be turned by hand. */
    drag: boolean;
    /** How fast the colours of the room flow. Only for colours, not for a picture. */
    flow: number;
    /** Part of the canvas that the shape fills. */
    fit: number;
}
export interface Options extends Partial<Settings> {
    shape?: Shape; /** Most device pixels per CSS pixel. */
    maxRatio?: number;
}
/** The cross of the original, and four petals. */
export declare const CROSS: Shape;
export declare const PETALS: Shape;
export declare const DEFAULTS: Readonly<Settings>;
export declare class GlassShape {
    readonly canvas: HTMLCanvasElement;
    time: number;
    running: boolean;
    private settings;
    private shape;
    private maxRatio;
    private gl;
    private programs;
    private body;
    private map;
    private room;
    private curve;
    private parts;
    private painted;
    private loop;
    private before;
    private speed;
    private seen;
    private lost;
    private shown;
    private off;
    private sizes;
    private views;
    private paint;
    /** Turned by hand (`hand`), and leaning to the mouse. Both follow like a spring without a bounce. */
    private aim;
    private lean;
    private hand;
    private push;
    private held;
    constructor(canvas: HTMLCanvasElement, options?: Options);
    /** Let it sway. It rests while the canvas is out of sight. */
    play({ speed }?: {
        speed?: number;
    }): void;
    /** Hold still. It can still be turned by hand. */
    stop(): void;
    /** Draw one moment. */
    render(seconds?: number): void;
    get(): Settings & {
        shape: Shape;
    };
    /** Change settings or the shape. The same moment is drawn again. */
    set(options: Omit<Options, 'maxRatio'>): void;
    /** Back to where it stood before it was turned by hand. */
    reset(): void;
    resize(): void;
    /** Free everything. The canvas cannot be used again after this. */
    dispose(): void;
    private hands;
    private roll;
    private wake;
    private step;
    private assign;
    private fetchFont;
    private form;
    private build;
    private known;
    private rgb;
    /** The room is painted once, or again and again while its colours flow. */
    private furnish;
    private last;
    /** The matrix that turns the glass now. */
    private pose;
    private draw;
    private start;
    private smooth;
    private target;
    private pass;
}

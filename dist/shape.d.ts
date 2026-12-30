/** Everything that can become glass is drawn once, and turned into a map of distances to its outline. */
export type Picture = HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap;
/** Words. A web font is loaded before it is used. */
export interface TextShape {
    text: string; /** A CSS font family list. */
    font?: string;
    weight?: number;
    style?: 'normal' | 'italic'; /** Space between letters, in thousandths of the font size. */
    tracking?: number;
}
/** The `d` of an SVG path, and the box it was drawn in. */
export interface PathShape {
    path: string | readonly string[];
    box: readonly [x: number, y: number, width: number, height: number];
    rule?: CanvasFillRule;
}
/** A logo or icon. See-through pictures use what is not see-through, others use what is dark. */
export interface ImageShape {
    image: Picture; /** Use what is light instead. */
    invert?: boolean;
}
/** Draw it yourself, in any colour that is not see-through. */
export type DrawShape = (pen: CanvasRenderingContext2D, width: number, height: number) => void;
export type Shape = string | TextShape | PathShape | ImageShape | DrawShape;
/** The map is SPAN times as large as the shape, so there is air around it. */
export declare const SPAN = 1.16, SIZE = 512, FINE = 1024;
export declare function words(shape: Shape): Required<TextShape> | null;
export declare const css: (own: Required<TextShape>, size: number) => string;
export interface Body {
    map: Float32Array;
    width: number;
    height: number; /** Usual width of its strokes. */
    thick: number;
}
export declare function outline(shape: Shape): Body;

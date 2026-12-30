import { type CSSProperties } from 'react';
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
export declare const Glass: import("react").ForwardRefExoticComponent<GlassProps & import("react").RefAttributes<GlassShape | null>>;

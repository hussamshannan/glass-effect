/** Measured in the After Effects project. Lengths are parts of the shape, which is 536 px large there. */
export declare const PROJECT: {
    depth: number;
    bevel: number;
    light: number;
    opacity: number;
    base: readonly [176, 41, 255];
    /** The glow has a radius of 124 px. A plain blur with this sigma looks the same, measured in the video. */
    glow: number;
    /** Its strokes are this wide. Thinner shapes get a shorter glow. */
    thick: number;
    tint: readonly [229.4, 202, 255];
    amount: number;
    /** A 50 mm camera on a page 1080 px wide. */
    eye: number;
};
/** The curve of the preset, for each of 256 brightnesses. */
export declare const CURVE: readonly number[];
/** Ready looks: the colours that the glass mirrors, from dark to light, its own colour and its tint. */
export declare const LOOKS: {
    readonly violet: {
        readonly room: readonly ["#5a26e0", "#8a2be0", "#d040d0", "#ff7fd0", "#6f93ff", "#ffe6ff"];
        readonly base: "#b029ff";
        readonly tint: "#e5caff";
    };
    readonly red: {
        readonly room: readonly ["#6e0010", "#96000f", "#c8061c", "#ff2b2b", "#850024", "#ff9a8a"];
        readonly base: "#ff1c28";
        readonly tint: "#ff8f86";
        readonly glow: 0.85;
    };
    readonly ice: {
        readonly room: readonly ["#0b4bb0", "#1b7fd6", "#52b9f2", "#a8e4ff", "#5f8fe8", "#ffffff"];
        readonly base: "#8fd0ff";
        readonly tint: "#d5efff";
    };
    readonly ember: {
        readonly room: readonly ["#b01222", "#d8261d", "#f2551f", "#ffa23a", "#e03a5e", "#fff0d0"];
        readonly base: "#ff6a4d";
        readonly tint: "#ffd9c9";
    };
    readonly emerald: {
        readonly room: readonly ["#04785a", "#0a946a", "#16b77f", "#7deab8", "#0f8f9a", "#f0ffe8"];
        readonly base: "#8af5c6";
        readonly tint: "#d8ffe9";
    };
    readonly gold: {
        readonly room: readonly ["#8a4a08", "#b8731a", "#e2a127", "#ffd873", "#d08434", "#fffbe6"];
        readonly base: "#ffd27a";
        readonly tint: "#fff0cf";
    };
    readonly silver: {
        readonly room: readonly ["#3c424e", "#626a78", "#98a0ae", "#d6dbe4", "#7e8698", "#ffffff"];
        readonly base: "#ffffff";
        readonly tint: "#ffffff";
    };
};

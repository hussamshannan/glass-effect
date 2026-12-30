/** Measured in the After Effects project. Lengths are parts of the shape, which is 536 px large there. */
export const PROJECT = {
    depth: 0.154, bevel: 10 / 536, light: 1.03, opacity: 0.7, base: [176, 41, 255],
    /** The glow has a radius of 124 px. A plain blur with this sigma looks the same, measured in the video. */
    glow: 0.0894,
    /** Its strokes are this wide. Thinner shapes get a shorter glow. */
    thick: 0.27,
    tint: [229.4, 202, 255], amount: 0.51,
    /** A 50 mm camera on a page 1080 px wide. */
    eye: 1500 / 536,
};
/** The curve of the preset, for each of 256 brightnesses. */
export const CURVE = [0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 12, 12, 12, 13, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18, 18, 19, 19, 20, 21, 21, 22, 22, 23, 24, 24, 25, 26, 27, 27, 28, 29, 30, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 52, 53, 54, 55, 57, 58, 59, 61, 62, 63, 65, 66, 68, 69, 71, 72, 74, 75, 77, 79, 80, 82, 84, 85, 87, 89, 91, 93, 94, 96, 98, 100, 102, 104, 106, 107, 109, 111, 113, 115, 117, 119, 121, 123, 125, 127, 129, 131, 133, 135, 137, 139, 141, 143, 145, 147, 149, 151, 153, 155, 156, 158, 160, 162, 164, 166, 168, 169, 171, 173, 175, 176, 178, 180, 182, 183, 185, 186, 188, 190, 191, 193, 194, 195, 197, 198, 200, 201, 202, 204, 205, 206, 207, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 228, 229, 230, 231, 232, 232, 233, 234, 234, 235, 236, 237, 237, 238, 239, 239, 240, 240, 241, 242, 242, 243, 243, 244, 244, 245, 246, 246, 247, 247, 248, 248, 249, 249, 250, 250, 251, 251, 252, 252, 253, 253, 254, 254, 255, 255];
/** Ready looks: the colours that the glass mirrors, from dark to light, its own colour and its tint. */
export const LOOKS = {
    violet: { room: ['#5a26e0', '#8a2be0', '#d040d0', '#ff7fd0', '#6f93ff', '#ffe6ff'], base: '#b029ff', tint: '#e5caff' },
    red: { room: ['#6e0010', '#96000f', '#c8061c', '#ff2b2b', '#850024', '#ff9a8a'], base: '#ff1c28', tint: '#ff8f86', glow: 0.85 },
    ice: { room: ['#0b4bb0', '#1b7fd6', '#52b9f2', '#a8e4ff', '#5f8fe8', '#ffffff'], base: '#8fd0ff', tint: '#d5efff' },
    ember: { room: ['#b01222', '#d8261d', '#f2551f', '#ffa23a', '#e03a5e', '#fff0d0'], base: '#ff6a4d', tint: '#ffd9c9' },
    emerald: { room: ['#04785a', '#0a946a', '#16b77f', '#7deab8', '#0f8f9a', '#f0ffe8'], base: '#8af5c6', tint: '#d8ffe9' },
    gold: { room: ['#8a4a08', '#b8731a', '#e2a127', '#ffd873', '#d08434', '#fffbe6'], base: '#ffd27a', tint: '#fff0cf' },
    silver: { room: ['#3c424e', '#626a78', '#98a0ae', '#d6dbe4', '#7e8698', '#ffffff'], base: '#ffffff', tint: '#ffffff' },
};

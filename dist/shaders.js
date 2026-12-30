export const VERTEX = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 color;
`;
export const SHADERS = {
    /** The room around the glass: folds of colour on a sphere, so there is no seam. As a picture it is a world map of all directions. */
    room: `${HEAD}
uniform vec3 c0, c1, c2, c3, c4, c5; uniform float time;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1)), f.x), f.y), f.z); }
void main() {
  float a = (uv.x - .5) * 6.2831853, b = (uv.y - .5) * 3.14159265; vec3 d = vec3(cos(b) * sin(a), sin(b), cos(b) * cos(a)), t = vec3(0., time * .13, time * .07);
  vec3 q = vec3(noise(d * 2.2 + t), noise(d * 2.2 + 7.3 - t), noise(d * 2.2 + 13.1 + t.zxy)) - .5, r = d * 2.6 + q * 5.; r += (vec3(noise(r * 1.3 + 3.), noise(r * 1.3 + 9.), noise(r * 1.3 + 17.)) - .5) * 1.6;
  float x = clamp((noise(r) * .82 + noise(r * 2.1 + 4.) * .18 - .2) * 1.7, 0., 1.) * 4.;
  vec3 c = mix(c0, c1, smoothstep(0., 1., x)); c = mix(c, c2, smoothstep(1., 2., x)); c = mix(c, c3, smoothstep(2., 3., x)); c = mix(c, c4, smoothstep(3., 4., x));
  float line = 1. - abs(noise(r * 1.4 + 21.) * 2. - 1.); c = mix(c, c5, smoothstep(.9, 1., line) * .75); color = vec4(pow(c, vec3(2.2)), 1.);
}`,
    /** A picture as the room. Its left end melts into its right end, and at the poles, where all columns meet, it is one soft colour. */
    copy: `${HEAD} uniform sampler2D source;
vec3 at(float x) { x = fract(x); vec3 c = texture(source, vec2(x, uv.y)).rgb; return mix(c, texture(source, vec2(1. - x, uv.y)).rgb, smoothstep(.03, 0., min(x, 1. - x)) * .5); }
void main() { float w = min(.5, .012 / max(.001, sin(uv.y * 3.14159265)) - .012); vec3 sum = vec3(0.); for (int i = 0; i < 32; i++) sum += pow(at(uv.x + w * ((float(i) + .5) / 16. - 1.)), vec3(2.2)); color = vec4(sum / 32., 1.); }`,
    /** The body of glass. The shape is a map of distances to its outline, and a ray walks through it: into the front, and out of the back. */
    body: `${HEAD}
uniform sampler2D shape, room; uniform mat3 turn, spin; uniform vec2 area; uniform vec3 base, half3; uniform float eye, zoom, depth, bevel, light, clear, soft, span, near, fineness, rim, rich, calm;
float flat2(vec2 p) { vec2 q = clamp(p, -span * .5 + .004, span * .5 - .004); return texture(shape, vec2(.5) + q / span).r + length(p - q); }
vec2 parts(vec3 p) { return vec2(flat2(p.xy), abs(p.z) - depth * .5) + bevel; }
float map(vec3 p) { vec2 w = parts(p); return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - bevel; }
vec3 normal(vec3 p) {
  vec2 w = parts(p), e = vec2(.009, 0.), g = vec2(flat2(p.xy + e.xy) - flat2(p.xy - e.xy), flat2(p.xy + e.yx) - flat2(p.xy - e.yx)); g /= max(length(g), 1e-5);
  float z = sign(p.z); if (w.x <= 0. && w.y <= 0.) return w.x > w.y ? vec3(g, 0.) : vec3(0., 0., z);
  vec2 k = max(w, 0.); return normalize(vec3(g * k.x, z * k.y) + 1e-6);
}
/** A soft look at the room: a smooth curve through 16 points, made of 4 reads, so its pixels never show. */
vec3 look(vec2 at, float soft) {
  float l = floor(soft); vec2 size = vec2(textureSize(room, int(l))), q = at * size - .5, f = fract(q), g = 1. - f; q -= f;
  vec2 w0 = g * g * g / 6., w1 = (4. - 6. * f * f + 3. * f * f * f) / 6., w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, p = (q - .5 + w1 / a) / size, r = (q + 1.5 + w3 / b) / size;
  return (textureLod(room, p, soft).rgb * a.x + textureLod(room, vec2(r.x, p.y), soft).rgb * b.x) * a.y + (textureLod(room, vec2(p.x, r.y), soft).rgb * a.x + textureLod(room, r, soft).rgb * b.x) * b.y;
}
vec3 mirror(vec3 d, vec3 n, vec3 p) {
  float facing = dot(d, n); if (facing > 0.) { n = -n; facing = -facing; } vec3 r = spin * (turn * (reflect(d, n) + p * near)); r = normalize(r); // the walls of the room are near, so a flat side mirrors more than one spot
  vec2 at = vec2(.25 - atan(r.x, r.z) / 6.2831853, asin(clamp(r.y, -1., 1.)) / 3.14159265 + .5);
  vec3 c = look(at, min(7., soft + calm * (1. - abs(n.z)))); // round sides squeeze the room into stripes, so they see it softer
  c = max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, rich)); // the room is kept as light, so small bright spots stay bright when they are blurred
  float f = pow(1. + facing, 5.); return pow(c, vec3(1. / 2.2)) * mix(base, vec3(1.), f * rim) * light;
}
void main() {
  vec2 s = (uv - .5) * area / zoom; vec3 o = vec3(0., 0., eye) * turn, d = normalize(vec3(s, -eye)) * turn; color = vec4(0.); // times a rotation from the left is its inverse
  vec3 inv = 1. / d, a = (-half3 - o) * inv, b = (half3 - o) * inv, lo = min(a, b), hi = max(a, b); float t = max(max(lo.x, lo.y), lo.z), end = min(min(hi.x, hi.y), hi.z); if (t > end) return;
  float pixel = 1. / (zoom * eye * fineness), side = 1., best = 1e3, at = t, cover = 1.; int hits = 0;
  for (int i = 0; i < 110; i++) {
    vec3 p = o + d * t; float m = map(p) * side;
    if (hits == 0 && m / t < best) { best = m / t; at = t; }
    if (m < .0006) { vec3 c = mirror(d, normal(p), p); color += vec4(c, 1.) * clear * (1. - color.a); hits++; if (hits == 4) break; side = -side; t += .004; continue; }
    t += max(m, .0006); if (t > end) break;
  }
  if (hits == 0 && best < pixel) { vec3 p = o + d * at; color = vec4(mirror(d, normal(p), p), 1.) * clear * (2. - clear) * (1. - best / pixel); }
}`,
    blur: `${HEAD} uniform sampler2D source; uniform vec2 dir; uniform float sigma, gain;
void main() { float sum = 0., all = 0.; int n = int(ceil(sigma * 2.6)); for (int i = -n; i <= n; i++) { float w = exp(-.5 * float(i * i) / (sigma * sigma)); sum += min(1., texture(source, uv + dir * float(i)).a * gain) * w; all += w; } color = vec4(0., 0., 0., sum / all); }`,
    /** Glow, tint, curve and the light on the edges, in the order of the preset. */
    finish: `${HEAD} uniform sampler2D body, wide, near, curve; uniform vec3 tint; uniform float glow, amount, bend, edge, gain; uniform vec2 dot1, area;
void main() {
  vec4 c = texture(body, uv); if (c.a <= 0.) { color = vec4(0.); return; }
  float v = texture(wide, uv).a, cover = min(1., c.a * gain);
  float g = v * min(1., 2. - 2. * v) * glow; vec3 x = c.rgb / max(cover, 1e-3) + g; x = clamp(x, 0., 1.); vec2 e = dot1; 
  vec2 slope = vec2(texture(near, uv + vec2(e.x, 0.)).a - texture(near, uv - vec2(e.x, 0.)).a, texture(near, uv + vec2(0., e.y)).a - texture(near, uv - vec2(0., e.y)).a);
  x = mix(x, dot(x, vec3(.299, .587, .114)) * tint, amount); x = clamp(x, 0., 1.);
  vec3 y = vec3(texture(curve, vec2(x.r, .5) * .99609375 + .001953).r, texture(curve, vec2(x.g, .5) * .99609375 + .001953).r, texture(curve, vec2(x.b, .5) * .99609375 + .001953).r); x = mix(x, y, bend);
  // the two light sweeps: beams that stand still on the page and light the edges inside them which look their way
  vec2 at = (uv - .5) * area, one = vec2(.7268, -.6869), two = vec2(-.3622, .9321);
  float lit = .6 * max(0., -dot(slope, one)) * max(0., 1. - abs(at.y * one.x - at.x * one.y + .285) / .686) + .5 * max(0., -dot(slope, two)) * max(0., 1. - abs(at.y * two.x - at.x * two.y + .622) / .567);
  x += vec3(1., .98, .94) * lit * edge;
  x += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; // no steps in soft colours
  float a = c.a + (cover - c.a) * min(1., g * 1.5); color = vec4(clamp(x, 0., 1.) * cover, a);
}`,
};

// Hero canvas — flowing colour bands with magenta hot-spots and amber pulses.
// PRD §7.1.2 + §9.2 — simplex noise, magenta/navy band drift, amber sin-pulse,
// ~12-second cycle.

precision highp float;

uniform float u_time;
uniform vec2  u_resolution;
uniform vec2  u_mouse;       // [0,1]

varying vec2 v_uv;

// 2D simplex noise (Ashima Arts, MIT) — inlined to avoid include resolution.
vec3 mod289(vec3 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0/289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise2(vec2 v) {
  const vec4 C = vec4(0.211324865405187,
                      0.366025403784439,
                     -0.577350269189626,
                      0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
                       + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Brand palette
const vec3 NAVY        = vec3(0.043, 0.114, 0.431);
const vec3 MAGENTA     = vec3(0.831, 0.000, 0.416);
const vec3 MAGENTA_LT  = vec3(1.000, 0.176, 0.529);
const vec3 GOLD        = vec3(0.784, 0.588, 0.243);
const vec3 BG_DEEP     = vec3(0.020, 0.024, 0.102);

void main() {
  vec2 uv = v_uv;

  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  float t  = u_time * (6.2831853 / 12.0); // 2π / 12s — 12-second cycle
  vec2 drift = vec2(sin(t * 0.5), cos(t * 0.4)) * 0.4;

  float n1 = snoise2(p * 1.6 + drift);
  float n2 = snoise2(p * 3.2 - drift * 0.7) * 0.5;
  float n  = (n1 + n2) * 0.5;

  float band = smoothstep(0.05, 0.65, n);

  vec2 toMouse = uv - u_mouse;
  float mouseDist = length(toMouse);
  float mousePull = exp(-mouseDist * 6.0);

  vec2 hotCenter = vec2(0.5 + sin(t * 0.3) * 0.18, 0.5 + cos(t * 0.45) * 0.12);
  float hotDist  = distance(uv, hotCenter);
  float hotPulse = 0.5 + 0.5 * sin(u_time * 1.3);
  float hot      = exp(-hotDist * 4.5) * (0.45 + 0.55 * hotPulse);

  vec3 base = mix(BG_DEEP, NAVY, smoothstep(-0.4, 0.4, n));
  vec3 col  = mix(base, MAGENTA, band * 0.85);
  col       = mix(col, MAGENTA_LT, band * mousePull * 0.6);
  col      += GOLD * hot * 0.55;

  float vig = smoothstep(1.2, 0.35, length(uv - 0.5));
  col *= mix(0.55, 1.0, vig);

  // Tiny grain to break gradient banding on cheap displays.
  float grain = (snoise2(uv * u_resolution.xy * 0.5 + u_time * 13.7) - 0.5) * 0.025;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}

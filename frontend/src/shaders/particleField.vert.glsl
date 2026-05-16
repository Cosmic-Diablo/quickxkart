// Global particle-field vertex shader
// PRD §9.1 — slow sinusoidal drift + scroll-based z-drift, mouse parallax,
// per-particle size attribute, 90/10 navy/magenta colour split.

uniform float u_time;
uniform vec2  u_mouse;     // [-0.5, 0.5] (pre-normalized in JS)
uniform float u_scrollY;   // window.scrollY / window.innerHeight
uniform float u_pixelRatio;

attribute float a_size;
attribute vec3  a_color;

varying vec3  v_color;
varying float v_alpha;

// 3D simplex noise (Ashima Arts, MIT)
vec4 mod289_4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x)  { return mod289_4(((x * 34.0) + 1.0) * x); }
vec4 tInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise3(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g  = step(x0.yzx, x0.xyz);
  vec3 l  = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289_3(i);
  vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 xx = x_ * ns.x + ns.yyyy;
  vec4 yy = y_ * ns.x + ns.yyyy;
  vec4 h  = 1.0 - abs(xx) - abs(yy);
  vec4 b0 = vec4(xx.xy, yy.xy);
  vec4 b1 = vec4(xx.zw, yy.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = tInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  v_color = a_color;

  vec3 pos = position;

  // Slow sinusoidal drift — gives particles a "floating" feel.
  float t = u_time * 0.25;
  pos.x += sin(t + pos.y * 2.5) * 0.04;
  pos.y += cos(t + pos.x * 2.5) * 0.04;

  // Field-wide noise wave for depth variation.
  float n = snoise3(vec3(pos.xy * 0.6, t * 0.5));
  pos.z += n * 0.18;

  // Scroll-based z-drift — particles closer to camera as user scrolls.
  pos.z += u_scrollY * 0.25;

  // Mouse parallax — PRD: offset xy by (u_mouse - 0.5) * 30.0
  // (we pre-normalize in JS to [-0.5, 0.5], scale here for shader-space units).
  pos.xy += u_mouse * 0.06;

  // Slow rotation — 0.5 rotations/min Y, 0.2/min X (PRD §9.1).
  float angY = u_time * 0.0524;
  float angX = u_time * 0.0209;
  float cy = cos(angY); float sy = sin(angY);
  float cx = cos(angX); float sx = sin(angX);
  pos = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
  pos = vec3(pos.x, pos.y * cx - pos.z * sx, pos.y * sx + pos.z * cx);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);

  // Depth-fade — far particles dim, near ones bright.
  float depthFactor = clamp(1.0 - mv.z * 0.15, 0.2, 1.0);
  v_alpha = depthFactor;

  // Point size with perspective + DPR scaling.
  gl_PointSize = a_size * u_pixelRatio * (1.0 / -mv.z) * 60.0;
  gl_Position = projectionMatrix * mv;
}

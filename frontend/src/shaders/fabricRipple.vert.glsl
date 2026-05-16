// Fabric ripple vertex shader (Product Detail page)
// PRD §7.3.2 + §9.4 — exact math:
//   wave = sin(dist * 12.0 - u_time * 4.0) * exp(-dist * 3.0)
//   pos.z += wave * 0.08 * u_strength
// On idle u_strength = 0; on hover GSAP eases u_strength → 1.

uniform float u_time;
uniform vec2  u_mouse;        // [0,1] — mapped from pointer over image bounds
uniform float u_strength;     // 0.0 idle, 1.0 hover (animated)

varying vec2  v_uv;
varying float v_displacement;

void main() {
  v_uv = uv;

  vec3 pos = position;

  // Distance from mouse to current vertex in UV space.
  vec2 toMouse = uv - u_mouse;
  float dist = length(toMouse);

  // Cloth wave: sinusoidal ripple radiating from cursor, exponentially damped.
  float wave = sin(dist * 12.0 - u_time * 4.0) * exp(-dist * 3.0);
  pos.z += wave * 0.08 * u_strength;

  v_displacement = wave * u_strength;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}

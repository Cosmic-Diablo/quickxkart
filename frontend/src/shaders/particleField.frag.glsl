// Global particle-field fragment shader
// PRD §9.1 — circular point with soft radial alpha falloff.

precision highp float;

varying vec3  v_color;
varying float v_alpha;

void main() {
  // gl_PointCoord ∈ [0,1]² — distance from particle center.
  vec2 uv = gl_PointCoord - 0.5;
  float dist = length(uv);

  // Soft circular falloff — stronger inner glow.
  float alpha = smoothstep(0.5, 0.0, dist);
  alpha = pow(alpha, 1.6) * v_alpha;

  // Slight inner highlight for the magenta sparks (warmer center).
  vec3 color = v_color + vec3(0.15, 0.05, 0.08) * (1.0 - dist);

  gl_FragColor = vec4(color, alpha);

  // Discard fully transparent fragments — saves overdraw cost.
  if (alpha < 0.01) discard;
}

// Fabric ripple fragment shader — sample the product texture and add a
// subtle highlight along the wave crests so the cloth simulation reads.

precision highp float;

uniform sampler2D u_texture;

varying vec2  v_uv;
varying float v_displacement;

void main() {
  vec4 tex = texture2D(u_texture, v_uv);

  // Highlight where displacement is positive (wave crest), shadow where negative.
  float crest = max(v_displacement, 0.0);
  float trough = max(-v_displacement, 0.0);
  vec3 lit = tex.rgb + crest * 0.18 - trough * 0.12;

  gl_FragColor = vec4(lit, tex.a);
}

// Hero canvas — passthrough vertex shader for the orthographic full-screen plane.
// All animation lives in the fragment shader.

varying vec2 v_uv;

void main() {
  v_uv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

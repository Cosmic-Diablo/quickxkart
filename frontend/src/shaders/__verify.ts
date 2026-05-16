/**
 * Shader compile-time smoke check.
 * Imports each shader as a string. If `vite-plugin-glsl` fails to parse them,
 * the module-level imports throw at boot — which surfaces in the console
 * instantly. No runtime WebGL needed for this initial check.
 *
 * Real-device GPU compile happens once these are bound to a ShaderMaterial in
 * TASK 08 (3D scenes) — we'll see any genuinely-bad GLSL there.
 *
 * Kept out of the production bundle by being import-only; tree-shaken when
 * unreferenced. (Imported by App.tsx during dev for early breakage.)
 */
import particleVert from './particleField.vert.glsl';
import particleFrag from './particleField.frag.glsl';
import heroVert from './heroNoise.vert.glsl';
import heroFrag from './heroNoise.frag.glsl';
import rippleVert from './fabricRipple.vert.glsl';
import rippleFrag from './fabricRipple.frag.glsl';

export const shaderSources = {
  particleVert,
  particleFrag,
  heroVert,
  heroFrag,
  rippleVert,
  rippleFrag,
};

// Sanity check — non-empty strings.
for (const [name, src] of Object.entries(shaderSources)) {
  if (typeof src !== 'string' || src.trim().length === 0) {
    throw new Error(`Shader ${name} failed to load`);
  }
}

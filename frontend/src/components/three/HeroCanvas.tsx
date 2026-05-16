import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';
import { useMousePositionRef } from '@/hooks/useMousePosition';
import { PostProcessing } from './PostProcessing';
import vertSource from '@/shaders/heroNoise.vert.glsl';
import fragSource from '@/shaders/heroNoise.frag.glsl';

interface HeroCanvasProps {
  className?: string;
  /** Disable bloom (e.g. on low-end devices, mobile). */
  disablePostProcessing?: boolean;
}

/**
 * Static hero gradient used when 3D is disabled or reduced-motion. Mirrors the
 * heroNoise palette so the page hierarchy survives the swap.
 */
function HeroFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse at 60% 50%, rgba(212,0,106,0.45) 0%, rgba(11,29,110,0.85) 50%, #05061a 100%)',
      }}
    />
  );
}

function NoisePlane() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const mouseRef = useMousePositionRef();
  const { size } = useThree();

  const uniforms = useMemo(
    () => ({
      u_time:       { value: 0 } as THREE.IUniform<number>,
      u_resolution: { value: new THREE.Vector2(size.width, size.height) } as THREE.IUniform<THREE.Vector2>,
      u_mouse:      { value: new THREE.Vector2(0.5, 0.5) } as THREE.IUniform<THREE.Vector2>,
    }),
    // size only consumed for initial uniform; live updates handled in effect
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Keep u_resolution in sync with viewport — important for noise scaling.
  useEffect(() => {
    uniforms.u_resolution.value.set(size.width, size.height);
  }, [size.width, size.height, uniforms]);

  useFrame((_state, delta) => {
    if (!matRef.current) return;
    uniforms.u_time.value += delta;
    // Smoothed mouse — slight lerp to soften the spotlight tracking.
    const tx = mouseRef.current.normalizedX;
    const ty = 1 - mouseRef.current.normalizedY; // GL Y-up
    uniforms.u_mouse.value.x += (tx - uniforms.u_mouse.value.x) * 0.06;
    uniforms.u_mouse.value.y += (ty - uniforms.u_mouse.value.y) * 0.06;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertSource}
        fragmentShader={fragSource}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/**
 * Hero WebGL canvas — full-bleed flowing colour bands behind the glass content
 * panel on the home hero (PRD §7.1.2 + §9.2). Orthographic camera makes the
 * 2x2 plane fill the viewport regardless of aspect ratio.
 */
export function HeroCanvas({
  className,
  disablePostProcessing,
}: HeroCanvasProps = {}) {
  const reduceMotion = prefersReducedMotion();

  if (!env.VITE_ENABLE_3D || reduceMotion) {
    return <HeroFallback className={className} />;
  }

  return (
    <div
      aria-hidden
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
      }}
    >
      <Canvas
        orthographic
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        frameloop="always"
        camera={{ position: [0, 0, 1], left: -1, right: 1, top: 1, bottom: -1, near: 0, far: 1 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <NoisePlane />
        {!disablePostProcessing && (
          <PostProcessing
            bloomIntensity={0.45}
            bloomThreshold={0.7}
            bloomSmoothing={0.85}
            vignetteOffset={0.25}
            vignetteDarkness={0.85}
          />
        )}
      </Canvas>
    </div>
  );
}

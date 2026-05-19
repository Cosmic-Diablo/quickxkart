import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';
import { useMousePositionRef } from '@/hooks/useMousePosition';
import { useWindowSize } from '@/hooks/useWindowSize';
import vertSource from '@/shaders/particleField.vert.glsl';
import fragSource from '@/shaders/particleField.frag.glsl';

interface ParticleFieldProps {
  /** Override desktop count. Halves automatically on mobile. */
  count?: number;
  /** Optional className for the host wrapper. */
  className?: string;
  /** Density of magenta sparks (0..1). Default 0.10 — PRD §9.1. */
  magentaShare?: number;
  /** Probability of a gold flicker particle (0..1). Default 0.015. */
  goldShare?: number;
}

const NAVY = new THREE.Color('#1a2d8e');
const MAGENTA = new THREE.Color('#ff2d87');
const GOLD = new THREE.Color('#e8b84b');

/**
 * Build BufferAttribute arrays for the particle field once per (count, palette).
 * Runs in JS — heavy, so memoised via useMemo at call site.
 */
function buildParticleAttributes(
  count: number,
  magentaShare: number,
  goldShare: number
): { positions: Float32Array; sizes: Float32Array; colors: Float32Array } {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    // Volume distribution — slight bias toward camera plane.
    positions[i * 3 + 0] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

    sizes[i] = 1 + Math.random() * 2;

    const r = Math.random();
    if (r < goldShare) {
      c.copy(GOLD);
      sizes[i] = (sizes[i] ?? 1) * 1.4;
    } else if (r < goldShare + magentaShare) {
      c.copy(MAGENTA);
      sizes[i] = (sizes[i] ?? 1) * 1.2;
    } else {
      c.copy(NAVY);
    }
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  return { positions, sizes, colors };
}

interface ParticlesProps {
  count: number;
  magentaShare: number;
  goldShare: number;
  reduceMotion: boolean;
}

function Particles({ count, magentaShare, goldShare, reduceMotion }: ParticlesProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const mouseRef = useMousePositionRef();
  const { gl } = useThree();

  const { positions, sizes, colors } = useMemo(
    () => buildParticleAttributes(count, magentaShare, goldShare),
    [count, magentaShare, goldShare]
  );

  const uniforms = useMemo(
    () => ({
      u_time:       { value: 0 } as THREE.IUniform<number>,
      u_mouse:      { value: new THREE.Vector2(0, 0) } as THREE.IUniform<THREE.Vector2>,
      u_scrollY:    { value: 0 } as THREE.IUniform<number>,
      u_pixelRatio: { value: Math.min(gl.getPixelRatio(), 2) } as THREE.IUniform<number>,
    }),
    [gl]
  );

  // Update u_pixelRatio if DPR changes (e.g. monitor swap).
  useEffect(() => {
    uniforms.u_pixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  }, [gl, uniforms]);

  useFrame((_state, delta) => {
    if (reduceMotion) return;
    if (!matRef.current) return;
    uniforms.u_time.value += delta;
    // mouseRef is normalized [0,1] — shader expects [-0.5, 0.5].
    uniforms.u_mouse.value.set(
      mouseRef.current.normalizedX - 0.5,
      -(mouseRef.current.normalizedY - 0.5)
    );
    if (typeof window !== 'undefined') {
      uniforms.u_scrollY.value = window.scrollY / Math.max(window.innerHeight, 1);
    }
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-a_size"
          args={[sizes, 1]}
        />
        <bufferAttribute
          attach="attributes-a_color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertSource}
        fragmentShader={fragSource}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Static gradient fallback shown when 3D is disabled or reduced-motion.
 * Uses the same hero radial gradient so the page never feels "empty".
 */
function StaticFallback({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={className}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        background:
          'radial-gradient(ellipse at 60% 50%, rgba(212,0,106,0.22) 0%, rgba(11,29,110,0.55) 55%, #05061a 100%)',
        pointerEvents: 'none',
      }}
    />
  );
}

/**
 * Global particle field — sits behind the page at z-index: -1.
 * 8000 particles desktop, 3000 mobile (PRD §9.1).
 *
 * Disables itself when:
 *   - VITE_ENABLE_3D=false
 *   - prefers-reduced-motion: reduce
 *   - Document has data-disable-3d="true" (per-route opt-out)
 */
export function ParticleField({
  count,
  className,
  // "Velvet Cosmos" direction (Phase 2 audit): density and magenta share were
  // overpowering product cards. Magenta dropped from 0.10 → 0.05; gold from
  // 0.015 → 0.01. Density reduced ~40% (3000 → 1800 desktop, 1200 → 700 mobile).
  magentaShare = 0.05,
  goldShare = 0.01,
}: ParticleFieldProps = {}) {
  const { isMobile } = useWindowSize();
  const reduceMotion = prefersReducedMotion();

  if (!env.VITE_ENABLE_3D) return <StaticFallback className={className} />;
  if (reduceMotion) return <StaticFallback className={className} />;

  const desktopCount = count ?? 1800;
  const mobileCount = Math.round((count ?? 1800) * 0.4); // ~720 on mobile
  const finalCount = isMobile ? mobileCount : desktopCount;

  return (
    <div
      aria-hidden
      className={className}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        // Velvet Cosmos: dim the entire layer so foreground content reads first.
        // The bottom of the page also receives a vignette via globals.css so
        // glass-card surfaces sit on a consistent dark base.
        opacity: 0.55,
      }}
    >
      <Canvas
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 1.5]}
        frameloop="always"
        camera={{ position: [0, 0, 5], fov: 55, near: 0.1, far: 100 }}
        style={{ background: 'transparent' }}
      >
        <Particles
          count={finalCount}
          magentaShare={magentaShare}
          goldShare={goldShare}
          reduceMotion={reduceMotion}
        />
      </Canvas>
    </div>
  );
}

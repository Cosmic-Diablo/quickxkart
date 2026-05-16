import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from '@/lib/gsap';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';
import vertSource from '@/shaders/fabricRipple.vert.glsl';
import fragSource from '@/shaders/fabricRipple.frag.glsl';

interface FabricRippleProps {
  /** Product image URL (Cloudinary). Loaded into a Three.js texture. */
  imageUrl: string;
  /** Aspect ratio to render — defaults to 3/4 (PRD §7.2.3 product card spec). */
  aspect?: number;
  className?: string;
  /** Auto-animate the ripple cursor (used on mobile / touch). */
  autoSimulate?: boolean;
  /** Optional alt for the static fallback image. */
  alt?: string;
}

interface RipplePlaneProps {
  imageUrl: string;
  mouseRef: React.MutableRefObject<{ x: number; y: number; strength: number }>;
}

function RipplePlane({ imageUrl, mouseRef }: RipplePlaneProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const texture = useTexture(imageUrl);
  if (texture && 'colorSpace' in texture) {
    (texture as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
    (texture as THREE.Texture).anisotropy = 4;
  }

  const uniforms = useMemo(
    () => ({
      u_time:     { value: 0 } as THREE.IUniform<number>,
      u_mouse:    { value: new THREE.Vector2(0.5, 0.5) } as THREE.IUniform<THREE.Vector2>,
      u_strength: { value: 0 } as THREE.IUniform<number>,
      u_texture:  { value: texture } as THREE.IUniform<THREE.Texture>,
    }),
    [texture]
  );

  useFrame((_state, delta) => {
    if (!matRef.current) return;
    uniforms.u_time.value += delta;
    // Smoothly chase the target mouse position so the wave centre eases.
    const m = mouseRef.current;
    uniforms.u_mouse.value.x += (m.x - uniforms.u_mouse.value.x) * 0.18;
    uniforms.u_mouse.value.y += (m.y - uniforms.u_mouse.value.y) * 0.18;
    uniforms.u_strength.value = m.strength;
  });

  return (
    <mesh frustumCulled={false}>
      {/* High subdivision — the ripple is a vertex displacement, so we need
          enough vertices to resolve the wave smoothly (PRD §7.3.2). */}
      <planeGeometry args={[2, 2, 96, 96]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertSource}
        fragmentShader={fragSource}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}

/**
 * Fabric-ripple shader plane overlaid on a product image (PRD §7.3.2 + §9.4).
 *
 * Behaviour:
 *   - Pointer over container → GSAP eases u_strength → 1, ripple radiates
 *     from cursor in UV space.
 *   - Pointer leave → eases back to 0 (cloth settles).
 *   - On touch / autoSimulate → cursor traces a slow circle so mobile users
 *     still see the cloth simulate.
 */
export function FabricRipple({
  imageUrl,
  aspect = 3 / 4,
  className,
  autoSimulate,
  alt,
}: FabricRippleProps) {
  const reduceMotion = prefersReducedMotion();

  // Static fallback: just render the image. Same aspect, no canvas cost.
  const fallback = (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: `${1 / aspect}`,
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <img
        src={imageUrl}
        alt={alt ?? ''}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    </div>
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  // Mouse target in UV space (0..1) + animated strength.
  const mouseRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const strengthAnim = useRef<gsap.core.Tween | null>(null);
  const [isHover, setIsHover] = useState(false);

  // Pointer-over → ease strength to 1, leave → back to 0. Touch devices keep
  // strength at 1 (no pointer events to drive enter/leave).
  useEffect(() => {
    if (!env.VITE_ENABLE_3D || reduceMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const easeTo = (target: number, duration = 0.6) => {
      strengthAnim.current?.kill();
      strengthAnim.current = gsap.to(mouseRef.current, {
        strength: target,
        duration,
        ease: 'power2.out',
      });
    };

    if (autoSimulate) {
      easeTo(1, 0.4);
      return () => {
        strengthAnim.current?.kill();
      };
    }

    const onEnter = () => {
      setIsHover(true);
      easeTo(1);
    };
    const onLeave = () => {
      setIsHover(false);
      easeTo(0, 0.8);
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height; // flip for GL UV
      mouseRef.current.x = THREE.MathUtils.clamp(x, 0, 1);
      mouseRef.current.y = THREE.MathUtils.clamp(y, 0, 1);
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointermove', onMove);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointermove', onMove);
      strengthAnim.current?.kill();
    };
  }, [autoSimulate, reduceMotion]);

  // Auto-simulate cursor: traces slow circle so the cloth still moves on touch.
  useEffect(() => {
    if (!autoSimulate) return;
    if (!env.VITE_ENABLE_3D || reduceMotion) return;
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const t = (performance.now() - start) * 0.001;
      mouseRef.current.x = 0.5 + Math.cos(t * 0.6) * 0.25;
      mouseRef.current.y = 0.5 + Math.sin(t * 0.5) * 0.25;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSimulate, reduceMotion]);

  if (!env.VITE_ENABLE_3D || reduceMotion) return fallback;

  return (
    <div
      ref={containerRef}
      className={className}
      data-cursor="view"
      data-ripple-active={isHover ? 'true' : 'false'}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: `${1 / aspect}`,
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        cursor: 'none',
      }}
    >
      <Canvas
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        frameloop="always"
        orthographic
        camera={{ position: [0, 0, 1], left: -1, right: 1, top: 1, bottom: -1, near: 0, far: 2 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <RipplePlane imageUrl={imageUrl} mouseRef={mouseRef} />
      </Canvas>
    </div>
  );
}

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';

interface CartPortalProps {
  /** Cart item count — when increases, triggers a bounce. */
  count?: number;
  /** Pixel size of the canvas (square). PRD §8.1: 48x48. */
  size?: number;
  /** Optional className for the host wrapper. */
  className?: string;
  /** Hover handler proxied from the parent (e.g. open drawer on hover). */
  onPointerEnter?: () => void;
  onClick?: () => void;
}

export interface CartPortalHandle {
  /** Imperatively trigger the bounce / particle burst. */
  pulse: () => void;
}

interface InnerProps {
  count: number;
  reduceMotion: boolean;
  /** Bumped each time the parent wants a manual pulse. */
  pulseSignal: number;
}

/**
 * The cart icon mesh: a torus (handle) + box (body) + 2 spheres (wheels), in
 * brand magenta with a magenta point light. On `pulseSignal` change it bounces
 * (squash + scale up) and emits a brief sprite burst.
 */
function CartMesh({ count: _count, reduceMotion, pulseSignal }: InnerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const burstRef = useRef<THREE.Points>(null);
  const burstStartRef = useRef<number | null>(null);
  const pulseStartRef = useRef<number | null>(null);
  const pulseValueRef = useRef(0);

  // Burst geometry — fixed 24 sprites kept zeroed when idle.
  const burstGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(24 * 3);
    const velocities = new Float32Array(24 * 3);
    const colors = new Float32Array(24 * 3);
    const c = new THREE.Color();
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const r = 0.4 + Math.random() * 0.4;
      velocities[i * 3 + 0] = Math.cos(a) * r;
      velocities[i * 3 + 1] = Math.sin(a) * r + 0.3;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      c.setHSL(Math.random() < 0.5 ? 0.93 : 0.62, 0.85, 0.65);
      colors[i * 3 + 0] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  // Burst material — additive blend, soft point sprite.
  const burstMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.12,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        opacity: 0,
      }),
    []
  );

  // Trigger the bounce + burst whenever pulseSignal changes (after first mount).
  const lastPulseRef = useRef(pulseSignal);
  useEffect(() => {
    if (pulseSignal === lastPulseRef.current) return;
    lastPulseRef.current = pulseSignal;
    if (reduceMotion) return;
    pulseStartRef.current = performance.now();
    burstStartRef.current = performance.now();
  }, [pulseSignal, reduceMotion]);

  useFrame((state: RootState) => {
    const g = groupRef.current;
    if (!g) return;

    if (!reduceMotion) {
      // Idle gentle Y-rotation + tiny float.
      g.rotation.y = state.clock.elapsedTime * 0.45;
      g.position.y = Math.sin(state.clock.elapsedTime * 1.6) * 0.04;
    }

    // Bounce — 600ms back-out feel, then settle.
    const ps = pulseStartRef.current;
    if (ps !== null && !reduceMotion) {
      const t = (performance.now() - ps) / 600;
      if (t >= 1) {
        pulseStartRef.current = null;
        pulseValueRef.current = 0;
      } else {
        // Squash-and-stretch: scale spike, with overshoot.
        const k = Math.sin(t * Math.PI);
        pulseValueRef.current = k;
      }
    }
    const s = 1 + pulseValueRef.current * 0.35;
    g.scale.setScalar(s);

    // Burst — advance positions, fade alpha over 700ms.
    const bs = burstStartRef.current;
    const burst = burstRef.current;
    if (burst) {
      if (bs !== null) {
        const t = (performance.now() - bs) / 700;
        if (t >= 1) {
          burstStartRef.current = null;
          burstMat.opacity = 0;
          // Reset positions to origin
          const pos = burstGeom.attributes.position as THREE.BufferAttribute;
          (pos.array as Float32Array).fill(0);
          pos.needsUpdate = true;
        } else {
          const pos = burstGeom.attributes.position as THREE.BufferAttribute;
          const vel = burstGeom.attributes.velocity as THREE.BufferAttribute;
          const arr = pos.array as Float32Array;
          const varr = vel.array as Float32Array;
          for (let i = 0; i < 24; i += 1) {
            const vx = varr[i * 3 + 0] ?? 0;
            const vy = varr[i * 3 + 1] ?? 0;
            const vz = varr[i * 3 + 2] ?? 0;
            arr[i * 3 + 0] = vx * t * 1.2;
            arr[i * 3 + 1] = vy * t * 1.2 - 0.4 * t * t; // gravity
            arr[i * 3 + 2] = vz * t * 1.2;
          }
          pos.needsUpdate = true;
          burstMat.opacity = 1 - t;
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Cart body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.0, 0.55, 0.6]} />
        <meshStandardMaterial
          color="#D4006A"
          metalness={0.6}
          roughness={0.25}
          emissive="#D4006A"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Cart handle (torus arc) */}
      <mesh position={[-0.45, 0.55, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <torusGeometry args={[0.32, 0.06, 12, 24, Math.PI]} />
        <meshStandardMaterial color="#FFFFFF" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Wheels */}
      <mesh position={[-0.3, -0.4, 0.22]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#0B1D6E" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, -0.4, 0.22]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#0B1D6E" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[-0.3, -0.4, -0.22]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#0B1D6E" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, -0.4, -0.22]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#0B1D6E" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* Particle burst — fixed buffer, opacity-faded after each pulse. */}
      <points ref={burstRef} geometry={burstGeom} material={burstMat} />
    </group>
  );
}

/**
 * Static SVG cart fallback used when 3D is disabled or reduced-motion.
 * Mirrors the geometry above so swapping doesn't shift the navbar layout.
 */
function StaticCartFallback({ size, count }: { size: number; count: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <svg
        width={size * 0.66}
        height={size * 0.66}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="17" cy="20" r="1.4" />
        <path d="M3 4h2l2.5 11h11l2-8H6" />
      </svg>
      {count > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            minWidth: 16,
            height: 16,
            padding: '0 4px',
            borderRadius: 9999,
            background: 'var(--color-brand-magenta)',
            color: '#fff',
            fontSize: 10,
            lineHeight: '16px',
            textAlign: 'center',
            fontFamily: 'var(--font-label)',
          }}
        >
          {count}
        </span>
      )}
    </span>
  );
}

/**
 * 3D navbar cart icon (PRD §8.1, §9.x). When `count` increases, the cart
 * bounces and emits a small particle burst. Uses `frameloop="demand"` —
 * we manually advance via `invalidate()` while a pulse / bounce is active.
 *
 * Imperatively triggerable via ref:
 *
 *   const cartRef = useRef<CartPortalHandle>(null);
 *   cartRef.current?.pulse();
 */
export const CartPortal = forwardRef<CartPortalHandle, CartPortalProps>(
  function CartPortal(
    { count = 0, size = 48, className, onPointerEnter, onClick },
    ref
  ) {
    const reduceMotion = prefersReducedMotion();
    const [pulseSignal, setPulseSignal] = useState(0);
    const lastCountRef = useRef(count);
    const invalidateRef = useRef<((frames?: number) => void) | null>(null);
    const animatingRef = useRef(false);

    // External pulse() handle (e.g. add-to-cart fires this).
    useImperativeHandle(
      ref,
      () => ({
        pulse: () => setPulseSignal((s) => s + 1),
      }),
      []
    );

    // Auto-pulse when the count increases.
    useEffect(() => {
      if (count > lastCountRef.current) setPulseSignal((s) => s + 1);
      lastCountRef.current = count;
    }, [count]);

    // While a pulse is active, drive the demand loop for ~800ms.
    useEffect(() => {
      if (pulseSignal === 0) return;
      if (reduceMotion) return;
      animatingRef.current = true;
      const start = performance.now();
      let raf = 0;
      const tick = () => {
        invalidateRef.current?.();
        if (performance.now() - start < 800) {
          raf = requestAnimationFrame(tick);
        } else {
          animatingRef.current = false;
        }
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [pulseSignal, reduceMotion]);

    if (!env.VITE_ENABLE_3D || reduceMotion) {
      return (
        <button
          type="button"
          className={className}
          aria-label={`Cart with ${count} items`}
          onClick={onClick}
          onPointerEnter={onPointerEnter}
          style={{ width: size, height: size, color: 'var(--color-text-primary)' }}
        >
          <StaticCartFallback size={size} count={count} />
        </button>
      );
    }

    return (
      <button
        type="button"
        className={className}
        aria-label={`Cart with ${count} items`}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        style={{
          width: size,
          height: size,
          position: 'relative',
          color: 'var(--color-text-primary)',
        }}
      >
        <Canvas
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          dpr={[1, 2]}
          frameloop="demand"
          camera={{ position: [0, 0.4, 2.4], fov: 38 }}
          onCreated={(state) => {
            invalidateRef.current = state.invalidate;
          }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 3, 4]} intensity={0.9} color="#FFFFFF" />
          <pointLight position={[-2, -1, 2]} intensity={0.5} color="#D4006A" />
          <CartMesh count={count} reduceMotion={reduceMotion} pulseSignal={pulseSignal} />
        </Canvas>

        {count > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              minWidth: 16,
              height: 16,
              padding: '0 4px',
              borderRadius: 9999,
              background: 'var(--color-brand-magenta)',
              color: '#fff',
              fontSize: 10,
              lineHeight: '16px',
              textAlign: 'center',
              fontFamily: 'var(--font-label)',
              pointerEvents: 'none',
              boxShadow: '0 0 12px rgba(212,0,106,0.6)',
            }}
          >
            {count}
          </span>
        )}
      </button>
    );
  }
);

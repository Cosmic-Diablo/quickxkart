import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, useTexture } from '@react-three/drei';
import { useSpring, animated, type SpringValue } from '@react-spring/three';
import * as THREE from 'three';
import { env } from '@/env';
import { prefersReducedMotion } from '@/lib/lenis';
import { PostProcessing } from './PostProcessing';

interface CategoryOrbItem {
  id: number | string;
  name: string;
  slug: string;
  imageUrl: string | null;
  /** Position in the orb scene — defaults to a circular arrangement. */
  position?: [number, number, number];
}

interface CategoryOrbsProps {
  categories: CategoryOrbItem[];
  /** Called instead of router.navigate — keeps the component routing-agnostic. */
  onSelect?: (slug: string) => void;
  className?: string;
  /** Optional fixed canvas height. PRD §7.1.5: 600px desktop. */
  height?: number;
}

interface SingleOrbProps {
  item: CategoryOrbItem;
  position: [number, number, number];
  phase: number;
  onSelect?: (slug: string) => void;
  reduceMotion: boolean;
}

const FALLBACK_COLOR = '#1a2d8e';

const AnimatedMesh = animated('mesh');
const AnimatedPointLight = animated('pointLight');

function CategorySphere({
  item,
  position,
  phase,
  onSelect,
  reduceMotion,
}: SingleOrbProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // useTexture handles Suspense fallback. If imageUrl is null, fall back to a
  // procedural gradient texture so the orb still renders.
  const texture = useTexture(item.imageUrl ?? '/og-image.jpg');
  // Cloudinary delivery — encourage CDN cache + colorspace tagging.
  if (texture && 'colorSpace' in texture) {
    (texture as THREE.Texture).colorSpace = THREE.SRGBColorSpace;
    (texture as THREE.Texture).anisotropy = 4;
  }

  const { scale, lightIntensity } = useSpring({
    scale: hovered ? 1.22 : 1,
    lightIntensity: hovered ? 3 : 1,
    config: { mass: 1, tension: 220, friction: 22 },
  }) as { scale: SpringValue<number>; lightIntensity: SpringValue<number> };

  useFrame((state) => {
    if (reduceMotion) return;
    const m = meshRef.current;
    if (!m) return;
    // Float — sin-wave on Y with unique phase per orb.
    m.position.y = position[1] + Math.sin(state.clock.elapsedTime + phase) * 0.15;
    // Slow Y rotation.
    m.rotation.y += 0.003;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect?.(item.slug);
  };

  return (
    <group position={position}>
      <AnimatedMesh
        ref={meshRef}
        scale={scale}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          if (typeof document !== 'undefined') document.body.style.cursor = '';
        }}
        onClick={handleClick}
      >
        <sphereGeometry args={[1.2, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          color={item.imageUrl ? '#ffffff' : FALLBACK_COLOR}
          roughness={0.32}
          metalness={0.65}
          envMapIntensity={1.25}
          emissive={hovered ? '#D4006A' : '#000000'}
          emissiveIntensity={hovered ? 0.18 : 0}
        />
      </AnimatedMesh>

      <AnimatedPointLight
        position={[0, 0, 1.6]}
        color="#D4006A"
        intensity={lightIntensity}
        distance={5}
        decay={2}
      />

      <Html
        center
        position={[0, -1.8, 0]}
        distanceFactor={8}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        <span
          className="text-label-mono whitespace-nowrap text-white"
          style={{
            textShadow: '0 2px 12px rgba(5, 6, 26, 0.95), 0 0 8px rgba(212, 0, 106, 0.4)',
          }}
        >
          {item.name}
        </span>
      </Html>
    </group>
  );
}

/**
 * Build default ring positions if caller doesn't supply them.
 * Six orbs sit on a 4.2-radius ring at z=0, alternating Y by ±0.4 for depth.
 */
function defaultRingPositions(count: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  const radius = Math.max(2.6, 1.1 * count * 0.55);
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    out.push([
      Math.cos(angle) * radius,
      (i % 2 === 0 ? 0.35 : -0.35),
      Math.sin(angle) * radius * 0.55,
    ]);
  }
  return out;
}

function StaticCategoryGrid({
  categories,
  onSelect,
  height,
  className,
}: CategoryOrbsProps) {
  return (
    <div
      className={className}
      style={{
        minHeight: height ?? 360,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 'var(--grid-gap, 24px)',
        padding: '24px 0',
      }}
    >
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect?.(c.slug)}
          className="glass-card flex aspect-square items-center justify-center text-center text-white transition-transform hover:scale-[1.03]"
        >
          {c.imageUrl ? (
            <img
              src={c.imageUrl}
              alt={c.name}
              loading="lazy"
              className="h-full w-full rounded-[inherit] object-cover opacity-80"
            />
          ) : (
            <span className="text-label-mono">{c.name}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/**
 * Category showcase scene — N orbs with sunset HDR env + bloom (PRD §7.1.5, §9.3).
 * Lazy-loadable: parent should wrap in `<Suspense>` for HDR + textures.
 */
export function CategoryOrbs({
  categories,
  onSelect,
  className,
  height = 600,
}: CategoryOrbsProps) {
  const reduceMotion = prefersReducedMotion();
  const positions = useMemo(
    () => defaultRingPositions(categories.length),
    [categories.length]
  );

  // Hard fallback paths.
  if (!env.VITE_ENABLE_3D || reduceMotion) {
    return (
      <StaticCategoryGrid
        categories={categories}
        onSelect={onSelect}
        height={height}
        className={className}
      />
    );
  }

  return (
    <div
      className={className}
      style={{ width: '100%', height, position: 'relative' }}
    >
      <Canvas
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 7.5], fov: 45 }}
        frameloop="always"
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} color="#FBBF24" />
        <pointLight position={[-5, 3, -2]} intensity={0.4} color="#D4006A" />
        <pointLight position={[5, -3, 2]} intensity={0.3} color="#0B1D6E" />

        <Suspense fallback={null}>
          <Environment preset="sunset" />
          {categories.map((c, i) => (
            <CategorySphere
              key={c.id}
              item={c}
              position={c.position ?? positions[i] ?? [0, 0, 0]}
              phase={i * 0.7}
              onSelect={onSelect}
              reduceMotion={reduceMotion}
            />
          ))}
        </Suspense>

        <PostProcessing
          bloomIntensity={0.5}
          bloomThreshold={0.65}
          bloomSmoothing={0.9}
          enableVignette={false}
        />
      </Canvas>
    </div>
  );
}

/**
 * Standalone single-orb export — used in places that want one orb (e.g. empty
 * states or product detail micro-scenes).
 */
export function CategoryOrb({
  category,
  onSelect,
  className,
  height = 320,
}: {
  category: CategoryOrbItem;
  onSelect?: (slug: string) => void;
  className?: string;
  height?: number;
}) {
  return (
    <CategoryOrbs
      categories={[category]}
      onSelect={onSelect}
      className={className}
      height={height}
    />
  );
}

import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { BlendFunction, KernelSize } from 'postprocessing';

interface PostProcessingProps {
  bloomIntensity?: number;
  bloomThreshold?: number;
  bloomSmoothing?: number;
  vignetteOffset?: number;
  vignetteDarkness?: number;
  enableVignette?: boolean;
  enableBloom?: boolean;
}

/**
 * Bloom + Vignette wrapper used by HeroCanvas + CategoryOrb scenes (PRD §9.2).
 *
 * Bloom emphasises emissive highlights (magenta hot-spots, gold pulses) while
 * Vignette darkens the page edges so glass content panels read as the focal
 * point. EffectComposer must sit inside a `<Canvas>` — never at the page level.
 */
export function PostProcessing({
  bloomIntensity = 0.4,
  bloomThreshold = 0.8,
  bloomSmoothing = 0.9,
  vignetteOffset = 0.3,
  vignetteDarkness = 0.8,
  enableVignette = true,
  enableBloom = true,
}: PostProcessingProps) {
  return (
    <EffectComposer multisampling={0}>
      {enableBloom ? (
        <Bloom
          intensity={bloomIntensity}
          luminanceThreshold={bloomThreshold}
          luminanceSmoothing={bloomSmoothing}
          mipmapBlur
          kernelSize={KernelSize.LARGE}
        />
      ) : (
        <></>
      )}
      {enableVignette ? (
        <Vignette
          eskil={false}
          offset={vignetteOffset}
          darkness={vignetteDarkness}
          blendFunction={BlendFunction.NORMAL}
        />
      ) : (
        <></>
      )}
    </EffectComposer>
  );
}

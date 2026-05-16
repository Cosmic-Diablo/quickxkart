import { env } from '@/env';

/**
 * Cloudinary URL builder — applies `f_auto,q_auto,w_{size}` transforms.
 *
 * If `cloudinaryId` is null/empty, returns null and the consumer should
 * render a placeholder element. Never returns a broken `<img>` URL.
 */
export interface CloudinaryOptions {
  width?: number;
  height?: number;
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
  gravity?: 'auto' | 'face' | 'center';
}

const CLOUD_NAME = env.VITE_CLOUDINARY_CLOUD_NAME;

export function cloudinaryUrl(
  cloudinaryId: string | null | undefined,
  options: CloudinaryOptions = {}
): string {
  if (!cloudinaryId) {
    const width = options.width || 400;
    return `https://placehold.co/${width}x${Math.round(width * 1.25)}/1a1a2e/ffffff?text=QuickXKart`;
  }
  // If a fully-qualified URL was passed in, return as-is.
  if (cloudinaryId.startsWith('http')) return cloudinaryId;

  const transforms: string[] = ['f_auto', 'q_auto'];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);
  if (options.gravity) transforms.push(`g_${options.gravity}`);

  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transforms.join(',')}/${cloudinaryId}`;
}

/** Picks the primary product image (or first image) and returns its URL. */
export function primaryImageUrl(
  images: ReadonlyArray<{ cloudinaryId: string; isPrimary: boolean }> | undefined,
  options: CloudinaryOptions = {}
): string {
  if (!images || images.length === 0) return cloudinaryUrl(null, options);
  const primary = images.find((i) => i.isPrimary) ?? images[0];
  if (!primary) return cloudinaryUrl(null, options);
  return cloudinaryUrl(primary.cloudinaryId, options);
}

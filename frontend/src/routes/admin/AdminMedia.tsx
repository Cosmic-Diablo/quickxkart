import { useState } from 'react';
import { MediaUploader } from '@/components/admin';

interface UploadedItem {
  url: string;
  cloudinaryId: string;
}

/**
 * AdminMedia — media management page with drag-drop upload zone.
 * Displays recently uploaded items in a simple grid.
 */
export default function AdminMedia() {
  const [uploads, setUploads] = useState<UploadedItem[]>([]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-editorial)] text-2xl font-semibold text-white">
          Media
        </h1>
        <p className="mt-1 text-[14px] text-[color:var(--color-text-secondary)]">
          Upload and manage product images
        </p>
      </div>

      <MediaUploader
        onUploadComplete={(media) =>
          setUploads((prev) => [
            { url: media.url, cloudinaryId: media.cloudinaryId },
            ...prev,
          ])
        }
      />

      {uploads.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-[family-name:var(--font-editorial)] text-lg font-semibold text-white">
            Recently Uploaded
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {uploads.map((item) => (
              <div
                key={item.cloudinaryId}
                className="group relative overflow-hidden rounded-lg border border-white/10 bg-[color:var(--color-bg-surface)]"
              >
                <img
                  src={item.url}
                  alt={item.cloudinaryId}
                  className="aspect-square w-full object-cover"
                />
                <div className="p-2">
                  <p className="truncate text-[11px] font-[family-name:var(--font-label)] text-[color:var(--color-text-muted)]">
                    {item.cloudinaryId}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

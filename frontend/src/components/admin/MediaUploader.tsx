import { useCallback, useRef, useState, type DragEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import type { ApiSuccess } from '@/types/api';

interface UploadedMedia {
  url: string;
  cloudinaryId: string;
  width: number;
  height: number;
}

interface MediaUploaderProps {
  onUploadComplete?: (media: UploadedMedia) => void;
  accept?: string;
  maxSizeMb?: number;
  className?: string;
}

async function uploadFile(file: File): Promise<UploadedMedia> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post<ApiSuccess<UploadedMedia>>(
    '/admin/media/upload',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return res.data.data;
}

/**
 * MediaUploader — drag-and-drop file upload zone that hits the
 * backend proxy `/api/v1/admin/media/upload`.
 */
export function MediaUploader({
  onUploadComplete,
  accept = 'image/*',
  maxSizeMb = 10,
  className,
}: MediaUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: (media) => {
      setError(null);
      onUploadComplete?.(media);
    },
    onError: () => {
      setError('Upload failed. Please try again.');
    },
  });

  const validateAndUpload = useCallback(
    (file: File) => {
      setError(null);
      if (!file.type.startsWith('image/')) {
        setError('Only image files are allowed.');
        return;
      }
      if (file.size > maxSizeMb * 1024 * 1024) {
        setError(`File must be under ${maxSizeMb} MB.`);
        return;
      }
      mutation.mutate(file);
    },
    [maxSizeMb, mutation]
  );

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndUpload(file);
    },
    [validateAndUpload]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) validateAndUpload(file);
      // Reset so the same file can be re-selected
      e.target.value = '';
    },
    [validateAndUpload]
  );

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
        isDragging
          ? 'border-[color:var(--color-brand-magenta)] bg-[color:var(--color-brand-magenta)]/5'
          : 'border-white/15 bg-white/[0.02] hover:border-white/25',
        className
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      {mutation.isPending ? (
        <div className="flex flex-col items-center gap-2">
          <Spinner size="lg" />
          <p className="text-[13px] text-[color:var(--color-text-secondary)]">
            Uploading…
          </p>
        </div>
      ) : (
        <>
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[color:var(--color-text-muted)]"
            aria-hidden
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="text-[14px] text-[color:var(--color-text-secondary)]">
            Drag and drop an image here, or
          </p>
          <Button
            variant="secondary"
            size="sm"
            noMagnetic
            onClick={() => inputRef.current?.click()}
          >
            Browse Files
          </Button>
          <p className="text-[11px] text-[color:var(--color-text-muted)]">
            Max size: {maxSizeMb} MB · Images only
          </p>
        </>
      )}
      {error && (
        <p className="text-[12px] text-[color:var(--color-error)]">{error}</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}

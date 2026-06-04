import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { env } from '@/env';
import { useGoogleAuth } from '@/hooks/useAuth';

/**
 * Google Sign-In button backed by Google Identity Services (GIS).
 *
 * We load the GIS script directly (no React wrapper dependency) and render
 * Google's official button. On success Google hands us an ID token
 * (`credential`), which we POST to `/auth/google`; the backend verifies it and
 * signs the user in — creating their account on first use, no password. The
 * Client ID is public, so it ships in the bundle via env (with a baked default).
 */

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';

function loadGis(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('GIS failed to load')));
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('GIS failed to load'));
    document.head.appendChild(script);
  });
}

export function GoogleSignInButton() {
  // `wrapRef` measures the available width; `btnRef` is the GIS render target.
  // We clip btnRef to a pill (`rounded-full overflow-hidden`) so the iframe's
  // rectangular white backdrop — which peeks out at the four corners around
  // Google's black pill on a dark theme — is masked to match our surface.
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const googleAuth = useGoogleAuth();

  useEffect(() => {
    if (!env.VITE_GOOGLE_CLIENT_ID) return;
    let cancelled = false;

    void loadGis()
      .then(() => {
        if (cancelled || !btnRef.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: env.VITE_GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (!response.credential) return;
            googleAuth.mutate(
              { credential: response.credential },
              {
                onSuccess: () =>
                  navigate(params.get('redirectTo') ?? params.get('next') ?? '/', {
                    replace: true,
                  }),
              }
            );
          },
        });
        const avail = wrapRef.current?.offsetWidth || 320;
        const width = Math.min(400, Math.max(240, avail));
        window.google.accounts.id.renderButton(btnRef.current, {
          type: 'standard',
          theme: 'filled_black',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'center',
          width,
        });
      })
      .catch(() => {
        // Network/adblock blocked GIS — silently fall back to the email form.
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!env.VITE_GOOGLE_CLIENT_ID) return null;
  return (
    <div ref={wrapRef} className="flex justify-center">
      <div
        ref={btnRef}
        className="overflow-hidden rounded-full"
        style={{ colorScheme: 'dark' }}
      />
    </div>
  );
}

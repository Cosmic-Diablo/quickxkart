import { env } from '@/env';

/**
 * Razorpay JS SDK — never bundled. Loaded dynamically via <script> on the
 * checkout page only (PRD §13 + §14 — bundle budget compliance).
 *
 * Test mode is detected from the key prefix:
 *   - `rzp_test_*`  → test gateway, no real card charges
 *   - `rzp_live_*`  → production
 *
 * The local default `rzp_test_local_dev_placeholder` lets the form load and
 * the dynamic script loader function during dev without a real key — but the
 * server must reject orders if the corresponding RAZORPAY_KEY_SECRET is unset.
 */

const RAZORPAY_SDK_URL = 'https://checkout.razorpay.com/v1/checkout.js';

interface RazorpayInstance {
  open: () => void;
  close: () => void;
  on: (event: string, handler: (arg: unknown) => void) => void;
}

interface RazorpayConstructor {
  new (options: RazorpayOptions): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number; // paise
  currency: 'INR';
  name: string;
  description?: string;
  image?: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => void | Promise<void>;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
    backdrop_color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    confirm_close?: boolean;
    escape?: boolean;
  };
}

let _scriptPromise: Promise<void> | null = null;

export function isRazorpayTestMode(): boolean {
  return env.VITE_RAZORPAY_KEY_ID.startsWith('rzp_test_');
}

export function loadRazorpayScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay can only load in the browser'));
  }
  if (window.Razorpay) {
    return Promise.resolve();
  }
  if (_scriptPromise) {
    return _scriptPromise;
  }

  _scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SDK_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => {
        _scriptPromise = null;
        reject(new Error('Razorpay SDK failed to load'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      _scriptPromise = null;
      reject(new Error('Razorpay SDK failed to load'));
    };
    document.head.appendChild(script);
  });

  return _scriptPromise;
}

/**
 * Convenience: load SDK then open checkout. Returns a promise that resolves
 * with the payment response on success or rejects on dismiss/failure.
 */
export async function openRazorpayCheckout(
  options: Omit<RazorpayOptions, 'key' | 'currency' | 'handler'> & {
    onSuccess: (resp: RazorpayPaymentResponse) => void | Promise<void>;
    onDismiss?: () => void;
  }
): Promise<void> {
  await loadRazorpayScript();
  if (!window.Razorpay) {
    throw new Error('Razorpay SDK loaded but window.Razorpay is unavailable');
  }

  const { onSuccess, onDismiss, ...rest } = options;

  const rzp = new window.Razorpay({
    ...rest,
    key: env.VITE_RAZORPAY_KEY_ID,
    currency: 'INR',
    handler: async (response) => {
      await onSuccess(response);
    },
    modal: {
      ...(rest.modal ?? {}),
      ondismiss: () => {
        rest.modal?.ondismiss?.();
        onDismiss?.();
      },
    },
    theme: {
      color: '#D4006A',
      ...(rest.theme ?? {}),
    },
  });

  rzp.open();
}

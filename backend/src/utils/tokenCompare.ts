import crypto from 'crypto';

/**
 * Constant-time string comparison using crypto.timingSafeEqual.
 * Prevents timing attacks on token verification.
 *
 * IMPORTANT: Never use === for comparing tokens, hashes, or secrets.
 */
export function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

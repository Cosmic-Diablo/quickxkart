import jwt from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../config/env.js';

interface AccessTokenPayload {
  userId: number;
  role: Role;
}

interface RefreshTokenPayload {
  userId: number;
  tokenId: number; // RefreshToken.id for rotation tracking
}

/**
 * Parse JWT expiry string (e.g. "15m", "7d") to seconds.
 */
function parseExpiryToSeconds(expiry: string): number {
  const match = expiry.match(/^(\d+)([smhd])$/);
  if (!match) return 900; // default 15 minutes

  const [, value, unit] = match;
  const num = parseInt(value!, 10);

  switch (unit) {
    case 's': return num;
    case 'm': return num * 60;
    case 'h': return num * 3600;
    case 'd': return num * 86400;
    default: return 900;
  }
}

/**
 * Sign a short-lived access token (15m default).
 * Sent in JSON response body — never in cookies.
 */
export function signAccess(userId: number, role: Role): string {
  return jwt.sign(
    { userId, role } satisfies AccessTokenPayload,
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: parseExpiryToSeconds(env.JWT_ACCESS_EXPIRES_IN),
      algorithm: 'HS256',
    },
  );
}

/**
 * Sign a long-lived refresh token (7d default).
 * Stored in HttpOnly; Secure; SameSite=Strict cookie.
 * The raw token is bcrypt-hashed before saving to DB.
 */
export function signRefresh(userId: number, tokenId: number): string {
  return jwt.sign(
    { userId, tokenId } satisfies RefreshTokenPayload,
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: parseExpiryToSeconds(env.JWT_REFRESH_EXPIRES_IN),
      algorithm: 'HS256',
    },
  );
}

/**
 * Verify an access token. Explicitly specifies HS256 to prevent algorithm confusion.
 */
export function verifyAccess(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: ['HS256'],
  }) as AccessTokenPayload;
}

/**
 * Verify a refresh token. Explicitly specifies HS256.
 */
export function verifyRefresh(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: ['HS256'],
  }) as RefreshTokenPayload;
}

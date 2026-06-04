import type { Request, Response } from 'express';
import * as authService from './auth.service.js';
import { env } from '../../config/env.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

// ── POST /auth/register ─────────────────────────────────────────────────────

export async function register(req: Request, res: Response) {
  const result = await authService.register(req.body);
  res.status(201).json({
    success: true,
    data: {
      user: result.user,
      message: 'Account created. Please check your email for the verification code.',
    },
  });
}

// ── POST /auth/login ────────────────────────────────────────────────────────

export async function login(req: Request, res: Response) {
  const result = await authService.login(req.body);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res.json({
    success: true,
    data: { user: result.user, accessToken: result.accessToken },
  });
}

// ── POST /auth/google ───────────────────────────────────────────────────────

export async function googleLogin(req: Request, res: Response) {
  const result = await authService.googleLogin(req.body);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res.json({
    success: true,
    data: { user: result.user, accessToken: result.accessToken },
  });
}

// ── POST /auth/refresh ──────────────────────────────────────────────────────

export async function refresh(req: Request, res: Response) {
  const currentRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (!currentRefreshToken) {
    res.status(401).json({
      success: false,
      error: { code: 'REFRESH_TOKEN_INVALID', message: 'No refresh token provided' },
    });
    return;
  }
  const result = await authService.refreshTokens(currentRefreshToken);
  res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, getRefreshCookieOptions());
  res.json({
    success: true,
    data: { user: result.user, accessToken: result.accessToken },
  });
}

// ── POST /auth/logout ───────────────────────────────────────────────────────

export async function logout(req: Request, res: Response) {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
  if (refreshToken) {
    await authService.logout(refreshToken);
  }
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    path: '/api/v1/auth',
  });
  res.json({ success: true, data: { message: 'Logged out successfully' } });
}

// ── POST /auth/verify-email ─────────────────────────────────────────────────

export async function verifyEmail(req: Request, res: Response) {
  const result = await authService.verifyEmail(req.body);
  res.json({ success: true, data: result });
}

// ── POST /auth/resend-verification ──────────────────────────────────────────

export async function resendVerification(req: Request, res: Response) {
  const result = await authService.resendVerification(req.body);
  res.json({ success: true, data: result });
}

// ── POST /auth/forgot-password ──────────────────────────────────────────────

export async function forgotPassword(req: Request, res: Response) {
  const result = await authService.forgotPassword(req.body);
  res.json({
    success: true,
    data: {
      ...result,
      message: 'If an account exists for this email, a reset code has been sent.',
    },
  });
}

// ── POST /auth/reset-password ───────────────────────────────────────────────

export async function resetPassword(req: Request, res: Response) {
  const result = await authService.resetPassword(req.body);
  res.json({ success: true, data: result });
}

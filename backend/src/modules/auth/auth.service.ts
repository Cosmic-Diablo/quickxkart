import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { prisma } from '../../config/db.js';
import { env } from '../../config/env.js';
import { signAccess, signRefresh, verifyRefresh } from '../../utils/jwt.js';
import { AppError } from '../../middleware/errorHandler.js';
import { logger } from '../../config/logger.js';
import { emailService } from '../../services/email/email.service.js';
import type {
  RegisterInput,
  LoginInput,
  VerifyEmailInput,
  ResendVerificationInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  GoogleLoginInput,
} from './auth.schema.js';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const BCRYPT_COST = 12;
const VERIFY_LINK_TTL_HOURS = 24;
const RESET_LINK_TTL_MINUTES = 60;
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;

// ── Email-verification magic link ─────────────────────────────────────────────
// We email a high-entropy token (64 hex chars) inside a link instead of a typed
// code. Only a SHA-256 hash of the token is stored, so a DB leak can't be used
// to verify accounts. The hash reuses the existing emailVerifyOtp column — no
// schema migration required.

function generateVerifyToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function verifyTokenExpiry(): Date {
  return new Date(Date.now() + VERIFY_LINK_TTL_HOURS * 60 * 60 * 1000);
}

function buildVerifyUrl(token: string, email: string): string {
  const base = env.CLIENT_URL.replace(/\/+$/, '');
  const params = new URLSearchParams({ token, email });
  return `${base}/verify-email?${params.toString()}`;
}

// ── Password-reset magic link ─────────────────────────────────────────────────
// Same pattern as the verify link: email a high-entropy token, store only its
// SHA-256 hash (in resetPasswordOtp), and let the user pick a new password after
// clicking through. No typed code, no schema change.

function resetLinkExpiry(): Date {
  return new Date(Date.now() + RESET_LINK_TTL_MINUTES * 60 * 1000);
}

function buildResetUrl(token: string, email: string): string {
  const base = env.CLIENT_URL.replace(/\/+$/, '');
  const params = new URLSearchParams({ token, email });
  return `${base}/reset-password?${params.toString()}`;
}

// ── Register ────────────────────────────────────────────────────────────────

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  const token = generateVerifyToken();

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      phone: input.phone ?? null,
      isVerified: false,
      emailVerifyOtp: hashToken(token),
      emailVerifyOtpExpiry: verifyTokenExpiry(),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isVerified: true,
      createdAt: true,
    },
  });

  emailService.sendVerifyEmail(user.email, user.name, buildVerifyUrl(token, user.email));

  return { user };
}

// ── Login ───────────────────────────────────────────────────────────────────

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Generic auth error to prevent email enumeration
  if (!user || !user.passwordHash || user.isDeleted) {
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError(
      423,
      'ACCOUNT_LOCKED',
      `Account temporarily locked. Try again after ${user.lockedUntil.toISOString()}.`,
    );
  }

  const passwordMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatch) {
    // Atomic failure increment + conditional lock
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: { increment: 1 } },
      select: { failedLoginAttempts: true },
    });
    if (updated.failedLoginAttempts >= MAX_FAILED_LOGINS) {
      await prisma.user.update({
        where: { id: user.id },
        data: { lockedUntil: new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000) },
      });
    }
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  if (!user.isVerified) {
    throw new AppError(403, 'EMAIL_NOT_VERIFIED', 'Please verify your email before logging in');
  }

  // Successful login resets counters
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: 0, lockedUntil: null },
  });

  const { accessToken, refreshToken } = await issueTokenPair(user.id, user.role);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
}

// ── Google Sign-In ────────────────────────────────────────────────────────────
// Verify the Google ID token, then find-or-create the user. Google-created users
// have no password (passwordHash null) — they can only sign in via Google until
// they set one through the forgot-password flow. The email is trusted only when
// Google reports it verified.

export async function googleLogin(input: GoogleLoginInput) {
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: input.credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Could not verify your Google sign-in');
  }

  if (!payload?.email || !payload.email_verified) {
    throw new AppError(401, 'UNAUTHORIZED', 'Your Google account email is not verified');
  }

  const email = payload.email.toLowerCase();
  const name = payload.name?.trim() || email.split('@')[0] || email;

  let user = await prisma.user.findUnique({ where: { email } });

  if (user?.isDeleted) {
    throw new AppError(401, 'UNAUTHORIZED', 'This account is no longer active');
  }

  if (!user) {
    // First-time Google sign-in — create the account, no password needed.
    user = await prisma.user.create({
      data: { email, name, passwordHash: null, isVerified: true, role: 'CUSTOMER' },
    });
    emailService.sendWelcome(user.email, user.name);
  } else if (!user.isVerified) {
    // Existing local account — Google has now verified ownership of the email.
    user = await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, failedLoginAttempts: 0, lockedUntil: null },
    });
  }

  const { accessToken, refreshToken } = await issueTokenPair(user.id, user.role);

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isVerified: user.isVerified,
    },
    accessToken,
    refreshToken,
  };
}

// ── Verify Email (magic link) ─────────────────────────────────────────────────

export async function verifyEmail(input: VerifyEmailInput) {
  // Look the user up by the token's hash — the raw token never touches the DB.
  const user = await prisma.user.findFirst({
    where: { emailVerifyOtp: hashToken(input.token) },
  });

  if (!user || !user.emailVerifyOtpExpiry || user.isDeleted) {
    throw new AppError(
      400,
      'INVALID_TOKEN',
      'This verification link is invalid or has already been used.',
    );
  }

  if (user.emailVerifyOtpExpiry < new Date()) {
    throw new AppError(
      400,
      'TOKEN_EXPIRED',
      'This verification link has expired. Request a fresh one to continue.',
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, emailVerifyOtp: null, emailVerifyOtpExpiry: null },
  });

  emailService.sendWelcome(user.email, user.name);
  // Return the email so the client can prefill the sign-in form.
  return { verified: true, email: user.email };
}

// ── Resend Verification ─────────────────────────────────────────────────────

export async function resendVerification(input: ResendVerificationInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Silent on missing/already-verified to prevent enumeration
  if (!user || user.isVerified || user.isDeleted) return { sent: true };

  const token = generateVerifyToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifyOtp: hashToken(token), emailVerifyOtpExpiry: verifyTokenExpiry() },
  });
  emailService.sendVerifyEmail(user.email, user.name, buildVerifyUrl(token, user.email));
  return { sent: true };
}

// ── Forgot Password ─────────────────────────────────────────────────────────

export async function forgotPassword(input: ForgotPasswordInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Silent if no such user — prevents enumeration
  if (!user || user.isDeleted) return { sent: true };

  // High-entropy magic-link token; only its SHA-256 hash is persisted.
  const token = generateVerifyToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { resetPasswordOtp: hashToken(token), resetPasswordOtpExpiry: resetLinkExpiry() },
  });
  emailService.sendResetPassword(user.email, user.name, buildResetUrl(token, user.email));
  return { sent: true };
}

// ── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(input: ResetPasswordInput) {
  // Look the user up by the token's hash — the raw token never touches the DB.
  const user = await prisma.user.findFirst({
    where: { resetPasswordOtp: hashToken(input.token) },
  });

  if (!user || !user.resetPasswordOtpExpiry || user.isDeleted) {
    throw new AppError(
      400,
      'INVALID_TOKEN',
      'This reset link is invalid or has already been used.',
    );
  }

  if (user.resetPasswordOtpExpiry < new Date()) {
    throw new AppError(
      400,
      'TOKEN_EXPIRED',
      'This reset link has expired. Request a fresh one to continue.',
    );
  }

  const passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_COST);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordOtp: null,
        resetPasswordOtpExpiry: null,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    }),
    // Revoke all refresh tokens — user must re-login on every device
    prisma.refreshToken.updateMany({
      where: { userId: user.id, revoked: false },
      data: { revoked: true },
    }),
  ]);

  // Return the email so the client can prefill the sign-in form.
  return { reset: true, email: user.email };
}

// ── Refresh Token ───────────────────────────────────────────────────────────

export async function refreshTokens(currentRefreshToken: string) {
  let payload;
  try {
    payload = verifyRefresh(currentRefreshToken);
  } catch {
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Invalid or expired refresh token');
  }

  const storedToken = await prisma.refreshToken.findUnique({
    where: { id: payload.tokenId },
    include: { user: true },
  });

  if (!storedToken) {
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Refresh token not found');
  }

  if (storedToken.revoked) {
    logger.warn('refresh_token_reuse_detected', { userId: storedToken.userId });
    await prisma.refreshToken.updateMany({
      where: { userId: storedToken.userId },
      data: { revoked: true },
    });
    throw new AppError(
      401,
      'REFRESH_TOKEN_INVALID',
      'Security breach detected. All sessions revoked.',
    );
  }

  if (storedToken.expiresAt < new Date()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revoked: true },
    });
    throw new AppError(401, 'REFRESH_TOKEN_INVALID', 'Refresh token expired');
  }

  await prisma.refreshToken.update({
    where: { id: storedToken.id },
    data: { revoked: true },
  });

  const { accessToken, refreshToken } = await issueTokenPair(
    storedToken.userId,
    storedToken.user.role,
  );

  return {
    user: {
      id: storedToken.user.id,
      email: storedToken.user.email,
      name: storedToken.user.name,
      role: storedToken.user.role,
    },
    accessToken,
    refreshToken,
  };
}

// ── Logout ──────────────────────────────────────────────────────────────────

export async function logout(refreshToken: string) {
  try {
    const payload = verifyRefresh(refreshToken);
    await prisma.refreshToken.update({
      where: { id: payload.tokenId },
      data: { revoked: true },
    });
  } catch {
    // Silent fail — already invalid/expired
  }
}

// ── Helper: Issue Token Pair ────────────────────────────────────────────────

async function issueTokenPair(userId: number, role: string) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // Unique placeholder: tokenHash is @unique, so a row interrupted between this
  // create and the update below (deploy/restart mid-request, a thrown error, or
  // two concurrent logins) must NOT be able to collide with a future login. A
  // fixed literal like 'pending' would poison the table permanently and break
  // every subsequent login with a P2002 unique-constraint error.
  const tokenRecord = await prisma.refreshToken.create({
    data: {
      tokenHash: `pending:${crypto.randomUUID()}`,
      userId,
      expiresAt,
    },
  });

  const refreshToken = signRefresh(userId, tokenRecord.id);
  const tokenHash = await bcrypt.hash(refreshToken, BCRYPT_COST);

  await prisma.refreshToken.update({
    where: { id: tokenRecord.id },
    data: { tokenHash },
  });

  const accessToken = signAccess(userId, role as 'CUSTOMER' | 'ADMIN');
  return { accessToken, refreshToken };
}

import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../../config/db.js';
import { signAccess, signRefresh, verifyRefresh } from '../../utils/jwt.js';
import { safeCompare } from '../../utils/tokenCompare.js';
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
} from './auth.schema.js';

const BCRYPT_COST = 12;
const OTP_TTL_MINUTES = 10;
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;

function generateOtp(): string {
  // 6 digits, cryptographically random
  const n = crypto.randomInt(0, 1_000_000);
  return n.toString().padStart(6, '0');
}

function otpExpiry(): Date {
  return new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
}

// ── Register ────────────────────────────────────────────────────────────────

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'CONFLICT', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  const otp = generateOtp();

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      phone: input.phone ?? null,
      isVerified: true, // auto-verified to allow seamless login
      emailVerifyOtp: otp,
      emailVerifyOtpExpiry: otpExpiry(),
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

  emailService.sendVerifyEmail(user.email, user.name, otp);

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

// ── Verify Email ────────────────────────────────────────────────────────────

export async function verifyEmail(input: VerifyEmailInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.emailVerifyOtp || !user.emailVerifyOtpExpiry) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired verification code');
  }

  if (user.emailVerifyOtpExpiry < new Date()) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired verification code');
  }

  if (!safeCompare(user.emailVerifyOtp, input.otp)) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired verification code');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, emailVerifyOtp: null, emailVerifyOtpExpiry: null },
  });

  emailService.sendWelcome(user.email, user.name);
  return { verified: true };
}

// ── Resend Verification ─────────────────────────────────────────────────────

export async function resendVerification(input: ResendVerificationInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Silent on missing/already-verified to prevent enumeration
  if (!user || user.isVerified || user.isDeleted) return { sent: true };

  const otp = generateOtp();
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifyOtp: otp, emailVerifyOtpExpiry: otpExpiry() },
  });
  emailService.sendVerifyEmail(user.email, user.name, otp);
  return { sent: true };
}

// ── Forgot Password ─────────────────────────────────────────────────────────

export async function forgotPassword(input: ForgotPasswordInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Silent if no such user — prevents enumeration
  if (!user || user.isDeleted) return { sent: true };

  const otp = generateOtp();
  await prisma.user.update({
    where: { id: user.id },
    data: { resetPasswordOtp: otp, resetPasswordOtpExpiry: otpExpiry() },
  });
  emailService.sendResetPassword(user.email, user.name, otp);
  return { sent: true };
}

// ── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(input: ResetPasswordInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !user.resetPasswordOtp || !user.resetPasswordOtpExpiry || user.isDeleted) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired reset code');
  }

  if (user.resetPasswordOtpExpiry < new Date()) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired reset code');
  }

  if (!safeCompare(user.resetPasswordOtp, input.otp)) {
    throw new AppError(400, 'INVALID_OTP', 'Invalid or expired reset code');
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

  return { reset: true };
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

  const tokenRecord = await prisma.refreshToken.create({
    data: {
      tokenHash: 'pending',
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

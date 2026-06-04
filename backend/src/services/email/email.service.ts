import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { welcomeTemplate } from './templates/welcome.js';
import { verifyEmailTemplate } from './templates/verify-email.js';
import { resetPasswordTemplate } from './templates/reset-password.js';
import { orderPlacedTemplate, type OrderPlacedData } from './templates/order-placed.js';
import { orderStatusTemplate, type OrderStatusData } from './templates/order-status.js';
import { lowStockAlertTemplate, type LowStockData } from './templates/low-stock-alert.js';

interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (env.EMAIL_LOG_ONLY) return null;
  if (cachedTransporter) return cachedTransporter;

  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
    logger.warn('email_smtp_misconfigured', {
      hint: 'Set SMTP_HOST/SMTP_USER/SMTP_PASSWORD or EMAIL_LOG_ONLY=true',
    });
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
  });
  return cachedTransporter;
}

/**
 * Fire-and-forget email dispatch. Errors are logged, never thrown.
 *
 * Always invoke as `void sendEmail(...)` — do NOT await in request handlers.
 * Awaiting holds the request open on slow SMTP and may surface 500s on transient
 * email failures.
 */
async function dispatch(to: string, rendered: RenderedEmail): Promise<void> {
  try {
    const transporter = getTransporter();
    if (!transporter) {
      logger.info('email_logged_only', {
        to,
        subject: rendered.subject,
        textPreview: rendered.text.slice(0, 200),
      });
      return;
    }
    const info = await transporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    });
    logger.info('email_sent', { to, subject: rendered.subject, messageId: info.messageId });
  } catch (err) {
    logger.error('email_failed', {
      to,
      subject: rendered.subject,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

export const emailService = {
  sendWelcome(to: string, name: string) {
    void dispatch(to, welcomeTemplate(name));
  },

  sendVerifyEmail(to: string, name: string, verifyUrl: string) {
    void dispatch(to, verifyEmailTemplate(name, verifyUrl));
  },

  sendResetPassword(to: string, name: string, resetUrl: string) {
    void dispatch(to, resetPasswordTemplate(name, resetUrl));
  },

  sendOrderPlaced(to: string, data: OrderPlacedData) {
    void dispatch(to, orderPlacedTemplate(data));
  },

  sendOrderStatus(to: string, data: OrderStatusData) {
    void dispatch(to, orderStatusTemplate(data));
  },

  sendLowStockAlert(to: string, data: LowStockData) {
    void dispatch(to, lowStockAlertTemplate(data));
  },
};

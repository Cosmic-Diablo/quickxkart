/**
 * Smoke-test the transactional email pipeline.
 *
 * In dev (EMAIL_LOG_ONLY=true), each call lands in the Winston log so you can
 * verify subject/body without burning real SMTP credentials. Set
 * EMAIL_LOG_ONLY=false + valid SMTP_* to actually deliver.
 *
 * Usage:
 *   npm run email:test -- recipient@example.com
 */
import 'dotenv/config';
import { emailService } from '../src/services/email/email.service.js';
import { logger } from '../src/config/logger.js';

async function main() {
  const to = process.argv[2] ?? 'test@example.com';
  const name = 'Email Smoke Test';

  logger.info('email_test_start', { to });

  emailService.sendWelcome(to, name);
  emailService.sendVerifyEmail(to, name, 'https://quickxkart.com/verify-email?token=smoketest&email=test%40example.com');
  emailService.sendResetPassword(to, name, '654321');
  emailService.sendOrderPlaced(to, {
    name,
    orderId: 9999,
    totalPaise: 149900,
    itemCount: 2,
  });
  emailService.sendOrderStatus(to, {
    name,
    orderId: 9999,
    status: 'SHIPPED',
    trackingNumber: 'BLR1234567IN',
    trackingUrl: 'https://track.example.com/BLR1234567IN',
  });
  emailService.sendLowStockAlert(to, {
    productName: 'Classic Cotton T-Shirt',
    variantSku: 'QXK-CT-MEN-RED-M',
    size: 'M',
    color: 'Red',
    currentStock: 3,
    threshold: 10,
  });

  // Give dispatch microtasks a tick to flush before exit.
  await new Promise((r) => setTimeout(r, 500));
  logger.info('email_test_done', { to });
}

main().catch((err) => {
  logger.error('email_test_failed', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});

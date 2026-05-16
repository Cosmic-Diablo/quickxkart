import { escapeHtml, layout } from './shared.js';

export function verifyEmailTemplate(name: string, otp: string) {
  const safeName = escapeHtml(name);
  const safeOtp = escapeHtml(otp);
  const subject = 'Verify your QuickXKart email';
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>Your verification code is:</p>
     <p style="font-size:28px;font-weight:bold;letter-spacing:6px;background:#f0f0f0;padding:16px 24px;border-radius:6px;display:inline-block;color:#222;">${safeOtp}</p>
     <p>This code expires in <strong>10 minutes</strong>. If you didn't request this, you can safely ignore the email.</p>`,
  );
  const text = `Hi ${name},\n\nYour QuickXKart verification code is: ${otp}\nThis code expires in 10 minutes.`;
  return { subject, html, text };
}

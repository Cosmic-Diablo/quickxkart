import { escapeHtml, layout } from './shared.js';

export function resetPasswordTemplate(name: string, otp: string) {
  const safeName = escapeHtml(name);
  const safeOtp = escapeHtml(otp);
  const subject = 'Reset your QuickXKart password';
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>We received a request to reset your password. Use the code below within <strong>10 minutes</strong>:</p>
     <p style="font-size:28px;font-weight:bold;letter-spacing:6px;background:#f0f0f0;padding:16px 24px;border-radius:6px;display:inline-block;color:#222;">${safeOtp}</p>
     <p>If you didn't request a reset, ignore this email and your password will stay unchanged.</p>`,
  );
  const text = `Hi ${name},\n\nYour QuickXKart password reset code is: ${otp}\nThis code expires in 10 minutes. If you didn't request a reset, ignore this email.`;
  return { subject, html, text };
}

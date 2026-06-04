import { escapeHtml, layout } from './shared.js';

export function resetPasswordTemplate(name: string, resetUrl: string) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);
  const subject = 'Reset your QuickXKart password';
  const html = layout(
    subject,
    `<p>Hi ${safeName},</p>
     <p>We received a request to reset your password. Tap the button below to choose a new one.</p>
     <p style="margin:28px 0;">
       <a href="${safeUrl}" style="display:inline-block;background:#d6006e;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 32px;border-radius:8px;">Reset my password</a>
     </p>
     <p style="font-size:13px;color:#666;margin:0 0 16px;">Button not working? Paste this link into your browser:<br>
       <a href="${safeUrl}" style="color:#d6006e;word-break:break-all;">${safeUrl}</a>
     </p>
     <p>This link expires in <strong>1 hour</strong>. If you didn't request a reset, ignore this email and your password will stay unchanged.</p>`,
  );
  const text = `Hi ${name},\n\nReset your QuickXKart password by opening this link:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request a reset, ignore this email and your password will stay unchanged.`;
  return { subject, html, text };
}

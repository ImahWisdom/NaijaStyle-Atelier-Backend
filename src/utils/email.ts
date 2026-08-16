import 'dotenv/config'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.FROM_EMAIL || 'onboarding@resend.dev'
const OWNER_EMAIL = process.env.OWNER_EMAIL || 'codewisdom5@gmail.com'
const BRAND = 'NaijaStyle Atelier'

export async function sendWelcomeEmail(name: string, email: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Welcome to ${BRAND} ✨`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#faf9f7;font-family:'DM Sans',Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f7;padding:40px 0;">
            <tr><td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #ede9e3;">
                <tr><td style="background:#000000;padding:32px 40px;text-align:center;">
                  <p style="margin:0;color:#ffffff;font-size:22px;letter-spacing:6px;text-transform:uppercase;font-weight:300;">
                    NaijaStyle <span style="color:#D4B78F;">Atelier</span>
                  </p>
                </td></tr>
                <tr><td style="padding:48px 40px;">
                  <p style="margin:0 0 8px;color:#D4B78F;font-size:11px;letter-spacing:4px;text-transform:uppercase;">Welcome</p>
                  <h1 style="margin:0 0 24px;font-size:32px;font-weight:300;color:#1a1a1a;line-height:1.2;">Hello, ${name} 👋</h1>
                  <p style="margin:0 0 16px;color:#555555;font-size:15px;line-height:1.7;">
                    Thank you for joining <strong>NaijaStyle Atelier</strong>. We're thrilled to have you as part of our community of style-conscious individuals who appreciate the elegance of African fashion.
                  </p>
                  <p style="margin:0 0 32px;color:#555555;font-size:15px;line-height:1.7;">Your account is ready. Start exploring our exclusive collections today.</p>
                  <table cellpadding="0" cellspacing="0"><tr><td style="background:#D4B78F;padding:14px 36px;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/#/shop" style="color:#000000;text-decoration:none;font-size:11px;letter-spacing:4px;text-transform:uppercase;font-weight:600;">Shop Now</a>
                  </td></tr></table>
                </td></tr>
                <tr><td style="padding:0 40px;"><hr style="border:none;border-top:1px solid #ede9e3;" /></td></tr>
                <tr><td style="padding:24px 40px;text-align:center;">
                  <p style="margin:0;color:#aaaaaa;font-size:12px;line-height:1.6;">
                    You're receiving this because you created an account at NaijaStyle Atelier.<br />
                    © ${new Date().getFullYear()} NaijaStyle Atelier. All rights reserved.
                  </p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  })
}

export async function sendPasswordResetEmail(name: string, email: string, otp: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `Your password reset code — ${BRAND}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#faf9f7;font-family:'DM Sans',Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f7;padding:40px 0;">
            <tr><td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #ede9e3;">
                <tr><td style="background:#000000;padding:32px 40px;text-align:center;">
                  <p style="margin:0;color:#ffffff;font-size:22px;letter-spacing:6px;text-transform:uppercase;font-weight:300;">
                    NaijaStyle <span style="color:#D4B78F;">Atelier</span>
                  </p>
                </td></tr>
                <tr><td style="padding:48px 40px;text-align:center;">
                  <p style="margin:0 0 8px;color:#D4B78F;font-size:11px;letter-spacing:4px;text-transform:uppercase;">Password Reset</p>
                  <h1 style="margin:0 0 16px;font-size:28px;font-weight:300;color:#1a1a1a;">Hi ${name}, here's your code</h1>
                  <p style="margin:0 0 32px;color:#555555;font-size:15px;line-height:1.7;">
                    Use this 6-digit code to reset your password.<br/>It expires in <strong>15 minutes</strong>.
                  </p>
                  <div style="background:#f5f0eb;border:1px solid #ede9e3;padding:24px 40px;display:inline-block;margin-bottom:32px;">
                    <p style="margin:0;font-size:42px;font-weight:700;letter-spacing:12px;color:#1a1a1a;">${otp}</p>
                  </div>
                  <p style="margin:0 0 8px;color:#aaaaaa;font-size:13px;">If you didn't request a password reset, you can safely ignore this email.</p>
                </td></tr>
                <tr><td style="padding:0 40px;"><hr style="border:none;border-top:1px solid #ede9e3;" /></td></tr>
                <tr><td style="padding:24px 40px;text-align:center;">
                  <p style="margin:0;color:#aaaaaa;font-size:12px;line-height:1.6;">© ${new Date().getFullYear()} NaijaStyle Atelier. All rights reserved.</p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  })
}

export async function sendNewsletterWelcomeEmail(email: string) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: `You're subscribed — ${BRAND}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#faf9f7;font-family:'DM Sans',Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f7;padding:40px 0;">
            <tr><td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #ede9e3;">
                <tr><td style="background:#000000;padding:32px 40px;text-align:center;">
                  <p style="margin:0;color:#ffffff;font-size:22px;letter-spacing:6px;text-transform:uppercase;font-weight:300;">
                    NaijaStyle <span style="color:#D4B78F;">Atelier</span>
                  </p>
                </td></tr>
                <tr><td style="padding:48px 40px;">
                  <p style="margin:0 0 8px;color:#D4B78F;font-size:11px;letter-spacing:4px;text-transform:uppercase;">Subscribed</p>
                  <h1 style="margin:0 0 24px;font-size:32px;font-weight:300;color:#1a1a1a;line-height:1.2;">You're on the list ✨</h1>
                  <p style="margin:0 0 16px;color:#555555;font-size:15px;line-height:1.7;">
                    Thank you for subscribing to <strong>NaijaStyle Atelier</strong>. You'll be the first to hear about new arrivals, exclusive drops, and members-only offers.
                  </p>
                  <table cellpadding="0" cellspacing="0"><tr><td style="background:#D4B78F;padding:14px 36px;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/#/shop" style="color:#000000;text-decoration:none;font-size:11px;letter-spacing:4px;text-transform:uppercase;font-weight:600;">Shop Now</a>
                  </td></tr></table>
                </td></tr>
                <tr><td style="padding:0 40px;"><hr style="border:none;border-top:1px solid #ede9e3;" /></td></tr>
                <tr><td style="padding:24px 40px;text-align:center;">
                  <p style="margin:0;color:#aaaaaa;font-size:12px;line-height:1.6;">
                    You're receiving this because you subscribed at NaijaStyle Atelier.<br />
                    © ${new Date().getFullYear()} NaijaStyle Atelier. All rights reserved.
                  </p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  })
}

export async function sendContactNotification(name: string, email: string, message: string) {
  await resend.emails.send({
    from: FROM,
    to: OWNER_EMAIL,
    reply_to: email,
    subject: `New message from ${name} — NaijaStyle Atelier`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#faf9f7;font-family:'DM Sans',Arial,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f7;padding:40px 0;">
            <tr><td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #ede9e3;">
                <tr><td style="background:#000000;padding:28px 40px;text-align:center;">
                  <p style="margin:0;color:#ffffff;font-size:18px;letter-spacing:4px;text-transform:uppercase;font-weight:300;">New Contact Message</p>
                </td></tr>
                <tr><td style="padding:40px;">
                  <table cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
                    <tr><td style="padding:4px 0;color:#999;font-size:12px;width:80px;">From:</td>
                        <td style="padding:4px 0;color:#1a1a1a;font-size:14px;font-weight:600;">${name}</td></tr>
                    <tr><td style="padding:4px 0;color:#999;font-size:12px;">Email:</td>
                        <td style="padding:4px 0;color:#1a1a1a;font-size:14px;">${email}</td></tr>
                  </table>
                  <div style="background:#f5f0eb;padding:20px;border-left:3px solid #D4B78F;">
                    <p style="margin:0;color:#333;font-size:14px;line-height:1.7;white-space:pre-wrap;">${message}</p>
                  </div>
                  <p style="margin:24px 0 0;color:#999;font-size:12px;">Reply directly to this email to respond to ${name}.</p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
  })
}

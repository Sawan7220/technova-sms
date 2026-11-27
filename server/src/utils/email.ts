import nodemailer from 'nodemailer';

/**
 * Creates a Gmail SMTP transporter.
 * Requires GMAIL_USER and GMAIL_APP_PASSWORD in .env
 */
function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER?.trim(),
      pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ''),
    },
  });
}

/**
 * Sends an OTP email for forgot password.
 */
export async function sendOtpEmail(toEmail: string, otp: string): Promise<void> {
  const transporter = createTransporter();

  const htmlBody = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Password Reset OTP</title>
    </head>
    <body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 0;">
        <tr>
          <td align="center">
            <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
              
              <!-- Header -->
              <tr>
                <td style="background:linear-gradient(135deg,#4f46e5,#2563eb);padding:32px;text-align:center;">
                  <div style="display:inline-flex;align-items:center;gap:10px;">
                    <span style="font-size:28px;">🎓</span>
                    <span style="color:#ffffff;font-size:22px;font-weight:900;letter-spacing:-0.5px;">
                      Nexus<span style="color:#bfdbfe;">Edu</span>
                    </span>
                  </div>
                  <p style="color:#c7d2fe;font-size:12px;margin:4px 0 0 0;font-weight:600;">
                    Student Management System
                  </p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding:36px 36px 24px 36px;">
                  <h2 style="color:#1e293b;font-size:20px;font-weight:800;margin:0 0 8px 0;">
                    Password Reset Request 🔐
                  </h2>
                  <p style="color:#64748b;font-size:14px;margin:0 0 24px 0;line-height:1.6;">
                    Aapne password reset request ki hai. Neeche diya hua OTP use karo apna password reset karne ke liye.
                  </p>

                  <!-- OTP Box -->
                  <div style="background:#f0f4ff;border:2px dashed #6366f1;border-radius:14px;padding:24px;text-align:center;margin-bottom:24px;">
                    <p style="color:#6b7280;font-size:12px;font-weight:700;letter-spacing:0.1em;margin:0 0 8px 0;text-transform:uppercase;">
                      Your One-Time Password
                    </p>
                    <div style="color:#4f46e5;font-size:40px;font-weight:900;letter-spacing:0.25em;font-family:monospace;">
                      ${otp}
                    </div>
                    <p style="color:#94a3b8;font-size:11px;margin:8px 0 0 0;">
                      ⏱️ Valid for <strong>10 minutes</strong> only
                    </p>
                  </div>

                  <!-- Warning -->
                  <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:8px;padding:12px 16px;margin-bottom:24px;">
                    <p style="color:#92400e;font-size:12px;margin:0;line-height:1.5;">
                      ⚠️ <strong>Security Alert:</strong> Agar tumne ye request nahi ki thi, toh is email ko ignore karo. Kisi ke saath ye OTP share mat karo.
                    </p>
                  </div>

                  <p style="color:#94a3b8;font-size:12px;line-height:1.6;margin:0;">
                    Agar koi dikkat aaye toh apne college IT department se contact karo.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f8fafc;padding:20px 36px;border-top:1px solid #e2e8f0;">
                  <p style="color:#94a3b8;font-size:11px;text-align:center;margin:0;">
                    © 2026 NexusEdu Suite • Student Management Ecosystem<br/>
                    Ye email automatically generate hua hai, reply mat karo.
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"NexusEdu SMS 🎓" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: '🔐 Your NexusEdu Password Reset OTP',
    html: htmlBody,
    text: `Your NexusEdu password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes only.\n\nIf you did not request this, please ignore this email.`,
  });
}

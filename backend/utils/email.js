const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
};

const sendOTPEmail = async (email, name, otp) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"Campus Hub" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: '🎓 Your Campus Hub Verification Code',
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"></head>
      <body style="margin:0;padding:0;background:#0f0f1a;font-family:'Segoe UI',sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f1a;padding:40px 20px;">
          <tr><td align="center">
            <table width="560" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:16px;overflow:hidden;border:1px solid rgba(99,102,241,0.3);">
              <tr>
                <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
                  <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:-0.5px;">🎓 Campus Hub</h1>
                  <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Event Transparency Platform</p>
                </td>
              </tr>
              <tr>
                <td style="padding:40px;">
                  <h2 style="color:#e2e8f0;margin:0 0 16px;font-size:22px;">Hello, ${name}! 👋</h2>
                  <p style="color:#94a3b8;line-height:1.6;margin:0 0 32px;">Your one-time verification code is:</p>
                  <div style="background:rgba(99,102,241,0.1);border:2px solid rgba(99,102,241,0.4);border-radius:12px;padding:24px;text-align:center;margin-bottom:32px;">
                    <span style="font-size:42px;font-weight:700;color:#818cf8;letter-spacing:12px;">${otp}</span>
                  </div>
                  <p style="color:#64748b;font-size:13px;line-height:1.6;">This code expires in <strong style="color:#94a3b8;">10 minutes</strong>. Do not share this code with anyone.</p>
                </td>
              </tr>
              <tr>
                <td style="padding:20px 40px;border-top:1px solid rgba(99,102,241,0.2);">
                  <p style="color:#475569;font-size:12px;margin:0;text-align:center;">© 2024 Campus Hub · Event Transparency Platform</p>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  };
  await transporter.sendMail(mailOptions);
};

const sendCertificateEmail = async (email, name, eventTitle, certificateId) => {
  const transporter = createTransporter();
  const mailOptions = {
    from: `"Campus Hub" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: `🏆 Certificate of Participation - ${eventTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background:#0f0f1a;font-family:'Segoe UI',sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f1a;padding:40px 20px;">
          <tr><td align="center">
            <table width="560" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#1a1a2e,#16213e);border-radius:16px;border:1px solid rgba(99,102,241,0.3);">
              <tr>
                <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
                  <h1 style="color:#fff;margin:0;">🏆 Certificate Issued!</h1>
                </td>
              </tr>
              <tr>
                <td style="padding:40px;">
                  <p style="color:#e2e8f0;font-size:18px;">Congratulations, <strong>${name}</strong>!</p>
                  <p style="color:#94a3b8;line-height:1.6;">Your certificate of participation for <strong style="color:#818cf8;">${eventTitle}</strong> has been issued.</p>
                  <p style="color:#64748b;font-size:13px;">Certificate ID: <code style="color:#818cf8;">${certificateId}</code></p>
                  <p style="color:#64748b;font-size:13px;">Login to Campus Hub to download your certificate.</p>
                </td>
              </tr>
            </table>
          </td></tr>
        </table>
      </body>
      </html>
    `,
  };
  await transporter.sendMail(mailOptions);
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = { sendOTPEmail, sendCertificateEmail, generateOTP };

import nodemailer from 'nodemailer';
import { CONFIG, isSmtpConfigured } from './config.js';
import { escapeHtml } from './security.js';

let cachedTransporter = null;

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: CONFIG.smtp.host,
      port: CONFIG.smtp.port,
      secure: CONFIG.smtp.secure,
      auth: {
        user: CONFIG.smtp.user,
        pass: CONFIG.smtp.pass,
      },
    });
  }
  return cachedTransporter;
}

function buildHtmlEmail({ title, intro, rows }) {
  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:11px 14px;border-bottom:1px solid #ece5d8;color:#76747d;font-size:12px;text-transform:uppercase;letter-spacing:1px;width:36%;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:11px 14px;border-bottom:1px solid #ece5d8;color:#101014;font-size:14px;line-height:1.5;white-space:pre-line;">
            ${escapeHtml(value)}
          </td>
        </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#F8F5EF;font-family:Arial,Helvetica,sans-serif;color:#101014;">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #e6ddd0;">
      <div style="background:#101014;padding:30px 28px;text-align:center;border-bottom:2px solid #D6A746;">
        <div style="font-size:30px;color:#FFFFFF;font-weight:700;letter-spacing:1px;">चित्रस्पर्श</div>
        <div style="font-size:10px;color:#D6A746;letter-spacing:4px;text-transform:uppercase;margin-top:6px;">Capture • Feel • Forever</div>
      </div>
      <div style="padding:30px 28px;">
        <h1 style="margin:0 0 10px;font-size:22px;color:#101014;">${escapeHtml(title)}</h1>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#5c5b63;">${escapeHtml(intro)}</p>
        <table style="width:100%;border-collapse:collapse;background:#FDFBF7;border:1px solid #ece5d8;">
          ${rowsHtml}
        </table>
      </div>
      <div style="background:#F8F5EF;padding:16px 28px;text-align:center;font-size:11px;color:#76747d;">
        चित्रस्पर्श (Chitrasparsh) Photography Studio • Owner: Ajay Sakhare • 8698793720
      </div>
    </div>
  </body>
</html>`;
}

async function sendMailSafe(message) {
  const transporter = getTransporter();
  if (!transporter) {
    return { sent: false, reason: 'SMTP is not configured in backend/.env' };
  }
  try {
    await transporter.sendMail({
      from: CONFIG.smtp.from,
      ...message,
    });
    return { sent: true };
  } catch (err) {
    console.error('[Mailer] Failed to dispatch email:', err?.message || err);
    return { sent: false, reason: err?.message || 'SMTP send failed' };
  }
}

export async function sendOwnerInquiryEmail(inquiry, settings) {
  const to = settings.notification_email || CONFIG.notificationEmail || settings.email;
  const prefix = settings.email_subject_prefix || '[चित्रस्पर्श Booking]';
  const subject = `${prefix} New Inquiry ${inquiry.reference_id} — ${inquiry.name} (${inquiry.service})`;

  const html = buildHtmlEmail({
    title: 'New Photography Booking Inquiry',
    intro: 'A new booking inquiry has been saved in your Chitrasparsh studio database.',
    rows: [
      ['Reference ID', inquiry.reference_id],
      ['Customer Name', inquiry.name],
      ['Mobile Number', inquiry.phone],
      ['Email Address', inquiry.email],
      ['Service', inquiry.service],
      ['Package', inquiry.package_name || 'Not specified'],
      ['Event Date', inquiry.event_date],
      ['Event Location', inquiry.event_location],
      ['Number of Guests', inquiry.guests ? String(inquiry.guests) : 'Not specified'],
      ['Estimated Budget', inquiry.budget],
      ['Requirements', inquiry.requirements || 'None provided'],
      ['Submitted At', new Date(inquiry.created_at).toLocaleString('en-IN')],
    ],
  });

  return sendMailSafe({
    to,
    replyTo: `${inquiry.name.replace(/[\r\n"]/g, '')} <${inquiry.email}>`,
    subject,
    html,
  });
}

export async function sendCustomerConfirmationEmail(inquiry, settings) {
  if (!settings.send_customer_autoreply || !inquiry.email) {
    return { sent: false, reason: 'disabled' };
  }
  const html = buildHtmlEmail({
    title: 'We Received Your Inquiry',
    intro: `Namaste ${inquiry.name}, thank you for contacting चित्रस्पर्श (Chitrasparsh). ${settings.owner_name} will review your date and get back to you within 24 hours.`,
    rows: [
      ['Reference ID', inquiry.reference_id],
      ['Service', inquiry.service],
      ['Event Date', inquiry.event_date],
      ['Event Location', inquiry.event_location],
      ['Studio Contact', `${settings.owner_name} — ${settings.phone}`],
      ['Studio Email', settings.email],
    ],
  });

  return sendMailSafe({
    to: inquiry.email,
    replyTo: settings.email,
    subject: `Thank you for contacting चित्रस्पर्श Photography (${inquiry.reference_id})`,
    html,
  });
}

export async function sendContactEmail(msg, settings) {
  const to = settings.notification_email || CONFIG.notificationEmail || settings.email;
  const html = buildHtmlEmail({
    title: 'New Website Contact Message',
    intro: 'Saved inside Studio Admin → Messages & Subscribers.',
    rows: [
      ['Name', msg.name],
      ['Email', msg.email],
      ['Phone', msg.phone || 'Not provided'],
      ['Topic', msg.subject],
      ['Message', msg.message],
    ],
  });

  return sendMailSafe({
    to,
    replyTo: `${msg.name.replace(/[\r\n"]/g, '')} <${msg.email}>`,
    subject: `[चित्रस्पर्श Contact] ${msg.subject} — ${msg.name}`,
    html,
  });
}

export async function sendTestEmail(toEmail) {
  const html = buildHtmlEmail({
    title: 'SMTP Email Test Successful',
    intro: 'Your Node.js backend Nodemailer SMTP configuration is working properly.',
    rows: [
      ['Recipient', toEmail],
      ['SMTP Host', CONFIG.smtp.host || 'Not set'],
      ['Timestamp', new Date().toLocaleString('en-IN')],
    ],
  });

  return sendMailSafe({
    to: toEmail,
    subject: '[चित्रस्पर्श Test] SMTP Delivery Verification',
    html,
  });
}

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resend } from 'resend';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure server/.env is loaded regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

/**
 * emailService.js
 * Dual-transport transactional email service:
 * 1. Primary (Render / Cloud): Resend REST API over HTTPS/443 when RESEND_API_KEY is set.
 * 2. Local / Fallback: Nodemailer SMTP when SMTP_USER and SMTP_PASS are set.
 */

let resend = null;
let smtpTransporter = null;

function getResendClient() {
  if (resend) return resend;
  const key = process.env.RESEND_API_KEY;
  if (key && key.trim()) {
    resend = new Resend(key.trim());
    return resend;
  }
  return null;
}

function getSmtpTransporter() {
  if (smtpTransporter) return smtpTransporter;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;

  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  return smtpTransporter;
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function isResendConfigured() {
  const key = process.env.RESEND_API_KEY;
  return Boolean(key && typeof key === 'string' && key.trim().length > 0);
}

export function isSmtpConfigured() {
  return Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
}

export function isEmailConfigured() {
  return isResendConfigured() || isSmtpConfigured();
}

export function getEmailProvider() {
  if (isResendConfigured() && isSmtpConfigured()) return 'resend+smtp';
  if (isResendConfigured()) return 'resend';
  if (isSmtpConfigured()) return 'smtp';
  return 'none';
}

/**
 * Startup & health diagnostic verification (never logs secrets).
 */
export async function verifyEmailConfiguration() {
  const provider = getEmailProvider();
  if (isResendConfigured()) {
    getResendClient();
    console.log('[EMAIL] Resend REST API configured: true');
  }
  if (isSmtpConfigured()) {
    try {
      const transporter = getSmtpTransporter();
      await transporter.verify();
      console.log('[EMAIL] SMTP transport verified: true');
      return true;
    } catch (err) {
      console.warn('[EMAIL NOTICE] SMTP verification skipped/failed:', err.message);
      return isResendConfigured();
    }
  }
  if (provider === 'none') {
    console.warn('[EMAIL NOTICE] Neither RESEND_API_KEY nor SMTP credentials are configured.');
    return false;
  }
  return true;
}

export const verifySmtpConfiguration = verifyEmailConfiguration;

function buildEmailPayloads({ name, email, subject, message, timestamp, ipAddress }) {
  const emailSubject = 'New Portfolio Contact — ' + (subject || 'General Inquiry');
  const displayTime = timestamp || new Date().toLocaleString();

  const textContent = [
    'New Portfolio Contact',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Subject: ' + (subject || 'General Inquiry'),
    '',
    'Message:',
    message,
    '',
    '--------------------------------------------------',
    'Received from: Akilesh A — Portfolio Contact',
    'Time: ' + displayTime,
    'IP: ' + (ipAddress || 'Not recorded'),
  ].join('\n');

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject || 'General Inquiry');
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br/>');

  const htmlContent = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <style>',
    '    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #090A0D; color: #F1EEE7; padding: 24px; margin: 0; }',
    '    .card { background: #13161B; border: 1px solid rgba(214, 183, 121, 0.28); border-radius: 14px; padding: 28px; max-width: 600px; margin: 0 auto; }',
    '    .badge { display: inline-block; background: rgba(214, 183, 121, 0.14); color: #D6B779; border: 1px solid rgba(214, 183, 121, 0.35); padding: 4px 12px; border-radius: 99px; font-size: 12px; font-weight: 600; margin-bottom: 16px; letter-spacing: 0.08em; text-transform: uppercase; }',
    '    h2 { color: #F1EEE7; font-size: 20px; margin: 0 0 18px 0; }',
    '    .field { margin-bottom: 14px; }',
    '    .label { color: #CED2D8; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 600; }',
    '    .val { color: #F1EEE7; font-size: 15px; margin-top: 4px; }',
    '    .msg-box { background: #1C2026; border-left: 3px solid #D6B779; padding: 16px; border-radius: 8px; margin: 18px 0; color: #F1EEE7; font-size: 15px; line-height: 1.65; }',
    '    .footer { font-size: 12px; color: #9CA3AF; border-top: 1px solid rgba(206, 210, 216, 0.14); padding-top: 16px; margin-top: 24px; text-align: center; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <div class="card">',
    '    <div class="badge">Portfolio Inquiry</div>',
    '    <h2>New Message Received</h2>',
    '    <div class="field">',
    '      <div class="label">Name</div>',
    '      <div class="val"><strong>' + safeName + '</strong></div>',
    '    </div>',
    '    <div class="field">',
    '      <div class="label">Email (Reply-To)</div>',
    '      <div class="val"><a href="mailto:' + safeEmail + '" style="color: #D6B779; text-decoration: none;">' + safeEmail + '</a></div>',
    '    </div>',
    '    <div class="field">',
    '      <div class="label">Subject</div>',
    '      <div class="val">' + safeSubject + '</div>',
    '    </div>',
    '    <div class="field">',
    '      <div class="label">Message</div>',
    '      <div class="msg-box">' + safeMessage + '</div>',
    '    </div>',
    '    <div class="footer">',
    '      Sent via Akilesh A Portfolio &bull; ' + escapeHtml(displayTime),
    '    </div>',
    '  </div>',
    '</body>',
    '</html>',
  ].join('\n');

  return { emailSubject, textContent, htmlContent };
}

/**
 * Dispatches contact inquiry using Resend REST API first (if configured),
 * with automatic fallback to configured Nodemailer SMTP.
 */
export async function sendContactEmail({ name, email, subject, message, timestamp, ipAddress }) {
  if (!isEmailConfigured()) {
    throw new Error('Email service is not configured on this server.');
  }

  const destinationEmail = process.env.CONTACT_TO || process.env.SMTP_USER || 'akileshanand302006@gmail.com';
  const { emailSubject, textContent, htmlContent } = buildEmailPayloads({
    name,
    email,
    subject,
    message,
    timestamp,
    ipAddress,
  });

  let resendError = null;

  // Attempt 1: Resend REST API (HTTPS/443 — works reliably on Render & Netlify)
  if (isResendConfigured()) {
    try {
      const client = getResendClient();
      const fromAddress = process.env.RESEND_FROM || 'Akilesh Portfolio <onboarding@resend.dev>';
      console.log(`[CONTACT] Sending via Resend API to ${destinationEmail} (Reply-To: ${email})...`);

      const { data, error } = await client.emails.send({
        from: fromAddress,
        to: [destinationEmail],
        replyTo: email,
        subject: emailSubject,
        text: textContent,
        html: htmlContent,
      });

      if (error) {
        throw new Error(error.message || 'Resend rejected email delivery');
      }

      console.log('[CONTACT] Resend accepted message. ID:', data?.id);
      return {
        provider: 'resend',
        id: data?.id,
        messageId: data?.id,
      };
    } catch (err) {
      resendError = err;
      console.error('[CONTACT WARN] Resend attempt failed:', err.message);
      if (!isSmtpConfigured()) {
        throw err;
      }
    }
  }

  // Attempt 2: Nodemailer SMTP (used locally with Gmail App Password or as fallback)
  if (isSmtpConfigured()) {
    const transporter = getSmtpTransporter();
    const smtpUser = process.env.SMTP_USER.trim();
    const fromHeader = process.env.SMTP_FROM || `"Akilesh Portfolio" <${smtpUser}>`;

    console.log(`[CONTACT] Sending via SMTP (${smtpUser}) to ${destinationEmail} (Reply-To: ${email})...`);
    const info = await transporter.sendMail({
      from: fromHeader,
      to: destinationEmail,
      replyTo: email,
      subject: emailSubject,
      text: textContent,
      html: htmlContent,
    });

    console.log('[CONTACT] SMTP accepted message. ID:', info.messageId);
    return {
      provider: 'smtp',
      id: info.messageId,
      messageId: info.messageId,
    };
  }

  throw resendError || new Error('Email delivery failed.');
}

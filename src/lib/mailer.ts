import "server-only";
import nodemailer from "nodemailer";

export const smtpConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_FROM);

/** Sends a plain-text email through the SMTP server configured in the environment (never in the database). */
export async function sendMail(to: string, subject: string, text: string, replyTo?: string) {
  const port = Number(process.env.SMTP_PORT ?? 587);
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  });
  await t.sendMail({ from: process.env.SMTP_FROM, to, subject: subject.replace(/[\r\n]+/g, " ").slice(0, 150), text, replyTo: replyTo && /^[^\s@]+@[^\s@]+$/.test(replyTo) ? replyTo : undefined });
}

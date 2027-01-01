import nodemailer from "nodemailer";
import { CONSTANTS } from "../config/constant";

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = CONSTANTS;

export const isMailConfigured = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const secure = SMTP_PORT === 465;
const transporter = isMailConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure,
      // On other ports, refuse to send unless the connection can be encrypted.
      requireTLS: !secure,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

export const sendMail = async (mail: { to: string; subject: string; text: string; html: string }) => {
  if (!transporter) throw new Error("Email is not set up. Add the SMTP settings to backend/.env.");
  await transporter.sendMail({ from: MAIL_FROM, ...mail });
};

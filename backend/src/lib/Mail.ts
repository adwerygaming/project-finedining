import nodemailer from "nodemailer";

const ZOHO_SMTP_HOST = process.env.ZOHO_SMTP_HOST;
if (!ZOHO_SMTP_HOST) {
    throw new Error("ZOHO_SMTP_HOST is not defined in the environment variables.");
}

const ZOHO_EMAIL = process.env.ZOHO_EMAIL;
if (!ZOHO_EMAIL) {
    throw new Error("ZOHO_EMAIL is not defined in the environment variables.");
}

const ZOHO_PASSWORD = process.env.ZOHO_PASSWORD;
if (!ZOHO_PASSWORD) {
    throw new Error("ZOHO_PASSWORD is not defined in the environment variables.");
}

export const mailTransporter = nodemailer.createTransport({
  host: ZOHO_SMTP_HOST,
  port: 465,
  secure: true,
  auth: {
    user: ZOHO_EMAIL,
    pass: ZOHO_PASSWORD,
  },
});

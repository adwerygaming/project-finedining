import { db } from "@/database/Index";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.ZOHO_SMTP_HOST || "smtp.zoho.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.ZOHO_EMAIL,
    pass: process.env.ZOHO_PASSWORD,
  },
});

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "mysql",
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, url }) => {
            await transporter.sendMail({
                from: `"FancyDining" <${process.env.ZOHO_EMAIL}>`,
                to: user.email,
                subject: "FancyDining - Verify your email address",
                html: `
          <p>Hi ${user.name},</p>
          <p>Click the link below to verify your email address:</p>
          <a href="${url}">Verify Email</a>
        `,
            });
        },
    },
});
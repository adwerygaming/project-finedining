import { config } from "@/Config";
import { db } from "@/database/Index";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt } from "better-auth/plugins";
import nodemailer from "nodemailer";
import * as schemas from "@/database/schema/auth"

const BETTER_AUTH_BASE_URL = process.env.BETTER_AUTH_BASE_URL;
if (!BETTER_AUTH_BASE_URL) {
    throw new Error("BETTER_AUTH_BASE_URL is not defined in the environment variables.");
}

const ZOHO_STMP_HOST = process.env.ZOHO_SMTP_HOST;
if (!ZOHO_STMP_HOST) {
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

const transporter = nodemailer.createTransport({
  host: ZOHO_STMP_HOST,
  port: 465,
  secure: true,
  auth: {
    user: ZOHO_EMAIL,
    pass: ZOHO_PASSWORD,
  },
});

const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:8000").replace(/\/+$/, "");

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "mysql",
        schema: {
            ...schemas
        },
        
    }),
    trustedOrigins: config.allowedOrigins,
    plugins: [
        jwt()
    ],
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
    },
    emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, token }) => {
            const verificationUrl = `${FRONTEND_URL}/verify-email?token=${encodeURIComponent(token)}`;
            await transporter.sendMail({
                from: `"FancyDining" <${ZOHO_EMAIL}>`,
                to: user.email,
                subject: "FancyDining - Verify your email address",
                html: `
          <p>Hi ${user.name},</p>
          <p>Click the link below to verify your email address:</p>
          <a href="${verificationUrl}">Verify Email</a>
        `,
            });
        },
    },
    baseURL: BETTER_AUTH_BASE_URL
});
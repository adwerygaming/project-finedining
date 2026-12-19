import { config } from "@/Config";
import { db } from "@/database/Index";
import * as schemas from "@/database/schema/auth";
import * as schemaRelations from "@/database/schema/relations";
import tags from "@/utils/Tags";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { jwt } from "better-auth/plugins";
import nodemailer from "nodemailer";

const BETTER_AUTH_BASE_URL = process.env.BETTER_AUTH_BASE_URL;
if (!BETTER_AUTH_BASE_URL) {
    throw new Error("BETTER_AUTH_BASE_URL is not defined in the environment variables.");
}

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

const transporter = nodemailer.createTransport({
  host: ZOHO_SMTP_HOST,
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
            user: schemas.userSchema,
            session: schemas.sessionSchema,
            account: schemas.accountSchema,
            verification: schemas.verificationSchema,
            jwks: schemas.jwksSchema,
            ...schemaRelations
        },
    }),
    trustedOrigins: config.allowedOrigins,
    plugins: [
        jwt()
    ],
    emailAndPassword: {
        onExistingUserSignUp: async ({ user }) => {
            const forgotPasswordUrl = `${FRONTEND_URL}/forgot-password`;
            await transporter.sendMail({
                from: `"FancyDining" <${ZOHO_EMAIL}>`,
                to: user.email,
                subject: "FancyDining - Verify your email address",
                html: `
          <p>Hi ${user.name},</p>
          <p>Someone tried to register with your email. If this was you, sign in or <a href="${forgotPasswordUrl}">reset your password</a> instead.</p>
        `,
            });
        },
        enabled: true,
        requireEmailVerification: true,
    },
    emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, token }) => {
            console.log(`[${tags.Debug}] Sending verification email to ${user.email} with token: ${token}`);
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
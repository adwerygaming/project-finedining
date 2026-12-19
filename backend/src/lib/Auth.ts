import { config } from "@/Config";
import { db } from "@/database/Index";
import * as schemas from "@/database/schema/auth";
import * as schemaRelations from "@/database/schema/relations";
import { mailTransporter } from "@/lib/Mail";
import tags from "@/utils/Tags";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, jwt } from "better-auth/plugins";
import { ac, adminRole, cashierRole, customerRole, kitchenRole } from './Roles';

const BETTER_AUTH_BASE_URL = process.env.BETTER_AUTH_BASE_URL;
if (!BETTER_AUTH_BASE_URL) {
    throw new Error("BETTER_AUTH_BASE_URL is not defined in the environment variables.");
}

const FRONTEND_URL = process.env.FRONTEND_URL?.replace(/\/+$/, "");
if (!FRONTEND_URL) {
    throw new Error("FRONTEND_URL is not defined in the environment variables.");
}

// roles: customer, cashier, kitchen, admin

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
        jwt(),
        admin({
            defaultRole: "customer",
            ac,
            roles: {
                customer: customerRole,
                cashier: cashierRole,
                kitchen: kitchenRole,
                admin: adminRole
            }
        })
    ],
    emailAndPassword: {
        onExistingUserSignUp: async ({ user }) => {
            const forgotPasswordUrl = `${FRONTEND_URL}/forgot-password`;
            await mailTransporter.sendMail({
                from: `"FancyDining" <${process.env.ZOHO_EMAIL}>`,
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
            await mailTransporter.sendMail({
                from: `"FancyDining" <${process.env.ZOHO_EMAIL}>`,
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

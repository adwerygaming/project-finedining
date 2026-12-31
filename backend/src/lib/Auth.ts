import { config } from "@/Config";
import { db } from "@/database/Index";
import * as schemas from "@/database/schema/auth";
import * as schemaRelations from "@/database/schema/relations";
import { buildExistingUserEmail, buildVerificationEmail } from "@/lib/EmailTemplates";
import { sendMailSafe } from "@/lib/Mail";
import tags from "@/utils/Tags";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, jwt, openAPI } from "better-auth/plugins";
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
        openAPI({
            disableDefaultReference: true,
        }),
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
            await sendMailSafe({
                to: user.email,
                subject: "Ruang Rasa - Email Sudah Terdaftar",
                html: buildExistingUserEmail({
                    name: user.name,
                    forgotPasswordUrl,
                }),
                context: "AuthExistingSignUp",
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
            await sendMailSafe({
                to: user.email,
                subject: "Ruang Rasa - Verifikasi Alamat Email Anda",
                html: buildVerificationEmail({
                    name: user.name,
                    verificationUrl,
                }),
                context: "AuthVerification",
            });
        },
    },
    baseURL: BETTER_AUTH_BASE_URL
});

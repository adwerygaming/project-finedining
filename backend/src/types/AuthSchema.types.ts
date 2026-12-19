import { accountSchema, jwksSchema, sessionSchema, userSchema, verificationSchema } from "@/database/schema/auth";

// export type Roles = typeof rolesSchema.$inferSelect;

export type User = typeof userSchema.$inferSelect;

export type Session = typeof sessionSchema.$inferSelect;

export type Account = typeof accountSchema.$inferSelect;

export type Verification = typeof verificationSchema.$inferSelect;

export type Jwks = typeof jwksSchema.$inferSelect;

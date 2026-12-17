import { auditLogsSchema, paymentsSchema, reservationsSchema } from "@/database/schema/fancy";
import { relations } from "drizzle-orm/_relations";
import {
    boolean,
    int,
    mysqlEnum,
    mysqlTable,
    text,
    timestamp,
    varchar
} from "drizzle-orm/mysql-core";

// ==========================================
// 1. ENUMS
// ==========================================

export const roleNamesEnum = mysqlEnum("nama_role", ["customer", "admin", "receptionist"]);
export type RoleNames = typeof roleNamesEnum._.data;

// ==========================================
// 2. ROLES & BETTER-AUTH TABLES
// ==========================================

export const rolesSchema = mysqlTable("roles", {
  idRole: int("id_role").autoincrement().primaryKey(),
  namaRole: roleNamesEnum.notNull().unique(),
});

export type Roles = typeof rolesSchema.$inferSelect;

export const userSchema = mysqlTable("user", {
  id: varchar("id", { length: 255 }).primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  // FK: Roles (1) -> User (N)
  idRole: int("id_role").references(() => rolesSchema.idRole, {
    onDelete: "set null",
  }),
});

export type User = typeof userSchema.$inferSelect;

export const sessionSchema = mysqlTable("session", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export type Session = typeof sessionSchema.$inferSelect;

export const accountSchema = mysqlTable("account", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  idToken: text("id_token"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export type Account = typeof accountSchema.$inferSelect;

export const verificationSchema = mysqlTable("verification", {
  id: varchar("id", { length: 255 }).primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export type Verification = typeof verificationSchema.$inferSelect;

export const rolesRelations = relations(rolesSchema, ({ many }) => ({
  users: many(userSchema),
}));

export const userRelations = relations(userSchema, ({ one, many }) => ({
  role: one(rolesSchema, { fields: [userSchema.idRole], references: [rolesSchema.idRole] }),
  sessions: many(sessionSchema),
  accounts: many(accountSchema),
  reservations: many(reservationsSchema),
  payments: many(paymentsSchema),
  auditLogs: many(auditLogsSchema),
}));

export const jwksSchema = mysqlTable("jwks", {
  id: varchar("id", { length: 36 }).primaryKey(),
  publicKey: text("public_key").notNull(),
  privateKey: text("private_key").notNull(),
  createdAt: timestamp("created_at", { fsp: 3 }).notNull(),
  expiresAt: timestamp("expires_at", { fsp: 3 }),
  alg: text("alg"),
  crv: text("crv"),
});

export type Jwks = typeof jwksSchema.$inferSelect;

export const sessionRelations = relations(sessionSchema, ({ one }) => ({
  user: one(userSchema, { fields: [sessionSchema.userId], references: [userSchema.id] }),
}));

export const accountRelations = relations(accountSchema, ({ one }) => ({
  user: one(userSchema, { fields: [accountSchema.userId], references: [userSchema.id] }),
}));
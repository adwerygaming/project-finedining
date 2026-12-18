import { userSchema } from "@/database/schema/auth";
import {
    boolean,
    decimal,
    int,
    mysqlEnum,
    mysqlTable,
    primaryKey,
    text,
    timestamp,
    varchar,
} from "drizzle-orm/mysql-core";

// ==========================================
// 1. ENUMS
// ==========================================

export const tableZonesEnum = mysqlEnum("zona", ["indoor", "outdoor", "vip"]);
export type TableZones = typeof tableZonesEnum._.data;

export const tableStatusesEnum = mysqlEnum("status", ["available", "occupied", "reserved", "maintenance"]);
export type TableStatuses = typeof tableStatusesEnum._.data;

export const reservationStatusesEnum = mysqlEnum("status", ["pending", "confirmed", "seated", "completed", "cancelled", "no_show"]);
export type ReservationStatuses = typeof reservationStatusesEnum._.data;

export const orderTypesEnum = mysqlEnum("tipe_order", ["dine_in", "pre_order"]);
export type OrderTypes = typeof orderTypesEnum._.data;

export const orderStatusEnum = mysqlEnum("status_order", ['draft', 'scheduled', 'cooking', 'served', 'completed', 'cancelled']);
export type OrderStatus = typeof orderStatusEnum._.data;

export const paymentStatusesEnum = mysqlEnum("status_bayar", ["pending", "paid", "failed", "refunded"]);
export type PaymentStatuses = typeof paymentStatusesEnum._.data;

export const paymentMethodsEnum = mysqlEnum("metode", ["cash", "qris", "card"]);
export type PaymentMethods = typeof paymentMethodsEnum._.data;

export const auditLogSourcesEnum = mysqlEnum("sumber_app", ["web", "mobile", "admin", "api"]);
export type AuditLogSources = typeof auditLogSourcesEnum._.data;

export const ingredientUnitsEnum = mysqlEnum("satuan", ["g", "kg", "ml", "l", "pcs"]);
export type IngredientUnits = typeof ingredientUnitsEnum._.data;

export const stockMovementTypesEnum = mysqlEnum("tipe_mutasi", ["in", "out", "adjustment"]);
export type StockMovementTypes = typeof stockMovementTypesEnum._.data;

export const menuCourseEnum = mysqlEnum("course", ["pembuka", "utama", "minuman", "penutup",]);
export type MenuCourse = typeof menuCourseEnum._.data;

// ==========================================
// 2. TABLES & RESERVATIONS
// ==========================================

export const tablesSchema = mysqlTable("tables", {
  id_meja: int("id_meja").autoincrement().primaryKey(),
  no_meja: varchar("no_meja", { length: 50 }).notNull().unique(),
  kapasitas: int("kapasitas").notNull(),
  zona: tableZonesEnum.notNull(),
  status: tableStatusesEnum.notNull().default("available"),
});

export type Tables = typeof tablesSchema.$inferSelect;

export const reservationsSchema = mysqlTable("reservations", {
  id_reservasi: int("id_reservasi").autoincrement().primaryKey(),
  kode_booking: varchar("kode_booking", { length: 100 }).notNull().unique(),
  tgl_jam: timestamp("tgl_jam").notNull(),
  jml_tamu: int("jml_tamu").notNull(),
  status: reservationStatusesEnum.notNull().default("pending"),
  // FKs
  user_id: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "cascade" }),
  id_meja: int("id_meja")
    .notNull()
    .references(() => tablesSchema.id_meja, { onDelete: "restrict" }),
});

export type Reservations = typeof reservationsSchema.$inferSelect;

// ==========================================
// 3. ORDERS, PAYMENTS & AUDIT LOGS
// ==========================================

export const ordersSchema = mysqlTable("orders", {
  id_order: int("id_order").autoincrement().primaryKey(),
  no_order: varchar("no_order", { length: 100 }).notNull().unique(),
  tipe_order: orderTypesEnum.notNull(),
  total_harga: decimal("total_harga", { precision: 12, scale: 2 }).notNull(),
  status: orderStatusEnum.notNull().default("draft"),
  // FK: Reservations (1) -> Orders (1) [Pre_Order]
  id_reservasi: int("id_reservasi")
    .unique()
    .references(() => reservationsSchema.id_reservasi, { onDelete: "set null" }),
  // FK: Tables (1) -> Orders (N) [Melayani]
  id_meja: int("id_meja").references(() => tablesSchema.id_meja, {
    onDelete: "set null",
  }),
});

export type Orders = typeof ordersSchema.$inferSelect;

export const paymentsSchema = mysqlTable("payments", {
  id_bayar: int("id_bayar").autoincrement().primaryKey(),
  status_bayar: paymentStatusesEnum.notNull().default("pending"),
  metode: paymentMethodsEnum.notNull(),
  jml_bayar: decimal("jml_bayar", { precision: 12, scale: 2 }).notNull(),
  timestamp_bayar: timestamp("timestamp_bayar"),
  // FKs
  user_id: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "restrict" }),
  id_order: int("id_order")
    .notNull()
    .references(() => ordersSchema.id_order, { onDelete: "cascade" }),
});

export type Payments = typeof paymentsSchema.$inferSelect;

export const auditLogsSchema = mysqlTable("audit_logs", {
  id_log: int("id_log").autoincrement().primaryKey(),
  sumber_app: auditLogSourcesEnum.notNull(),
  aksi: text("aksi").notNull(),
  waktu: timestamp("waktu").notNull().defaultNow(),
  // FK: User (1) -> Audit_Logs (N)
  user_id: varchar("user_id", { length: 255 }).references(() => userSchema.id, {
    onDelete: "set null",
  }),
});

export type AuditLogs = typeof auditLogsSchema.$inferSelect;

// ==========================================
// 4. CATEGORIES, MENUS, INGREDIENTS & STOCK
// ==========================================

export const categoriesSchema = mysqlTable("categories", {
  id_kategori: int("id_kategori").autoincrement().primaryKey(),
  nama_kategori: varchar("nama_kategori", { length: 100 }).notNull(),
  deskripsi: text("deskripsi"),
  harga_paket: decimal("harga_paket", { precision: 12, scale: 2 })
    .notNull()
    .default("0.00"),
});

export type Categories = typeof categoriesSchema.$inferSelect;

export const menusSchema = mysqlTable("menus", {
  id_menu: int("id_menu").autoincrement().primaryKey(),
  nama_menu: varchar("nama_menu", { length: 150 }).notNull(),
  course: menuCourseEnum.notNull(),
  harga: decimal("harga", { precision: 12, scale: 2 }).default("0.00"),
  tersedia: boolean("tersedia").notNull().default(true),
  id_kategori: int("id_kategori")
    .notNull()
    .references(() => categoriesSchema.id_kategori, { onDelete: "cascade" }),
});

export type Menus = typeof menusSchema.$inferSelect;

export const ingredientsSchema = mysqlTable("ingredients", {
  id_bahan: int("id_bahan").autoincrement().primaryKey(),
  nama_bahan: varchar("nama_bahan", { length: 255 }).notNull().unique(),
  satuan: ingredientUnitsEnum.notNull(),
  stok_saat_ini: decimal("stok_saat_ini", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
});

export type Ingredients = typeof ingredientsSchema.$inferSelect;

export const stockMovementsSchema = mysqlTable("stock_movements", {
  id_mutasi: int("id_mutasi").autoincrement().primaryKey(),
  tanggal: timestamp("tanggal").notNull().defaultNow(),
  tipe_mutasi: stockMovementTypesEnum.notNull(),
  jumlah: decimal("jumlah", { precision: 10, scale: 2 }).notNull(),
  // FKs
  id_bahan: int("id_bahan")
    .notNull()
    .references(() => ingredientsSchema.id_bahan, { onDelete: "cascade" }),
  id_order: int("id_order").references(() => ordersSchema.id_order, {
    onDelete: "set null",
  }),
});

export type StockMovements = typeof stockMovementsSchema.$inferSelect;

// ==========================================
// 5. M:N JUNCTION TABLES (MEMUAT & RESEP)
// ==========================================

// Orders (M) <-> Menus (N) [Memuat]
export const orderItemsSchema = mysqlTable(
  "order_items",
  {
    id_order: int("id_order")
      .notNull()
      .references(() => ordersSchema.id_order, { onDelete: "cascade" }),
    id_menu: int("id_menu")
      .notNull()
      .references(() => menusSchema.id_menu, { onDelete: "restrict" }),
    qty: int("qty").notNull(),
    subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.id_order, table.id_menu] })]
);

export type OrderItems = typeof orderItemsSchema.$inferSelect;

// Menus (M) <-> Ingredients (N) [Resep]
export const recipesSchema = mysqlTable(
  "recipes",
  {
    id_menu: int("id_menu")
      .notNull()
      .references(() => menusSchema.id_menu, { onDelete: "cascade" }),
    id_bahan: int("id_bahan")
      .notNull()
      .references(() => ingredientsSchema.id_bahan, { onDelete: "cascade" }),
    takaran: decimal("takaran", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.id_menu, table.id_bahan] })]
);

export type Recipes = typeof recipesSchema.$inferSelect;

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
  idMeja: int("id_meja").autoincrement().primaryKey(),
  noMeja: varchar("no_meja", { length: 50 }).notNull().unique(),
  kapasitas: int("kapasitas").notNull(),
  zona: tableZonesEnum.notNull(),
  status: tableStatusesEnum.notNull().default("available"),
});

export type Tables = typeof tablesSchema.$inferSelect;

export const reservationsSchema = mysqlTable("reservations", {
  idReservasi: int("id_reservasi").autoincrement().primaryKey(),
  kodeBooking: varchar("kode_booking", { length: 100 }).notNull().unique(),
  tglJam: timestamp("tgl_jam").notNull(),
  jmlTamu: int("jml_tamu").notNull(),
  status: reservationStatusesEnum.notNull().default("pending"),
  // FKs
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "cascade" }),
  idMeja: int("id_meja")
    .notNull()
    .references(() => tablesSchema.idMeja, { onDelete: "restrict" }),
});

export type Reservations = typeof reservationsSchema.$inferSelect;

// ==========================================
// 3. ORDERS, PAYMENTS & AUDIT LOGS
// ==========================================

export const ordersSchema = mysqlTable("orders", {
  idOrder: int("id_order").autoincrement().primaryKey(),
  noOrder: varchar("no_order", { length: 100 }).notNull().unique(),
  tipeOrder: orderTypesEnum.notNull(),
  totalHarga: decimal("total_harga", { precision: 12, scale: 2 }).notNull(),
  status: orderStatusEnum.notNull().default("draft"),
  // FK: Reservations (1) -> Orders (1) [Pre_Order]
  idReservasi: int("id_reservasi")
    .unique()
    .references(() => reservationsSchema.idReservasi, { onDelete: "set null" }),
  // FK: Tables (1) -> Orders (N) [Melayani]
  idMeja: int("id_meja").references(() => tablesSchema.idMeja, {
    onDelete: "set null",
  }),
});

export type Orders = typeof ordersSchema.$inferSelect;

export const paymentsSchema = mysqlTable("payments", {
  idBayar: int("id_bayar").autoincrement().primaryKey(),
  statusBayar: paymentStatusesEnum.notNull().default("pending"),
  metode: paymentMethodsEnum.notNull(),
  jmlBayar: decimal("jml_bayar", { precision: 12, scale: 2 }).notNull(),
  timestampBayar: timestamp("timestamp_bayar"),
  // FKs
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => userSchema.id, { onDelete: "restrict" }),
  idOrder: int("id_order")
    .notNull()
    .references(() => ordersSchema.idOrder, { onDelete: "cascade" }),
});

export type Payments = typeof paymentsSchema.$inferSelect;

export const auditLogsSchema = mysqlTable("audit_logs", {
  idLog: int("id_log").autoincrement().primaryKey(),
  sumberApp: auditLogSourcesEnum.notNull(),
  aksi: text("aksi").notNull(),
  waktu: timestamp("waktu").notNull().defaultNow(),
  // FK: User (1) -> Audit_Logs (N)
  userId: varchar("user_id", { length: 255 }).references(() => userSchema.id, {
    onDelete: "set null",
  }),
});

export type AuditLogs = typeof auditLogsSchema.$inferSelect;

// ==========================================
// 4. CATEGORIES, MENUS, INGREDIENTS & STOCK
// ==========================================

export const categoriesSchema = mysqlTable("categories", {
  idKategori: int("id_kategori").autoincrement().primaryKey(),
  namaKategori: varchar("nama_kategori", { length: 100 }).notNull(),
  deskripsi: text("deskripsi"),
  hargaPaket: decimal("harga_paket", { precision: 12, scale: 2 })
    .notNull()
    .default("0.00"),
});

export type Categories = typeof categoriesSchema.$inferSelect;

export const menusSchema = mysqlTable("menus", {
  idMenu: int("id_menu").autoincrement().primaryKey(),
  namaMenu: varchar("nama_menu", { length: 150 }).notNull(),
  course: menuCourseEnum.notNull(),
  harga: decimal("harga", { precision: 12, scale: 2 }).default("0.00"),
  tersedia: boolean("tersedia").notNull().default(true),
  idKategori: int("id_kategori")
    .notNull()
    .references(() => categoriesSchema.idKategori, { onDelete: "cascade" }),
});

export type Menus = typeof menusSchema.$inferSelect;

export const ingredientsSchema = mysqlTable("ingredients", {
  idBahan: int("id_bahan").autoincrement().primaryKey(),
  namaBahan: varchar("nama_bahan", { length: 255 }).notNull().unique(),
  satuan: ingredientUnitsEnum.notNull(),
  stokSaatIni: decimal("stok_saat_ini", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
});

export type Ingredients = typeof ingredientsSchema.$inferSelect;

export const stockMovementsSchema = mysqlTable("stock_movements", {
  idMutasi: int("id_mutasi").autoincrement().primaryKey(),
  tanggal: timestamp("tanggal").notNull().defaultNow(),
  tipeMutasi: stockMovementTypesEnum.notNull(),
  jumlah: decimal("jumlah", { precision: 10, scale: 2 }).notNull(),
  // FKs
  idBahan: int("id_bahan")
    .notNull()
    .references(() => ingredientsSchema.idBahan, { onDelete: "cascade" }),
  idOrder: int("id_order").references(() => ordersSchema.idOrder, {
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
    idOrder: int("id_order")
      .notNull()
      .references(() => ordersSchema.idOrder, { onDelete: "cascade" }),
    idMenu: int("id_menu")
      .notNull()
      .references(() => menusSchema.idMenu, { onDelete: "restrict" }),
    qty: int("qty").notNull(),
    subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.idOrder, table.idMenu] })]
);

export type OrderItems = typeof orderItemsSchema.$inferSelect;

// Menus (M) <-> Ingredients (N) [Resep]
export const recipesSchema = mysqlTable(
  "recipes",
  {
    idMenu: int("id_menu")
      .notNull()
      .references(() => menusSchema.idMenu, { onDelete: "cascade" }),
    idBahan: int("id_bahan")
      .notNull()
      .references(() => ingredientsSchema.idBahan, { onDelete: "cascade" }),
    takaran: decimal("takaran", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.idMenu, table.idBahan] })]
);

export type Recipes = typeof recipesSchema.$inferSelect;
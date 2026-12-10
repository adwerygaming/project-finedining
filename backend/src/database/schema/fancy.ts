import { user } from "@/database/schema/auth";
import { relations } from "drizzle-orm/_relations";
import {
    boolean,
    decimal,
    int,
    mysqlTable,
    primaryKey,
    text,
    timestamp,
    varchar,
} from "drizzle-orm/mysql-core";

// ==========================================
// 2. TABLES & RESERVATIONS
// ==========================================

export const tables = mysqlTable("tables", {
  idMeja: int("id_meja").autoincrement().primaryKey(),
  noMeja: varchar("no_meja", { length: 50 }).notNull().unique(),
  kapasitas: int("kapasitas").notNull(),
  zona: varchar("zona", { length: 100 }).notNull(),
  status: varchar("status", { length: 50 }).notNull().default("available"),
});

export const reservations = mysqlTable("reservations", {
  idReservasi: int("id_reservasi").autoincrement().primaryKey(),
  kodeBooking: varchar("kode_booking", { length: 100 }).notNull().unique(),
  tglJam: timestamp("tgl_jam").notNull(),
  jmlTamu: int("jml_tamu").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  // FKs
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  idMeja: int("id_meja")
    .notNull()
    .references(() => tables.idMeja, { onDelete: "restrict" }),
});

// ==========================================
// 3. ORDERS, PAYMENTS & AUDIT LOGS
// ==========================================

export const orders = mysqlTable("orders", {
  idOrder: int("id_order").autoincrement().primaryKey(),
  noOrder: varchar("no_order", { length: 100 }).notNull().unique(),
  tipeOrder: varchar("tipe_order", { length: 50 }).notNull(), // e.g., "dine_in", "pre_order"
  totalHarga: decimal("total_harga", { precision: 12, scale: 2 }).notNull(),
  // FK: Reservations (1) -> Orders (1) [Pre_Order]
  idReservasi: int("id_reservasi")
    .unique()
    .references(() => reservations.idReservasi, { onDelete: "set null" }),
  // FK: Tables (1) -> Orders (N) [Melayani]
  idMeja: int("id_meja").references(() => tables.idMeja, {
    onDelete: "set null",
  }),
});

export const payments = mysqlTable("payments", {
  idBayar: int("id_bayar").autoincrement().primaryKey(),
  statusBayar: varchar("status_bayar", { length: 50 }).notNull().default("pending"),
  metode: varchar("metode", { length: 50 }).notNull(),
  jmlBayar: decimal("jml_bayar", { precision: 12, scale: 2 }).notNull(),
  // FKs
  userId: varchar("user_id", { length: 255 })
    .notNull()
    .references(() => user.id, { onDelete: "restrict" }),
  idOrder: int("id_order")
    .notNull()
    .references(() => orders.idOrder, { onDelete: "cascade" }),
});

export const auditLogs = mysqlTable("audit_logs", {
  idLog: int("id_log").autoincrement().primaryKey(),
  sumberApp: varchar("sumber_app", { length: 100 }).notNull(),
  aksi: text("aksi").notNull(),
  waktu: timestamp("waktu").notNull().defaultNow(),
  // FK: User (1) -> Audit_Logs (N)
  userId: varchar("user_id", { length: 255 }).references(() => user.id, {
    onDelete: "set null",
  }),
});

// ==========================================
// 4. CATEGORIES, MENUS, INGREDIENTS & STOCK
// ==========================================

export const categories = mysqlTable("categories", {
  idKategori: int("id_kategori").autoincrement().primaryKey(),
  namaKategori: varchar("nama_kategori", { length: 100 }).notNull().unique(),
});

export const menus = mysqlTable("menus", {
  idMenu: int("id_menu").autoincrement().primaryKey(),
  namaMenu: varchar("nama_menu", { length: 255 }).notNull(),
  harga: decimal("harga", { precision: 12, scale: 2 }).notNull(),
  tersedia: boolean("tersedia").notNull().default(true),
  // FK: Categories (1) -> Menus (N)
  idKategori: int("id_kategori")
    .notNull()
    .references(() => categories.idKategori, { onDelete: "restrict" }),
});

export const ingredients = mysqlTable("ingredients", {
  idBahan: int("id_bahan").autoincrement().primaryKey(),
  namaBahan: varchar("nama_bahan", { length: 255 }).notNull().unique(),
  satuan: varchar("satuan", { length: 50 }).notNull(),
  stokSaatIni: decimal("stok_saat_ini", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
});

export const stockMovements = mysqlTable("stock_movements", {
  idMutasi: int("id_mutasi").autoincrement().primaryKey(),
  tanggal: timestamp("tanggal").notNull().defaultNow(),
  tipeMutasi: varchar("tipe_mutasi", { length: 50 }).notNull(), // e.g., "in", "out", "adjustment"
  jumlah: decimal("jumlah", { precision: 10, scale: 2 }).notNull(),
  // FKs
  idBahan: int("id_bahan")
    .notNull()
    .references(() => ingredients.idBahan, { onDelete: "cascade" }),
  idOrder: int("id_order").references(() => orders.idOrder, {
    onDelete: "set null",
  }),
});
// ==========================================
// 5. M:N JUNCTION TABLES (MEMUAT & RESEP)
// ==========================================

// Orders (M) <-> Menus (N) [Memuat]
export const orderItems = mysqlTable(
  "order_items",
  {
    idOrder: int("id_order")
      .notNull()
      .references(() => orders.idOrder, { onDelete: "cascade" }),
    idMenu: int("id_menu")
      .notNull()
      .references(() => menus.idMenu, { onDelete: "restrict" }),
    qty: int("qty").notNull(),
    subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.idOrder, table.idMenu] })]
);

// Menus (M) <-> Ingredients (N) [Resep]
export const recipes = mysqlTable(
  "recipes",
  {
    idMenu: int("id_menu")
      .notNull()
      .references(() => menus.idMenu, { onDelete: "cascade" }),
    idBahan: int("id_bahan")
      .notNull()
      .references(() => ingredients.idBahan, { onDelete: "cascade" }),
    takaran: decimal("takaran", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.idMenu, table.idBahan] })]
);

// ==========================================
// 6. DRIZZLE RELATIONS
// ==========================================

export const tablesRelations = relations(tables, ({ many }) => ({
  reservations: many(reservations),
  orders: many(orders),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  user: one(user, { fields: [reservations.userId], references: [user.id] }),
  table: one(tables, {
    fields: [reservations.idMeja],
    references: [tables.idMeja],
  }),
  preOrder: one(orders, {
    fields: [reservations.idReservasi],
    references: [orders.idReservasi],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  reservation: one(reservations, {
    fields: [orders.idReservasi],
    references: [reservations.idReservasi],
  }),
  table: one(tables, { fields: [orders.idMeja], references: [tables.idMeja] }),
  payments: many(payments),
  orderItems: many(orderItems),
  stockMovements: many(stockMovements),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(user, { fields: [payments.userId], references: [user.id] }),
  order: one(orders, { fields: [payments.idOrder], references: [orders.idOrder] }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(user, { fields: [auditLogs.userId], references: [user.id] }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  menus: many(menus),
}));

export const menusRelations = relations(menus, ({ one, many }) => ({
  category: one(categories, {
    fields: [menus.idKategori],
    references: [categories.idKategori],
  }),
  orderItems: many(orderItems),
  recipes: many(recipes),
}));

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  recipes: many(recipes),
  stockMovements: many(stockMovements),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  ingredient: one(ingredients, {
    fields: [stockMovements.idBahan],
    references: [ingredients.idBahan],
  }),
  order: one(orders, {
    fields: [stockMovements.idOrder],
    references: [orders.idOrder],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.idOrder],
    references: [orders.idOrder],
  }),
  menu: one(menus, { fields: [orderItems.idMenu], references: [menus.idMenu] }),
}));

export const recipesRelations = relations(recipes, ({ one }) => ({
  menu: one(menus, { fields: [recipes.idMenu], references: [menus.idMenu] }),
  ingredient: one(ingredients, {
    fields: [recipes.idBahan],
    references: [ingredients.idBahan],
  }),
}));
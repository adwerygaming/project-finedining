import {
  accountSchema,
  rolesSchema,
  sessionSchema,
  userSchema,
} from "@/database/schema/auth";
import {
  auditLogsSchema,
  categoriesSchema,
  ingredientsSchema,
  menusSchema,
  orderItemsSchema,
  ordersSchema,
  paymentsSchema,
  recipesSchema,
  reservationsSchema,
  stockMovementsSchema,
  tablesSchema,
} from "@/database/schema/fancy";
import { defineRelations } from "drizzle-orm";

export const relations = defineRelations(
  {
    rolesSchema,
    userSchema,
    sessionSchema,
    accountSchema,
    tablesSchema,
    reservationsSchema,
    ordersSchema,
    paymentsSchema,
    auditLogsSchema,
    categoriesSchema,
    menusSchema,
    ingredientsSchema,
    stockMovementsSchema,
    orderItemsSchema,
    recipesSchema,
  },
  (r) => ({
    rolesSchema: {
      users: r.many.userSchema(),
    },
    userSchema: {
      role: r.one.rolesSchema({
        from: r.userSchema.idRole,
        to: r.rolesSchema.idRole,
      }),
      sessions: r.many.sessionSchema(),
      accounts: r.many.accountSchema(),
      reservations: r.many.reservationsSchema(),
      payments: r.many.paymentsSchema(),
      auditLogs: r.many.auditLogsSchema(),
    },
    sessionSchema: {
      user: r.one.userSchema({
        from: r.sessionSchema.userId,
        to: r.userSchema.id,
      }),
    },
    accountSchema: {
      user: r.one.userSchema({
        from: r.accountSchema.userId,
        to: r.userSchema.id,
      }),
    },
    tablesSchema: {
      reservations: r.many.reservationsSchema(),
      orders: r.many.ordersSchema(),
    },
    reservationsSchema: {
      user: r.one.userSchema({
        from: r.reservationsSchema.user_id,
        to: r.userSchema.id,
      }),
      table: r.one.tablesSchema({
        from: r.reservationsSchema.id_meja,
        to: r.tablesSchema.id_meja,
      }),
      preOrder: r.one.ordersSchema({
        from: r.reservationsSchema.id_reservasi,
        to: r.ordersSchema.id_reservasi,
      }),
    },
    ordersSchema: {
      reservation: r.one.reservationsSchema({
        from: r.ordersSchema.id_reservasi,
        to: r.reservationsSchema.id_reservasi,
      }),
      table: r.one.tablesSchema({
        from: r.ordersSchema.id_meja,
        to: r.tablesSchema.id_meja,
      }),
      payments: r.many.paymentsSchema(),
      orderItems: r.many.orderItemsSchema(),
      stockMovements: r.many.stockMovementsSchema(),
    },
    paymentsSchema: {
      user: r.one.userSchema({
        from: r.paymentsSchema.user_id,
        to: r.userSchema.id,
      }),
      order: r.one.ordersSchema({
        from: r.paymentsSchema.id_order,
        to: r.ordersSchema.id_order,
      }),
    },
    auditLogsSchema: {
      user: r.one.userSchema({
        from: r.auditLogsSchema.user_id,
        to: r.userSchema.id,
      }),
    },
    categoriesSchema: {
      menus: r.many.menusSchema(),
    },
    menusSchema: {
      category: r.one.categoriesSchema({
        from: r.menusSchema.id_kategori,
        to: r.categoriesSchema.id_kategori,
      }),
      orderItems: r.many.orderItemsSchema(),
      recipes: r.many.recipesSchema(),
    },
    ingredientsSchema: {
      recipes: r.many.recipesSchema(),
      stockMovements: r.many.stockMovementsSchema(),
    },
    stockMovementsSchema: {
      ingredient: r.one.ingredientsSchema({
        from: r.stockMovementsSchema.id_bahan,
        to: r.ingredientsSchema.id_bahan,
      }),
      order: r.one.ordersSchema({
        from: r.stockMovementsSchema.id_order,
        to: r.ordersSchema.id_order,
      }),
    },
    orderItemsSchema: {
      order: r.one.ordersSchema({
        from: r.orderItemsSchema.id_order,
        to: r.ordersSchema.id_order,
      }),
      menu: r.one.menusSchema({
        from: r.orderItemsSchema.id_menu,
        to: r.menusSchema.id_menu,
      }),
    },
    recipesSchema: {
      menu: r.one.menusSchema({
        from: r.recipesSchema.id_menu,
        to: r.menusSchema.id_menu,
      }),
      ingredient: r.one.ingredientsSchema({
        from: r.recipesSchema.id_bahan,
        to: r.ingredientsSchema.id_bahan,
      }),
    },
  })
);

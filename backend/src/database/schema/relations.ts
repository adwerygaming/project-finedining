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
        from: r.reservationsSchema.userId,
        to: r.userSchema.id,
      }),
      table: r.one.tablesSchema({
        from: r.reservationsSchema.idMeja,
        to: r.tablesSchema.idMeja,
      }),
      preOrder: r.one.ordersSchema({
        from: r.reservationsSchema.idReservasi,
        to: r.ordersSchema.idReservasi,
      }),
    },
    ordersSchema: {
      reservation: r.one.reservationsSchema({
        from: r.ordersSchema.idReservasi,
        to: r.reservationsSchema.idReservasi,
      }),
      table: r.one.tablesSchema({
        from: r.ordersSchema.idMeja,
        to: r.tablesSchema.idMeja,
      }),
      payments: r.many.paymentsSchema(),
      orderItems: r.many.orderItemsSchema(),
      stockMovements: r.many.stockMovementsSchema(),
    },
    paymentsSchema: {
      user: r.one.userSchema({
        from: r.paymentsSchema.userId,
        to: r.userSchema.id,
      }),
      order: r.one.ordersSchema({
        from: r.paymentsSchema.idOrder,
        to: r.ordersSchema.idOrder,
      }),
    },
    auditLogsSchema: {
      user: r.one.userSchema({
        from: r.auditLogsSchema.userId,
        to: r.userSchema.id,
      }),
    },
    categoriesSchema: {
      menus: r.many.menusSchema(),
    },
    menusSchema: {
      category: r.one.categoriesSchema({
        from: r.menusSchema.idKategori,
        to: r.categoriesSchema.idKategori,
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
        from: r.stockMovementsSchema.idBahan,
        to: r.ingredientsSchema.idBahan,
      }),
      order: r.one.ordersSchema({
        from: r.stockMovementsSchema.idOrder,
        to: r.ordersSchema.idOrder,
      }),
    },
    orderItemsSchema: {
      order: r.one.ordersSchema({
        from: r.orderItemsSchema.idOrder,
        to: r.ordersSchema.idOrder,
      }),
      menu: r.one.menusSchema({
        from: r.orderItemsSchema.idMenu,
        to: r.menusSchema.idMenu,
      }),
    },
    recipesSchema: {
      menu: r.one.menusSchema({
        from: r.recipesSchema.idMenu,
        to: r.menusSchema.idMenu,
      }),
      ingredient: r.one.ingredientsSchema({
        from: r.recipesSchema.idBahan,
        to: r.ingredientsSchema.idBahan,
      }),
    },
  })
);

import {
    auditLogSourcesEnum,
    auditLogsSchema,
    categoriesSchema,
    ingredientsSchema,
    ingredientUnitsEnum,
    menuCourseEnum,
    menusSchema,
    orderItemsSchema,
    ordersSchema,
    orderStatusEnum,
    orderTypesEnum,
    paymentMethodsEnum,
    paymentsSchema,
    paymentStatusesEnum,
    recipesSchema,
    reservationsSchema,
    reservationStatusesEnum,
    stockMovementsSchema,
    stockMovementTypesEnum,
    tablesSchema,
    tableStatusesEnum,
    tableZonesEnum,
} from "@/database/schema/fancy";

// ==========================================
// 1. ENUM TYPES
// ==========================================

export type TableZones = typeof tableZonesEnum._.data;
export type TableStatuses = typeof tableStatusesEnum._.data;
export type ReservationStatuses = typeof reservationStatusesEnum._.data;
export type OrderTypes = typeof orderTypesEnum._.data;
export type OrderStatus = typeof orderStatusEnum._.data;
export type PaymentStatuses = typeof paymentStatusesEnum._.data;
export type PaymentMethods = typeof paymentMethodsEnum._.data;
export type AuditLogSources = typeof auditLogSourcesEnum._.data;
export type IngredientUnits = typeof ingredientUnitsEnum._.data;
export type StockMovementTypes = typeof stockMovementTypesEnum._.data;
export type MenuCourse = typeof menuCourseEnum._.data;

// ==========================================
// 2. TABLE TYPES
// ==========================================

export type Tables = typeof tablesSchema.$inferSelect;
export type Reservations = typeof reservationsSchema.$inferSelect;
export type Orders = typeof ordersSchema.$inferSelect;
export type Payments = typeof paymentsSchema.$inferSelect;
export type AuditLogs = typeof auditLogsSchema.$inferSelect;
export type Categories = typeof categoriesSchema.$inferSelect;
export type Menus = typeof menusSchema.$inferSelect;
export type Ingredients = typeof ingredientsSchema.$inferSelect;
export type StockMovements = typeof stockMovementsSchema.$inferSelect;
export type OrderItems = typeof orderItemsSchema.$inferSelect;
export type Recipes = typeof recipesSchema.$inferSelect;

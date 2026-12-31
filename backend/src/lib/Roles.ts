import { createAccessControl } from "better-auth/plugins";

const statement = {
    reservation: ["read", "create", "update", "delete", "cancel"],
    order: ["read", "create", "update", "delete"],
    payment: ["read", "create", "update", "delete"],
    menu: ["read", "create", "update", "delete"],
    category: ["read", "create", "update", "delete"],
    ingredient: ["read", "create", "update", "delete"],
    themes: ["read", "create", "update", "delete"],
    tables: ["read", "create", "update", "delete"],
    stock: ["read", "create", "update", "delete"],
    auditLog: ["read"],
} as const;

export const ac = createAccessControl(statement);

export const customerRole = ac.newRole({
    reservation: ["read", "create", "cancel"],
    order: ["read", "create"],
    payment: ["read", "create"],
    tables: ["read"],
    themes: ["read"],
    menu: ["read"],
    category: ["read"]
});

export const cashierRole = ac.newRole({
    reservation: ["read", "create", "update", "cancel"],
    tables: ["read"],
    order: ["read", "create", "update"],
    payment: ["read", "create", "update"]
});

export const kitchenRole = ac.newRole({
    order: ["read", "update"],
    menu: ["read"],
    tables: ["read"],
    category: ["read"]
});

export const adminRole = ac.newRole({
    ...statement
});

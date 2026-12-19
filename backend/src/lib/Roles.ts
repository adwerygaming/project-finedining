import { createAccessControl } from "better-auth/plugins";

const statement = {
    reservation: ["read", "create", "update", "delete"],
    order: ["read", "create", "update", "delete"],
    payment: ["read", "create", "update", "delete"],
    menu: ["read", "create", "update", "delete"],
    category: ["read", "create", "update", "delete"],
    ingredient: ["read", "create", "update", "delete"],
    stock: ["read", "create", "update", "delete"],
    auditLog: ["read"],
}

export const ac = createAccessControl(statement);

export const userRole = ac.newRole({
    reservation: ["read", "create"],
    order: ["read", "create"],
    payment: ["read", "create"],
    menu: ["read"],
    category: ["read"]
})

export const cashierRole = ac.newRole({
    reservation: ["read", "create", "update"],
    order: ["read", "create", "update"],
    payment: ["read", "create", "update"]
})

export const kitchenRole = ac.newRole({
    order: ["read", "update"],
    menu: ["read"],
    category: ["read"]
})

export const adminRole = ac.newRole({
    ...statement
})
import { auth } from "@/lib/Auth";

export type PermissionInput = NonNullable<
    Parameters<typeof auth.api.userHasPermission>[0]
>["body"]["permissions"];
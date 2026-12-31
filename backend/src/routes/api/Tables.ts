import { tablesSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";
import { createSelectSchema } from "drizzle-orm/zod";
import type { Response } from "express";
import { z } from "zod";

export default {
    openapi: {
        GET: {
            summary: "Get all tables",
            description: "Returns a list of all tables in the system.",
            auth: "session",
            responses: {
                200: {
                    description: "List of tables",
                    schema: z.object({
                        data: z.array(createSelectSchema(tablesSchema))
                    }),
                },
                401: {
                    description: "Unauthorized",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                403: {
                    description: "Forbidden",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
            },
        }
    },
    GET: async (req, res): Promise<Response> => {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const perms = await auth.api.userHasPermission({
            headers: fromNodeHeaders(req.headers),
            body: {
                permissions: { tables: ["read"] },
                role: "admin"
            }
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const tables = await FinediningService.tables.fetchAll();

        return res.json({ data: tables });
    }
} satisfies RouteLayout;

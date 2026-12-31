import { tablesSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import { fromNodeHeaders } from "better-auth/node";
import { createSelectSchema } from "drizzle-orm/zod";
import type { Response } from "express";
import moment from "moment";
import { z } from "zod";

const checkAvailibilityPayloadSchema = z.object({
    date: z.string().datetime(),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    tableId: z.number().int().min(1),
});

export default {
    openapi: {
        GET: {
            summary: "Get available tables",
            description: "Returns a list of available tables for the current date and time.",
            auth: "session",
            responses: {
                200: {
                    description: "List of available tables",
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
        },
        POST: {
            summary: "Check table availability",
            description: "Checks if a specific table is available at a given date and time.",
            auth: "session",
            requestBody: checkAvailibilityPayloadSchema,
            responses: {
                200: {
                    description: "Availability status of the table",
                    schema: z.object({
                        isTaken: z.boolean(),
                    }),
                },
                400: {
                    description: "Invalid payload",
                    schema: z.object({
                        message: z.string(),
                        errors: z.record(z.string(), z.unknown()),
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
            }
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const tables = await FinediningService.tables.getAvailable();
        return res.json({ data: tables });
    },

    POST: async (req, res): Promise<Response> => {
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
            }
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const payload = await req.body;

        console.log(payload);

        const skena = checkAvailibilityPayloadSchema.safeParse(payload);
        if (!skena.success) {
            return res.status(400).json({ message: "Invalid payload", errors: z.treeifyError(skena.error) });
        }

        const data = skena.data;
        
        const convetedDate = moment(data.date).toDate();
        const convertedTime = moment(data.time, "HH:mm").toDate();
        const isTaken = await FinediningService.reservation.isTableTaken({
            tableId: data.tableId,
            date: convetedDate,
            time: convertedTime,
        });

        console.log(`[${tags.Debug}] Table ${data.tableId} is ${isTaken ? "taken" : "available"} at ${data.date} ${data.time}`);

        return res.json({ isTaken });
    }
} satisfies RouteLayout;

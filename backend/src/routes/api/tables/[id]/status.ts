import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        PATCH: {
            summary: "Update table status",
            description: "Updates the operational status of a table by ID.",
            auth: "session",
            params: {
                id: { description: "Table ID", example: "IND-01" },
            },
            responses: {
                200: {
                    description: "Table status updated",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    PATCH: async (_req, res): Promise<Response> => {
        // TODO: Implement updating table status
        return res.json({ message: "Update table status" });
    },
} satisfies RouteLayout;

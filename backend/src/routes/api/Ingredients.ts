import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        GET: {
            summary: "List ingredients and current stock",
            description: "Returns ingredients along with their current inventory levels.",
            auth: "session",
            responses: {
                200: {
                    description: "Ingredients retrieved",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    GET: async (_req, res): Promise<Response> => {
        // TODO: Implement listing ingredients and current stock
        return res.json({ message: "List ingredients and current stock" });
    },
} satisfies RouteLayout;

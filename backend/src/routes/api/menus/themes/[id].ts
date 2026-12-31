import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        GET: {
            summary: "Get menu theme details by ID",
            description: "Returns a menu theme and its included courses by ID.",
            auth: "none",
            params: {
                id: { description: "Menu theme ID", example: "1" },
            },
            responses: {
                200: {
                    description: "Menu theme retrieved",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    GET: async (_req, res): Promise<Response> => {
        // TODO: Implement getting menu theme details by ID
        return res.json({ message: "Get menu theme details by ID" });
    },
} satisfies RouteLayout;

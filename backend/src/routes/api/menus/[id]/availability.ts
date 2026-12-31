import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        PATCH: {
            summary: "Toggle menu item availability",
            description: "Updates the availability status of a menu item by ID.",
            auth: "session",
            params: {
                id: { description: "Menu item ID", example: "1" },
            },
            responses: {
                200: {
                    description: "Menu availability updated",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    PATCH: async (_req, res): Promise<Response> => {
        // TODO: Implement toggling menu item availability
        return res.json({ message: "Toggle menu item availability" });
    },
} satisfies RouteLayout;

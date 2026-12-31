import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        PATCH: {
            summary: "Update reservation status",
            description: "Updates the status of a reservation by ID.",
            auth: "session",
            params: {
                id: { description: "Reservation ID", example: "1" },
            },
            responses: {
                200: {
                    description: "Reservation status updated",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    PATCH: async (_req, res): Promise<Response> => {
        // TODO: Implement updating reservation status
        return res.json({ message: "Update reservation status" });
    },
} satisfies RouteLayout;

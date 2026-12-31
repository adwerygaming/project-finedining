import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        POST: {
            summary: "Record ingredient stock movement",
            description: "Logs an incoming, outgoing, or adjustment stock movement for an ingredient.",
            auth: "session",
            responses: {
                200: {
                    description: "Stock movement recorded",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    POST: async (_req, res): Promise<Response> => {
        // TODO: Implement recording ingredient stock movement
        return res.json({ message: "Record ingredient stock movement" });
    },
} satisfies RouteLayout;

import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const welcomeResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        GET: {
            summary: "API welcome endpoint",
            description: "Returns a welcome message confirming the FancyDining API is reachable.",
            auth: "none",
            responses: {
                200: {
                    description: "API is reachable",
                    schema: welcomeResponseSchema,
                },
            },
        },
    },
    GET: async (_req, res): Promise<Response> => {
        return res.json({ message: "Welcome to the FancyDining API!" });
    },
} satisfies RouteLayout;

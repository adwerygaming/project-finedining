import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";

export default {
    openapi: {
        GET: {
            summary: "Check test",
            description: "Returns a message confirming the FancyDining API is reachable.",
            auth: "none",
            responses: {
                200: {
                    description: "API is reachable"
                },
            },
        }
    },
    GET: async (_req, res): Promise<Response> => {
        return res.json({ message: "you are " });
    },
} satisfies RouteLayout;

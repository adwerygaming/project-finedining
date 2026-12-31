import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        GET: {
            summary: "List orders and kitchen queue",
            description: "Returns dine-in and pre-order tickets for kitchen and staff.",
            auth: "session",
            responses: {
                200: {
                    description: "Orders retrieved",
                    schema: messageResponseSchema,
                },
            },
        },
        POST: {
            summary: "Create dine-in or extra order",
            description: "Creates a new dine-in or supplementary order for a table.",
            auth: "session",
            responses: {
                200: {
                    description: "Order created",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    GET: async (_req, res): Promise<Response> => {
        // TODO: Implement listing orders and kitchen queue
        return res.json({ message: "List orders and kitchen queue" });
    },
    POST: async (_req, res): Promise<Response> => {
        // TODO: Implement creating a dine-in or extra order
        return res.json({ message: "Create dine-in or extra order" });
    },
} satisfies RouteLayout;

import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        POST: {
            summary: "Record deposit payment",
            description: "Records a down payment for a reservation.",
            auth: "session",
            responses: {
                200: {
                    description: "Deposit payment recorded",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    POST: async (_req, res): Promise<Response> => {
        // TODO: Implement recording deposit payment
        return res.json({ message: "Record deposit payment" });
    },
} satisfies RouteLayout;

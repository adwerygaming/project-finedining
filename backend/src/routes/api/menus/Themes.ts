import { reservationsSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";
import { createSelectSchema } from "drizzle-orm/zod";
import type { Response } from "express";
import { z } from "zod";

export default {
    openapi: {
        GET: {
            summary: "Get available themes",
            description: "Returns a list of available themes for reservations.",
            auth: "none",
            responses: {
                200: {
                    description: "List of available themes",
                    schema: z.object({
                        data: z.array(createSelectSchema(reservationsSchema))
                    })
                },
            },
        }
    },
    GET: async (req, res): Promise<Response> => {
        const menus = await FinediningService.reservation.getAvailableThemes();

        return res.json({ data: menus });
    }
} satisfies RouteLayout;

import { reservationsSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";
import { createSelectSchema } from "drizzle-orm/zod";
import type { Response } from "express";
import { z } from "zod";

export default {
    openapi: {
        GET: {
            summary: "Get user reservations",
            description: "Returns a list of reservations for the authenticated user.",
            auth: "session",
            responses: {
                200: {
                    description: "List of user reservations",
                    schema: z.object({
                        data: z.array(createSelectSchema(reservationsSchema))
                    }),
                },
                401: {
                    description: "Unauthorized",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                403: {
                    description: "Forbidden",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
            },
        }
    },
    GET: async (req, res): Promise<Response> => {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const perms = await auth.api.userHasPermission({
            headers: fromNodeHeaders(req.headers),
            body: {
                permissions: { reservation: ["read"] },
            }
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const asd = await FinediningService.reservation.getUserReservations(session.user.id);

        return res.json({ data: asd });
    }
} satisfies RouteLayout;

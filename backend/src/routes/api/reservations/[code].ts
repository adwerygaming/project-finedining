import { reservationsSchema } from '@/database/schema/fancy';
import { FinediningService } from '@/finedining/FinediningService';
import { auth } from '@/lib/Auth';
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from 'better-auth/node';
import { createSelectSchema } from 'drizzle-orm/arktype';
import type { Response } from 'express';
import { z } from 'zod';

export default {
    openapi: {
        GET: {
            summary: "Get reservation by booking code",
            description: "Returns the reservation details for the given booking code.",
            auth: "session",
            params: {
                code: {
                    description: "The booking code of the reservation.",
                    example: "BK-20261231-0001"
                }
            },
            responses: {
                200: {
                    description: "Reservation details",
                    schema: z.object({
                        data: z.array(createSelectSchema(reservationsSchema))
                    })
                },
                400: {
                    description: "Missing booking code",
                    schema: z.object({
                        message: z.string(),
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
                404: {
                    description: "Reservation not found",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
            }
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

        const code = req.params.code as string | undefined;
        if (!code) {
            return res.status(400).json({ message: "Missing booking code" });
        }

        const reservation = await FinediningService.reservation.getByBookingId(code);
        if (!reservation) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        const role = session.user.role ?? "customer";
        if (role === "customer" && reservation.user_id !== session.user.id) {
            return res.status(403).json({ message: "Forbidden" });
        }

        return res.json({ data: reservation });
    }
} satisfies RouteLayout;

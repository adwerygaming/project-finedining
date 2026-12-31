import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";
import type { Response } from "express";

export default {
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

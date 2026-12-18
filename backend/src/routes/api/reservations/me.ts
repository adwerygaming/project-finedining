import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";

export default {
    GET: async (req, res) => {
        const asd = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        return res.json({ message: "List the logged-in customer's reservations and current status." });
    }
} satisfies RouteLayout;

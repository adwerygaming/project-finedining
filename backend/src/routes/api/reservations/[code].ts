import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";

export default {
    GET: async (req, res) => {
        const asd = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        return res.json({ message: "Fetch a single reservation / E-Ticket details by booking code." });
    }
} satisfies RouteLayout;

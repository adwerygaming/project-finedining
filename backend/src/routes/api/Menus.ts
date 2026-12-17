import { auth } from "@/lib/Auth";
import type { RouteLayout } from "@/types/Server.types";
import { fromNodeHeaders } from "better-auth/node";

export default {
    GET: async (req, res) => {
        return res.json({ message: "All Menu Data goes here" });
    }
} satisfies RouteLayout
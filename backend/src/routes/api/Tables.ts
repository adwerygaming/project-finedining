import type { RouteLayout } from "@/types/Server.types";

export default {
    GET: async (req, res) => {
        return res.json({ message: "Get all tables for admin" });
    }
} satisfies RouteLayout;

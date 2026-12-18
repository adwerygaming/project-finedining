import type { RouteLayout } from "@/types/Server.types";

export default {
    GET: async (req, res) => {
        return res.json({ message: "Welcome to the FancyDining API!" });
    }
} satisfies RouteLayout;

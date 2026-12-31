import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";

export default {
    GET: async (req, res): Promise<Response> => {
        return res.json({ message: "you are " });
    }
} satisfies RouteLayout;

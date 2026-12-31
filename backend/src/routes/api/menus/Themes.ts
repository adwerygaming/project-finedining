import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";

export default {
    GET: async (req, res): Promise<Response> => {
        const menus = await FinediningService.reservation.getThemes();

        return res.json({ data: menus });
    }
} satisfies RouteLayout;

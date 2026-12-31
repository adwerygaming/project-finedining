import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";

export default {
    GET: async (req, res): Promise<Response> => {
        const menus = await FinediningService.reservation.getAvailableThemes();

        return res.json({ data: menus });
    }
} satisfies RouteLayout;

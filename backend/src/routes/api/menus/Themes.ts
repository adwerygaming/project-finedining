import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";

export default {
    GET: async (req, res) => {
        const menus = await FinediningService.reservation.getThemes();
        
        return res.json({ data: menus });
    }
} satisfies RouteLayout;

import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import moment from "moment";
import { z } from "zod";

const checkAvailibilityPayloadSchema = z.object({
    date: z.string().datetime(),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    tableId: z.number().int().min(1),
});

export default {
    GET: async (req, res) => {
        const tables = await FinediningService.tables.getAvailable();
        return res.json({ data: tables });
    },

    POST: async (req, res) => {
        const payload = await req.body;

        console.log(payload);

        const skena = checkAvailibilityPayloadSchema.safeParse(payload);
        if (!skena.success) {
            return res.status(400).json({ message: "Invalid payload", errors: z.treeifyError(skena.error) });
        }

        const data = skena.data;
        
        const convetedDate = moment(data.date).toDate();
        const convertedTime = moment(data.time, "HH:mm").toDate();
        const isTaken = await FinediningService.reservation.isTableTaken({
            tableId: data.tableId,
            date: convetedDate,
            time: convertedTime,
        });

        console.log([`[${tags.Debug}] Table ${data.tableId} is ${isTaken ? "taken" : "available"} at ${data.date} ${data.time}`]);

        return res.json({ isTaken });
    }
} satisfies RouteLayout;

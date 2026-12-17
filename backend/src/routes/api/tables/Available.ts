import { db } from "@/database/Index";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import { sql } from "drizzle-orm/sql";
import { z } from "zod";

const checkAvailibilityPayloadSchema = z.object({
    date: z.string().datetime(),
    time: z.string().regex(/^\d{2}:\d{2}$/),
    tableId: z.number().int().min(1),
})

export default {
    GET: async (req, res) => {
        return res.json({ message: "Check open tables" });
    },

    POST: async (req, res) => {
        const payload = await req.body;

        console.log(payload);

        const skena = checkAvailibilityPayloadSchema.safeParse(payload);
        if (!skena.success) {
            return res.status(400).json({ message: "Invalid payload", errors: z.treeifyError(skena.error) });
        }

        const data = skena.data;
        
        const [rows] = await db.execute<{ is_taken: number }>(
            sql`SELECT fn_has_reservation_conflict(${data.tableId}, ${data.date}, ${data.time}) AS is_taken`
        );

        const isTaken = Boolean(rows[0]?.is_taken);

        console.log([`[${tags.Debug}] Table ${data.tableId} is ${isTaken ? "taken" : "available"} at ${data.date} ${data.time}`]);

        return res.json({ isTaken });
    }
} satisfies RouteLayout
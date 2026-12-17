import { db } from "@/database/Index";
import { tablesSchema, tableStatuses, type Tables } from "@/database/schema/fancy";
import tags from "@/utils/Tags";
import { asc, eq, sql } from "drizzle-orm/sql";
import moment from "moment";
import { tableZones } from '../database/schema/fancy';

interface TablesIsTakenProp {
    tableId: number;
    date: string;
    time: string;
}

interface TablesCreateProp {
    capacity: number;
    zone: typeof tableZones;
    status?: typeof tableStatuses;
}

const ReservationService = {
    async isTableTaken({ tableId, date, time }: TablesIsTakenProp): Promise<boolean> {
        // 14:30 => 14:30:00
        const formattedTime = moment(time, "HH:mm").format("HH:mm:ss");

        // 2026-12-18T00:00:00Z => 2026-12-18
        const formattedDate = moment(date).format("YYYY-MM-DD");

        const [rows] = await db.execute<{ is_taken: number }>(
            sql`SELECT fn_has_reservation_conflict(${tableId}, ${formattedDate}, ${formattedTime}) AS is_taken`
        );

        const isTaken = Boolean(rows[0]?.is_taken);
        return isTaken;
    },
}

const TablesService = {
    async getAvailable(): Promise<Tables[]> {
        const availableTables = await db
            .select()
            .from(tablesSchema)
            .where(eq(tablesSchema.status, "available"))
            .orderBy(asc(tablesSchema.idMeja));

        if (availableTables.length === 0) {
            return [];
        }

        return availableTables;
    },

    async create({ capacity, zone, status }: TablesCreateProp): Promise<Tables> {
        const [theTable] = await db.execute(
            sql`CALL sp_create_table(${capacity}, ${zone}, ${status})`
        );

        if (!theTable) {
            throw new Error("Failed to create table");
        }

        console.log(`[${tags.Debug}] Created new table`);
        console.log(theTable);

        return theTable as unknown as Tables
    }
}

export const FinediningService = {
    reservation: ReservationService,
    tables: TablesService
}
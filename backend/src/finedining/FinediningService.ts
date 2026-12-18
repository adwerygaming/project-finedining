import { db } from "@/database/Index";
import { tablesSchema, type Categories, type Menus, type TableStatuses, type TableZones, type Tables } from "@/database/schema/fancy";
import tags from "@/utils/Tags";
import { asc, eq, sql } from "drizzle-orm/sql";
import moment from "moment";

interface TablesIsTakenProp {
    tableId: number;
    date: string;
    time: string;
}

interface TablesCreateProp {
    capacity: number;
    zone: TableZones;
    status?: TableStatuses;
}

interface GetMenusResult extends Categories {
    menus: Menus[];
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

    async getMenus(): Promise<GetMenusResult[]> {
        const themes = await db.query.categoriesSchema.findMany({
            orderBy: {
                idKategori: "asc"
            },
            with: {
                menus: {
                    where: {
                        tersedia: true
                    },
                    orderBy: {
                        course: "asc",
                    },
                },
            },
        });
        
        console.log(themes)
        console.log(`[${tags.Debug}] Retrieved ${themes.length} menu themes with available menus`);

        if (themes.length === 0) {
            return [];
        }

        return themes;
    }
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

        console.log(theTable);
        console.log(`[${tags.Debug}] Created new table`);

        return theTable as unknown as Tables
    }
}

export const FinediningService = {
    reservation: ReservationService,
    tables: TablesService
}
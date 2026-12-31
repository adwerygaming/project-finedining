import { db } from "@/database/Index";
import { auditLogsSchema, categoriesSchema, ordersSchema, paymentsSchema, reservationsSchema, tablesSchema } from "@/database/schema/fancy";
import type { User } from "@/types/AuthSchema.types";
import type { AuditLogSources, Categories, Menus, Orders, PaymentMethods, Payments, Reservations, TableStatuses, TableZones, Tables } from "@/types/FancySchema.types";
import tags from "@/utils/Tags";
import axios from "axios";
import { and, asc, eq, sql } from "drizzle-orm/sql";
import moment from "moment";

interface TablesIsTakenProp {
    tableId: Tables["id_meja"];
    date: Reservations["tgl_jam"];
    time: Reservations["tgl_jam"];
}

interface TablesCreateProp {
    capacity: Tables["kapasitas"];
    zone: TableZones;
    status?: TableStatuses;
}

interface GetThemesResult extends Categories {
    menus: Menus[];
} 

interface ChargePaymentProp {
    paymentType: PaymentMethods,
    orderNo: Orders["no_order"],
    grossAmount: number // Orders["totalHarga"]
}

interface ChargePaymentResult {
    qrCodeUrl: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chargeData: any;
}

interface CreateReservationProp {
    bookingId: Reservations["kode_booking"];
    userId: User["id"];
    tableId: Tables['id_meja'];
    tglJam: Reservations['tgl_jam'];
    jmlTamu: Reservations['jml_tamu'];
}

interface CreatePaymentProp {
    userId: User["id"];
    orderId: Orders["id_order"];
    paymentMethod: PaymentMethods;
    totalPrice: Payments["jml_bayar"];
    paymentType: Payments["jenis_bayar"];
    qrCodeUrl: Payments["qr_code_url"];
}

interface OrderItemWithMenuAndCategory {
    id_order: number;
    id_menu: number;
    qty: number;
    subtotal: string;
    menu: (Menus & { category: Categories | null }) | null;
}

interface PreOrderWithDetails extends Orders {
    payments: Payments[];
    orderItems: OrderItemWithMenuAndCategory[];
}

interface GetReservationDetailsByIdResult extends Reservations {
    user: User | null;
    table: Tables | null;
    preOrder: Orders | null;
}

interface GetReservationWithFullDetailsResult extends Reservations {
    user?: User | null;
    table: Tables | null;
    preOrder: PreOrderWithDetails | null;
}

interface CreatePreOrderProp {
    orderNo: Orders["no_order"];
    reservationId: Reservations["id_reservasi"];
    categoryId: Categories["id_kategori"];
    jmlTamu: Reservations["jml_tamu"];
}

interface CancelByBookingIdProp {
    reservationId: Reservations["id_reservasi"];
    bookingId: Reservations["kode_booking"];
    preOrderId?: Orders["id_order"] | null;
    actorUserId: User["id"];
    sourceApp?: AuditLogSources;
}

const CategoryService = {
    async getById(categoryId: number): Promise<Categories | null> {
        const [category] = await db
            .select()
            .from(categoriesSchema)
            .where(eq(categoriesSchema.id_kategori, categoryId));

        return category || null;
    }
};

const OrderService = {
    async generateOrderNo(): Promise<string> {
        const [rows] = await db.execute<{ code: string }>(
            sql`SELECT fn_next_no_order() AS code`
        );

        return rows[0]!.code;
    },

    async getByNoOrder(orderNo: string): Promise<Orders | null> {
        const [order] = await db
            .select()
            .from(ordersSchema)
            .where(eq(ordersSchema.no_order, orderNo));

        return order || null;
    },

    async createPreOrder({ orderNo, reservationId, categoryId, jmlTamu }: CreatePreOrderProp): Promise<Orders> {
        console.log(orderNo, reservationId, categoryId, jmlTamu);
        
        const [rows] = await db.execute(
            sql`CALL sp_create_preorder_for_reservation(${orderNo}, ${reservationId}, ${categoryId}, ${jmlTamu})`
        );

        const created = (rows as unknown as Orders[][])[0]?.[0];
        if (!created) {
            throw new Error("Failed to create pre-order");
        }

        return created;
    },

    async updateByNoOrder(orderNo: string, { ...data }: Partial<Orders>): Promise<Orders | null> {
        const updatedOrder = await db.transaction(async (tx) => {
            await tx
                .update(ordersSchema)
                .set({ ...data })
                .where(eq(ordersSchema.no_order, orderNo));

            const [row] = await tx
                .select()
                .from(ordersSchema)
                .where(eq(ordersSchema.no_order, orderNo));
            
                return row;
        });

        return updatedOrder || null;
    }
};

const PaymentService = {
    async create({ userId, orderId, paymentMethod, totalPrice, paymentType, qrCodeUrl }: CreatePaymentProp): Promise<Payments> {
        const [rows] = await db.execute(
            sql`CALL sp_create_payment(${userId}, ${orderId}, ${paymentMethod}, ${totalPrice}, ${paymentType}, ${qrCodeUrl})`
        );

        // this one is kinda tricky but if it works, it works.
        const created = (rows as unknown as Payments[][])[0]![0]!;
        return created;
    },
    
    async charge({ paymentType, orderNo, grossAmount }: ChargePaymentProp): Promise<ChargePaymentResult> {
        const auth = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString("base64");

        console.log(`[${tags.Debug}] Auth: ${auth}`);
        console.log(`[${tags.Debug}] Charging payment with Midtrans for order_no: ${orderNo}, gross_amount: ${grossAmount}, payment_type: ${paymentType}`);
        
        const payload = {
            payment_type: paymentType,
            transaction_details: {
                order_id: orderNo,
                gross_amount: grossAmount
            }
        };

        /**
         * MIDTRANS_SERVER_NAME
         * MIDTRANS_SERVER_KEY
         * MIDTRANS_BASE_URL
         */

        const res = await axios.post(`${process.env.MIDTRANS_BASE_URL}/v2/charge`, payload, {
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Authorization: `Basic ${auth}`,
            },
            validateStatus: () => true,
        });

        console.log(res.status, res.statusText);
        console.log(res.data);

        if (res.data?.status_code !== "201") {
            throw new Error(`Failed to charge payment with Midtrans. Status: ${res.status}, Message: ${res.data?.message || res.statusText}`);
        }

        const chargeData = res.data;

        const qrUrl = chargeData.actions?.find(
            (a: { name: string; url: string }) => a.name === "generate-qr-code"
        )?.url;

        return {
            qrCodeUrl: qrUrl,
            chargeData
        };
    },

    async updateByOrderId(orderId: number, data: Partial<Payments>): Promise<Payments | null> {
        const updatedPayment = await db.transaction(async (tx) => {
            if (data.status_bayar === "paid" || data.status_bayar === "failed" || data.status_bayar === "refunded") {
                // clear qr in status paid 
                data.qr_code_url = null;
            }

            await tx
                .update(paymentsSchema)
                .set({ ...data })
                .where(eq(paymentsSchema.id_order, orderId));

            const [row] = await tx
                .select()
                .from(paymentsSchema)
                .where(eq(paymentsSchema.id_order, orderId));

            return row;
        });

        return updatedPayment || null;
    },

    async cancelMidtransTransaction(orderNo: string): Promise<boolean> {
        if (!process.env.MIDTRANS_BASE_URL || !process.env.MIDTRANS_SERVER_KEY) {
            return false;
        }

        try {
            const auth = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString("base64");
            const res = await axios.post(
                `${process.env.MIDTRANS_BASE_URL}/v2/${encodeURIComponent(orderNo)}/cancel`,
                {},
                {
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        Authorization: `Basic ${auth}`,
                    },
                    validateStatus: () => true,
                }
            );

            const ok = res.status >= 200 && res.status < 300;
            if (!ok) {
                console.warn(`[${tags.Payment}] Midtrans cancel returned ${res.status} for order=${orderNo}: ${res.data?.status_message ?? res.statusText}`);
            }

            return ok;
        } catch (err) {
            console.warn(`[${tags.Payment}] Best-effort Midtrans cancel failed for order=${orderNo}:`, err);
            return false;
        }
    }
};

const ReservationService = {
    async generateBookingCode(): Promise<string> {
        const [data] = await db.execute<{ code: string }>(
            sql`SELECT fn_next_kode_booking() AS code`
        );

        return data[0]!.code;
    },

    async create({ bookingId, userId, tableId, tglJam, jmlTamu }: CreateReservationProp): Promise<Reservations> {
        const [rows] = await db.execute(
            sql`CALL sp_create_reservation(${bookingId}, ${userId}, ${tableId}, ${tglJam}, ${jmlTamu})`
        );

        // this one is kinda tricky but if it works, it works.
        const created = (rows as unknown as Reservations[][])[0]![0]!;
        return created;
    },

    async getUserReservations(userId: string): Promise<GetReservationWithFullDetailsResult[]> {
        const data = await db.query.reservationsSchema.findMany({
            where: {
                user_id: userId,
            },
            orderBy: {
                kode_booking: "desc",
            },
            with: {
                table: true,
                preOrder: {
                    with: {
                        payments: true,
                        orderItems: {
                            with: {
                                menu: {
                                    with: {
                                        category: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        return data;
    },

    async getByBookingId(bookingId: string): Promise<GetReservationWithFullDetailsResult | null> {
        const reservation = await db.query.reservationsSchema.findFirst({
            where: {
                kode_booking: bookingId,
            },
            with: {
                user: true,
                table: true,
                preOrder: {
                    with: {
                        payments: true,
                        orderItems: {
                            with: {
                                menu: {
                                    with: {
                                        category: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        return reservation || null;
    },

    async getWithDetailsById(reservationId: number): Promise<GetReservationDetailsByIdResult | null> {
        const res  = await db.query.reservationsSchema.findFirst({
            where: {
                id_reservasi: reservationId,
            },
            with: {
                user: true,
                table: true,
                preOrder: true,
            },
        });

        return res || null;
    },

    async updateById(reservationId: number, { ...data }: Partial<Reservations>): Promise<Reservations | null> {
        const updatedReservation = await db.transaction(async (tx) => {
            await tx
                .update(reservationsSchema)
                .set({ ...data })
                .where(eq(reservationsSchema.id_reservasi, reservationId));

            const [row] = await tx
                .select()
                .from(reservationsSchema)
                .where(eq(reservationsSchema.id_reservasi, reservationId));

            return row;
        });

        return updatedReservation || null;
    },

    async cancelByBookingId({ reservationId, bookingId, preOrderId, actorUserId, sourceApp = "web" }: CancelByBookingIdProp): Promise<Reservations | null> {
        return await db.transaction(async (tx) => {
            await tx
                .update(reservationsSchema)
                .set({ status: "cancelled" })
                .where(eq(reservationsSchema.id_reservasi, reservationId));

            if (preOrderId) {
                await tx
                    .update(ordersSchema)
                    .set({ status: "cancelled" })
                    .where(eq(ordersSchema.id_order, preOrderId));

                // Mark only unpaid pending DP records as refunded and clear QR; paid DP stays paid (non-refundable).
                await tx
                    .update(paymentsSchema)
                    .set({ status_bayar: "refunded", qr_code_url: null })
                    .where(
                        and(
                            eq(paymentsSchema.id_order, preOrderId),
                            eq(paymentsSchema.status_bayar, "pending")
                        )
                    );
            }

            await tx.insert(auditLogsSchema).values({
                sumber_app: sourceApp,
                aksi: `Cancel reservation ${bookingId}`,
                user_id: actorUserId,
            });

            const [updated] = await tx
                .select()
                .from(reservationsSchema)
                .where(eq(reservationsSchema.id_reservasi, reservationId))
                .limit(1);

            return updated || null;
        });
    },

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

    async getAvailableThemes(): Promise<GetThemesResult[]> {
        const themes = await db.query.categoriesSchema.findMany({
            orderBy: {
                id_kategori: "asc"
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
        
        console.log(themes);
        console.log(`[${tags.Debug}] Retrieved ${themes.length} menu themes with available menus`);

        if (themes.length === 0) {
            return [];
        }

        return themes;
    }
};

const TablesService = {
    async fetchAll(): Promise<Tables[]> {
        const tables = await db
            .select()
            .from(tablesSchema)
            .orderBy(asc(tablesSchema.id_meja));

        if (tables.length === 0) {
            return [];
        }

        return tables;
    },
    
    async getById(tableId: number): Promise<Tables | null> {
        const [table] = await db
            .select()
            .from(tablesSchema)
            .where(eq(tablesSchema.id_meja, tableId))
            .limit(1);

        return table || null;
    },

    async getAvailable(): Promise<Tables[]> {
        const availableTables = await db
            .select()
            .from(tablesSchema)
            .where(eq(tablesSchema.status, "available"))
            .orderBy(asc(tablesSchema.id_meja));

        if (availableTables.length === 0) {
            return [];
        }

        return availableTables;
    },

    async create({ capacity, zone, status }: TablesCreateProp): Promise<Tables> {
        const [rows] = await db.execute(
            sql`CALL sp_create_table(${capacity}, ${zone}, ${status})`
        );

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (!rows) {
            throw new Error("Failed to create table");
        }

        console.log(rows);
        console.log(`[${tags.Debug}] Created new table`);

        // this one is kinda tricky but if it works, it works.
        const created = (rows as unknown as Tables[][])[0]![0]!;
        return created;
    }
};

export const FinediningService = {
    reservation: ReservationService,
    tables: TablesService,
    payments: PaymentService,
    orders: OrderService,
    category: CategoryService
};

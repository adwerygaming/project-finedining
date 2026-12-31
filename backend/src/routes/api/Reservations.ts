import { config } from "@/Config";
import { categoriesSchema, paymentsSchema, reservationsSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import { buildReservationCreatedEmail } from "@/lib/EmailTemplates";
import { sendMailSafe } from "@/lib/Mail";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import { fromNodeHeaders } from "better-auth/node";
import { createInsertSchema } from "drizzle-orm/zod";
import type { Response } from "express";
import moment from "moment";
import { z } from "zod";

const convertedReservationSchema = createInsertSchema(reservationsSchema);
const convertedCategorySchema = createInsertSchema(categoriesSchema);
const convertedPaymentSchema = createInsertSchema(paymentsSchema);

const reservationSchema = z.object({
    tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Expected YYYY-MM-DD"),
    jam: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format. Expected HH:mm"),
    jmlTamu: convertedReservationSchema.shape.jml_tamu,

    idMeja: convertedReservationSchema.shape.id_meja,
    idKategori: convertedCategorySchema.shape.id_kategori.unwrap(),

    metodePembayaran: convertedPaymentSchema.shape.metode,
});

export default {
    openapi: {
        POST: {
            summary: "Create a new reservation",
            description: "Creates a new reservation with the provided details.",
            auth: "session",
            requestBody: reservationSchema,
            responses: {
                201: {
                    description: "Reservation created successfully",
                    schema: z.object({
                        message: z.string(),
                        data: z.object({
                            reservation: convertedReservationSchema,
                            kodeBooking: convertedReservationSchema.shape.kode_booking,
                            totalPaket: convertedReservationSchema.shape.jml_tamu,
                            dpAmount: convertedPaymentSchema.shape.jml_bayar,
                            metodePembayaran: convertedPaymentSchema.shape.metode,
                            qrCodeUrl: convertedPaymentSchema.shape.qr_code_url,
                        })
                    })
                },
                401: {
                    description: "Unauthorized",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                403: {
                    description: "Forbidden",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                400: {
                    description: "Validation failed",
                    schema: z.object({
                        message: z.string(),
                        errors: z.record(z.string(), z.unknown()),
                    }),
                },
                500: {
                    description: "Internal server error",
                    schema: z.object({
                        message: z.string(),
                        error: z.unknown(),
                    }),
                },
            },
        },
    },
    POST: async (req, res): Promise<Response> => {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });

        if (!session) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const perms = await auth.api.userHasPermission({
            headers: fromNodeHeaders(req.headers),
            body: {
                permissions: { reservation: ["create"] },
            }
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const body = await req.body;
        console.log(`[${tags.Debug}] Received RAW Reservation Data: `, body);

        const skena = await reservationSchema.safeParse(body);
        if (!skena.success) {
            console.error(`[${tags.Error}] Validation failed:`, skena.error.format());
            return res.status(400).json({ message: "Validation failed", errors: skena.error.format() });
        }

        const data = skena.data;

        try {
            // validate reservation time
            const parsedTime = moment(`${data.jam}`, "HH:mm");
            if (parsedTime.isBefore(config.openingHour) || parsedTime.isAfter(config.closingHour)) {
                return res.status(400).json({ message: `Reservation time must be between ${config.openingHour.format("HH:mm")} and ${config.closingHour.format("HH:mm")}` });
            }

            // category
            const category = await FinediningService.category.getById(data.idKategori);
            if (!category) {
                return res.status(404).json({ message: "Menu theme not found" });
            }

            console.log(`[${tags.Debug}] Category:`, category);

            // calculate stuff
            const totalPaket = Number(category.harga_paket) * Number(data.jmlTamu);
            const dpAmount = Math.round(totalPaket * 0.5); // 50% DP

            // reservation creation
            const bookingCode = await FinediningService.reservation.generateBookingCode();
            const convertedTglJam = moment(`${data.tanggal} ${data.jam}`, "YYYY-MM-DD HH:mm").toDate();
            const reservation = await FinediningService.reservation.create({
                bookingId: bookingCode,
                userId: session.user.id,
                tableId: data.idMeja,
                tglJam: convertedTglJam,
                jmlTamu: data.jmlTamu,
            });

            console.log(`[${tags.Debug}] Reservation:`, reservation);

            // order creation
            const orderNo = await FinediningService.orders.generateOrderNo();
            const order = await FinediningService.orders.createPreOrder({
                orderNo,
                reservationId: reservation.id_reservasi,
                categoryId: data.idKategori,
                jmlTamu: data.jmlTamu,
            });

            console.log(`[${tags.Debug}] Order:`, order);

            // payment charge 
            let qrCodeUrl: string | null = null;
            try {                
                const paymentChargeRes = await FinediningService.payments.charge({
                    paymentType: "qris",
                    orderNo: order.no_order,
                    grossAmount: dpAmount,
                });
                qrCodeUrl = paymentChargeRes.qrCodeUrl;
    
                console.log(`[${tags.Debug}] Payment:`, paymentChargeRes);
            } catch (e) {
                console.log(`[${tags.Error}] Error when charging payment:`, e);
                return res.status(500).json({ message: "Something went wrong while creating the payment", error: e });
            }

            // create payment record
            try {
                await FinediningService.payments.create({
                    orderId: order.id_order,
                    userId: session.user.id,
                    paymentMethod: data.metodePembayaran,
                    totalPrice: `${dpAmount}`,
                    paymentType: "dp",
                    qrCodeUrl,
                });
            } catch (e) {
                console.log(`[${tags.Error}] Error creating payment record:`, e);
                return res.status(500).json({ message: "Something went wrong while creating the payment", error: e });
            }

            // send email
            if (session.user.email) {
                const table = await FinediningService.tables.getById(data.idMeja).catch(() => null);
                const tableLabel = table
                    ? `${table.no_meja} (${table.zona.toUpperCase()})`
                    : `Meja #${data.idMeja}`;

                await sendMailSafe({
                    to: session.user.email,
                    subject: `Ruang Rasa - Konfirmasi Reservasi ${bookingCode}`,
                    html: buildReservationCreatedEmail({
                        name: session.user.name || "Tamu",
                        kodeBooking: bookingCode,
                        noOrder: order.no_order,
                        tglJam: convertedTglJam,
                        jmlTamu: data.jmlTamu,
                        tableLabel,
                        themeName: category.nama_kategori,
                        totalPaket,
                        dpAmount,
                        metodePembayaran: data.metodePembayaran,
                        qrCodeUrl,
                    }),
                    context: "ReservationCreated",
                });
            }

            return res.status(201).json({
                message: "Reservation created",
                data: {
                    reservation,
                    kodeBooking: bookingCode,
                    totalPaket,
                    dpAmount,
                    metodePembayaran: data.metodePembayaran,
                    qrCodeUrl,
                },
            });
        } catch (e) {
            console.error(`[${tags.Error}] Error processing reservation:`, e);
            return res.status(500).json({ message: "An error occurred while processing the reservation." });
        }
    }
} satisfies RouteLayout;

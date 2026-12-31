import { reservationsSchema } from "@/database/schema/fancy";
import { FinediningService } from "@/finedining/FinediningService";
import { auth } from "@/lib/Auth";
import { buildReservationCancelledEmail } from "@/lib/EmailTemplates";
import { sendMailSafe } from "@/lib/Mail";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import { fromNodeHeaders } from "better-auth/node";
import { createSelectSchema } from "drizzle-orm/arktype";
import type { Response } from "express";
import moment from "moment";
import { z } from "zod";

const CANCELLATION_DEADLINE_MINUTES = 180;

export default {
    openapi: {
        POST: {
            summary: "Cancel a reservation",
            description: "Cancels a reservation with the given booking code.",
            auth: "session",
            params: {
                code: {
                    description: "The booking code of the reservation to cancel.",
                    example: "BK-20261231-0001"
                }
            },
            responses: {
                200: {
                    description: "Reservation cancelled successfully",
                    schema: z.object({
                        message: "Reservation cancelled",
                        data: createSelectSchema(reservationsSchema)
                    })
                },
                400: {
                    description: "Missing booking code",
                    schema: z.object({
                        message: z.string(),
                    }),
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
                404: {
                    description: "Reservation not found",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                409: {
                    description: "Conflict - Reservation cannot be cancelled",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                422: {
                    description: "Unprocessable Entity - Cancellation deadline has passed",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
            }
        }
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
                permissions: { reservation: ["cancel"] },
            },
        });

        if (!perms.success) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const code = req.params.code as string | undefined;
        if (!code) {
            return res.status(400).json({ message: "Missing booking code" });
        }

        const reservation = await FinediningService.reservation.getByBookingId(code);
        if (!reservation) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        const role = (session.user as { role?: string | null }).role ?? "customer";
        if (role === "customer" && reservation.user_id !== session.user.id) {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (reservation.status === "cancelled") {
            return res.status(409).json({ message: "Reservation is already cancelled" });
        }

        if (reservation.status !== "pending" && reservation.status !== "confirmed") {
            return res.status(409).json({ message: "Reservation cannot be cancelled in its current status" });
        }

        if (role === "customer") {
            const deadline = moment(reservation.tgl_jam).subtract(CANCELLATION_DEADLINE_MINUTES, "minutes");
            if (moment().isSameOrAfter(deadline)) {
                return res.status(422).json({
                    message: "Cancellation deadline has passed (must cancel at least 3 hours before arrival)",
                });
            }
        }

        const preOrder = reservation.preOrder;
        const payments = preOrder?.payments ?? [];
        const hasPendingPayment = payments.some((p) => p.status_bayar === "pending");
        const hasPaidPayment = payments.some((p) => p.status_bayar === "paid");

        if (preOrder?.no_order && hasPendingPayment) {
            await FinediningService.payments.cancelMidtransTransaction(preOrder.no_order);
        }

        try {
            const updated = await FinediningService.reservation.cancelByBookingId({
                reservationId: reservation.id_reservasi,
                bookingId: reservation.kode_booking,
                preOrderId: preOrder?.id_order ?? null,
                actorUserId: session.user.id,
                sourceApp: role === "customer" ? "web" : "admin",
            });

            const guestEmail = reservation.user?.email ?? "";
            const guestName = reservation.user?.name ?? "Tamu";
            if (guestEmail) {
                const tableLabel = reservation.table
                    ? `${reservation.table.no_meja} (${reservation.table.zona.toUpperCase()})`
                    : `Meja #${reservation.id_meja}`;

                await sendMailSafe({
                    to: guestEmail,
                    subject: `Restoran Ruang Rasa - Pembatalan Reservasi ${reservation.kode_booking}`,
                    html: buildReservationCancelledEmail({
                        name: guestName,
                        kodeBooking: reservation.kode_booking,
                        tglJam: reservation.tgl_jam,
                        jmlTamu: reservation.jml_tamu,
                        tableLabel,
                        dpPaid: hasPaidPayment,
                    }),
                    context: "ReservationCancelled",
                });
            }

            return res.status(200).json({
                message: "Reservation cancelled",
                data: updated,
            });
        } catch (err) {
            console.error(`[${tags.Error}] Failed to cancel reservation ${code}:`, err);
            return res.status(500).json({ message: "Failed to cancel reservation" });
        }
    },
} satisfies RouteLayout;

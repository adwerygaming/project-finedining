import { FinediningService } from "@/finedining/FinediningService";
import { buildPaymentPendingEmail, buildPaymentSuccessEmail } from "@/lib/EmailTemplates";
import { sendMailSafe } from "@/lib/Mail";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import crypto from "crypto";
import type { Response } from "express";
import { z } from "zod";

const midtransSignatureKey = process.env.MIDTRANS_SIGNATURE_KEY || process.env.MIDTRANS_SIGNATURE_SECRET_KEY;
if (!midtransSignatureKey) {
    throw new Error("MIDTRANS_SIGNATURE_KEY is not defined in environment variables.");
}

export default {
    openapi: {
        POST: {
            summary: "Handle payment webhook",
            description: "Handles payment notifications from Midtrans and updates the reservation and payment status accordingly.",
            auth: "none",
            requestBody: z.object({
                order_id: z.string(),
                status_code: z.string(),
                gross_amount: z.string(),
                signature_key: z.string(),
                transaction_status: z.string(),
                fraud_status: z.string().optional(),
                payment_type: z.string().optional(),
                transaction_id: z.string().optional(),
            }),
            responses: {
                200: {
                    description: "Webhook processed successfully",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                403: {
                    description: "Invalid signature",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                404: {
                    description: "Order not found",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
                500: {
                    description: "Internal server error",
                    schema: z.object({
                        message: z.string(),
                    }),
                },
            },
        }
    },
    POST: async (req, res): Promise<Response> => {
        try {
            const {
                order_id,
                status_code,
                gross_amount,
                signature_key,
                transaction_status,
                fraud_status,
                payment_type,
                transaction_id,
            } = req.body ?? {};

            const meta = `order=${order_id ?? '-'} status=${transaction_status ?? '-'} code=${status_code ?? '-'} type=${payment_type ?? '-'} amount=${gross_amount ?? '-'} tx=${transaction_id ?? '-'}`;
            console.log(`[${tags.Payment}] Webhook received (${meta})`);

            const expectedSignature = crypto
                .createHash("sha512")
                .update(`${order_id}${status_code}${gross_amount}${midtransSignatureKey}`)
                .digest("hex");

            if (signature_key !== expectedSignature) {
                console.log(`[${tags.Payment}] [${tags.Error}] Invalid signature for order=${order_id ?? '-'} (expected=${expectedSignature}, received=${signature_key ?? '-'})`);
                return res.status(403).json({ message: "Invalid signature" });
            }

            const order = await FinediningService.orders.getByNoOrder(order_id);
            if (!order || !order.id_reservasi) {
                console.log(`[${tags.Payment}] [${tags.Error}] Order not found: order=${order_id ?? '-'}`);
                return res.status(404).json({ message: "Order not found" });
            }

            const isPaid = transaction_status === "settlement" || (transaction_status === "capture" && fraud_status === "accept");
            const isFailed = transaction_status === "cancel" || transaction_status === "deny" || transaction_status === "expire";
            const isPending = transaction_status === "pending";

            const details = await FinediningService.reservation
                .getWithDetailsById(order.id_reservasi)
                .catch((err) => {
                    console.error(`[${tags.Payment}] [${tags.Error}] Failed loading reservation details for email:`, err);
                    return null;
                });

            const guestEmail = details?.user?.email ?? "";
            const guestName = details?.user?.name ?? "Tamu";
            const kodeBooking = details?.kode_booking ?? "-";
            const tableLabel = details?.table
                ? `${details.table.no_meja} (${details.table.zona.toUpperCase()})`
                : `Meja #${details?.id_meja ?? "-"}`;

            if (isPaid) {
                await FinediningService.payments.updateByOrderId(order.id_order, {
                    status_bayar: "paid"
                });

                await FinediningService.reservation.updateById(order.id_reservasi, {
                    status: "confirmed",
                });

                console.log(`[${tags.Payment}] Payment settled (${transaction_status}) -> order=${order_id} reservation=${order.id_reservasi} marked paid & confirmed`);

                if (guestEmail && details) {
                    await sendMailSafe({
                        to: guestEmail,
                        subject: `Ruang Rasa - Pembayaran DP Berhasil (${kodeBooking})`,
                        html: buildPaymentSuccessEmail({
                            name: guestName,
                            kodeBooking,
                            noOrder: order.no_order,
                            paidAmount: gross_amount ?? order.total_harga,
                            tglJam: details.tgl_jam,
                            jmlTamu: details.jml_tamu,
                            tableLabel,
                        }),
                        context: "WebhookPaymentSuccess",
                    });
                }
            } else if (isFailed) {
                await FinediningService.payments.updateByOrderId(order.id_order, {
                    status_bayar: "failed"
                });

                await FinediningService.reservation.updateById(order.id_reservasi, {
                    status: "cancelled",
                });

                console.log(`[${tags.Payment}] Payment failed (${transaction_status}) -> order=${order_id} reservation=${order.id_reservasi} marked failed & cancelled`);
            } else if (isPending) {
                console.log(`[${tags.Payment}] Payment pending -> order=${order_id} awaiting customer payment`);

                if (guestEmail) {
                    await sendMailSafe({
                        to: guestEmail,
                        subject: `Ruang Rasa - Menunggu Pembayaran DP (${kodeBooking})`,
                        html: buildPaymentPendingEmail({
                            name: guestName,
                            kodeBooking,
                            noOrder: order.no_order,
                            dpAmount: gross_amount ?? order.total_harga,
                            paymentType: payment_type,
                        }),
                        context: "WebhookPaymentPending",
                    });
                }
            } else {
                console.log(`[${tags.Payment}] Unhandled signal (${transaction_status ?? 'unknown'}) -> order=${order_id} fraud=${fraud_status ?? '-'}`);
            }

            return res.status(200).json({ message: "t-t-the payment are being p-p-processed. please wait ookayy?" });
        } catch (error) {
            console.error(`[${tags.Payment}] [${tags.Error}] Error processing webhook:`, error);
            return res.status(500).json({ message: "An error occurred while processing the webhook." });
        }
    }
} satisfies RouteLayout;

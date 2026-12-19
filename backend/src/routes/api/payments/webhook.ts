import { FinediningService } from "@/finedining/FinediningService";
import type { RouteLayout } from "@/types/Server.types";
import tags from "@/utils/Tags";
import crypto from "crypto";

if (!process.env.MIDTRANS_SERVER_KEY) {
    throw new Error("MIDTRANS_SERVER_KEY is not defined in environment variables.");
}

export default {
    POST: async (req, res) => {
        console.log(`[${tags.Debug}] Webhook called from payment gateway.`);

        try {
            const { order_no, status_code, gross_amount, signature_key, transaction_status, fraud_status } = req.body;

            console.log(req.body);

            const serverKey = process.env.MIDTRANS_SERVER_KEY;
            console.log(`[${tags.Debug}] Server Key: ${serverKey}`);
            const expectedSignature = crypto
                .createHash("sha512")
                .update(`${order_no}${status_code}${gross_amount}${serverKey}`)
                .digest("hex");

            if (signature_key !== expectedSignature) {
                console.log(`[${tags.Error}] Invalid signature. Expected: ${expectedSignature}, Received: ${signature_key}`);
                return res.status(403).json({ message: "Invalid signature" });
            }

            const order = await FinediningService.orders.getByNoOrder(order_no);
            if (!order || !order.id_reservasi) {
                return res.status(404).json({ message: "Order not found" });
            }

            const isPaid = transaction_status === "settlement" || (transaction_status === "capture" && fraud_status === "accept");
            const isFailed = transaction_status === "cancel" || transaction_status === "deny" || transaction_status === "expire";

            if (isPaid) {
                await FinediningService.payments.updateByOrderId(order.id_reservasi, {
                    status_bayar: "paid"
                });

                await FinediningService.reservation.updateById(order.id_reservasi, {
                    status: "confirmed",
                });
            } else if (isFailed) {
                await FinediningService.payments.updateByOrderId(order.id_reservasi, {
                    status_bayar: "failed"
                });

                await FinediningService.reservation.updateById(order.id_reservasi, {
                    status: "cancelled",
                });
            }

            return res.status(200).json({ message: "t-t-the payment are being p-p-processed. please wait ookayy?" });
        } catch (error) {
            console.error(`[${tags.Error}] Error processing webhook:`, error);
            return res.status(500).json({ message: "An error occurred while processing the webhook." });
        }
    }
} satisfies RouteLayout;

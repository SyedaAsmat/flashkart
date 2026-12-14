import { checkoutOrder } from "../service/checkout.service.js";

const isPositiveInt = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0;

export async function checkoutController(req, res) {
    const { reservationId } = req.body ?? {};
    const idemKey = req.get("Idempotency-Key");

    if (!isPositiveInt(reservationId)) {
        return res.status(400).json({
            message: 'Invalid reservationId!'
        });
    }

    if (typeof idemKey !== 'string' || !idemKey.trim()) {
        return res.status(400).json({
            message: "Invalid Idempotency Key"
        });
    }

    if (!isPositiveInt(req.userId)) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const { order, created } = await checkoutOrder(
            req.userId,
            reservationId,
            idemKey.trim()
        );

        return res.status(created ? 201 : 200).json({
            orderId: order.id,
            reservationId,
            amount: order.amount,
            status: order.status
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Could not process checkout"
        });
    }
}
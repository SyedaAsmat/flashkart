import { checkoutOrder } from "../service/checkout.service.js";

const isPositiveInt = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0;

export async function checkoutController(req, res) {
    const {reservationId} = req.body ?? {};
    const idemKey = req.get("Idempotency-Key");

    if(!isPositiveInt(reservationId) ) return res.status(400).json({message: 'INVALID reservationId!'});

    if(!isPositiveInt(idemKey)) return res.status(400).json({message: "Invalid Idemptency Key"});

    const {order, created} = await checkoutOrder(req.userId, reservationId, idemKey);
    res.status(created? 201: 200).json({
        orderId: order.id,
        reservationId: reservationId,
        amount: order.amount,
        status: order.status
    });
}
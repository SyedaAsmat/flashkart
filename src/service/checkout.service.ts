import { EntityManager } from "typeorm";
import { Order } from "../schema/Order.schema.js";
import { db } from "../config/db.config.js";
import { CartItem } from "../schema/CartItem.schema.js";
import { Product } from "../schema/Product.schema.js";
import { redis } from "../config/redis.config.js";
import { Cart } from "../schema/Cart.schema.js";

async function findExistingOrder(
    manager: EntityManager,
    userId: number,
    reservationId: number,
    idemKey: string
) {
    const byKey = await manager.findOneBy(Order, { userId, idemKey });

    if (byKey && byKey.reservationId !== reservationId) {
        throw new Error("Idempotency key reused", {
            cause: { statusCode: 409 }
        });
    }

    return byKey ?? await manager.findOneBy(Order, {
        userId,
        reservationId
    });
}


export const checkoutOrder = async (userId: number, reservationId: number, idemKey: string) => {
   const existingOrder = await findExistingOrder(db.manager, userId, reservationId, idemKey);

   if(existingOrder) return {order: existingOrder, created: false};

   const result = await db.transaction("READ COMMITTED", async (manager) => {

    const existing = await findExistingOrder(manager, userId, reservationId, idemKey);
    if(existing) return {kind: "replay", order: existing} as const;

    const cart = await manager.findOneBy(Cart, { userId });

    if (!cart) {
        throw new Error("Cart not found", {
            cause: { statusCode: 404 }
        });
    }
    const reservation = await manager.findOne(CartItem, {
        where: {
            id: reservationId,
            cartId: cart.id
        },
        lock: { mode: 'pessimistic_write' }
    });

    if (!reservation) {
        throw new Error("Reservation not found", {
            cause: { statusCode: 404 }
        });
    }

    if (reservation.status !== 'ACTIVE') {
        throw new Error("Reservation unavailable", {
            cause: { statusCode: 409 }
        });
    }

    const { productId, quantity, unitPrice } = reservation;

    const product = await manager.findOneOrFail(Product, {
        where: {id: productId},
        lock: {mode: 'pessimistic_write'}
    });

    const hold = await manager.createQueryBuilder(CartItem, 'ci').select('ci.status', 'status').addSelect('ci.expiresAt <= statement_timestamp()', 'expired').where("ci.id = :id", {id: reservationId}).getRawOne<{status: string; expired: boolean}>();

    if(hold?.status !== 'ACTIVE'){
        throw new Error(hold?.status === "EXPIRED" ? "RESERVATION_EXPIRED": 'RESERVATION_UNAVAILABLE');
    }

    if(hold?.expired || product.status !== 'ACTIVE') {
        manager.update(Product, productId, {
            reserved: product.reserved - quantity,
            available: product.available + quantity
        })

        await manager.update(CartItem, reservationId, {
            status: hold.expired ? "EXPIRED" : 'RELEASED'
        });

        return {
            kind: 'released',
            code: hold.expired ? "RESERVATION_EXPIRED" : "PRODUCT_INACTIVE"
        }  as const;
    }

    await manager.update(Product, productId, {
        reserved: product.reserved - quantity,
        sold: product.sold + quantity
    });

    manager.update(CartItem, reservationId, {status: "CONSUMED"});

    const order = await manager.save(Order, 
        manager.create(Order, {
            userId,
            reservationId,
            idemKey,
            amount: unitPrice * quantity,
            status: 'CONFIRMED'
        }))
        return {kind: "created", order, productId, quantity} as const;
   }).catch(async (error) => {
    if(error?.code === "23505" || error?.driverError?.code === "23505") {
        const order = await findExistingOrder(db.manager, userId, reservationId, idemKey);
        if(order) return {kind: "replay", order} as const;
    }

    throw error;
   })

   
    if(result.kind === "replay") {
        return {order: result.order, created: false};
    }

    const members = Array.from(
       {length: result.productId},
       (_, index) => `${reservationId}:${index + 1}`
   );

    await redis.zRem(`flashkart:holds:{${result.productId}}`, members).catch(error => {
        console.error("redis checkout cleanup failed", error);
    });

    if(result.kind === 'released') throw new Error(result.code, {cause: {statusCode: 409}});

    return {order: result.order, created: true};
}
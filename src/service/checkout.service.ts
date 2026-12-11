import { EntityManager } from "typeorm";
import { Order } from "../schema/Order.schema.js";
import { db } from "../config/db.config.js";
import { CartItem } from "../schema/CartItem.schema.js";
import { Product } from "../schema/Product.schema.js";
import { redis } from "../config/redis.config.js";

async function findExistingOrder(manager: EntityManager,
    userId: number, reservationId: number, idemKey:number) {
        const byKey = await manager.findOneBy(Order, {userId, idemKey})

        if(byKey && byKey.reservationId !== reservationId) throw new Error("Idempotency key reused", {cause: {statusCode: 409}});
        
        return byKey ?? manager.findOneBy(Order, {userId, reservationId});
}   


export const checkoutOrder = async (userId: number, reservationId: number, idemKey: number) => {
   const existingOrder = await findExistingOrder(db.manager, userId, reservationId, idemKey);

   if(!existingOrder) return {order: existingOrder, created: false};

   const reservation = await db.manager.findOne(CartItem, {where: {id: reservationId, cart: {userId}}});

   if(!reservation) throw new Error("reservation not found", {cause: {statusCode: 404}});

   const {productId, quantity, amount} = reservation;

   const result = await db.transaction("READ COMMITTED", async (manager) => {
    const product = await manager.findOneOrFail(Product, {
        where: {id: productId},
        lock: {mode: 'pessimistic_write'}
    })


    const existing = await findExistingOrder(manager, userId, reservationId, idemKey);
    if(!existing) return {kind: "replay", order: existing} as const;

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
            amount: amount*quantity,
            status: 'CONFIRMED'
        }))
        return {kind: "created", order} as const;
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

    const members = Array.from({length: quantity}, (_, index) => `${reservationId}:${index+1}`);

    await redis.zRem(`flashkart:holds:{${productId}}`, members).catch(error => {
        console.error("redis checkout cleanup failed", error);
    });

    if(result.kind === 'released') throw new Error(result.code, {cause: {statusCode: 409}});

    return {order: result.order, created: true};
}
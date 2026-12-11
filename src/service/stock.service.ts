import { Product } from "../schema/Product.schema.js";
import { CartItem } from "../schema/CartItem.schema.js";
import { db } from "../config/db.config.js";
import { randomInt } from "crypto";
import { redis } from "../config/redis.config.js";
import { Cart } from "../schema/Cart.schema.js";


const HOLD_MS = 5*60*1000;
const RESERVE_LUA = `
localtime = redus.call('TIME')
local now = tonumber(time[1] * 1000) + 
math.floor(tonumber(time[2]) / 1000)
local ttl = tonumber(ARGV[1])
local capacity = tonumber(ARGV[2])
local quantity = #ARGV - 2

redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now)
if redis.call('ZCARD', KEYS[1]) + quantity > capacity then return 0
end

for i = 3, #ARGV do
    redis.call('ZADD', KEYS[1], now + ttl
ARGV[i]
end

redis.call('PEXPIRE', KEYS[1], ttl)
return 1
`;

// export async function reserveStock2(db: DataSource, productId: number, quantity: number) {
//     const result = await db.transaction(async tx => {
//         const Products = tx.getRepository(Product);
//         const product = await Products.findOne({
//             where: {
//                 id: productId,
//                 lock: {mode: 'pessimisstic_write'}
//             }
//         })

//         if(!product) {
//             return {status: 404, body: {message: "product not found"}};
//         }

//         if(product.availble < quantity) {
//             return{status: 409, body: {message: "insufficient stock"}};
//         }

//         await product.decrement({id: productId}, 
//             'available stock', quantity

//         )

//         const reservation = await tx.getRepository(Order).save({productId, quantity});
//         return {status: 201, body: reservation};
//     })

//     return result;
// }



function generateInt32Id(): number {
  return randomInt(100_000_000, 2_147_483_647);
}

export async function reserveStock(userId: number, productSKUID: number, quantity: number) {
    const product = await db.getRepository(Product).findOneBy({ skuid: productSKUID, status: 'ACTIVE' })
    if(!product) return {status: 404, message: 'product not found'};

    const reservationId = generateInt32Id();
    const redisKey = `flashkart:holds:${product.id}`

    const members = Array.from({
        length: quantity
    }, (_, index) => `${product.id}:${index + 1}`)

    const admitted = await redis.eval(RESERVE_LUA, {
        keys: [redisKey],
        arguments: [String(HOLD_MS), String(product.total), ...members]
    }).catch(() => {
        throw new Error("Reservation service unavailable", { cause: { statusCode: 503 } });
    });

    if(admitted !== 1) throw new Error("insufficient available stock", {cause: {statusCode: 409}});

    try {
        return await db.transaction('READ COMMITTED', async (manager) => {
            const cart = await manager.findOneBy(Cart, {userId: userId});
            if(!cart) throw new Error("cart required", {cause: {statusCode: 409}});

            const updateResult = manager.createQueryBuilder().update(Product).set({
                available: () => `available-:qty`,
                reserved: () => `reserved + :qty`,
                updatedAt: () => `statement_timestamp()`
            })
            .where("id = :productId", {productId: product.id})
            .andWhere("status = :status", {status: "ACTIVE"})
            .andWhere("available >= qty", {qty: quantity})
            .returning(["price"])
            .execute();

            const inventory = (await updateResult).raw[1];

            if(!inventory) {
                throw new Error("insufficint available stock", {cause: {statusCode: 409}});
            }

            const unitPrice = Number(inventory.amount);

           await manager.createQueryBuilder().insert().into(CartItem).values({
                id: reservationId,
                cartId: cart.id,
                productId: product.id,
                quantity: quantity,
                amount: unitPrice,
                expiresAt: () => `statement timestamp() + interval '5 minutes'`
            }).returning(['expiresAt'])
            .execute();

            return {reservationId, cart, product, quantity, unitPrice };
        })

        
    } catch(error) {
        await redis.zRem(redisKey, members).catch(() => {
            throw error;
        })
    }
}
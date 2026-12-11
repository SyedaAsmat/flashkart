// id, userid, reservationid, amount, status, cartItems, idemKey timstamp
import { EntitySchemaColumnOptions, EntitySchema } from "typeorm";

export const Order = new EntitySchema<any>( {
    name: 'order',
    columns: {
         id: {
            type: Number,
            primary: true,
            generated: true,
        },
        cartId: {
            type: Number,
            foreignKey: {
                target: 'cart',
            }
        },
        userId: {
            type: Number,
            foreignKey: {
                target: 'user'
            }
        },
        amount: {
            type: Number,
        },
        status: {
            enum: ['ACTIVE', 'INACTIVE'],
            type: String
        },
        createdAt: {
            name: "created_at",
            type: "timestamp with time zone",
            createDate: true,
        } as EntitySchemaColumnOptions,
        updatedAt: {
            name: "updated_at",
            type: "timestamp with time zone",
            updateDate: true,
        } as EntitySchemaColumnOptions,
    }
});
// id, cartid, productid, unitPrice, status, createdAt, updatedAt
import { EntitySchema, EntitySchemaColumnOptions } from "typeorm";

export const CartItem = new EntitySchema<any>({
    name: 'cartItem',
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
        productId: {
            type: Number,
            foreignKey: {
                target: 'product',
            }
        },
        unitPrice: {
            type: Number,
        },
        status: {
            type: String,
            enum: ['ACTIVE', 'INACTIVE']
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
})

import { EntitySchema, EntitySchemaColumnOptions } from "typeorm";

// id, price, name, skuId, quantity, available, sold, status,createdAt updatedAt

export const Product = new EntitySchema<any>( {
    name: 'product',
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: true,
        },
        name: {
            type: String,
        },
        price: {
            type: Number,
        },
        skuId: {
            type: Number,
            generated: true,
        },
        quantity: {
            type: Number
        },
        available: {
            type: Number
        },
        sold: {
            type: Number,
        },
        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "active",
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
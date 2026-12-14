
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
            nullable: false,
        },
        price: {
            type: "decimal", 
            precision: 12,
            scale: 2,
            nullable: false,
        },
        skuId: {
            name: "sku_id",
            type: "varchar",
            length: 50,
            unique: true,
            nullable: false,
        },
        reserved: {
            type: Number,
            default: 0,
            nullable: false
        },
        quantity: {
            type: Number,
            default: 0,
            nullable: false
        },
        available: {
            type: Number,
            default: 0,
            nullable: false
        },
        sold: {
            type: Number,
            default: 0,
            nullable: false 
        },
        status: {
            type: String,
            enum: ["ACTIVE", "INACTIVE"],
            default: "ACTIVE",
            nullable: false,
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
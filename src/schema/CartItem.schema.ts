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
            nullable: false,
        },
        productId: {
            type: Number,
            nullable: false
        },
        unitPrice: {
            type: "decimal",
            precision: 10,
            scale: 2,
            nullable: false
        },
        quantity: {
            type: Number,
            nullable: false
        },
        status: {
            type: String,
            enum: ['ACTIVE', 'INACTIVE'],
            default: 'ACTIVE',
            nullable: false
        },
        expiresAt: {
            name: "expires_at",
            type: "timestamp with time zone",
            nullable: true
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
    },
    foreignKeys: [
        {
            name: "FK_CART_ITEM_CART",
            target: "cart",
            columnNames: ["cartId"],
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
        },
        {
            name: "FK_CART_ITEM_PRODUCT",
            target: "product",
            columnNames: ["productId"],
            referencedColumnNames: ["id"],
            onDelete: "RESTRICT",
        },
    ],
})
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
            nullable: false
        },
        userId: {
            type: Number,
            nullable: false
        },
        reservationId: {
            type: Number,
            nullable: true,
        },
        amount: {
            type: "decimal",    
            precision: 12,
            scale: 2,
            nullable: false,
        },
        status: {
            type: String,
            enum: ['ACTIVE', 'INACTIVE'],
            default: 'ACTIVE',     
            nullable: false,
        },
        idemKey: {
            name: "idem_key",
            type: "varchar",
            length: 100,
            unique: true,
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
    },
    foreignKeys: [
        {
            name: "FK_ORDER_CART",
            target: "cart",
            columnNames: ["cartId"],
            referencedColumnNames: ["id"],
            onDelete: "RESTRICT",
        },
        {
            name: "FK_ORDER_USER",
            target: "user",
            columnNames: ["userId"],
            referencedColumnNames: ["id"],
            onDelete: "RESTRICT",
        },
    ],
});
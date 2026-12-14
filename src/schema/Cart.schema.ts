import { EntitySchema,EntitySchemaColumnOptions } from "typeorm";
// id, userId, createdAt, updatedAt 


export const Cart = new EntitySchema<any>({
    name: 'cart',
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: 'increment',
        },
        userId: {
            type: Number,
            nullable: false
        },
        createdAt: {
            name: "created_at",
            type: "timestamptz",
            createDate: true,
            nullable: false
        } as EntitySchemaColumnOptions,
        updatedAt: {
            name: "updated_at",
            type: "timestamptz",
            updateDate: true,
            nullable: false
        } as EntitySchemaColumnOptions,
    }, 
    foreignKeys: [
        {
            name: "FK_CART_USER",
            target: "user",
            columnNames: ["userId"],
            referencedColumnNames: ["id"],
            onDelete: "CASCADE",
        }
    ]
});
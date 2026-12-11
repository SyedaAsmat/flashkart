import { EntitySchema,EntitySchemaColumnOptions } from "typeorm";
// id, userId, createdAt, updatedAt 


export const Cart = new EntitySchema<any>({
    name: 'cart',
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: true,
        },
        userId: {
            type: Number,
            foreignKey: {
                target: 'user',
            }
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
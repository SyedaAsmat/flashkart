// id, email, createdAt, updatedAt
import {EntitySchema, EntitySchemaColumnOptions} from 'typeorm';

export const User = new EntitySchema<any>({
    name: 'user',
    columns: {
        id: {
            type: Number,
            primary: true,
            generated: true,
        },
        email: {
            type: String,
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
    }
});
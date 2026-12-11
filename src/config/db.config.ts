import { DataSource } from "typeorm";
import { User } from "../schema/User.schema.js";
import { Cart } from "../schema/Cart.schema.js";
import { CartItem } from "../schema/CartItem.schema.js";
import { Order } from "../schema/Order.schema.js";
import { Product } from "../schema/Product.schema.js";

export const db = new DataSource({
    type: 'postgres',
    url: '',
    entities: [User, Cart, CartItem, Order, Product]
});